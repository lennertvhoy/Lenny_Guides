"""Mark optional sections in the three translations of Conscious Delegation."""
from html import escape
from html.parser import HTMLParser
from posixpath import relpath


PAGES = {prefix + "essays/conscious-delegation/": prefix.rstrip("/") or "en"
         for prefix in ("", "nl/", "fr/")}

# Keep the existing permalinks. Checking the complete outline prevents a moved,
# missing or duplicated heading from silently putting text in the wrong part.
HEADINGS = {
    "en": (
        "why-looks-right-is-not-verification-the-vlan-50-walkthrough",
        "the-five-question-map-test",
        "sorting-tasks-four-gates-before-an-agent-touches-a-file",
        "cognitive-debt-check",
        "the-other-trap-fake-red-tape",
        "relocate-your-value",
        "two-starter-prompts-to-practice-layer-9",
        "further-reading",
    ),
    "nl": (
        "waarom-het-ziet-er-juist-uit-geen-controle-is-de-cisco-vlan-50-case",
        "de-vijf-vragen-kaarttest",
        "vier-vragen-voordat-een-agent-een-bestand-aanraakt",
        "cognitive-debt-check",
        "de-andere-valkuil-schijnveiligheid",
        "til-je-eigen-waarde-een-niveau-hoger",
        "twee-startprompts-voor-laag-9",
        "verder-lezen",
    ),
    "fr": (
        "pourquoi-avoir-lair-juste-nest-pas-une-verification-le-cas-vlan-50",
        "le-test-de-la-carte-en-cinq-questions",
        "trier-les-taches-quatre-filtres-avant-quun-agent-ne-touche-un-fichier",
        "cognitive-debt-check",
        "lautre-piege-la-bureaucratie-factice",
        "deplacer-votre-valeur",
        "deux-prompts-de-depart-pour-pratiquer-la-couche-9",
        "pour-aller-plus-loin",
    ),
}

TITLES = {
    "en": (
        "Four mistakes in the router setup",
        "Five questions to decide what to delegate",
        "Check your skills and set limits for the assistant",
        "Two prompts to fix recurring errors at the source",
        "Related guides and examples",
    ),
    "nl": (
        "Vier fouten bij het instellen van de router",
        "Vijf vragen om te bepalen wat je aan AI overlaat",
        "Ga na wat je nog moet oefenen en wat de assistent mag doen",
        "Twee opdrachten voor AI om dezelfde fout te voorkomen",
        "Andere gidsen en voorbeelden",
    ),
    "fr": (
        "Quatre erreurs de configuration du routeur",
        "Cinq questions à se poser avant de déléguer",
        "Évaluez vos compétences et fixez des limites à l’assistant",
        "Deux consignes pour corriger une erreur à la source",
        "Guides et exemples complémentaires",
    ),
}


class Article(HTMLParser):
    """Locate top-level Markdown blocks without reserializing the HTML."""

    def __init__(self, content):
        super().__init__()
        self.starts = []
        self.tags = []
        self.headings = []
        self.stack = []
        self.lines = [0]
        for line in content.splitlines(keepends=True):
            self.lines.append(self.lines[-1] + len(line))
        self.feed(content)
        self.close()
        if self.stack:
            raise ValueError("Unclosed block in Conscious Delegation")
        self.starts.append(len(content))

    def handle_starttag(self, tag, attrs):
        if not self.stack:
            line, column = self.getpos()
            self.starts.append(self.lines[line - 1] + column)
            self.tags.append(tag)
            if tag == "h2":
                self.headings.append(dict(attrs).get("id"))
        self.stack.append(tag)

    def handle_endtag(self, tag):
        if not self.stack or self.stack.pop() != tag:
            raise ValueError(f"Unexpected closing {tag} in Conscious Delegation")

    def parts(self, language):
        if tuple(self.headings) != HEADINGS[language]:
            raise ValueError(f"Check the Conscious Delegation headings ({language})")
        tags = self.tags
        router, questions, tasks, debt, limits, judgment, prompts, links = (
            i for i, tag in enumerate(tags) if tag == "h2"
        )
        # Leave the router conclusion, the first paragraph on cognitive debt,
        # the judgment section and the invitation to the lab in the overview.
        if (any(i == 0 or tags[i - 1] != "hr"
                for i in (router, questions, tasks, debt, limits, judgment))
                or tags[questions - 3:questions] != ["ol", "p", "hr"]
                or tags[debt + 1:debt + 4] != ["p", "p", "ul"]
                or tags[links + 1:] != ["p", "ul"]):
            raise ValueError(f"Check the Conscious Delegation section boundaries ({language})")
        return (
            (router - 1, questions - 2, "deep"),
            (questions - 1, debt - 1, "practical"),
            (debt + 2, judgment - 1, "deep"),
            (prompts, links, "practical"),
            (links + 2, len(tags), "deep"),
        )


def mark_parts(content, language):
    article = Article(content)
    starts = article.starts
    blocks = [content[a:b] for a, b in zip(starts, starts[1:])]
    for number, (first, end, level) in enumerate(article.parts(language), 1):
        for i in range(first, end):
            tag = article.tags[i]
            attrs = f' data-reading-part="{number}"'
            if i == first:
                title = escape(TITLES[language][number - 1])
                attrs += f' data-ov-level="{level}" data-ov-title="{title}"'
            # Material can replace diagrams and add scrolling containers to
            # tables. Put the reading state on a parent that survives both.
            if tag in ("pre", "table"):
                block = blocks[i].rstrip()
                blocks[i] = f'<div class="ov-material"{attrs}>{block}</div>' + blocks[i][len(block):]
            else:
                offset = 1 + len(tag)
                blocks[i] = blocks[i][:offset] + attrs + blocks[i][offset:]
    return content[:starts[0]] + "".join(blocks)


def on_post_page(output, page, config):
    language = PAGES.get(page.url)
    if not language:
        return output
    if not page.content or any(output.count(s) != 1 for s in (page.content, "</head>", "</body>")):
        raise ValueError(f"Cannot identify a unique article and template for {page.url}")
    output = output.replace(page.content, mark_parts(page.content, language))
    assets = relpath("assets", page.url)
    output = output.replace("</head>", f'\n<link rel="stylesheet" href="{assets}/reading.css">\n</head>')
    return output.replace("</body>", f'\n<script src="{assets}/reading.js" defer></script>\n</body>')

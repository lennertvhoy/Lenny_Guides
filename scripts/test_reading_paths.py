"""After mkdocs build, use Playwright to check the reading position and guide links."""

from __future__ import annotations

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def copyfile(self, source, outputfile):
        # Navigating to the next guide can cancel a pending audio range request.
        try:
            super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def log_message(self, *args):
        pass


# Check the rendered link and heading. A hash change alone does not prove a landing.
ORIENT = """async () => {
    const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));
    await document.fonts.ready;
    const panel = document.querySelector(".md-sidebar--secondary");
    const content = document.querySelector("article");
    if (!panel || !content || !panel.getClientRects().length) return [0, []];
    const failures = [];
    let checked = 0;
    const sections = [...panel.querySelectorAll('a[href^="#"]')].map(a =>
      [a, document.getElementById(decodeURIComponent(a.hash.slice(1)))]);
    for (const [link, heading] of sections) {
        if (!heading || !content.contains(heading) || !heading.getClientRects().length) continue;
        const top = document.querySelector(".md-header").getBoundingClientRect().bottom + 64;
        scrollTo({top: scrollY + heading.getBoundingClientRect().top - top, behavior:"instant"});
        await nextFrame(); await nextFrame(); await nextFrame();
        const pos = heading.getBoundingClientRect();
        // The last screen cannot scroll an arbitrary heading to the top.
        if (Math.abs(pos.top-top)>2 || sections.some(([,other]) => {
            if (!other || other === heading || !content.contains(other)) return false;
            const r = other.getBoundingClientRect();
            return r.height && r.bottom > top-64 && r.top < pos.top;
        })) continue;
        const now = [...panel.querySelectorAll('[aria-current="location"]')];
        if (now.length !== 1 || now[0] !== link) failures.push([heading.id, now.map(l=>l.hash)]);
        checked++;
    }
    return [checked,failures];
}"""

LINKS = """() => {
    const list = [...document.querySelectorAll('.guide-row li')];
    const errors = [];
    for (const row of list) {
        const links = [...row.querySelectorAll('a')];
        if (links.length > 1 && getComputedStyle(row).display.includes('flex'))
            errors.push('multiple inline links placed in columns');
        for (const link of links) {
            const box = link.getBoundingClientRect();
            if (box.left < -1 || box.right > innerWidth+1) errors.push('link outside viewport');
            if (link.innerText.length > 20 && box.width < 105) errors.push('narrow link');
        }
    }
    return [list.length,errors];
}"""


def check_decision_labels(page, lang):
    """The same answers must lead to the same action in each published tree."""
    expected = {
        "": ("Yes", "No", "practice"),
        "nl/": ("Ja", "Nee", "oefening"),
        "fr/": ("Oui", "Non", "exercice"),
    }[lang]
    yes, no, aim = expected
    trigger = page.locator("article .lvh-diagram-zoom-btn").first
    trigger.click()
    stage = page.locator("dialog[open] .lvh-spotlight-stage")
    stage.locator("svg g.node").first.wait_for()
    third = stage.locator("g.node[id*='-Q3-']")
    assert aim in third.text_content().lower(), (lang, third.text_content())
    labels = stage.locator("g.edgeLabel").all_text_contents()
    assert [s.strip() for s in labels] == ["", yes, no, no, yes, yes, no, yes, no], (
        lang,
        labels,
    )
    hint = page.locator("dialog[open] .lvh-zoom-instruction")
    if hint.is_visible():
        assert hint.evaluate("""e=>{
            let r=e.getBoundingClientRect(),t=document.createRange()
            t.selectNodeContents(e)
            let words=t.getBoundingClientRect()
            return r.width>0 && words.left>=r.left-1 && words.right<=r.right+1 && words.bottom<=r.bottom+1
        }""")
        stage.evaluate("s=>{s.scrollLeft=s.scrollWidth;s.scrollTop=s.scrollHeight}")
        assert hint.evaluate(
            "e=>e.getBoundingClientRect().left>=0 && e.getBoundingClientRect().top>=0"
        )
    page.keyboard.press("Escape")
    stage.wait_for(state="hidden")


def test_reading_paths():
    site = Path(
        os.environ.get("GUIDE_SITE", Path(__file__).resolve().parents[1] / "site")
    ).resolve()
    assert (site / "index.html").is_file(), "Build the site first"
    with TemporaryDirectory() as root, sync_playwright() as pw:
        (Path(root) / "Lenny_Guides").symlink_to(site, target_is_directory=True)
        handler = partial(QuietHandler, directory=root)
        with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
            Thread(target=server.serve_forever, daemon=True).start()
            browser = pw.chromium.launch(executable_path=which("chromium"))
            try:
                base = f"http://127.0.0.1:{server.server_port}/Lenny_Guides/"
                page = browser.new_page(reduced_motion="reduce")
                page.route(
                    "**/*",
                    lambda route: route.continue_()
                    if route.request.url.startswith(base)
                    else route.abort(),
                )
                for width in (320, 390, 768, 1440):
                    page.set_viewport_size({"width": width, "height": 900})
                    for lang in ("", "nl/", "fr/"):
                        page.goto(base + lang)
                        count, errors = page.evaluate(LINKS)
                        assert count and not errors, (lang, width, errors)
                for width in (390, 1440):
                    page.set_viewport_size({"width": width, "height": 844})
                    for lang in ("", "nl/", "fr/"):
                        page.goto(base + lang + "essays/conscious-delegation/")
                        check_decision_labels(page, lang)
                        page.goto(base + lang + "getting-started/student-setup/")
                        main = page.locator("article").inner_text()
                        for cue in [
                            "/models",
                            "/connect",
                            "Ollama",
                            "command -v opencode",
                            "pwd",
                            "GitHub",
                            "GitLab",
                        ]:
                            assert cue in main, (lang, cue)
                        page.goto(base + lang + "workflows/studystate/")
                        tip = page.locator("article .admonition.tip").first
                        instructions = " ".join(tip.inner_text().split())
                        tip.locator('a[href*="fsrs-readiness"]').first.click()
                        page.wait_for_url("**/interactive/fsrs-readiness-visualizer/")
                        button = page.locator('[data-preset="lucky"]')
                        button.click()
                        assert button.inner_text().strip() in instructions, (
                            lang,
                            "example label",
                        )
                        # Compare the exact rendered status in this language, not an internal key.
                        score = page.locator(
                            "#fs-compare-studystate .fs-pill"
                        ).inner_text()
                        status = page.locator(
                            "#fs-compare-studystate span"
                        ).last.inner_text()
                        assert f"{score} {status}" in instructions, (
                            lang,
                            score,
                            status,
                        )
                # Check long headings at the two widths that also show a contents panel.
                for width in (1024, 1440):
                    page.set_viewport_size({"width": width, "height": 900})
                    for lang in ("", "nl/", "fr/"):
                        page.goto(base + lang + "prompts/field-prompting-techniques/")
                        sizes = page.locator(
                            "article table:has(.technique-link) th"
                        ).evaluate_all("""items => items.map(el=>{
                            const range=document.createRange(),node=el.firstChild
                            range.selectNodeContents(el)
                            return [el.innerText,range.getClientRects().length]
                        })""")
                        assert sizes and all(
                            n == 1 for label, n in sizes if " " not in label
                        ), (width, lang, sizes)
                paths = sorted(
                    p.relative_to(site).as_posix()
                    for p in site.rglob("index.html")
                    if "reference" not in p.parts
                )
                total = 0
                failed = {}
                for path in paths:
                    page.goto(base + path)
                    checked, errors = page.evaluate(ORIENT)
                    if errors:
                        failed[path] = errors
                    total += checked
                print(
                    len(paths),
                    "guide pages,",
                    total,
                    "section positions,",
                    len(failed),
                    "pages with mismatches",
                )
                assert not failed, list(failed.items())[:5]
                assert total > 0
            finally:
                browser.close()
                server.shutdown()


if __name__ == "__main__":
    test_reading_paths()

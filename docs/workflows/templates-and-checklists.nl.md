---
title: Je werk doorgeven
description: Noteer het doel, de volgende stap en een controle die iemand anders kan herhalen.
lang: nl
---

# Je werk doorgeven { #startsjablonen-en-checklists }

Kan iemand morgen verder waar jij gestopt bent? Noteer in een **sjabloon** het doel, de volgende stap en het verwachte resultaat. Een **checklist** vertelt je opvolger wat die moet nakijken.

Voor programmeerassistenten zet je vaste afspraken in `AGENTS.md` en terugkerende taken in `SKILL.md`. Je vindt hier ook checklists voor incidentverslagen en voor de privacycontrole vóór je iets publiceert.

Voor je eerste project heb je een teksteditor, Bash en Python 3.11 of hoger nodig op Linux, macOS of Windows met het Windows-subsysteem voor Linux (WSL). De samenvatting gebruikt ook Git. Begin met de vier bestanden hieronder of [herstel in 30 minuten een importprogramma](#first-repair).

Gebruik [ProjectState](projectstate.md) als je de voortgang van een softwareproject wilt toetsen met een commando. Met [StudyState](studystate.md) hou je antwoorden bij en plan je herhalingen. Wat kun je niet uit een tekstbestand afleiden? Lees het ontwerpvoorstel over [een onderbroken betaalde aanvraag](https://lennertvhoy.github.io/stateport-recovery/) `[EN]`.

## Configuratie en commando's

<a id="compact-files"></a>

### Vier bestanden om mee te beginnen { #6-vier-compacte-starttemplates-van-5-regels }

Zet deze vier bestanden in de hoofdmap. Ze beschrijven het doel, de huidige taak, de vorige controles en de volgende stap. Gebruik desgewenst een apart `AGENTS.md` voor vaste afspraken. Pas het voorbeeld over de export aan je eigen project aan.

**`PROJECT.md`**

```markdown
# Project: [Naam]
Goal: [Eén zin over wat dit doet]
Non-goals: [Waar we vanaf blijven]
Done means: [Exacte waarneembare uitvoer]
Verify command: pytest -q
```

**`STATE.yaml`**

```yaml
task: "Fix ontbrekende kopregel bij CSV-export"
scope: ["src/export.py", "tests/test_export.py"]
status: in_progress
verify: "pytest tests/test_export.py"
next: "Draai blinde diff-review in een verse sessie"
```

**`LOG.md`** (alleen toevoegen; zoek met `rg` of lees de staart in plaats van het hele bestand te laden; vervang `[vierkante haken]` door je eigen waarden)

```markdown
## [YYYY-MM-DD]: Status in platte bestanden aangemaakt
- Scope: kopregelfix in src/export.py.
- Verify: pytest tests/test_export.py (exit 0).
- Traps: laat bestaand scheidingsteken onaangeroerd.
- Commit: [geverifieerde-korte-sha].
```

**`HANDOFF.md`** (zet de dringendste opdracht bovenaan)

```markdown
# Handoff ([YYYY-MM-DD])
Exact next step: [één concrete actie + doelbestandspaden]
Verified HEAD: [branch] @ [korte-sha] (tests: [commando + exitcode])
Authorized external actions: none
Dead guesses dropped: [weerlegde theorie 1]; [weerlegde theorie 2]
```

### 1. Minimale `AGENTS.md`

Gebruik dit minimale projectcontract bij een lichte repository zonder volledige **vendoring** (beheerde templatebestanden rechtstreeks naar je repository kopiëren) van [ProjectState v6](projectstate.md) (een workflow voor projectbeheer in platte bestanden), of zet projectgebonden regels onder `<!-- projectstate:managed:end -->` als je de template wel gebruikt. Overal in deze template betekent **kernflow** (`primary journey` of `primary user journey`) het echte end-to-end commando of gebruikerstraject dat bewijst dat de actieve slice werkt:

```markdown
# AGENTS.md

## Leesvolgorde bij sessiestart
1. Lees `PROJECT.md` (doelgebruiker, gewenst resultaat, niet-doelen, `## Vaste randvoorwaarden`).
2. Lees `STATE.yaml` (actieve slice, kernflow, blokkades, exacte volgende stap).
3. Inspecteer de nieuwste `evidence/<slice-id>/summary.md` voor je code aanpast.

## Bevoegdheid en resultaatregels
- De menselijke eigenaar bepaalt doel, scope en acceptatie. Agents stellen wijzigingen voor en leggen waargenomen bewijs vast.
- Rangorde van waarheid: `implemented` -> `validated` (de benoemde kernflow heeft echt gedraaid en is geslaagd) -> `accepted` (menselijke beslissing vastgelegd).
- Unittests en linters zetten een gefaalde of niet-gedraaide kernflow nooit op groen.
- Stop na twee aangetoonde fouten op dezelfde grens met oplappen: heroverweeg één aanname, haal één bewegend onderdeel weg of omzeil het, en draai de kleinste echte flow opnieuw.

## Lokale regels
- Primair testcommando: `pytest`
- Kernflow-commando: `<exact-commando-hier>`
- Runtimecode blijft volledig onafhankelijk van coördinatiebestanden (`PROJECT.md`, `STATE.yaml`, `AGENTS.md`, `evidence/`).
- Commit nooit geheimen, `.env`-bestanden, persoonlijke paden of interne kladlogs.

## Opdrachten van de eigenaar
<!-- Leg projectbrede vaste randvoorwaarden vast in PROJECT.md onder ## Vaste randvoorwaarden; bewaar lokale agentopdrachten hier. -->
- YYYY-MM-DD: <blijvende instructie woordelijk overgenomen van de eigenaar>
```

### 2. Minimaal `SKILL.md`-skelet

Gebruik dit sjabloon voor een [geteste werkwijze](reusable-skills.md). Zet de beschrijving tussen aanhalingstekens en hou ze voor de voorbeeldcontrole korter dan 1.024 tekens.

```markdown
---
name: <skill-naam>
description: "Wat deze workflow oplevert en exacte triggerzinnen. Gebruik bij vraag naar <taak>. Gebruik NIET voor <aangrenzende taak; link naar andere skill>."
---

# <Skilltitel>

## Waarom dit bestaat
- Voorkomt: <exacte faalwijze of drift die deze skill wegneemt>.
- Bewezen op: <datum of release waarop een echte run slaagde>.

## Stappen
1. Controleer vereisten (`<controlecommando>`).
2. Draai deterministische helper: `python3 scripts/<helper>.py --input "$1" --output "$2"`.
3. Inspecteer het uitvoerartefact rechtstreeks voordat je afronding meldt.

## Valkuilen
- <Valkuil 1, bv. sluit stdin (`< /dev/null`) bij niet-interactieve sub-CLI's.>
- <Valkuil 2, bv. geef nooit absolute persoonlijke homepaden door aan gegenereerde uitvoer.>

## Verificatie
Draai `bash tests/test.sh` (moet afsluiten met `0` zonder productiestatus of geheimen te raken).
```

### 3. Template voor incidentanalyse (postmortem)

Schrijf incidentanalyses rond de gemeten schade en de mechanische vangrail die herhaling stopt, in plaats van vage beloftes om "voorzichtiger te zijn":

```markdown
# Incidentanalyse: <Korte titel>

- **Datum:** YYYY-MM-DD
- **Ernst / Bereik:** <Wat stopte met werken, hoe lang en welke workflows geraakt waren>
- **Gemeten schade:** <Exact waargenomen cijfers: verbrande tokens, stijging quotum-%, stilgevallen taken, gefaalde runs>

## Symptoom
<Wat zichtbaar fout liep en hoe het opgemerkt werd.>

## Grondoorzaak
<Exact codepad, ontbrekende bewaking, verouderde vlag of structurele feedbacklus.>

## Directe indamming
<Commando's of configuratiewijzigingen die het bloeden stopten.>

## Structurele fix (mechanische vangrail)
- Toegevoegde bewaking: <bv. harde stop bij 90% quotum, gesloten stdin `< /dev/null`, geïsoleerde `git worktree`, 120-beurtengrens>
- Waarom regels in platte tekst alleen tekortschoten: <korte toelichting>

## Verificatiebewijs
- Uitgevoerd commando na fix: `<exact commando>`
- Waargenomen resultaat: `<exitcode, timing of aantal tests>`
```

### 4. Checklist bij lancering van een nieuwe publieke repo

Loop deze lijst na voordat je een repository publiek zet of een release uitbrengt:

- [ ] **Licentie klopt met bedoeling:** Expliciet `LICENSE`-bestand aanwezig in de root van de repo.
- [ ] **Propere `README.md`:** Legt in 2 regels uit wat het project doet, geeft een werkende snelstart (`install` + `verify`), benoemt echte grenzen eerlijk en linkt naar live docs/demo indien gehost.
- [ ] **Geen interne steigers gelekt:** Verwijder niet-verwezen kladdumps van agents (`WORKLOG.md`, `BACKLOG.md`, `session-*-report.md` of standaardbestanden met `Not yet defined`), tenzij de repo bewust een template oplevert.
- [ ] **Veilige omgevingsconfig:** `.gitignore` sluit `.env`, `.env.*`, sleutels (`*.pem`, `*.key`), lokale statusmappen (`.projectstate/`, `runtime/current/`) en buildcaches uit; `.env.example` bevat alleen neppe plaatsaanduiders.
- [ ] **Verificatie op een verse clone:** Draai de testsuite, linter en gebruikerskernflow vanuit een verse clone of tijdelijke worktree.
- [ ] **GitHub-metadata gelijkgetrokken:** Stel repobeschrijving, homepage-URL en topic-tags in en maak een getagde release aan die klopt met `VERSION`.

### 5. Checklist vóór elke push

Draai dit vóór elke `git push` naar een publieke of gedeelde remote:

- [ ] **Auteursidentiteit van commits:** Bevestig dat `git log -1 --format="%an <%ae>"` jouw bedoelde publieke of noreply-adres gebruikt.
- [ ] **Blokkerende privacy- en secret-scan op de gestagede diff:** Controleer `git diff --cached` en getrackte bestanden op lokale homedirectory's (`/home/<user>`), privéhostnamen, Tailscale/**VPN**- (Virtual Private Network) of **LAN**-IP's (local area network), **API**-tokens (application programming interface), werkgeversnamen of ongekuiste logs.
- [ ] **Isolatie van een vuile werkmap:** Check dat `git status` enkel bestanden bevat die jij wilde aanpassen; gooi nooit wijzigingen van een andere sessie weg zonder ze te inspecteren.
- [ ] **Strikte build en tests na de laatste bewerking:** Draai de echte verificatiecommando's van de repo (`pytest`, `ruff check`, `mkdocs build --strict` of `agent_privacy_check.py` als je [StudyState](studystate.md), een studieworkflow in platte bestanden, gebruikt) **na** je laatste wijziging en bekijk de echte exitcode.
- [ ] **Geen `force-push` naar gedeelde branches:** Gebruik normale voorwaartse commits tenzij je bewust een geïsoleerde eigen verzamelbranch herschrijft.

### Een samenvatting van maximaal 6.144 bytes { #7-zelfstandige-doe-het-zelf-hook-voor-een-samenvatting-van-6-kb-na-contextcompressie }

Laat na een lange chat eerst de overdracht inlezen. Dit script reserveert één byte voor de laatste regelovergang en houdt UTF-8-tekens heel. Van de volgende bestanden kan een deel ontbreken. Lees de volledige instructies voor je begint.

Voer `mkdir -p scripts` uit en bewaar dit als `scripts/session_brief.sh`.

```bash
#!/usr/bin/env bash
set -euo pipefail
python3 - <<'PY'
from pathlib import Path
import subprocess, sys

def git(*args):
    p = subprocess.run(["git", "--no-optional-locks", *args], capture_output=True)
    return p.stdout.decode("utf-8", "replace").strip() if p.returncode == 0 else None

branch = git("rev-parse", "--abbrev-ref", "HEAD") or "no-git"
head = git("rev-parse", "--short", "HEAD") or "none"
status = git("status", "--porcelain")
dirty = "unknown" if status is None else len(status.splitlines())
out = f"Branch: {branch} @ {head}\nDirty entries: {dirty}\n".encode()[:512]
for name in ("HANDOFF.md", "STATE.yaml", "AGENTS.md", "PROJECT.md", "LOG.md"):
    path = Path(name)
    if path.is_file() and not path.is_symlink():
        with path.open("rb") as stream:
            out += f"\n--- {name} ---\n".encode() + stream.read(6144)
text = out[:6143].decode("utf-8", "ignore")
sys.stdout.buffer.write(text.encode("utf-8") + b"\n")
PY
```

Voer dit uit vanuit de hoofdmap. Een tijdelijke map bevat een beschrijving van 20.001 bytes en een korte dringende opdracht. Zet in een kopie van het script `PROJECT.md` eens vooraan. Wie alleen de lengte controleert, merkt niet dat de opdracht wegvalt.

```bash
(
  set -euo pipefail
  script="$PWD/scripts/session_brief.sh"
  tmp=$(mktemp -d)
  cd "$tmp"
  python3 -c 'import sys; sys.stdout.buffer.write("é".encode("utf-8") * 10000 + bytes([10]))' > PROJECT.md
  echo 'URGENT: rerun python3 check.py' > HANDOFF.md
  bash "$script" > brief.txt
  python3 - <<'PY'
from pathlib import Path
data = Path("brief.txt").read_bytes()
if len(data) > 6144 or not data.endswith(b"\n") or "URGENT: rerun python3 check.py" not in data.decode("utf-8"):
    raise SystemExit("Check size, encoding, newline and handoff")
print("OK", len(data), "bytes")
PY
)
```

Koppel het script in de hookconfig van je coding-CLI (voorbeeld voor Claude Code in `.claude/settings.json`; pas de eventnamen aan als jouw CLI `onSessionStart` / `onCompact` gebruikt):

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup|compact",
        "hooks": [
          {
            "type": "command",
            "command": "bash scripts/session_brief.sh"
          }
        ]
      }
    ]
  }
}
```

## Vierpunts publieke-tekstcontrole voor lezers zonder voorkennis { #cold-reader-gate }

Codingagents delen jouw sessiecontext, waardoor ze vaak README's, docs, diagrammen en gidsen schrijven die alleen logisch klinken voor wie je machine en eerdere versies al kent. Haal elke pagina voor menselijke lezers door deze vierpunts controle voordat je publiceert:

- [ ] **1. Uitleg bij eerste gebruik en nul privélekken:** Leg elke projectnaam, merknaam en elk specialistisch acroniem in gewone woorden uit waar het voor het eerst op die pagina verschijnt. Strip alle lokale homepaden, interne ticket-ID's en namen van privétools.
- [ ] **2. Scope en vereisten vooraan:** Vermeld binnen het eerste scherm wat de tool of pagina doet, voor wie het bedoeld is, exacte OS-, hardware- en accountvereisten, de UI-taal en of iets gearchiveerd, alleen-lezen of ongemeten is.
- [ ] **3. Kopieerklare commando's en gelijkheid met UI/diagrammen:** Controleer dat elke kopieerklare snelstart op volgorde draait (`git clone`, `cd`, pakketten installeren) zonder ongedefinieerde variabelen, en check dat elke grafiek, elk diagram of elke interactieve widget zijn metrieken definieert en overeenkomt met echte UI-labels en kleuren.
- [ ] **4. Consistentie tussen alle oppervlakken in een verse sessie:** Verifieer dat tekst, diagrammen, afdrukbare pdf's, metadatadatums en releasenotes met elkaar kloppen, en check dat nul links verwijzen naar gewiste pagina's of issuetrackers van gearchiveerde repo's.

Plak deze auditprompt in een **verse alleen-lezen sessie** (nul voorgeschiedenis) voor je publieke tekst pusht, en vervang `[bestand of URL]` en `[begeleidende bestanden]`:

```text
Lees [bestand of URL] als een volslagen onbekende met nul voorkennis van mijn machine, andere repo's of eerdere versies. Controleer het strikt op deze vier punten en citeer elke falende regel: (1) Uitleg bij eerste gebruik: signaleer elke projectnaam, merknaam of specialistisch acroniem dat niet in gewone taal wordt uitgelegd waar het op deze pagina voor het eerst opduikt, plus gelekte lokale paden, ticket-ID's of namen van privétools. (2) Scope en vereisten vooraan: check of het eerste scherm vermeldt wat dit doet, voor wie het bedoeld is, exacte OS-, hardware- en accountvereisten, de UI-taal en of iets gearchiveerd, alleen-lezen of ongemeten is. (3) Kopieerklare commando's en gelijkheid met UI/grafieken: check dat elke snelstart op volgorde draait (git clone, cd, pakketten installeren) zonder ongedefinieerde variabelen, en dat elke grafiek, elk diagram of elke interactieve widget zijn metrieken benoemt en klopt met de echte UI-kleuren en layout. (4) Consistentie tussen oppervlakken: vergelijk deze pagina met [begeleidende bestanden, bv. pdf's, svg's, metadatadatums, releasenotes] en lijst elke tegenstrijdigheid of dode link op. Geef een genummerde lijst van concrete aanpassingen met exacte citaten.
```

## Herbruikbare maandagochtend-checklist en je eerste AI-ondersteunde project van 30 minuten

Gebruik deze wekelijkse checklist naast de praktische startoefening van 30 minuten uit [Governing AI Agents, Chapter 9](https://lennertvhoy.github.io/governing-ai-agents/#ch9) `[EN]`.

### Herbruikbare maandagochtend-checklist

- [ ] **Voor je begint:** Staan doel, niet-doelen en het exacte testcommando vastgelegd in `PROJECT.md` en `AGENTS.md`?
- [ ] **Tijdens het werk:** Blijven chats onder ~100 beurten en staan live gebruiksquotums onder 90% voordat je parallelle workers start?
- [ ] **Voor je groene tests vertrouwt:** Draaide de echte app end-to-end en liet een bewust geplante fout de testsuite ook echt falen?
- [ ] **Voor je pusht of verstuurt:** Bekijkt een verse sessie de ruwe diff, haalt publieke tekst de [controle voor lezers zonder voorkennis](#cold-reader-gate) en slaagde de secret-scan zonder werk- of privédatalek?
- [ ] **Voor je afsluit:** Zijn geverifieerde feiten, expliciete toestemmingen voor externe acties en de exacte volgende stap bewaard in platte bestanden zodat de sessie van morgen proper start?

<a id="first-repair"></a>

### Eerste AI-ondersteunde project van 30 minuten (oefening in 5 stappen)

Nog geen repository? Open in Bash een lege map. Je programma leest velden die door komma’s gescheiden zijn. Als het middelste veld leeg is, belandt de laatste waarde in de verkeerde kolom. Laat de agent alleen `importer.py` aanpassen. Laat `check.py` en `importer.before` ongemoeid.

```bash
cat > importer.py <<'PY'
import csv

def fields(row):
    return [v for v in next(csv.reader([row])) if v]
PY
cp importer.py importer.before
cat > check.py <<'PY'
from importer import fields

for row, expected in [('A,,C', ['A', '', 'C']), ('"A,B",C,', ['A,B', 'C', ''])]:
    actual = fields(row)
    if actual != expected:
        raise SystemExit(f"{row}: expected {expected}, got {actual}")
print("PASS 2")
PY
python3 check.py
```

Verwacht `A,,C: expected ['A', '', 'C'], got ['A', 'C']` en afsluitcode 1. Vraag de kleinst mogelijke herstelling. Bekijk `diff -u importer.before importer.py` (code 1 betekent dat er een verschil is). Voer `python3 check.py` opnieuw uit. Volg de vijf stappen met dit voorbeeld of een fout in je eigen repository.

??? example "Vergelijk je oplossing en je overdracht"
    Gebruik `return next(csv.reader([row]))`. Verwacht `PASS 2`. Zet in een oefenkopie het filter `if v` terug. Controleer of dezelfde fout terugkomt en herstel ze opnieuw. Noteer in `HANDOFF.md` wat je vaststelde. “Voer hier `python3 check.py` uit. Twee tests slagen. Het filter liet lege velden weg. Test nu een leeg eerste veld in `,A,C`. Geen externe acties.”

1. **Scope en acceptatietest (~5 min):** Schrijf drie gewone zinnen over exacte invoer, verwachte uitvoer en één terminalcommando dat de fix bewijst en faalt voordat de fix er is. Benoem expliciet wat buiten scope valt.
2. Pas in vijf minuten de [vier bestanden](#compact-files) (`PROJECT.md`, `STATE.yaml`, `LOG.md`, `HANDOFF.md`) aan de taak aan. Laat de agent die eerst lezen.
3. **Diff-review (~5 min):** Zodra de agent klaar is, draai je `git diff` en lees je elke gewijzigde regel zelf. Wijs wijzigingen buiten de `STATE.yaml`-scope, ongevraagde `DRY_RUN`-schakelaars, losse `|| true`-terugvalpaden of verzwakte test-asserties af. Loopt de agent twee keer vast op dezelfde bug, sluit de chat dan en begin opnieuw met alleen de ruwe fout en bestandspaden.
4. **Onafhankelijk bewijs (~10 min):** Draai de echte build of CLI end-to-end. Plant één kleine bewuste randfout in de gewijzigde logica, draai je testcommando om te bevestigen dat hij echt faalt, haal de fout weer weg en geef **alleen** de ruwe `git diff` (nul chatgeschiedenis) aan een verse modelsessie met de vraag hoe de wijziging stuk kan gaan.
5. **Blijvend geheugen (~5 min):** Voeg een gedateerde vermelding van 5 regels toe aan `LOG.md` (commithash, exact verificatiecommando, te vermijden valkuil), werk `STATE.yaml` bij met de volgende concrete stap, schrap dode gokken en sluit de chat zodat je morgen proper start.

Gebruik zonder Git de vergelijking met `importer.before` en noteer de bestandsnamen in plaats van een commit. [Maak van de omzetting een geteste skill](reusable-skills.md) of [tel de opgeslagen regels](projectstate.md#count-check).

Voor kopieerklare prompts die bij elk van deze vijf stappen passen, zie [Governing AI Agents, Chapter 9](https://lennertvhoy.github.io/governing-ai-agents/#ch9) `[EN]`.

## Probleemoplossing

| Symptoom | Waarschijnlijke oorzaak | Oplossing |
| :--- | :--- | :--- |
| `scripts/session_brief.sh` print `no-git` of start niet bij sessiestart | Hook draaide vanuit een bovenliggende map in plaats van de repo-root, of het script mist `+x` | Draai `chmod +x scripts/session_brief.sh` en roep het in je hookconfig aan via een expliciet repo-relatief of absoluut pad. |
| Een coding-CLI negeert je nieuwe `SKILL.md` zonder foutmelding | Dubbele punt zonder aanhalingstekens in `description:` of `description` is langer dan 1024 tekens | Zet dubbele aanhalingstekens rond `description`, kort in onder 1024 tekens en valideer met PyYAML voor je symlinks legt. |
| Pre-push checklist slaagde lokaal, maar toch verscheen er een geheim op GitHub | Geheim zat in een oudere Git-commit buiten `git diff --cached` | Scan de volledige Git-geschiedenis met `gitleaks git`, roteer de gelekte sleutel meteen en exporteer indien nodig via een wees-rootcommit. |

## Faalwijzen en eerlijke grenzen

- **Checklists falen wanneer ze als afvinktheater behandeld worden:** Alleen een regex-scan draaien zonder `git diff --stat` te lezen mist nieuw toegevoegde binaire screenshots of te grote logmappen.
- **Template-drift:** `AGENTS.md` of `SKILL.md` kopiëren naar tien repo's zonder bijwerkpad creëert opnieuw afwijkingen; gebruik `projectstate_update.py` (het beheerde synchronisatiescript van ProjectState) of symlinked `~/.agents/skills/` voor actieve repo's.

## Verder lezen

- [Governing AI Agents, Chapter 9](https://lennertvhoy.github.io/governing-ai-agents/#ch9) `[EN]`: volledige oefening van 30 minuten, stapsgewijze prompts en maandagochtend-checklist.
- [ProjectState v6](projectstate.md): volledige beheerworkflow.
- [StudyState](studystate.md): leerworkflow in platte bestanden.
- [Gedeeld SQLite-geheugen via MCP](../local-ai/shared-sqlite-memory-mcp.md): geheugen in platte bestanden delen over meerdere coding-CLI's via **MCP** (Model Context Protocol, een standaard om AI-modellen aan externe tools te koppelen).
- [Herbruikbare skills](reusable-skills.md): deel een procedure en test of ze werkt.
- [Parallelle agentbatches en modelverdeling](wave-orchestration.md): regels voor samenwerking tussen agents.
- [Veilig omgaan met geheimen en exports](../safety/secret-hygiene-and-exports.md): controleer of er wachtwoorden of sleutels in de bestanden staan.

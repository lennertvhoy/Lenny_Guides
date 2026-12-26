---
title: Een beproefde werkwijze hergebruiken
description: Noteer wanneer een werkwijze past, welke stappen je volgt en hoe je het resultaat controleert. Gebruik dezelfde instructies in verschillende programma’s.
lang: nl
---

# Een beproefde werkwijze hergebruiken { #herbruikbare-skills-skillmd-engineering }

Leg je vaak dezelfde taak uit? Noteer wanneer je deze aanpak gebruikt, welke stappen werkten en hoe je het resultaat controleert. Probeer het uit met een klein voorbeeld. Kan iemand anders de stappen volgen en zelf nagaan of het gelukt is?

Voor een programmeerassistent heet zo’n herbruikbare werkwijze een **skill**. Zet de instructies in `SKILL.md`. Bewaar in dezelfde map de scripts voor vaste stappen en een korte test.

!!! info "Wat je nodig hebt"
    Wie programmeerassistenten via de commandoregel gebruikt, heeft Bash en Python 3 met `PyYAML` (`pip install pyyaml`) nodig op Linux, macOS of Windows via WSL (Windows Subsystem for Linux).

## Waarom kopieën van elkaar gaan verschillen { #probleem }

Als je in elke sessie opnieuw de opmaak van je dia’s, de stappen om software te bouwen of een controlelijst voor foutopsporing uitlegt, neemt dat plaats in en sla je al eens een stap over. Aparte kopieën per programma kunnen na enkele dagen al verschillen. De kop van het bestand gebruikt YAML, een tekstformaat voor gestructureerde gegevens. Eén dubbele punt buiten de aanhalingstekens kan al volstaan om een programma de hele skill te laten overslaan zonder foutmelding.

## Eén map voor verschillende programma’s { #wat-in-de-praktijk-werkt }

Bewaar elke geteste werkwijze in één map onder `~/.agents/skills/<naam>/`. Gebruik waar nodig symbolische koppelingen die naar diezelfde map verwijzen. Het voorbeeld toont hoe dat kan met Claude Code, OpenCode, Codex, Gemini en GitHub Copilot CLI (de versie voor de commandoregel). Kijk na welke mappen jouw versie leest.

```mermaid
flowchart TD
    src["Canonieke skillmap<br/>~/.agents/skills/&lt;naam&gt;/"] -->|"SKILL.md + scripts/ + reference/ + tests/test.sh"| check["Skillvalidator<br/>(YAML, lengte &lt;1024, gelijkheid, rooktest)"]
    src -->|"symlink per skill"| claude["Claude Code<br/>~/.claude/skills/&lt;naam&gt;"]
    src -->|"symlink per skill"| gemini["Gemini CLI<br/>~/.gemini/skills/&lt;naam&gt;"]
    src -->|"leest rechtstreeks"| opencode["OpenCode &amp; Codex<br/>(~/.agents/skills)"]
    src -->|"strikte YAML-parser"| copilot["GitHub Copilot CLI<br/>(~/.agents/skills)"]
    src -->|"SQLite full-text zoekindex<br/>(FTS5)"| search["Lokale skillzoeker"]
```

### Canonieke mapindeling

| Pad | Doel | Harde regels |
| :--- | :--- | :--- |
| `<naam>/SKILL.md` | YAML-frontmatter + korte exacte instructies | `name` moet exact gelijk zijn aan map `<naam>`; `description` tussen aanhalingstekens en `< 1024` tekens |
| `<naam>/scripts/` | Deterministische scripts uitgevoerd door de stappen | Geen hardgecodeerde `/home/<user>`-paden; installeer zware afhankelijkheden buiten de skill |
| `<naam>/reference/` | Schema's, veldlimieten, langere notities | Gelinkt vanuit `SKILL.md` zodat de hoofdskill compact blijft |
| `<naam>/tests/test.sh` | Snelle rooktest die afsluit met exit `0` | Controleert met testgegevens of de onderdelen nog samenwerken zonder iets in de echte omgeving te wijzigen |

### Triggerbeschrijvingen schrijven die echt afgaan

Het veld `description` is het ontdekkingsmechanisme. Schrijf het voor het model dat beslist *of* de skill geladen moet worden, niet als wervende reclametekst:

- **Begin met concrete acties en exacte triggerzinnen:** Benoem wat de skill oplevert, de exacte commando's of bestandsformaten en formuleringen die een gebruiker echt intypt.
- **Benoem negatief bereik (`Do NOT use for...`):** Overlappen twee skills (bijvoorbeeld een nieuw slidedeck maken vs. een bestaande PDF restylen), voeg dan één zin toe die de aangrenzende taak naar de juiste skill verwijst.
- Zet de beschrijving in het YAML-bestand tussen aanhalingstekens zodat een dubbele punt met een spatie als tekst geldt. De grens van 1.024 tekens is een afspraak voor dit voorbeeld. Elk programma zoekt op zijn eigen manier naar skills.

### Detectie en verificatie over agents heen

- Het schema toont één mogelijke indeling. Ga per geïnstalleerde versie na waar het programma skills zoekt en of het symbolische koppelingen volgt.
- **Geautomatiseerde wekelijkse controle:** Draai periodiek een klein validatiescript om gelijkheid tussen map en `name`, strikte YAML-parsing, `< 1024`-tekenlimiet op `description`, werkende symlinks en de `tests/test.sh` van elke skill te controleren. Voor GPU- of audiotools laat je `test.sh` een kort voorbeeldfragment renderen en de duur nakijken met `ffprobe` (uit FFmpeg).
- **Lokaal doorzoeken op volledige tekst:** `SKILL.md`-bestanden indexeren in een lokale SQLite FTS5-tabel laat elke agent in milliseconden de juiste skill vinden zonder elke skill volledig in de context te laden.

## Configuratie en commando's

Maak in een lege map met PyYAML een klein programma. Vraag om een rij met komma’s om te zetten naar een lijst. Daarvoor dient deze skill. Vraag daarna een formule voor een rekenblad. Daarvoor heb je iets anders nodig. Oefen het behoud van lege velden met [de eerste herstelling](templates-and-checklists.md#first-repair).

```bash
mkdir -p my-skill/{scripts,reference,tests}
cat > my-skill/SKILL.md <<'SKILL'
---
name: my-skill
description: "Convert a comma-separated row to a JSON array, keeping blank fields. Do not use for spreadsheet formulas."
---
From this folder run `python3 scripts/run_tool.py 'A,,C'`.
Check field positions with `bash tests/test.sh`.
SKILL

cat > my-skill/scripts/run_tool.py <<'PY'
import argparse, csv, json

parser = argparse.ArgumentParser()
parser.add_argument("row")
args = parser.parse_args()
print(json.dumps(next(csv.reader([args.row]))))
PY

cat > my-skill/tests/test.sh <<'SH'
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
python3 scripts/run_tool.py --help >/dev/null
python3 scripts/run_tool.py 'A,,"C,D",' | python3 -c '
import json, sys
actual = json.load(sys.stdin)
expected = ["A", "", "C,D", ""]
if actual != expected:
    raise SystemExit(f"expected {expected}, got {actual}")
print("PASS", actual)
'
SH
```

Controleer eerst de beschrijving en dan het resultaat. De komma tussen aanhalingstekens hoort bij het derde veld. Ook het vierde veld moet blijven staan.

```bash
(
  set -euo pipefail
  python3 - <<'PY'
from pathlib import Path
import yaml

p = Path("my-skill/SKILL.md")
start, fields, body = p.read_text(encoding="utf-8").split("---\n", 2)
meta = yaml.safe_load(fields)
desc = meta["description"]
if start or meta["name"] != p.parent.name or not body.strip():
    raise SystemExit("Check skill name and instructions")
if not isinstance(desc, str) or not 0 < len(desc.strip()) or len(desc) >= 1024:
    raise SystemExit("Check description")
print("OK", meta["name"])
PY
  bash my-skill/tests/test.sh
)
```

Je krijgt `OK my-skill` en `PASS ['A', '', 'C,D', '']`. Vervang in de oefenkopie de laatste regel van het hulpscript door `print("[]")` en herhaal de test. De beschrijving en `--help` blijven werken. De vergelijking mislukt met `got []`. Herstel het script en test het opnieuw voor je het installeert.

Voor de indeling hierboven kun je de geteste map één keer kopiëren en beide programma’s ernaar laten verwijzen. Gebruik vrije doelpaden.

```bash
(
  set -euo pipefail
  root="$HOME/.agents/skills"
  mkdir -p "$root"
  [[ ! -e "$root/my-skill" && ! -L "$root/my-skill" ]]
  cp -R my-skill "$root/my-skill"
  for dir in "$HOME/.claude/skills" "$HOME/.gemini/skills"; do
    mkdir -p "$dir"
    [[ ! -e "$dir/my-skill" && ! -L "$dir/my-skill" ]]
    ln -s "$root/my-skill" "$dir/my-skill"
    [[ "$dir/my-skill/SKILL.md" -ef "$root/my-skill/SKILL.md" ]]
    bash "$dir/my-skill/tests/test.sh"
  done
)
```

Start elk programma opnieuw in een nieuwe sessie. Zoek `my-skill` en de volledige beschrijving in de lijst. Gebruik waar beschikbaar `codex debug prompt-input hi` of `copilot skill list`. Bekijk in OpenCode het keuzemenu of vraag de lijst op. Een modelaanroep kan quotum verbruiken. Probeer beide opdrachten. Een werkende koppeling bewijst nog niet dat het programma de skill vindt en kiest.

## Probleemoplossing

| Symptoom | Waarschijnlijke oorzaak | Oplossing |
| :--- | :--- | :--- |
| GitHub Copilot CLI of een andere strikte lader slaat een skill geruisloos over | Ongequote `: ` in `description:` of `description` is `>= 1024` tekens | Zet dubbele aanhalingstekens rond `description`, kort in onder 1024 tekens en valideer met het PyYAML-stukje hierboven. |
| Claude Code of Gemini CLI vindt een hernoemde skill niet | Symlink onder `~/.claude/skills/` of `~/.gemini/skills/` wijst nog naar de oude canonieke map | Verwijder de dode symlink, leg een nieuwe `ln -s ~/.agents/skills/<naam> ...` en check dat `name:` in `SKILL.md` gelijk is aan de mapnaam. |
| Geautomatiseerde `opencode run`-skillcheck blijft eindeloos hangen | Niet-interactieve CLI wachtte op EOF op standaard-invoer | Voeg altijd `< /dev/null` toe aan niet-interactieve CLI-controles. |

## Faalwijzen en eerlijke grenzen

- De test controleert één omzetting. Controleer de beschrijving en vindbaarheid apart en probeer daarna een andere rij uit je eigen toepassing.
- **Stille fouten bij strikte YAML-parsers:** Een ongequote dubbele punt gevolgd door een spatie in `description:` (bijvoorbeeld `Use for: X`) doet strikte parsers de hele skill overslaan zonder interactieve foutmelding. Zet altijd dubbele aanhalingstekens rond `description`.
- **Persoonsgegevens die in gedeelde skills lekken:** Stop nooit persoonlijke homepaden, sleutels, leerlinggegevens of klantdetails in `SKILL.md` of `tests/test.sh`; gebruik enkel synthetische testinvoer.
- **Te vroeg een skill schrijven:** Schrijf geen skill voordat een workflow end-to-end geslaagd is op een echte taak. Verpak wat al bewezen werkte, inclusief de valkuilen waar je echt tegenaan liep.

## Kopieerklare prompttemplates

Vervang de plaatsaanduiders tussen `[vierkante haken]` voordat je plakt. Template 1 verpakt één bewezen workflow (aangepast uit hoofdstuk 2 van [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch2) `[EN]`); Template 2 delft terugkerende patronen uit je eerdere sessies op tot geteste skills en deterministische hooks.

### 1. Maak van een workflow een skill

```text
Verpak de workflow die we net hebben afgerond in één canonieke herbruikbare skill onder `~/.agents/skills/[skill-naam]/`:
1. Schrijf `SKILL.md` met strikte YAML-frontmatter (`name` gelijk aan `[skill-naam]` en een `description` tussen dubbele aanhalingstekens van minder dan 1024 tekens met exacte triggerzinnen en negatief bereik: "Do NOT use for...").
2. Houd de hoofdtekst beknopt: exacte geordende stappen, echte valkuilen die we tegenkwamen en paden naar hulpscripts in `scripts/`.
3. Verplaats deterministische controles of omzettingen naar `scripts/` zonder hardgecodeerde persoonlijke homepaden, geheimen of persoons-/klantgegevens.
4. Voeg een snelle rooktest `tests/test.sh` op synthetische invoer toe die afsluit met `0`, symlink de map naar `~/.claude/skills/[skill-naam]` en `~/.gemini/skills/[skill-naam]`, valideer de YAML met PyYAML en draai `bash tests/test.sh`.
```

### 2. Delf terugkerende sessieprompts op tot geteste skills en automatiseringshooks

```text
Doorzoek [opgeschoonde transcriptmap of JSON] om terugkerende workflows en bijstuurgewoonten op te sporen (minstens [minimumaantal herhalingen, bv. 3] keer voorkomend) die uit de chat naar blijvende repo- of skillbestanden gepromoveerd moeten worden:
1. Strip automatische toolmeldingen en systeemherinneringen; groepeer echte menselijke verzoeken per taakklasse (debuggen, visuele audits, releasechecks, overdrachten, opruiming, quotabeheer).
2. Bepaal voor elke topcluster de juiste vaste plek: een deterministisch script of pre-commithook zonder tokens, een canonieke `~/.agents/skills/[skill-naam]/SKILL.md` met `tests/test.sh`, of een kopieerklare prompttemplate.
3. Werk de beste kandidaat uit in [uitvoermap] met strikte YAML-frontmatter tussen dubbele aanhalingstekens (< 1024 tekens), enkel synthetische testinvoer en een lekcheck die bewijst dat er nul persoonlijke paden, geheimen of namen van privétools in voorkomen.
```

## Verder lezen

- [Starttemplates en checklists](templates-and-checklists.md): kopieerklaar `SKILL.md`-skelet.
- [Parallelle agentbatches en modelverdeling](wave-orchestration.md): skills draaien binnen multi-agentgolven.
- [ProjectState v6](projectstate.md) (workflow voor projectbeheer in platte bestanden) en [StudyState](studystate.md) (studieworkflow voor gespreide herhaling in platte bestanden).
- [Veilig omgaan met geheimen en exports](../safety/secret-hygiene-and-exports.md): geheimen buiten gedeelde skills houden.
- [Governing AI Agents: Chapter 2](https://lennertvhoy.github.io/governing-ai-agents/#ch2) `[EN]`: herbruikbare skill-engineering en promptbibliotheek.

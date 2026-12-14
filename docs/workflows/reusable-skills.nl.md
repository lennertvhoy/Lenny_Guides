---
title: Herbruikbare skills (SKILL.md-engineering)
description: Verpak herhaalbare workflows in één canonieke SKILL.md-map gedeeld over Claude Code, OpenCode, Codex, Gemini en GitHub Copilot CLI met deterministische hulpscripts en rooktests.
lang: nl
---

# Herbruikbare skills (`SKILL.md`-engineering)

Verpak herhaalbare workflows in één canonieke `SKILL.md`-map die gedeeld wordt tussen Claude Code, OpenCode, Codex, Gemini en GitHub Copilot CLI, ondersteund door deterministische hulpscripts en snelle rooktests.

!!! info "Vereisten en bereik"
    Vereist Bash en Python 3 met `PyYAML` (`pip install pyyaml`) op Linux, macOS of Windows via WSL (Windows Subsystem for Linux). Bedoeld voor ontwikkelaars die één gedeelde bibliotheek met herbruikbare codingagent-workflows beheren over meerdere CLI's heen.

## Probleem

In elke nieuwe sessie opnieuw dezelfde slide-opmaak, buildpipeline of diagnosechecklist uitleggen kost tokens en lokt stille regressies uit. Aparte kopieën bijhouden per coding-**CLI** (command-line interface) veroorzaakt binnen enkele dagen afwijkingen, en kleine YAML-fouten (zoals een dubbele punt zonder aanhalingstekens in de frontmatter) zorgen ervoor dat strikte CLI's een skill geruisloos negeren zonder foutmelding.

## Wat in de praktijk werkt

Bewaar **één canonieke map** per bewezen workflow onder `~/.agents/skills/<naam>/` en stel die via symlinks beschikbaar aan elke agentruntime in plaats van bestanden te kopiëren.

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
| `<naam>/tests/test.sh` | Snelle rooktest die afsluit met exit `0` | Bewijst dat de plumbing werkt op synthetische invoer zonder live status te raken |

### Triggerbeschrijvingen schrijven die echt afgaan

Het veld `description` is het ontdekkingsmechanisme. Schrijf het voor het model dat beslist *of* de skill geladen moet worden, niet als wervende reclametekst:

- **Begin met concrete acties en exacte triggerzinnen:** Benoem wat de skill oplevert, de exacte commando's of bestandsformaten en formuleringen die een gebruiker echt intypt.
- **Benoem negatief bereik (`Do NOT use for...`):** Overlappen twee skills (bijvoorbeeld een nieuw slidedeck maken vs. een bestaande PDF restylen), voeg dan één zin toe die de aangrenzende taak naar de juiste skill verwijst.
- **Zet `description` altijd tussen aanhalingstekens in YAML:** Strikte YAML-parsers (waaronder GitHub Copilot CLI) **slaan geruisloos over** zodra `description` een ongequote `: ` bevat of langer is dan **1024 tekens**.

### Detectie en verificatie over agents heen

- **Symlinks boven kopieën:** OpenCode, Codex en Copilot CLI lezen `~/.agents/skills` rechtstreeks. Claude Code en Gemini lezen hun eigen skillmappen via symlinks per skill (`ln -s ~/.agents/skills/<naam> ~/.claude/skills/<naam>` en `~/.gemini/skills/<naam>`).
- **Geautomatiseerde wekelijkse controle:** Draai periodiek een klein validatiescript om gelijkheid tussen map en `name`, strikte YAML-parsing, `< 1024`-tekenlimiet op `description`, werkende symlinks en de `tests/test.sh` van elke skill te controleren. Voor GPU- of audiotools laat je `test.sh` een kort voorbeeldfragment renderen en de duur nakijken met `ffprobe` (uit FFmpeg).
- **Lokaal doorzoeken op volledige tekst:** `SKILL.md`-bestanden indexeren in een lokale SQLite FTS5-tabel laat elke agent in milliseconden de juiste skill vinden zonder elke skill volledig in de context te laden.

## Configuratie en commando's

Maak een nieuw skill-skelet aan, link het naar agentmappen en verifieer strikte YAML en rooktests:

```bash
# 1. Scaffold the canonical skill directory
mkdir -p ~/.agents/skills/my-skill/{scripts,reference,tests}

# 2. Link into Claude Code and Gemini skill directories
mkdir -p ~/.claude/skills ~/.gemini/skills
ln -s ~/.agents/skills/my-skill ~/.claude/skills/my-skill
ln -s ~/.agents/skills/my-skill ~/.gemini/skills/my-skill

# Create ~/.agents/skills/my-skill/SKILL.md and tests/test.sh first
# (see Starter Templates & Checklists for the SKILL.md skeleton).

# 3. Verify YAML frontmatter length/syntax and run the skill smoke test
# Requires PyYAML (pip install pyyaml)
python3 -c '
import pathlib, yaml
p = pathlib.Path.home() / ".agents/skills/my-skill/SKILL.md"
fm = yaml.safe_load(p.read_text().split("---")[1])
assert fm["name"] == "my-skill"
assert len(fm["description"]) < 1024
print("OK:", fm["name"], len(fm["description"]), "chars")
'
bash ~/.agents/skills/my-skill/tests/test.sh
```

Controleer of afzonderlijke agentruntimes de skill vinden:

```bash
# Codex (local prompt-input check, zero model call)
codex debug prompt-input hi | grep my-skill

# GitHub Copilot CLI (strict YAML check)
copilot skill list

# OpenCode (close stdin so non-interactive run does not hang)
AGENT_PROFILE="flash-bulk"
opencode run "List the exact names of every skill your skill tool offers" --agent "$AGENT_PROFILE" < /dev/null
```

Voorbeeldopbouw voor `tests/test.sh` (snel, deterministisch, nul geheimen):

```bash
#!/usr/bin/env bash
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# Verify helper script parses CLI flags and outputs expected structure on synthetic input
python3 "$SKILL_DIR/scripts/run_tool.py" --help >/dev/null
echo "PASS: my-skill smoke test"
```

## Probleemoplossing

| Symptoom | Waarschijnlijke oorzaak | Oplossing |
| :--- | :--- | :--- |
| GitHub Copilot CLI of een andere strikte lader slaat een skill geruisloos over | Ongequote `: ` in `description:` of `description` is `>= 1024` tekens | Zet dubbele aanhalingstekens rond `description`, kort in onder 1024 tekens en valideer met het PyYAML-stukje hierboven. |
| Claude Code of Gemini CLI vindt een hernoemde skill niet | Symlink onder `~/.claude/skills/` of `~/.gemini/skills/` wijst nog naar de oude canonieke map | Verwijder de dode symlink, leg een nieuwe `ln -s ~/.agents/skills/<naam> ...` en check dat `name:` in `SKILL.md` gelijk is aan de mapnaam. |
| Geautomatiseerde `opencode run`-skillcheck blijft eindeloos hangen | Niet-interactieve CLI wachtte op EOF op standaard-invoer | Voeg altijd `< /dev/null` toe aan niet-interactieve CLI-controles. |

## Faalwijzen en eerlijke grenzen

- **Groene rooktests bewijzen geen uitvoerkwaliteit:** `tests/test.sh` bevestigt dat YAML parseert, symlinks kloppen en scripts draaien zonder crashen. Het bewijst **niet** dat een door een **LLM** (large language model) gegenereerd rapport, slidedeck of codewijziging voldoet aan menselijke kwaliteitseisen.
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

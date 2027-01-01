---
title: Hoe weet je of een aanpassing werkt?
description: Leg vast wat de gebruiker moet kunnen doen, voer die taak uit en bewaar het resultaat bij de geteste versie.
lang: nl
translation_key: workflow-projectstate
---

# Hoe weet je of een aanpassing werkt? { #projectstate-v6 }

Noteer vooraf wat de gebruiker wil doen en welk resultaat je verwacht. Voer de taak uit en bewaar de uitkomst bij de geteste versie. De projectverantwoordelijke beslist over de aanvaarding.

Kan een gebruiker een beschadigd bestand importeren? Ook als alle afzonderlijke tests slagen, tel je hoeveel records bewaard zijn en kijk je welke apart staan.

Voor ontwikkelaars die met programmeerassistenten werken. De voorbeelden gebruiken Git, Python 3.11+ en Bash op Linux, macOS of Windows met het Windows-subsysteem voor Linux (WSL).

## Wat gaat er tussen sessies verloren? { #probleem }

Een agent kan een taak al als klaar beschouwen zodra de afzonderlijke tests slagen of `git status` geen wijzigingen meer toont. Als een lang gesprek automatisch wordt samengevat om plaats te maken (*compaction*), kan er een vereiste wegvallen. Ook vaste afspraken in `AGENTS.md` raken na verloop van tijd uit beeld (zie [hoe je een vergeten afspraak opspoort](../prompts/agent-failure-modes.md#4-why-prompt-nagging-scores-03-without-hooks)).

## Bewaar het doel en de resultaten in vier bestanden { #wat-in-de-praktijk-werkt }

Met **ProjectState v6** hou je in vier bestanden het doel, de huidige deeltaak (*slice*), de instructies voor de agent en het bewijs bij. De doorslaggevende controle voert de taak van de gebruiker uit. Het programma waarin de agent werkt, brengt de afspraken automatisch opnieuw onder de aandacht via kleine routines (*host hooks*).

```mermaid
flowchart TD
    owner["Menselijke eigenaar<br/>(PROJECT.md & Owner directives)"] --> slice["Actieve slice<br/>(STATE.yaml + kernflow)"]
    hooks["Host-hooks<br/>(owner-log + 6k opstartsamenvatting)"] -. injecteert regels & openstaande opdrachten .-> agent["Codingagent"]
    slice --> agent
    agent --> impl["Implemented"]
    impl --> verify["Resultaat vastleggen<br/>(projectstate_verify.py --run)"]
    verify -- "2 fouten op dezelfde grens" --> simplify["Two-strike vereenvoudiging:<br/>1 extra schakel weg & opnieuw draaien"]
    simplify --> impl
    verify -- "kernflow geslaagd" --> gate["projectstate_gate.py<br/>(exit 0)"]
    gate --> receipt["Vastgelegde versie controleren<br/>(--receipt --run)"]
    receipt --> decide["Menselijke beslissing<br/>(projectstate_decide.py accept/reject/waive)"]
```

### De kern van vier bestanden

Elk bestand heeft één duidelijke taak, en `README.md` blijft gewoon productdocumentatie:

| Pad | Enige taak | Wie mag dit aanpassen |
| :--- | :--- | :--- |
| `PROJECT.md` | Doelgebruiker, gewenst resultaat, scope, non-goals en vaste randvoorwaarden | Eigenaar (agents doen enkel voorstellen) |
| `STATE.yaml` | Eén actieve slice, acceptatiecriteria, kernflow, blokkades en exacte volgende stap | Agent werkt status bij; mens beslist over acceptatie |
| `AGENTS.md` | Eén beheerd blok met checksum (`projectstate:managed:start/end`) plus eigen projectregels en gedateerde opdrachten | Template vernieuwt beheerd blok; project beheert de rest |
| `evidence/<slice-id>/summary.md` | Uitgevoerde commando's, omgeving, waargenomen uitvoer, artefacten, eigenaarsbeslissing en open grenzen | Agent logt runs; script voegt beslissing toe |

#### Voorbeeld van `STATE.yaml` (actieve slice)

Fragment uit een aangemaakt bestand vóór de controle. Behoud de andere velden van het sjabloon.

```yaml
current_slice:
  id: s04-utf8-parser
  objective: "Keep valid UTF-8 lines even when a batch contains invalid bytes."
  status: implemented
  acceptance:
    - "Save all 48 valid lines in order and isolate the two malformed lines."
  primary_journey:
    description: "Compare both outputs with a known 50-line input."
    command: "python3 check_counts.py"
    environment: "Python 3.11 on Linux"
    status: not_run
    evidence: "evidence/s04-utf8-parser/summary.md"
validation:
  primary_journey: not_run
  automated_tests: not_run
  human_acceptance: pending
```

### Rangorde van waarheid

Status volgt drie vaste treden waarbij een lagere stap nooit een hogere overschrijft:

1. `implemented`: de code of configuratie bestaat.
2. `validated`: de vastgelegde kernflow heeft echt gedraaid en is geslaagd in de doelomgeving.
3. Alleen na uitdrukkelijke aanvaarding door de eigenaar wordt de status `accepted`. Afwijzen (`rejected`) en een uitzondering toestaan (`waived`) zijn afzonderlijke beslissingen.

Unittests, linters of een propere Git-status kunnen wel blokkades melden als ze falen, maar ze kunnen een niet-uitgevoerde of gefaalde kernflow **nooit** op groen zetten.

### Extern testbewijs buiten de repo

Een agent die `passed` in `STATE.yaml` zet, doet enkel een bewering. Met `projectstate_verify.py --receipt --run` draait het script het vastgelegde commando in een tijdelijke clone van `HEAD` (zonder je werkmap aan te raken) en schrijft het een JSON-bewijsbestand (`receipt`) gekoppeld aan de commit-SHA **buiten** de repository (standaard onder `~/.local/state/projectstate/journeys/<repo>/<slice>.json`).

### Tel de opgeslagen regels { #count-check }

Voer dit Bash-blok uit in een lege oefenmap. Het maakt een importprogramma en een controle voor de tekstcodering UTF-8. De controle vergelijkt beide opgeslagen bestanden byte voor byte met de verwachte regels. Het programma kan zonder foutmelding stoppen terwijl er een regel ontbreekt of dubbel staat.

```bash
cat > ingest.py <<'PY'
from pathlib import Path
import sys

with open("valid.txt", "wb") as good, open("quarantine.bin", "wb") as bad:
    for row in Path(sys.argv[1]).read_bytes().splitlines(keepends=True):
        try:
            row.decode("utf-8")
        except UnicodeDecodeError:
            bad.write(row)
        else:
            good.write(row)
PY

cat > check_counts.py <<'PY'
from pathlib import Path
import subprocess, sys, tempfile

parser = Path(__file__).with_name("ingest.py").resolve()
with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    rows = [f"row-{i}\n".encode() for i in range(48)]
    broken = [b"\xff\n", b"\xfe\n"]
    sample = root / "mixed_utf8.log"
    sample.write_bytes(b"".join(rows[:24] + broken + rows[24:]))
    subprocess.run([sys.executable, parser, sample], cwd=root, check=True)
    good = (root / "valid.txt").read_bytes().splitlines(keepends=True)
    bad = (root / "quarantine.bin").read_bytes().splitlines(keepends=True)
    print(f"valid={len(good)} quarantined={len(bad)}")
    if (len(good), len(bad)) != (48, 2) or good != rows or bad != broken:
        raise SystemExit("Unexpected counts, contents or order")
PY
python3 check_counts.py
```

#### Voorbeeld van een extern JSON-bewijsbestand

Voorbeeld uit `s04-utf8-parser.json` met de bijbehorende regel uit `s04-utf8-parser.log`. Het eerste bestand bevat de afsluitcode, het tweede de uitvoer.

```json
{
  "format": "projectstate-journey-receipt/1",
  "repository": "log-ingest-demo",
  "slice": "s04-utf8-parser",
  "head": "7c91e4a2b8f3019d55a0e2c44f8129ab0c7e13d2",
  "ran_in": "clone-of-head",
  "command": "python3 check_counts.py",
  "exit_code": 0,
  "result": "passed"
}
```

```text
valid=48 quarantined=2
```

Zet in de oefenkopie `if row == b"row-0\n": continue` vlak voor `try:`, even ver ingesprongen. Voer `python3 check_counts.py` uit. De import geeft nog steeds code 0, maar de controle toont `valid=47 quarantined=2` en stopt met code 1. Laat de taak op `implemented` staan. Haal de fout weg, herhaal de test en controleer of repository, taak, commando en commit overeenkomen met het bewijs. Probeer [een tweede importfout](templates-and-checklists.md#first-repair).


Vergelijk het bewijs met de huidige versie. Gebruik deze labels bij de overdracht.

- `run passed` / `run FAILED`: door het script waargenomen run die overeenkomt met het vastgelegde commando en de commit.
- `receipt stale` betekent dat het commando of de geteste versie niet meer overeenkomt.
- `receipt invalid`: de metadata klopt niet met de repository of de slice.
- `record only`: er is geen extern bewijsbestand; enkel de tekst in de repo dient als claim.

### Host-hooks en wat de `Stop`-controle opvangt

Door de host-hooks van ProjectState te installeren (Claude Code via `.claude/settings.json` en OpenCode via `.opencode/plugins/projectstate.js`) dwingt de runtime zelf geheugen af:

1. **Woordelijk promptlog:** Elke opdracht van de eigenaar komt in een door Git genegeerd lokaal logboek (`.projectstate/owner-log.md`) met automatische filtering van geheimen.
2. **Compacte samenvatting bij start en na contextcompressie (`<= 6.000` tekens):** Vers opgebouwd uit bestanden en Git, met vaste beperkingen, de actieve slice, de status van het externe bewijs, openstaande beslissingen en de laatste drie verzoeken.
3. Bij het afsluiten krijg je een herinnering om blijvende afspraken te bewaren. De controle van de repository meldt `OUTCOME NOT VALIDATED` (code 1) bij onvolledig bewijs en `RECORDED OUTCOME VALIDATED` (code 0) bij een geldig geslaagd resultaat. Ongeldige gegevens geven code 2. Het externe bewijs controleer je apart.

### Two-strike vereenvoudiging en runtime-onafhankelijkheid

- **Two-strike vereenvoudiging:** Na **twee aangetoonde fouten** op dezelfde grens stop je met patches stapelen. Noteer welke aanname niet klopt, schrap of omzeil één extra schakel en draai de kleinste echte kernflow opnieuw.
- **Runtime-onafhankelijkheid:** Je applicatiecode mag `PROJECT.md`, `STATE.yaml`, `AGENTS.md` of `evidence/` nooit importeren of nodig hebben. Als je die vier bestanden verwijdert, moet je product gewoon blijven draaien.

## Configuratie en commando's

Clone eerst [ProjectState_Template](https://github.com/lennertvhoy/ProjectState_Template) `[EN]` en start een nieuwe repo of neem een bestaande op:

```bash
git clone https://github.com/lennertvhoy/ProjectState_Template.git
cd ProjectState_Template
project="$(dirname "$PWD")/your-project"

# Nieuw project
python3 scripts/init_template.py new --name "Your Project" --target "$project"
```

Heb je al een project? Sla het commando `new` over en stel `project` in op het absolute pad naar je project. Bekijk de wijzigingen voor je ze toepast.

```bash
python3 scripts/init_template.py adopt --name "Your Project" --target "$project" --dry-run
python3 scripts/init_template.py adopt --name "Your Project" --target "$project"
```

Vul de velden in `PROJECT.md` en `STATE.yaml` in, vermeld het commando dat een gebruiker zou uitvoeren en maak een commit met de bestanden die je wilt testen. De externe controle gebruikt de laatste commit. De optionele hooks zijn bedoeld voor Claude Code en OpenCode.

```bash
python3 scripts/projectstate_hooks.py install --root "$project" --host all
```

Leg de uitvoering eerst vast in het project. Controleer de bestanden en het bewijs en neem ze op in een commit. Voer daarna het tweede blok uit vanuit de sjabloonmap om die versie onafhankelijk te controleren. Met `--receipt` blijft `STATE.yaml` ongewijzigd.

```bash
(cd "$project" && python3 scripts/projectstate_verify.py --run &&
  python3 scripts/projectstate_gate.py)
```

```bash
python3 scripts/projectstate_verify.py --root "$project" --receipt --run
```

Bevestig alleen als het resultaat overeenkomt met wat je verwachtte.

```bash
python3 scripts/projectstate_decide.py "$project" accept "CLI-uitvoer geverifieerd op schone clone"
```

Latere template-updates toepassen zonder aan je eigen `PROJECT.md`, `STATE.yaml` of `evidence/` te komen:

```bash
python3 scripts/projectstate_update.py --target "$project"
python3 scripts/projectstate_update.py --target "$project" --apply
```

Het sjabloon bevat nu [19 regels met vaste instructies](https://github.com/lennertvhoy/ProjectState_Template/blob/main/core/AGENTS.managed.md) `[EN]`. De controles in de code bleven behouden. Lees [waarom zichtbare tests fouten kunnen missen](../prompts/correlated-verifier-problem.md) voor je je eigen instructies inkort.

## Valkuilen en eerlijke grenzen

- **Placeholders falen bewust:** Een pas aangemaakte repo faalt `projectstate_gate.py` (exit `1`) totdat je de standaardteksten invult en een echte kernflow draait.
- **Wat de check niet bewijst:** `projectstate_gate.py` is alleen-lezen en voert geen projectcode uit. Het script kan geen productkwaliteit beoordelen en niet aantonen dat een handmatig ingetypt resultaat klopt.
- **Reikwijdte van het externe bewijs:** Het JSON-bestand bewijst dat het commando slaagde op een clone van `HEAD`; niet-gecommitte wijzigingen in je werkmap zitten daar niet in.
- **Houd `.projectstate/` in `.gitignore`:** Lokale promptlogs kunnen gevoelige context bevatten en horen nooit op een publieke remote.

## Verder lezen

- [ProjectState_Template op GitHub](https://github.com/lennertvhoy/ProjectState_Template) `[EN]`
- [StudyState](studystate.md): leerworkflow in platte bestanden met FSRS-5 (een algoritme voor gespreid herhalen).
- [Wave Orchestration](wave-orchestration.md): meerdere agents veilig laten samenwerken.
- [Starter Templates & Checklists](templates-and-checklists.md): kopieerbare startbestanden.
- [Secret Hygiene & Exports](../safety/secret-hygiene-and-exports.md): geheimen buiten publieke exports houden.

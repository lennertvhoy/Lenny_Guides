---
title: ProjectState v6
description: Een repo-first workflow in vier platte bestanden met host-hooks, extern testbewijs gekoppeld aan je commit en concrete STATE.yaml-voorbeelden.
lang: nl
translation_key: workflow-projectstate
---

# ProjectState v6

Alle tests slagen. Kan een gebruiker ook een beschadigd bestand importeren? ProjectState bewaart het doel, de huidige deeltaak (de *slice*), de instructies voor de agent en de testresultaten in vier bestanden. De belangrijkste controle voert de import uit en telt hoeveel records er bewaard zijn.

Voor ontwikkelaars die met AI-agents werken. De voorbeelden gebruiken Git, Python 3.11+ en Bash op Linux, macOS of Windows met het Windows-subsysteem voor Linux (WSL).

## Probleem

Codingagents verliezen gespreksregels zodra contextvensters vollopen en samengevat worden. Bovendien melden ze werk vaak als "klaar" na een paar unittests of een schone `git status`, terwijl de echte toepassing nog niet werkt. Zonder host-hooks verwateren statische regels in `AGENTS.md` binnen enkele tientallen beurten (zie [Failure Mode #4](../prompts/agent-failure-modes.md#4-why-prompt-nagging-scores-03-without-hooks)).

## Wat in de praktijk werkt

ProjectState v6 herleidt projectopvolging tot **vier bestanden**, laat een echt gedraaide kernflow zwaarder wegen dan elke losse unittest en schuift regelbehoud weg uit prompts naar lichte host-hooks.

```mermaid
flowchart TD
    owner["Menselijke eigenaar<br/>(PROJECT.md & Owner directives)"] --> slice["Actieve slice<br/>(STATE.yaml + kernflow)"]
    hooks["Host-hooks<br/>(owner-log + 6k opstartsamenvatting)"] -. injecteert regels & openstaande opdrachten .-> agent["Codingagent"]
    slice --> agent
    agent --> impl["Implemented"]
    impl --> verify["Onafhankelijke run<br/>(projectstate_verify.py --receipt --run)"]
    verify -- "2 fouten op dezelfde grens" --> simplify["Two-strike vereenvoudiging:<br/>1 extra schakel weg & opnieuw draaien"]
    simplify --> impl
    verify -- "kernflow geslaagd" --> gate["projectstate_gate.py<br/>(exit 0)"]
    gate --> decide["Menselijke beslissing<br/>(projectstate_decide.py accept/reject/waive)"]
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

```yaml
schema_version: 6
active_slice:
  id: S04-utf8-parser
  title: Handle malformed UTF-8 lines without aborting batch ingest
  status: validated          # implemented | validated | accepted
  primary_journey:
    command: "python3 -m app.ingest fixtures/mixed_utf8.log --strict-summary"
    expected: "exit 0, 2 malformed lines quarantined, 48 valid records emitted"
  acceptance_criteria:
    - "Quarantines invalid UTF-8 bytes into warnings without crashing"
    - "Emits exact valid/quarantined counts computed in Python"
  blockers: []
  next_action: "Await human review via projectstate_decide.py"
owner_decision:
  status: pending
```

### Rangorde van waarheid

Status volgt drie vaste treden waarbij een lagere stap nooit een hogere overschrijft:

1. `implemented`: de code of configuratie bestaat.
2. `validated`: de vastgelegde kernflow heeft echt gedraaid en is geslaagd in de doelomgeving.
3. `accepted`: een expliciete menselijke beslissing (`accept`, `reject` of `waive`) staat vastgelegd in `evidence/<slice-id>/summary.md` en `STATE.yaml`.

Unittests, linters of een propere Git-status kunnen wel blokkades melden als ze falen, maar ze kunnen een niet-uitgevoerde of gefaalde kernflow **nooit** op groen zetten.

### Extern testbewijs buiten de repo

Een agent die `passed` in `STATE.yaml` zet, doet enkel een bewering. Met `projectstate_verify.py --receipt --run` draait het script het vastgelegde commando in een tijdelijke clone van `HEAD` (zonder je werkmap aan te raken) en schrijft het een JSON-bewijsbestand (`receipt`) gekoppeld aan de commit-SHA **buiten** de repository (standaard onder `~/.local/state/projectstate/journeys/<repo>/<slice>.json`).

#### Voorbeeld van een extern JSON-bewijsbestand

```json
{
  "schema": "projectstate.journey_receipt.v1",
  "repo_name": "log-ingest-demo",
  "slice_id": "S04-utf8-parser",
  "head_sha": "7c91e4a2b8f3019d55a0e2c44f8129ab0c7e13d2",
  "command": "python3 -m app.ingest fixtures/mixed_utf8.log --strict-summary",
  "exit_code": 0,
  "duration_sec": 0.42,
  "status": "run passed",
  "recorded_at_utc": "2026-12-08T14:22:09Z"
}
```

Rapporten vergelijken dat externe bestand met de repo en geven elke slice een eerlijk label:

- `run passed` / `run FAILED`: door het script waargenomen run die overeenkomt met het vastgelegde commando en de commit.
- `receipt stale`: het commando werd aangepast nadat het bewijsbestand werd geschreven.
- `receipt invalid`: de metadata klopt niet met de repository of de slice.
- `record only`: er is geen extern bewijsbestand; enkel de tekst in de repo dient als claim.

### Host-hooks en wat de `Stop`-controle opvangt

Door de host-hooks van ProjectState te installeren (Claude Code via `.claude/settings.json` en OpenCode via `.opencode/plugins/projectstate.js`) dwingt de runtime zelf geheugen af:

1. **Woordelijk promptlog:** Elke opdracht van de eigenaar komt in een door Git genegeerd lokaal logboek (`.projectstate/owner-log.md`) met automatische filtering van geheimen.
2. **Compacte samenvatting bij start en na contextcompressie (`<= 6.000` tekens):** Vers opgebouwd uit bestanden en Git, met vaste beperkingen, de actieve slice, de status van het externe bewijs, openstaande beslissingen en de laatste drie verzoeken.
3. **Stop-hook-check:** Vraagt bij afsluiten om blijvende regels met datum onder `## Durable constraints` vast te leggen, en draait `projectstate_gate.py` zodat zelfverklaarde `validated`-claims meteen falen:

```text
# Voor externe verificatie (agent zette status=validated na enkel pytest):
$ python3 scripts/projectstate_gate.py
[FAIL] slice S04-utf8-parser claims status=validated, but evidence/S04-utf8-parser/summary.md
       records unit tests only and external receipt status is `record only`.
[EXIT 1]

# Na `projectstate_verify.py --receipt --run` en het loggen van de echte uitvoer:
$ python3 scripts/projectstate_gate.py
[OK] core files valid | active slice S04-utf8-parser | receipt=run passed (HEAD 7c91e4a)
[EXIT 0]
```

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

```bash
python3 scripts/projectstate_verify.py --root "$project" --receipt --run
(cd "$project" && python3 scripts/projectstate_gate.py)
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

---
title: "ProjectState v6"
description: "Een repo-first coördinatieworkflow van vier bestanden met host-hooks, externe gebruikersreis-ontvangstbewijzen en strikte waarheidsrangorde."
---

# ProjectState v6

Een repo-first coördinatieworkflow (de repo is de bron van waarheid) die codingagents over sessies heen verankerd houdt op één menselijk vastgelegde uitkomst, één actieve slice en één echte gebruikersreis.

## Probleem

Codingagents vergeten gespreksregels zodra contextvensters vollopen en samengeperst worden, en ze verklaren werk routinematig "klaar" op basis van unittests, linters of een propere `git status` terwijl de eigenlijke applicatie nog steeds stuk is. In gecontroleerde handoff-evaluaties (`n=3` ketens met 30 tussenliggende prompts tussen de regel en de beurt die ze nodig had) behield statische tekst in `AGENTS.md` slechts **0/3** enkel-in-chat gegeven eigenaar-restricties op zowel kleinere als middelgrote modellen, en beweerden agents onder statische contracten "klaar" te zijn terwijl een verborgen check faalde in **3/3** ketens.

## Wat in de praktijk werkt

ProjectState v6 snijdt de workflow terug tot **vier bestanden**, laat een echt uitgevoerde gebruikersreis boven elke secundaire controle uitsteken en verplaatst het onthouden van regels van proza in prompts naar lichtgewicht host-hooks.

```mermaid
flowchart TD
    owner["Menselijke eigenaar<br/>(PROJECT.md & Owner directives)"] --> slice["Actieve slice<br/>(STATE.yaml + primaire reis)"]
    hooks["Host-hooks<br/>(owner-log + 6k opstartbrief)"] -. injecteert regels & openstaande opdrachten .-> agent["Codingagent"]
    slice --> agent
    agent --> impl["Implemented"]
    impl --> verify["Onafhankelijke run<br/>(projectstate_verify.py --receipt --run)"]
    verify -- "2 fouten op dezelfde grens" --> simplify["Two-strike vereenvoudiging:<br/>1 bewegend deel weg & opnieuw draaien"]
    simplify --> impl
    verify -- "gebruikersreis geslaagd" --> gate["projectstate_gate.py<br/>(exit 0)"]
    gate --> decide["Menselijke beslissing<br/>(projectstate_decide.py accept/reject/waive)"]
```

### De kern van vier bestanden

Elk bestand heeft één duidelijke verantwoordelijkheid, en `README.md` blijft productdocumentatie in plaats van een tweede statustracker:

| Pad | Enige verantwoordelijkheid | Wie wijzigingen beheert |
| :--- | :--- | :--- |
| `PROJECT.md` | Doelgebruiker, productuitkomst, scope, non-goals en duurzame beperkingen | Menselijke eigenaar (agents doen enkel voorstellen) |
| `STATE.yaml` | Eén actieve slice, acceptatiecriteria, primaire gebruikersreis, blokkades, exacte volgende actie | Agent werkt status bij; mens beslist over acceptatie |
| `AGENTS.md` | Eén beheerd blok met checksum (`projectstate:managed:start/end`) plus projectspecifieke regels en gedateerde opdrachten van de eigenaar | Template vernieuwt beheerd blok; project beheert de rest |
| `evidence/<slice-id>/summary.md` | Uitgevoerde commando's, omgeving, waargenomen uitvoer, artefacten, eigenaarbeslissing en open grenzen | Agent logt runs; tool voegt menselijke beslissing toe |

### Rangorde van waarheid

Status volgt een strikte ladder waarop een lagere trede nooit een hogere overschrijft:

1. `implemented`: de code of configuratie bestaat.
2. `validated`: de benoemde primaire gebruikersreis heeft echt gedraaid en is geslaagd in de benoemde omgeving.
3. `accepted`: een expliciete menselijke beslissing (`accept`, `reject` of `waive`) staat vastgelegd in `evidence/<slice-id>/summary.md` en `STATE.yaml`.

Unittests, repo-validators of een propere Git-boom kunnen wel blokkades toevoegen als ze falen, maar ze kunnen een niet-uitgevoerde of gefaalde primaire gebruikersreis **nooit** groen stempelen.

### Externe ontvangstbewijzen voor gebruikersreizen

Een agent die `passed` in `STATE.yaml` typt, levert enkel een bewering. `projectstate_verify.py --receipt --run` draait het vastgelegde reiscommando in een tijdelijke clone van `HEAD` (zonder je werkmap aan te raken) en schrijft een aan de commit-SHA gekoppeld JSON-ontvangstbewijs (*receipt*) **buiten** de repository (standaard onder `~/.local/state/projectstate/journeys/<repo>/<slice>.json`).

Overzichtsrapporten vergelijken dat externe ontvangstbewijs met de gegevens in de repo en labelen elke slice eerlijk:

- `run passed` / `run FAILED` — door de tool waargenomen run die overeenkomt met het vastgelegde commando en de commit-context.
- `receipt stale` — het vastgelegde reiscommando is gewijzigd nadat het ontvangstbewijs is geschreven.
- `receipt invalid` — de metadata van het ontvangstbewijs klopt niet met de repository of de slice.
- `record only` — er bestaat geen extern ontvangstbewijs; enkel de tekst in de repo dient als bewijs.

### Host-hooks (`0/3 -> 3/3` regelbehoud)

Erop vertrouwen dat een agent een regel uit de chat onthoudt faalt systematisch. Door de host-hooks van ProjectState te installeren (voor Claude Code via `.claude/settings.json` en voor OpenCode via `.opencode/plugins/projectstate.js`) dwingt de host-runtime geheugen mechanisch af:

1. **Woordelijk promptlog:** Elke opdracht van de eigenaar wordt toegevoegd aan een door Git genegeerd lokaal logboek (`.projectstate/owner-log.md`) met best-effort afscherming van geheimen. Geplakte blokken en planner-charters worden weggefilterd zodat ruis de herinnering niet vervuilt.
2. **Begrensde opstart- en post-compressiebrief (`<= 6.000` tekens):** Vers opgebouwd uit bestanden en Git — met duurzame beperkingen, de actieve slice, of de gebruikersreis een echt ontvangstbewijs heeft dan wel `record only` is, openstaande eigenaarbeslissingen, nog niet vastgelegde blijvende regels en de laatste drie opdrachten.
3. **Stop-hook-poort en vastlegvraag:** Gaf de eigenaar tijdens de sessie een blijvende instructie, dan vraagt de hook bij afsluiten één keer om die woordelijk met datum onder `## Durable constraints` op te nemen, en draait meteen de alleen-lezen poortcontrole zodat scheve statusbestanden direct zichtbaar zijn.

In gecontroleerde handoff-evaluaties (`n=3` ketens, 30 afleidende prompts) trokken deze hooks het behoud en vastleggen van restricties op van **0/3** naar **3/3** op zowel kleinere als middelgrote modellen.

### Two-strike vereenvoudiging en runtime-onafhankelijkheid

- **Two-strike vereenvoudiging:** Na **twee aangetoonde fouten** op dezelfde oplevergrens stop je met patches op hetzelfde mechanisme stapelen. Noteer welke aanname je herziet, haal één bewegend onderdeel weg of omzeil het, en draai de kleinste echte gebruikersreis opnieuw. De poort blokkeert verdere slice-afsluiting tot die review bestaat.
- **Runtime-onafhankelijkheid:** Productcode mag `PROJECT.md`, `STATE.yaml`, `AGENTS.md` of `evidence/` nooit importeren, parsen of nodig hebben om te starten of draaien. Als je de coördinatielaag verwijdert, moet de applicatie ongewijzigd blijven werken.

## Configuratie en commando's

Initialiseer een nieuwe projectrepo of adopteer een bestaande vanuit een checkout van [ProjectState_Template](https://github.com/lennertvhoy/ProjectState_Template) (`--target` verwacht een absoluut pad zonder `..`):

```bash
# Nieuw project (standaard core-profiel; gebruik --profile hardened alleen wanneer blootstelling dat vereist)
python3 scripts/init_template.py new --name "Your Project" --target /path/to/your-project

# Bestaande repository adopteren zonder de eigen README.md te overschrijven
python3 scripts/init_template.py adopt --name "Your Project" --target /path/to/your-project --dry-run
python3 scripts/init_template.py adopt --name "Your Project" --target /path/to/your-project
```

Installeer de host-hooks, verifieer de primaire gebruikersreis naar een extern ontvangstbewijs, draai de poortcontrole en leg de menselijke beslissing vast:

```bash
# 1. Host-hooks installeren (Claude Code + OpenCode)
python3 scripts/projectstate_hooks.py install --root /path/to/your-project --host all

# 2. Vastgelegde gebruikersreis uitvoeren in een tijdelijke HEAD-clone en extern ontvangstbewijs schrijven
python3 scripts/projectstate_verify.py --root /path/to/your-project --receipt --run

# 3. Contract en bewijsconsistentie valideren (exit 0 = validated, 1 = onaf/geblokkeerd, 2 = ongeldige kern)
cd /path/to/your-project && python3 scripts/projectstate_gate.py

# 4. Menselijke beslissing vastleggen (accept | reject | waive)
python3 scripts/projectstate_decide.py /path/to/your-project accept "CLI-uitvoer geverifieerd op schone clone"
```

Wanneer de template wordt bijgewerkt, bekijk en pas mechanische updates toe zonder `PROJECT.md`, `STATE.yaml`, `evidence/` of je eigen `AGENTS.md`-secties aan te raken:

```bash
python3 scripts/projectstate_update.py --target /path/to/your-project
python3 scripts/projectstate_update.py --target /path/to/your-project --apply
```

## Faalmodi en eerlijke grenzen

- **Placeholders worden bewust geweigerd:** Een pas aangemaakte repo faalt `projectstate_gate.py` met opzet (exit `1`) totdat je `Not yet defined`, `TODO` en `TBD` vervangt en een echte gebruikersreis draait.
- **Wat de poort niet kan verifiëren:** `projectstate_gate.py` is alleen-lezen en voert nooit commando's uit de repo uit. Het script kan niet beoordelen of proza een goed product beschrijft, bewijzen dat een met de hand ingetypte run echt plaatsvond of verifiëren wie `projectstate_decide.py` draaide.
- **Reikwijdte van het ontvangstbewijs:** Een extern ontvangstbewijs toont aan dat de tool het commando tegen een `HEAD`-clone heeft waargenomen; het belet niemand met lokale schijftoegang om de JSON zelf te bewerken, en niet-gecommitte wijzigingen in je werkmap zitten niet in de `HEAD`-clone.
- **Onbeheerde en multi-repo wildgroei:** Houd `.projectstate/` in `.gitignore` zodat lokale promptlogs met gevoelige context nooit op een publieke remote belanden. Gebruik `projectstate_fleet.py --stdout` voor een alleen-lezen controle over een hele map met repositories zonder code uit die repo's uit te voeren.

## Verder lezen

- Brontemplate: [ProjectState_Template op GitHub](https://github.com/lennertvhoy/ProjectState_Template)
- Leerworkflow in platte bestanden: [StudyState](studystate.md)
- Meerdere agents veilig coördineren: [Wave Orchestration (Engels)](wave-orchestration.md)
- Kopieerbare startbestanden: [Templates & Checklists (Engels)](templates-and-checklists.md)
- Geheimen en publieke exports beschermen: [Secret Hygiene & Exports (Engels)](../safety/secret-hygiene-and-exports.md)

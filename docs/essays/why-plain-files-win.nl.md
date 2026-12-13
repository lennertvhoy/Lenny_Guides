---
title: "Waarom platte bestanden winnen"
description: "Taalmodellen hebben geen geheugen, enkel steigers. Waarom versiebeheerde Markdown- en YAML-bestanden in Git elke SaaS-chat en zwarte doos overleven."
---

# Waarom platte bestanden winnen

> *Je AI-chat is niet je project. Het is een vergankelijk transcript dat je huurt op iemand anders zijn server.*

De meeste AI-tools sluiten precies de waardevolste onderdelen van je werk op — doelen, beslissingen, voortgang, bewijs en halfgevormde architectuur — in propriëtaire chatthreads en ondoorzichtige SaaS-geheugenpanelen. Alles voelt soepel totdat een sessie wordt gecomprimeerd, een leverancier zijn prijzen omgooit, een model terugvalt of je simpelweg wilt nagaan waarom drie weken geleden een bepaalde keuze is gemaakt.

Platte Markdown en YAML onder Git ogen saai naast glanzende dashboards. Toch blijven ze winnen om één reden: **wanneer status leeft als versiebeheerde tekst in je eigen repository, lezen zowel mensen als agents exact dezelfde bron van waarheid en zit niets opgesloten in een zwarte doos.**

---

## AI heeft geen geheugen — alleen steigers

Taalmodellen zijn stateless functies. Wat verkocht wordt als "AI-geheugen" zijn externe steigers rond het model: chatlogs, voortschrijdende samenvattingen, vector-rankers en verborgen systeemprompts.

Omdat die steigers bij de meeste producten achter een chat-UI verstopt zitten, duiken drie structurele fouten op zodra een project groeit:

1. **Transcript-opzwelling vermomd als continuïteit.** Een audit van lokale SQLite-logs nadat drie flat-rate codingabonnementen onverwacht leegliepen, legde de echte dader bloot. Eén langlopende coördinatorsessie draaide **623 beurten** en verbrandde **153,1 miljoen verse ongecachete inputtokens** (`408:1` input-op-outputverhouding; gemiddeld **102.817 verse inputtokens per beurt**). **79%** van de beurten leverde minder dan 300 outputtokens op, maar verslond **69%** van alle verse inputtokens door telkens opnieuw het hele gesprek door te lezen. Het meten van de echte quotaverschuiving (`66% -> 74%` over 285 beurten) toonde dat ruwweg **600.000 verse inputtokens gelijkstonden aan 1% van het weekquotum**. Redeneerinspanning terugschroeven was de foute reflex; sessies pauzeren op **120 beurten of 6M verse inputtokens**, een compacte handoff wegschrijven en fris herstarten loste de lekstroom op.
2. **Goudvisgeheugen voor afgehamerde beslissingen.** Zonder een extern logboek voor ontwerpbeslissingen heropenen agents na elke contextcompressie opnieuw afgesloten architectuurdiscussies — en drijven ze langzaam terug naar defaults die je eerder al afwees.
3. **Onzichtbare veroudering.** Een vectorstore behandelt een notitie van twee jaar geleden en een breaking change van gisteren als buren. Platte bestanden laten je kennisverval expliciet stempelen (`730d` traag veranderend, `30d` matig, `7d` vluchtig, `1d` live) zodat verouderde context nooit als actueel feit doorgaat.

Probeer niet alles in één reusachtig chatvenster te proppen. Houd sessies wegwerpbaar en status duurzaam.

---

## Vier echte systemen gebouwd op platte bestanden

In vier open-source systemen in deze almanak losten gewone Markdown/YAML-bestanden onder Git concrete engineeringproblemen op waar chatlogs en ondoorzichtige databases stukliepen.

### 1. `ProjectState`: sturing zonder breekbaarheid

[`ProjectState_Template`](https://github.com/lennertvhoy/ProjectState_Template) herleidt projectopvolging voor agents tot vier platte bestanden:

- `PROJECT.md` — Doelgebruiker, uitkomst, scope, expliciete non-goals en duurzame beperkingen (in handen van de mens).
- `STATE.yaml` — Eén actieve slice, acceptatiecriteria, primaire gebruikersreis (*primary user journey*), blokkades en de exacte volgende actie.
- `AGENTS.md` — Eén beheerd blok met checksum plus projectspecifieke regels en gedateerde opdrachten van de eigenaar.
- `evidence/<slice-id>/summary.md` — Uitgevoerde commando's, omgeving, waargenomen uitvoer en menselijke beslissing.

Uit die vier tekstbestanden vloeien drie eigenschappen rechtstreeks voort. Ten eerste is de **rangorde van waarheid** controleerbaar: `implemented` promoveert nooit naar `validated` zonder dat de benoemde primaire gebruikersreis echt heeft gedraaid en is geslaagd, en `accepted` vereist een menselijke beslissing. Ten tweede draait `projectstate_verify.py --receipt --run` die reis in een tijdelijke clone van `HEAD` en schrijft een aan de commit-SHA gekoppeld ontvangstbewijs (*receipt*) **buiten** de repo — wat door een tool waargenomen runs scherp scheidt van zelfgetypte beweringen. Ten derde blijft **runtime-onafhankelijkheid** gewaarborgd: wis morgen alle vier de stuurbestanden en de productcode bouwt en draait ongewijzigd door.

### 2. `StudyState`: een leerbrein dat van jou blijft

[`StudyState_Template`](https://github.com/lennertvhoy/StudyState_Template) wijst propriëtaire flitskaart- en LMS-silo's af. Leerdoelen, bewijslogs, bronververscontroles en FSRS-5 spaced-review-wachtrijen leven als gewone Markdown en YAML onder Git.

Omdat de wachtrij en het beoordelingskader in leesbare bestanden staan:

- Eén juist antwoord zet een vaardigheid hooguit op `practiced`, nooit meteen op `confirmed`; hints houden de score conservatief.
- Een geplande herhaling overslaan wordt vastgelegd als expliciete override in plaats van stilzwijgend te verdwijnen.
- Een agent start vanuit een compact samengesteld contextpakket in plaats van maanden tutorgeschiedenis mee te slepen in elke prompt, en CI verifieert de FSRS-5-planner over de tijd via `--clock-offset-days 400`.

Wanneer je een cursus afrondt, exporteer je geen kreupele CSV uit een abonnementsapp. Je houdt een propere Git-repository over van wat je daadwerkelijk aantoonbaar beheerst.

### 3. `CognitionState`: waarheidsgrenzen in code

[`cognitionstate-template`](https://github.com/lennertvhoy/cognitionstate-template) onderzoekt blijvende, zelfmodellerende cognitieve lussen zonder duurzame identiteit en modelruis in één ondoorzichtige brij te mengen.

`cognitionstate doctor` dwingt harde waarheidsgrenzen op het bestandssysteem af: versiebeheerde canonieke status (`cognition/`) blijft strikt gescheiden van door Git genegeerde tijdelijke sporen (`runtime/current/`). Onbetrouwbare invoer wordt eerst in quarantaine gezet voordat ze aandacht krijgt, en modeluitvoer wordt **nooit** automatisch gepromoveerd tot canonieke waarheid. Combineer dat met een hexagonale Python-runtime (`domain/`, `ports/`, `application/`, `adapters/`) met een gescripte `FakeModel` en `DeterministicClock`, en identieke invoer levert bit-identieke JSONL-sporen nog vóór er één live LLM aan hangt.

### 4. `StatePort`: platte bestanden als lokaal applicatieplatform

[`StatePort-Source`](https://github.com/lennertvhoy/StatePort-Source) stelt de logische vervolgvraag: als platte bestanden in Git het best scoren op inzage en levensduur, moeten niet-ontwikkelaars dan voor altijd in een ruwe terminal leven?

Nee. StatePort draait lokale StateSpec-applicaties (te beginnen met `StudyState`) achter een webinterface — met goedkeuringen, runs, ontvangstbewijzen, back-ups, herstel als nieuwe applicatie en herstarts — terwijl de status van elke applicatie in een volledig leesbare lokale Git-repository blijft zitten. Zelfs de repository van *The Last Light* volgt datzelfde patroon: platte Markdown met een `CONTRIBUTING.md` voor thematische pull requests en een tweerichtingswoordenlijst die begrippen rechtstreeks aan hoofdstukken koppelt.

---

## Wanneer een database *wel* op zijn plaats is

Platte bestanden zijn geen religie; ze vormen de juiste **canonieke laag** voor status die mensen en agents netjes moeten kunnen lezen, diffen, mergen en back-uppen.

Waar je snelle zoekopdrachten of telemetrie nodig hebt — zoals 6.200 kennisfragmenten indexeren in SQLite FTS5 (`~60 ms` zoektijd) of ruwe LLM-tokenevents loggen — genereer je de database als een **afgeleide, herbouwbare index** vanuit de canonieke Markdown- en YAML-bestanden. Raakt de index beschadigd of wijzigt het schema? Wis hem en bouw hem in enkele seconden opnieuw op vanuit Git.

---

## Verder lezen

- **Workflows:** [ProjectState](../workflows/projectstate.md) · [StudyState](../workflows/studystate.md) · [Wave Orchestration (Engels)](../workflows/wave-orchestration.md)
- **Faalmodi en regels:** [Faalmodi van agents](../prompts/agent-failure-modes.md) · [Decisions & Heuristics (Engels)](../prompts/decisions-and-heuristics.md)
- **Boek (Engels):** [Chapter 8: State](../book/part-2-the-mind.md#chapter-8-state) · [Chapter 14: State Driven Development](../book/part-3-practical-core.md#chapter-14-state-driven-development)

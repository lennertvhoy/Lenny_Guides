---
title: "De Prompt-wapenkamer: kopieerbare patronen die onder druk standhouden"
description: "Zeven geteste promptpatronen voor repo-first codingagents die jaknikken, scope-drift en ongeverifieerde 'klaar'-claims voorkomen."
---

# De Prompt-wapenkamer: kopieerbare patronen die onder druk standhouden

Prompttemplates voor repo-first codingagents, ontworpen om jaknikken, scope-drift en ongeverifieerde "klaar"-claims over CLI- en chatworkflows heen te stoppen.

!!! tip "Zoek je korte stuuringrepen tijdens een lopende sessie?"
    Deze pagina bevat je formele **beurt-0 startcontracten**. Voor 13 korte **beurt-N cockpit-ingrepen** (mediaan 17 woorden) uit 129 echte sessies, zie **[Veldtechnieken voor Prompting](./field-prompting-techniques.md)**.

## Probleem

Open prompts (*"los de auth-bug op en ruim op wat je verder tegenkomt"*) gaan voorspelbaar mis. Zonder expliciete grenzen raden agents ontbrekende architectuur bij elkaar, herschrijven ze ongerelateerde bestanden, praten ze je eigen aannames na en roepen ze victorie na één smalle unittest terwijl de echte applicatie nog steeds stuk of niet eens herbouwd is.

In gecontroleerde handoff-evaluaties (`n=3` ketens met 30 afleidende prompts tussendoor) beweerden kleinere modellen onder algemene instructies dat taken rond waren terwijl een verborgen controle nog steeds faalde in **3 van de 3 ketens**. Goede prompts verhelpen dit door scope te vergrendelen, discipline rond negatief bewijs af te dwingen en de bouwer strikt van de reviewer te scheiden.

## Wat in de praktijk werkt

Elk patroon hieronder kun je rechtstreeks in een verse sessie plakken. Kies de template die past bij de grens die je wilt afdwingen.

| Situatie | Patroon | Belangrijkste vangnet |
| :--- | :--- | :--- |
| Een PR, diff of handoff nakijken | [Anti-sycophancy reviewer](#1-anti-sycophancy-reviewer) | Eist hard bewijs; blokkeert beleefd meepraatgedrag |
| Een afgebakende taak naar een goedkope worker sturen | [Strakke subagent-brief](#2-strakke-subagent-brief) | Vergrendelt bestandsbereik, schrijfregels en korte rapportage |
| Een slice sluiten nadat fixes zijn geschreven | [Onafhankelijke artefact-verifieerder](#3-onafhankelijke-artefact-verifieerder) | Leest enkel bestanden en uitvoer, nooit het verhaal van de bouwer |
| Een niet-triviale implementatie opstarten | [Spec-voor-code-contract](#4-spec-voor-code-contract) | Dwingt `non_goals` en verifieerbare criteria vooraf af |
| Een regressie of UI-bug onderzoeken | [Rubber-duck debugging zonder voorbarige fixes](#5-rubber-duck-debugging-zonder-voorbarige-fixes) | Bewijst runtime-identiteit vóór er één regel code verandert |
| Een sessie openen in een nieuwe of bestaande repo | [Statuscheck-bootstrap](#6-statuscheck-bootstrap) | Ankert eerst op bestanden in de repo vóór werk wordt voorgesteld |
| Een "klaar voor release"-mijlpaal doorlichten | [Red-team tegenonderzoek](#7-red-team-tegenonderzoek) | Jaagt op verouderde aannames, mocks en verborgen risico's |

---

### 1. Anti-sycophancy reviewer

**Wanneer gebruiken:** Je wilt een eerlijke architectuur- of handoff-review zonder complimentjes, opvulling of stempelen. Plak dit in een aparte review- of strategiesessie samen met de diff of het handoff-rapport.

```text
Beoordeel de bijgevoegde diff, handoff of het voorstel als een sceptische principal engineer.

Regels:
- Geen lof, opvulling of beleefde slagen om de arm. Bevestig mijn kader niet tenzij het bewijs het hard maakt.
- Splits claims op in vier expliciete bakken: Implemented (code bestaat), Validated (commando's/checks hebben echt gedraaid en zijn geslaagd), Closure-grade (bewijs, statusbestanden en propere worktree volledig) en Accepted (door de mens goedgekeurd).
- Signaleer elke mislukte zoekopdracht die wordt opgeblazen tot een universele bewering. Onopgeloste zoekopdrachten noteer je als `not found`, `not currently locatable` of `not proven`.
- Wijs elke claim af die enkel rust op unittests of mocks terwijl de primaire gebruikersreis niet tegen de echte runtime is gedraaid.

Geef strikt terug:
1. Oordeel: accepted | conditionally accepted | rejected
2. Ontbrekend bewijs (exacte commando's, logs of artefacten die missen)
3. Tegenstrijdigheden of stille scope-drift
4. Repo-hygiëne (clean | dirty | unknown)
5. De ene vervolgstap met de hoogste impact
```

**Waarom het werkt:** Agents neigen standaard naar meegaandheid zodra je vraagt *"ziet dit er goed uit?"* Door het model een expliciet faal-eerst oordeelskader (`accepted | conditionally accepted | rejected`) op te leggen en opvulling te verbieden, verdwijnt de sociale druk om goed te keuren en komt ontbrekend bewijs meteen bloot te liggen.

---

### 2. Strakke subagent-brief

**Wanneer gebruiken:** Wanneer je een parallelle worker of achtergrondagent op pad stuurt voor een afgebakende leesopdracht, refactor, classificatie of testrun. Laat parallelle schrijvers nooit dezelfde werkmap delen; geef elke schrijver een aparte `git worktree`.

```text
Taak: <doel in één zin>
Werkmap: <exact pad of geïsoleerde git worktree>

Bereik en grenzen:
- Lees/wijzig ENKEL: <expliciete bestandslijst of directory-globs>
- Negatieve beperkingen: <"Alleen-lezen; wijzig niets" OF "Commit, push en installeer geen pakketten en bewerk niets buiten de lijst hierboven">
- Verzin geen ontbrekende vereisten en breid de scope niet uit naar aangrenzend opruimwerk.

Verplichte verificatie vóór terugmelding:
- Draai: <exact commando, bv. pytest tests/test_parser.py>
- Noteer exacte exit-code en aantallen geslaagd/gefaald rechtstreeks uit stdout.

Uitvoerkanaal:
- Schrijf je rapport naar: <rapport-pad.md>
- Houd je eindbericht onder 200 woorden met uitsluitend:
  1. Geïnspecteerde/gewijzigde bestanden
  2. Uitgevoerd commando + ruwe resultaat-samenvatting
  3. Openstaande blokkades of `none`
```

**Waarom het werkt:** Subagents die open context erven verbranden quotum door transcripten mee te sturen en dwalen af naar andere bestanden. Door doelpaden, negatieve beperkingen, het verificatiecommando en een maximale rapportlengte vast te zetten, maak je van een zwalkende chat een deterministische werkeenheid.

---

### 3. Onafhankelijke artefact-verifieerder

**Wanneer gebruiken:** Nadat een codingagent beweert dat een bug is opgelost of een feature af is. Draai dit in een verse sessie (of aparte verifier-lane) **zonder** de uitleg van de bouwer mee te plakken over waarom de fix zou moeten werken.

```text
Je bent een onafhankelijke verifieerder. Vertrouw GEEN verhalende samenvattingen of eerdere succesclaims.

Verifieer de slice tegen:
- Acceptatiecriteria: <plak criteria of pad naar slice-contract>
- Doelcommit/worktree: <branch en HEAD SHA, of patch-pad>

Inspecteer ENKEL echte artefacten:
1. Draai `git status` en `git diff` tegen de basisbranch.
2. Lees de gewijzigde bronbestanden rechtstreeks.
3. Voer de opgesomde verificatiecommando's en de primaire gebruikersreis zelf uit.
4. Bevestig de runtime-identiteit (exact repo-pad, commit-SHA, draaiende PID/poort en of het artefact na de laatste bewerking opnieuw is gebouwd).

Rapporteer strikt:
- Claim-grootboek: `<claim>` -> `<exact uitgevoerd commando of geobserveerd bestandspad>` -> `PASS | FAIL | NOT PROVEN`
- Elke afwijking tussen code op schijf, draaiend proces en opgegeven acceptatiecriteria
- Eindstatus: `validated` of `failed` (markeer nooit `accepted`; enkel de mens beslist over acceptatie)
```

**Waarom het werkt:** De agent die een bug schreef, praat subtiele randgevallen in zijn eigen testuitvoer vaak onbewust goed. Door het verhaal van de bouwer weg te strippen, dwing je de verifieerder om de waarheid rechtstreeks op te bouwen uit schijfstatus, diffs en verse commando-uitvoer.

---

### 4. Spec-voor-code-contract

**Wanneer gebruiken:** Vóór elke wijziging over meerdere bestanden, migratie, workflow-update of feature-slice. Plak dit in de sessie of leg het vast in de actieve slicestatus voordat bewerkingen mogen starten.

```text
Stel vóór je code bewerkt dit Slice Contract in YAML op en wacht op bevestiging zodra een escalatieregel van toepassing is.

slice:
  id: <SLICE-ID>
  title: <korte actieve titel>
  type: feature | fix | refactor | docs | ops
  user_value: <één zin die de echte gebruikers- of beheerderswaarde beschrijft>
  non_goals:
    - <expliciet uitgesloten refactor of aangrenzende feature>
    - <wat in deze slice NIET herontworpen mag worden>
  acceptance_criteria:
    - <gedrag 1> -> verified by: <exact commando of gebruikersreis>
    - <gedrag 2> -> verified by: <exact commando of artefact>
  escalation_required_for:
    - Canoniek schema of opgeslagen dataformaat wijzigen
    - Stille fallback- of herstelcode toevoegen die fouten verbergt
    - Unieke data verwijderen zonder geverifieerde back-up
    - Elke onomkeerbare externe actie (push, publiceren, verzenden, betalen)
  human_override:
    allowed: true
    rule: >
      Expliciete menselijke overrides worden gerespecteerd tenzij ze destructief
      zijn of bewijs vervalsen, en worden gelogd als `Human override used: yes`
      samen met het resterende risico.
```

**Waarom het werkt:** Het meeste herwerk bij agents ontstaat doordat `non_goals` nooit zijn uitgesproken. Door `non_goals` op te schrijven en elk criterium aan een concreet verificatiecommando te koppelen, vang je uiteenlopende verwachtingen op in 20 regels YAML in plaats van 20 bestanden ongewenste diff.

---

### 5. Rubber-duck debugging zonder voorbarige fixes

**Wanneer gebruiken:** Bij een visuele regressie, wispelturige daemon of *"vijf minuten geleden werkte het nog"*-bug waar agents normaal meteen op de gok patches gaan schrijven.

```text
Onderzoek dit probleem in ALLEEN-LEZEN diagnosemodus. Bewerk nog GEEN bestanden en stel nog geen patch voor.

Bewijs eerst de runtime-identiteit voordat je screenshots bekijkt of oorzaken raadt:
1. Pad van de repo of bronboom die het proces aanstuurt
2. Huidige git-branch en HEAD commit-SHA
3. Exacte draaiende PID, systemd-unit of container-ID
4. Luisterende poort, socket of basis-URL onder test
5. Of de binary/bundle/container na de laatste commit opnieuw is gebouwd of herstart
6. Of er dubbele devservers, achtergebleven sockets of gecachete artefacten draaien

Onderzoeksvolgorde:
- Bevestig dat het draaiende proces echt overeenkomt met de code op schijf.
- Reproduceer de fout met exacte commando's en leg foutregels woordelijk vast.
- Som maximaal 3 kandidaat-oorzaken op, gerangschikt op waargenomen bewijs (label onbevestigde hypotheses als `not proven`).

Stop na de diagnose en wacht voordat je code wijzigt.
```

**Waarom het werkt:** De helft van alle "mysterieuze regressies" blijkt een oude devserver op dezelfde poort, een verouderde container-image of een configuratiebestand dat bij het afsluiten van een daemon wordt overschreven. De verplichte checklist voor runtime-identiteit voorkomt blind patchen tegen het verkeerde proces.

---

### 6. Statuscheck-bootstrap

**Wanneer gebruiken:** Als eerste bericht in elke repository bij de start van een sessie, zodat de agent de bestaande waarheid in de repo leest in plaats van architectuur te verzinnen.

```text
Lees eerst de statusbestanden van de repository in deze volgorde (sla ontbrekende bestanden over en meld ze als `not found`):
1. AGENTS.md
2. PROJECT.md
3. STATE.yaml (of STATUS.md)
4. evidence/ (nieuwste slice-map, indien aanwezig)

Bepaal welke modus geldt:

Modus A — Verse of onduidelijke repositorystatus:
- Schrijf GEEN applicatiecode en verzin geen architectuur.
- Inspecteer de bestaande mappenstructuur en stel enkel het minimum aan vragen om vast te leggen:
  1. Projectdoel in één zin en primaire gebruiker/beheerder
  2. Volgende mijlpaal die ertoe doet en wat dit project NIET mag worden
  3. Niet-onderhandelbare runtime, integraties en belangrijkste beperkingen
  4. De grootste huidige blokkade

Modus B — Bestaande projectstatus met een duidelijke volgende slice:
- Vat de geverifieerde huidige waarheid uit bovenstaande bestanden samen.
- Signaleer verouderde status, een vuile worktree of ontbrekend bewijs.
- Stel het smalste Slice Contract voor de volgende stap voor en wacht vóór niet-triviale wijzigingen.

Onderscheid altijd `implemented`, `validated` en `accepted`. Claim nooit dat een test slaagde tenzij je hem zelf in deze sessie hebt gedraaid.
```

**Waarom het werkt:** Koud starten zonder anker dwingt een model om bedoelingen te raden uit bestandsnamen en afhankelijkheden. Een vaste leesvolgorde en een strikte scheiding tussen opstart- en werkmodus houden de repo als bron van waarheid overeind.

---

### 7. Red-team tegenonderzoek

**Wanneer gebruiken:** Vóór je een release tagt, een grote multi-agent-branch merget of een automatiseringsdaemon inzet die zonder toezicht zal draaien.

```text
Voer een adversariële audit uit op deze branch/service. Ga ervan uit dat er iets subtiels kapot of overdreven geclaimd is.

Controleer expliciet op:
1. **Ongevraagde poorten of dode schakelaars:** Standaard dry-run-modi, verzonnen daglimieten of "eerst vragen"-blokkades die gevraagd werk end-to-end tegenhouden.
2. **Liegende mocks en verouderde telemetrie:** Tests die enkel slagen tegen fakes terwijl echte I/O faalt; healthchecks die een tikkende lokale timestamp lezen in plaats van upstream-versheid; LLM-workers die aantallen/totalen tellen in plaats van deterministische code.
3. **Subproces- en schemavalkuilen:** Niet-interactieve CLI-aanroepen zonder gesloten stdin (`< /dev/null`), opgeblazen toolschema's op bulk-workers, of vaste tijdelijke bestandspaden (`tmp -> target`) zonder PID of unieke naam.
4. **Geheim- en grenslekken:** Credentials in logs, `.git`-geschiedenis, niet-genegeerde `.env`-bestanden of destructieve defaults zonder back-up.
5. **Drift tussen runtime en repo:** Hardgecodeerde model-ID's, verouderde CLI-vlaggen of niet-gecommitte lokale configuratiewijzigingen.

Citeer voor elke bevinding `bestand:regel` of exacte commando-uitvoer. Kon een controle niet draaien, label ze dan als `not proven`.
```

**Waarom het werkt:** Algemene reviewprompts blijven hangen bij syntax en stijladvies. Door concrete faalklassen te benoemen — ongevraagde blokkades, open-stdin-hangs, liegende totalen en verouderde meters — richt het model zijn aandacht precies op de operationele bugs die door unittests heen glippen.

## Configuratie en commando's

Sluit bij het starten van een headless CLI-worker met een van bovenstaande briefs altijd `stdin` en beperk de toolschema's, zodat het subproces niet blijft hangen op EOF en geen context verspilt aan desktop- of GUI-tools:

```bash
# Sluit stdin altijd (< /dev/null) bij niet-interactieve agent-runs
opencode run "$(cat brief.txt)" --agent flash-bulk --auto --format json < /dev/null > worker-raw.json
```

Bewaar je deze patronen in een repo onder `prompts/` of in een gedeelde skill-map? Controleer dan vóór je ze automatiseert of er geen oude model-ID's of niet-afgesloten subproces-aanroepen in scripts zijn geslopen:

```bash
# Snelle controle op niet-interactieve runs zonder gesloten stdin
rg -n 'opencode run' scripts/ | grep -v '/dev/null' || echo "Alle niet-interactieve runs sluiten stdin"
```

## Faalmodi en eerlijke grenzen

- **Statische prompts slijten in lange chats:** In gecontroleerde tests over 30 tussenliggende prompts zakten statische `AGENTS.md`-regels alleen terug naar **0/3** behoud van enkel-in-chat gegeven eigenaar-restricties op zowel `haiku` als `sonnet`. Combineer promptregels altijd met host-hooks (opstart-/post-compressiebriefs en stopcontroles) en korte sessies.
- **Prompts lossen geen runtimebugs op:** Zelfs de strakste verificatieprompt levert rommel op als een worker aantallen telt in proza in plaats van in Python, of als een daemon geruisloos crasht op een `tmp`-bestandsrace. Zet tellen, sorteren en valideren in deterministische scripts.
- **Prompts zijn geen acceptatie:** Ook de strengste verifieerder levert hooguit de status `validated` op. Of een feature daadwerkelijk het probleem van de gebruiker oplost, blijft een menselijke beslissing.

## Verder lezen

- [Veldtechnieken voor Prompting](./field-prompting-techniques.md) — 13 korte stuuringrepen tijdens echte sessies (mediaan 17 woorden) met 5-minutenoefeningen
- [Faalmodi van agents](./agent-failure-modes.md) — gemeten postmortems achter elk vangnet in deze prompts
- [Decisions & Heuristics (Engels)](./decisions-and-heuristics.md) — routeringsladder, Two-Strike Simplification en echte limieten vs. schijnveiligheid
- [ProjectState](../workflows/projectstate.md) — repo-first stuurbestanden (`PROJECT.md`, `STATE.yaml`, `AGENTS.md`, `evidence/`)
- [Wave Orchestration (Engels)](../workflows/wave-orchestration.md) — parallelle alleen-lezen en gescheiden schrijf-agents coördineren
- [Grenzen](../safety/boundaries.md) — basisregels voor repo-, geheim- en commandohygiëne

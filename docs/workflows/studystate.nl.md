---
title: "StudyState"
description: "Een repo-first leerbrein in platte Markdown en YAML met FSRS-5 spaced review, conservatieve beheersingsbeoordeling en expliciete broncontroles."
---

# StudyState

Een repo-first leerbrein (de repo is de bron van waarheid) in platte Markdown en YAML dat codingagents aansturen met FSRS-5 spaced review, conservatieve beoordeling van beheersing en expliciete controles op bronveroudering.

## Probleem

AI-tutoren zijn sterk in snelle uitleg, maar over weken studeren raken ze je zwakke punten kwijt, blazen ze je niveau op na één gelukkig antwoord, beoordelen ze mild op wat ze *eigenlijk* bedoelden te vragen en overhoren ze je op verouderde feiten bij snel veranderende onderwerpen. Voortgang opslaan in een propriëtaire flitskaartapp of eindeloze chatthreads sluit je leergeschiedenis op waar versiebeheer noch andere tools ze kunnen controleren.

## Wat in de praktijk werkt

StudyState maakt van een Git-repository een controleerbaar leerbrein (`StudyState_Template`) waarmee elke codingagent kan werken. Je studeert niet rechtstreeks in de template zelf; je giet een persoonlijke leerinstantie uit de mal zodat latere updates van de template enkel scripts en protocollen bijwerken zonder aan je notities of scores te komen.

```mermaid
flowchart TD
    start["Sessiestart:<br/>lees contract + contextpakket + study_skill"] --> select["Deterministische activiteitkiezer"]
    select -->|"1. vervallen of achterstallig"| rev["FSRS-5 spaced review"]
    select -->|"2. verouderde/vluchtige bron"| fresh["recent_info_check"]
    select -->|"3. praktijk / conceptueel"| lab["Labo, diagram of papieren oefening"]
    select -->|"4. geoefende certificaatvaardigheid"| exam["Examenvraag"]
    select -->|"5. overig"| ret["Gerichte ophaling / zelf uitleggen"]
    rev & fresh & lab & exam & ret --> grade["Conservatieve beoordeling:<br/>1 goed antwoord -> practiced (nooit confirmed)"]
    grade -->|"zwak of terugval"| fsrs["Werk FSRS-5 stabiliteit & interval bij"]
    grade --> record["Leg bewijs + geraakte status vast<br/>& schrijf volgende actie"]
```

### Drie repository-modi

`state/STUDYSTATE_MODE.yaml` bewaakt strikte grenzen tussen de publieke mal en persoonlijke studieresultaten:

| Modus | Doel | Publiek veilig? |
| :--- | :--- | :--- |
| `template` | Algemene mal (`StudyState_Template`); nul leerstatus of persoonsgegevens | Ja |
| `bootstrap` | Pas gegoten instantie vóór het leerprofiel en het eerste leerdoel zijn ingevuld | Ja |
| `learner_instance` | Actieve leerrepo met profiel, doelen, bewijs, sessies en FSRS-wachtrij | Privé tenzij expliciet opgeschoond |

### Conservatieve beheersing en FSRS-5-planning

- **Beheersing wordt conservatief opgebouwd:** Een vaardigheid verschuift alleen na een beoordeeld antwoord of vastgelegd extern werkstuk. Eén juist antwoord zet een vaardigheid op `practiced`, nooit meteen op `confirmed`; antwoorden met hints of bijsturing blijven conservatief beoordeeld.
- **Vervallen herhalingen zijn leerschuld:** Zwakke of gemiste antwoorden komen in een spaced-review-wachtrij op basis van **FSRS-5** (`fsrs-rs`). Een afgeronde herhaling werkt stabiliteit, moeilijkheidsgraad en het volgende interval bij (of reset bij een terugval). Een vervallen herhaling overslaan wordt vastgelegd als expliciete override van de lerende in plaats van stilletjes te verdwijnen.
- **Controleerbare activiteitskeuze:** Bij elke beurt benoemt de agent welke prioriteitsregel de oefening koos:
  1. Vervallen of achterstallige herhalingen gaan altijd eerst.
  2. Verouderde, ontbrekende of onbekende bronnen bij vluchtige onderwerpen starten eerst een `recent_info_check` vóór een gezaghebbende vraag.
  3. Praktische of conceptuele vaardigheden sturen naar een labo, diagram of oefening op papier.
  4. Certificeringsdoelen met een `practiced`-vaardigheid sturen naar examenvragen.
  5. Al de rest stuurt naar gerichte ophaling of zelf uitleggen (*explain-back*).
- **Opstart via contextpakket:** Bij het begin van een sessie leest de agent een compact gegenereerd contextpakket en het bijbehorende `study_skills/<id>/SKILL.md`, in plaats van tokens te verbranden aan ruwe sessielogs.
- **Zusterpatroon voor onderzoek naar cognitieve architectuur:** [cognitionstate-template](https://github.com/lennertvhoy/cognitionstate-template) past dezelfde platte-bestanden-waarheidsgrens toe op deterministische onderzoeksruntimes — versiebeheerde canonieke status (`cognition/`) strikt gescheiden van door Git genegeerde tijdelijke sporen (`runtime/current/`) via `cognitionstate doctor`, harde invarianten zoals `moral_status.classification: unknown` en `default_decision: deny` in contracttests, en een gescripte `FakeModel` plus `DeterministicClock` vóór er ooit een live LLM wordt aangesloten.

## Configuratie en commando's

Giet een persoonlijke leerinstantie uit [StudyState_Template](https://github.com/lennertvhoy/StudyState_Template) (Python 3.10+, Git en PyYAML):

```bash
git clone https://github.com/lennertvhoy/StudyState_Template.git
cd StudyState_Template

# Giet een aparte leerinstantie (studeer nooit rechtstreeks in de template-checkout)
python3 scripts/create_instance.py --target ../Study_Me

# Bekijk of pas latere template-updates toe zonder je leerstatus aan te raken
python3 scripts/update_instance.py --target ../Study_Me
python3 scripts/update_instance.py --target ../Study_Me --apply
```

Verifieer de volledige leerlus, FSRS-5-planning in de toekomst (`--clock-offset-days 400`) en privacyhygiëne:

```bash
# Draai de tijdelijke replay-demo zonder een echte leerrepo aan te raken
python3 scripts/run_demo_replay.py

# Draai de primaire end-to-end gebruikersreis (gieten, studeren, herhalen, broncheck, updaten)
python3 scripts/test_instance_journey.py

# Draai de testsuite in echte tijd én 400 dagen gesimuleerd in de toekomst
python3 scripts/run_tests.py
python3 scripts/run_tests.py --clock-offset-days 400

# Controleer release-consistentie van de template, ProjectState-kern en repo-gezondheid
python3 scripts/template_release.py check
python3 scripts/projectstate_gate.py
python3 scripts/check_studystate.py

# Scan binnen een leerinstantie op persoonsgegevens vóór je iets deelt
python3 scripts/agent_privacy_check.py
```

Voor `cognitionstate-template` valideer je de statusgrenzen en draai je deterministische cyclussporen:

```bash
cognitionstate doctor
cognitionstate run --cycles 3
pytest && ruff check src tests && mypy src
```

## Faalmodi en eerlijke grenzen

- **Privacylekken in persoonlijke instanties:** Leerprofielen, zwakke punten en sessienotities zijn persoonsgegevens. Push een `learner_instance`-repository nooit naar een publieke remote zonder eerst `agent_privacy_check.py` te draaien en de diff expliciet te controleren.
- **Verse instanties zijn bewust ongevalideerd:** Een pas gegoten instantie faalt `projectstate_gate.py` opzettelijk totdat je de gewenste uitkomst in `PROJECT.md` invult en je eerste echte leertraject vastlegt.
- **Eerlijkheid van de tutor blijft afhankelijk van het promptcontract:** Deterministische scripts valideren schema's, FSRS-intervallen en statustransities, terwijl de `400`-dagen-offset-suite datumrekenfouten in CI opvangt; geen enkel script kan echter afdwingen dat een LLM een open uitleg streng beoordeelt als jij zelf genoegen neemt met milde feedback.
- **Domeinafbakening:** StudyState volgt menselijke beheersing over weken heen; software-oplevering hoort in [ProjectState](projectstate.md), en deterministische experimenten rond agent-architectuur horen in `cognitionstate-template`.

## Verder lezen

- Templates op GitHub: [StudyState_Template](https://github.com/lennertvhoy/StudyState_Template) en [cognitionstate-template](https://github.com/lennertvhoy/cognitionstate-template)
- Sturing voor software-oplevering: [ProjectState v6](projectstate.md)
- Domeinspecifieke studie-skills verpakken: [Reusable Skills (Engels)](reusable-skills.md)
- Startopzet voor studenten: [Studentenopstelling](../getting-started/student-setup.md)

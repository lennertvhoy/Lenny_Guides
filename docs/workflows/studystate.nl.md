---
title: StudyState
description: Studieplanning in gewone Markdown- en YAML-bestanden met FSRS-5 gespreid herhalen, strenge beheersingschecks en REVIEW_STATE.yaml-voorbeelden.
lang: nl
translation_key: workflow-studystate
---

# StudyState

Je gokte juist. Mag je tutor de vraag morgen overslaan? StudyState bewaart je antwoorden en hoe zeker je ervan was in tekstbestanden. **FSRS-5** (Free Spaced Repetition Scheduler) schat wanneer je elk onderwerp het best herhaalt. Een aparte regel bepaalt dat één juist antwoord nog geen bewijs is dat je de leerstof beheerst.

Voor je eigen notities heb je een AI-agent die code kan uitvoeren, Git en Python 3.10+ met PyYAML nodig. De voorbeelden gebruiken Bash op Linux, macOS of Windows met het Windows-subsysteem voor Linux (WSL). Voor de demo in je browser hoef je niets te installeren.

!!! tip "Probeer het in je browser"
    Vergelijk blokken met gespreid herhalen in het [labo over geheugencurves](../interactive/fsrs-readiness-visualizer.md). Verschuif de examendatum en bekijk wat er met de kans dat je het antwoord nog weet gebeurt.

## Probleem

AI-tutoren zijn handig voor een snelle uitleg, maar over meerdere weken studeren raken ze je zwakke plekken kwijt, noemen ze één gelukkige gok al "gekend", beoordelen ze te mild en overhoren ze verouderde feiten bij snel veranderende vakken. Bewaar je voortgang in een gesloten flashcard-app of lange chats, dan zit je leerhistoriek opgesloten buiten Git.

## Wat in de praktijk werkt

StudyState maakt van een Git-repository een controleerbaar studiesysteem (`StudyState_Template`) dat elke codingagent kan bedienen. Je studeert nooit rechtstreeks in de template zelf, maar maakt een aparte persoonlijke kopie aan zodat latere updates scripts bijwerken zonder aan je notities of scores te raken.

```mermaid
flowchart TD
    start["Sessiestart:<br/>lees contract + contextpakket + study_skill"] --> select["Deterministische activiteitkiezer"]
    select -->|"1. gepland voor vandaag of achterstallig"| rev["FSRS-5 gespreid herhalen"]
    select -->|"2. verouderde/vluchtige bron"| fresh["recent_info_check"]
    select -->|"3. praktijk / conceptueel"| lab["Labo, diagram of papieren oefening"]
    select -->|"4. geoefende examenvaardigheid"| exam["Examenvraag"]
    select -->|"5. overig"| ret["Actief ophalen / zelf uitleggen"]
    rev & fresh & lab & exam & ret --> grade["Strenge beoordeling:<br/>1 goed antwoord -> practiced (nooit confirmed)"]
    grade -->|"zwak of terugval"| fsrs["Werk FSRS-5 stabiliteit & interval bij"]
    grade --> record["Leg bewijs + status vast<br/>& schrijf volgende actie"]
```

### Drie repository-modi

`state/STUDYSTATE_MODE.yaml` houdt de publieke template strikt gescheiden van persoonlijke studieresultaten:

| Modus | Doel | Publiek veilig? |
| :--- | :--- | :--- |
| `template` | Algemene mal (`StudyState_Template`); geen persoonlijke data of leerstatus | Ja |
| `bootstrap` | Pas aangemaakte kopie voordat je profiel en eerste doel zijn ingevuld | Ja |
| `learner_instance` | Actieve studierepo met profiel, doelen, bewijs, sessies en FSRS-wachtrij | Privé tenzij expliciet opgeschoond |

### FSRS-5-planning en strenge beheersingschecks

StudyState gebruikt de exacte **FSRS-5 (`fsrs-rs` v2.0.0)** geheugencurve met 19 parameters:

```text
R(t, S) = (1 + (19 / 81) * (t / S)) ^ (-0.5)
# Bereikt exact R = 0.90 wanneer het aantal verstreken dagen t gelijk is aan stabiliteit S
```

Elk beoordeeld antwoord (`grade` + `confidence`) vertaalt zich vast naar een FSRS-score en een voorzichtige statusovergang:

| Resultaat van student | FSRS-score | Effect op stabiliteit en status |
| :--- | :--- | :--- |
| `wrong + low` / `wrong + med` / `partial` | `1` (`Again` / terugval) | Verhoogt `lapses`, verlaagt stabiliteit `S`, zet status op `weak` (`wrong <= 30`, `partial 35–50`) |
| `correct + low` | `2` (`Hard`) | Lichte winst in stabiliteit; eerste goede antwoord blijft `practiced` (max `50–55`) |
| `correct + medium` | `3` (`Good`) | Standaard winst; `confirmed` (`>= 70`) vereist minstens 2 afzonderlijke bewijsmomenten |
| `correct + high` | `4` (`Easy`) | Sterkste winst, maar kan na één enkel antwoord nog steeds niet naar `confirmed` springen |
| `geplande herhaling overslaan` | Geen | Logt expliciet `override_logged: true`; wist de wachtrij nooit stilletjes |

#### Voorbeeld van een `REVIEW_STATE.yaml`-diff na een terugval op dag 18

```diff
 skill_id: vlsm-cidr-allocation
-status: confirmed
-readiness: 78
-stability_days: 14.20
-difficulty: 4.82
-lapses: 0
-next_due: "2026-04-02"
+status: weak
+readiness: 30
+stability_days: 1.94
+difficulty: 6.18
+lapses: 1
+last_rating: 1        # wrong + medium confidence -> Again (terugval)
+next_due: "2026-03-20"
```

*(Speel dit verloop live na in de [FSRS-5 Readiness Visualizer](../interactive/fsrs-readiness-visualizer.md).)*

### Vaste prioriteitsvolgorde en compacte opstart

- **Controleerbare activiteitskeuze:** Bij elke beurt geeft de agent aan welke regel de volgende oefening kiest:
  1. Herhalingen die vandaag aan de beurt of achterstallig zijn gaan altijd eerst.
  2. Verouderde of ontbrekende bronnen bij snel veranderende vakken starten eerst een `recent_info_check`.
  3. Praktische of conceptuele vaardigheden sturen naar een labo, schema of oefening op papier.
  4. Examendoelen met status `practiced` sturen naar examenvragen.
  5. Al de rest stuurt naar **active recall** (actief ophalen uit je geheugen zonder naar je notities te kijken) of zelf uitleggen.
- **Compacte opstart:** Aan het begin van een sessie leest de agent een compact contextpakket en het bijbehorende `study_skills/<id>/SKILL.md`, in plaats van elke oude sessielog door te ploegen.

## Configuratie en commando's

Maak een eigen studierepo aan vanuit [StudyState_Template](https://github.com/lennertvhoy/StudyState_Template) `[EN]` (Python 3.10+, Git en PyYAML):

```bash
git clone https://github.com/lennertvhoy/StudyState_Template.git
cd StudyState_Template
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt

# Maak een aparte studierepo aan (studeer niet rechtstreeks in de template)
python3 scripts/create_instance.py --target ../Study_Me

# Bekijk of pas latere template-updates toe zonder aan je leerstatus te raken
python3 scripts/update_instance.py --target ../Study_Me
python3 scripts/update_instance.py --target ../Study_Me --apply
```

Controleer de volledige leerflow, FSRS-5-planning over 365 dagen en privacychecks:

```bash
python3 scripts/run_demo_replay.py
python3 scripts/test_instance_journey.py
python3 scripts/run_tests.py
python3 scripts/run_tests.py --clock-offset-days 365
python3 scripts/template_release.py check
python3 scripts/projectstate_gate.py
python3 scripts/check_studystate.py

# Scan je persoonlijke studierepo op persoonsgegevens voor je iets deelt
cd ../Study_Me
python3 scripts/agent_privacy_check.py
```

Het sjabloon bevat nu [25 regels met vaste instructies](https://github.com/lennertvhoy/StudyState_Template/blob/main/core/AGENTS.studystate.md) `[EN]`. De controles in de code bleven behouden. Lees [waarom zichtbare tests fouten kunnen missen](../prompts/correlated-verifier-problem.md) voor je je eigen instructies inkort.

## Valkuilen en eerlijke grenzen

- **Persoonsgegevens in eigen kopieën:** Leerprofielen, zwakke plekken en notities zijn privégegevens. Push een `learner_instance` nooit publiek zonder `agent_privacy_check.py` te draaien en de diff na te kijken.
- **Verse kopieën zakken bewust voor de controle (gate):** Een nieuw aangemaakte kopie zakt voor `projectstate_gate.py` totdat je het leerdoel in `PROJECT.md` invult en een eerste echte oefensessie logt.
- **Strenge beoordeling blijft mensenwerk:** Scripts controleren schema's, FSRS-intervallen en statusovergangen, maar geen enkel script kan een LLM streng laten verbeteren als je zelf tevreden bent met een vage uitleg.
- **Afbakening:** StudyState dient om leerstof over weken te beheersen; softwareprojecten horen thuis in [ProjectState](projectstate.md).

## Verder lezen

- [FSRS-5 Readiness Visualizer](../interactive/fsrs-readiness-visualizer.md): vergelijk blokken met gespreid herhalen op examendag.
- [StudyState_Template op GitHub](https://github.com/lennertvhoy/StudyState_Template) `[EN]`
- [ProjectState v6](projectstate.md): sturing voor softwareprojecten.
- [Classroom AI Toolkit](../teaching/classroom-ai-toolkit.md) en [Hands-On Labs & Checklists](../teaching/hands-on-labs-and-checklists.md)
- [Studentenopstelling](../getting-started/student-setup.md)

---
title: Wanneer herhaal je de leerstof?
description: Plan je volgende herhaling op basis van eerdere antwoorden en probeer de leerstof toe te passen in een nieuwe opdracht.
lang: nl
translation_key: workflow-studystate
---

# Wanneer herhaal je de leerstof? { #studystate }

Juist gegokt? Plan je **volgende herhaling** op basis van je eerdere antwoorden en hoe zeker je was. Wil je weten **wat je beheerst**? Pas de leerstof toe in een andere situatie. Eén juist antwoord zegt nog te weinig.

**StudyState** bewaart je antwoorden en hoe zeker je was in tekstbestanden. Het algoritme **FSRS-5** (Free Spaced Repetition Scheduler) schat wanneer je elk onderwerp het best herhaalt. Een aparte regel bepaalt of je de stof beheerst.

Voor de demo in je browser hoef je niets te installeren. Voor je eigen notities heb je een agent die code kan uitvoeren, Git en Python 3.10+ met PyYAML nodig. De voorbeelden gebruiken Bash op Linux, macOS of Windows met het Windows-subsysteem voor Linux (WSL).

!!! tip "Probeer het in je browser"
    Kies **Eén gelukstreffer** in het [labo over herhalen](../interactive/fsrs-readiness-visualizer.md). Bij de voorzichtige regel zie je **onzeker · 55 (geoefend)**. In het bestand heet die status `practiced`. Je gaf één juist antwoord. Hoe toon je aan dat je morgen een andere opgave aankan? Vergelijk blokken met gespreid herhalen en schuif de examendatum tot 365 dagen op. Het labo rekent zoals `StudyState_Template/scripts/review_state.py`.

## Wat een tutor kan vergeten { #probleem }

Een tutor die met artificiële intelligentie (AI) werkt, kan na enkele weken je zwakke punten vergeten, een gok te hoog inschatten, je antwoord beoordelen op basis van de vraag die hij wilde stellen of verouderde feiten blijven opvragen. In een lange chat of een gesloten app met leerkaartjes kun je je voortgang moeilijk nakijken in Git.

## Hou je eigen studieresultaten apart { #wat-in-de-praktijk-werkt }

Maak met het gedeelde sjabloon `StudyState_Template` een eigen Git-repository waarin elke programmeerassistent kan werken. Studeer in je eigen kopie. Zo kun je de scripts bijwerken zonder je notities of scores te wijzigen.

```mermaid
flowchart TD
    start["Sessiestart:<br/>lees contract + contextpakket + study_skill"] --> select["Deterministische activiteitkiezer"]
    select -->|"1. gepland voor vandaag of achterstallig"| rev["FSRS-5 gespreid herhalen"]
    select -->|"2. verouderde/vluchtige bron"| fresh["recent_info_check"]
    select -->|"3. praktijk / conceptueel"| lab["Labo, diagram of papieren oefening"]
    select -->|"4. geoefende examenvaardigheid"| exam["Examenvraag"]
    select -->|"5. overig"| ret["Actief ophalen / zelf uitleggen"]
    rev & fresh & lab & exam & ret --> grade["Strenge beoordeling:<br/>1 juist antwoord → geoefend<br/>(nog niet bevestigd)"]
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

`R` schat de kans dat je het antwoord na `t` dagen nog weet bij een stabiliteit `S` in dagen. De planner kiest de volgende herhaling. Beoordeel je beheersing apart aan de hand van verbeterde oefeningen. Het labo in de browser gebruikt extra examencriteria.

| Resultaat van student | FSRS-score | Effect op stabiliteit en status |
| :--- | :--- | :--- |
| `wrong` / `partial` | `1` (`Again`) | Fout en onzeker? Herhaal vandaag. Na een andere terugval herhaal je morgen. Bij een fout antwoord bedraagt de score hoogstens 30, bij een gedeeltelijk juist antwoord hoogstens 50. |
| `correct + low` | `2` (`Hard`) | Lichte winst in stabiliteit; eerste goede antwoord blijft `practiced` (max `50–55`) |
| `correct + medium` | `3` (`Good`) | Test met een tweede beoordeelde opdracht of je de leerstof ook in een andere situatie kunt toepassen. Twee antwoorden op zich volstaan niet. |
| `correct + high` | `4` (`Easy`) | Sterkste winst, maar kan na één enkel antwoord nog steeds niet naar `confirmed` springen |
| `geplande herhaling overslaan` | Geen | Noteer dat je de herhaling overslaat. Ze blijft openstaan en telt niet mee als beoordeeld antwoord. |

#### Voorbeeld van een `REVIEW_STATE.yaml`-diff na een terugval op dag 18

Op 19 maart, 18 dagen na je vorige poging, antwoord je fout. Je was redelijk zeker. Je score was 78 en de volgende herhaling stond op 2 april. Voorspel de nieuwe datum en status. Wat verandert er als je heel onzeker was?

<details markdown="1">
<summary>Vergelijk met het oorspronkelijke voorbeeld</summary>

Herhaal morgen, op 20 maart. Bij weinig vertrouwen herhaal je vandaag. Het oorspronkelijke lesvoorbeeld hieronder combineert een vaardigheid met een herhaling. De waarden voor stabiliteit en moeilijkheid zijn illustratief.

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

Voer na de installatie dit voorbeeld uit vanuit `StudyState_Template`. De planner schrijft `stability`, `difficulty` en `due_at` weg. Met de beginwaarden hierboven krijg je `2.6646` dagen, `6.486` en 20 maart. De vaardigheidsscore van 30 staat daar los van.

```bash
python3 - <<'PY'
import sys
from datetime import datetime
sys.path.insert(0, "scripts")
from review_state import record_review_result

item = dict(stability=14.20, difficulty=4.82, lapses=0,
            last_reviewed_at="2026-03-01T10:00:00+00:00")
now = datetime.fromisoformat("2026-03-19T10:00:00+00:00")
for confidence in ("medium", "low"):
    result = record_review_result(item.copy(), "wrong", confidence, now)
    print(result["stability"], result["difficulty"], result["due_at"])
PY
```

</details>

Probeer het [labo over herhalen](../interactive/fsrs-readiness-visualizer.md). Je gokt één keer juist en slaat de geplande herhaling over. Beheers je de stof nu beter? Daar is geen bewijs voor. Na de eerste poging staat er hoogstens ‘geoefend’ (`practiced` in het bestand). Beantwoord de openstaande vraag, los op een andere dag een nieuwe opgave op en leg je werkwijze uit. Het labo houdt ook rekening met de spreiding, de stabiliteit en de geschatte kans op herinneren op de examendag.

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
python3 scripts/projectstate_gate.py
python3 scripts/check_studystate.py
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

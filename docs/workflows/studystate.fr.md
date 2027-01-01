---
title: Quand faut-il réviser ?
description: Planifiez la prochaine révision à partir de vos réponses précédentes et vérifiez vos acquis avec un nouvel exercice.
lang: fr
translation_key: workflow-studystate
---

# Quand faut-il réviser ? { #studystate }

Vous avez deviné juste ? Vos réponses et votre degré de confiance aident à décider **quand réviser**. Pour vérifier **vos acquis**, appliquez la notion dans un autre contexte. Une seule bonne réponse ne suffit pas.

**StudyState** conserve vos réponses et votre degré de confiance dans des fichiers texte. Son algorithme **FSRS-5** (Free Spaced Repetition Scheduler) estime quand revoir chaque sujet. Une règle distincte suit vos acquis.

La démonstration en ligne ne nécessite aucune installation. Pour vos notes, il faut un agent de programmation, Git et Python 3.10+ avec PyYAML. Les exemples utilisent Bash sous Linux, macOS ou Windows avec le sous-système Windows pour Linux (WSL).

!!! tip "Essayez dans votre navigateur"
    Choisissez **Un coup de chance** dans le [simulateur de révision](../interactive/fsrs-readiness-visualizer.md). La règle prudente affiche **fragile · 55 (travaillé)**. Dans le fichier, ce statut s’appelle `practiced`. Vous avez donné une bonne réponse. Comment montrer que vous pourriez résoudre un autre problème demain ? Comparez le bachotage et les révisions espacées. Vous pouvez avancer la date de l’examen de 365 jours au maximum. Le simulateur reprend les calculs de `StudyState_Template/scripts/review_state.py`.

## Ce qu’un tuteur peut oublier { #probleme }

Au fil des semaines, un tuteur qui utilise l’intelligence artificielle (IA) peut oublier vos points faibles, surestimer une réponse donnée au hasard, vous noter selon la question qu’il comptait poser ou continuer à vous interroger sur des faits périmés. Une longue conversation ou une application fermée de cartes mémoire peut rendre difficile l’examen de vos progrès dans Git.

## Conserver vos résultats à part { #ce-qui-fonctionne-en-pratique }

Créez à partir du modèle commun `StudyState_Template` un dépôt Git personnel utilisable par tout agent de programmation. Étudiez dans votre copie pour pouvoir mettre à jour les scripts sans modifier vos notes ni vos scores.

```mermaid
flowchart TD
    start["Début de session :<br/>lire contrat + pack de contexte + study_skill"] --> select["Sélecteur d'activité déterministe"]
    select -->|"1. due ou en retard"| rev["Révision espacée FSRS-5"]
    select -->|"2. source périmée/volatile"| fresh["recent_info_check"]
    select -->|"3. pratique / conceptuel"| lab["TP, schéma ou exercice papier"]
    select -->|"4. compétence d'examen pratiquée"| exam["Question type examen"]
    select -->|"5. sinon"| ret["Rappel actif / réexplication"]
    rev & fresh & lab & exam & ret --> grade["Notation prudente :<br/>1 bonne réponse → travaillé<br/>(pas encore confirmé)"]
    grade -->|"faible ou oubli"| fsrs["Mettre à jour stabilité & intervalle FSRS-5"]
    grade --> record["Consigner preuve + état touché<br/>& écrire la prochaine action"]
```

### Trois modes de dépôt

`state/STUDYSTATE_MODE.yaml` garde le modèle public nettement séparé des dossiers d'étude personnels :

| Mode | Rôle | Sûr pour le public ? |
| :--- | :--- | :--- |
| `template` | Moule générique (`StudyState_Template`) ; zéro état d'apprenant ni donnée personnelle | Oui |
| `bootstrap` | Instance fraîchement créée avant la définition du profil apprenant et du premier objectif | Oui |
| `learner_instance` | Dépôt d'étude actif avec profil, objectifs, preuves, sessions et file FSRS | Privé sauf assainissement explicite |

### Planification FSRS-5 et maîtrise prudente

StudyState porte la courbe de récupérabilité en loi de puissance à 19 paramètres de **FSRS-5** (`fsrs-rs` v2.0.0, l'implémentation Rust de référence de FSRS-5) :

```text
R(t, S) = (1 + (19 / 81) * (t / S)) ^ (-0.5)
# Hits exactly R = 0.90 when elapsed days t == stability S
```

`R` estime la probabilité de rappel après `t` jours pour une stabilité `S` en jours. Le planificateur fixe la prochaine révision. Évaluez séparément la maîtrise à partir des travaux corrigés. Le simulateur ajoute ses propres critères d’examen.

| Résultat de l'apprenant | Note FSRS | Effet sur la préparation et le statut |
| :--- | :--- | :--- |
| `wrong` / `partial` | `1` (`Again`) | Une erreur avec peu de confiance impose de réviser le jour même. Les autres oublis donnent un jour de délai. Une réponse incorrecte plafonne le score à 30, une réponse partielle à 50. |
| `correct + low` | `2` (`Hard`) | Faible gain de stabilité ; une première bonne réponse reste à `practiced` (plafonné à `50–55`) |
| `correct + medium` | `3` (`Good`) | Une seconde tâche évaluée dans un autre contexte teste le transfert. Deux réponses seules ne garantissent pas la maîtrise. |
| `correct + high` | `4` (`Easy`) | Plus fort gain de stabilité, toujours bloqué d'un saut direct à `confirmed` sur une seule réponse |
| `skip due review` | Aucune | Consignez le report. Il ne fournit aucune réponse évaluée et la révision reste due. |

#### Exemple de diff `REVIEW_STATE.yaml` après un oubli au jour 18

Le 19 mars, 18 jours après votre dernier essai, vous donnez une réponse fausse avec une confiance moyenne. Votre score était de 78 et la prochaine révision était prévue le 2 avril. Prévoyez la nouvelle date et le statut. Que changerait une confiance faible ?

<details markdown="1">
<summary>Comparer avec l’exemple initial</summary>

Révisez demain, le 20 mars. Avec une confiance faible, révisez aujourd’hui. L’exemple pédagogique initial ci-dessous réunit compétence et révision. Les valeurs de stabilité et de difficulté sont illustratives.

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
+last_rating: 1        # wrong + medium confidence -> Again (lapse)
+next_due: "2026-03-20"
```

Après installation, lancez ce calcul depuis `StudyState_Template`. Avec les valeurs initiales ci-dessus, le planificateur donne `2.6646` jours, `6.486` et le 20 mars pour `stability`, `difficulty` et `due_at`. Le score de compétence de 30 est distinct.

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

Essayez le [simulateur de révision](../interactive/fsrs-readiness-visualizer.md). Vous tombez juste une fois puis sautez la révision prévue. La maîtrise progresse-t-elle ? Non. La première réponse donne au mieux « travaillé » (`practiced` dans le fichier). Le report ne prouve rien de plus. Faites la révision, puis résolvez un autre problème un autre jour et expliquez votre méthode. Le simulateur tient aussi compte de l’espacement, de la stabilité et du rappel estimé le jour de l’examen.

### Sélection d'activité auditable et démarrage par pack de contexte

- **Sélection d'activité déterministe :** À chaque tour, l'agent indique quelle règle de priorité a choisi la tâche :
  1. Les révisions dues ou en retard passent en premier.
  2. Les sources périmées, manquantes ou inconnues sur des sujets volatils déclenchent un **`recent_info_check`** (une étape intégrée qui vérifie les documentations ou objectifs d'examen qui évoluent vite avant de vous interroger).
  3. Les compétences pratiques ou conceptuelles orientent vers un TP, un schéma ou un exercice sur papier.
  4. Les objectifs de certification ayant une compétence `practiced` orientent vers des questions type examen.
  5. Tout le reste oriente vers le rappel ciblé ou la réexplication avec vos propres mots.
- **Démarrage par pack de contexte :** Au début de la session, l'agent lit un **pack de contexte** compact généré automatiquement (un court résumé des objectifs actifs, points faibles et révisions dues) et le fichier `study_skills/<id>/SKILL.md` de la cible au lieu de parcourir chaque journal brut de session.

## Configuration et commandes

Créez une instance personnelle d'apprenant depuis [StudyState_Template](https://github.com/lennertvhoy/StudyState_Template) `[EN]` (Python 3.10+, Git et PyYAML) :

```bash
git clone https://github.com/lennertvhoy/StudyState_Template.git
cd StudyState_Template
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt

# Cast an isolated learner instance (do not study inside the template checkout)
python3 scripts/create_instance.py --target ../Study_Me

# Preview or apply template updates later without touching learner state
python3 scripts/update_instance.py --target ../Study_Me
python3 scripts/update_instance.py --target ../Study_Me --apply
```

Vérifiez le modèle et votre dépôt d'étude personnel (StudyState embarque le script en lecture seule `projectstate_gate.py` de [ProjectState](projectstate.md) afin que l'hygiène du dépôt et les preuves de session suivent le même contrôle déterministe) :

```bash
# A. Inside StudyState_Template/ (verify the template and FSRS-5 scheduler)
python3 scripts/run_demo_replay.py
python3 scripts/test_instance_journey.py
python3 scripts/run_tests.py
python3 scripts/run_tests.py --clock-offset-days 365
python3 scripts/template_release.py check
python3 scripts/projectstate_gate.py
python3 scripts/check_studystate.py

# B. Inside your personal study repo (../Study_Me/)
cd ../Study_Me
python3 scripts/projectstate_gate.py
python3 scripts/check_studystate.py
# Scan for personal data before sharing
python3 scripts/agent_privacy_check.py
```

Le modèle fournit désormais [25 lignes de consignes gérées par le modèle](https://github.com/lennertvhoy/StudyState_Template/blob/main/core/AGENTS.studystate.md) `[EN]`. Les contrôles exécutables restent en place. Avant de raccourcir vos propres consignes, voyez [pourquoi les tests visibles laissent passer des erreurs](../prompts/correlated-verifier-problem.md).

## Modes d'échec et limites honnêtes

- **Fuites de confidentialité dans les instances personnelles :** Les profils d'apprenants, points faibles et notes de session sont des données personnelles. Ne poussez jamais un dépôt `learner_instance` sur un dépôt distant public sans exécuter `agent_privacy_check.py` et relire le diff.
- **Instances neuves non validées :** Une instance fraîchement créée échoue volontairement à `projectstate_gate.py` tant que vous n'avez pas défini le résultat visé dans `PROJECT.md` et enregistré votre première vraie session d'étude.
- **L'honnêteté du tuteur dépend toujours de la rigueur de notation :** Les scripts valident les schémas, les intervalles FSRS et les transitions d'état, tandis que la suite de tests à date future simulée attrape les bogues de planification ; toutefois, aucun script ne peut vérifier qu'un LLM a noté sévèrement une explication libre si vous acceptez une évaluation indulgente.
- **Périmètre fonctionnel :** StudyState suit la maîtrise humaine sur plusieurs semaines ; la livraison logicielle relève de [ProjectState](projectstate.md).

## Pour aller plus loin

- [Visualiseur de préparation FSRS-5](../interactive/fsrs-readiness-visualizer.md) : duel interactif de planification et laboratoire de courbe d'oubli.
- [StudyState_Template sur GitHub](https://github.com/lennertvhoy/StudyState_Template) `[EN]`
- [ProjectState v6](projectstate.md) : gouvernance de livraison logicielle.
- [Boîte à outils IA pour la classe](../teaching/classroom-ai-toolkit.md) et [Labos pratiques et check-lists](../teaching/hands-on-labs-and-checklists.md)
- [Configuration étudiant](../getting-started/student-setup.md)

---
title: ProjectState v6
description: Workflow natif au dépôt en 4 fichiers avec hooks hôtes, reçus de parcours externes liés au SHA, extraits réels de STATE.yaml et sorties de porte de validation.
lang: fr
translation_key: workflow-projectstate
---

# ProjectState v6

Les tests passent. Un utilisateur peut-il vraiment importer un fichier endommagé ? ProjectState conserve dans quatre fichiers l’objectif, la tâche en cours (la *tranche*), les consignes de l’agent et les résultats des tests. Le contrôle décisif lance l’import et compte les enregistrements sauvegardés.

Pour les développeurs qui utilisent des agents de programmation. Les exemples nécessitent Git, Python 3.11+ et Bash sous Linux, macOS ou Windows avec le sous-système Windows pour Linux (WSL).

## Problème

Les agents de codage perdent le fil des contraintes de la conversation à mesure que la fenêtre de contexte se remplit et déclenche la **compaction** (résumé automatique du contexte lorsqu'une discussion approche de sa limite de jetons), et ils déclarent couramment le travail `"done"` sur la foi de tests unitaires ou d'un `git status` propre alors que le vrai flux produit reste cassé. Sans hooks côté hôte, la prose statique d'`AGENTS.md` s'érode au fil des sessions multi-tours (voir [Mode d'échec n°4](../prompts/agent-failure-modes.md#4-why-prompt-nagging-scores-03-without-hooks)).

## Ce qui fonctionne vraiment

ProjectState v6 réduit le suivi de projet à **quatre fichiers**, fait passer l'exécution réelle d'un parcours utilisateur avant tout contrôle secondaire, et déplace la rétention des contraintes hors du texte des prompts vers de légers hooks hôtes.

```mermaid
flowchart TD
    owner["Propriétaire humain<br/>(PROJECT.md et Directives du propriétaire)"] --> slice["Tranche active<br/>(STATE.yaml + parcours principal)"]
    hooks["Hooks hôtes<br/>(owner-log + fiche de démarrage 6k)"] -. injecte règles et mots en attente .-> agent["Agent de codage"]
    slice --> agent
    agent --> impl["Implémenté"]
    impl --> verify["Exécution indépendante<br/>(projectstate_verify.py --receipt --run)"]
    verify -- "2 échecs à la même frontière" --> simplify["Simplification au deuxième échec :<br/>retirer 1 pièce mobile et relancer"]
    simplify --> impl
    verify -- "parcours réussi" --> gate["projectstate_gate.py<br/>(exit 0)"]
    gate --> decide["Décision humaine<br/>(projectstate_decide.py accept/reject/waive)"]
```

### Le noyau de 4 fichiers

Chaque fichier a une responsabilité unique, et `README.md` reste la documentation du produit plutôt qu'un second tableau d'avancement :

| Chemin | Responsabilité unique | Qui possède les modifications |
| :--- | :--- | :--- |
| `PROJECT.md` | Utilisateur cible, résultat produit, périmètre, hors-périmètre et `## Durable constraints` | Propriétaire humain (les agents proposent uniquement) |
| `STATE.yaml` | Une tranche courante, critères d'acceptation, parcours utilisateur principal, blocages, prochaine action exacte | L'agent met à jour le statut ; l'humain détient l'acceptation |
| `AGENTS.md` | Un **bloc géré avec somme de contrôle** (une section appartenant au modèle, délimitée par les marqueurs `projectstate:managed:start/end`, dont le hash est vérifié avant toute mise à jour automatisée) plus les règles locales du projet et les `## Owner directives` datées | Le modèle met à jour le bloc géré ; le projet possède le reste |
| `evidence/<slice-id>/summary.md` | Commandes exécutées, environnement, sorties observées, artefacts, décision du propriétaire et limites ouvertes | L'agent consigne les exécutions ; l'outil ajoute la décision humaine |

#### Exemple de `STATE.yaml` (tranche active)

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

### Hiérarchie de vérité

Le statut suit une échelle stricte à trois barreaux où un échelon inférieur ne supplante jamais un échelon supérieur :

1. `implemented` : le code ou la configuration existe.
2. `validated` : le parcours utilisateur principal désigné a tourné et réussi dans l'environnement cible.
3. `accepted` : une décision humaine explicite (`accept`, `reject` ou `waive`) est consignée dans `evidence/<slice-id>/summary.md` et `STATE.yaml`.

Les tests unitaires, linters ou arbres Git propres peuvent ajouter des blocages lorsqu'ils échouent, mais ils ne **peuvent pas** marquer vert un parcours principal non exécuté ou en échec.

### Reçus de parcours externes

Un agent qui tape `passed` dans `STATE.yaml` ne formule qu'une affirmation. Exécuter `projectstate_verify.py --receipt --run` lance la commande de parcours enregistrée dans un clone temporaire de `HEAD` (en laissant votre répertoire de travail intact) et écrit un reçu JSON lié au commit **à l'extérieur** du dépôt (par défaut sous `~/.local/state/projectstate/journeys/<repo>/<slice>.json`).

#### Exemple de reçu externe JSON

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

Les rapports de statut comparent ce reçu externe au dossier du dépôt et étiquettent chaque tranche clairement :

- `run passed` / `run FAILED` : exécution observée par l'outil correspondant à la commande et au commit enregistrés.
- `receipt stale` : la commande de parcours enregistrée a changé après l'écriture du reçu.
- `receipt invalid` : les métadonnées du reçu ne correspondent pas au dépôt ou à la tranche.
- `record only` : aucun reçu externe n'existe ; le texte propre du dépôt est la seule affirmation.

### Hooks hôtes et ce que bloque la porte `Stop`

Installer les hooks hôtes de ProjectState (pour Claude Code via `.claude/settings.json` et OpenCode via `.opencode/plugins/projectstate.js`) fait respecter mécaniquement la mémoire par l'environnement d'exécution :

1. **Journal verbatim des prompts :** Chaque prompt du propriétaire est ajouté à un journal local ignoré par Git (`.projectstate/owner-log.md`) avec masquage au mieux des secrets.
2. **Fiche de démarrage et post-compaction bornée (`<= 6 000` caractères) :** Construite à neuf depuis les fichiers et Git, couvrant les contraintes durables, la tranche active, l'état du reçu, les décisions propriétaire en attente et les trois dernières demandes.
3. **Porte de contrôle du hook `Stop` :** Invite une fois à la sortie à consigner les instructions permanentes avec une date (les contraintes à l'échelle du projet sous `## Durable constraints` dans `PROJECT.md`, ou les directives d'agent locales au dépôt sous `## Owner directives` dans `AGENTS.md`), et exécute `projectstate_gate.py` afin que les affirmations auto-certifiées `validated` échouent immédiatement :

```text
# Before running external verification (agent set status=validated after pytest only):
$ python3 scripts/projectstate_gate.py
[FAIL] slice S04-utf8-parser claims status=validated, but evidence/S04-utf8-parser/summary.md
       records unit tests only and external receipt status is `record only`.
[EXIT 1]

# After running `projectstate_verify.py --receipt --run` and recording observed journey output:
$ python3 scripts/projectstate_gate.py
[OK] core files valid | active slice S04-utf8-parser | receipt=run passed (HEAD 7c91e4a)
[EXIT 0]
```

### Simplification au deuxième échec et indépendance à l'exécution

- **Simplification au deuxième échec :** Après **deux échecs avérés** à la même frontière, arrêtez d'empiler des correctifs sur le même mécanisme. Remettez en question une hypothèse, supprimez ou contournez une pièce mobile, puis relancez le plus petit parcours réel.
- **Indépendance à l'exécution :** Le code applicatif ne doit jamais importer ni analyser `PROJECT.md`, `STATE.yaml`, `AGENTS.md` ou `evidence/`. Supprimer les fichiers de coordination doit laisser le produit fonctionner.

## Configuration et commandes

Initialisez un nouveau dépôt ou adoptez un dépôt existant depuis [ProjectState_Template](https://github.com/lennertvhoy/ProjectState_Template) [EN] :

```bash
git clone https://github.com/lennertvhoy/ProjectState_Template.git
cd ProjectState_Template
project="$(dirname "$PWD")/your-project"

# New project
python3 scripts/init_template.py new --name "Your Project" --target "$project"
```

Pour un dépôt existant, sautez la commande `new` et affectez son chemin absolu à `project`. Examinez les changements avant de les appliquer.

```bash
python3 scripts/init_template.py adopt --name "Your Project" --target "$project" --dry-run
python3 scripts/init_template.py adopt --name "Your Project" --target "$project"
```

Remplissez les champs de `PROJECT.md` et `STATE.yaml`, précisez la commande de l’utilisateur et créez un commit avec les fichiers à tester. Le contrôle externe porte sur le dernier commit. Les hooks facultatifs concernent Claude Code et OpenCode.

```bash
python3 scripts/projectstate_hooks.py install --root "$project" --host all
```

```bash
python3 scripts/projectstate_verify.py --root "$project" --receipt --run
(cd "$project" && python3 scripts/projectstate_gate.py)
```

Ne confirmez que si le résultat correspond à l’objectif prévu.

```bash
python3 scripts/projectstate_decide.py "$project" accept "Verified CLI output on clean clone"
```

Appliquez les mises à jour futures du modèle sans toucher à vos propres `PROJECT.md`, `STATE.yaml` ou `evidence/` :

```bash
python3 scripts/projectstate_update.py --target "$project"
python3 scripts/projectstate_update.py --target "$project" --apply
```

Le modèle fournit désormais [19 lignes de consignes gérées par le modèle](https://github.com/lennertvhoy/ProjectState_Template/blob/main/core/AGENTS.managed.md) `[EN]`. Les contrôles exécutables restent en place. Avant de raccourcir vos propres consignes, voyez [pourquoi les tests visibles laissent passer des erreurs](../prompts/correlated-verifier-problem.md).

## Modes d'échec et limites réelles

- **Rejet des textes d'exemple :** Un dépôt fraîchement initialisé échoue volontairement à `projectstate_gate.py` (sortie `1`) tant que vous n'avez pas remplacé les textes factices et exécuté un vrai parcours.
- **Ce que la porte ne peut pas vérifier :** `projectstate_gate.py` fonctionne en lecture seule et n'exécute jamais le code du projet. Il ne peut ni juger la qualité produit ni prouver qu'une exécution tapée à la main a bien eu lieu.
- **Portée du reçu :** Un reçu externe prouve qu'un outil a exécuté la commande sur un clone de `HEAD` ; les modifications non commitées du répertoire de travail ne sont pas incluses dans ce clone.
- **Gardez `.projectstate/` ignoré par Git :** Les journaux locaux de prompts peuvent contenir du contexte sensible et ne doivent jamais être poussés sur un dépôt distant public.

## Pour aller plus loin

- [ProjectState_Template sur GitHub](https://github.com/lennertvhoy/ProjectState_Template) [EN]
- [StudyState](studystate.md) : workflow d'apprentissage en fichiers texte avec FSRS-5 (un algorithme de répétition espacée).
- [Orchestration par vagues](wave-orchestration.md) : coordonner plusieurs agents en sécurité.
- [Modèles de démarrage et listes de contrôle](templates-and-checklists.md) : fichiers de départ prêts à copier.
- [Hygiène des secrets et exports](../safety/secret-hygiene-and-exports.md) : protéger les secrets et les exports publics.

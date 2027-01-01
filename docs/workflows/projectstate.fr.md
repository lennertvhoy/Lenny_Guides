---
title: Comment vérifier une modification ?
description: Décrivez la tâche de l’utilisateur, exécutez-la et conservez le résultat avec la version testée.
lang: fr
translation_key: workflow-projectstate
---

# Comment vérifier une modification ? { #projectstate-v6 }

Avant de modifier le code, notez la tâche de l’utilisateur et le résultat attendu. Exécutez la tâche et consignez le résultat avec la version testée. La personne responsable du projet décide si elle accepte la modification.

Peut-on importer un fichier endommagé ? Même si les tests unitaires passent, comptez les enregistrements sauvegardés et vérifiez lesquels ont été mis de côté.

Pour les développeurs qui utilisent des agents de programmation. Les exemples nécessitent Git, Python 3.11+ et Bash sous Linux, macOS ou Windows avec le sous-système Windows pour Linux (WSL).

## Que risque-t-on de perdre entre deux sessions ? { #probleme }

Un agent peut déclarer une tâche terminée dès que les tests unitaires passent ou que `git status` n’indique plus de modifications. Quand une longue conversation est résumée automatiquement pour libérer de la place (*compaction*), une contrainte peut disparaître. Au fil des échanges, même les consignes permanentes d’`AGENTS.md` peuvent passer inaperçues (voir [comment vérifier une consigne oubliée](../prompts/agent-failure-modes.md#4-why-prompt-nagging-scores-03-without-hooks)).

## Conserver l’objectif et les preuves dans quatre fichiers { #ce-qui-fonctionne-vraiment }

**ProjectState v6** est une méthode de suivi qui répartit entre quatre fichiers l’objectif, la tâche en cours (la *tranche*), les consignes de l’agent et les preuves. Le contrôle décisif reproduit la tâche de l’utilisateur. De petites routines du programme qui exécute l’agent (*hooks*) rappellent automatiquement les consignes.

```mermaid
flowchart TD
    owner["Propriétaire humain<br/>(PROJECT.md et Directives du propriétaire)"] --> slice["Tranche active<br/>(STATE.yaml + parcours principal)"]
    hooks["Hooks hôtes<br/>(owner-log + fiche de démarrage 6k)"] -. injecte règles et mots en attente .-> agent["Agent de codage"]
    slice --> agent
    agent --> impl["Implémenté"]
    impl --> verify["Enregistrer le résultat<br/>(projectstate_verify.py --run)"]
    verify -- "2 échecs à la même frontière" --> simplify["Simplification au deuxième échec :<br/>retirer 1 pièce mobile et relancer"]
    simplify --> impl
    verify -- "parcours réussi" --> gate["projectstate_gate.py<br/>(exit 0)"]
    gate --> receipt["Vérifier le commit<br/>(--receipt --run)"]
    receipt --> decide["Décision humaine<br/>(projectstate_decide.py accept/reject/waive)"]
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

Extrait d’un fichier généré avant vérification. Conservez les autres champs du modèle.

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

### Hiérarchie de vérité

Le statut suit une échelle stricte à trois barreaux où un échelon inférieur ne supplante jamais un échelon supérieur :

1. `implemented` : le code ou la configuration existe.
2. `validated` : le parcours utilisateur principal désigné a tourné et réussi dans l'environnement cible.
3. Seule une acceptation explicite du responsable donne le statut `accepted`. Le refus (`rejected`) et la dérogation (`waived`) sont deux décisions distinctes.

Les tests unitaires, linters ou arbres Git propres peuvent ajouter des blocages lorsqu'ils échouent, mais ils ne **peuvent pas** marquer vert un parcours principal non exécuté ou en échec.

### Reçus de parcours externes

Un agent qui tape `passed` dans `STATE.yaml` ne formule qu'une affirmation. Exécuter `projectstate_verify.py --receipt --run` lance la commande de parcours enregistrée dans un clone temporaire de `HEAD` (en laissant votre répertoire de travail intact) et écrit un reçu JSON lié au commit **à l'extérieur** du dépôt (par défaut sous `~/.local/state/projectstate/journeys/<repo>/<slice>.json`).

### Compter les lignes enregistrées { #count-check }

Exécutez ce bloc Bash dans un dossier vide. Il crée un petit programme d’importation et un contrôle de l’encodage de texte UTF-8. Le contrôle compare les deux fichiers enregistrés aux lignes attendues, octet par octet. Le programme peut réussir tout en perdant ou en dupliquant une ligne.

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

#### Exemple de reçu externe JSON

Extrait fictif de `s04-utf8-parser.json` et ligne correspondante de `s04-utf8-parser.log`. Le reçu contient le code de sortie et le journal contient le résultat affiché.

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

Dans la copie d’exercice, ajoutez `if row == b"row-0\n": continue` juste avant `try:`, au même niveau. Lancez `python3 check_counts.py`. L’import renvoie toujours 0 mais le contrôle affiche `valid=47 quarantined=2` et sort avec le code 1. Conservez `implemented`. Retirez la faute, relancez le contrôle et vérifiez que le reçu correspond au dépôt, à la tâche, à la commande et au commit exacts. Essayez [une autre erreur d’importation](templates-and-checklists.md#first-repair).


Les rapports de statut comparent ce reçu externe au dossier du dépôt et étiquettent chaque tranche clairement :

- `run passed` / `run FAILED` : exécution observée par l'outil correspondant à la commande et au commit enregistrés.
- `receipt stale` signale un changement de commande ou de révision.
- `receipt invalid` : les métadonnées du reçu ne correspondent pas au dépôt ou à la tranche.
- `record only` : aucun reçu externe n'existe ; le texte propre du dépôt est la seule affirmation.

### Hooks hôtes et ce que bloque la porte `Stop`

Installer les hooks hôtes de ProjectState (pour Claude Code via `.claude/settings.json` et OpenCode via `.opencode/plugins/projectstate.js`) fait respecter mécaniquement la mémoire par l'environnement d'exécution :

1. **Journal verbatim des prompts :** Chaque prompt du propriétaire est ajouté à un journal local ignoré par Git (`.projectstate/owner-log.md`) avec masquage au mieux des secrets.
2. **Fiche de démarrage et post-compaction bornée (`<= 6 000` caractères) :** Construite à neuf depuis les fichiers et Git, couvrant les contraintes durables, la tranche active, l'état du reçu, les décisions propriétaire en attente et les trois dernières demandes.
3. À la fermeture, un rappel invite à conserver les consignes durables. Le contrôle du dépôt affiche `OUTCOME NOT VALIDATED` (code 1) pour un résultat incomplet et `RECORDED OUTCOME VALIDATED` (code 0) pour une réussite documentée et cohérente. Un dossier invalide donne le code 2. Vérifiez le reçu externe séparément.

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

Enregistrez d’abord le résultat dans le projet. Après revue et enregistrement des fichiers testés et des preuves dans un commit, lancez le deuxième bloc depuis le dossier du modèle pour contrôler cette version indépendamment. Avec `--receipt`, le fichier `STATE.yaml` reste inchangé.

```bash
(cd "$project" && python3 scripts/projectstate_verify.py --run &&
  python3 scripts/projectstate_gate.py)
```

```bash
python3 scripts/projectstate_verify.py --root "$project" --receipt --run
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

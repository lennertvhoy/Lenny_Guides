---
title: Réutiliser une procédure testée
description: Précisez quand appliquer une procédure, quelles étapes suivre et comment vérifier le résultat. Partagez les mêmes consignes entre vos outils de programmation.
---

# Réutiliser une procédure testée { #competences-reutilisables-ingenierie-skillmd }

Vous expliquez souvent la même tâche ? Notez dans quels cas la procédure convient, les étapes qui ont fonctionné et la façon de vérifier le résultat. Faites un essai sur un petit échantillon. Une autre personne pourrait-elle suivre ces consignes et savoir si elle a réussi ?

Pour un agent de programmation, cette procédure réutilisable s’appelle une **compétence** (*skill*). Placez les consignes dans `SKILL.md`, dans le même dossier que les scripts pour les étapes répétitives et un test rapide.

!!! info "Prérequis"
    Pour les développeurs qui utilisent des outils en ligne de commande, il faut Bash et Python 3 avec `PyYAML` (`pip install pyyaml`) sous Linux, macOS ou Windows via WSL (Windows Subsystem for Linux).

## Pourquoi les copies divergent { #probleme }

Répéter à chaque session le format des diapositives, la procédure de compilation ou la liste des vérifications de diagnostic prend de la place et favorise les oublis. Les copies propres à chaque outil peuvent diverger en quelques jours. L’en-tête du fichier utilise YAML, un format texte pour les données structurées. Un simple deux-points hors des guillemets peut amener un outil strict à ignorer la compétence sans avertissement.

## Partager un dossier entre plusieurs outils { #ce-qui-fonctionne-en-pratique }

Conservez un seul dossier par procédure testée sous `~/.agents/skills/<name>/`. Au besoin, créez des liens symboliques qui pointent vers ce même dossier. L’exemple couvre Claude Code, OpenCode, Codex, Gemini et GitHub Copilot CLI (interface en ligne de commande). Vérifiez quels dossiers votre version consulte.

```mermaid
flowchart TD
    src["Dossier canonique de compétence<br/>~/.agents/skills/&lt;name&gt;/"] -->|"SKILL.md + scripts/ + reference/ + tests/test.sh"| check["Validateur de compétence<br/>(YAML, longueur &lt;1024, parité, test de fumée)"]
    src -->|"lien symbolique par compétence"| claude["Claude Code<br/>~/.claude/skills/&lt;name&gt;"]
    src -->|"lien symbolique par compétence"| gemini["Gemini CLI<br/>~/.gemini/skills/&lt;name&gt;"]
    src -->|"lecture native"| opencode["OpenCode &amp; Codex<br/>(~/.agents/skills)"]
    src -->|"analyse YAML stricte"| copilot["GitHub Copilot CLI<br/>(~/.agents/skills)"]
    src -->|"index de recherche plein texte SQLite<br/>(FTS5)"| search["Recherche locale de compétences"]
```

### Structure du dossier canonique

| Chemin | Rôle | Règles strictes |
| :--- | :--- | :--- |
| `<name>/SKILL.md` | En-tête YAML + instructions courtes et exactes | `name` doit être égal au dossier `<name>` ; `description` entre guillemets et `< 1024` car. |
| `<name>/scripts/` | Scripts déterministes exécutés par les étapes | Aucun chemin `/home/<user>` codé en dur ; installer les dépendances lourdes hors de la compétence |
| `<name>/reference/` | Schémas, limites de champs, notes longues | Liés depuis `SKILL.md` afin que la compétence principale reste compacte |
| `<name>/tests/test.sh` | Test de fumée rapide renvoyant le code `0` | Prouve que la plomberie fonctionne toujours sur une entrée synthétique sans toucher à l'état actif |

### Rédiger des descriptions déclencheuses qui s'activent vraiment

Le champ `description` constitue l'interface de découverte. Rédigez-le pour le modèle qui décide *s'il doit* charger la compétence, pas comme un texte promotionnel :

- **Commencez par les actions concrètes et les phrases exactes de déclenchement :** Indiquez ce que la compétence produit, les commandes ou formats de fichiers exacts concernés et les expressions qu'un utilisateur tape réellement.
- **Indiquez le périmètre négatif (`Do NOT use for...`) :** Si deux compétences se chevauchent (par exemple, bâtir un nouveau jeu de diapositives vs restyler un PDF existant), ajoutez une phrase qui oriente la tâche voisine vers la bonne compétence.
- Mettez la description YAML entre guillemets pour conserver les deux-points suivis d’une espace. La limite de 1 024 caractères est une précaution de compatibilité propre à cet exemple. Chaque outil a ses propres règles de détection.

### Découverte inter-agents et vérification

- Le schéma présente une organisation possible. Vérifiez les répertoires consultés et la prise en charge des liens symboliques dans chaque version installée.
- **Validation hebdomadaire automatisée :** Exécutez un petit script de validation planifié pour vérifier la parité dossier/`name`, l'analyse YAML stricte, la longueur de description `< 1024` caractères, les liens symboliques actifs et le `tests/test.sh` de chaque compétence. Pour les outils GPU ou audio, faites générer à `test.sh` un extrait minimal et vérifiez sa durée avec `ffprobe` (issu de FFmpeg).
- **Recherche locale plein texte :** Indexer les fichiers `SKILL.md` dans une table SQLite FTS5 locale permet à n'importe quel agent de trouver la bonne compétence en quelques millisecondes sans charger tout le corps des compétences dans son contexte.

## Configuration et commandes

Dans un dossier vide avec PyYAML installé, créez un petit convertisseur. Demandez une liste à partir de champs séparés par des virgules. Cette procédure convient. Demandez ensuite une formule pour un tableur. Elle doit rester hors sélection. Essayez aussi [la première réparation](templates-and-checklists.md#first-repair).

```bash
mkdir -p my-skill/{scripts,reference,tests}
cat > my-skill/SKILL.md <<'SKILL'
---
name: my-skill
description: "Convert a comma-separated row to a JSON array, keeping blank fields. Do not use for spreadsheet formulas."
---
From this folder run `python3 scripts/run_tool.py 'A,,C'`.
Check field positions with `bash tests/test.sh`.
SKILL

cat > my-skill/scripts/run_tool.py <<'PY'
import argparse, csv, json

parser = argparse.ArgumentParser()
parser.add_argument("row")
args = parser.parse_args()
print(json.dumps(next(csv.reader([args.row]))))
PY

cat > my-skill/tests/test.sh <<'SH'
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
python3 scripts/run_tool.py --help >/dev/null
python3 scripts/run_tool.py 'A,,"C,D",' | python3 -c '
import json, sys
actual = json.load(sys.stdin)
expected = ["A", "", "C,D", ""]
if actual != expected:
    raise SystemExit(f"expected {expected}, got {actual}")
print("PASS", actual)
'
SH
```

Contrôlez la description puis le résultat. La virgule entre guillemets fait partie du troisième champ. Le quatrième doit rester présent.

```bash
(
  set -euo pipefail
  python3 - <<'PY'
from pathlib import Path
import yaml

p = Path("my-skill/SKILL.md")
start, fields, body = p.read_text(encoding="utf-8").split("---\n", 2)
meta = yaml.safe_load(fields)
desc = meta["description"]
if start or meta["name"] != p.parent.name or not body.strip():
    raise SystemExit("Check skill name and instructions")
if not isinstance(desc, str) or not 0 < len(desc.strip()) or len(desc) >= 1024:
    raise SystemExit("Check description")
print("OK", meta["name"])
PY
  bash my-skill/tests/test.sh
)
```

Vous devez obtenir `OK my-skill` puis `PASS ['A', '', 'C,D', '']`. Dans la copie d’exercice, remplacez la dernière ligne du programme par `print("[]")` et recommencez. Les métadonnées et `--help` passent encore. La comparaison échoue avec `got []`. Rétablissez le programme et testez-le avant l’installation.

Installation facultative pour le schéma ci-dessus. Copiez le dossier testé une fois et reliez les deux outils à cette copie. Utilisez des destinations libres.

```bash
(
  set -euo pipefail
  root="$HOME/.agents/skills"
  mkdir -p "$root"
  [[ ! -e "$root/my-skill" && ! -L "$root/my-skill" ]]
  cp -R my-skill "$root/my-skill"
  for dir in "$HOME/.claude/skills" "$HOME/.gemini/skills"; do
    mkdir -p "$dir"
    [[ ! -e "$dir/my-skill" && ! -L "$dir/my-skill" ]]
    ln -s "$root/my-skill" "$dir/my-skill"
    [[ "$dir/my-skill/SKILL.md" -ef "$root/my-skill/SKILL.md" ]]
    bash "$dir/my-skill/tests/test.sh"
  done
)
```

Ouvrez une nouvelle session dans chaque outil. Cherchez `my-skill` et sa description exacte dans la liste. Selon la version, consultez `codex debug prompt-input hi` ou `copilot skill list`. Dans OpenCode, ouvrez le sélecteur ou demandez la liste des procédures, ce qui peut consommer du quota. Essayez les deux demandes. Un lien valide ne garantit ni la détection ni la sélection.

## Dépannage

| Symptôme | Cause probable | Correctif |
| :--- | :--- | :--- |
| GitHub Copilot CLI ou un autre chargeur strict ignore silencieusement une compétence | `: ` sans guillemets dans `description:` ou `description` fait `>= 1024` caractères | Mettez `description` entre guillemets doubles, raccourcissez sous 1024 caractères et validez avec l'extrait PyYAML ci-dessus. |
| Claude Code ou Gemini CLI ne retrouve pas une compétence renommée | Le lien symbolique sous `~/.claude/skills/` ou `~/.gemini/skills/` pointe encore vers l'ancien dossier canonique | Supprimez le lien cassé, recréez `ln -s ~/.agents/skills/<name> ...`, et vérifiez que `name:` dans `SKILL.md` correspond au nom du dossier. |
| La vérification automatisée avec `opencode run` se fige indéfiniment | La CLI non interactive attend l'EOF sur l'entrée standard | Ajoutez toujours `< /dev/null` aux vérifications CLI non interactives. |

## Modes d'échec et limites honnêtes

- Le test vérifie une conversion. Contrôlez séparément la description et la détection, puis essayez une nouvelle ligne adaptée à votre usage.
- **Rejets silencieux du YAML strict :** Deux-points suivis d'un espace sans guillemets dans `description:` (par exemple `Use for: X`) font ignorer toute la compétence par les parseurs stricts sans lever d'erreur interactive. Entourez toujours `description` de guillemets doubles.
- **Fuite de données personnelles dans les compétences partagées :** N'intégrez jamais de chemins personnels `/home/...`, identifiants, dossiers étudiants ou détails clients dans `SKILL.md` ou `tests/test.sh` ; utilisez uniquement des jeux de données synthétiques.
- **Écrire des compétences trop tôt :** Ne rédigez pas de compétence avant qu'un workflow n'ait réussi de bout en bout sur une vraie tâche. Empaquetez ce qui a déjà fonctionné, y compris les pièges qui vous ont vraiment mordu.

## Modèles de prompts prêts à copier { #copy-paste-prompt-templates }

Remplacez les espaces réservés entre `[crochets]` avant de coller. Le modèle 1 empaquette un unique workflow éprouvé (adapté du chapitre 2 de [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch2) `[EN]`) ; le modèle 2 extrait les schémas récurrents de vos sessions passées vers des compétences testées et des hooks déterministes.

### 1. Transformer un workflow en compétence

```text
Package the workflow we just completed into one canonical reusable skill under `~/.agents/skills/[skill-name]/`:
1. Write `SKILL.md` with strict YAML frontmatter (`name` matching `[skill-name]` and a double-quoted `description` under 1024 characters stating exact trigger phrases and negative scope: "Do NOT use for...").
2. Keep the body concise: exact ordered steps, real failure traps we hit, and paths to helper scripts in `scripts/`.
3. Move any deterministic checks or transforms into `scripts/` with zero hardcoded user home paths, secrets, or personal/client data.
4. Add a fast `tests/test.sh` smoke test on synthetic input that exits `0`, symlink the folder into `~/.claude/skills/[skill-name]` and `~/.gemini/skills/[skill-name]`, validate the YAML with PyYAML, and run `bash tests/test.sh`.
```

### 2. Extraire les prompts récurrents de vos sessions en compétences testées et hooks d'automatisation

```text
Mine [sanitized transcript folder or JSON] to identify recurring workflows and steering habits (appearing at least [minimum recurrence count, e.g., 3] times) that should be promoted out of chat into permanent repo or skill assets:
1. Strip automated tool payloads and system reminders; cluster real human requests by task class (debugging, visual audits, release checks, handoffs, cleanup, quota pacing).
2. For each top cluster, classify the right permanent home: a zero-token deterministic script or pre-commit hook, a canonical `~/.agents/skills/[skill-name]/SKILL.md` with `tests/test.sh`, or a copy-paste prompt template.
3. Draft the top candidate into [output directory] with strict double-quoted YAML frontmatter (< 1024 chars), synthetic-only fixtures, and a leak check proving zero personal paths, secrets, or private tool names appear.
```

## Pour aller plus loin

- [Modèles et check-lists de démarrage](templates-and-checklists.md) : squelette `SKILL.md` prêt à copier.
- [Orchestration par vagues et routage de calcul](wave-orchestration.md) : exécuter des compétences au sein de vagues multi-agents.
- [ProjectState v6](projectstate.md) (workflow de gouvernance projet en fichiers plats) et [StudyState](studystate.md) (workflow d'étude par répétition espacée en fichiers plats).
- [Hygiène des secrets et exports](../safety/secret-hygiene-and-exports.md) : garder les secrets hors des compétences partagées.
- [Governing AI Agents : chapitre 2](https://lennertvhoy.github.io/governing-ai-agents/#ch2) `[EN]` : ingénierie des compétences réutilisables et bibliothèque de prompts.

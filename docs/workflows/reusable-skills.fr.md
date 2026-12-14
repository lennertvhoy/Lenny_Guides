---
title: Compétences réutilisables (ingénierie SKILL.md)
description: Empaqueter des workflows reproductibles dans un répertoire canonique SKILL.md partagé entre Claude Code, OpenCode, Codex, Gemini et GitHub Copilot CLI avec scripts utilitaires déterministes et tests de fumée.
---

# Compétences réutilisables (ingénierie `SKILL.md`)

Empaquetez des workflows reproductibles dans un répertoire canonique `SKILL.md` partagé entre Claude Code, OpenCode, Codex, Gemini et GitHub Copilot CLI, appuyé par des scripts utilitaires déterministes et des tests de fumée rapides.

!!! info "Prérequis et périmètre"
    Requiert Bash et Python 3 avec `PyYAML` (`pip install pyyaml`) sous Linux, macOS ou Windows via WSL (Windows Subsystem for Linux). Conçu pour les développeurs maintenant une bibliothèque partagée de workflows réutilisables d'agents de code sur plusieurs CLI.

## Problème

Réexpliquer le même format de diapositives, pipeline de build ou check-list de diagnostic dans chaque nouvelle session gaspille des tokens et favorise les régressions silencieuses. Maintenir des copies d'instructions séparées pour chaque **CLI** (interface en ligne de commande) crée des dérives en quelques jours, et de subtiles erreurs YAML (comme deux-points non entre guillemets dans l'en-tête) font ignorer une compétence silencieusement par les CLI strictes sans message d'erreur.

## Ce qui fonctionne en pratique

Gardez **un dossier canonique** par workflow éprouvé sous `~/.agents/skills/<name>/` et exposez-le à chaque moteur d'agent par des liens symboliques au lieu de copier les fichiers.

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
- **Mettez toujours `description` entre guillemets en YAML :** Les analyseurs YAML stricts (y compris GitHub Copilot CLI) **ignorent silencieusement** toute compétence dont `description` contient `: ` sans guillemets ou dépasse **1024 caractères**.

### Découverte inter-agents et vérification

- **Liens symboliques plutôt que copies :** OpenCode, Codex et Copilot CLI lisent `~/.agents/skills` nativement. Claude Code et Gemini lisent leurs propres répertoires de compétences via des liens symboliques par compétence (`ln -s ~/.agents/skills/<name> ~/.claude/skills/<name>` et `~/.gemini/skills/<name>`).
- **Validation hebdomadaire automatisée :** Exécutez un petit script de validation planifié pour vérifier la parité dossier/`name`, l'analyse YAML stricte, la longueur de description `< 1024` caractères, les liens symboliques actifs et le `tests/test.sh` de chaque compétence. Pour les outils GPU ou audio, faites générer à `test.sh` un extrait minimal et vérifiez sa durée avec `ffprobe` (issu de FFmpeg).
- **Recherche locale plein texte :** Indexer les fichiers `SKILL.md` dans une table SQLite FTS5 locale permet à n'importe quel agent de trouver la bonne compétence en quelques millisecondes sans charger tout le corps des compétences dans son contexte.

## Configuration et commandes

Créez le squelette d'une nouvelle compétence, liez-la dans les répertoires des agents et vérifiez le YAML strict et les tests de fumée :

```bash
# 1. Scaffold the canonical skill directory
mkdir -p ~/.agents/skills/my-skill/{scripts,reference,tests}

# 2. Link into Claude Code and Gemini skill directories
mkdir -p ~/.claude/skills ~/.gemini/skills
ln -s ~/.agents/skills/my-skill ~/.claude/skills/my-skill
ln -s ~/.agents/skills/my-skill ~/.gemini/skills/my-skill

# Create ~/.agents/skills/my-skill/SKILL.md and tests/test.sh first
# (see Starter Templates & Checklists for the SKILL.md skeleton).

# 3. Verify YAML frontmatter length/syntax and run the skill smoke test
# Requires PyYAML (pip install pyyaml)
python3 -c '
import pathlib, yaml
p = pathlib.Path.home() / ".agents/skills/my-skill/SKILL.md"
fm = yaml.safe_load(p.read_text().split("---")[1])
assert fm["name"] == "my-skill"
assert len(fm["description"]) < 1024
print("OK:", fm["name"], len(fm["description"]), "chars")
'
bash ~/.agents/skills/my-skill/tests/test.sh
```

Vérifiez que chaque moteur d'agent détecte bien la compétence :

```bash
# Codex (local prompt-input check, zero model call)
codex debug prompt-input hi | grep my-skill

# GitHub Copilot CLI (strict YAML check)
copilot skill list

# OpenCode (close stdin so non-interactive run does not hang)
AGENT_PROFILE="flash-bulk"
opencode run "List the exact names of every skill your skill tool offers" --agent "$AGENT_PROFILE" < /dev/null
```

Exemple de structure de test de fumée `tests/test.sh` (rapide, déterministe, zéro secret) :

```bash
#!/usr/bin/env bash
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# Verify helper script parses CLI flags and outputs expected structure on synthetic input
python3 "$SKILL_DIR/scripts/run_tool.py" --help >/dev/null
echo "PASS: my-skill smoke test"
```

## Dépannage

| Symptôme | Cause probable | Correctif |
| :--- | :--- | :--- |
| GitHub Copilot CLI ou un autre chargeur strict ignore silencieusement une compétence | `: ` sans guillemets dans `description:` ou `description` fait `>= 1024` caractères | Mettez `description` entre guillemets doubles, raccourcissez sous 1024 caractères et validez avec l'extrait PyYAML ci-dessus. |
| Claude Code ou Gemini CLI ne retrouve pas une compétence renommée | Le lien symbolique sous `~/.claude/skills/` ou `~/.gemini/skills/` pointe encore vers l'ancien dossier canonique | Supprimez le lien cassé, recréez `ln -s ~/.agents/skills/<name> ...`, et vérifiez que `name:` dans `SKILL.md` correspond au nom du dossier. |
| La vérification automatisée avec `opencode run` se fige indéfiniment | La CLI non interactive attend l'EOF sur l'entrée standard | Ajoutez toujours `< /dev/null` aux vérifications CLI non interactives. |

## Modes d'échec et limites honnêtes

- **Des tests de fumée au vert ne prouvent pas la qualité de sortie :** `tests/test.sh` confirme que le YAML s'analyse, que les liens symboliques résolvent et que les scripts tournent sans planter. Cela ne prouve **pas** qu'un rapport, jeu de diapositives ou changement de code généré par un **LLM** (grand modèle de langage) répond aux exigences de qualité humaine.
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

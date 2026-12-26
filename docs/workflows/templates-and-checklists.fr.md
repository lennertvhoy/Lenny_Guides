---
title: Comment passer le relais ?
description: Consignez l’objectif, la prochaine étape et une vérification que la personne qui prend le relais pourra refaire.
---

# Comment passer le relais ? { #modeles-et-check-lists-de-demarrage }

Quelqu’un pourrait-il reprendre votre travail demain ? Notez dans un **modèle** l’objectif, la prochaine étape et le résultat attendu. Une **liste de contrôle** indique à la personne qui prend le relais ce qu’elle doit vérifier.

Pour les agents de programmation, placez les consignes du projet dans `AGENTS.md` et les procédures récurrentes dans `SKILL.md`. Les listes couvrent aussi les rapports d’incident et la confidentialité avant publication.

Pour un premier projet, utilisez un éditeur, Bash et Python 3.11 ou plus récent sous Linux, macOS ou Windows avec le sous-système Windows pour Linux (WSL). Le résumé utilise aussi Git. Commencez par les quatre fichiers ou [réparez un import en 30 minutes](#first-repair).

Pour vérifier l’avancement d’un logiciel avec une commande, utilisez [ProjectState](projectstate.md). Pour suivre vos réponses et planifier vos révisions, choisissez [StudyState](studystate.md). Pour comprendre les limites des fichiers texte, lisez cette proposition sur [les demandes payantes interrompues](https://lennertvhoy.github.io/stateport-recovery/) `[EN]`.

## Configuration et commandes

<a id="compact-files"></a>

### Quatre fichiers pour démarrer { #6-quatre-modeles-compacts-de-demarrage-en-5-lignes }

Placez ces quatre fichiers à la racine du projet. Ils décrivent le but, la tâche en cours, les vérifications passées et la prochaine action. Réservez un fichier `AGENTS.md` distinct aux consignes permanentes si nécessaire. Adaptez l’exemple d’export à votre projet.

**`PROJECT.md`**

```markdown
# Project: [Name]
Goal: [One sentence on what this does]
Non-goals: [What not to touch]
Done means: [Exact observable output]
Verify command: pytest -q
```

**`STATE.yaml`**

```yaml
task: "Fix CSV export missing header"
scope: ["src/export.py", "tests/test_export.py"]
status: in_progress
verify: "pytest tests/test_export.py"
next: "Run blind diff review in a fresh session"
```

**`LOG.md`** (ajout uniquement ; recherchez avec `rg` ou lisez la fin plutôt que de charger tout le fichier ; remplacez les `[crochets]` par vos propres valeurs)

```markdown
## [YYYY-MM-DD]: Initialized plain-file state
- Scope: src/export.py header fix.
- Verify: pytest tests/test_export.py (exit 0).
- Traps: keep legacy delimiter untouched.
- Commit: [verified-short-sha].
```

**`HANDOFF.md`** (placez l’instruction urgente en premier)

```markdown
# Handoff ([YYYY-MM-DD])
Exact next step: [single concrete action + target file paths]
Verified HEAD: [branch] @ [short-sha] (tests: [command + exit code])
Authorized external actions: none
Dead guesses dropped: [disproved theory 1]; [disproved theory 2]
```

### 1. `AGENTS.md` minimal

Utilisez ce contrat de projet minimal lorsque vous adoptez un dépôt léger sans intégrer tout le **vendoring** (copie directe de fichiers de modèle gérés dans votre dépôt) de [ProjectState v6](projectstate.md) (un workflow de gouvernance projet en fichiers plats), ou placez les règles propres au projet sous `<!-- projectstate:managed:end -->` lorsque vous utilisez le modèle. Tout au long de ce modèle, un **parcours principal** (ou **parcours utilisateur principal**) désigne la commande réelle de bout en bout ou le flux utilisateur qui prouve que la tranche active fonctionne :

```markdown
# AGENTS.md

## Session read order
1. Read `PROJECT.md` (user, outcome, non-goals, `## Durable constraints`).
2. Read `STATE.yaml` (active slice, primary journey, blockers, exact next action).
3. Inspect the latest `evidence/<slice-id>/summary.md` before changing code.

## Authority & outcome rules
- The human owner defines outcome, scope, and acceptance. Agents propose changes and record observed evidence.
- Truth ladder: `implemented` -> `validated` (named primary journey ran and passed) -> `accepted` (human decision recorded).
- Unit tests and linters never mark a failed or unrun primary user journey green.
- After two evidenced failures at the same boundary, stop layering patches: reconsider one assumption, remove or bypass one moving part, and rerun the smallest real journey.

## Local rules
- Primary test command: `pytest`
- Primary journey command: `<exact-command-here>`
- Runtime code must stay independent of coordination files (`PROJECT.md`, `STATE.yaml`, `AGENTS.md`, `evidence/`).
- Never commit secrets, `.env` files, personal paths, or internal scratch logs.

## Owner directives
<!-- File project-wide durable constraints in PROJECT.md under ## Durable constraints; keep repo-local agent directives here. -->
- YYYY-MM-DD: <standing instruction copied verbatim from owner>
```

### 2. Squelette `SKILL.md` minimal

Utilisez ce modèle pour une [procédure testée](reusable-skills.md). Mettez la description entre guillemets et limitez-la à moins de 1 024 caractères pour le contrôle proposé.

```markdown
---
name: <skill-name>
description: "What this workflow produces and exact trigger phrases. Use when asked to <task>. Do NOT use for <adjacent task; link other skill>."
---

# <Skill Title>

## Why this exists
- Prevents: <exact failure mode or drift this skill eliminates>.
- Proven against: <date or release where a real run succeeded>.

## Steps
1. Verify prerequisites (`<check-command>`).
2. Run deterministic helper: `python3 scripts/<helper>.py --input "$1" --output "$2"`.
3. Inspect the output artifact directly before reporting completion.

## Traps
- <Trap 1, e.g., close stdin (`< /dev/null`) when invoking non-interactive sub-CLIs.>
- <Trap 2, e.g., never pass absolute personal home paths into generated outputs.>

## Verification
Run `bash tests/test.sh` (must exit `0` without touching production state or secrets).
```

### 3. Modèle de bilan post-incident

Rédigez les bilans d'incident autour du rayon d'impact mesuré et du garde-fou mécanique qui empêche la récidive, plutôt qu'autour de vagues promesses « d'être plus attentif » :

```markdown
# Incident Postmortem: <Short Title>

- **Date:** YYYY-MM-DD
- **Severity / Scope:** <What stopped working, for how long, and which workflows were affected>
- **Measured Blast Radius:** <Exact numbers observed: tokens burned, quota % jump, tasks stalled, failed runs>

## Symptom
<What failed visibly and how it was detected.>

## Root cause
<Exact code path, missing guard, stale flag, or structural feedback loop.>

## Immediate containment
<Commands or config changes that stopped the bleeding.>

## Structural fix (mechanical guard)
- Guard added: <e.g., hard 90% quota hold, closed stdin `< /dev/null`, isolated `git worktree`, 120-turn checkpoint>
- Why prose rules alone were insufficient: <brief note>

## Verification evidence
- Command run after fix: `<exact command>`
- Observed result: `<exit code, timing, or test count>`
```

### 4. Check-list de lancement d'un nouveau dépôt public

Parcourez ces points avant de rendre tout dépôt public ou de publier une version :

- [ ] **Licence conforme à l'intention :** Fichier `LICENSE` explicite présent à la racine du dépôt.
- [ ] **`README.md` propre :** Énonce en 2 lignes ce que fait le projet, fournit un démarrage rapide fonctionnel (`install` + `verify`), liste honnêtement les limites réelles et pointe vers la doc ou démo en ligne si hébergée.
- [ ] **Aucune trace d'échafaudage interne :** Supprimez les brouillons d'agents non référencés (`WORKLOG.md`, `BACKLOG.md`, `session-*-report.md` ou fichiers génériques `Not yet defined`) sauf si le dépôt livre volontairement un modèle.
- [ ] **Configuration d'environnement sûre :** `.gitignore` exclut `.env`, `.env.*`, les clés (`*.pem`, `*.key`), les dossiers d'état local (`.projectstate/`, `runtime/current/`) et les caches de compilation ; `.env.example` ne contient que des valeurs factices.
- [ ] **Vérification sur clone neuf :** Exécutez la suite de tests, le linter et le parcours utilisateur principal depuis un clone neuf ou un worktree temporaire.
- [ ] **Métadonnées GitHub alignées :** Renseignez la description du dépôt, l'URL d'accueil et les étiquettes de sujet, puis publiez un tag de version aligné sur `VERSION`.

### 5. Check-list de vérification avant `git push`

À dérouler avant chaque `git push` vers un dépôt distant public ou partagé :

- [ ] **Identité d'auteur de commit :** Confirmez que `git log -1 --format="%an <%ae>"` utilise bien votre adresse publique ou `noreply` prévue.
- [ ] **Scan de confidentialité et de secrets à sécurité positive sur le diff indexé :** Inspectez `git diff --cached` et les fichiers suivis pour vérifier l'absence de répertoires personnels (`/home/<user>`), noms d'hôtes privés, adresses IP Tailscale/**VPN** (réseau privé virtuel) ou **LAN** (réseau local), jetons **API** (interface de programmation applicative), noms d'employeur ou journaux bruts non anonymisés.
- [ ] **Isolation de l'arborescence sale :** Confirmez que `git status` ne contient que les fichiers que vous vouliez modifier ; ne supprimez jamais des modifications laissées par une autre session sans les inspecter.
- [ ] **Compilation stricte et tests après la dernière édition :** Exécutez les vraies commandes de vérification du dépôt (`pytest`, `ruff check`, `mkdocs build --strict` ou `agent_privacy_check.py` si vous utilisez [StudyState](studystate.md), un workflow d'étude en fichiers plats) **après** votre dernière modification et inspectez le code de sortie réel.
- [ ] **Aucun `force-push` sur des branches partagées :** Utilisez des commits normaux vers l'avant sauf réécriture explicite d'une branche de staging isolée dont vous êtes seul maître.

### Un résumé de session en 6 144 octets { #7-hook-autonome-de-resume-post-compaction-6-ko-fait-maison }

Quand un outil résume une longue conversation, relisez d’abord la note de reprise. Ce script réserve un octet pour le saut de ligne final et conserve les caractères UTF-8 entiers. Les derniers fichiers peuvent être tronqués. Lisez les consignes complètes avant d’agir.

Exécutez `mkdir -p scripts` et enregistrez le script sous `scripts/session_brief.sh`.

```bash
#!/usr/bin/env bash
set -euo pipefail
python3 - <<'PY'
from pathlib import Path
import subprocess, sys

def git(*args):
    p = subprocess.run(["git", "--no-optional-locks", *args], capture_output=True)
    return p.stdout.decode("utf-8", "replace").strip() if p.returncode == 0 else None

branch = git("rev-parse", "--abbrev-ref", "HEAD") or "no-git"
head = git("rev-parse", "--short", "HEAD") or "none"
status = git("status", "--porcelain")
dirty = "unknown" if status is None else len(status.splitlines())
out = f"Branch: {branch} @ {head}\nDirty entries: {dirty}\n".encode()[:512]
for name in ("HANDOFF.md", "STATE.yaml", "AGENTS.md", "PROJECT.md", "LOG.md"):
    path = Path(name)
    if path.is_file() and not path.is_symlink():
        with path.open("rb") as stream:
            out += f"\n--- {name} ---\n".encode() + stream.read(6144)
text = out[:6143].decode("utf-8", "ignore")
sys.stdout.buffer.write(text.encode("utf-8") + b"\n")
PY
```

Depuis la racine, essayez une description de 20 001 octets et une consigne urgente dans un dossier temporaire. Dans une copie du script, placez `PROJECT.md` en tête. Un simple contrôle de taille laisserait passer la perte de la consigne.

```bash
(
  set -euo pipefail
  script="$PWD/scripts/session_brief.sh"
  tmp=$(mktemp -d)
  cd "$tmp"
  python3 -c 'import sys; sys.stdout.buffer.write("é".encode("utf-8") * 10000 + bytes([10]))' > PROJECT.md
  echo 'URGENT: rerun python3 check.py' > HANDOFF.md
  bash "$script" > brief.txt
  python3 - <<'PY'
from pathlib import Path
data = Path("brief.txt").read_bytes()
if len(data) > 6144 or not data.endswith(b"\n") or "URGENT: rerun python3 check.py" not in data.decode("utf-8"):
    raise SystemExit("Check size, encoding, newline and handoff")
print("OK", len(data), "bytes")
PY
)
```

Branchez le script dans la configuration de hooks de votre CLI de code (exemple pour Claude Code dans `.claude/settings.json` ; adaptez les noms d'événements si votre CLI utilise `onSessionStart` / `onCompact`) :

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup|compact",
        "hooks": [
          {
            "type": "command",
            "command": "bash scripts/session_brief.sh"
          }
        ]
      }
    ]
  }
}
```

## Sas « lecteur froid » en quatre points pour texte public { #cold-reader-gate }

Les agents de code partagent votre contexte de session, si bien qu'ils rédigent couramment des README, docs, schémas et guides qui n'ont de sens que pour quelqu'un connaissant déjà votre machine et vos brouillons précédents. Passez toute page destinée à des lecteurs humains dans ce sas en quatre points avant publication :

- [ ] **1. Définitions dès la première occurrence et zéro fuite privée :** Expliquez en mots simples chaque nom de projet, de marque ou sigle spécialisé dès sa première apparition sur cette page. Retirez tous les chemins personnels locaux, identifiants de tickets internes et noms d'outils privés de poste de travail.
- [ ] **2. Périmètre et prérequis annoncés d'emblée :** Indiquez dès le premier écran ce que fait l'outil ou la page, à qui il s'adresse, les exigences exactes d'OS, de matériel et de compte, la langue de l'interface et si un élément est archivé, en lecture seule ou non mesuré.
- [ ] **3. Commandes exécutables à froid et cohérence UI/schémas :** Confirmez que chaque démarrage rapide à copier-coller s'exécute dans l'ordre (`git clone`, `cd`, installation des dépendances) sans variable non définie, et que chaque graphique, schéma ou composant interactif définit ses métriques et correspond aux vrais libellés et couleurs de l'interface.
- [ ] **4. Cohérence multi-supports avec une session neuve :** Vérifiez que le texte principal, les schémas, les PDF imprimables, les dates de métadonnées et les notes de version concordent entre eux, et qu'aucun lien ne pointe vers des pages supprimées ou des trackers de tickets de dépôts archivés.

Collez ce prompt d'audit dans une **session neuve en lecture seule** (zéro historique antérieur) avant de pousser un texte public, en remplaçant `[file or URL]` et `[companion files]` :

```text
Read [file or URL] as a complete stranger with zero knowledge of my machine, other repos, or earlier drafts. Audit it strictly against this four-point gate and quote every failing line: (1) First-use definitions: flag every project name, brand name, or specialist acronym not explained in plain English where it first appears on this page, plus any leaked local paths, ticket IDs, or private workstation tool names. (2) Upfront scope and prerequisites: verify that the first screen states what this does, who it is for, exact OS/hardware/account requirements, the UI language, and whether anything is archived, read-only, or unmeasured. (3) Cold-runnable commands and UI/chart parity: check that every copy-paste quickstart runs in order (git clone, cd, dependency installs) with zero undefined variables, and that every chart, diagram, or interactive widget defines its metrics and matches actual UI colors and layout. (4) Cross-surface parity: compare this page against [companion files, e.g., PDFs, SVGs, metadata dates, release notes] and list every contradiction or dead link. Output a numbered list of concrete fixes with exact quotes.
```

## Check-list réutilisable du lundi matin et premier projet assisté par IA en 30 minutes

Utilisez cette check-list hebdomadaire avec l'exercice pratique de démarrage de 30 minutes tiré de [Governing AI Agents, chapitre 9](https://lennertvhoy.github.io/governing-ai-agents/#ch9) `[EN]`.

### Check-list réutilisable du lundi matin

- [ ] **Avant de démarrer :** L'objectif, les hors-périmètres et la commande de test exacte sont-ils écrits dans `PROJECT.md` et `AGENTS.md` ?
- [ ] **Pendant le travail :** Les chats restent-ils sous ~100 tours, et les quotas d'usage en direct sont-ils sous 90 % avant de lancer des workers parallèles ?
- [ ] **Avant de croire des tests verts :** L'application réelle a-t-elle tourné de bout en bout, et un bogue planté exprès a-t-il fait échouer la suite de tests ?
- [ ] **Avant de pousser ou d'envoyer :** Une session neuve a-t-elle inspecté le diff brut, tout texte public a-t-il passé le [sas lecteur froid](#cold-reader-gate) et un scan de secrets est-il passé sans fuite de données pro ou perso ?
- [ ] **Avant de fermer :** Les faits vérifiés, les autorisations explicites d'actions externes et la prochaine étape exacte sont-ils enregistrés dans des fichiers plats pour que la session de demain démarre proprement ?

<a id="first-repair"></a>

### Premier projet assisté par IA en 30 minutes (exercice en 5 étapes)

Pas encore de dépôt ? Ouvrez un dossier vide dans Bash. Le programme lit des champs séparés par des virgules. Si le champ du milieu est vide, la dernière valeur passe dans la mauvaise colonne. Confiez uniquement `importer.py` à l’agent. Gardez `check.py` et `importer.before` intacts.

```bash
cat > importer.py <<'PY'
import csv

def fields(row):
    return [v for v in next(csv.reader([row])) if v]
PY
cp importer.py importer.before
cat > check.py <<'PY'
from importer import fields

for row, expected in [('A,,C', ['A', '', 'C']), ('"A,B",C,', ['A,B', 'C', ''])]:
    actual = fields(row)
    if actual != expected:
        raise SystemExit(f"{row}: expected {expected}, got {actual}")
print("PASS 2")
PY
python3 check.py
```

Attendez `A,,C: expected ['A', '', 'C'], got ['A', 'C']` et le code 1. Demandez la plus petite correction. Examinez `diff -u importer.before importer.py` (le code 1 indique une différence). Relancez `python3 check.py`. Suivez les cinq étapes avec cet exemple ou un défaut de votre dépôt.

??? example "Comparer la correction et la note de reprise"
    Utilisez `return next(csv.reader([row]))`. Attendez `PASS 2`. Rétablissez le filtre `if v` dans une copie jetable. Vérifiez que le même échec revient puis corrigez-le. Notez le résultat réel dans `HANDOFF.md`. « Ici, lancer `python3 check.py`. Deux cas réussis. Le filtre supprimait les champs vides. Tester ensuite le premier champ vide dans `,A,C`. Aucune action externe. »

1. **Périmètre et test d'acceptation (~5 min) :** Écrivez trois phrases simples décrivant l'entrée exacte, la sortie attendue et une commande terminal qui vérifie le correctif et échoue avant son application. Listez ce qui est explicitement hors périmètre.
2. En cinq minutes, adaptez les [quatre fichiers](#compact-files) (`PROJECT.md`, `STATE.yaml`, `LOG.md`, `HANDOFF.md`) à la correction. Demandez à l’agent de les lire avant de commencer.
3. **Revue du diff (~5 min) :** Quand l'agent a fini, lancez `git diff` et lisez chaque ligne modifiée vous-même. Rejetez toute édition hors du périmètre de `STATE.yaml`, tout interrupteur `DRY_RUN` non demandé, tout repli `|| true` nu ou toute assertion de test affaiblie. Si l'agent boucle deux fois sur le même bogue, fermez le chat et repartez à neuf avec uniquement l'erreur brute et les chemins de fichiers.
4. **Preuve indépendante (~10 min) :** Exécutez le vrai build ou la vraie CLI de bout en bout. Plantez un minuscule bogue volontaire aux limites dans la logique modifiée, lancez votre commande de test pour confirmer qu'elle échoue réellement, annulez le bogue et remettez **uniquement** le `git diff` brut (zéro historique de chat) à une session de modèle neuve chargée de trouver comment le changement pourrait casser.
5. **Mémoire durable (~5 min) :** Ajoutez une entrée datée de 5 lignes dans `LOG.md` (hash de commit, commande exacte de vérification, piège à éviter), mettez à jour `STATE.yaml` avec la prochaine étape concrète, écartez les pistes mortes et fermez le chat pour que la session de demain démarre propre.

Sans Git, utilisez la comparaison avec `importer.before` et notez les noms des fichiers à la place du commit. [Créez une procédure réutilisable](reusable-skills.md) ou [comptez les lignes enregistrées](projectstate.md#count-check).

Pour les prompts prêts à copier correspondant à chacune de ces cinq étapes, voir [Governing AI Agents, chapitre 9](https://lennertvhoy.github.io/governing-ai-agents/#ch9) `[EN]`.

## Dépannage

| Symptôme | Cause probable | Correctif |
| :--- | :--- | :--- |
| `scripts/session_brief.sh` affiche `no-git` ou ne se déclenche pas au démarrage | Le hook a été lancé depuis un répertoire parent au lieu de la racine du dépôt, ou le script n'a pas `+x` | Lancez `chmod +x scripts/session_brief.sh` et invoquez-le via un chemin relatif au dépôt ou absolu explicite dans votre configuration de hooks. |
| Une CLI de code ignore votre nouveau `SKILL.md` sans erreur | Deux-points sans guillemets dans `description:` ou `description` dépasse 1024 caractères | Entourez `description` de guillemets doubles, raccourcissez sous 1024 caractères et validez avec PyYAML avant de créer les liens symboliques. |
| La check-list avant poussée a passé localement, mais un secret est apparu sur GitHub | Le secret a été validé dans un ancien commit Git hors de `git diff --cached` | Analysez tout l'historique Git avec `gitleaks git`, faites tourner aussitôt le jeton exposé et exportez via un commit racine orphelin si nécessaire. |

## Modes d'échec et limites honnêtes

- **Les check-lists échouent quand elles deviennent du coche-case machinal :** Lancer un scan regex sans lire `git diff --stat` rate des captures d'écran binaires nouvellement ajoutées ou de gros dossiers de journaux.
- **Dérive des modèles :** Copier `AGENTS.md` ou `SKILL.md` dans dix dépôts sans mécanisme de mise à jour recrée la dérive ; utilisez `projectstate_update.py` (le script de synchronisation de modèles gérés de ProjectState) ou des liens symboliques `~/.agents/skills/` pour les dépôts actifs.

## Pour aller plus loin

- [Governing AI Agents, chapitre 9](https://lennertvhoy.github.io/governing-ai-agents/#ch9) `[EN]` : exercice complet de 30 minutes, prompts étape par étape et check-list du lundi matin.
- [ProjectState v6](projectstate.md) : workflow complet de gouvernance.
- [StudyState](studystate.md) : workflow d'apprentissage en fichiers plats.
- [Mémoire SQLite partagée via MCP](../local-ai/shared-sqlite-memory-mcp.md) : partager une mémoire en fichiers plats entre plusieurs CLI de code via **MCP** (Model Context Protocol, un standard permettant de connecter les modèles IA à des outils externes).
- [Compétences réutilisables](reusable-skills.md) : diffusion des compétences et tests de fumée.
- [Orchestration par vagues et routage de calcul](wave-orchestration.md) : règles des vagues multi-agents.
- [Hygiène des secrets et exports](../safety/secret-hygiene-and-exports.md) : nettoyage détaillé des secrets.

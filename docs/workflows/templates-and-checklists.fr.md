---
title: Modèles et check-lists de démarrage
description: Fichiers de démarrage prêts à copier et check-lists de vérification avant vol pour AGENTS.md, SKILL.md, bilans post-incident, nouveaux dépôts publics et contrôles de confidentialité avant poussée.
---

# Modèles et check-lists de démarrage

Fichiers de démarrage prêts à copier et check-lists avant vol pour `AGENTS.md`, `SKILL.md`, bilans post-incident, nouveaux dépôts publics et contrôles de confidentialité avant poussée.

!!! info "Prérequis et périmètre"
    Fonctionne sous Linux, macOS et Windows via WSL (Windows Subsystem for Linux) avec Git et Bash (`scripts/session_brief.sh` requiert Bash et Git). Utilisez ces squelettes en texte brut, check-lists et étapes de démarrage de 30 minutes dans n'importe quel dépôt sans installer d'outils supplémentaires.

## Problème

Démarrer chaque projet ou bilan d'incident à partir d'un fichier vierge entraîne des oublis prévisibles : contrats d'ordre de lecture manquants, descriptions YAML sans guillemets qui cassent les chargeurs stricts de compétences, bilans qui décrivent les symptômes sans nommer de garde-fou mécanique et poussées publiques qui embarquent par mégarde des chemins locaux, adresses e-mail personnelles ou journaux brouillons internes.

## Ce qui fonctionne en pratique

Gardez des squelettes minimaux en texte brut qui déclarent explicitement la responsabilité, des étapes de vérification déterministes et des contrôles de confidentialité à sécurité positive avant toute poussée distante. Chaque modèle évite les lourdeurs non demandées (aucun plafond arbitraire de tâches journalières, aucun mode `dry-run` imposé par défaut) tout en gardant intactes les vraies limites.

## Configuration et commandes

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

Déposez ceci dans `~/.agents/skills/<skill-name>/SKILL.md` et gardez `description` entre guillemets et strictement sous **1024 caractères** afin que les chargeurs YAML stricts (y compris GitHub Copilot CLI) ne l'ignorent jamais en silence :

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

### 6. Quatre modèles compacts de démarrage en 5 lignes

Si vous souhaitez une mémoire de session en fichiers plats dans un petit dépôt sans installer tout [ProjectState v6](projectstate.md), placez ces quatre modèles compacts à la racine du dépôt (à côté de `AGENTS.md` ci-dessus). Garder `HANDOFF.md` explicite sur les autorisations externes et les hypothèses écartées empêche les sessions neuves d'agir sur d'anciennes présomptions.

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

**`HANDOFF.md`** (à rédiger vers le tour 100 ou avant d'ouvrir une session neuve ; garder sous 6 Ko)

```markdown
# Handoff ([YYYY-MM-DD])
Verified HEAD: [branch] @ [short-sha] (tests: [command + exit code])
Authorized external actions: none
Dead guesses dropped: [disproved theory 1]; [disproved theory 2]
Exact next step: [single concrete action + target file paths]
```

### 7. Hook autonome de résumé post-compaction `<= 6 Ko` fait maison

Les longs chats perdent les règles écrites 50 tours plus tôt dès que la **CLI** (interface en ligne de commande) compacte l'historique ancien. Les lecteurs qui n'installent pas tout `ProjectState_Template` (un socle de gouvernance en fichiers plats) peuvent obtenir la même protection avec un petit script shell en lecture seule (`scripts/session_brief.sh`) branché sur les hooks de démarrage et de compaction de leur agent de code.

Enregistrez `scripts/session_brief.sh` (`chmod +x scripts/session_brief.sh`) :

```bash
#!/usr/bin/env bash
set -euo pipefail

# Emit a concise, verified <=6 KB project brief for session start or post-compaction
MAX_BYTES=6144
out=$(
  {
    echo "=== SESSION BRIEF (disk truth) ==="
    echo "Branch: $(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo 'no-git') @ $(git rev-parse --short HEAD 2>/dev/null || echo 'none')"
    echo "Dirty files: $(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')"
    for f in PROJECT.md STATE.yaml AGENTS.md HANDOFF.md; do
      if [[ -f "$f" ]]; then
        echo ""
        echo "--- $f ---"
        head -n 30 "$f"
      fi
    done
  } | head -c "$MAX_BYTES"
)
printf '%s\n' "$out"
```

Vérifiez le budget d'octets depuis votre terminal :

```bash
bytes=$(bash scripts/session_brief.sh | wc -c)
test "$bytes" -le 6144 && echo "OK: brief is ${bytes} bytes (<= 6144)"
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

### Premier projet assisté par IA en 30 minutes (exercice en 5 étapes)

Ne refondez pas cinquante dépôts le premier jour. Choisissez un vrai correctif de bogue ou petit utilitaire de 30 minutes dans un dépôt Git que vous possédez déjà et déroulez ces cinq étapes dans l'ordre :

1. **Périmètre et test d'acceptation (~5 min) :** Écrivez trois phrases simples décrivant l'entrée exacte, la sortie attendue et une commande terminal qui vérifie le correctif et échoue avant son application. Listez ce qui est explicitement hors périmètre.
2. **État en fichiers plats (~5 min) :** Ajoutez les quatre fichiers compacts à la racine (`PROJECT.md`, `AGENTS.md`, `STATE.yaml` et `LOG.md` de la section 6 ci-dessus) et demandez à l'agent de code de les lire d'abord au lieu de coller de longs paragraphes dans le chat.
3. **Revue du diff (~5 min) :** Quand l'agent a fini, lancez `git diff` et lisez chaque ligne modifiée vous-même. Rejetez toute édition hors du périmètre de `STATE.yaml`, tout interrupteur `DRY_RUN` non demandé, tout repli `|| true` nu ou toute assertion de test affaiblie. Si l'agent boucle deux fois sur le même bogue, fermez le chat et repartez à neuf avec uniquement l'erreur brute et les chemins de fichiers.
4. **Preuve indépendante (~10 min) :** Exécutez le vrai build ou la vraie CLI de bout en bout. Plantez un minuscule bogue volontaire aux limites dans la logique modifiée, lancez votre commande de test pour confirmer qu'elle échoue réellement, annulez le bogue et remettez **uniquement** le `git diff` brut (zéro historique de chat) à une session de modèle neuve chargée de trouver comment le changement pourrait casser.
5. **Mémoire durable (~5 min) :** Ajoutez une entrée datée de 5 lignes dans `LOG.md` (hash de commit, commande exacte de vérification, piège à éviter), mettez à jour `STATE.yaml` avec la prochaine étape concrète, écartez les pistes mortes et fermez le chat pour que la session de demain démarre propre.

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

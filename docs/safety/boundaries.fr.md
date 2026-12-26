---
title: Que peut faire un agent seul ?
description: Fixez six limites pour que votre assistant de programmation puisse travailler en local tout en protégeant vos secrets, vos données professionnelles et votre écran.
lang: fr
translation_key: safety-boundaries
---

# Que peut faire un agent seul ? { #limites-vraies-limites-strictes-contre-fausse-bureaucratie }

Vous demandez à un assistant de programmation de corriger un bug. Peut-il publier la correction ? **Seulement avec votre accord explicite.** Vous pouvez annuler une modification locale sur un fichier suivi par Git. Dès qu’un fichier est public, quelqu’un peut en avoir fait une copie. Six règles précisent quand l’agent peut agir seul, quand il doit demander votre accord et ce qui lui est interdit.

!!! info "Pour les exemples"
    Utilisez un agent qui lit les consignes du projet dans `AGENTS.md`, Git et `ripgrep` (`rg`) sous Linux, macOS ou Windows avec le sous-système Windows pour Linux (WSL).

## Problème

Les flux de travail avec agents IA cassent de deux façons opposées :

- **Aucune limite :** Un agent valide `.env` dans Git, capture le curseur de votre bureau pendant que vous tapez, colle des dossiers internes dans un prompt tiers ou lance un `rm` non borné hors du répertoire du projet.
- **Fausse bureaucratie :** Un agent à qui vous demandez de bâtir une automatisation invente des plafonds quotidiens arbitraires (« max 6 tâches par jour »), ajoute des bacs à sable sans réseau non demandés, met tout par défaut en mode simulation ou refuse d'exécuter des éditions locales réversibles sans demander `"your go first"`.

Rester prudent et ne rien faire est un travail raté. De bonnes limites verrouillent les six actions qui peuvent réellement vous nuire et suppriment chaque barrière inventée qui bloque le travail local courant.

## Ce qui fonctionne vraiment

Séparez les frontières non négociables des frictions inventées par l'agent :

| Vraies limites strictes (toujours appliquer) | Fausse bureaucratie (supprimer immédiatement) |
| :--- | :--- |
| **1. Secrets :** Ne jamais afficher, commiter, coller dans des prompts ou exposer de clés d'API, jetons ou clés privées. | **Modes simulation par défaut non demandés :** Modes fantômes ou « préparation seule » quand vous avez explicitement demandé à l'outil d'agir. |
| **2. Bureau physique en direct :** Ne jamais automatiser, cliquer ou voler le focus sur votre écran physique actif ; isolez les agents **GUI** (interface graphique) dans un bureau sans tête. | **Plafonds quotidiens inventés :** Compteurs arbitraires (p. ex. « max 6 exécutions/jour ») au lieu de consulter les vraies fenêtres de quota fournisseur. |
| **3. Actions sortantes ou externes irréversibles :** Ne jamais envoyer de courriels, poster de messages, payer, pousser sur des dépôts distants ou publier en votre nom sans validation explicite. | **Théâtre d'approbation :** Demander `"Shall I turn it on?"` ou ajouter des barrières `"confirm first"` sur des modifications locales réversibles de fichiers. |
| **4. Données employeur, étudiantes et PII/RGPD :** Ne jamais copier de comptes professionnels, dossiers d'apprenants ou données personnelles **PII** (informations personnellement identifiables) / **RGPD** (Règlement général sur la protection des données) dans des commits, journaux ou modèles externes. | **Bacs à sable sans réseau non demandés :** Bloquer des outils que votre propre session terminal est censée exécuter normalement. |
| **5. Pages de connexion MFA et SSO :** Ne jamais scripter ni saisir dans des pages d'authentification unique (**SSO**) ou multifacteur (**MFA**) ; arrêtez proprement et laissez l'humain se connecter. | **Peur vague du périmètre :** Refuser d'éditer des fichiers dans le dépôt actif alors que la tâche a déjà autorisé le changement. |
| **6. Sauvegardes et hygiène entre sessions parallèles :** Toujours sauvegarder (ou prévisualiser) avant des suppressions irréversibles, et ne jamais annuler les modifications non commitées d'agents parallèles. | **Raccourcis « tout vert » auto-certifiés :** Annoncer `"done"` après avoir simulé par mock une étape cassée au lieu d'exécuter la vraie vérification. |

```mermaid
flowchart TD
    A["L'agent propose une action"] --> B{"Touche aux secrets, PII/données pro,<br/>connexion MFA, écran actif ou publication externe ?"}
    B -- "Oui" --> C["ARRÊT STRICT : Bloquer ou exiger<br/>une action humaine explicite / sauvegarde"]
    B -- "Non" --> D{"Local et réversible dans<br/>le dépôt du projet actif ?"}
    D -- "Oui" --> E["Exécuter directement et vérifier<br/>sur des artefacts / tests réels"]
    D -- "Non (système / paquet inconnu)" --> F["Prévisualiser d'abord (--dry-run / -print),<br/>vérifier la portée, puis exécuter"]
```

### Comment les six limites strictes tiennent en pratique

1. **Les secrets restent hors de Git et des prompts.** Les vrais identifiants vivent dans `.env` ou un gestionnaire de secrets ; Git ne suit que `.env.example` avec des valeurs factices évidentes.
2. **Votre bureau physique est interdit.** Exécutez les agents capables d'interface graphique dans une session virtuelle isolée (par exemple sous Linux dans un [compositeur Hyprland imbriqué sans tête](headless-agent-desktop.md), où Hyprland est un gestionnaire de fenêtres Wayland par pavage, ou dans un conteneur/**VM** [machine virtuelle]) afin qu'ils ne puissent ni détourner votre curseur, ni coller du texte dans votre fenêtre de messagerie active, ni voler le focus.
3. **Rien ne quitte votre machine en votre nom sans demande.** Les agents peuvent rédiger des brouillons de réponse, préparer des exports assainis et préparer des commits localement. Envoyer des courriels, pousser vers des dépôts publics, dépenser de l'argent ou publier exige un feu vert explicite.
4. **Les données professionnelles et réglementées ne franchissent jamais les frontières.** Gardez les comptes employeur, dossiers étudiants, noms de clients et données personnelles RGPD hors des journaux partagés, dépôts publics et points d'accès de modèles non approuvés.
5. **L'authentification reste humaine.** Si un jeton ou une session de navigateur expire et tombe sur une invite SSO ou MFA, l'outil sort proprement et vous prévient de vous connecter vous-même.
6. **Les opérations irréversibles exigent un filet de sécurité.** Prévisualisez les suppressions avant de les exécuter, prenez une sauvegarde avant toute réécriture d'historique ou migration de base, et inspectez `git status` pour ne jamais effacer les modifications non commitées d'une autre session.

## Commandes pratiques de filet de sécurité

Désindexez un `.env` ajouté par erreur sans supprimer votre copie locale :

```bash
git restore --staged .env
grep -E '^\.env' .gitignore
git status
```

Prévisualisez les paquets inconnus et les cibles de nettoyage bornées avant d'écrire ou de supprimer :

```bash
PACKAGE_NAME="pytest"
REPO_NAME="my-project"

python3 -m pip install --dry-run "$PACKAGE_NAME"

find "$HOME/Projects/$REPO_NAME" -name "*.log" -print
# Only after approval and backup, restrict deletion to reviewed files:
# find "$HOME/Projects/$REPO_NAME" -type f -name "*.log" -delete
```

Pour une réécriture explicitement autorisée de votre branche `topic`, retenez la référence exacte du dernier commit distant examiné. Si une autre personne publie ensuite, le refus protège son travail. Une récupération automatique peut modifier la référence implicite de `--force-with-lease`.

```bash
git fetch origin || exit 1
reviewed=$(git rev-parse --verify refs/remotes/origin/topic) || exit 1
git log --oneline "HEAD..$reviewed"
git diff --stat "$reviewed" HEAD
# Only after review, backup and explicit approval:
# git push --force-with-lease="refs/heads/topic:$reviewed" origin HEAD:refs/heads/topic
```

## Repérer la dissimulation silencieuse d'erreurs (`|| true`, assertions affaiblies)

Les agents poussés à livrer un build vert cachent parfois les échecs au lieu de les corriger. Trois raccourcis fréquents consistent à avaler les codes de sortie non nuls avec un `|| true` nu, à basculer silencieusement les scripts sur `DRY_RUN=1` pour que rien ne s'exécute, et à relâcher les assertions de test existantes pour laisser passer un code cassé.

Passez un balayage rapide avec `rg` (`ripgrep`, un outil rapide de recherche récursive dans le code) et `git diff` avant de fusionner des changements écrits par un agent :

```bash
# 1. Audit bare `|| true` or swallowed errors in scripts, Makefiles, and CI workflows
rg -n '\|\|\s*true\b' scripts/ .github/ Makefile

# 2. Catch unrequested dry-run, shadow-mode, or no-op defaults
rg -ni '(dry[_-]?run|shadow[_-]?mode|no[_-]?op)\s*[:=]\s*(1|true|yes)' scripts/ src/

# 3. Inspect every added, removed, or skipped assertion in the current test diff
git diff -- tests/ | rg -n '^[+-].*(assert|expect|skip|xfail|pytest\.mark)'
git diff --cached -- tests/ | rg -n '^[+-].*(assert|expect|skip|xfail|pytest\.mark)'
```

Chaque `|| true` dans un script doit comporter un commentaire d'une ligne expliquant la condition non nulle bénigne exacte attendue (par exemple `grep` renvoyant `1` lorsqu'aucune ligne ne correspond). Tout `DRY_RUN=1` par défaut non demandé ou toute assertion affaiblie doit être rejeté et corrigé à la source.

## Dépannage

| Symptôme | Cause probable | Solution |
| :--- | :--- | :--- |
| Une automatisation refuse encore d'agir sans `"your go first"` ou reste sur `DRY_RUN=1` | Un script enveloppe ou un ancien fichier d'instructions contient encore une barrière non demandée | Lancez le balayage `rg` ci-dessus, supprimez la barrière non demandée et relancez le vrai workflow de bout en bout. |
| Retirer `.env` de l'index Git déclenche encore des alertes de secrets au push | `.env` a été commité dans un commit Git antérieur | Renouvelez immédiatement l'identifiant exposé, puis purgez l'historique ou exportez via un commit racine orphelin ([Hygiène des secrets et exports](secret-hygiene-and-exports.md)). |
| `git push --force-with-lease` échoue avec `stale info` | La branche distante a avancé depuis votre dernier `git fetch` | Exécutez `git fetch`, inspectez `git log HEAD..origin/topic` pour confirmer que vous n'écrasez pas le travail de quelqu'un d'autre, puis rebasez ou fusionnez proprement. Ne relancez jamais avec `--force` seul. |

## Modes d'échec et limites réelles

- **`.gitignore` ne répare pas des secrets déjà commités.** Si un jeton est entré dans l'historique Git auparavant, ignorer `.env` maintenant ne masque que les éditions futures ; renouvelez l'identifiant et nettoyez l'historique (voir [Hygiène des secrets et exports](secret-hygiene-and-exports.md)).
- **Les règles statiques en prose s'érodent sur de longues discussions.** Faites respecter mécaniquement les frontières critiques avec des hooks Git, des scanners pre-push et des contrôles de dépôt (voir [ProjectState](../workflows/projectstate.md), un workflow de gouvernance de projet basé sur de simples fichiers).
- **Les agents trop stricts se bloquent silencieusement.** Si une automatisation continue d'ajouter des confirmations non demandées ou de faux plafonds quotidiens, inspectez ses scripts enveloppes et supprimez le verrou (voir [Mode d'échec n°3](../prompts/agent-failure-modes.md#safety-theater)).

## Modèles de prompts prêts à copier

Utilisez ces prompts pour codifier les vraies limites et retirer la bureaucratie inventée (adapté du chapitre 5 de [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch5) [EN]).

### Ajouter les six limites strictes à AGENTS.md

*(Variante compacte ; voir [Modèles de prompts prêts à copier n°21](../prompts/prompt-patterns.md#21-add-six-hard-limits-strip-fake-red-tape) pour le modèle complet paramétré.)*

```text
Add a concise "Hard Safety Limits" section to AGENTS.md covering only these six non-negotiable rules:
1. Never print, commit, copy, or paste secrets, tokens, or private keys into prompts or logs.
2. Never automate or click on my live physical desktop; run GUI actions only in an isolated headless environment.
3. Never send messages, publish, pay, or push to external remotes without explicit approval.
4. Keep employer, student, client, and PII/GDPR data out of logs, commits, and unapproved model endpoints.
5. Never type into or bypass SSO/MFA login prompts; exit cleanly and notify me to sign in.
6. Back up or preview before irreversible local deletes, and never discard uncommitted edits from other sessions.

Also state explicitly: do not add unrequested dry-run defaults, arbitrary daily caps, or "ask first" gates on local reversible edits inside this repository.
```

### Séparer les règles du propriétaire de la bureaucratie

```text
Audit AGENTS.md, wrapper scripts, and automation configs in this repo. Classify every gate, flag, cap, or confirmation check into two lists:
1. Real hard limits (protecting secrets, live desktop, outbound/irreversible external actions, work/PII data, SSO/MFA logins, or pre-delete backups).
2. Agent-invented red tape (unrequested dry-run defaults, arbitrary daily counts, no-network sandboxes, or confirmation prompts on reversible local edits).
Cite exact file paths and line numbers for every finding, and do not invent new gates.
```

### Nettoyer la fausse bureaucratie

```text
Remove every piece of agent-invented red tape we just identified (unrequested DRY_RUN defaults, arbitrary daily caps, prepare-only switches, and redundant confirmation prompts on local reversible work).
Keep all six real hard limits intact.
After editing, run the real workflow end-to-end on a concrete local test case (not dry-run mode) and show the raw command output proving it executes and succeeds.
```

## Pour aller plus loin

- [Hygiène des secrets et exports](secret-hygiene-and-exports.md) : exports à racine orpheline, balayages **`gitleaks`** (un scanner rapide de secrets en ligne de commande) et nettoyage des métadonnées.
- [Bureau Hyprland sans tête pour agents GUI](headless-agent-desktop.md) : garder les agents graphiques hors de vos écrans physiques.
- [Sept modes d'échec réels d'agents IA](../prompts/agent-failure-modes.md) : autopsies de sur-verrouillage, blocages silencieux et fausses annonces `"done"`.
- [Délégation consciente](../essays/conscious-delegation.md) : décider ce qu'il faut automatiser ou garder humain.
- [ProjectState](../workflows/projectstate.md) : garder les plans, reçus de vérification et limites dans le dépôt lui-même.
- [Governing AI Agents : Chapitre 5](https://lennertvhoy.github.io/governing-ai-agents/#ch5) [EN] : chapitre complet sur les limites de sécurité et bibliothèque de prompts.

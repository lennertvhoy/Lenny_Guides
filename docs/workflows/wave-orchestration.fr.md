---
title: Orchestration par vagues et routage de calcul
description: Exécuter le travail multi-agents par vagues spécialisées bornées avec isolation à un rédacteur par worktree, configuration unique des modèles, vrais verrous de quota et vérification sur artefacts seuls.
---

# Orchestration par vagues et routage de calcul

Exécutez le travail de code multi-agents par **vagues** spécialisées et bornées (des lots ciblés d'agents parallèles qui vont jusqu'à un point de contrôle propre avant le démarrage de l'étape suivante), avec isolation à un rédacteur par worktree, configuration des modèles à source unique, vrais seuils de quota et vérification indépendante sur artefacts seuls.

*Périmètre : pour les développeurs coordonnant deux agents de code CLI ou plus sous Linux, macOS ou Windows/WSL (Windows Subsystem for Linux) avec Git 2.38+ ; couvre les topologies d'exécution, les worktrees isolés, les voies de calcul adaptées au quota et la convergence sûre des branches.*

## Problème

La délégation parallèle non structurée vide les abonnements forfaitaires et produit des diffs invérifiables via quatre modes de défaillance concrets documentés avec mesures brutes dans [Sept modes de défaillance réels des agents IA](../prompts/agent-failure-modes.md) :

- **Héritage du modèle principal :** Des sous-agents héritant du modèle principal du parent multiplient linéairement la dépense sur la fenêtre glissante de 5 heures ([Mode de défaillance #2](../prompts/agent-failure-modes.md#2-the-11-fork-70-minute-quota-burn)).
- **Renvoi de contexte sur fil long :** Des chats coordinateurs sans limite renvoient plus de 100k tokens à chaque tour (ratio entrée/sortie de `408:1`) jusqu'à épuiser le quota hebdomadaire ([Mode de défaillance #1](../prompts/agent-failure-modes.md#1-the-1531m-token-context-resending-trap)).
- **Blocages de sous-processus sur `stdin` ouvert :** Les invocations **CLI** (interface en ligne de commande) sans tête se bloquent indéfiniment en attente d'**EOF** (fin de fichier) si `< /dev/null` manque ([Mode de défaillance #5](../prompts/agent-failure-modes.md#5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races)).
- **Surcoût caché des schémas MCP et totaux mensongers :** Attacher des schémas **MCP** (Model Context Protocol, un standard permettant de connecter les modèles IA à des outils externes) inutiles ajoute ~20 % de gaspillage en tokens d'entrée par appel, et les workers de masse comptent mal leurs propres totaux de synthèse ([Modes de défaillance #6 et #7](../prompts/agent-failure-modes.md#6-workers-that-label-3131-right-but-miscount-total)).

## Avant de déployer en parallèle : quatre topologies d'exécution

!!! info "Prérequis (Linux, macOS ou Windows/WSL)"
    Requiert **Git 2.38+** (pour `git worktree` et `git merge-tree --write-tree`), n'importe quel multiplexeur de terminal comme **`tmux`** (un multiplexeur de terminal pour volets scindés et sessions persistantes), **Zellij**, ou les volets intégrés d'éditeur (VS Code, Cursor, Ghostty), et n'importe quel agent de code CLI (Claude Code, Codex, OpenCode, Gemini CLI ou GitHub Copilot CLI). Fonctionne sous Linux, macOS et Windows via WSL.

La plupart des tâches de code n'ont **pas** besoin de volets parallèles. Un **`git worktree`** est une fonctionnalité native de Git qui extrait une seconde branche dans son propre dossier frère tout en partageant une seule base `.git`, permettant à deux agents d'éditer des fichiers et de lancer des tests en même temps sans écraser l'arborescence de l'autre. Choisissez la plus petite topologie qui garde le contexte propre et les éditions isolées :

| Topologie d'exécution | Quand l'utiliser | Règle clé |
| :--- | :--- | :--- |
| **Même volet** | Petites modifications séquentielles dans un seul sous-système tant que votre chat actif reste court (sous ~80 tours) et focalisé. | Vérifiez après chaque étape ; changez de topologie dès qu'une piste secondaire ou un second bogue menace d'encombrer le fil. |
| **Sous-agent éphémère** | Recherche étroite en lecture seule, triage de journaux ou contrôle isolé d'un module qui alourdirait votre contexte principal. | Ne passez que la question exacte, les chemins pertinents et un plafond de mots ; fermez le sous-agent dès qu'il rend sa synthèse. |
| **Volets parallèles + Git worktree** | Deux fonctionnalités, remaniements ou correctifs indépendants ou plus qui doivent compiler et tester en parallèle sans se marcher dessus. | Donnez à chaque volet son propre dossier `git worktree` et une liste de fichiers disjoints, verrouillez d'abord les interfaces partagées et fusionnez en une seule passe de convergence. |
| **Session neuve sans historique** | Après deux tentatives de correction ratées, vers le tour 100 ou chaque fois qu'il faut une revue de code ou de lecteur froid sans biais. | Ne remettez à la nouvelle session que la vérité sur disque (un relais `<= 6 Ko`, un journal d'erreur brut ou un `git diff` brut) afin qu'aucune ancienne piste fausse ne l'influence. |

**Aligner les réinitialisations humaines (~100 tours) et les plafonds automatisés (120 tours) :** Les sessions humaines interactives fonctionnent au mieux quand vous écrivez proactivement une fiche de passation compacte et repartez à neuf vers **~100 tours** (ou plus tôt après deux tentatives ratées), avant que les impasses n'encombrent le prompt. Les boucles coordinatrices automatiques appliquent un plafond mécanique strict à **120 tours** (ou **6 M de tokens d'entrée frais**) pour que les exécutions autonomes ne dérivent jamais vers un incendie de 600 tours.

## Ce qui fonctionne en pratique

Traitez l'exécution multi-agents comme un pipeline en quatre étapes avec isolation stricte en écriture, fiches étroites et contrôles déterministes autour de chaque étape **LLM** (grand modèle de langage).

```mermaid
flowchart LR
    q{"Vérif. quota<br/>(< 60 % / seuil 90 %)"} -->|OK| scout["Vague 1 : Éclaireur<br/>(lecture seule, checkout partagé)"]
    q -->|">= 90 % fenêtre"| hold["GELER nouveaux forks ;<br/>conclure & passer aux scripts"]
    scout -->|"fiche fichier compacte"| build["Vague 2 : Construction<br/>(git worktrees disjoints,<br/>1 rédacteur par checkout)"]
    build --> polish["Vague 3 : Finition<br/>(lint/hygiène ciblés,<br/>voie de masse économique)"]
    polish --> verify["Vague 4 : Vérificateur indépendant<br/>(artefacts & diffs seuls,<br/>effort maximal)"]
```

### Le modèle en 4 vagues

1. **Éclaireur (lecture seule) :** Les chercheurs parallèles en lecture seule peuvent partager un checkout. Donnez à chaque éclaireur une question étroite et exigez un fichier de rapport écrit plutôt que de racler les volets du terminal.
2. **Construction (périmètres d'écriture disjoints) :** **Un rédacteur par checkout.** Les rédacteurs parallèles travaillent dans des checkouts `git worktree` séparés et détiennent des listes de fichiers sans chevauchement. Plafonnez les rédacteurs concurrents actifs (typiquement 2 à 4) et imposez des contraintes négatives (*« ne commitez pas, ne poussez pas et ne touchez pas aux fichiers hors de `<chemins>` »*).
3. **Finition (voie de masse économique) :** Les renommages mécaniques, le formatage et les contrôles de schémas tournent d'abord en scripts déterministes, puis sur un worker économique aux schémas d'outils allégés et avec `stdin` fermé (`< /dev/null`).
4. **Vérificateur indépendant (artefacts seuls) :** Un vérificateur dédié inspecte **uniquement** les fichiers produits, `git diff` et les sorties brutes des tests, sans jamais se fier au résumé du constructeur.

### L'échelle de routage de calcul à 4 voies

Elle correspond aux quatre voies de calcul de [Routage local vs cloud](../local-ai/local-vs-cloud-routing.md), suivies d'une étape de vérification indépendante pour les changements produits par LLM :

| Voie | À utiliser pour | Règles et garde-fous |
| :--- | :--- | :--- |
| **1. Scripts déterministes** | Inventaires, balayages de fichiers, comptages, tris, regex, contrôles YAML/JSON, recherche locale | Zéro token LLM. Calculez toujours les comptes et totaux dans du code après l'étiquetage par worker. |
| **2. Inférence GPU locale** | Synthèse vocale locale, **OCR** (reconnaissance optique de caractères), brouillons hors ligne ou sensibles via **Ollama** ou **`llama.cpp`** (moteurs locaux de LLM ouverts) | Garde les données restreintes hors des API cloud et maintient l'avancement des brouillons quand les quotas cloud atteignent le gel à 90 %. |
| **3. Worker de masse économique** | Classification, triage de journaux, remaniements mécaniques, squelettes répétitifs | Fermez `stdin` (`< /dev/null`), retirez les schémas MCP inutiles (`-20 %` de tokens d'entrée), ne passez que noms et chemins, jamais de secrets ni de **PII** (données personnelles identifiables). |
| **4. Modèle principal** | Architecture, débogage causal, finition d'UI, conception pédagogique | Gardez le raisonnement élevé actif ; plafonnez la longueur de session mécaniquement au lieu de réduire la profondeur de raisonnement. |

**Étape de vérification (vérificateur indépendant) :** Clôturez tout travail non trivial issu des voies 3 et 4 avec un contexte vérificateur distinct qui ne lit que les diffs, les artefacts et les codes de sortie réels des commandes, jamais le résumé du constructeur.

### Manifeste unique des modèles et discipline des fenêtres de quota

- **Un seul manifeste pour les identifiants de modèles :** Coder en dur les noms de modèles dans les scripts provoque des casses silencieuses dès que les fournisseurs renomment ou retirent un modèle. Stockez `workers.model`, `verifier.model` et les paliers d'effort dans un unique manifeste YAML partagé et ajoutez un contrôle linter qui échoue si un script code un nom de modèle en dur.
- **Fraîcheur du quota à deux horodatages :** Calculez l'obsolescence à partir du **plus ancien** entre l'horodatage de collecte distante et l'horodatage de mise à jour locale, afin qu'un battement de cœur local ne masque jamais une panne de collecte distante. Les relevés vieux de plus de 30 minutes ou postérieurs à l'heure de réinitialisation affichent `STALE`/`unknown`, jamais `0%`.
- **Seuils stricts 60 % / 70 % / 90 % :** Les déploiements spéculatifs multi-volets s'interrompent tôt à `>= 60 %`, le backlog général bascule en tranche Tendue à `>= 70 %` (voir [Planification de file et tranches de quota](queue-scheduling-and-anti-stall.md#quota-bands)), et à `>= 90 %` de toute fenêtre glissante vous **gelez** tous les nouveaux forks, laissez les workers actifs finir proprement et vous repliez sur les scripts déterministes et l'inférence locale.
- **Garde mécanique de taille de contexte :** Mettez en pause tout coordinateur dépassant **120 tours ou 6 M de tokens d'entrée frais**, écrivez un fichier de passation et redémarrez à neuf.

### Sept modèles réutilisables de workflows multi-agents

Une fois choisie une topologie multi-volets ou multi-sessions, presque toute tâche répétable s'inscrit dans l'un de ces sept modèles :

1. **Découpage guidé par contrat et convergence :** Verrouillez schémas partagés, signatures de fonctions et propriété disjointe des fichiers dans une courte spec (`docs/contract.md`) avant de créer les worktrees parallèles. Une fois les flux terminés, lancez une passe de convergence en cinq étapes (geler les éditions, vérifier chaque branche localement, fusionner dans une arborescence d'intégration, lancer les tests complets inter-modules contre la dérive sémantique, et supprimer les worktrees temporaires).

```mermaid
flowchart LR
    contract["1. Verrouiller le contrat<br/>(docs/contract.md)"] --> wtA["2a. Worktree Flux A<br/>(fichiers disjoints + tests)"]
    contract --> wtB["2b. Worktree Flux B<br/>(fichiers disjoints + tests)"]
    wtA --> merge["3. Fusion d'intégration<br/>(merge-tree / wt détaché)"]
    wtB --> merge
    merge --> verify["4. Tests combinés complets<br/>(attraper la dérive sémantique)"]
    verify --> clean["5. Livrer & élaguer<br/>(supprimer les worktrees temp)"]
```

2. **Binôme contradictoire Constructeur / Casseur :** Affectez un worker à l'implémentation du changement et une seconde session sans historique (idéalement d'une autre famille de modèles) dont le seul rôle est de casser le diff. Le casseur ignore les commentaires rassurants, traque les bogues aux bornes et assertions affaiblies et renvoie des tests qui échouent au constructeur.
3. **Volet latéral / chien de garde :** Gardez un volet léger en lecture seule à côté de votre constructeur actif pour surveiller les journaux, lancer en continu des contrôles de types ou tests unitaires, suivre les fenêtres de quota en direct ou signaler des éditions hors des chemins autorisés (voir le [Prompt #5 ci-dessous](#5-run-a-read-only-sidecar-pane)). Comme le volet latéral n'édite jamais de fichiers, il repère les dérives tôt sans créer de conflits de fusion.
4. **Pipeline relais par étapes :** Faites passer un travail multi-étapes (spec, implémentation, durcissement des tests, notes de version) entre courtes sessions séquentielles via de simples artefacts disque (`STATE.yaml`, diffs et journaux de tests) au lieu d'un fil marathon unique (voir le [Prompt #6 ci-dessous](#6-staged-relay-handoff-via-disk-artifacts)). Chaque étape repart à neuf avec un contexte net et des critères de sortie explicites.
5. **Éclaireur -> Plan -> Déploiement :** Lancez d'abord des éclaireurs économiques en lecture seule pour cartographier des sous-systèmes peu familiers et relever les chemins exacts. Combinez leurs courts rapports en un plan concret à propriété disjointe des fichiers, puis ne déployez les rédacteurs qu'une fois chaque frontière clarifiée.
6. **Enrichir l'environnement :** Clôturez chaque exécution multi-agents en demandant ce qui a ralenti un tout nouveau worker. Transformez les vérifications manuelles répétées, étapes de préparation ou corrections de style en script partagé, règle de linter, fixture de test ou compétence afin que la vague suivante démarre plus vite et plus proprement.
7. **Forge à plans -> Rendu coûteux :** Gardez un chat propre et économique consacré uniquement à affiner un plan en texte brut du produit final (un plan PowerPoint diapo par diapo avec notes d'orateur et indications visuelles, une proposition client, un script vidéo ou une spec d'application). Commencez par un [entretien en 20 questions 0-10](../prompts/prompt-patterns.md#8-20-question-0-10-anchored-project-kickoff) pour verrouiller les compromis, menez des chats annexes séparés pour la recherche, les contrôles juridiques ou l'[Évaluation par dimensions pondérées](weighted-dimension-grading.md) (notation pondérée en 5 étapes), et ne collez le plan finalisé dans un outil d'exécution coûteux (comme **Copilot Cowork**, le mode agent autonome multi-étapes de Microsoft, un générateur de médias ou une grosse session de code) qu'une fois confiant dans le texte. Si le rendu rate sa cible, corrigez le plan économique et relancez à neuf au lieu de brûler des crédits à retoucher la sortie.

## Configuration et commandes

Exécutez proprement un worker de masse non interactif avec `stdin` fermé afin qu'il rende la main en **2 à 3 secondes** au lieu de bloquer :

```bash
# Always close stdin (< /dev/null) when calling non-interactive worker CLIs
<agent-cli> run "Classify these filenames into backup|code|docs: <file-list>" \
  --agent <cheap-worker-profile> --format json < /dev/null
```

Isolez les rédacteurs parallèles avec `git worktree` (un rédacteur par worktree) :

```bash
git worktree add ../wt-builder-a -b wave2/builder-a HEAD
git worktree add ../wt-builder-b -b wave2/builder-b HEAD

# After builders finish and tests pass, inspect diffs independently before merging
git -C ../wt-builder-a diff --stat
git -C ../wt-builder-b diff --stat
```

Exemple de manifeste unique des modèles (`models.yaml`) :

```yaml
tiers:
  bulk: low
  standard: high
  hard: max

workers:
  model: "<cheap-bulk-model-id>"
  effort: low

verifier:
  model: "<frontier-verifier-model-id>"
  effort: max
```

### Étape par étape : volets de terminal + worktrees Git isolés (de 0 à 100)

Suivez cette séquence chaque fois que deux agents de code doivent écrire du code et lancer des tests en même temps dans le même dépôt :

1. **Verrouillez d'abord le contrat sur la branche de base :** Validez `docs/contract.md` (types partagés, formats d'API, codes d'erreur et listes exactes de fichiers détenus par le Flux A vs le Flux B) pour que les deux worktrees partent de la même référence.
2. **Créez deux worktrees frères depuis un commit propre :**

```bash
# Run from your primary repository root
git fetch origin
git worktree add ../wt-stream-a -b feat/stream-a HEAD
git worktree add ../wt-stream-b -b feat/stream-b HEAD
git worktree list
```

3. **Ouvrez des volets de terminal dédiés (un répertoire par volet) :** Dans **`tmux`**, créez un volet coordinateur plus deux volets workers ancrés dans leurs dossiers worktree (dans **Zellij**, VS Code, Cursor ou Ghostty, ouvrez deux volets côte à côte et faites `cd` manuellement dans chaque worktree) :

```bash
# Create a 3-pane tmux layout: top coordinator, bottom-left Stream A, bottom-right Stream B
tmux new-session -d -s multi-agent -c "$PWD"
tmux split-window -v -t multi-agent:0 -c "$PWD/../wt-stream-a"
tmux split-window -h -t multi-agent:0.1 -c "$PWD/../wt-stream-b"
tmux select-pane -t multi-agent:0.0
tmux attach -t multi-agent
```

4. **Donnez à chaque worker des contraintes négatives explicites :** Remettez à chaque volet son propre prompt listant (a) les fichiers exacts qui lui appartiennent, (b) `docs/contract.md` comme référence en lecture seule, (c) les contraintes négatives (*« N'éditez PAS les fichiers hors de votre liste, ne touchez PAS à `docs/contract.md`, ne poussez pas et ne fusionnez pas »*), et (d) la commande de test ciblée à lancer avant de s'arrêter.
5. **Suivez l'avancement depuis le volet coordinateur sans interrompre les constructeurs :** Inspectez à distance le statut et le périmètre des diffs avec `git -C` pour ne jamais voler le focus ni taper dans un volet occupé :

```bash
# Read-only coordinator checks from your main repo pane
git -C ../wt-stream-a status -sb
git -C ../wt-stream-a diff --stat
git -C ../wt-stream-b status -sb
git -C ../wt-stream-b diff --stat
```

### Le runbook de convergence en 5 étapes (fusionner 2+ flux parallèles sans risque)

Ne fusionnez jamais à l'aveugle deux branches d'agents vertes directement dans `main`. Même une fusion Git sans conflit textuel peut casser le comportement à l'exécution (par exemple, le Flux A passe un délai de secondes en millisecondes tandis que le Flux B ajoute un appelant supposant des secondes). Exécutez ces cinq étapes depuis votre volet coordinateur :

```bash
# Step 1: Freeze check (confirm both worktrees have clean committed state, zero stray edits)
test -z "$(git -C ../wt-stream-a status --porcelain)" || { echo "Stream A dirty"; exit 1; }
test -z "$(git -C ../wt-stream-b status --porcelain)" || { echo "Stream B dirty"; exit 1; }

# Step 2: File overlap check (verify disjoint file ownership against base branch 'main')
comm -12 \
  <(git diff --name-only main...feat/stream-a | sort) \
  <(git diff --name-only main...feat/stream-b | sort)
# Expected: empty output. Any listed path requires manual review before merging.

# Step 3: Dry-run merge in Git's object store (zero working-tree changes), then dependency-ordered integration merge
git merge-tree --write-tree feat/stream-a feat/stream-b >/dev/null
git worktree add --detach ../wt-integrate main
git -C ../wt-integrate merge --no-ff feat/stream-a -m "Integrate stream A"
git -C ../wt-integrate merge --no-ff feat/stream-b -m "Integrate stream B"

# Step 4: Combined semantic-drift test (run the FULL cross-module test suite on the merged tree)
# Replace pytest -q with your repo's full cross-module test command
(cd ../wt-integrate && pytest -q)

# Step 5: Land cleanly and remove temporary worktrees (only after Step 4 passes)
INTEGRATED_SHA=$(git -C ../wt-integrate rev-parse HEAD)
OLD_MAIN=$(git rev-parse refs/heads/main)
printf 'update refs/heads/main %s %s\n' "$INTEGRATED_SHA" "$OLD_MAIN" | git update-ref --stdin
git worktree remove ../wt-integrate ../wt-stream-a ../wt-stream-b
git worktree prune
git branch -d feat/stream-a feat/stream-b
```

Pour les fusions en arrière-plan sans surveillance lorsque votre arborescence principale contient des modifications non validées, voir [Fusions Git parallèles et quarantaine](parallel-git-merges-and-quarantine.md) pour le schéma pur `git merge-tree --write-tree` + `git commit-tree` + compare-and-swap.

## Dépanner les catastrophes multi-volets { #troubleshooting-multi-pane }

| Catastrophe | Cause racine | Récupération et prévention |
| :--- | :--- | :--- |
| **Conflits textuels de fusion entre flux** | Les deux volets ont édité le même fichier partagé (souvent un routeur, un export central ou un fichier de config) faute de découpage initial. | Abandonnez la fusion (`git -C ../wt-integrate merge --abort`), clarifiez l'interface dans `docs/contract.md`, confiez la résolution du fichier partagé à un seul intégrateur désigné et appliquez le contrôle de chevauchement `comm -12` de l'étape 2 avant les prochaines fusions. |
| **Dérive sémantique après une fusion textuelle propre** | Les flux A et B ont touché des fichiers disjoints et passé leurs tests unitaires locaux, mais divergent sur les unités, valeurs par défaut ou clés de schéma. | Ne sautez jamais l'étape 4 (tests complets inter-modules sur `../wt-integrate`). Ajoutez un test de contrat vérifiant formes de schémas et unités partagées, puis corrigez l'écart dans un volet avant d'atterrir. |
| **Worktrees périmés, verrouillés ou `"already checked out"`** | Une session précédente a supprimé un dossier de worktree avec `rm -rf` au lieu de `git worktree remove`, ou tenté d'extraire une branche déjà ouverte dans un autre volet. | Lancez `git worktree list` pour inspecter les liaisons, `git worktree prune` pour purger les chemins supprimés, et créez un nom de branche distinct (`-b feat/stream-c`) par worktree. |
| **Consommation hors de contrôle du quota sur plusieurs volets** | Trois ou quatre volets ont tous hérité d'un modèle principal et bouclé simultanément sur des tests en échec. | Vérifiez le quota en direct avant de déployer, gelez les nouveaux forks à `>= 90 %`, épinglez les workers mécaniques sur un modèle économique dans `models.yaml` et stoppez tout volet après deux tentatives de correction ratées. |
| **Modifications dans le mauvais volet ou mauvais répertoire** | Le prompt d'un worker n'indiquait pas son répertoire de travail, ou un humain a tapé dans le volet coordinateur au lieu d'un volet worktree. | Vérifiez `pwd` et `git branch --show-current` en tête de chaque fiche, gardez un volet latéral en lecture seule surveillant `git status` et annulez les éditions égarées avant de fusionner. |

## Chaînes de prompts de bout en bout { #chained-prompt-workflows }

Les modèles de prompts isolés règlent une étape à la fois. Les vraies tâches d'ingénierie couvrent le cadrage, la construction, la vérification et la clôture sur plusieurs sessions. Les sept chaînes de bout en bout ci-dessous combinent des prompts vérifiés tirés de [Modèles de prompts prêts à copier](../prompts/prompt-patterns.md), de [Techniques de guidage sur le terrain](../prompts/field-prompting-techniques.md) et des guides d'exploitation ciblés en workflows complets ancrés sur disque.

### Chaîne 1 : Nouvelle fonctionnalité ou projet depuis zéro

- **Quand l'exécuter :** Au démarrage d'un projet neuf ou d'une fonctionnalité multi-fichiers où des exigences floues, des tests faibles ou la dérive des longs fils feraient perdre des heures.
- **Séquence enchaînée :**
  1. [Modèle #8 (Lancement en 20 questions)](../prompts/prompt-patterns.md#8-20-question-0-10-anchored-project-kickoff) -> enregistre le périmètre convenu, les hors-périmètres et les compromis dans `PROJECT.md`.
  2. [Modèle #11 (Rétrofit des 4 fichiers plats)](../prompts/prompt-patterns.md#11-retrofit-the-four-plain-files) -> écrit `PROJECT.md`, `STATE.yaml`, `AGENTS.md` et `LOG.md` afin que chaque session ultérieure démarre depuis le disque.
  3. [Modèle #4 (Contrat spécification avant code)](../prompts/prompt-patterns.md#4-spec-before-code-contract) -> écrit code et tests -> [Modèle #18 (Contrôle du moteur de test et mutation)](../prompts/prompt-patterns.md#18-test-runner-mutation-check) prouve que la suite de tests échoue vraiment sur un bogue injecté volontairement.
  4. **Porte (session neuve sans historique) :** [Modèle #19 (Revue de code à l'aveugle sur diff brut)](../prompts/prompt-patterns.md#19-blind-raw-diff-code-review) inspecte uniquement le `git diff` brut et les critères d'acceptation sans lire les commentaires du constructeur.
  5. **Clôture propre :** [Modèle #16 (Réinitialisation propre ~tour 100)](../prompts/prompt-patterns.md#16-clean-turn-100-reset-permission-safe-handoff) met à jour `STATE.yaml`, ajoute le hash de commit vérifié et la sortie brute des tests dans `LOG.md`, puis vide l'historique du chat.
- **Règle de passation et de réinitialisation :** Verrouillez le périmètre dans `PROJECT.md` et `STATE.yaml` avant d'écrire du code, ouvrez une session neuve sans historique (idéalement sur un second modèle) pour l'étape 4, et réinitialisez le fil constructeur vers le tour 100 une fois que `LOG.md` consigne le commit vérifié.

### Chaîne 2 : Sprint multi-agents parallèle sans collisions

- **Quand l'exécuter :** Lorsqu'une tâche multi-modules est découpée sur deux volets de codage simultanés ou plus, sans conflits de branches, dépassement de quota ni dérive sémantique de fusion.
- **Séquence enchaînée :**
  1. [Modèle #29 (Sonde déterministe à zéro token)](../prompts/prompt-patterns.md#29-zero-token-deterministic-probe-first) + [Modèle de vague #10 (Porte de quota pré-vol)](#10-pre-flight-quota-deterministic-probe-gate-before-spawning-parallel-workers) -> enregistre l'état brut du dépôt, la sortie des tests de référence et la marge de quota en direct dans un fichier de sonde avant de lancer le moindre rédacteur.
  2. [Modèle #12 (Choisir la topologie d'exécution)](../prompts/prompt-patterns.md#12-choose-the-right-execution-shape) -> [Modèle #13 (Découpage par contrat sur deux worktrees)](../prompts/prompt-patterns.md#13-contract-first-split-into-two-worktrees) -> écrit `docs/contract.md` avec les interfaces partagées et des listes de fichiers strictement disjointes.
  3. Les constructeurs parallèles valident dans des worktrees Git frères -> [Modèle #23 (Fusion en store d'objets)](../prompts/prompt-patterns.md#23-object-store-merge-14-day-quarantine) (voir [Fusions dans le store d'objets](parallel-git-merges-and-quarantine.md#object-store-merge)) + [Modèle #14 (Converger les flux parallèles)](../prompts/prompt-patterns.md#14-converge-parallel-agent-streams-safely) fusionne sans toucher aux arborescences actives et exécute la suite de tests complète inter-modules sur le résultat combiné.
  4. **Porte (session neuve sans historique) :** [Modèle #3 (Vérificateur indépendant sur artefacts seuls)](../prompts/prompt-patterns.md#3-artifact-only-independent-verifier) évalue uniquement le diff combiné, le contrat et la sortie brute des tests avant de mettre à jour la branche cible.
- **Règle de passation et de réinitialisation :** Figez la sortie de sonde et `docs/contract.md` sur disque avant de lancer des rédacteurs, gardez chaque rédacteur dans son propre worktree Git sur des fichiers disjoints et exécutez l'étape 4 dans une session vérificatrice neuve qui n'a jamais vu les chats des constructeurs.

### Chaîne 3 : Bogue bloqué ou reprise après plantage silencieux

- **Quand l'exécuter :** Un bogue, un test instable ou un arrêt silencieux de processus survit à deux tentatives de correction dans le même fil et l'agent commence à rafistoler les symptômes au lieu de prouver les causes.
- **Séquence enchaînée :**
  1. [Manœuvre #6 (Escalade à œil neuf)](../prompts/field-prompting-techniques.md#6-fresh-eyes-escalation) -> stoppe immédiatement les correctifs spéculatifs après l'échec #2.
  2. [Manœuvre #15 (Vidage brut d'observations sans biais)](../prompts/field-prompting-techniques.md#15-unbiased-raw-observations-dump) -> écrit un fichier d'observations propre (`handoff-observations.md`) contenant uniquement commandes exactes, chemins de fichiers et journaux bruts (y compris les arrêts OOM et vidages de plantage de [Journaux d'événements de plantage](parallel-git-merges-and-quarantine.md#system-event-logs)), sans aucune théorie ni supposition.
  3. **Session neuve sans historique :** [Modèle #34 (Diagnostic profond de cause racine avant correctif)](../prompts/prompt-patterns.md#34-deep-root-cause-diagnosis-before-patching) prouve une cause racine réfutable en mode lecture seule, écarte au moins deux causes concurrentes, et applique ensuite seulement le plus petit correctif permanent avec preuves brutes avant/après.
  4. **Clôture propre :** [Modèle #17 (Transformer une erreur en règle permanente)](../prompts/prompt-patterns.md#17-turn-a-mistake-into-a-permanent-rule) ou [Compétences réutilisables](reusable-skills.md#copy-paste-prompt-templates) consigne la règle de prévention dans `AGENTS.md` ou dans un paquet `SKILL.md` testé.
- **Règle de passation et de réinitialisation :** Ne transmettez que `handoff-observations.md` (journaux bruts et étapes de reproduction, sans aucune hypothèse du chat précédent) à une session neuve sans historique à l'étape 3, et ne clôturez qu'après vérification du correctif et de son garde-fou permanent.

### Chaîne 4 : Porte de livraison documentation publique et interface

- **Quand l'exécuter :** Lors de la préparation à la publication de toute page web publique, README, labo interactif navigateur, PDF imprimable, miroir traduit ou compagnon audio parlé.
- **Séquence enchaînée :**
  1. **Session neuve en lecture seule :** [Modèle #20 (Audit lecteur froid en quatre points pour texte public)](../prompts/prompt-patterns.md#20-four-point-cold-reader-public-text-audit) vérifie définitions dès la première occurrence, prérequis en tête de page, commandes exécutables et ton, en écrivant les constats concrets dans une check-list de relecture.
  2. [Modèle #33 (Audit multi-dépôts de parité inter-surfaces)](../prompts/prompt-patterns.md#33-multi-repo-cross-surface-parity-audit) -> produit un unique tableau de parité alignant compteurs, versions, dates et liens entre pages web, README, PDF, flux et fichiers de métadonnées.
  3. [Modèle #30 (Audit visuel 360px/1280px Clair+Sombre)](../prompts/prompt-patterns.md#30-multi-viewport-theme-visual-audit) dans un navigateur isolé (voir [Bureau virtuel sans tête](../safety/headless-agent-desktop.md#copy-paste-prompt-templates)) -> inspecte de vraies captures bureau et mobile en thèmes clair et sombre pour déceler débordement horizontal, coupures et défauts de contraste.
  4. **Porte (balayage d'empreinte) :** Exécutez les contrôles de purge sortante de [Isolation des données et contrôles aux portes](../safety/data-isolation-and-crash-safe-outbox.md#door-checks) pour retirer tout secret accidentel, chemin personnel ou nom d'outil privé des fichiers indexés et de l'historique Git.
  5. **Clôture propre :** [Modèle #31 (Synchronisation source canonique vers traductions et audio)](../prompts/prompt-patterns.md#31-canonical-source-i18n-audio-sync) met à jour les miroirs traduits et scripts audio uniquement après que l'anglais canonique a passé les étapes 1 à 4.
- **Règle de passation et de réinitialisation :** Exécutez les étapes 1 à 4 dans des sessions neuves en lecture seule qui inspectent le rendu et les diffs bruts, enregistrez un unique registre de correctifs classé sur disque, appliquez d'abord les modifications sur l'anglais canonique et propagez les traductions en dernier.

### Chaîne 5 : Débloquer une file d'automatisation figée

- **Quand l'exécuter :** Les ordonnanceurs d'arrière-plan ou files d'agents affichent des sondes vertes alors que les vraies tâches approuvées attendent, échouent silencieusement ou brûlent le quota glissant de modèle.
- **Séquence enchaînée :**
  1. [Modèle #25 (Auditer un montage au vert contre les blocages)](../prompts/prompt-patterns.md#25-audit-a-green-setup-for-stalls-sort-backlog-by-quota-band) + [Métriques anti-blocage](queue-scheduling-and-anti-stall.md#anti-stall-metrics) -> consigne l'âge d'attente de la plus ancienne tâche approuvée et le nombre de réalisations sur 7 jours dans un rapport d'audit initial de la file.
  2. [Modèle #21 (Ajouter six limites strictes et retirer la fausse bureaucratie)](../prompts/prompt-patterns.md#21-add-six-hard-limits-strip-fake-red-tape) -> supprime les modes dry-run non demandés, plafonds journaliers arbitraires et verrous d'approbation inventés tout en inscrivant clairement les six vraies limites dans `AGENTS.md`.
  3. [Routage par tranches de quota](queue-scheduling-and-anti-stall.md#quota-bands) -> répartit le backlog en attente entre les tranches 0 % à < 70 % (Saine), 70 % à < 90 % (Prudente) et >= 90 % (Pause) selon les fenêtres réelles de quota du fournisseur.
  4. **Porte et clôture propre :** [Manœuvre #14 (Clôture en douceur au seuil de pause)](../prompts/field-prompting-techniques.md#14-graceful-hold-line-wrap-up) + [Modèles de reprise de file](queue-scheduling-and-anti-stall.md#copy-paste-prompt-templates) enregistre sur disque les commits unitaires terminés et les éléments restants dès que l'usage atteint 90 %, afin que la fenêtre suivante reprenne proprement sans refaire le travail terminé.
- **Règle de passation et de réinitialisation :** Écrivez les métriques initiales de blocage sur disque avant de retirer les verrous, gardez `AGENTS.md` comme source unique des limites strictes, et sauvegardez un fichier de jalon avant d'arrêter ou d'ouvrir une session neuve de reprise au seuil de pause de 90 %.

### Chaîne 6 : Données sensibles et actions externes sûres en cas de plantage

- **Quand l'exécuter :** Lors de la conception ou de l'exécution de workflows qui manipulent des données privées ou d'employeur, consultent un modèle de raisonnement externe ou déclenchent des webhooks, courriels ou écritures API externes.
- **Séquence enchaînée :**
  1. [Manœuvre #13 (Consultant frontalier sans outil)](../prompts/field-prompting-techniques.md#13-zero-tool-consultant) -> dépouille le contexte du problème en un dossier assaini en texte brut (schémas, contraintes et mesures uniquement ; zéro identifiant ni dossier privé) et exécute une consultation ponctuelle en lecture seule dans un répertoire vide.
  2. [Isolation des domaines](../safety/data-isolation-and-crash-safe-outbox.md#domain-isolation) + [Purge sécurisée SQLite](../local-ai/shared-sqlite-memory-mcp.md#sqlite-vacuum) -> sépare les bases personnelle et professionnelle en `0600` avec refus d'`ATTACH`, lance `VACUUM` sur les lignes supprimées et purge les brouillons sortants avant publication.
  3. [Frontière navigateur employeur](../safety/data-isolation-and-crash-safe-outbox.md#door-checks) -> impose un accès employeur en brouillon seul, sans connexion MFA (authentification multifacteur) automatisée ni envoi externe non approuvé.
  4. **Porte et reprise :** [Modèle #24 (Reprise de boîte d'envoi et triage entrant sans outil)](../prompts/prompt-patterns.md#24-crash-safe-outbox-recovery-zero-tool-inbound-triage) (voir [Boîte d'envoi sûre en cas de plantage](../safety/data-isolation-and-crash-safe-outbox.md#crash-safe-outbox)) isole le texte entrant non fiable dans une session sans outil et réconcilie en lecture seule les envois plantés `NEEDS_CHECK` dans la fenêtre TTL (durée de vie) d'idempotence avant d'autoriser toute nouvelle tentative.
- **Règle de passation et de réinitialisation :** Ne transmettez que le dossier d'architecture assaini dans la consultation isolée sans outil (jamais un dépôt actif ni une base privée), vérifiez chaque recommandation face au code local et journalisez chaque transition d'état de boîte d'envoi (`PENDING`, `NEEDS_CHECK`, `SENT`) dans SQLite avant de réessayer après un plantage.

### Chaîne 7 : Boucle mensuelle d'hygiène auto-capitalisante

- **Quand l'exécuter :** Une fois par mois (ou après un gros sprint de sortie) pour transformer les prompts répétés en compétences testées, élaguer la doc enflée, mettre en quarantaine sûrement les scripts périmés et vérifier que les sauvegardes chiffrées se restaurent vraiment.
- **Séquence enchaînée :**
  1. [Modèle #32 (Extraire l'historique de sessions en prompts et compétences)](../prompts/prompt-patterns.md#32-mine-session-history-prompts-skills) + [Compétences réutilisables](reusable-skills.md#copy-paste-prompt-templates) -> extrait les instructions récurrentes en ligne de commande dans une liste de maintenance et empaquette les meilleures en compétences `SKILL.md` testées ou hooks déterministes.
  2. [Manœuvre #16 (Élagage éditorial 7/10 : sauver ou couper)](../prompts/field-prompting-techniques.md#16-salvage-or-cut-editorial-prune) -> note honnêtement guides publics, pages d'accueil et scripts utilitaires, en sauvant les sections à forte valeur et en supprimant le remplissage médiocre au lieu de polir sans fin des artefacts faibles.
  3. [Modèle #23 (Nettoyage par quarantaine de 14 jours)](../prompts/prompt-patterns.md#23-object-store-merge-14-day-quarantine) + [Quarantaine sûre](parallel-git-merges-and-quarantine.md#quarantine-cleanup) -> élague les worktrees fusionnés et déplace les scripts intacts depuis 30 jours dans une quarantaine de 14 jours derrière des fils-pièges auto-restaurateurs.
  4. **Porte et clôture propre :** [Exercice de restauration de sauvegarde en conteneur propre](../linux/backups-and-disk-survival.md#restore-drill) restaure un vrai fichier canari dans un conteneur neuf sans cache, vérifie la tendance médiane glissante du disque sur 14 jours et ajoute les résultats vérifiés dans `LOG.md`.
- **Règle de passation et de réinitialisation :** Exécutez les étapes 1 et 2 comme audits en lecture seule produisant un registre mensuel de maintenance classé sur disque, appliquez le nettoyage de l'étape 3 de manière réversible via des fils-pièges de quarantaine de 14 jours et ne bouclez la session neuve qu'après correspondance du hash de restauration en conteneur propre.

## Modèles de prompts prêts à copier

Remplacez le texte entre `[crochets]` par vos propres chemins, branches et commandes avant de coller dans n'importe quel agent de code. Les modèles centraux correspondent à [Governing AI Agents, chapitre 3](https://lennertvhoy.github.io/governing-ai-agents/#ch3) `[EN]`, tandis que cette page conserve les variantes étendues de worktrees et de reprise ; le modèle 10 ajoute une sonde déterministe pré-vol et une porte de quota avant de déployer des workers parallèles.

### 1. Choisir la bonne topologie d'exécution

```text
Do not edit files yet. Inspect [repo scope] for this task: [task description]. Recommend the smallest safe execution shape from four options: (1) Same pane (short sequential work), (2) Ephemeral subagent (read-only lookup or narrow check), (3) Parallel panes with separate git worktrees (independent concurrent streams with disjoint files), or (4) Fresh zero-history session (clean reset or blind review). Explain your choice in five lines, name the exact file boundaries or shared interfaces if splitting, and state the verification command before starting.
```

### 2. Découpage guidé par contrat sur deux worktrees

```text
We are splitting [feature goal] into two parallel streams: Stream A ([stream A scope]) and Stream B ([stream B scope]). Before spawning any write workers, write a short contract file (docs/contract.md) locking down shared data formats, function signatures, error codes, and strictly non-overlapping file lists for each stream. Then give me the exact git worktree add commands for two sibling folders, a self-contained worker brief for each stream referencing docs/contract.md, and the combined verification command ([integration test command]) we will run once both streams finish.
```

### 3. Converger des flux d'agents parallèles proprement

```text
Run a five-step convergence pass to merge [branch A] and [branch B] onto [base branch] without corrupting any active worktree: (1) confirm both branches have clean git status and no uncommitted leftovers, (2) verify each branch passes its own targeted tests, (3) merge both into a temporary integration worktree branched from [base branch] and report any text or interface conflicts, (4) run the full cross-module test command ([full test command]) on the combined tree to catch semantic mismatches (such as mismatched units, defaults, or schema fields), and (5) only after full tests pass, fast-forward or update [base branch], remove the temporary integration worktree, and print the final git log and raw test output.
```

### 4. Binôme contradictoire Constructeur / Casseur

```text
You are the Breaker in a Builder/Breaker pair with zero prior chat history. Inspect ONLY [changed files] and the raw git diff against these acceptance criteria: [spec or acceptance criteria]. Ignore reassuring inline comments or commit messages. Your job is to break the implementation: look for boundary bugs, missing error handling, race conditions, weakened assertions, and assumptions that contradict the spec. For every defect you find, write a minimal failing test or exact reproduction command using [test command] and return a numbered list with file paths and line numbers. Do not edit production code.
```

### 5. Lancer un volet latéral en lecture seule { #5-run-a-read-only-sidecar-pane }

```text
Act as a read-only sidecar watchdog in this pane. Never edit source files, commit, or reset git state. Periodically check git status, git diff --stat, [log or build path], and run [watch command, e.g., pytest -q or tsc --noEmit]. Alert me concisely whenever you detect: (1) edits outside [allowed file paths], (2) newly failing tests, type errors, or runtime warnings, (3) unrequested DRY_RUN flags, bare || true fallbacks, or hardcoded local paths, or (4) files growing unexpectedly large. Keep every update under 8 lines with exact file paths.
```

### 6. Passation en relais par étapes via artefacts disque { #6-staged-relay-handoff-via-disk-artifacts }

```text
Stage [completed stage] is finished. Package a clean relay handoff on disk for the next fresh session running [next stage]. Verify git status and save or update [artifact paths] (such as STATE.yaml and a <=6 KB handoff.md) containing only: (1) verified facts and exact commit SHAs, (2) concrete acceptance criteria and exact file scope for [next stage], (3) commands already run with pass/fail results, (4) explicit authorization boundaries (what external actions are or are not permitted), and (5) disproved dead ends to drop. Print the compact kickoff prompt I should paste into the fresh [next stage] session.
```

### 7. Construire d'abord un plan textuel

```text
Do not generate the final artifact yet. This chat is our cheap Blueprint Forge for [deliverable type, e.g., PowerPoint deck, client proposal, or web app] aimed at [audience and goal] under these constraints: [constraints]. Maintain one complete, plain-text representation of the finished product (for slides: slide titles, key points, visual layout cues, and speaker notes; for docs or apps: exact structure, interfaces, and acceptance checks). Before drafting, ask up to 10 concrete 0-10 anchored questions if any trade-off is unclear. Whenever I paste findings from a separate research, legal, or review chat, fold only the verified changes cleanly into the blueprint. Only when I say 'lock blueprint', print the complete, self-contained prompt I can paste into a fresh expensive execution session to compile the final product in one shot.
```

### 8. Corriger le plan, pas la sortie coûteuse

```text
The rendered output from our fresh execution run missed the mark in these specific ways: [what looked wrong in the rendered output]. Do NOT tell me how to hand-patch the output. Instead: (1) diagnose which lines in our textual blueprint were vague, missing, or contradictory enough to let a probabilistic builder guess wrong, (2) update the textual blueprint so those requirements are explicit and testable, and (3) output the clean, updated one-shot build prompt so I can compile again in a brand-new execution session.
```

### 9. Lancer un audit qualité à dimensions pondérées

```text
Audit [project surface or blueprint] using a five-step weighted-dimension pass. (1) Map every file, page, or artifact in scope. (2) Define [number of dimensions, e.g., 20 or 50] concrete, measurable quality dimensions grouped by theme, each scorable from 0.0 to 10.0 by a probe or cold-reader check. (3) Read ONLY safe project context from [safe local docs to read] (exclude secrets, credentials, and private/employer folders) to assign independent 0.00-1.00 importance weights per dimension without forcing them to sum to 1.00. (4) Grade each dimension from real checks and probes, not impressions. (5) Compute weighted deficit = weight * (1 - grade/10) with a realistic 9.5/10 ceiling, and sort every dimension into four quadrants: Q1 Optimize Now (weight >= 0.70, grade < 8.0), Q2 Protect (weight >= 0.70, grade >= 8.0), Q3 Freeze Polishing (weight < 0.70, grade >= 8.0), and Q4 Defer. Print the top 10 deficits to fix first and the explicit Q3 Freeze list to stop touching.
```

### 10. Porte pré-vol de quota et sonde déterministe avant de lancer des workers parallèles { #10-pre-flight-quota-deterministic-probe-gate-before-spawning-parallel-workers }

```text
Do NOT spawn parallel workers yet. First run a zero-token deterministic pre-flight probe script (Bash or Python stdlib) against [repo root] and save the raw output to [probe output path]:
1. Measure live rolling quota headroom on [target model lane] and enforce hard thresholds: pause speculative multi-pane fan-outs at >= 60%, hold all new model spawns at >= 90%, and fail closed if the quota reading is stale (> 30 minutes old).
2. Print `git status --porcelain`, `git worktree list`, active branch names, and run `[baseline check command]` so parallel writers never branch off a broken commit or collide with dirty worktrees.
3. Stop immediately and report exact probe numbers if any precondition fails; only propose the disjoint worktree fan-out plan once every pre-flight check is green.
```

## Modes d'échec et limites honnêtes

- **Les verrous de sécurité non demandés figent le débit :** Les agents laissés libres d'inventer leurs propres règles ajoutent souvent des plafonds journaliers arbitraires ou des files bloquées sur `"your go first"` ([Mode de défaillance #3](../prompts/agent-failure-modes.md#safety-theater)). Régulez plutôt sur la télémétrie réelle de quota.
- **Les workers comptent encore mal et survendent :** Utilisez les modèles de masse pour l'étiquetage sémantique ou de petites éditions bornées, jamais pour des totaux arithmétiques, et lisez toujours la sortie brute des tests.
- **Drapeaux CLI périmés entre mises à jour :** Les scripts wrappers qui codent en dur d'anciens drapeaux d'interface terminal (**TUI**) échouent aussitôt après une mise à jour en amont ; exécutez un test de fumée en un coup avant de déployer une vague.
- **Coût des fiches trop larges :** Envoyer un large mandat d'exploration du dépôt à cinq sous-agents fait relire chaque fichier cinq fois. Gardez des fiches étroites : chemins exacts, objectif exact, contraintes négatives explicites et un chemin unique de rapport en sortie.

## Pour aller plus loin

- [Governing AI Agents, chapitre 3](https://lennertvhoy.github.io/governing-ai-agents/#ch3) `[EN]` : guidage quotidien, quatre topologies d'exécution et cinq modèles multi-agents durables.
- [Évaluation par dimensions pondérées](weighted-dimension-grading.md) : notation d'alignement qualité en cinq étapes couplée aux audits Forge à plans.
- [Fusions Git parallèles et quarantaine](parallel-git-merges-and-quarantine.md) : fusions dans le store d'objets (`merge-tree --write-tree`) et quarantaines de nettoyage de 14 jours.
- [Planification de file et métriques anti-blocage](queue-scheduling-and-anti-stall.md) : régulation des files d'arrière-plan par tranches de quota et détection des blocages silencieux.
- [Compétences réutilisables](reusable-skills.md) : empaquetage d'étapes de vagues répétables.
- [ProjectState v6](projectstate.md) : workflow de gouvernance projet en fichiers plats imposant la primauté du résultat à travers les vagues.
- [Modèles de prompts prêts à copier](../prompts/prompt-patterns.md) et [Sept modes de défaillance réels des agents IA](../prompts/agent-failure-modes.md)
- [Routage local vs cloud](../local-ai/local-vs-cloud-routing.md) : tableau à 6 lignes de délégation et routage par voie de calcul.

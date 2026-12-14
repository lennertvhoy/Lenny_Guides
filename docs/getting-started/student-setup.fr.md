---
title: Configuration étudiant
description: Mettre en place un espace de travail propre et utilisable depuis un téléphone avec SSH, Tailscale, tmux, Termux, ProjectState et StudyState.
lang: fr
translation_key: student-setup
---

# Configuration étudiant

Construisez un espace de travail sûr et accessible depuis votre téléphone pour apprendre et développer avec des agents de codage IA.

## Ce que vous allez mettre en place

- Une machine hôte Linux, macOS ou WSL (Windows Subsystem for Linux) avec SSH et Git.
- Un réseau privé Tailscale (un VPN maillé WireGuard chiffré) afin que votre téléphone atteigne votre machine sans ouverture de port sur votre routeur.
- `tmux` standard pour des sessions de terminal persistantes qui survivent aux coupures SSH et à la mise en veille du portable.
- Termux sur Android comme client SSH mobile léger.
- Les workflows en fichiers simples `ProjectState` et `StudyState` dans vos dépôts Git.

## Avant de commencer

Vous aurez besoin de :

- Un ordinateur sous Linux, macOS ou WSL (Windows Subsystem for Linux).
- Un téléphone Android (facultatif si vous travaillez uniquement sur ordinateur portable).
- Un compte GitHub ou GitLab.
- Un compte Tailscale gratuit (connexion via GitHub, Google, Microsoft ou e-mail).
- Un compte de fournisseur de modèles IA ou d'API pour votre agent de codage (par exemple un compte OpenCode, Anthropic ou OpenAI).
- Environ 45 minutes pour la configuration initiale.

!!! warning "N'exposez pas SSH sur Internet"
    Utilisez Tailscale ou votre réseau local. N'ouvrez jamais le port 22 sur votre routeur pour cette configuration.

## 1. Installer Git, SSH et `tmux` sur l'hôte

### Debian / Ubuntu / WSL

```bash
sudo apt update
sudo apt install -y git openssh-server curl tmux
sudo systemctl enable --now ssh || true
```

!!! tip "WSL sans systemd"
    Si `systemctl` n'est pas disponible dans votre distribution WSL, démarrez SSH avec `sudo service ssh start`.

### Fedora

```bash
sudo dnf install -y git openssh-server curl tmux
sudo systemctl enable --now sshd
```

### Arch Linux

```bash
sudo pacman -S --needed git openssh curl tmux
sudo systemctl enable --now sshd
```

### macOS

Nécessite [Homebrew](https://brew.sh/) `[EN]` pour `brew install tmux` :

```bash
xcode-select --install
brew install tmux
```

Activez ensuite **Session à distance** (*Remote Login*) dans les Réglages Système si vous souhaitez l'accès SSH.

## 2. Installer Tailscale

### Linux

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```

### macOS

Installez l'application officielle Tailscale depuis [tailscale.com/download](https://tailscale.com/download) `[EN]` ou via Homebrew :

```bash
brew install --cask tailscale
```

Ouvrez l'application Tailscale depuis Applications et connectez-vous.

### WSL (Windows Subsystem for Linux)

Dans la plupart des cas, installez l'**application Tailscale pour Windows** sur votre hôte Windows afin que la machine rejoigne directement le tailnet. Si vous préférez exécuter Tailscale dans WSL2 même (nécessite `systemd` activé dans `/etc/wsl.conf`), utilisez la commande d'installation Linux ci-dessus :

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```

### Vérifier la connexion

Vérifiez l'état et notez votre adresse IP Tailscale `100.x.y.z` :

```bash
tailscale status
tailscale ip -4
```

Option Tailscale SSH sous Linux (uniquement si votre politique Tailscale l'autorise) :

```bash
sudo tailscale up --ssh
```

## 3. Démarrer un espace de travail `tmux` persistant

`tmux` maintient vos agents de codage, compilations et shells actifs même quand votre terminal se ferme ou que votre téléphone bascule du Wi-Fi vers la 4G.

Créez votre dossier de projet, initialisez Git et lancez une session nommée à l'intérieur :

```bash
mkdir -p ~/Projects/my-project && cd ~/Projects/my-project && git init
tmux new -s work
```

Raccourcis clés de `tmux` :

- Détacher sans rien arrêter : appuyez sur `Ctrl+B`, puis `d`.
- Diviser les volets côte à côte : `Ctrl+B`, puis `%`.
- Changer de volet : `Ctrl+B`, puis les touches fléchées.
- Se rattacher plus tard depuis n'importe quel terminal ou téléphone : `tmux attach -t work`.
- Lister les sessions actives : `tmux ls`.

## 4. Installer un agent de codage

Ce guide utilise **OpenCode** (un agent de codage IA en terminal ; Claude Code et OpenAI Codex CLI fonctionnent de manière similaire dans `tmux`) :

```bash
curl -fsSL https://opencode.ai/install | bash
```

Lancez-le dans l'un de vos volets `tmux` :

```bash
cd ~/Projects/my-project
opencode
```

Au premier lancement, suivez l'assistant à l'écran pour vous connecter à votre fournisseur IA (ou saisir votre clé API) et choisir votre modèle par défaut.

## 5. Configurer Termux sur Android

Installez :

- Tailscale depuis Google Play ou la page de téléchargement de Tailscale.
- Termux depuis **F-Droid** (la version du Play Store est obsolète).

Ouvrez Termux et installez SSH, Git et Nano :

```bash
pkg update && pkg upgrade -y
pkg install -y openssh git nano
```

Testez SSH vers votre hôte avec votre véritable nom d'utilisateur Linux/macOS et l'IP Tailscale de votre hôte (`100.x.y.z`). Tout au long de ce guide, `studybox` sert de nom fictif d'exemple pour le nom d'hôte Tailscale de votre ordinateur (résolu automatiquement lorsque **MagicDNS**, le DNS interne de noms d'appareils de Tailscale, est activé) :

```bash
ssh your-username@studybox     # replace studybox with your host's MagicDNS name
# or
ssh your-username@100.x.y.z    # replace with your Tailscale IP from step 2
```

## 6. Ajouter une configuration SSH adaptée au mobile

Créez `~/.ssh/config` dans Termux avec des paquets de maintien de vie (*keepalives*) pour éviter que les changements de réseau mobile ne figent votre session :

```bash
mkdir -p ~/.ssh
nano ~/.ssh/config
```

```sshconfig
Host studybox
  HostName 100.x.y.z           # replace with your Tailscale IP (or MagicDNS name)
  User your-linux-user         # replace with your username on the host
  ServerAliveInterval 30
  ServerAliveCountMax 3
```

Verrouillez les permissions et connectez-vous :

```bash
chmod 700 ~/.ssh && chmod 600 ~/.ssh/config
ssh studybox
```

## 7. Se rattacher à votre session `tmux` depuis le téléphone

```bash
ssh studybox
tmux attach -t work
```

Vous voyez exactement la session terminal qui tourne sur votre ordinateur portable. Appuyez sur `Ctrl+B` puis `d` lorsque vous avez fini de vérifier.

!!! tip "Réservez le téléphone aux vérifications rapides"
    Pratique pour voir si un agent a terminé, lire `git status` ou débloquer un prompt borné. Les gros diffs, les fusions et les décisions de sécurité se font sur ordinateur portable.

## 8. Ajouter `ProjectState` ou `StudyState` à votre dépôt

Au lieu d'éparpiller des notes dans des historiques de chat, gardez l'état du projet ou des révisions dans un ensemble minimal de fichiers versionnés à la racine du dépôt. Dans `ProjectState`, le travail est découpé une **tranche** (*slice*, un petit livrable autonome) à la fois ; dans `StudyState`, les révisions de sujets sont planifiées avec **FSRS-5** (Free Spaced Repetition Scheduler, un algorithme open source qui cale les dates de révision juste avant l'oubli).

**Pour les projets logiciels ([ProjectState](../workflows/projectstate.md)) :**

```text
my-project/
  PROJECT.md          # Goal, scope, and non-goals
  STATE.yaml          # Current slice (bounded task), status, blockers, next step
  AGENTS.md           # Repo rules and verification commands
  evidence/           # Receipts and command outputs proving work passed
```

**Pour les cours et la préparation d'examens ([StudyState](../workflows/studystate.md)) :**

```text
my-course/
  PROJECT.md                # Course scope, goals, and exam date
  state/STUDYSTATE_MODE.yaml # Separates template from your personal learner repo
  state/SKILL_MAP.yaml      # Topics, skills, and readiness status
  reviews/REVIEW_STATE.yaml # FSRS-5 spaced-repetition review dates and intervals
  AGENTS.md                 # Tutor rules (no giving away answers before recall)
  evidence/                 # Dated recall checks and lab evidence
```

Règle pratique : chaque nouvelle session d'agent lit d'abord `PROJECT.md`, `STATE.yaml` (ou `state/SKILL_MAP.yaml` et `reviews/REVIEW_STATE.yaml` dans `StudyState`), et `AGENTS.md`, puis met à jour l'état et `evidence/` avant d'affirmer que le travail est terminé.

## 9. Premier exercice complet de TP (pour un cours ou en auto-contrôle)

Que vous rendiez ce travail pour un cours ou vérifiiez votre configuration en autonomie, prouvez que vous savez démarrer, vérifier et clôturer proprement une tâche assistée par agent :

1. Capture d'écran ou journal d'une session `tmux` exécutant votre agent et un shell côte à côte.
2. Sortie de `git status --short` et `git diff --stat` montrant que seuls les fichiers du périmètre ont changé.
3. `STATE.yaml` mis à jour reflétant la tranche terminée et l'étape suivante.
4. Un artefact concret dans `evidence/` (commande exacte exécutée + sortie réelle).
5. Réponse écrite courte : quelle est la source de vérité unique dans votre dépôt ?
6. Réponse écrite courte : pourquoi « l'agent a dit que ça passe » n'est-il pas une preuve acceptable ?

## À lire ensuite

- [Tailscale](../guides/tailscale.md) et [Termux](../guides/termux.md) pour approfondir le réseau, `tailscale serve` sur loopback et les clés SSH.
- [ProjectState](../workflows/projectstate.md) et [StudyState](../workflows/studystate.md) pour les schémas complets de fichiers et les contrôles de validation.
- [Mullvad VPN et Tailscale](../linux/mullvad-and-tailscale.md) si vous utilisez un VPN commercial en parallèle de Tailscale.
- [Travaux pratiques et listes de vérification](../teaching/hands-on-labs-and-checklists.md) et [Boîte à outils IA pour la classe](../teaching/classroom-ai-toolkit.md) pour des exercices pédagogiques.
- [Limites de sécurité](../safety/boundaries.md) avant de laisser un agent toucher du vrai code.

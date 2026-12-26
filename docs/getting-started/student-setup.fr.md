---
title: Préparer son ordinateur pour le cours
description: Installez un assistant de programmation et reprenez votre session sur votre ordinateur ou votre téléphone Android.
lang: fr
translation_key: student-setup
---

# Préparer son ordinateur pour le cours { #configuration-etudiant }

Lancez votre assistant de programmation IA dans `tmux`. Vous pourrez fermer le terminal et reprendre la même session plus tard. Avec un téléphone Android, vous pouvez aussi vérifier à distance si la tâche est terminée. Prévoyez **45 minutes** pour l’installation.

## Ce que vous allez mettre en place

- Sous Linux, macOS ou Windows avec Ubuntu dans le sous-système Windows pour Linux (WSL 2), Git suit vos modifications et SSH (Secure Shell) vous permet de vous connecter à distance.
- Tailscale relie vos appareils sur un réseau privé et chiffre le trafic avec WireGuard. Vous pouvez laisser les ports du routeur fermés.
- `tmux` garde la session de terminal sur l’ordinateur. Vous pouvez la reprendre après une coupure de connexion ou à la sortie de veille.
- Termux vous donne un terminal sur Android pour vous connecter par SSH.
- Dans de simples fichiers texte suivis par Git, vous pouvez suivre l’avancement du projet avec `ProjectState` ou planifier vos révisions avec `StudyState`.

## Avant de commencer

Vous aurez besoin de :

- Un ordinateur sous Linux, macOS ou WSL (Windows Subsystem for Linux).
- Un téléphone Android (facultatif si vous travaillez uniquement sur ordinateur portable).
- Un compte GitHub ou GitLab.
- Un compte Tailscale gratuit (connexion via GitHub, Google, Microsoft ou e-mail).
- Un compte de fournisseur de modèles IA ou d'API pour votre agent de codage (par exemple un compte OpenCode, Anthropic ou OpenAI).

!!! warning "N'exposez pas SSH sur Internet"
    Utilisez Tailscale ou votre réseau local. N'ouvrez jamais le port 22 sur votre routeur pour cette configuration.

## 1. Installer Git, SSH et `tmux` sur l'hôte

### Windows avec Ubuntu dans WSL 2

Utilisez la même installation Ubuntu pour SSH (Secure Shell, un terminal à distance), Tailscale et `tmux`. Dans PowerShell, vérifiez que `wsl -l -v` indique la version 2 pour Ubuntu. Dans Ubuntu, lancez `ps -p 1 -o comm=`. Si la réponse est `systemd`, poursuivez.

Sinon, suivez [les instructions de Microsoft pour systemd](https://learn.microsoft.com/en-us/windows/wsl/systemd) `[EN]`. Dans Ubuntu, ouvrez `sudo nano /etc/wsl.conf` et ajoutez `systemd=true` sous `[boot]`. Enregistrez votre travail dans toutes les sessions WSL avant de lancer `wsl --shutdown` dans PowerShell. Rouvrez Ubuntu et refaites le contrôle. Laissez Ubuntu ouvert et gardez l’ordinateur éveillé pendant le test sur téléphone.

### Debian / Ubuntu / WSL 2

```bash
sudo apt update
sudo apt install -y git openssh-server curl tmux
sudo systemctl enable --now ssh
systemctl is-active ssh
```

Continuez uniquement si la dernière commande affiche `active`. Sur Fedora et Arch, le service s’appelle `sshd`.

### Fedora

```bash
sudo dnf install -y git openssh-server curl tmux
sudo systemctl enable --now sshd
systemctl is-active sshd
```

### Arch Linux

```bash
sudo pacman -S --needed git openssh curl tmux
sudo systemctl enable --now sshd
systemctl is-active sshd
```

### macOS

Lancez `xcode-select --install` et terminez l’installation. Installez [Homebrew](https://brew.sh/) `[EN]`, puis lancez `brew install tmux`. Pour accéder au Mac depuis le téléphone, activez **Session à distance** dans les Réglages Système et autorisez votre compte.

## 2. Installer Tailscale

### Linux / WSL 2

Sous Windows, exécutez ces commandes **dans Ubuntu**. Laissez le client Windows déconnecté. Deux clients actifs peuvent perturber la connexion. Voir [Tailscale dans WSL 2](https://tailscale.com/docs/install/windows/wsl2) `[EN]`.

Le téléphone se connecte au serveur SSH d’Ubuntu. L’adresse de Windows ne redirige pas automatiquement la connexion vers Ubuntu. Suivez la [configuration réseau du cours](../guides/tailscale.md#course-wsl) et laissez cette session Ubuntu ouverte.

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo systemctl enable --now tailscaled
sudo tailscale up
tailscale status
tailscale ip -4
whoami
```

Connectez-vous à l’invite. Notez les deux derniers résultats pour les étapes 5 et 6. Sous WSL 2, utilisez l’adresse et le nom d’utilisateur d’Ubuntu.

### macOS

Installez [Tailscale](https://tailscale.com/download) `[EN]`, ouvrez l’application et connectez-vous. Notez l’adresse Tailscale du Mac (`100.x.y.z`) dans l’application et lancez `whoami` dans Terminal pour connaître le nom d’utilisateur.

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

Connectez Tailscale sur Android avec **le même compte qu’à l’étape 2**. Vérifiez que l’hôte est en ligne. Installez [Termux](https://f-droid.org/packages/com.termux/) `[EN]` et exécutez ces commandes dans Termux.

```bash
pkg update && pkg upgrade -y
pkg install -y openssh git nano
```

Suivez le [guide de la clé du téléphone](../guides/termux.md) jusqu’au contrôle de la clé publique. Remplacez `alex` et `100.x.y.z` par les résultats de l’étape 2. Vérifiez l’empreinte du serveur avant de confirmer.

```bash
ssh -i ~/.ssh/study_phone -o IdentitiesOnly=yes alex@100.x.y.z
```

Après la connexion, vérifiez le nom avec `whoami`. **Tapez `exit` pour revenir dans Termux** avant de modifier les réglages du téléphone.

## 6. Ajouter une configuration SSH adaptée au mobile

Dans Termux, ouvrez la configuration SSH. Ajoutez le bloc ci-dessous en remplaçant les deux mêmes valeurs qu’à l’étape 5. Enregistrez puis quittez Nano.

```bash
mkdir -p ~/.ssh
nano ~/.ssh/config
```

```sshconfig
Host studybox
  HostName 100.x.y.z
  User alex
  IdentityFile ~/.ssh/study_phone
  IdentitiesOnly yes
  ServerAliveInterval 30
  ServerAliveCountMax 3
```

```bash
chmod 700 ~/.ssh && chmod 600 ~/.ssh/config
```

## 7. Se rattacher à votre session `tmux` depuis le téléphone

Dans Termux, connectez-vous avec votre nouveau raccourci.

```bash
ssh studybox
```

Une fois connecté, lancez cette commande sur l’hôte.

Vérifiez `whoami`, `hostname` et `tmux ls`. Vous devez retrouver votre compte, la machine de l’étape 2 et la session `work`. Si elle manque, vérifiez l’hôte et le compte avant de créer une autre session.

```bash
tmux attach -t work
```

Appuyez sur `Ctrl+B`, puis sur `d` pour détacher la session. Tapez `exit` pour vous déconnecter.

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

Vous cherchez un exercice ? [Corrigez un programme d’importation en 30 minutes](../workflows/templates-and-checklists.md#premier-projet-assiste-par-ia-en-30-minutes-exercice-en-5-etapes) dans un dossier vide avec Bash et Python 3.11 ou une version ultérieure. Lancez `python3 check.py` avant et après la correction. Réintroduisez le défaut pour vérifier que le test échoue, puis corrigez-le à nouveau. Conservez la sortie et indiquez comment relancer le test. Revenez ensuite à la liste ci-dessous.

Que vous rendiez ce travail pour un cours ou vérifiiez votre configuration en autonomie, prouvez que vous savez démarrer, vérifier et clôturer proprement une tâche assistée par agent :

1. Capture d'écran ou journal d'une session `tmux` exécutant votre agent et un shell côte à côte.
2. Sortie de `git status --short` et `git diff --stat` montrant que seuls les fichiers du périmètre ont changé.
3. Pour ProjectState, montrez la tâche terminée et l’étape suivante dans `STATE.yaml`. Pour StudyState, montrez la compétence mise à jour dans `state/SKILL_MAP.yaml` et la prochaine révision dans `reviews/REVIEW_STATE.yaml`.
4. Un artefact concret dans `evidence/` (commande exacte exécutée + sortie réelle).
5. Réponse écrite courte : quelle est la source de vérité unique dans votre dépôt ?
6. Réponse écrite courte : pourquoi « l'agent a dit que ça passe » n'est-il pas une preuve acceptable ?

## À lire ensuite

- [Tailscale](../guides/tailscale.md) et [Termux](../guides/termux.md) pour approfondir le réseau, `tailscale serve` sur loopback et les clés SSH.
- [ProjectState](../workflows/projectstate.md) et [StudyState](../workflows/studystate.md) pour les schémas complets de fichiers et les contrôles de validation.
- [Mullvad VPN et Tailscale](../linux/mullvad-and-tailscale.md) si vous utilisez un VPN commercial en parallèle de Tailscale.
- [Travaux pratiques et listes de vérification](../teaching/hands-on-labs-and-checklists.md) et [Boîte à outils IA pour la classe](../teaching/classroom-ai-toolkit.md) pour des exercices pédagogiques.
- [Limites de sécurité](../safety/boundaries.md) avant de laisser un agent toucher du vrai code.

---
title: Accéder à son ordinateur depuis Android avec Tailscale
description: Reliez votre téléphone et votre ordinateur sur un réseau privé, vérifiez la connexion à distance et ouvrez une page web locale avec tailscale serve.
lang: fr
translation_key: guide-tailscale
---

# Accéder à son ordinateur depuis Android avec Tailscale { #tailscale }

Vous pouvez consulter un projet sur votre ordinateur depuis votre téléphone Android, même sur le réseau mobile. Connectez les deux appareils à Tailscale avec le même compte. Tailscale chiffre leurs échanges sans qu’il soit nécessaire d’ouvrir un port sur le routeur.

## Comment vérifier la connexion ? { #resume-en-une-phrase }

Ouvrez un terminal à distance avec SSH (Secure Shell). Vérifiez le nom du compte et celui de l’ordinateur pour savoir où vos commandes s’exécutent. Dans les exemples, `studybox` désigne l’ordinateur et `student-phone` le téléphone.

## Comment le téléphone trouve l’ordinateur { #ce-que-cela-fait }

Tailscale fonctionne en arrière-plan sur chaque appareil. Les appareils forment un réseau privé virtuel (VPN) appelé *tailnet*. Ce réseau maillé leur permet de communiquer entre eux. WireGuard chiffre les échanges de bout en bout. Chaque appareil reçoit une adresse stable de la forme `100.x.y.z`. Si vous activez **MagicDNS**, vous pouvez aussi utiliser un nom court. Aucune adresse Internet publique ou fixe n’est nécessaire.

## Quand l'utiliser

- **SSH à distance :** Se connecter depuis votre téléphone, un autre ordinateur portable ou une VM vers `studybox`.
- **Synchronisation de fichiers ou push Git :** Travailler sur des dépôts stockés sur `studybox` depuis un autre appareil.
- **Accéder à des interfaces web locales :** Joindre en sécurité un serveur de développement, un carnet ou une interface d'agent locale sur `studybox` via `tailscale serve`.
- **Se rattacher à des sessions `tmux` :** Laisser tourner des compilations ou des agents de codage sur `studybox` et suivre l'avancement depuis `student-phone`.
- **Éviter la redirection de ports sur le routeur :** Garder le port 22 fermé sur Internet.

Vous pouvez vous passer de Tailscale lorsque les deux appareils partagent un même réseau local de confiance et que vous connaissez déjà l'IP locale. Même dans ce cas, Tailscale maintient les connexions actives lorsque vous changez de réseau.

## Ce qu'il vous faut

- Un hôte sous Linux, macOS ou WSL (Windows Subsystem for Linux) (`studybox`).
- Un téléphone Android (`student-phone`).
- Des droits d'administration sur `studybox` (`sudo`).
- Un compte Tailscale (Google, Microsoft, GitHub ou e-mail).
- Un serveur SSH sur `studybox` (voir [Configuration étudiant](../getting-started/student-setup.md)).
- Un client SSH sur `student-phone` (voir [Termux](termux.md)).

## Installer et vérifier

Exécutez ces étapes sur `studybox`, sauf indication contraire.

### 1. Installer Tailscale

**Linux :**

```bash
curl -fsSL https://tailscale.com/install.sh | sh
```

**macOS :**

Installez l'application officielle Tailscale depuis [tailscale.com/download](https://tailscale.com/download) `[EN]` ou via Homebrew :

```bash
brew install --cask tailscale
```

Ouvrez Tailscale depuis Applications, connectez-vous et passez à l'étape 3.

**WSL (Windows Subsystem for Linux) :**


<span id="course-wsl"></span>

**Configuration du cours.** Dans le [guide étudiant](../getting-started/student-setup.md), le téléphone se connecte à Ubuntu sous WSL 2. Déconnectez le client Windows. Suivez l’installation Linux ci-dessus dans Ubuntu avec `systemd`, puis lancez `sudo systemctl enable --now tailscaled` avant l’étape 2. Utilisez l’adresse, le compte et le serveur SSH d’Ubuntu. Laissez Ubuntu ouvert. Pour accéder à Windows même, [Tailscale recommande uniquement l’application Windows](https://tailscale.com/docs/install/windows/wsl2) [EN].

### 2. Démarrer Tailscale et se connecter (Linux / WSL2 avec systemd)

```bash
sudo tailscale up
```

Ouvrez l'URL affichée dans un navigateur, connectez-vous et approuvez l'appareil. Sur un serveur sans interface graphique, autorisez ensuite votre propre utilisateur à gérer Tailscale sans `sudo` :

```bash
sudo tailscale up --operator=$USER
```

### 3. Vérifier l'état et trouver votre IP Tailscale

```bash
tailscale status
tailscale ip -4
```

La sortie attendue liste `studybox` comme connecté et affiche une unique adresse `100.x.y.z`. Si l'état indique `NeedsLogin`, terminez d'abord la connexion dans le navigateur.

### 4. Installer Tailscale sur votre téléphone

1. Installez l'application Tailscale depuis Google Play ou la page de téléchargement de Tailscale.
2. Connectez-vous avec le **même compte** que sur `studybox`.
3. Activez l'interrupteur de connexion.

### 5. Vérifier que les deux appareils se joignent

Depuis `studybox`, envoyez un ping vers l'IP Tailscale du téléphone, puis faites l'inverse depuis Termux sur le téléphone :

```bash
PEER_IP="100.x.y.z"
ping -c 3 "$PEER_IP"
```

Des réponses des deux côtés confirment que le tailnet fonctionne.

## Votre premier workflow réel

Après la [configuration de Termux](termux.md), connectez-vous depuis le téléphone. Exécutez les autres commandes après la connexion.

```bash
ssh studybox
whoami
hostname
tailscale status
```

`whoami` et `hostname` confirment que vos commandes s'exécutent bien sur `studybox`, et non sur votre téléphone.

## Exposer des interfaces web locales en sécurité (`127.0.0.1` + `tailscale serve`) { #loopback-hardening }

Ne liez jamais une interface web d'agent locale ou un tableau de bord de développement à `0.0.0.0` et n'ouvrez pas de ports sur le routeur simplement pour y accéder depuis votre téléphone. Liez strictement à l'interface de bouclage loopback (`127.0.0.1`), imposez une authentification par mot de passe avec des permissions de fichier `0600` et `UMask=0077` (un réglage systemd qui rend les fichiers nouvellement créés lisibles uniquement par votre utilisateur), et laissez `tailscale serve` relayer le trafic exclusivement à l'intérieur de votre tailnet chiffré.

### 1. Exécuter le service strictement sur loopback (Linux / systemd)

Testez une page d’état en lecture seule avec [rclone serve http](https://rclone.org/commands/rclone_serve_http/) [EN] sous Linux avec Bash, systemd, `ss` et `curl`. Le serveur lit `RCLONE_USER` et `RCLONE_PASS` pour l’authentification HTTP Basic. Chaque autre application a ses propres réglages. Utilisez un répertoire neuf et un mot de passe unique généré par un gestionnaire. Pour ce format, limitez-vous aux lettres et chiffres. Gardez le fichier privé hors du répertoire partagé.

```bash
(
set -euC
umask 077
mkdir -p ~/.config/systemd/user ~/.config/agent-serve
mkdir ~/.config/agent-serve/dashboard
printf 'Ready\n' > ~/.config/agent-serve/dashboard/index.html
read -rsp 'Dashboard password: ' pass
[[ $pass =~ ^[A-Za-z0-9]+$ ]] || exit 1
printf 'RCLONE_USER=reader\nRCLONE_PASS=%s\n' "$pass" > ~/.config/agent-serve/env
)
```

Enregistrez cette unité sous `~/.config/systemd/user/local-ui.service`.

```ini
[Unit]
Description=Local Agent Web UI (loopback only)
After=network.target

[Service]
Type=simple
UMask=0077
EnvironmentFile=%h/.config/agent-serve/env
ExecStart=/usr/bin/rclone serve http %h/.config/agent-serve/dashboard --addr 127.0.0.1:4096
Restart=on-failure
RestartSec=5

[Install]
WantedBy=default.target
```

Vérifiez le chemin avec `command -v rclone` et adaptez-le au besoin. Attendez que le service écoute. Continuez uniquement si la seule adresse est `127.0.0.1:4096`, si la requête anonyme reçoit **401** et si le bon mot de passe donne **200**. Arrêtez-vous en cas d’accès libre, de redirection, de refus ou de délai dépassé.

```bash
systemctl --user daemon-reload
systemctl --user enable --now local-ui.service
systemctl --user restart local-ui.service
```

### 2. Relayer uniquement vers votre tailnet (jamais Funnel)

```bash
(
set -euo pipefail
systemctl --user is-active --quiet local-ui.service
listeners=$(ss -H -ltn 'sport = :4096' | awk '{print $4}')
[[ $listeners == 127.0.0.1:4096 ]] || exit 1
probe() {
  curl -q --noproxy '*' -sS --max-time 5 -o /dev/null -w '%{http_code}' "$@" http://127.0.0.1:4096/
}
anon=$(probe)
echo "Anonymous: $anon"
[[ $anon == 401 ]] || exit 1
auth=$(probe --user reader)
echo "Authenticated: $auth"
[[ $auth == 200 ]] || exit 1
tailscale serve --bg 4096
tailscale serve status
)
```

Attendez HTTPS avant de vous connecter. Ouvrez l’adresse indiquée dans une fenêtre privée du téléphone. Vous devez voir une demande de mot de passe, puis `Ready`. Laissez Funnel désactivé. Vérifiez les droits d’accès et arrêtez ce partage dédié avec `tailscale serve --https=443 off`.

## Problèmes courants et solutions

| Symptôme | Cause probable | Solution |
|---|---|---|
| `tailscale up` reste bloqué ou affiche `NeedsLogin` | Un portail captif, un VPN ou un pare-feu bloque les serveurs de connexion. | Terminez l'authentification dans un navigateur, ou lancez `sudo tailscale up --operator=$USER` et ouvrez le lien affiché sur un autre appareil. |
| Les appareils n'apparaissent pas dans `tailscale status` de l'autre | Connectés avec des comptes Tailscale ou des tailnets différents. | Déconnectez-vous sur le téléphone et reconnectez-vous avec exactement le même compte. |
| `ssh` échoue avec `Connection refused` ou `Connection timed out` | Le démon SSH est arrêté, le pare-feu local bloque le port 22 ou le mode verrouillage de Mullvad VPN rejette les réponses. | Vérifiez le service SSH, les droits et [les routes](../linux/mullvad-and-tailscale.md#route-check). |
| `ping` | Une réponse bloquée peut masquer une connexion fonctionnelle. | Testez SSH séparément et vérifiez les règles d’accès. |
| Le nom MagicDNS ne se résout pas | MagicDNS est désactivé ou le cache DNS n'est pas encore rafraîchi. | Utilisez directement l'IP `100.x.y.z`, ou activez MagicDNS dans la console d'administration. |
| Tailscale se déconnecte quand l'écran du téléphone se verrouille | L'optimisation de batterie d'Android met en pause les VPN en arrière-plan. | Désactivez l'optimisation de batterie pour Tailscale dans les paramètres d'application Android. |
| Tailscale SSH bloque la connexion par clé SSH classique | Tailscale SSH prend la main sur l'authentification sur l'interface `tailscale0`. | Utilisez `tailscale ssh user@host`, ou désactivez Tailscale SSH si vous voulez l'authentification standard par clé `sshd`. |

## Notes de sécurité

!!! warning "Gardez le port 22 fermé sur votre routeur"
    Tailscale supprime toute raison d'exposer SSH sur Internet. Laissez la redirection de port désactivée sur votre routeur.

- Maintenez Tailscale à jour via votre gestionnaire de paquets ou `sudo tailscale update`.
- Utilisez les ACL Tailscale si vous partagez un jour un tailnet avec d'autres personnes.
- Verrouillez votre téléphone par code PIN ou biométrie ; une fois connecté, il peut joindre `studybox`.
- Préférez les IP `100.x.y.z` dans les scripts afin qu'un délai DNS ne casse pas l'automatisation.

## À lire ensuite

- [Mullvad VPN et Tailscale](../linux/mullvad-and-tailscale.md) : corriger les pertes de paquets asymétriques et les conflits au démarrage quand un VPN commercial tourne avec Tailscale.
- [Termux](termux.md) : configurer les clés SSH sur Android et les keepalives mobiles.
- [Limites de sécurité](../safety/boundaries.md) : règles claires sur ce qui relève d'un téléphone ou d'un poste de travail.

---
title: Tailscale
description: Relier vos appareils dans un réseau maillé privé chiffré et exposer sans risque des services locaux limités au loopback via tailscale serve.
lang: fr
translation_key: guide-tailscale
---

# Tailscale

## Résumé en une phrase

Tailscale relie vos appareils dans un réseau privé chiffré afin que votre téléphone puisse joindre votre machine depuis n'importe où, sans ouvrir de ports sur votre routeur.

## Ce que cela fait

Tailscale est un VPN maillé basé sur WireGuard. Il installe un petit démon sur chaque appareil et les réunit dans un réseau privé (« tailnet »). Chaque appareil reçoit une adresse IP stable `100.x.y.z` et, si **MagicDNS** (le DNS automatique des noms d'appareils de Tailscale) est activé, un nom d'hôte court. Tout au long de ce guide, `studybox` désigne l'exemple pour votre ordinateur hôte et `student-phone` celui pour votre téléphone Android. Le trafic entre vos appareils est chiffré de bout en bout, sans adresse IP publique, IP fixe ni redirection de port sur le routeur.

Pour ce guide, cela signifie que `student-phone` peut se connecter en SSH à `studybox` par Internet comme si les deux appareils étaient posés sur le même bureau.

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

Dans la plupart des cas, installez l'**application Tailscale pour Windows** sur votre hôte Windows afin que la machine rejoigne directement le tailnet. Si vous utilisez WSL2 avec `systemd` activé dans `/etc/wsl.conf` et voulez Tailscale à l'intérieur de l'invité Linux, utilisez la commande d'installation Linux ci-dessus.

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

Ouvrez Termux sur `student-phone` et connectez-vous en SSH à `studybox` (en remplaçant `<your-username>` et `100.x.y.z` par votre vrai nom d'utilisateur et votre IP Tailscale) :

```bash
ssh <your-username>@100.x.y.z
whoami
hostname
tailscale status
```

`whoami` et `hostname` confirment que vos commandes s'exécutent bien sur `studybox`, et non sur votre téléphone.

## Exposer des interfaces web locales en sécurité (`127.0.0.1` + `tailscale serve`) { #loopback-hardening }

Ne liez jamais une interface web d'agent locale ou un tableau de bord de développement à `0.0.0.0` et n'ouvrez pas de ports sur le routeur simplement pour y accéder depuis votre téléphone. Liez strictement à l'interface de bouclage loopback (`127.0.0.1`), imposez une authentification par mot de passe avec des permissions de fichier `0600` et `UMask=0077` (un réglage systemd qui rend les fichiers nouvellement créés lisibles uniquement par votre utilisateur), et laissez `tailscale serve` relayer le trafic exclusivement à l'intérieur de votre tailnet chiffré.

### 1. Exécuter le service strictement sur loopback (Linux / systemd)

Exemple d'unité utilisateur systemd (`~/.config/systemd/user/local-ui.service`). Les vérifications `--hostname`, `--port` et `HTTP/1.1 401 Unauthorized` ci-dessous s'appliquent aux interfaces web locales prenant en charge la liaison sur loopback et l'authentification HTTP Basic :

```ini
[Unit]
Description=Local Agent Web UI (loopback only)
After=network.target

[Service]
Type=simple
UMask=0077
EnvironmentFile=%h/.config/agent-serve/env
ExecStartPre=/bin/sh -c 'mkdir -p "%h/.local/share/agent-ui" && chmod 700 "%h/.local/share/agent-ui"'
ExecStart=/usr/bin/env <your-server-cmd> --hostname 127.0.0.1 --port 4096
Restart=on-failure
RestartSec=5

[Install]
WantedBy=default.target
```

Créez `~/.config/agent-serve/env` avec des entrées standard `KEY=VALUE` (ne le committez jamais) et restreignez les permissions à `chmod 600` :

```bash
mkdir -p ~/.config/agent-serve
cat <<'EOF' > ~/.config/agent-serve/env
SERVER_PASSWORD=replace-with-a-strong-password
EOF
chmod 600 ~/.config/agent-serve/env
```

Activez ensuite le service et vérifiez qu'il écoute uniquement sur loopback et rejette les requêtes non authentifiées :

```bash
systemctl --user daemon-reload
systemctl --user enable --now local-ui.service

ss -ltn | grep 4096
# Expected: LISTEN ... 127.0.0.1:4096

curl -i http://127.0.0.1:4096/
# Expected: HTTP/1.1 401 Unauthorized (for servers with HTTP Basic Auth enabled)
```

### 2. Relayer uniquement vers votre tailnet (jamais Funnel)

```bash
tailscale serve --bg 4096
tailscale serve status
```

Si la génération du certificat HTTPS est encore en attente sur un nouveau nœud, vous pouvez relayer temporairement en HTTP à l'intérieur du tunnel WireGuard (`tailscale serve --bg --http=80 4096`). N'activez **pas** `tailscale funnel` (la fonctionnalité de Tailscale qui expose sur l'Internet public) à moins de vouloir délibérément rendre le service accessible hors de votre tailnet.

## Problèmes courants et solutions

| Symptôme | Cause probable | Solution |
|---|---|---|
| `tailscale up` reste bloqué ou affiche `NeedsLogin` | Un portail captif, un VPN ou un pare-feu bloque les serveurs de connexion. | Terminez l'authentification dans un navigateur, ou lancez `sudo tailscale up --operator=$USER` et ouvrez le lien affiché sur un autre appareil. |
| Les appareils n'apparaissent pas dans `tailscale status` de l'autre | Connectés avec des comptes Tailscale ou des tailnets différents. | Déconnectez-vous sur le téléphone et reconnectez-vous avec exactement le même compte. |
| `ssh` échoue avec `Connection refused` ou `Connection timed out` | Le démon SSH est arrêté, le pare-feu local bloque le port 22 ou le mode verrouillage de Mullvad VPN rejette les réponses. | Exécutez `sudo systemctl status sshd` (`ssh` sous Debian/Ubuntu) et vérifiez les ACL. Si vous utilisez Mullvad VPN, appliquez la règle de la table 52 (la table de routage par politique Linux de Tailscale, numérotée 52) dans [Mullvad VPN et Tailscale](../linux/mullvad-and-tailscale.md). |
| `tailscale status` indique connecté, mais `ping` échoue | Le pare-feu bloque la traversée UDP directe (`41641`). | Autorisez l'UDP sortant ; Tailscale bascule automatiquement sur un relais DERP (le serveur relais chiffré de secours de Tailscale) lorsque les chemins directs sont bloqués. |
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

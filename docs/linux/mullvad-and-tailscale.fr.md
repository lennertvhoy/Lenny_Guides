---
title: Vérifier le trajet des réponses avec Mullvad et Tailscale
description: Identifiez le réseau utilisé par Linux pour répondre quand Tailscale atteint un ordinateur mais que le serveur web reste inaccessible.
---

# Vérifier le trajet des réponses avec Mullvad et Tailscale { #mullvad-vpn-et-tailscale-sans-reponses-perdues }

Pourquoi `tailscale ping` fonctionne-t-il alors que le serveur web du même ordinateur ne répond pas ? Tailscale relie vos appareils par un réseau privé. Quand le mode de verrouillage de Mullvad est actif, Linux peut envoyer la réponse du serveur web dans le tunnel chiffré de Mullvad même si le ping passe par Tailscale.

Commencez sur la console locale par les [contrôles en lecture seule](#route-check). Il faut Linux, les droits d’administration, deux réseaux privés virtuels (VPN) configurés et l’autorisation de modifier les routes. Une modification peut couper l’accès distant.

## Problème

Mullvad achemine le trafic par un tunnel WireGuard (`wg0-mullvad`). Son coupe-circuit peut bloquer le trafic hors du tunnel. Si vous utilisez aussi le réseau privé de Tailscale (`tailscale0`), vérifiez ces cinq points.

1. **Les connexions entrantes via Tailscale expirent en silence.** `tailscale ping` réussit et `ss` montre bien les services locaux à l'écoute, mais les sessions SSH, serveurs de développement et flux via le tailnet n'achèvent jamais leur poignée de main.
2. **Une condition de course au démarrage laisse `tailscaled` hors ligne.** Encapsuler `tailscaled` dans `mullvad-exclude` échoue au démarrage si `mullvad-daemon` n'a pas encore créé `/sys/fs/cgroup/net_cls/mullvad-exclusions`. `mullvad-exclude` lance alors silencieusement `tailscaled` hors du groupe d'exclusion, et le coupe-circuit de Mullvad bloque tout le trafic du plan de contrôle.
3. **Blocages sur les connexions dual-stack.** Lorsque IPv6 est désactivé dans le tunnel VPN (et refusé par le mode lockdown) alors que le réseau local annonce encore une adresse IPv6 globale, `getaddrinfo()` tente chaque enregistrement `AAAA` pendant environ 1 seconde avant de basculer sur IPv4.
4. **Les coupures du tunnel exposent le trafic BitTorrent ou du navigateur.** S'appuyer uniquement sur les tables de routage laisse un client torrent retomber sur la passerelle par défaut lors d'une reconnexion VPN ; inversement, exclure tout le binaire d'un navigateur dans l'interface VPN expose chaque onglet non professionnel.
5. **Les substitutions DNS globales de Tailscale cassent la résolution LAN/AD.** Activer « Override DNS servers » dans Tailscale installe une règle fourre-tout `.` sur les postes Windows (cassant les requêtes SRV Active Directory) et transforme un unique hôte exécutant un résolveur local en point de défaillance unique DNS pour tout le tailnet.

## Ce qui fonctionne vraiment

### Corriger les deux causes racines entre Tailscale et Mullvad

```mermaid
flowchart TD
    A["Un service local envoie un paquet de réponse"] --> B{"ip rule prio 100 :<br/>lookup table 52"}
    B -->|Un seul pair choisi| C[tailscale0]
    B -->|"Autre destination"| D{"ip rule prio 5199 :<br/>fwmark != 0x6d6f6c65 ?"}
    D -->|"Non exclu / sans marque"| E["Router via wg0-mullvad"]
    D -->|"Dans net_cls:/mullvad-exclusions"| F["Contourner le tunnel via LAN/WAN"]
```

1. **Suivez la réponse.** Ici, la règle 5199 de Mullvad précédait la règle 5200 de Tailscale. Le service réseau exclu joignait le pair, mais une réponse applicative sans marque partait par Mullvad. Un `tailscale ping` réussi teste un autre trajet. Vérifiez vos priorités et vos routes.
2. **Attendre le cgroup `net_cls` avant de démarrer `tailscaled`.** Ordonnez `tailscaled.service` après `mullvad-daemon.service` et vérifiez brièvement la présence de `/sys/fs/cgroup/net_cls/mullvad-exclusions` dans `ExecStartPre` avant d'appeler `mullvad-exclude`.

### Isoler le split tunneling par profil de navigateur, pas par binaire

Le mécanisme d'exclusion de Mullvad repose sur `net_cls:/mullvad-exclusions`, dont les processus fils héritent. Beaucoup de portails **SSO** (authentification unique, Single Sign-On) d'entreprise bloquent les adresses IP de sortie des VPN commerciaux via des politiques d'accès conditionnel, mais exclure un exécutable de navigateur partagé expose tous vos onglets personnels. À la place :

- **Profil dédié aux applications web :** Lancez les applications web professionnelles ou SSO avec un `--user-data-dir` isolé encapsulé dans un lanceur `mullvad-exclude` contrôlé, pendant que votre navigateur principal reste dans le tunnel.
- **Contournement sélectif par domaine dans un navigateur tunnelisé (PAC + proxy local) :** Exécutez un proxy HTTP minimal lié strictement à `127.0.0.1:18123` à l'intérieur de `mullvad-exclude`, servant un script **PAC** (Proxy Auto-Config) sur `/proxy.pac`, et pointez Firefox (`network.proxy.type = 2`, `network.proxy.autoconfig_url`) dessus. Les domaines professionnels ou SSO correspondants renvoient `PROXY 127.0.0.1:18123` (sortant par la passerelle locale) ; tout le reste renvoie `DIRECT` (restant dans `wg0-mullvad`).

### Donner la priorité à IPv4 sur les hôtes dual-stack sans désactiver IPv6

Ajouter `precedence ::ffff:0:0/96  100` à `/etc/gai.conf` ajuste le tri d'adresses RFC 6724 afin que les adresses IPv4 mappées l'emportent sur des adresses IPv6 globales injoignables sur les hôtes dual-stack, ramenant les blocages de connexion de plusieurs secondes à quelques millisecondes tout en laissant les hôtes IPv6-uniquement accessibles.

### Lier les clients torrent à `wg0-mullvad`

Lier l'interface impose une frontière fail-closed dans le socket applicatif lui-même : si `wg0-mullvad` disparaît, le client ne peut pas se lier à `eth0` ou `wlan0` et tombe à zéro octet transféré. Désactivez également la redirection de ports UPnP/NAT-PMP et la découverte locale de pairs (LSD) en complément de cette liaison d'interface.

### Supprimer les points de défaillance uniques MagicDNS

1. Gardez **Override DNS servers** désactivé (**OFF**) dans la console d'administration Tailscale afin que les clients résolvent localement les enregistrements LAN et Active Directory et n'utilisent Tailscale DNS que pour les domaines fractionnés MagicDNS.
2. Verrouillez les postes Windows joints à un domaine ou en salle de cours avec `HKLM\SOFTWARE\Policies\Tailscale\UseTailscaleDNSSettings = never` (ou `TS_ENABLEDNS=never` lors de l'installation MSI) pour que les réinstallations ne puissent pas réactiver la substitution DNS globale.
3. Lors du transfert de noms du tailnet depuis un serveur DNS local tel que `dnsmasq` ou AdGuard Home, ne transférez que votre suffixe exact de tailnet (`[/<your-tailnet>.ts.net/]<magicdns-ip>`), jamais le suffixe générique de premier niveau.

## Configuration et commandes

### 1. Base Mullvad

```bash
mullvad auto-connect set on
mullvad lockdown-mode set on
mullvad lan set allow
mullvad dns set default --block-malware
```

Laissez `mullvad-early-boot-blocking` désactivé à moins de vouloir bloquer délibérément les services avant l'ouverture de session, et gardez IPv6-dans-le-tunnel désactivé.

### 2. Attendre le cgroup d'exclusion dans `tailscaled`

Vérifiez d'abord les chemins exacts des binaires et les arguments `ExecStart=` par défaut sur votre distribution (`command -v mullvad-exclude tailscaled` et `systemctl cat tailscaled`), puis créez `/etc/systemd/system/tailscaled.service.d/10-mullvad-exclude.conf` :

```ini
[Unit]
After=mullvad-daemon.service

[Service]
ExecStartPre=/bin/sh -c 'for i in $(seq 1 20); do [ -d /sys/fs/cgroup/net_cls/mullvad-exclusions ] && exit 0; sleep 0.5; done; exit 1'
ExecStart=
ExecStart=/usr/bin/mullvad-exclude /usr/bin/tailscaled --state=/var/lib/tailscale/tailscaled.state --socket=/run/tailscale/tailscaled.sock --port=${PORT} $FLAGS
```

Rechargez et vérifiez que `tailscaled` tourne bien dans `/mullvad-exclusions` :

```bash
sudo systemctl daemon-reload
sudo systemctl restart tailscaled
sed -n 's/^[0-9][0-9]*:net_cls://p' /proc/$(systemctl show tailscaled -p MainPID --value)/cgroup
# Expected: /mullvad-exclusions
```

### 3. Ajouter et persister la règle prioritaire pour la table 52

<span id="route-check"></span>
Remplacez l’adresse d’exemple par celle d’un pair réel. Comparez son trajet à celui d’une adresse publique avant tout changement. Le plus petit numéro passe en premier.

```bash
peer=100.100.10.20
ip -4 rule show
ip -4 route show table 52
ip -4 route get "$peer"
ip -4 route get 1.1.1.1
ip -6 rule show
ip -6 route show table 52
```

Arrêtez-vous si la priorité 100 est prise, si le pair passe déjà par `tailscale0` ou si sa route spécifique via `tailscale0` manque. Avec une règle générale, la route `default` d’un nœud de sortie peut détourner le trafic public. Un sous-réseau annoncé `192.0.2.0/24` inclut aussi `192.0.2.8`, même si le test public réussit. Vérifiez chaque destination concernée. Cet exemple ne vise qu’un pair IPv4.

```bash
sudo ip -4 rule add to "$peer/32" lookup 52 priority 100
ip -4 route get "$peer"     # tailscale0
ip -4 route get 1.1.1.1     # wg0-mullvad
```

Retestez l’application. Annulez l’essai avec `sudo ip -4 rule del to "$peer/32" lookup 52 priority 100`. Ne conservez qu’une règle testée. Indiquez la même adresse dans le service facultatif suivant et désactivez le minuteur avant de retirer une règle persistante.

`/etc/systemd/system/tailscale-mullvad-rule.service` :

```ini
[Unit]
Description=Ensure Tailscale table 52 precedes Mullvad policy rule
After=network-online.target tailscaled.service mullvad-daemon.service

[Service]
Type=oneshot
ExecStart=/bin/sh -ec 'rules=$$(ip -4 rule show priority 100); [ -z "$$rules" ] || exit 0; ip -4 route show table 52 exact 100.100.10.20/32 | grep -qw tailscale0; ip -4 rule add to 100.100.10.20/32 lookup 52 priority 100'
```

`/etc/systemd/system/tailscale-mullvad-rule.timer` :

```ini
[Unit]
Description=Re-check Tailscale table 52 policy rule every 60 seconds

[Timer]
OnBootSec=10s
OnUnitActiveSec=60s

[Install]
WantedBy=timers.target
```

Activez le timer :

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now tailscale-mullvad-rule.timer
```

### 4. Lanceur de navigateur isolé par profil

```bash
#!/usr/bin/env bash
set -euo pipefail
runner=()
if command -v mullvad-exclude >/dev/null && systemctl is-active --quiet mullvad-daemon; then
  runner=(mullvad-exclude)
fi
exec "${runner[@]}" /usr/bin/chromium \
  --app="${1:?usage: web-app-direct <url>}" \
  --user-data-dir="$HOME/.local/share/isolated-webapps/chromium"
```

### 5. Priorité IPv4 (`/etc/gai.conf`)

```text
precedence ::ffff:0:0/96  100
```

### 6. Lier qBittorrent à `wg0-mullvad`

Dans `~/.config/qBittorrent/qBittorrent.conf` (qBittorrent 5.3+) :

```ini
[BitTorrent]
Session\Interface=wg0-mullvad
Session\InterfaceName=wg0-mullvad
Session\Encryption=1
Session\AnonymousModeEnabled=true
Session\LSDEnabled=false

[Network]
PortForwardingEnabled=false
```

Vérifiez que chaque socket d'écoute et sortant est strictement lié à `%wg0-mullvad` :

```bash
ss -antup | grep qbittorrent
```

### 7. Optionnel (pour réseaux mixtes Linux/Windows ou tailnets d'entreprise) : verrouiller la politique DNS Windows de Tailscale

```powershell
reg add "HKLM\SOFTWARE\Policies\Tailscale" /v UseTailscaleDNSSettings /t REG_SZ /d never /f
```

Ou passez `TS_ENABLEDNS=never` à `msiexec /i tailscale-setup.msi ... /quiet`.

## Modes d'échec et limites réelles

- **Les applications exclues dépendent encore de `systemd-resolved` :** Sous `lockdown-mode set on`, les processus dans `/mullvad-exclusions` contournent le coupe-circuit réseau, **mais `systemd-resolved` n'est pas exclu**. Si le tunnel reste actif alors que `mullvad-daemon` s'arrête ou plante, les résolutions DNS échouent même pour les navigateurs exclus.
- **`curl` ignore `/etc/gai.conf` lorsqu'il est compilé avec `c-ares` :** Passez `curl --ipv4` si un transfert en ligne de commande subit encore un délai IPv6 de 1 seconde par enregistrement `AAAA`.
- **Hypothèse stricte sur `net_cls` sous Linux :** La vérification `ExecStartPre` cible la hiérarchie cgroup historique `net_cls` utilisée par le client Linux de Mullvad (`1:net_cls:/mullvad-exclusions`). Vérifiez que votre distribution monte bien `net_cls` avant de reprendre tel quel ce chemin de contrôle.
- **Aucune suite de tests automatisés ne couvre ici les tunnels VPN en direct :** Chaque règle ci-dessus prévient une panne réelle observée, mais revérifiez avec `ip route get` et `ss -ltnup` après toute mise à jour majeure de Mullvad ou de `tailscaled`.

## Pour aller plus loin

- [Guide Tailscale](../guides/tailscale.md) : configuration initiale du tailnet et durcissement de `tailscale serve` sur loopback.
- [Guide Termux](../guides/termux.md) : keepalives SSH et vérifications Git depuis Android.
- [Limites de sécurité](../safety/boundaries.md) : règles pour répartir ce qui relève d'un téléphone ou d'un poste de travail.

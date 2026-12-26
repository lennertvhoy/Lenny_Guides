---
title: Mullvad en Tailscale samen gebruiken
description: Controleer op Linux langs welke weg je computer antwoordt als een verbinding via Tailscale vastloopt terwijl Mullvad aanstaat.
lang: nl
---

# Mullvad en Tailscale samen gebruiken { #mullvad-vpn-en-tailscale-zonder-gebroken-antwoorden }

Je computer reageert op `tailscale ping`, maar je krijgt via Tailscale geen verbinding met de webserver. Tailscale verbindt je toestellen via een privénetwerk. Staat de lockdownmodus van Mullvad aan? Controleer dan of Linux het antwoord van de webserver via de versleutelde tunnel van Mullvad terugstuurt terwijl de ping via Tailscale loopt.

Begin aan de computer zelf met de [routecontrole](#route-check). Die wijzigt niets. Je hebt Linux, beheerdersrechten, twee ingestelde virtuele privénetwerken (VPN’s) en toestemming voor wijzigingen nodig. Een wijziging kan je verbinding op afstand verbreken.

## Probleem

Mullvad stuurt verkeer via een WireGuard-tunnel (`wg0-mullvad`). De noodstop (kill switch) kan verkeer buiten de tunnel blokkeren. Gebruik je ook het privénetwerk van Tailscale (`tailscale0`)? Let dan op deze vijf problemen.

1. **Inkomende Tailscale-verbindingen lopen stilzwijgend vast op een time-out.** `tailscale ping` slaagt en `ss` toont luisterende lokale diensten, maar SSH, dev-servers en streamingpoorten over het tailnet ronden hun handshake nooit af.
2. **Opstartrace laat `tailscaled` offline achter.** `tailscaled` in `mullvad-exclude` verpakken faalt bij het opstarten als `mullvad-daemon` de map `/sys/fs/cgroup/net_cls/mullvad-exclusions` nog niet heeft aangemaakt. `mullvad-exclude` start `tailscaled` dan stilzwijgend buiten de uitsluitingsgroep, waarna Mullvads killswitch al het stuurverkeer blokkeert.
3. **Dual-stack-verbindingen haperen.** Wanneer IPv6 binnen de VPN-tunnel uit staat (en door lockdown-modus geweigerd wordt) terwijl het lokale LAN nog een globaal IPv6-adres aankondigt, probeert `getaddrinfo()` elk `AAAA`-record ongeveer 1 seconde lang voordat het terugvalt op IPv4.
4. **Tunnelonderbrekingen lekken BitTorrent- of browserverkeer.** Enkel vertrouwen op routeringstabellen laat een torrentclient bij herverbinden terugvallen op de standaardgateway; omgekeerd lekt het uitsluiten van een volledige browser-binary in de VPN-interface elk niet-werkgerelateerd tabblad.
5. **Globale Tailscale-DNS-overschrijvingen breken LAN- en AD-opzoekingen.** "Override DNS servers" aanzetten in Tailscale zet op Windows-endpoints een algemene `.`-regel (waardoor Active Directory SRV-opzoekingen breken) en maakt van één host met een lokale resolver een centraal storingspunt voor het hele tailnet.

## Wat in de praktijk werkt

### Los de twee hoofdoorzaken tussen Tailscale en Mullvad op

```mermaid
flowchart TD
    A[Lokale dienst stuurt antwoordpakket] --> B{ip rule prio 100:<br/>lookup table 52}
    B -->|Eén gekozen toestel| C[tailscale0]
    B -->|Andere bestemming| D{ip rule prio 5199:<br/>fwmark != 0x6d6f6c65?}
    D -->|Niet uitgesloten / ongemarkeerd| E[Routeer via wg0-mullvad]
    D -->|In net_cls:/mullvad-exclusions| F[Omzeil tunnel via LAN/WAN]
```

1. **Volg het antwoord.** Hier kwam regel 5199 van Mullvad vóór regel 5200 van Tailscale. De uitgesloten netwerkdienst bereikte het andere toestel, terwijl een ongemarkeerd antwoord van de toepassing via Mullvad vertrok. Een geslaagde `tailscale ping` test een ander pad. Controleer eerst je eigen prioriteiten en routes.
2. **Wacht op de `net_cls`-cgroup voordat `tailscaled` start.** Zet `tailscaled.service` na `mullvad-daemon.service` en controleer in `ExecStartPre` kort of `/sys/fs/cgroup/net_cls/mullvad-exclusions` bestaat voordat `mullvad-exclude` draait.

### Isoleer split-tunneling per browserprofiel, niet per programma

Mullvads uitsluitingsmechanisme gebruikt `net_cls:/mullvad-exclusions`, dat door kindprocessen wordt overgeërfd. Veel bedrijfsportalen voor Single Sign-On (SSO) blokkeren gedeelde commerciële VPN-uitgangs-IP's via voorwaardelijk toegangsbeleid, maar een gedeelde browser als geheel uitsluiten zet elk persoonlijk tabblad bloot. Gebruik in plaats daarvan:

- **Apart web-app-profiel:** Start SSO- of werkwebapps met een geïsoleerde `--user-data-dir` verpakt in een bewaakte `mullvad-exclude`-starter terwijl je hoofdbrowser binnen de tunnel blijft.
- **Selectieve domeinomleiding binnen een getunnelde browser (PAC + lokale proxy):** Draai een minimale HTTP-proxy die strikt luistert op `127.0.0.1:18123` binnen `mullvad-exclude` en een **PAC (Proxy Auto-Config)**-script serveert op `/proxy.pac`, en wijs Firefox (`network.proxy.type = 2`, `network.proxy.autoconfig_url`) daarheen. Overeenkomende werk- of SSO-domeinen geven `PROXY 127.0.0.1:18123` terug (en gaan via de lokale gateway naar buiten); al het andere geeft `DIRECT` terug (en blijft in `wg0-mullvad`).

### Geef IPv4 voorrang op dual-stack-hosts zonder IPv6 uit te schakelen

`precedence ::ffff:0:0/96  100` toevoegen aan `/etc/gai.conf` past RFC 6724-adressortering aan zodat naar IPv4 vertaalde adressen winnen van onbereikbaar globaal IPv6 op dual-stack-hosts. Dat brengt secondenlange haperingen terug naar milliseconden terwijl pure IPv6-hosts bereikbaar blijven.

### Bind torrentclients aan `wg0-mullvad`

Interface-binding dwingt binnen de applicatiesocket een fail-closed grens af: valt `wg0-mullvad` weg, dan kan de client zich niet binden aan `eth0` of `wlan0` en zakt het verkeer naar nul bytes. Zet daarnaast UPnP/NAT-PMP portforwarding en Local Peer Discovery uit.

### Haal centrale storingspunten uit MagicDNS

1. Laat **Override DNS servers** **UIT** staan in het Tailscale-beheerpaneel zodat clients LAN- en Active Directory-records lokaal omzetten en Tailscale DNS alleen gebruiken voor MagicDNS-splitdomeinen.
2. Vergrendel domein-gekoppelde of klaslokaal-Windows-hosts met `HKLM\SOFTWARE\Policies\Tailscale\UseTailscaleDNSSettings = never` (of `TS_ENABLEDNS=never` tijdens de MSI-installatie) zodat herinstallaties globale DNS-overschrijvingen niet weer aanzetten.
3. Stuur bij doorsturen vanuit een lokale DNS-server zoals `dnsmasq` of AdGuard Home alleen jouw exacte tailnet-achtervoegsel door (`[/<jouw-tailnet>.ts.net/]<magicdns-ip>`), nooit het generieke hoofddomein.

## Configuratie en commando's

### 1. Mullvad-basislijn

```bash
mullvad auto-connect set on
mullvad lockdown-mode set on
mullvad lan set allow
mullvad dns set default --block-malware
```

Laat `mullvad-early-boot-blocking` uitstaan tenzij je bewust diensten vóór het inloggen wil blokkeren, en houd IPv6-in-tunnel uit.

### 2. Wacht op de uitsluitings-cgroup in `tailscaled`

Controleer eerst de exacte binaire paden en standaard `ExecStart=`-argumenten op jouw distributie (`command -v mullvad-exclude tailscaled` en `systemctl cat tailscaled`), en maak daarna `/etc/systemd/system/tailscaled.service.d/10-mullvad-exclude.conf`:

```ini
[Unit]
After=mullvad-daemon.service

[Service]
ExecStartPre=/bin/sh -c 'for i in $(seq 1 20); do [ -d /sys/fs/cgroup/net_cls/mullvad-exclusions ] && exit 0; sleep 0.5; done; exit 1'
ExecStart=
ExecStart=/usr/bin/mullvad-exclude /usr/bin/tailscaled --state=/var/lib/tailscale/tailscaled.state --socket=/run/tailscale/tailscaled.sock --port=${PORT} $FLAGS
```

Herlaad en controleer of `tailscaled` in `/mullvad-exclusions` zit:

```bash
sudo systemctl daemon-reload
sudo systemctl restart tailscaled
sed -n 's/^[0-9][0-9]*:net_cls://p' /proc/$(systemctl show tailscaled -p MainPID --value)/cgroup
# Expected: /mullvad-exclusions
```

### 3. Voeg de vroege beleidsregel voor tabel 52 toe en maak ze blijvend

<span id="route-check"></span>
Vervang het voorbeeldadres door dat van één ander toestel. Vergelijk de route ernaartoe met die naar een publiek adres voordat je iets wijzigt. Het laagste nummer komt eerst.

```bash
peer=100.100.10.20
ip -4 rule show
ip -4 route show table 52
ip -4 route get "$peer"
ip -4 route get 1.1.1.1
ip -6 rule show
ip -6 route show table 52
```

Stop als nummer 100 bezet is, het toestel al via `tailscale0` bereikbaar is of een eigen route voor dat toestel via `tailscale0` ontbreekt. Een algemene regel kan via de `default`-route van een uitgangsknooppunt ook publiek verkeer omleiden. Een aangekondigd subnet `192.0.2.0/24` omvat ook `192.0.2.8`, zelfs als de publieke test klopt. Controleer elke betrokken bestemming. Dit voorbeeld wijzigt de regel voor één IPv4-adres.

```bash
sudo ip -4 rule add to "$peer/32" lookup 52 priority 100
ip -4 route get "$peer"     # tailscale0
ip -4 route get 1.1.1.1     # wg0-mullvad
```

Test de toepassing opnieuw. Maak de proef ongedaan met `sudo ip -4 rule del to "$peer/32" lookup 52 priority 100`. Bewaar alleen een geteste regel. Vul hetzelfde adres in bij de optionele service hieronder en schakel de timer uit voor je de vaste regel terugdraait.

`/etc/systemd/system/tailscale-mullvad-rule.service`:

```ini
[Unit]
Description=Ensure Tailscale table 52 precedes Mullvad policy rule
After=network-online.target tailscaled.service mullvad-daemon.service

[Service]
Type=oneshot
ExecStart=/bin/sh -ec 'rules=$$(ip -4 rule show priority 100); [ -z "$$rules" ] || exit 0; ip -4 route show table 52 exact 100.100.10.20/32 | grep -qw tailscale0; ip -4 rule add to 100.100.10.20/32 lookup 52 priority 100'
```

`/etc/systemd/system/tailscale-mullvad-rule.timer`:

```ini
[Unit]
Description=Re-check Tailscale table 52 policy rule every 60 seconds

[Timer]
OnBootSec=10s
OnUnitActiveSec=60s

[Install]
WantedBy=timers.target
```

Schakel de timer in:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now tailscale-mullvad-rule.timer
```

### 4. Profiel-geïsoleerde browserstarter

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

### 5. IPv4-voorrang (`/etc/gai.conf`)

```text
precedence ::ffff:0:0/96  100
```

### 6. Bind qBittorrent aan `wg0-mullvad`

In `~/.config/qBittorrent/qBittorrent.conf` (qBittorrent 5.3+):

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

Controleer of elke luisterende en uitgaande socket strikt aan `%wg0-mullvad` hangt:

```bash
ss -antup | grep qbittorrent
```

### 7. Optioneel (voor gemengde Linux/Windows- of bedrijfs-LAN-tailnets): Vergrendel Windows Tailscale DNS-beleid

```powershell
reg add "HKLM\SOFTWARE\Policies\Tailscale" /v UseTailscaleDNSSettings /t REG_SZ /d never /f
```

Of geef `TS_ENABLEDNS=never` mee aan `msiexec /i tailscale-setup.msi ... /quiet`.

## Faalwijzen en eerlijke grenzen

- **Uitgesloten apps leunen nog steeds op `systemd-resolved`:** Onder `lockdown-mode set on` omzeilen processen in `/mullvad-exclusions` de pakket-killswitch, **maar `systemd-resolved` is niet uitgesloten**. Blijft de tunnel actief terwijl `mullvad-daemon` stopt of crasht, dan falen DNS-opzoekingen zelfs voor uitgesloten browsers.
- **`curl` negeert `/etc/gai.conf` wanneer gebouwd met `c-ares`:** Geef `curl --ipv4` mee als een CLI-transfer toch op een IPv6-time-out van 1 seconde per `AAAA`-record botst.
- **Strikte aanname over Linux `net_cls`:** De `ExecStartPre`-controle richt zich op de oudere `net_cls` cgroup-hiërarchie die Mullvads Linux-client gebruikt (`1:net_cls:/mullvad-exclusions`). Controleer of jouw distributie `net_cls` aankoppelt voordat je aanneemt dat dit controlepad ongewijzigd geldt.
- **Geen geautomatiseerde testsuite dekt hier live VPN-tunnels:** Elke regel hierboven voorkomt echt waargenomen breuk, maar controleer opnieuw met `ip route get` en `ss -ltnup` na grote upgrades van Mullvad of Tailscale.

## Verder lezen

- [Tailscale-gids](../guides/tailscale.md): eerste tailnet-opzet en afscherming van lokale `tailscale serve`.
- [Termux-gids](../guides/termux.md): SSH-keepalives en Git-checks vanaf Android.
- [Veiligheidsgrenzen](../safety/boundaries.md): regels over wat thuishoort op een gsm versus op een werkstation.

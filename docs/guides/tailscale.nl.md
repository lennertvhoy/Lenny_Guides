---
title: Tailscale
description: Verbind al je toestellen in één versleuteld privénetwerk en stel lokale web-UI's veilig beschikbaar via loopback en tailscale serve.
lang: nl
translation_key: guide-tailscale
---

# Tailscale

## Samenvatting in één zin

Tailscale verbindt al je toestellen in één versleuteld privénetwerk, zodat je gsm je computer van overal bereikt zonder poorten open te zetten op je router.

## Wat het doet

Tailscale is een mesh-VPN op basis van WireGuard. Een kleine achtergronddienst op elk toestel brengt ze samen in je eigen privénetwerk ("tailnet"). Elk toestel krijgt een vast `100.x.y.z`-IP-adres en, als MagicDNS aanstaat, een naam zoals `studybox`. Alle verkeer tussen je toestellen is end-to-end versleuteld. Je hebt geen vast publiek IP-adres en geen port forwarding nodig.

In de praktijk betekent dat: je `student-phone` maakt via internet een SSH-verbinding met `studybox`, net alsof ze naast elkaar op tafel liggen.

## Wanneer je het gebruikt

- **SSH op afstand:** Verbind vanaf je gsm, een tweede laptop of een VM met `studybox`.
- **Git en bestanden synchroniseren:** Haal wijzigingen binnen of commits pushen vanaf een ander toestel.
- **Lokale web-UI's veilig bereiken:** Open een lokale devserver of agent-interface via `tailscale serve` zonder die aan het publieke internet bloot te stellen.
- **Terug aankoppelen aan `tmux`:** Laat builds of coding agents op `studybox` doorlopen en volg ze op via je gsm.
- **Geen port forwarding:** Poort 22 blijft netjes dicht op je router.

Zitten beide toestellen op hetzelfde vertrouwde thuisnetwerk, dan kan je Tailscale gerust overslaan. Het blijft wel handig zodra je op 4G/5G of schoolwifi overschakelt.

## Wat je nodig hebt

- Een computer met Linux, macOS of WSL (`studybox`).
- Een Android-gsm (`student-phone`).
- Beheerdersrechten op `studybox` (`sudo`).
- Een Tailscale-account (Google, Microsoft, GitHub of e-mail).
- Een draaiende SSH-server op `studybox` (zie [Studentenopstelling](../getting-started/student-setup.md)).
- Een SSH-client op je gsm (zie [Termux](termux.md)).

## Installeren en controleren

Voer deze stappen uit op `studybox`, tenzij anders vermeld.

### 1. Installeer Tailscale

- **Linux:**

```bash
curl -fsSL https://tailscale.com/install.sh | sh
```

- **macOS:** Installeer via de Mac App Store of `brew install --cask tailscale`.
- **Windows / WSL:** Installeer Tailscale voor Windows via [tailscale.com/download](https://tailscale.com/download) (of draai het Linux-script hierboven in WSL2 (Windows Subsystem for Linux 2) met `systemd`).

### 2. Start Tailscale en meld aan

```bash
sudo tailscale up
```

Open de link uit je terminal in een browser, meld je aan en keur het toestel goed. Op een headless server geef je best meteen je eigen gebruiker beheerrechten, zodat je daarna geen `sudo` meer nodig hebt:

```bash
sudo tailscale up --operator=$USER
```

### 3. Controleer de status en zoek je Tailscale-IP

```bash
tailscale status
tailscale ip -4
```

Je ziet `studybox` als verbonden en krijgt één `100.x.y.z`-adres terug. Staat er `NeedsLogin`, rond dan eerst de aanmelding in je browser af.

### 4. Installeer Tailscale op je gsm

1. Installeer de Tailscale-app via Google Play of de downloadpagina van Tailscale.
2. Meld je aan met **exact hetzelfde account** als op `studybox`.
3. Zet de verbindingsschakelaar aan.

### 5. Test de verbinding langs beide kanten

Ping vanaf `studybox` naar het Tailscale-IP van je gsm, en daarna omgekeerd vanuit Termux:

```bash
PEER_IP="100.x.y.z"
ping -c 3 "$PEER_IP"
```

Krijg je langs beide kanten antwoord, dan werkt je tailnet.

## Je eerste echte workflow

Open Termux op `student-phone` en verbind via SSH met `studybox` (vervang `<gebruikersnaam>` en `100.x.y.z` door je eigen gebruikersnaam en Tailscale-IP):

```bash
ssh <gebruikersnaam>@100.x.y.z
whoami
hostname
tailscale status
```

`whoami` en `hostname` bevestigen meteen dat je commando's op `studybox` draaien en niet lokaal op je gsm.

## Lokale web-UI's veilig beschikbaar maken (`127.0.0.1` + `tailscale serve`) { #loopback-hardening }

Bind een lokale agent-UI of devserver nooit aan `0.0.0.0` en zet geen routerpoorten open om hem op je gsm te kunnen bekijken. Bind strikt aan loopback (`127.0.0.1`), bescherm de toegang met een wachtwoord in een `0600`-bestand plus `UMask=0077` (zodat nieuwe bestanden alleen lees- en schrijfrechten voor je eigen gebruiker krijgen), en laat `tailscale serve` het verkeer uitsluitend binnen je versleutelde tailnet doorsturen.

### 1. Laat de service enkel op loopback luisteren

Voorbeeld van een systemd user-unit (`~/.config/systemd/user/local-ui.service`):

```ini
[Unit]
Description=Local Agent Web UI (loopback only)
After=network.target

[Service]
Type=simple
UMask=0077
EnvironmentFile=%h/.config/agent-serve/env
ExecStartPre=/bin/sh -c 'mkdir -p "%h/.local/share/agent-ui" && chmod 700 "%h/.local/share/agent-ui"'
ExecStart=/usr/bin/env <jouw-servercommando> --hostname 127.0.0.1 --port 4096
Restart=on-failure
RestartSec=5

[Install]
WantedBy=default.target
```

Maak `~/.config/agent-serve/env` aan met je wachtwoordvariabele (bijvoorbeeld `AGENT_UI_PASSWORD=<sterk-wachtwoord>`), zet de rechten op `chmod 600` (commit dat bestand nooit), start de service en controleer dat enkel loopback luistert en ongeauthenticeerde verzoeken geweigerd worden:

```bash
mkdir -p ~/.config/agent-serve
printf 'AGENT_UI_PASSWORD=<sterk-wachtwoord>\n' > ~/.config/agent-serve/env
chmod 600 ~/.config/agent-serve/env
systemctl --user daemon-reload
systemctl --user enable --now local-ui.service

ss -ltn | grep 4096
# Verwacht: LISTEN ... 127.0.0.1:4096

curl -i http://127.0.0.1:4096/
# Verwacht: HTTP/1.1 401 Unauthorized
```

### 2. Stuur alleen binnen je tailnet door (geen Funnel)

```bash
tailscale serve --bg 4096
tailscale serve status
```

Wacht een nieuwe node nog op een HTTPS-certificaat, dan kan je tijdelijk HTTP binnen de WireGuard-tunnel doorsturen (`tailscale serve --bg --http=80 4096`). Schakel `tailscale funnel` **niet** in tenzij je de service bewust publiek op het internet wil zetten.

## Veelvoorkomende problemen en oplossingen

| Symptoom | Waarschijnlijke oorzaak | Oplossing |
|---|---|---|
| `tailscale up` blijft hangen of zegt `NeedsLogin` | Een captive portal, andere VPN of firewall blokkeert de aanmeldservers. | Rond de login af in een browser, of draai `sudo tailscale up --operator=$USER` en open de link op een ander toestel. |
| Toestellen zien elkaar niet in `tailscale status` | Aangemeld met verschillende Tailscale-accounts. | Meld je af op je gsm en meld opnieuw aan met exact hetzelfde account. |
| `ssh` faalt met `Connection refused` of `Connection timed out` | SSH-server draait niet, lokale firewall blokkeert poort 22, of Mullvad VPN blokkeert antwoorden. | Controleer `sudo systemctl status sshd` en je ACL's. Gebruik je Mullvad VPN, pas dan de table-52-regel uit [Mullvad VPN and Tailscale](../linux/mullvad-and-tailscale.md) toe. |
| `tailscale status` toont verbonden, maar `ping` faalt | Firewall blokkeert rechtstreeks UDP (`41641`). | Laat uitgaand UDP toe; Tailscale schakelt automatisch terug naar een **DERP-relay** (Tailscales versleutelde relayserver) als rechtstreeks verkeer geblokkeerd is. |
| De MagicDNS-naam `studybox` werkt niet | MagicDNS staat uit of de DNS-cache is nog niet ververst. | Gebruik rechtstreeks het `100.x.y.z`-IP-adres, of zet MagicDNS aan in je Tailscale-console. |
| Tailscale valt weg zodra het scherm vergrendelt | Android-batterijoptimalisatie pauzeert de app op de achtergrond. | Zet batterijoptimalisatie voor Tailscale uit in de Android-instellingen. |
| Tailscale SSH blokkeert gewone SSH-sleutels | Tailscale SSH neemt de login op de `tailscale0`-interface over. | Gebruik `tailscale ssh user@host`, of zet Tailscale SSH uit als je gewone `sshd`-sleutels wil gebruiken. |

## Veiligheidsopmerkingen

!!! warning "Zet poort 22 niet open op je router"
    Dankzij Tailscale hoef je SSH nooit bloot te stellen aan het publieke internet. Laat port forwarding op je router uitstaan.

- Houd Tailscale bijgewerkt via je pakketbeheerder of `sudo tailscale update`.
- Gebruik Tailscale-ACL's zodra je een tailnet met anderen deelt.
- Vergrendel je gsm met pincode of biometrie: een verbonden gsm heeft toegang tot `studybox`.
- Gebruik in scripts liefst het `100.x.y.z`-IP-adres zodat DNS-vertraging geen fouten veroorzaakt.

## Verder lezen

- [Mullvad VPN and Tailscale](../linux/mullvad-and-tailscale.md): los geblokkeerde antwoorden en opstartproblemen op wanneer Mullvad naast Tailscale draait.
- [Termux](termux.md): stel SSH-sleutels en mobiele keepalives in op Android.
- [Veiligheidsgrenzen](../safety/boundaries.md): heldere afspraken over wat op je gsm hoort en wat op je laptop blijft.

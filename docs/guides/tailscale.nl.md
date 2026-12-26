---
title: Je computer bereiken met Tailscale op Android
description: Verbind je gsm en computer via een privénetwerk, controleer waar je bent ingelogd en open een lokale webpagina met tailscale serve.
lang: nl
translation_key: guide-tailscale
---

# Je computer bereiken met Tailscale op Android { #tailscale }

Onderweg een project op je computer nakijken met je Android-gsm? Meld je op beide toestellen met hetzelfde account aan bij Tailscale. Het verkeer tussen de toestellen is versleuteld, ook via mobiel internet. Je hoeft geen poort op je router open te zetten.

## Hoe weet je dat je verbonden bent? { #samenvatting-in-een-zin }

Met SSH (Secure Shell) open je op afstand een terminal. Controleer de gebruikersnaam en de computernaam om te zien waar je opdrachten uitvoert. In de voorbeelden heet de computer `studybox` en de gsm `student-phone`.

## Hoe vindt je gsm je computer? { #wat-het-doet }

Tailscale draait op elk toestel op de achtergrond. Samen vormen de toestellen een virtueel privénetwerk (VPN), een *tailnet*. In zo’n netwerk kunnen de toestellen onderling verbinding maken. WireGuard versleutelt het verkeer van toestel tot toestel. Elk toestel krijgt een vast adres zoals `100.x.y.z`. Schakel je **MagicDNS** in, dan kun je ook een korte toestelnaam gebruiken. Een publiek of vast internetadres is niet nodig.

## Wanneer je het gebruikt

- **SSH op afstand:** Verbind vanaf je gsm, een tweede laptop of een VM met `studybox`.
- **Git en bestanden synchroniseren:** Haal wijzigingen op of stuur je commits door vanaf een ander toestel.
- **Lokale web-UI's veilig bereiken:** Open een lokale devserver of agent-interface via `tailscale serve` zonder die aan het publieke internet bloot te stellen.
- **Een `tmux`-sessie hervatten.** Laat builds of coding agents op `studybox` doorlopen en volg ze op via je gsm.
- **Geen port forwarding:** Poort 22 blijft netjes dicht op je router.

Zitten beide toestellen op hetzelfde vertrouwde thuisnetwerk, dan kan je Tailscale gerust overslaan. Het blijft wel handig zodra je op 4G/5G of schoolwifi overschakelt.

## Wat je nodig hebt

- Een computer met Linux, macOS of Windows met Ubuntu in het Windows-subsysteem voor Linux (WSL 2) (`studybox`).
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

<span id="course-wsl"></span>

**Voor de cursus.** Bij de [opstelling voor studenten](../getting-started/student-setup.md) meld je je met je gsm aan op Ubuntu in WSL 2. Verbreek de Tailscale-verbinding van Windows. Gebruik de Linux-installatie hierboven in Ubuntu met `systemd` en voer vóór stap 2 `sudo systemctl enable --now tailscaled` uit. Gebruik het adres, de account en de SSH-server van Ubuntu. Laat Ubuntu open. Voor toegang tot Windows zelf raadt [Tailscale alleen de Windows-app aan](https://tailscale.com/docs/install/windows/wsl2) [EN]. [Download de app](https://tailscale.com/download) [EN].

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

Maak na de [instelling van Termux](termux.md) verbinding vanaf je gsm. Voer de overige opdrachten uit na het aanmelden.

```bash
ssh studybox
whoami
hostname
tailscale status
```

`whoami` en `hostname` bevestigen meteen dat je commando's op `studybox` draaien en niet lokaal op je gsm.

## Lokale web-UI's veilig beschikbaar maken (`127.0.0.1` + `tailscale serve`) { #loopback-hardening }

Bind een lokale agent-UI of devserver nooit aan `0.0.0.0` en zet geen routerpoorten open om hem op je gsm te kunnen bekijken. Bind strikt aan loopback (`127.0.0.1`), bescherm de toegang met een wachtwoord in een `0600`-bestand plus `UMask=0077` (zodat nieuwe bestanden alleen lees- en schrijfrechten voor je eigen gebruiker krijgen), en laat `tailscale serve` het verkeer uitsluitend binnen je versleutelde tailnet doorsturen.

### 1. Laat de service enkel op loopback luisteren

Test met een alleen-lezen statuspagina via [rclone serve http](https://rclone.org/commands/rclone_serve_http/) [EN] op Linux met Bash, systemd, `ss` en `curl`. De server gebruikt `RCLONE_USER` en `RCLONE_PASS` voor HTTP Basic-aanmelding. Volg voor andere toepassingen hun eigen documentatie. Gebruik een nieuwe testmap en een uniek wachtwoord uit je wachtwoordbeheerder. Kies voor dit bestandsformaat alleen letters en cijfers. Hou het bestand privé en buiten de gedeelde map.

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

Bewaar deze service als `~/.config/systemd/user/local-ui.service`.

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

Controleer het pad met `command -v rclone` en pas het zo nodig aan. Wacht na het starten tot de dienst luistert. Ga alleen verder als je uitsluitend `127.0.0.1:4096` ziet, een anonieme aanvraag **401** oplevert en je met het juiste wachtwoord **200** krijgt. Stop bij vrije toegang, een omleiding, een geweigerde verbinding of een time-out.

```bash
systemctl --user daemon-reload
systemctl --user enable --now local-ui.service
systemctl --user restart local-ui.service
```

### 2. Stuur alleen binnen je tailnet door (geen Funnel)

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

Wacht op HTTPS voor je aanmeldt. Open het getoonde adres op je gsm in een privévenster. Je krijgt eerst een wachtwoordvraag en daarna `Ready`. Laat Funnel uit. Controleer wie toegang heeft en stop deze aparte dienst met `tailscale serve --https=443 off`.

## Veelvoorkomende problemen en oplossingen

| Symptoom | Waarschijnlijke oorzaak | Oplossing |
|---|---|---|
| `tailscale up` blijft hangen of zegt `NeedsLogin` | Een captive portal, andere VPN of firewall blokkeert de aanmeldservers. | Rond de login af in een browser, of draai `sudo tailscale up --operator=$USER` en open de link op een ander toestel. |
| Toestellen zien elkaar niet in `tailscale status` | Aangemeld met verschillende Tailscale-accounts. | Meld je af op je gsm en meld opnieuw aan met exact hetzelfde account. |
| `ssh` faalt met `Connection refused` of `Connection timed out` | SSH-server draait niet, lokale firewall blokkeert poort 22, of Mullvad VPN blokkeert antwoorden. | Controleer de SSH-dienst en toegangsregels en [bekijk de routes](../linux/mullvad-and-tailscale.md#route-check). |
| `ping` | Een geblokkeerd pingantwoord kan een werkende verbinding verbergen. | Test SSH apart. Kijk eerst de toegangsregels na. |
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

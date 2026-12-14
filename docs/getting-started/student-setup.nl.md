---
title: Studentenopstelling
description: Bouw een veilige, mobielvriendelijke werkplek met SSH, Tailscale, tmux, Termux, ProjectState en StudyState.
lang: nl
translation_key: student-setup
---

# Studentenopstelling

Bouw een veilige, mobielvriendelijke werkplek om te leren en te ontwikkelen met AI-codingagents.

## Wat je gaat opzetten

- Een Linux-, macOS- of WSL-host met SSH en Git.
- Een privé Tailscale-netwerk (een versleutelde WireGuard mesh-VPN) zodat je gsm je computer bereikt zonder open routerpoorten.
- Standaard `tmux` voor blijvende terminalsessies die SSH-onderbrekingen en slaapstand overleven.
- Termux op Android als lichte mobiele SSH-client.
- `ProjectState` en `StudyState` om project- en studiestatus rechtstreeks in je Git-repository bij te houden.

## Voordat je begint

Je hebt nodig:

- Een computer met Linux, macOS of WSL (verderop in deze gids gebruiken we `studybox` als voorbeeldnaam voor die machine).
- Een Android-gsm (optioneel als je enkel op een laptop werkt).
- Een GitHub- of GitLab-account, een gratis Tailscale-account en (voor stap 4) een API-sleutel of abonnement bij een AI-aanbieder naar keuze (of een lokaal model).
- Ongeveer 45 minuten voor de eerste opstelling.

!!! warning "Zet SSH nooit open op het publieke internet"
    Gebruik Tailscale of je eigen lokale netwerk. Forward nooit poort 22 op je router voor deze opstelling.

## 1. Installeer Git, SSH en `tmux` op je host

### Debian / Ubuntu / WSL

```bash
sudo apt update
sudo apt install -y git openssh-server curl tmux
sudo systemctl enable --now ssh || true
```

!!! tip "WSL zonder systemd"
    Is `systemctl` niet beschikbaar in je WSL-omgeving, start SSH dan met `sudo service ssh start`.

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

```bash
xcode-select --install
brew install tmux
```

Schakel daarna **Remote Login** in via Systeeminstellingen als je SSH-toegang wil.

## 2. Installeer Tailscale

### Linux

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```

### macOS

Installeer de Tailscale-app via de Mac App Store of via Homebrew (`brew install --cask tailscale`), open de app en meld je aan.

### Windows / WSL

Installeer Tailscale voor Windows via [tailscale.com/download](https://tailscale.com/download) (aanbevolen, zodat zowel Windows als WSL via hetzelfde tailnet werken), of draai het Linux-script hierboven binnen WSL2 (Windows Subsystem for Linux 2) als `systemd` actief is.

Controleer de verbinding en noteer je `100.x.y.z`-adres:

```bash
tailscale status
tailscale ip -4
```

Optioneel kan je Tailscale SSH inschakelen op Linux als je tailnet-beleid dat toelaat:

```bash
sudo tailscale up --ssh
```

## 3. Start een blijvende `tmux`-werkruimte

Met `tmux` blijven builds, shells en codingagents gewoon doorlopen wanneer je terminal sluit of je gsm wisselt tussen wifi en 4G.

Maak eerst een projectmap aan met Git en start daarin een benoemde sessie:

```bash
mkdir -p ~/Projects/mijn-project
cd ~/Projects/mijn-project
git init
tmux new -s werk
```

Handige `tmux`-sneltoetsen:

- Loskoppelen zonder iets te stoppen: `Ctrl+B`, daarna `d`.
- Scherm verticaal splitsen: `Ctrl+B`, daarna `%`.
- Wisselen tussen panelen: `Ctrl+B`, daarna pijltjestoetsen.
- Later terug aankoppelen vanaf laptop of gsm: `tmux attach -t werk`.
- Lopende sessies tonen: `tmux ls`.

## 4. Installeer een coding agent

Voorbeeld met OpenCode:

```bash
curl -fsSL https://opencode.ai/install | bash
```

Start de agent in een van je `tmux`-panelen:

```bash
cd ~/Projects/mijn-project
opencode
```

## 5. Stel Termux in op Android

Installeer:

- Tailscale via Google Play of de downloadpagina van Tailscale.
- Termux via **F-Droid** (de Play Store-versie is sterk verouderd).

Open Termux en installeer SSH, Git en Nano:

```bash
pkg update && pkg upgrade -y
pkg install -y openssh git nano
```

Test SSH naar je host met je eigen Linux/macOS-gebruikersnaam en Tailscale-IP (of de **MagicDNS**-naam van je toestel, Tailscales ingebouwde toestel-DNS; vervang `studybox` door jouw toestelnaam):

```bash
ssh gebruikersnaam@studybox     # vervang studybox door jouw MagicDNS-naam
# of
ssh gebruikersnaam@100.x.y.z    # vervang door jouw Tailscale-IP uit stap 2
```

## 6. Maak een stabiele mobiele SSH-config

Maak `~/.ssh/config` aan in Termux met keepalives zodat een netwerkwissel je sessie niet bevriest:

```bash
mkdir -p ~/.ssh
nano ~/.ssh/config
```

```sshconfig
Host studybox
  HostName studybox
  User jouw-linux-gebruiker
  ServerAliveInterval 30
  ServerAliveCountMax 3
```

Zet de rechten strak en verbind:

```bash
chmod 700 ~/.ssh && chmod 600 ~/.ssh/config
ssh studybox
```

## 7. Open je `tmux`-sessie vanaf je gsm

```bash
ssh studybox
tmux attach -t werk
```

Je ziet nu exact dezelfde sessie als op je laptop. Druk op `Ctrl+B` en daarna `d` om netjes los te koppelen.

!!! tip "Gebruik je gsm enkel voor korte checks"
    Ideaal om te zien of een agent klaar is, `git status` te lezen of één kleine vervolgstap goed te keuren. Grote diffs, merges en beveiligingsbeslissingen horen op een laptop.

## 8. Voeg `ProjectState` of `StudyState` toe aan je repo

Verspreid je voortgang niet over losse chatvensters, maar bewaar ze in vier vaste platte bestanden onder Git in de root van je repository:

**Voor softwareprojecten ([ProjectState](../workflows/projectstate.md)):**

```text
mijn-project/
  PROJECT.md          # Doel, scope en wat buiten scope valt
  STATE.yaml          # Huidige stap, status, blokkades, volgende actie
  AGENTS.md           # Reporegels en verificatiecommando's
  evidence/           # Bewijzen en echte commando-uitvoer
```

**Voor vakken en examenvoorbereiding ([StudyState](../workflows/studystate.md)):**

```text
mijn-vak/
  PROJECT.md                 # Vakinhoud, leerdoelen en examendatum
  state/STUDYSTATE_MODE.yaml # Scheidt de publieke mal van je eigen studierepo
  state/SKILL_MAP.yaml       # Onderwerpen, vaardigheden en beheersingsstatus
  reviews/REVIEW_STATE.yaml  # FSRS-5-herhaaldata en intervallen
  AGENTS.md                  # Regels voor de AI-tutor (geen antwoorden weggeven voordat je zelf probeert)
  evidence/                  # Gedateerde oefenchecks en labobewijzen
```

Basisregel: elke nieuwe agentsessie leest eerst `PROJECT.md`, `STATE.yaml` (of `state/SKILL_MAP.yaml` en `reviews/REVIEW_STATE.yaml` in `StudyState`) en `AGENTS.md`, en werkt de status plus `evidence/` bij voordat ze iets als klaar meldt.

## 9. Eerste volledige praktijkopdracht

Toon aan dat je een taak met een coding agent veilig kan starten, controleren en afronden:

1. Screenshot of log van een `tmux`-sessie met je agent en een aparte shell naast elkaar.
2. Uitvoer van `git status --short` en `git diff --stat` die aantoont dat enkel de afgesproken bestanden gewijzigd zijn.
3. Bijgewerkte `STATE.yaml` met de afgeronde stap en volgende actie.
4. Eén concreet bewijsbestand in `evidence/` (exact gedraaid commando + echte uitvoer).
5. Kort antwoord: wat is de bron van waarheid in je repository?
6. Kort antwoord: waarom is "de agent zei dat het gelukt is" geen geldig bewijs?

## Verder lezen

- [Tailscale](../guides/tailscale.md) en [Termux](../guides/termux.md) voor `tailscale serve`, loopback-beveiliging en SSH-sleutels.
- [ProjectState](../workflows/projectstate.md) en [StudyState](../workflows/studystate.md) voor volledige schema's en voorbeelden.
- [Mullvad VPN and Tailscale](../linux/mullvad-and-tailscale.md) als je een commerciële VPN naast Tailscale gebruikt.
- [Hands-On Labs & Checklists](../teaching/hands-on-labs-and-checklists.md) en [Classroom AI Toolkit](../teaching/classroom-ai-toolkit.md) voor lesmateriaal.
- [Veiligheidsgrenzen](../safety/boundaries.md) voordat je een agent aan echte code laat werken.

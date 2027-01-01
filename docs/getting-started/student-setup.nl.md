---
title: Je computer instellen voor de les
description: Stel je computer in om met een AI-assistent te programmeren. Met Tailscale en Termux kun je ook vanaf je Android-gsm verder werken.
lang: nl
translation_key: student-setup
---

# Je computer instellen voor de les { #studentenopstelling }

Met `tmux` blijft je programmeerassistent in een aparte terminalsessie draaien. Zo kun je de terminal sluiten en later in dezelfde sessie verder werken. Met een Android-gsm kun je ook onderweg nagaan of de opdracht klaar is. Reken op **45 minuten** om alles in te stellen.

## Wat stel je in? { #wat-je-gaat-opzetten }

- Op Linux, macOS of Windows met Ubuntu in het Windows-subsysteem voor Linux (WSL 2) gebruik je Git om wijzigingen bij te houden en SSH (Secure Shell) om op afstand in te loggen.
- Tailscale verbindt je toestellen via een privénetwerk en versleutelt het verkeer met WireGuard. Je hoeft geen poorten op je router open te zetten.
- Met `tmux` blijft de terminalsessie op je computer staan. Je kunt ze hervatten als de verbinding wegvalt of je computer uit de slaapstand komt.
- Met de Android-app Termux log je via SSH in op je computer.
- Met `ProjectState` hou je bij hoe ver je staat met je project. Met `StudyState` plan je wanneer je de leerstof herhaalt. Beide gebruiken tekstbestanden in Git.

## Voordat je begint

Kies wat je nodig hebt. Je kan de hele oefening op één computer doen.

- **Op je computer.** Gebruik Linux, macOS of Ubuntu in WSL 2 op Windows. Voor een lokale versiegeschiedenis met Git heb je geen account bij GitHub of GitLab nodig.
- **Voor stap 4.** Gebruik een lokaal model dat al beschikbaar is in OpenCode of maak verbinding met een AI-aanbieder. Voor een model bij een aanbieder heb je soms een account of toegangssleutel nodig. Het gebruik kan geld kosten.
- **Voor toegang met je gsm.** Gebruik een Android-gsm en meld je op beide toestellen aan bij Tailscale. Werk je alleen op je computer? Dan mag je de aanmelding op afstand, stap 2 en de stappen 5 tot en met 7 overslaan.

!!! warning "Zet SSH nooit open op het publieke internet"
    Gebruik Tailscale of je eigen lokale netwerk. Stel op je router geen poortdoorschakeling in voor poort 22.

## 1. Installeer Git, SSH en `tmux` op je host

Werk je alleen op je computer? Installeer Git, `curl` en `tmux` voor je systeem. Sla de SSH-server over, ook de opdrachten die de server starten en controleren. Ga daarna naar stap 3. De volledige opdrachten hieronder voorzien ook de toegang met je gsm.

### Windows met Ubuntu in WSL 2

Gebruik voor SSH (Secure Shell, een terminal op afstand), Tailscale en `tmux` dezelfde Ubuntu-installatie in het Windows-subsysteem voor Linux (WSL). Controleer in PowerShell met `wsl -l -v` of bij Ubuntu versie 2 staat. Voer in Ubuntu `ps -p 1 -o comm=` uit. Staat er `systemd`? Ga dan verder.

Volg anders [de uitleg van Microsoft over systemd](https://learn.microsoft.com/en-us/windows/wsl/systemd) `[EN]`. Open in Ubuntu `sudo nano /etc/wsl.conf` en zet `systemd=true` onder `[boot]`. Sla je werk in alle WSL-sessies op en voer in PowerShell `wsl --shutdown` uit. Open Ubuntu opnieuw en herhaal de controle. Laat Ubuntu open en zorg dat je computer wakker blijft tijdens de test met je gsm.

### Debian / Ubuntu / WSL 2

```bash
sudo apt update
sudo apt install -y git openssh-server curl tmux
sudo systemctl enable --now ssh
systemctl is-active ssh
```

Ga pas verder als het laatste commando `active` toont. Op Fedora en Arch heet de dienst `sshd`.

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

Voer `xcode-select --install` uit en voltooi de installatie. Installeer [Homebrew](https://brew.sh/) `[EN]` en voer daarna `brew install tmux` uit. Zet in Systeeminstellingen **Extern inloggen** aan voor je account om vanaf je gsm te verbinden.

## 2. Installeer Tailscale

### Linux / WSL 2

Voer op Windows deze opdrachten **in Ubuntu** uit. Laat Tailscale op Windows zelf uitgeschakeld. Twee actieve clients kunnen de verbinding verstoren. Zie [Tailscale in WSL 2](https://tailscale.com/docs/install/windows/wsl2) `[EN]`.

Je gsm maakt verbinding met de SSH-server in Ubuntu. Het adres van Windows stuurt je aanmelding niet vanzelf door naar Ubuntu. Volg de [netwerkinstellingen van de cursus](../guides/tailscale.md#course-wsl) en laat deze Ubuntu-sessie open.

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo systemctl enable --now tailscaled
sudo tailscale up
tailscale status
tailscale ip -4
whoami
```

Meld je aan zodra dat gevraagd wordt. Noteer de laatste twee resultaten voor stap 5 en 6. Gebruik in WSL 2 het adres en de gebruikersnaam van Ubuntu.

### macOS

Installeer [Tailscale](https://tailscale.com/download) `[EN]`, open de app en meld je aan. Noteer het Tailscale-adres van de Mac (`100.x.y.z`) in de app. Voer in Terminal `whoami` uit voor de gebruikersnaam.

## 3. Start een blijvende `tmux`-werkruimte

Met `tmux` blijven je opdrachten en je programmeerassistent doorlopen wanneer je terminal sluit of je gsm wisselt tussen wifi en 4G.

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

Dit voorbeeld gebruikt **OpenCode**, een programmeerassistent in de terminal. Werk je al met een andere assistent in de terminal? Open die dan in je `tmux`-sessie en kijk welk model je gebruikt.

Volg voor OpenCode de [installatiestappen voor je computer](https://opencode.ai/docs/) `[EN]`. Gebruik onder Windows de Linux-opdrachten in Ubuntu. Open na de installatie een nieuw terminalpaneel, zodat het programma gevonden wordt. Controleer waar het staat en start het op.

```bash
cd ~/Projects/mijn-project
command -v opencode && opencode
```

Kies het model voor je de assistent een taak geeft.

- **Lokaal model.** Draait [Ollama met een beschikbaar model](https://opencode.ai/docs/providers/#ollama) `[EN]` op je computer? Open `/models` en kies daar het model onder Ollama. Je hebt hiervoor geen cloudaccount nodig. Ontbreekt het model? Controleer of Ollama op dezelfde computer draait en of je een model hebt gedownload dat tekst kan schrijven.
- **Model bij een aanbieder.** Kies de aanbieder met `/connect` en volg de aanmeldinstructies. Kies daarna het model met `/models`. Kijk eerst na wat een opdracht kost.

Probeer het uit in de lege oefenmap. Vraag “In welke map werken we? Toon het pad en laat de bestanden ongemoeid.” Voer in een ander paneel in dezelfde map `pwd` uit. Vergelijk de paden. Verschillen ze? Open dan eerst de juiste map voor je iets laat wijzigen.

## 5. Stel Termux in op Android

Verbind de Tailscale-app op Android met **hetzelfde account als in stap 2**. Controleer of je computer online is. Installeer [Termux](https://f-droid.org/packages/com.termux/) `[EN]` en voer daarin deze opdrachten uit.

```bash
pkg update && pkg upgrade -y
pkg install -y openssh git nano
```

Volg de [uitleg over de sleutel op je gsm](../guides/termux.md) tot en met de controle van de publieke sleutel. Vervang `alex` en `100.x.y.z` door de resultaten uit stap 2. Vergelijk de vingerafdruk van de server voor je bevestigt.

```bash
ssh -i ~/.ssh/study_phone -o IdentitiesOnly=yes alex@100.x.y.z
```

Controleer na het aanmelden met `whoami` de gebruikersnaam. **Typ `exit` om terug te keren naar Termux** voor je de instellingen van je gsm aanpast.

## 6. Maak een stabiele mobiele SSH-config

Open in Termux de SSH-instellingen. Voeg het blok hieronder toe en vervang dezelfde twee waarden als in stap 5. Sla op en sluit Nano.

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

## 7. Open je `tmux`-sessie vanaf je gsm

Verbind vanuit Termux via je nieuwe snelkoppeling.

```bash
ssh studybox
```

Voer na het aanmelden op de computer dit commando uit.

Controleer `whoami`, `hostname` en `tmux ls`. Je verwacht je eigen account, de computer uit stap 2 en de sessie `werk`. Ontbreekt die, kijk dan eerst na waar en onder welke naam je aangemeld bent.

```bash
tmux attach -t werk
```

Druk op `Ctrl+B` en daarna op `d` om los te koppelen. Typ `exit` om de verbinding te sluiten.

!!! tip "Gebruik je gsm enkel voor korte checks"
    Ideaal om te zien of een agent klaar is, `git status` te lezen of één kleine vervolgstap goed te keuren. Grote diffs, merges en beveiligingsbeslissingen horen op een laptop.

## 8. Voeg `ProjectState` of `StudyState` toe aan je repo

Bewaar je voortgang in gewone tekstbestanden in de hoofdmap van je project. Kies hieronder de indeling voor je softwareproject of je studieplan. Git houdt de wijzigingen bij.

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

Laat de assistent bij elk nieuw gesprek eerst `PROJECT.md`, `STATE.yaml` en `AGENTS.md` lezen. Voor `StudyState` gebruik je `state/SKILL_MAP.yaml` en `reviews/REVIEW_STATE.yaml` in plaats van `STATE.yaml`. Kijk zelf na wat er veranderd is. Bewaar de uitkomst van je controle in `evidence/` en werk de stand van zaken bij.

## 9. Eerste volledige praktijkopdracht

Nog geen oefentaak? [Herstel in 30 minuten een importprogramma](../workflows/templates-and-checklists.md#eerste-ai-ondersteunde-project-van-30-minuten-oefening-in-5-stappen) in een lege map met Bash en Python 3.11 of hoger. Voer `python3 check.py` uit voor en na je aanpassing. Voer de fout opnieuw in en kijk of de test mislukt. Herstel de fout, bewaar de uitvoer en noteer hoe iemand anders de test kan herhalen. Keer daarna terug naar de checklist hieronder.

Toon aan dat je een taak met een coding agent veilig kan starten, controleren en afronden:

1. Screenshot of log van een `tmux`-sessie met je agent en een aparte shell naast elkaar.
2. Uitvoer van `git status --short` en `git diff --stat` die aantoont dat enkel de afgesproken bestanden gewijzigd zijn.
3. Toon voor ProjectState de afgeronde taak en de volgende stap in `STATE.yaml`. Toon voor StudyState de bijgewerkte vaardigheid in `state/SKILL_MAP.yaml` en de volgende herhaling in `reviews/REVIEW_STATE.yaml`.
4. Eén concreet bewijsbestand in `evidence/` (exact gedraaid commando + echte uitvoer).
5. Kort antwoord: wat is de bron van waarheid in je repository?
6. Kort antwoord: waarom is "de agent zei dat het gelukt is" geen geldig bewijs?

## Verder lezen

- [Tailscale](../guides/tailscale.md) en [Termux](../guides/termux.md) voor `tailscale serve`, loopback-beveiliging en SSH-sleutels.
- [ProjectState](../workflows/projectstate.md) en [StudyState](../workflows/studystate.md) voor volledige schema's en voorbeelden.
- [Mullvad VPN and Tailscale](../linux/mullvad-and-tailscale.md) als je een commerciële VPN naast Tailscale gebruikt.
- [Hands-On Labs & Checklists](../teaching/hands-on-labs-and-checklists.md) en [Classroom AI Toolkit](../teaching/classroom-ai-toolkit.md) voor lesmateriaal.
- [Veiligheidsgrenzen](../safety/boundaries.md) voordat je een agent aan echte code laat werken.

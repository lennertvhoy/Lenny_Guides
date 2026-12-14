---
title: Termux
description: Maak van je Android-gsm een lichte Linux-terminal met SSH-keepalives voor snelle statuschecks, Git-inspectie en tmux-sessies onderweg.
lang: nl
translation_key: guide-termux
---

# Termux

## Samenvatting in één zin

Termux maakt van je Android-gsm een kleine Linux-terminal, zodat je onderweg via SSH op je studiemachine kan inloggen, terug kan aankoppelen aan `tmux` en snel Git-repositories kan nakijken.

## Wat het doet

Termux biedt een echte Linux-commandoregel op Android:

- `ssh` om in te loggen op je computer of server.
- `git` om repositories te bekijken, wijzigingen op te halen en statusbestanden te lezen.
- `nano` voor een snelle kleine aanpassing.
- Standaard Unix-commando's (`ls`, `cd`, `cat`, `grep`) zodat je gewone terminalgewoontes blijven werken.

Het vervangt geen laptop of IDE, maar het voorkomt dat je vastloopt wanneer je alleen je gsm bij je hebt.

## Wanneer je het gebruikt

Gebruik Termux voor korte, veilige checks weg van je bureau:

- `git status` of `git log` draaien in `~/Projects/mijn-project`.
- Terug aankoppelen aan een `tmux`-sessie om te zien of een lange build klaar is.
- Korte logs of configuratiebestanden nakijken.
- Eén afgebakende vervolgstap goedkeuren.

Laat grote diffs, merges, beveiligingsbeslissingen en pakketinstallaties voor een echt toetsenbord en scherm.

## Wat je nodig hebt

- Een Android-gsm of -tablet (`student-phone`).
- Termux geïnstalleerd via **F-Droid** (de Google Play-versie wordt niet meer bijgewerkt).
- Je computer (`studybox`) bereikbaar via LAN of [Tailscale](tailscale.md) (een privé WireGuard mesh-VPN), met SSH ingeschakeld.
- Ongeveer 15 minuten voor de eerste installatie.

## Installeren en controleren

1. Installeer Termux via [F-Droid](https://f-droid.org/packages/com.termux/).
2. Werk pakketten bij en installeer OpenSSH, Git en Nano:

   ```bash
   pkg update && pkg upgrade -y
   pkg install -y openssh git nano
   ```

3. Controleer dat elke tool een versienummer teruggeeft:

   ```bash
   ssh -V
   git --version
   nano --version
   ```

## Je eerste echte workflow

### 1. Maak een SSH-sleutel aan

Genereer een eigen sleutelpaar op je gsm (of kopieer een bestaande privésleutel naar `~/.ssh/`):

```bash
ssh-keygen -t ed25519 -C "<gebruikersnaam>@student-phone"
ssh-copy-id <gebruikersnaam>@100.x.y.z
```

Gebruik je geen wachtwoordlogin op `studybox`, bekijk de publieke sleutel dan met `cat ~/.ssh/id_ed25519.pub` en voeg die regel handmatig toe aan `~/.ssh/authorized_keys` op `studybox` (met `chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys` op de host).

### 2. Stel mobiele SSH-keepalives in (`~/.ssh/config`)

Mobiele netwerken en schakelen tussen wifi en 4G/5G breken inactieve TCP-verbindingen zonder foutmelding af. Met `ServerAliveInterval` en `ServerAliveCountMax` in `~/.ssh/config` blijft je sessie actief of sluit ze proper af zonder vast te lopen:

```sshconfig
Host studybox
  HostName 100.x.y.z
  User <gebruikersnaam>
  ServerAliveInterval 30
  ServerAliveCountMax 3
```

Zet de bestandsrechten meteen strak:

```bash
chmod 700 ~/.ssh
chmod 600 ~/.ssh/config ~/.ssh/id_ed25519
```

### 3. Verbind en controleer je project

```bash
ssh studybox
cd ~/Projects/mijn-project
git status
```

Draaien er achtergrondtaken of agents in `tmux` op `studybox`, koppel dan terug aan met `tmux attach` en koppel weer los met `Ctrl+B` gevolgd door `d` voordat je `exit` typt.

## Veelvoorkomende problemen en oplossingen

| Symptoom | Oorzaak | Oplossing |
| --- | --- | --- |
| `ssh: command not found` | OpenSSH is niet geïnstalleerd. | Voer `pkg install -y openssh` uit. |
| `Connection refused` | SSH-server draait niet op `studybox`, of firewall blokkeert poort 22. | Controleer `sudo systemctl status sshd` op `studybox` en check of Tailscale actief is. |
| `Permission denied (publickey)` | Publieke sleutel ontbreekt op `studybox` of rechten op privésleutel staan te ruim. | Voeg de `.pub`-regel toe aan `~/.ssh/authorized_keys`; draai `chmod 600 ~/.ssh/id_ed25519` in Termux. |
| Termux bevriest of sluit bij wisselen van apps | Android-batterijoptimalisatie of oude Play Store-installatie. | Herinstalleer via F-Droid en schakel batterijoptimalisatie voor Termux uit. |
| SSH hangt na wissel tussen wifi en 4G/5G | NAT-sessie viel stil weg zonder keepalive-pakketten. | Voeg `ServerAliveInterval 30` en `ServerAliveCountMax 3` toe aan `~/.ssh/config`. |
| Speciale toetsen (`Ctrl`, `Esc`, `|`) typen lastig | Standaard schermtoetsenbord mist terminaltoetsen. | Gebruik de extra toetsenbalk van Termux bovenaan het toetsenbord of een programmeertoetsenbord. |

## Veiligheidsopmerkingen

!!! warning "Je gsm is voor korte checks"
    Grote diffs, sleutelbeheer en risicovolle acties horen thuis op je laptop.

- Bewaar SSH-privésleutels enkel op een versleutelde gsm met schermvergrendeling.
- Zet nooit wachtwoorden of API-sleutels in gewone notitie-apps.
- Verlies je je gsm, verwijder zijn sleutel dan meteen uit `~/.ssh/authorized_keys` op `studybox`.
- Verbind over [Tailscale](tailscale.md) in plaats van poort 22 open te zetten op publieke wifi.

## Verder lezen

- [Tailscale](tailscale.md): bereik `studybox` van overal en stel lokale web-UI's veilig beschikbaar via `tailscale serve`.
- [Studentenopstelling](../getting-started/student-setup.md): stel SSH, Git en `tmux` in op je hoofdmachine.
- [Veiligheidsgrenzen](../safety/boundaries.md): afspraken tussen snelle gsm-checks en echt werk op je laptop.

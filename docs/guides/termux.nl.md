---
title: Met Termux op Android inloggen op je computer
description: Maak een sleutel voor je gsm en gebruik SSH om een Git-project na te kijken of een terminalsessie te hervatten.
lang: nl
translation_key: guide-termux
---

# Met Termux op Android inloggen op je computer { #termux }

Is de compilatie al klaar? Met Termux, een terminalapp voor Android, kun je via SSH (Secure Shell) inloggen op je computer en je Git-project nakijken. Op je computer moet SSH aanstaan. Je moet hem kunnen bereiken via je lokale netwerk of via Tailscale, een privénetwerk voor je toestellen.

## Je sessie hervatten { #samenvatting-in-een-zin }

Na het inloggen voer je opdrachten uit op je computer. Start je daar een taak in `tmux`, dan blijft de terminalsessie open als je gsm de verbinding verliest. Log opnieuw in en hervat de sessie om het resultaat te bekijken.

## Welke programma’s gebruik je op je gsm? { #wat-het-doet }

In Termux werk je met dezelfde soort opdrachten als in een Linux-terminal.

- Met `ssh` log je in op je computer.
- Met `git` bekijk je repositories, haal je wijzigingen op en kijk je het werk van een teamgenoot na.
- Met `nano` breng je kleine wijzigingen aan.
- Ook vertrouwde Unix-opdrachten zoals `ls`, `cd`, `cat` en `grep` werken hier.

Wil je langer programmeren, gebruik dan een laptop met een volledige ontwikkelomgeving.

## Wanneer je het gebruikt

Gebruik Termux voor korte, veilige checks weg van je bureau:

- `git status` of `git log` draaien in `~/Projects/mijn-project`.
- Een `tmux`-sessie hervatten om te zien of een lange compilatie klaar is.
- Korte logs of configuratiebestanden nakijken.
- Eén afgebakende vervolgstap goedkeuren.

Laat grote diffs, merges, beveiligingsbeslissingen en pakketinstallaties voor een echt toetsenbord en scherm.

## Wat je nodig hebt

- Een Android-gsm of -tablet (`student-phone`).
- Termux geïnstalleerd via **F-Droid**.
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

Maak voor elke gsm een nieuw sleutelpaar voor Secure Shell (SSH). Kies een uniek label en een wachtzin. De privésleutel blijft op die gsm. Bestaat de bestandsnaam al, stop dan en kies overal een andere naam. Vervang `alex` en `100.x.y.z` door de gebruikersnaam en het adres van de computer waarop de SSH-server draait.

```bash
mkdir -p ~/.ssh && chmod 700 ~/.ssh
ssh-keygen -t ed25519 -f ~/.ssh/study_phone -C study-phone-01
ssh-keygen -lf ~/.ssh/study_phone.pub
```

Lees op de computer de vingerafdruk van de server met `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`. Vergelijk die met de Ed25519-vingerafdruk op je gsm voor je bevestigt. Kan je met een wachtwoord aanmelden, voer dan dit uit in Termux.

```bash
ssh-copy-id -i ~/.ssh/study_phone.pub alex@100.x.y.z
```

Lukt dat niet, toon dan op je gsm de publieke sleutel met `cat ~/.ssh/study_phone.pub`. Voer op de computer `mkdir -p ~/.ssh && chmod 700 ~/.ssh` uit. Voeg die ene publieke regel onderaan toe met `nano ~/.ssh/authorized_keys` en voer `chmod 600 ~/.ssh/authorized_keys` uit. Vergelijk de vingerafdruk van je gsm-sleutel met de uitvoer van `ssh-keygen -lf ~/.ssh/authorized_keys`. Noteer het label en de vingerafdruk.

### 2. Stel mobiele SSH-keepalives in (`~/.ssh/config`)

Mobiele netwerken en schakelen tussen wifi en 4G/5G breken inactieve TCP-verbindingen zonder foutmelding af. Met `ServerAliveInterval` en `ServerAliveCountMax` in `~/.ssh/config` blijft je sessie actief of sluit ze proper af zonder vast te lopen:

```sshconfig
Host studybox
  HostName 100.x.y.z
  User alex
  IdentityFile ~/.ssh/study_phone
  IdentitiesOnly yes
  ServerAliveInterval 30
  ServerAliveCountMax 3
```

Zet de bestandsrechten meteen strak:

```bash
chmod 700 ~/.ssh
chmod 600 ~/.ssh/config ~/.ssh/study_phone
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
| `Permission denied (publickey)` | Publieke sleutel ontbreekt op `studybox` of rechten op privésleutel staan te ruim. | Voeg de `.pub`-regel toe aan `~/.ssh/authorized_keys`; draai `chmod 600 ~/.ssh/study_phone` in Termux. |
| Termux bevriest of sluit bij wisselen van apps | Android-batterijoptimalisatie of oude Play Store-installatie. | Herinstalleer via F-Droid en schakel batterijoptimalisatie voor Termux uit. |
| SSH hangt na wissel tussen wifi en 4G/5G | NAT-sessie viel stil weg zonder keepalive-pakketten. | Voeg `ServerAliveInterval 30` en `ServerAliveCountMax 3` toe aan `~/.ssh/config`. |
| Speciale toetsen (`Ctrl`, `Esc`, `|`) typen lastig | Standaard schermtoetsenbord mist terminaltoetsen. | Gebruik de extra toetsenbalk van Termux bovenaan het toetsenbord of een programmeertoetsenbord. |

## Veiligheidsopmerkingen

!!! warning "Je gsm is voor korte checks"
    Grote diffs, sleutelbeheer en risicovolle acties horen thuis op je laptop.

- Bewaar SSH-privésleutels enkel op een versleutelde gsm met schermvergrendeling.
- Zet nooit wachtwoorden of API-sleutels in gewone notitie-apps.
- Gsm kwijt? Trek de netwerktoegang in en verwijder op elke computer alleen de publieke sleutel met de genoteerde vingerafdruk en het juiste label. Sluit bestaande sessies en test een tweede toestel.
- Verbind over [Tailscale](tailscale.md) in plaats van poort 22 open te zetten op publieke wifi.

## Verder lezen

- [Tailscale](tailscale.md): bereik `studybox` van overal en stel lokale web-UI's veilig beschikbaar via `tailscale serve`.
- [Studentenopstelling](../getting-started/student-setup.md): stel SSH, Git en `tmux` in op je hoofdmachine.
- [Veiligheidsgrenzen](../safety/boundaries.md): afspraken tussen snelle gsm-checks en echt werk op je laptop.

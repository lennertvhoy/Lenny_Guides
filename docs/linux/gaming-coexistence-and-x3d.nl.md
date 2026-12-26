---
title: Waarom hapert je game op Linux?
description: Meet hoelang je moet wachten als andere taken naar de schijf schrijven. Leer hoe je die taken tijdens het gamen kunt pauzeren.
lang: nl
---

# Waarom hapert je game op Linux? { #gaming-samenleven-linux-cgroup-isolatie }

Helpt het als je tijdens het gamen de schrijfsnelheid van andere programma’s beperkt? Op het bestandssysteem Btrfs kan een trager programma gegevens langer vergrendeld houden. Andere programma’s moeten dan wachten om iets op te slaan. Met een controlegroep (cgroup) kun je in Linux meerdere achtergrondtaken tegelijk pauzeren.

Vergelijk voor hetzelfde kleine bestand de **mediaan** (de middelste wachttijd) en de **langste wachttijd** bij het opslaan. Op dit systeem steeg de mediaan van **110–136 ms** zonder limiet naar **5,9–10,2 seconden** met limiet. Ook zonder limiet liep de wachttijd op tot 17,7 seconden.

!!! note "Testomgeving"
    De metingen hieronder zijn verzameld op Arch Linux met een NVMe Btrfs-rootpartitie, een **dual-CCD** AMD Ryzen 7900X3D (twee Core Complex Dies op één CPU-pakket: CCD0 met 3D V-Cache op kernen `0-5,12-17`; CCD1 met frequentiekernen `6-11,18-23`), een AMD Radeon RX 7800 XT en Hyprland (een Wayland-vensterbeheerder met tegels). De mechanismen rond cgroups, `io.max` en `systemd-oomd` gelden voor elke moderne Linux-desktop met systemd.

## Probleem

Een Linux-werkstation dat achtergrondbuilds, containers en desktop-pollers draait, botst op vier concrete manieren met latentiegevoelige fullscreen-apps:

1. **Lange wachttijden op Btrfs.** Met `io.max` kan een vertraagde schrijftaak een vergrendeling vasthouden die een andere taak nodig heeft. Dat kan verklaren waarom je lang wacht terwijl de schijf weinig doet. De meting alleen bewijst geen impasse.
2. **Onverwachte `systemd-oomd`-kills:** Op desktops met **zram** (gecomprimeerde swap in RAM) gaat de standaarddrempel `SwapUsedLimit=80%` van `systemd-oomd` tijdens lange sessies af en negeert `oom_score_adj` (de out-of-memory-prioriteitsscore van de kernel) en `ManagedOOMPreference` binnen gebruikerscgroups onder `app.slice`.
3. **Onafgeremde shell-pollers binnen `session.slice`:** CPU-limieten zetten op `app.slice` en `background.slice` mist widgets die door je windowmanager binnen `session.slice/wayland-wm@*.service` zijn gestart. Eén zwaar balkscript dat grote lokale databanken scant kan midden in een match threads en NVMe-lezingen verzadigen.
4. **Thread-migratie tussen CCD's op asymmetrische multi-CCD-CPU's:** Op asymmetrische X3D-chips waar maar één CCD 3D V-Cache draagt, drijven niet-vastgepinde gamethreads af naar de cacheloze CCD naast achtergrondbuilds.

## Wat in de praktijk werkt

Scheid interactieve latentie van achtergrondverwerking met plaatsing in `systemd`-slices, CPU-affiniteit en pauzering via bevriezing (`cgroup.freeze`), nooit met schijfbandbreedtelimieten (`io.max`).

```mermaid
flowchart TB
    subgraph Cgroups["Systemd Slice-isolatie"]
        GameSlice["game.slice (MemoryLow=4G)<br/>Uitgesloten van app.slice oomd-bewaking"] --> FG["Voorgrond- / V-Cache-kernen"]
        SessionWM["session.slice -> Compositor & Xwayland<br/>(Onbegrensd, niet afgeknepen)"] --> FG
        SessionKids["session.slice -> Balkwidgets & scripts<br/>(Weggepind van voorgrondkernen)"] --> BG["Achtergrondkernen"]
        BgSlices["system.slice / app.slice / background.slice<br/>(AllowedCPUs + CPUQuota + cgroup.freeze)"] --> BG
    end
```

### Waarom `io.max` faalt op Btrfs (en wat het vervangt)

Gemeten op een NVMe Btrfs-root terwijl identieke achtergrondschrijfoperaties van containers draaiden naast een onbegrensde synchrone schrijfprobe van 4 KiB:

| Schijfbeleid op de achtergrond | Onbegrensde 4 KiB-schrijfoperatie (mediaan) | Ergste hapering | Waargenomen schijf-`%util` |
|---|---|---|---|
| Geen achtergrondbelasting | 9 ms | 11–41 ms | 5% |
| Afgeknepen via `io.max` (`40M`) | 5.900–10.200 ms | 9.400–10.200 ms | 5–39% (geblokkeerd op Btrfs-locks) |
| Onbegrensde achtergrond-I/O | 110–136 ms | 9,9–17,7 s (één keer per commit) | 93–99% |

Herhaal dezelfde synchrone schrijfactie met dezelfde gegevens en achtergrondtaak. Wijzig telkens één instelling. Vergelijk de mediaan en de langste wachttijd met de meting in rust. Aan een lage schijfbelasting zie je niet of een taak op een vergrendeld bestand wacht.

### Structurele `systemd-oomd`-bescherming via `game.slice`

Controleer met `oomctl` welke bovenliggende groepen bewaakt worden. Een groep naast `app.slice` valt buiten de bewaking van die ene groep. Een gemeenschappelijke bovenliggende groep kan beide bewaken. De grens van 95% hieronder was een lokale keuze.

### `session.slice` isoleren zonder de compositor af te knijpen

Zet nooit een `CPUQuota` op `wayland-wm@*.service`. Pin in plaats daarvan kindscripts binnen de cgroup van de compositor (alles behalve de compositor en `Xwayland`) vast op achtergrondkernen zodat onderliggende processen automatisch achtergrondaffiniteit overnemen.

## Configuratie en commando's

### 1. Delegeer `cpuset`, `io` en `memory` naar de user manager

Maak `/etc/systemd/system/user@<uid>.service.d/60-delegation.conf`:

```ini
[Service]
Delegate=cpu cpuset io memory pids
```

Pas dit netjes toe zonder je grafische sessie te doden (draai nooit `systemctl restart user@<uid>.service` binnen Wayland):

```bash
sudo systemctl daemon-reload
systemctl --user daemon-reexec
```

### 2. Configureer `systemd-oomd` en `game.slice`

Verhoog het zram-swapvangnet in `/etc/systemd/oomd.conf.d/30-swap-backstop.conf`:

```ini
[OOM]
SwapUsedLimit=95%
```

Maak `~/.config/systemd/user/game.slice.d/50-game-protect.conf` aan (zet geen `ManagedOOMSwap=continue`; de uitzondering komt van de plaatsing buiten `app.slice`):

```ini
[Slice]
MemoryLow=4G
```

Zet `MemoryLow=8G` op de bovenliggende units zodat geheugenbescherming van de kernel doorwerkt tot in `game.slice` (bijvoorbeeld via `sudo systemctl edit user.slice`, `user-<uid>.slice` en `user@<uid>.service`, met onder `[Slice]` of `[Service]` de regel `MemoryLow=8G`).

Plak deze regel vervolgens in **Steam -> Game Properties -> General -> Launch Options** (waar Steam `%command%` vervangt door het uitvoerbare spelbestand; plak `%command%` niet rechtstreeks in bash):

```text
systemd-run --user --scope --slice=game.slice %command%
```

Om achtergrond-userslices weg te pinnen van je voorgrondkernen, voeg je `AllowedCPUs=<achtergrondkernen>` toe onder `[Slice]` in `~/.config/systemd/user/background.slice.d/50-cpus.conf` (en eventueel hetzelfde voor `app.slice`).

Controleer actieve `oomd`-instellingen en bevestig dat er geen `io.max`-limieten meer actief zijn:

```bash
oomctl
grep -r . /sys/fs/cgroup --include=io.max 2>/dev/null | grep -v ': *$'
cat /proc/pressure/io
```

Toont `/proc/pressure/io` (Linux PSI, Pressure Stall Information) `full avg10 > 5` (10-secondengemiddelde van het percentage tijd dat alle uitvoerbare taken op I/O wachtten) terwijl `iostat -x 1 3` lage `%util` toont, zoek dan meteen naar een achtergebleven `io.max`-limiet.

### 3. Bevries zware achtergrondtaken zodra een game draait (`cgroup.freeze`)

Pauzeer alleen een onafhankelijke taak die veilig kan wachten terwijl ze middelen bezet houdt. Kies een unieke naam zoals `demo-build.service` en een korte procesnaam. Valt de bewaking weg, voer dan `systemctl --user thaw demo-build.service` uit met je eigen servicenaam. Controleer met `systemctl --user show demo-build.service -p FreezerState` of je `running` ziet.

```bash
#!/usr/bin/env bash
# Usage: yield-on-play <unit-name> <foreground-proc-name> -- <command...>
set -u
unit="$1"; fg_proc="$2"; shift 2
[ "${1:-}" = "--" ] && shift

systemd-run --user --quiet --collect --unit="$unit" \
  -p Nice=19 -p CPUSchedulingPolicy=idle -p IOSchedulingClass=idle \
  --working-directory="$PWD" "$@" || exit 1

frozen=0
cleanup() {
  if (( frozen )); then
    systemctl --user thaw "$unit" || {
      echo "Check manually: systemctl --user thaw $unit" >&2
      exit 1
    }
  fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
trap 'exit 129' HUP
while systemctl --user is-active -q "$unit"; do
  if pgrep -x -- "$fg_proc" >/dev/null; then
    if (( ! frozen )); then
      frozen=1
      systemctl --user freeze "$unit" || exit 1
    fi
  else
    [[ $? == 1 ]] || exit 1
    if (( frozen )); then
      systemctl --user thaw "$unit" || exit 1
      frozen=0
    fi
  fi
  sleep 2 || exit 1
done
```

### 4. AMD GPU-undervolt-veiligheid per AppID (optioneel)

Een undervolt die tientallen uren stabiel blijft in één spel (`-60 mV`) kan in zwaardere **`vkd3d-proton`**-games (Protons vertaallaag van Direct3D 12 naar Vulkan) een `ring gfx_0.0.0 timeout` en onherstelbare VRAM-resets (GPU-videogeheugen) uitlokken. Pas spanningsverlagingen alleen toe voor geverifieerde **Steam AppID's** (numerieke Steam-spelnummers) en zet ze bij opstarten en afsluiten weer op standaard (`0 mV`):

```bash
# Check across all boots for GPU resets (journalctl -k only checks the current boot)
journalctl _TRANSPORT=kernel --since "7 days ago" | grep -E 'ring .* timeout|GPU reset|wedged'
```

## Faalwijzen en eerlijke grenzen

- Zonder limiet duurde de langste onderbreking nog altijd 17,7 seconden.
- De kernel kan nog steeds processen stoppen als het geheugen volloopt.
- **Zram-paginering bij luie heaps in JVM's/apps:** Luie heaps (`-Xms512m -Xmx8196m`) wijken uit naar zram en veroorzaken major page faults zodra ze worden aangeraakt; controleer `/proc/<pid>/stat` veld 12 (`majflt`, zware paginafouten waarvoor swap of schijf nodig is) en zet `-Xms` gelijk aan `-Xmx` waar het RAM dat toelaat.
- **Vastlopers door focus stelen onder Hyprland:** De standaard `misc.focus_on_activate = true` kan achtergrondvensters laten vechten met fullscreen Proton-games om focus; zet `focus_on_activate = false` in je Hyprland-configuratie.

### Asymmetrische X3D-CPU-pinning (hardwarespecifieke noot)

Op dual-CCD X3D-CPU's (zoals de Ryzen 7900X3D in de testomgeving) bracht het zetten van de AMD 3D V-Cache-driver op `cache`-modus (`echo cache | sudo tee /sys/bus/platform/drivers/amd_x3d_vcache/AMDI0101:00/amd_x3d_mode`, controleer het exacte apparaatpad op jouw moederbord) en het vastpinnen van games op CCD0 (`0-5,12-17`) plus optioneel drie frequentiekernen (`7-9,19-21`) voor zwaar gethreade engines (via `AllowedCPUs=` in een slice-drop-in of `taskset -c 0-5,12-17,7-9,19-21`) de wachtrijvertraging op een gamebelasting van 40 threads omlaag van ~10% naar ~1–2%, terwijl `system.slice`, `app.slice` en `background.slice` op de overige kernen (`6,10,11,18,22,23`) bleven.

## Verder lezen

- [Lokale TTS op AMD ROCm & VRAM](../local-ai/rocm-local-tts-and-vram.md): VRAM-toelatingsbewaking en het laten wijken van lokale AI-diensten.
- [Backups & schijfruimte onder controle](backups-and-disk-survival.md): Btrfs-subvolume-indeling zodat game-installaties en shader-caches buiten Snapper-snapshots blijven.
- [Headless Hyprland Desktop voor GUI-agents](../safety/headless-agent-desktop.md): GUI-agents weghouden van je fysieke desktop.

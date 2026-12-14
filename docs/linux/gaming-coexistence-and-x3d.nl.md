---
title: Gaming-samenleven & Linux cgroup-isolatie
description: Voorkom Btrfs io.max-deadlocks door prioriteitsomkering, onverwachte systemd-oomd-kills en CPU-concurrentie op een Linux-werkstation met builds, containers en games.
lang: nl
---

# Gaming-samenleven & Linux cgroup-isolatie

Interactieve frametijden strak houden op een Linux-werkstation waarop ook containers, databanken, builds en lokale AI-diensten draaien, met behulp van `systemd` cgroup-plaatsing en `cgroup.freeze`-pauzering zonder Btrfs `io.max`-deadlocks of `systemd-oomd`-kills uit te lokken.

!!! note "Testomgeving"
    De metingen hieronder zijn verzameld op Arch Linux met een NVMe Btrfs-rootpartitie, een **dual-CCD** AMD Ryzen 7900X3D (twee Core Complex Dies op één CPU-pakket: CCD0 met 3D V-Cache op kernen `0-5,12-17`; CCD1 met frequentiekernen `6-11,18-23`), een AMD Radeon RX 7800 XT en Hyprland (een Wayland-vensterbeheerder met tegels). De mechanismen rond cgroups, `io.max` en `systemd-oomd` gelden voor elke moderne Linux-desktop met systemd.

## Probleem

Een Linux-werkstation dat achtergrondbuilds, containers en desktop-pollers draait, botst op vier concrete manieren met latentiegevoelige fullscreen-apps:

1. **Btrfs-deadlocks door prioriteitsomkering via `io.max`:** Achtergrondunits afknijpen met `IOReadBandwidthMax` / `IOWriteBandwidthMax` (`io.max`) veroorzaakt secondenlange vastlopers over het hele systeem op Btrfs. Een afgeknepen schrijver houdt gedeelde Btrfs-transactie- en commitlocks plus gelockte pagina's vast, waardoor onbegrensde voorgrondprogramma's (ook games en `systemd-journald`) achter hem in de wachtrij belanden terwijl `iostat` aangeeft dat de NVMe-schijf grotendeels stilstaat.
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

Zet nooit `IOReadBandwidthMax` of `IOWriteBandwidthMax` op Btrfs om voorgrondapps te "beschermen". Begrens in plaats daarvan CPU (`CPUQuota` + `AllowedCPUs`) en **bevries** zware achtergrondtaken (builds, testsuites, scrubs, lokale indexering) met `systemctl --user freeze` (`cgroup.freeze`) zolang een fullscreen-game draait, en dooi ze daarna weer netjes op.

### Structurele `systemd-oomd`-bescherming via `game.slice`

`systemd-oomd` beëindigt alleen cgroups onder een slice die `ManagedOOMSwap=kill` of `ManagedOOMMemoryPressure=kill` draagt (op systemd-desktops is dat `app.slice`). Games starten in een nevenslice `game.slice` haalt ze volledig uit het kandidatenoverzicht van `oomd`, terwijl `SwapUsedLimit=95%` als echt vangnet tegen op hol geslagen processen op `app.slice` behouden blijft.

### `session.slice` isoleren zonder de compositor af te knijpen

Zet nooit een `CPUQuota` op `wayland-wm@*.service`. Pin in plaats daarvan kindscripts binnen de cgroup van de compositor (alles behalve de compositor en `Xwayland`) vast op achtergrondkernen zodat onderliggende processen automatisch achtergrondaffiniteit overnemen.

### Asymmetrische X3D-CPU-pinning (hardwarespecifieke noot)

Op dual-CCD X3D-CPU's (zoals de Ryzen 7900X3D in de testomgeving) bracht het zetten van de AMD 3D V-Cache-driver op `cache`-modus (`echo cache | sudo tee /sys/bus/platform/drivers/amd_x3d_vcache/AMDI0101:00/amd_x3d_mode`, controleer het exacte apparaatpad op jouw moederbord) en het vastpinnen van games op CCD0 (`0-5,12-17`) plus optioneel drie frequentiekernen (`7-9,19-21`) voor zwaar gethreade engines (via `AllowedCPUs=` in een slice-drop-in of `taskset -c 0-5,12-17,7-9,19-21`) de wachtrijvertraging op een gamebelasting van 40 threads omlaag van ~10% naar ~1–2%, terwijl `system.slice`, `app.slice` en `background.slice` op de overige kernen (`6,10,11,18,22,23`) bleven.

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
systemd-run --user --scope --slice=game.slice -p KillMode=none %command%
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

Wikkel builds, testsuites en scrubs in een kleine `systemd-run`-helper die de tijdelijke unit bevriest zolang je doel-voorgrondproces draait en ze daarna automatisch ontdooit:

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
while systemctl --user is-active -q "$unit"; do
  if pgrep -x "$fg_proc" >/dev/null; then
    [ "$frozen" -eq 0 ] && systemctl --user freeze "$unit" && frozen=1
  elif [ "$frozen" -eq 1 ]; then
    systemctl --user thaw "$unit" && frozen=0
  fi
  sleep 2
done
```

### 4. AMD GPU-undervolt-veiligheid per AppID (optioneel)

Een undervolt die tientallen uren stabiel blijft in één spel (`-60 mV`) kan in zwaardere **`vkd3d-proton`**-games (Protons vertaallaag van Direct3D 12 naar Vulkan) een `ring gfx_0.0.0 timeout` en onherstelbare VRAM-resets (GPU-videogeheugen) uitlokken. Pas spanningsverlagingen alleen toe voor geverifieerde **Steam AppID's** (numerieke Steam-spelnummers) en zet ze bij opstarten en afsluiten weer op standaard (`0 mV`):

```bash
# Check across all boots for GPU resets (journalctl -k only checks the current boot)
journalctl _TRANSPORT=kernel --since "7 days ago" | grep -E 'ring .* timeout|GPU reset|wedged'
```

## Faalwijzen en eerlijke grenzen

- **Onafgeremde Btrfs-commits kunnen alsnog één piek geven:** `io.max` weghalen stopt secondenlange lock-deadlocks, maar zware snapshots of het uitpakken van containers geeft nog steeds een korte commitpauze tenzij het bevroren wordt met `cgroup.freeze`.
- **Kernel-OOM versus `systemd-oomd`:** `game.slice` beschermt tegen `systemd-oomd`, niet tegen de kernel-OOM-killer. Combineer het met `oom_score_adj = -300` op de procesboom van het spel als je tegelijk zware geheugentaken draait.
- **Zram-paginering bij luie heaps in JVM's/apps:** Luie heaps (`-Xms512m -Xmx8196m`) wijken uit naar zram en veroorzaken major page faults zodra ze worden aangeraakt; controleer `/proc/<pid>/stat` veld 12 (`majflt`, zware paginafouten waarvoor swap of schijf nodig is) en zet `-Xms` gelijk aan `-Xmx` waar het RAM dat toelaat.
- **Vastlopers door focus stelen onder Hyprland:** De standaard `misc.focus_on_activate = true` kan achtergrondvensters laten vechten met fullscreen Proton-games om focus; zet `focus_on_activate = false` in je Hyprland-configuratie.

## Verder lezen

- [Lokale TTS op AMD ROCm & VRAM](../local-ai/rocm-local-tts-and-vram.md): VRAM-toelatingsbewaking en het laten wijken van lokale AI-diensten.
- [Backups & schijfruimte onder controle](backups-and-disk-survival.md): Btrfs-subvolume-indeling zodat game-installaties en shader-caches buiten Snapper-snapshots blijven.
- [Headless Hyprland Desktop voor GUI-agents](../safety/headless-agent-desktop.md): GUI-agents weghouden van je fysieke desktop.

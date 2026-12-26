---
title: Je back-up controleren
description: Controleer of je versleutelde back-up alle mappen bevat, zet een testbestand terug en volg de vrije schijfruimte op.
lang: nl
---

# Je back-up controleren { #versleutelde-backups-btrfs-valkuilen-schijfruimte-onder-controle }

Een map die vol bestanden zat, blijkt leeg in je back-up. Op Linux kan het bestandssysteem Btrfs zo’n map apart beheren als een subvolume. Een momentopname van het bovenliggende subvolume slaat de inhoud dan over.

**Controleer de subvolumes voor je synchroniseert.** Anders kan de synchronisatie de bestanden in de cloud wissen. Zet daarna een bestand uit je versleutelde back-up terug en vergelijk het met het origineel.

!!! info "Vereisten"
    Linux op een **Btrfs**-partitie (een copy-on-write-bestandssysteem voor Linux) met `btrfs-progs`, **Snapper** (voor snapshotbeheer), **`rclone`** (geconfigureerd met een `crypt`-remote), **`gitleaks`** (een CLI-scanner voor gelekte geheimen) en **`docker`** of **`podman`** voor de hersteloefening in een lege container. De onderdelen over Git-mirroring, de hersteloefening en schijfverloop werken op elk Linux-bestandssysteem.

## Kernbegrippen vooraf

- **Btrfs-subvolume:** Een zelfstandige bestandssysteemboom binnen een Btrfs-partitie. Een Btrfs-snapshot legt alleen zijn eigen subvolume vast en **stopt aan geneste subvolumegrenzen**, waardoor elk genest subvolume erin eruitziet als een lege map.
- **`rclone crypt`:** Een `rclone`-overlay die bestandsnamen en bestandsinhoud op je eigen machine versleutelt voordat ze naar de cloud gaan, zodat de opslagaanbieder nooit onversleutelde data ziet.
- **`gitleaks`:** Een snelle CLI-scanner die werkmapbestanden en Git-commitgeschiedenis controleert op gelekte API-sleutels, tokens en privésleutels.
- **`uv`:** Een snelle Python-pakket- en omgevingsbeheerder waarvan de gedeelde downloadcache in `~/.cache/uv` staat.

## Probleem

Drie stille valkuilen verpesten backups op een Linux-werkstation lang voordat je iets merkt:

1. **Lege mappen in Btrfs-snapshots:** `btrfs subvolume snapshot -r /home /path/to/snapshots/home-test` daalt **niet** af in geneste subvolumes. Elke map die tot genest subvolume werd gemaakt, verschijnt als een lege map in de snapshot, en een onbewaakte `rclone sync` ziet die lege map als de waarheid en wist de cloudkopie.
2. **Onvolledige kopieën.** Een scan kan een belangrijk bestand uitsluiten. Git kan onbereikbare objecten opruimen. Lokale branches blijven behouden, ook als je ze nooit naar de server stuurde.
3. **Sluipend schijfverbruik:** Verwijderde games, **VM**-images (virtuele machines), `.cache`-mappen en oude Snapper-snapshots houden ongemerkt 100+ GiB bezet tot een build faalt met `ENOSPC` (geen schijfruimte meer).

## Wat in de praktijk werkt

### 1. Discipline rond subvolumegrenzen

Splits mappen op in twee duidelijke klassen:

- **Te backuppen gebruikersdata en verificatielogs:** Bewaar ze binnen het gesnapshotte subvolume als **gewone mappen**, nooit als geneste subvolumes. Draai vóór elke snapshot een controle met `btrfs subvolume list -o /home` zodat onverwachte geneste subvolumes vroeg afbreken in plaats van lege mappen te synchroniseren.
- **Snel wisselende herstelbare mappen (`Games`, `steamapps/common`, `shadercache`, VM-werkdisks, `~/.cache`, tijdelijke agent-clones):** Zet ze buiten `@home` in **nevensubvolumes** (*sibling subvolumes*) die op die paden zijn aangekoppeld. Anders houden Snapper-snapshots verwijderde game-updates en VM-blokken eindeloos vast op je SSD.

### 2. Gerichte `gitleaks`-uitsluitingen + incrementele `rclone cryptcheck`

Laat één verdwaald token de volledige nachtelijke backup niet annuleren:

1. **Scan de alleen-lezen Btrfs-snapshot met `gitleaks`:** Scan de werkmap (`dir`), de volledige Git-geschiedenis (`--log-opts=--all`) en gestagede blobs. Strip `Match`-fragmenten zodat geheime waarden nooit in backuplogs belanden.
2. **Genereer per run een `rclone`-filter:** Houd alleen de gemarkeerde paden tegen (of `.git`-mappen bij vondsten in de geschiedenis) en verpak uitgesloten `.git`-repos (via gecontroleerde `git bundle create /path/to/private/repo.bundle --all`) en `.env`-bestanden in een apart versleuteld archief.
3. **Verifieer uploads incrementeel:** Standaard `rclone check` kan versleutelde `crypt`-hashes niet rechtstreeks vergelijken. Geef `--combined` mee aan `rclone sync`, haal alleen toegevoegde of gewijzigde paden uit de uitvoer en controleer die paden met `rclone cryptcheck --files-from-raw` voordat je een tijdstempel als geslaagd wegschrijft. Combineer dat met een periodieke, in tijd begrensde rollende `cryptcheck` over oudere mappen.

### 3. `git clone --mirror` + `git fsck --full` vóór destructieve repo-opkuis

Maak voordat je geschiedenis herschrijft, reflogs snoeit, onbereikbare objecten weggooit (`git gc --prune=now`) of oude worktrees wist eerst een volledige alleen-lezen mirror buiten de werkmap en controleer de objectboom.

### 4. Schijfbeheer zonder lopende tools te breken

Volg vrije ruimte op tegen een **vaste GiB-ondergrens** afgestemd op je schijf (in plaats van een vaag percentage). Controleer gedeelde copy-on-write-blokken met `btrfs filesystem du -s` voordat je aanneemt dat dubbele bestanden dubbel zoveel schijfruimte innemen, check `uv`-locks rechtstreeks in plaats van met `pgrep -f uv` (dat elk willekeurig proces met de letters `uv` in de commandoregel raakt) en ruim containervolumes nooit automatisch op.

## Configuratie en commando's

### 1. Vooraf Btrfs-subvolumes en reflink-gebruik controleren

```bash
# Confirm no unexpected nested subvolumes sit inside /home before snapshotting
sudo btrfs subvolume list -o /home

# Check exclusive vs. shared (reflink/snapshot) bytes before deleting anything
btrfs filesystem du -s ~/Games ~/vms ~/.cache
```

Stop eerst alle schrijfacties en maak een back-up. De verhuizing verloopt in stappen. Vergelijk ook de inhoud en stop bij elk verschil.

```bash
# 1. Copy with CoW reflinks into the new sibling subvolume mounted at /path/to/new_subvol
cp -a --reflink=always /path/to/source/. /path/to/new_subvol/ || exit 1

# 2. Verify file counts match before swapping names
find /path/to/source -mindepth 1 | wc -l
find /path/to/new_subvol -mindepth 1 | wc -l

diff -qr /path/to/source /path/to/new_subvol || exit 1
# 3. Keep the original as a rollback copy. Check the target name is unused.
test ! -e /path/to/source.pre-subvol-backup || exit 1
mv -T /path/to/source /path/to/source.pre-subvol-backup || exit 1
mkdir -p /path/to/source
# Mount the sibling subvolume at /path/to/source, then delete .pre-subvol-backup only after verification
```

Wacht tot 120 seconden na `snapper delete` voor achtergrondopkuis van Btrfs voordat je `df` controleert.

### 2. Git-repository spiegelen en controleren vóór destructieve opkuis

```bash
git clone --mirror --no-local /path/to/repo /path/to/backups/repo-pre-cleanup.git &&
git -C /path/to/backups/repo-pre-cleanup.git fsck --full
```

Geeft `fsck --full` een foutcode terug, stop dan en inspecteer voordat je iets verwijdert.

Een spiegelkopie bevat de aangeboden Git-referenties en hun geschiedenis. Bewaar ook je lokale wijzigingen, nieuwe bestanden en werk dat je alleen via de reflog terugvindt apart.

### 3. Incrementele `rclone cryptcheck` uit `sync --combined`

Gebruik Bash en een aparte `crypt`-testmap op opslag die controlesommen ondersteunt. Vul de drie paden hieronder in. Controleer in de snapshot of de verwachte bestanden er zijn. Kijk de uitsluitingen na en bekijk met `rclone sync "$SNAP_DIR" "$DEST" --filter-from "$RUN_FILTER" --dry-run` wat zou verdwijnen. Stop bij onverwachte verwijderingen. Een synchronisatie kan bestanden op de bestemming wissen.

In het [gecombineerde verslag](https://rclone.org/commands/rclone_sync/) [EN] volgt na de status één spatie. Bij `+ notes/week 1.md` en `* summary.md` verwacht je twee paden en twee overeenkomsten. Behoud de spaties in de namen. Gebruik voor deze oefening geen namen met een regeleinde. Die passen niet betrouwbaar in één regel.

```bash
(
set -euo pipefail
export LC_ALL=C
SNAP_DIR=/path/to/read-only-snapshot
RUN_FILTER=/path/to/reviewed-filter.txt
DEST=encrypted:backup-drill
run=$(mktemp -d)
echo "Reports: $run"
rclone sync "$SNAP_DIR" "$DEST" --filter-from "$RUN_FILTER" --retries 1 \
  --combined "$run/report" --missing-on-dst "$run/new" --differ "$run/changed"

awk '
  !/^[=+*-] .+/ || /\r/ { exit 1 }
  /^[+*] / { print substr($0, 3) }
  END { if (!NR) exit 1 }
' "$run/report" | sort > "$run/paths"
sort "$run/new" "$run/changed" > "$run/expected"
cmp "$run/expected" "$run/paths"
if [[ ! -s "$run/paths" ]]; then
  echo "No changes reported. No files checked."
  exit 0
fi
rclone cryptcheck "$SNAP_DIR" "$DEST" --files-from-raw "$run/paths" \
  --match "$run/matches"
sort "$run/matches" > "$run/verified"
cmp "$run/paths" "$run/verified"
echo "Verified changed files: $(wc -l < "$run/verified")"
)
```

Bewaar de verslagen privé. Na een fout blijft deze kopie ongecontroleerd. Controleer de bewaarde lijst opnieuw of test de volledige snapshot, ook als de volgende synchronisatie niets wijzigt. Kijk vóór het opruimen na of een taak de snapshot nog gebruikt. De leeftijd alleen zegt te weinig.

### 4. Dagelijkse schijfgroei opsporen

```bash
du -xhd 2 ~ | sort -h | tail -n 25
du -sh ~/Games ~/vms ~/.cache 2>/dev/null

# Safe uv cache prune (check the lock file directly instead of pgrep -f)
# Review errors and stop if a cache operation is active.
fuser ~/.cache/uv/.lock
# Run only after checking the cache is idle:
# UV_LOCK_TIMEOUT=1800 uv cache prune
```

Draai nooit `uv cache prune --force`, `podman volume prune` of `docker volume prune` vanuit onbeheerde timers; containervolumes bevatten blijvende data en `--force` kan actieve toolomgevingen beschadigen.

## Hersteloefening van versleutelde backups in een schone container { #restore-drill }

Een versleutelde cloudbackup die je nog nooit in een schone omgeving hebt teruggezet, is alleen een theorie. Een herstel draaien vanuit je gewone shell leunt immers nog steeds op caches op de host, lokale sleutelbossen en impliciete `~/.config/rclone`-status die na een schijfcrash niet meer bestaat.

Kies voor de driemaandelijkse oefening een ongewijzigd bestand uit die snapshot. Vul de paden en dezelfde bestemming in. Gebruik een vertrouwd Docker-image met een shell, `rclone` en `sha256sum`. Alleen het offline bewaarde configuratiebestand gaat de container in. Het moet zonder tussenkomst werken. SHA-256 geeft een vingerafdruk van 64 hexadecimale tekens.

```bash
(
set -euo pipefail
SNAP_DIR=/path/to/read-only-snapshot
DEST=encrypted:backup-drill
RECOVERY=/path/to/recovery/rclone.conf
CANARY_REL=Documents/canary.txt
host=$(sha256sum < "$SNAP_DIR/$CANARY_REL") || exit 1
restored=$(docker run --rm --read-only --tmpfs /tmp:rw,noexec,nosuid \
  --mount "type=bind,src=$RECOVERY,dst=/config/rclone/rclone.conf,readonly" \
  --entrypoint /bin/sh rclone/rclone:1.68 \
  -c 'rclone --config /config/rclone/rclone.conf copyto "$1" /tmp/restored &&
      sha256sum < /tmp/restored' sh "$DEST/$CANARY_REL") || exit 1
for result in "$host" "$restored"; do
  [[ $result =~ ^[0-9a-f]{64}[[:space:]]{2}-$ ]] || exit 1
done
[[ $host == "$restored" ]] || exit 1
echo "PASS: checksums match"
)
```

Je hebt alleen dit bestand getest. Probeer ook andere mappen en oudere versies. Bij een ontbrekend origineel, een mislukte terugzetting of een ongeldige of afwijkende controlesom moet de test stoppen met een foutcode zonder PASS. De tijdelijke map verdwijnt na afloop. Het systeem kan geheugen naar schijf schrijven.

<!-- check-procedure -->
- **Controle:** Draai de schone-container-hersteloefening hierboven op één bekend testbestand met alleen je alleen-lezen herstel-`rclone.conf` (zonder `$HOME` of caches van de host) en vergelijk de SHA-256-hashes van host en hersteld bestand.
- **Verwacht:** De container sluit af met code `0`, toont `PASS: checksums match` en verwijdert bij afsluiten zowel de container als de tijdelijke leesbare kopie.
- **Indien anders:** Faalt het ontsleutelen, controleer dan eerst je offline herstelwachtwoord en salt voordat je op de remote vertrouwt; verschillen de hashes, bekijk dan recente `rclone sync`-logs en draai meteen `rclone cryptcheck` op dat pad.

## Waarschuwingen via 14-daagse rollende mediaan van schijfruimte { #disk-trend }

Waarschuwingen op één vaste drempel komen vaak te laat, terwijl dag-op-dag-vergelijkingen vals alarm slaan telkens wanneer je een tijdelijke VM-image uitpakt of een grote game installeert. Dagelijks de vrije ruimte in GiB loggen en rollende 7-daagse medianen over een venster van 14 dagen vergelijken negeert eendagspieken en pikt sluipende groei ver vóór `ENOSPC` op.

Bewaar dit standaardbibliotheek-Pythonscript (bijvoorbeeld als `disk-trend-check.py`) en draai het eenmaal per dag via een systemd-timer of cronjob:

```python
#!/usr/bin/env python3
"""Log daily free GiB and alert on a <40 GB floor or 14-day downward median trend."""
import csv
import datetime as dt
import pathlib
import shutil
import statistics
import sys

MOUNT = pathlib.Path("/home")
LOG = pathlib.Path.home() / ".local/state/disk-trend.csv"
FLOOR_GB = 40.0   # Immediate alert floor in decimal gigabytes (40 * 10^9 bytes)
DROP_GIB = 5.0    # Sustained median drop across the 14-day window to trigger a warning

usage = shutil.disk_usage(MOUNT)
free_gb = usage.free / 1e9
free_gib = usage.free / (1024 ** 3)
today = dt.date.today().isoformat()

LOG.parent.mkdir(parents=True, exist_ok=True)
rows: dict[str, float] = {}
if LOG.exists():
    with LOG.open(newline="", encoding="utf-8") as fh:
        for row in csv.DictReader(fh):
            rows[row["date"]] = float(row["free_gib"])
rows[today] = round(free_gib, 2)

with LOG.open("w", newline="", encoding="utf-8") as fh:
    writer = csv.writer(fh)
    writer.writerow(["date", "free_gib"])
    for day, val in sorted(rows.items()):
        writer.writerow([day, f"{val:.2f}"])

if free_gb < FLOOR_GB:
    print(f"ALERT: free space below {FLOOR_GB:.0f} GB floor ({free_gib:.1f} GiB / {free_gb:.1f} GB)")
    sys.exit(2)

recent_14 = [val for _, val in sorted(rows.items())][-14:]
if len(recent_14) >= 14:
    older_med = statistics.median(recent_14[:7])
    newer_med = statistics.median(recent_14[7:])
    drop = older_med - newer_med
    if drop >= DROP_GIB and recent_14[-1] < older_med:
        print(
            f"ALERT: 14-day median trend down {drop:.1f} GiB "
            f"(prior 7d median {older_med:.1f} GiB -> recent 7d median {newer_med:.1f} GiB)"
        )
        sys.exit(1)

print(f"OK: {free_gib:.1f} GiB free ({free_gb:.1f} GB); {len(recent_14)} daily samples logged")
```

Een eendagspiek van 60 GiB die de volgende dag weer opgeruimd wordt, verschuift maar 1 van de 7 metingen en laat de 7-daagse mediaan met rust, terwijl een vast lek van 1 GiB/dag de mediaan over 14 dagen met ~7 GiB omlaag duwt en met exitcode `1` vroeg waarschuwt.

## Probleemoplossing

| Symptoom | Waarschijnlijke oorzaak | Oplossing |
| :--- | :--- | :--- |
| `rclone sync` wil na een Btrfs-snapshot mappen op de remote wissen | Een map in `/home` is een genest Btrfs-subvolume en oogt leeg in de snapshot | Draai `sudo btrfs subvolume list -o /home` vóór elke snapshot; houd gebackupte mappen als gewone mappen en verhuis snel wisselende mappen naar nevensubvolumes. |
| `df -h` toont nauwelijks vrijgekomen ruimte vlak na `snapper delete` | Btrfs ruimt gewiste snapshot-extents asynchroon op de achtergrond op | Wacht tot 120 seconden (of draai `sudo btrfs filesystem sync /home`) en bekijk gedeelde extents met `btrfs filesystem du -s`. |
| `rclone sync` faalt met quotafouten terwijl `rclone about` ruimte toont | Verwijderde cloudbestanden hopen zich op in een verborgen remote-prullenbak | Bekijk het opslaggebruik en de prullenbak voordat je de bewaartermijn aanpast. Zonder prullenbak kan een verwijdering definitief zijn. |

## Faalwijzen en eerlijke grenzen

- **Valstrik met cloud-prullenbakquota:** Bekijk het opslaggebruik en de prullenbak voordat je de bewaartermijn aanpast. Zonder prullenbak kan een verwijdering definitief zijn.
- **Reflink-illusies:** Gewoon `du -sh` telt gereflinkte Btrfs-blokken dubbel over bestanden en snapshots heen. Controleer eerst met `btrfs filesystem du -s`.
- **Uitsluitingen halen geen al gepushte geheimen terug:** Een `.git`-repo uitsluiten beschermt toekomstige cloudbackups, maar als een geheim eerder al naar een publieke Git-remote gepusht werd, moet je de sleutel meteen intrekken en vervangen.

## Kopieerbare prompt-sjablonen

Vervang de tekst tussen `[vierkante haken]` door je eigen remote, testbestandspad en aankoppelpunt voordat je plakt (aangepast uit Hoofdstuk 6 van [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch6) `[EN]`).

### Backup-hersteloefening & schijfverloop

```text
Bouw twee kleine, omkeerbare operationele checks voor deze Linux-host:
1. Een script voor een schone-container-hersteloefening van een versleutelde backup op remote [rclone crypt remote] en testbestand [pad naar testbestand, bv. Documents/canary.txt], dat alleen een alleen-lezen herstel-`rclone.conf` aankoppelt in een tijdelijke `--rm`-container met `--tmpfs /tmp`, het testbestand terugzet, de SHA-256-hash vergelijkt met het bestand op de host, PASS/FAIL afdrukt en vermeldt dat het systeem geheugen naar schijf kan schrijven.
2. Een dagelijkse Python-check (alleen standaardbibliotheek) voor schijfverloop op [aankoppelpad, bv. /home] die `(date, free_gib)` toevoegt aan `~/.local/state/disk-trend.csv` en alleen een foutcode teruggeeft als de vrije ruimte onder [ondergrens GB, bv. 40 GB] zakt of de 14-daagse rollende mediaan met minstens [daling GiB, bv. 5 GiB] daalt (en eendagspieken van VM's of games negeert).
Druk geen inloggegevens uit `rclone.conf` af en kopieer ze nergens heen. Draai beide scripts lokaal op synthetische of alleen-lezen invoer en toon de ruwe exitcodes en uitvoer.
```

## Verder lezen

- [Omgaan met geheimen en exports](../safety/secret-hygiene-and-exports.md)
- [Gaming-samenleven & cgroup-isolatie](gaming-coexistence-and-x3d.md) (Linux **cgroup**, oftewel control group, voor CPU- en geheugenisolatie)
- [Governing AI Agents: Hoofdstuk 6](https://lennertvhoy.github.io/governing-ai-agents/#ch6) `[EN]`: operationele weerbaarheid, hersteloefeningen en promptbibliotheek.
- [rclone cryptcheck-documentatie](https://rclone.org/commands/rclone_cryptcheck/) `[EN]`

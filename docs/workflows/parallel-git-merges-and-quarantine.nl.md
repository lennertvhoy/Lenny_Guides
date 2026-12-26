---
title: Wijzigingen terugdraaien
description: Test wijzigingen voor je ze samenvoegt, hou oude scripts beschikbaar en onderzoek crashes met de logboeken van Linux.
lang: nl
---

# Wijzigingen terugdraaien { #parallelle-git-merges-veilige-quarantaine-en-crashlogs }

Test een wijziging eerst apart en hou de werkende versie bij. Leg vast wat er gebeurt. Zo kun je ook dagen later achterhalen waar het fout liep.

Met Git, een programma voor versiebeheer, [test je de wijzigingen samen](#object-store-merge). Werk de tak alleen bij als die intussen niet veranderd is. Heeft een geplande taak nog een oud script nodig? [Laat het script automatisch herstellen](#quarantine-cleanup) zodra de taak het aanroept. Stopt een programma ’s nachts, bekijk dan de [logboeken van Linux](#system-event-logs).

!!! info "Wat je nodig hebt"
    - Voor de scripts om code samen te voegen en bestanden in quarantaine te plaatsen heb je Git 2.38+ (vereist voor `git merge-tree --write-tree`), Bash 4+ en Python 3.11+ met SQLite nodig op Linux, macOS of Windows via WSL (Windows Subsystem for Linux).
    - Installeer op macOS een recente Bash (`brew install bash`) en GNU find (`brew install findutils`, vervang `find` door `gfind`).
    - Voor containerimages kun je Docker of Podman via de commandoregel gebruiken (CLI, Command-Line Interface).
    - Voor crashes en geheugentekort (OOM, out of memory) heb je Linux met `systemd` nodig (`journalctl`, `coredumpctl` en eventueel `systemd-oomd`). Bij Wayland of X11 kun je ook bijhouden wat er met de vensters gebeurt.

## Hou logboeken en code apart { #houd-daemontelemetrie-buiten-git }

Schrijft een achtergrondprogramma tijdstippen in een bestand dat Git opvolgt? Dan ziet Git wijzigingen, ook als niemand de code heeft aangepast. Dat kan conflicten geven bij het samenvoegen of een *rebase* onderbreken. Bij een rebase past Git je wijzigingen opnieuw toe op een recentere versie. Gebruik Git voor code, documentatie en bewuste wijzigingen van mensen of gecontroleerde wijzigingen van agents.

Verplaats statusmeldingen, logboeken, tijdmetingen en gegevens over de wachtrij uit de Markdown- of JSON-bestanden (gestructureerde tekst) die Git opvolgt voor je agents tegelijk laat werken. Bewaar ze bijvoorbeeld in een eigen SQLite-databank zoals `~/.local/state/agent-ops/telemetry.db`. Met `chmod 0600` mag enkel de eigenaar lezen en schrijven. In de WAL-modus (write-ahead logging) komen wijzigingen eerst in een logboek terecht.

## Object-store merges met compare-and-swap { #object-store-merge }

### Waarom live merges parallel werk breken

`git checkout main && git merge worker-branch` draaien in je hoofdcheckout kan problemen geven als twee agents kort na elkaar klaar zijn of wanneer jij ongecommitte wijzigingen open hebt staan in je editor. Erger nog: een zuiver tekstuele 3-way Git-merge kan afsluiten met exitcode `0` terwijl ze een **semantisch conflict** binnensmokkelt: Worker A verandert `retry_delay(value)` van seconden naar milliseconden terwijl Worker B een nieuwe aanroep `retry_delay(30)` toevoegt met seconden in gedachten. Git voegt beide bestanden proper samen, en productie valt stilzwijgend om.

### Wat in de praktijk werkt

Bereken de merge in de objectdatabase van Git zonder je werkmap aan te raken, draai je echte testsuite in een losgekoppelde tijdelijke **worktree** (een aparte checkout die dezelfde Git-objectstore deelt, rechtstreeks uitgecheckt op een commithash in plaats van een benoemde branch) en schuif `refs/heads/main` alleen op via een atomaire **CAS**-update (Compare-And-Swap) zodat een gelijktijdige merge nooit overschreven wordt. In het diagram hieronder is een **SHA** de cryptografische commithash van een Git-object en **HEAD** de aanwijzer naar de actieve commit of branchtop.

```mermaid
flowchart LR
    A["Lees OLD_SHA<br/>(refs/heads/main)"] --> B["git merge-tree --write-tree<br/>(pure object store, 0 werkmapedits)"]
    B --> C["git commit-tree<br/>(kandidaat-commit-SHA)"]
    C --> D["Losse tijdelijke worktree<br/>(draai echte unit-/integratietests)"]
    D -->|"Tests slagen"| E["git update-ref --stdin<br/>(CAS: verwachte OLD_SHA)"]
    D -->|"Tests falen"| F["Breek af & verwijder tijdelijke worktree<br/>(main onaangeroerd)"]
    E -->|"OLD_SHA verschoven"| G["Opnieuw samenvoegen en testen vanaf de nieuwe main"]
```

Maak met `mkdir -p ~/.local/bin` de map aan en bewaar dit als `~/.local/bin/merge-branch-cas.sh`. Gebruik Bash in een vertrouwde repository waarin je Git-auteur ingesteld is. Geef een lokale branch of volledige commitcode op, gevolgd door de doelbranch, een vertrouwd testcommando en eventuele extra branches in volgorde. Het [voorbeeld met twee branches](wave-orchestration.md#combine-streams) gebruikt hetzelfde script. Een aparte werkmap beschermt je niet tegen schadelijke tests.

```bash
#!/usr/bin/env bash
# merge-branch-cas.sh worker [target [test-command [extra-workers...]]]
set -euo pipefail
first="${1:?missing worker}"
target="${2:-main}"
TEST_CMD="${3:-pytest -q}"
ref="refs/heads/$target"
git check-ref-format "$ref"
OLD_SHA=$(git rev-parse --verify "$ref^{commit}")
[[ ${EXPECTED_BASE:-$OLD_SHA} == "$OLD_SHA" ]] || { echo "Base moved" >&2; exit 1; }
inputs=()
for rev in "$first" "${@:4}"; do
  sha=$(git rev-parse --verify --end-of-options "$rev^{commit}")
  inputs+=("$sha")
done

tmp=$(mktemp -d "${TMPDIR:-/tmp}/git-verify-XXXXXX")
cleanup() {
  if [[ -d "$tmp/test" ]]; then
    git worktree remove --force "$tmp/test" || return 1
  fi
  rm -f "$tmp/paths" "$tmp/shared"
  rmdir "$tmp"
}
trap cleanup EXIT
for sha in "${inputs[@]}"; do
  git diff --no-renames --name-only "$OLD_SHA...$sha" >> "$tmp/paths"
done
LC_ALL=C sort "$tmp/paths" | LC_ALL=C uniq -d > "$tmp/shared"
if [[ -s "$tmp/shared" ]]; then
  echo "Review overlapping paths before merging" >&2
  cat "$tmp/shared" >&2
  exit 1
fi

candidate=$OLD_SHA
for sha in "${inputs[@]}"; do
  if git merge-base --is-ancestor "$sha" "$candidate"; then
    continue
  fi
  tree=$(git merge-tree --write-tree --no-messages "$candidate" "$sha")
  candidate=$(git commit-tree "$tree" -p "$candidate" -p "$sha" \
    -m "Merge $sha into $target")
done
if [[ $candidate == "$OLD_SHA" ]]; then
  echo "Already integrated"
  exit 0
fi
git worktree add --quiet --detach "$tmp/test" "$candidate"
echo "Testing $candidate against base $OLD_SHA"
(cd "$tmp/test" && OLD_SHA="$OLD_SHA" bash -euo pipefail -c "$TEST_CMD")
git merge-base --is-ancestor "$OLD_SHA" "$candidate"
printf 'update %s %s %s\n' "$ref" "$candidate" "$OLD_SHA" | git update-ref --stdin
echo "Updated $ref to $candidate"
```

Werk bij voorkeur op een andere branch. `update-ref` verplaatst enkel de verwijzing. Als je op `main` werkt, blijven je bestanden en index ongemoeid. Daardoor kan het lijken alsof je de wijzigingen wilt terugdraaien. Bekijk eerst `git diff` en `git diff --cached`. Bewaar je eigen werk voor je synchroniseert.

<!-- check-procedure -->
- **Controle:** Maak in een oefenrepository twee branches vanaf `main` met elk een andere commit, `worker` en `other`. Bewerk lokaal een bestand en voeg een nieuw bestand toe zonder het te registreren. Gebruik eerst `false` als test en voer daarna het onderstaande commando uit.
- **Verwacht:** Beide pogingen mislukken. Eerst blijft `main` ongewijzigd. De tweede test verplaatst `main` tussendoor naar `other`. Daar moet `main` blijven. Beide lokale bestanden blijven intact.
- **Indien anders:** Zoek naar “expected” in de foutmelding. `git rev-parse main other` moet twee identieke regels tonen. Begin opnieuw vanaf de nieuwe commit en herhaal de tests. Vervang `OLD_SHA` nooit door een later uitgelezen waarde.

```bash
bash ~/.local/bin/merge-branch-cas.sh worker main \
  'git merge-base --is-ancestor "$OLD_SHA" refs/heads/other && git update-ref refs/heads/main refs/heads/other "$OLD_SHA"'
```

## Veilige 14-dagenquarantaine (voor scripts 30 dagen onaangeroerd) en afhankelijkheidskaarten op afroep { #quarantine-cleanup }

Oude hulpscripts wissen of `docker system prune -a` draaien voelt proper, totdat een maandelijkse facturatietaak, back-uphook of zeldzaam basisimage weken later stukloopt. Vervang blind wissen door een omkeerbare quarantaine.

### 1. Maak een afhankelijkheidskaart op afroep zonder RAM-gebruik

Bouw voordat je iets in quarantaine zet een statische referentiekaart op afroep (geen achtergronddaemon, `0 MB` RAM wanneer gesloten) zodat je ziet welke crontaken, `systemd`-units, Git-hooks of scripts naar een bepaald script verwijzen. Bewaar dit als `~/.local/bin/script-deps-map.py` en maak het uitvoerbaar met `chmod +x ~/.local/bin/script-deps-map.py`:

```python
#!/usr/bin/env python3
"""Generate an on-demand JSON dependency map for scripts in ~/.local/bin."""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

BIN_DIR = Path("~/.local/bin").expanduser()
SCAN_ROOTS = [
    BIN_DIR,
    Path("~/.config/systemd/user").expanduser(),
    Path("~/Projects").expanduser(),
]
OUT_PATH = Path("~/.local/state/script-quarantine/deps.json").expanduser()


def read_crontab() -> str:
    try:
        return subprocess.check_output(["crontab", "-l"], stderr=subprocess.DEVNULL, text=True)
    except (subprocess.SubprocessError, OSError):
        return ""


def main() -> int:
    if not BIN_DIR.is_dir():
        print(f"Directory not found: {BIN_DIR}")
        return 0
    scripts = sorted(p.name for p in BIN_DIR.iterdir() if p.is_file() and not p.name.startswith("."))
    refs: dict[str, list[str]] = {name: [] for name in scripts}

    cron_text = read_crontab()
    for name in scripts:
        if name in cron_text:
            refs[name].append("crontab")

    for root in SCAN_ROOTS:
        if not root.exists():
            continue
        for path in root.rglob("*"):
            if any(part in {".git", "node_modules", ".venv"} for part in path.parts):
                continue
            try:
                if not path.is_file() or path.stat().st_size > 200_000:
                    continue
                text = path.read_text(encoding="utf-8", errors="ignore")
            except OSError:
                continue
            for name in scripts:
                if path.name != name and name in text:
                    refs[name].append(str(path))

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(refs, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    unused = [k for k, v in refs.items() if not v]
    print(f"Wrote {OUT_PATH} ({len(scripts)} scripts scanned, {len(unused)} unreferenced)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

### 2. Quarantaine voor 30 dagen onaangeroerde scripts met een herstellende vangdraad voor 14 dagen

Gebruik een privémap op een bestandssysteem dat harde koppelingen ondersteunt. Controleer geplande taken en maak een aparte reservekopie. De lijst kan dynamische aanroepen missen. Kijk vóór de scan wanneer het bestand voor het laatst gelezen en gewijzigd werd, want lezen kan het tijdstip van de laatste toegang veranderen. Geef `quarantine-scripts.sh` telkens één goedgekeurd uitvoerbaar bestand. Pauzeer taken die het aanpassen of starten. Een harde koppeling bewaart het origineel. Het tijdelijke script neemt in één keer de plaats ervan in.

```bash
#!/usr/bin/env bash
# bash quarantine-scripts.sh /absolute/path/to/approved-script
set -euo pipefail
umask 077
script=${1:?supply one reviewed script}
[[ $script == /* && -f $script && -O $script && -x $script && ! -L $script ]]
[[ -n $(find "$script" -type f -perm -100 -mtime +30 -atime +30 -print) ]] ||
  { echo "Too recent or unsuitable" >&2; exit 1; }
marker=QUARANTINE_TRIPWIRE_STUB
if grep -q "$marker" "$script"; then exit 1; else [[ $? == 1 ]]; fi
dir=$(mktemp -d "${script%/*}/.quarantine-$(date -u +%F)-XXXXXX")
ln "$script" "$dir/original"
{
  printf '#!/usr/bin/env bash\n# %s\n' "$marker"
  printf 'dir=%q\nscript=%q\n' "$dir" "$script"
  cat <<'STUB'
set -euo pipefail
log() {
  (umask 077; printf '%s %s ppid=%s\n' "$(date -u +%FT%TZ)" "$1" "$PPID" >> "$dir/tripwire.log")
}
fail() {
  echo "Recovery failed. Check $dir/original and the backup." >&2
  log FAILED
  exit 1
}
src=$dir/original
[[ -f $src && -x $src && ! -L $src && ! $src -ef $script ]] || fail
if grep -q QUARANTINE_TRIPWIRE_STUB "$src"; then fail; else [[ $? == 1 ]] || fail; fi
mv -f "$src" "$script" || fail
log RESTORED || echo "Could not write recovery log" >&2
exec "$script" "$@"
STUB
} > "$dir/stub"
chmod 700 "$dir/stub"
mv -f "$dir/stub" "$script"
printf 'Archive: %s/original\n' "$dir"
```

Probeer dit in een oefenmap met een script dat 32 dagen geleden voor het laatst gelezen en gewijzigd werd. Leg `original` even opzij. Start het tijdelijke script met een verzonnen argument. Verwacht een foutcode en één regel met `FAILED`, het tijdstip en het nummer van het bovenliggende proces. Het argument blijft uit het logboek. Zet `original` terug en herhaal de test. Het programma moet de argumenten ongewijzigd ontvangen. Bij gelijktijdige oproepen moet één taak mogelijk opnieuw proberen. Bekijk na 14 dagen elk logboek en de lijst hieronder. Een maandelijkse taak kan het script nog nodig hebben.

```bash
find "$HOME/.local/bin" -maxdepth 1 -type f -mtime +14 \
  -exec grep -l '^# QUARANTINE_TRIPWIRE_STUB$' {} +
```

### 3. 14-dagenquarantaine voor containerimages (nooit `prune -a`)

Ook zonder container kan een image nodig zijn voor herstel. Bewaar dit voorbeeld als `quarantine-images.sh`. Het toont kandidaten na 14 dagen opvolging. Voer het geregeld uit en controleer ook gestopte containers, gewijzigde tags en offline builds. Momentopnames bewijzen niet dat een image nooit gebruikt is.

```bash
#!/usr/bin/env bash
# Works with docker or podman: CONTAINER_CLI=podman ~/.local/bin/quarantine-images.sh
set -euo pipefail

CLI="${CONTAINER_CLI:-docker}"
STATE_DIR="${HOME}/.local/state/image-quarantine/${CLI##*/}"
LEDGER="${STATE_DIR}/unused-since.tsv"
GRACE_SEC=$((14 * 86400))
NOW="$(date +%s)"
mkdir -p "${STATE_DIR}"
touch "${LEDGER}"

# Keep the old ledger if an inventory command fails.
containers=$("$CLI" ps -aq --no-trunc)
images=$("$CLI" images --no-trunc --format '{{.Repository}}:{{.Tag}}\t{{.ID}}' | sort -u)
IN_USE_IDS=()
while IFS= read -r container; do
  [[ -n $container ]] || continue
  img=$("$CLI" container inspect --format '{{.Image}}' "$container")
  [[ -n $img ]]
  IN_USE_IDS+=("${img#sha256:}")
done <<< "$containers"
in_use() {
  local target_id="${1#sha256:}"
  for img_id in "${IN_USE_IDS[@]:-}"; do
    [[ "${img_id}" == "${target_id}" ]] && return 0
  done
  return 1
}

TMP="$(mktemp "${STATE_DIR}/ledger.XXXXXX")"
trap 'rm -f "${TMP}"' EXIT
while IFS=$'\t' read -r ref id; do
  [[ -z "${id}" ]] && continue
  if in_use "${id}"; then
    continue
  fi
  first_seen="$(awk -F'\t' -v k="${id}" '$1==k {print $2; exit}' "${LEDGER}")"
  if [[ -z "${first_seen}" ]]; then
    printf '%s\t%s\t%s\n' "${id}" "${NOW}" "${ref}" >> "${TMP}"
    echo "QUARANTINE_START: ${ref} (${id})"
  elif (( NOW - first_seen >= GRACE_SEC )); then
    echo "REVIEW (>=14d since first observation): ${ref} (${id})"
    printf '%s\t%s\t%s\n' "${id}" "${first_seen}" "${ref}" >> "${TMP}"
  else
    days_left=$(( (GRACE_SEC - (NOW - first_seen)) / 86400 ))
    printf '%s\t%s\t%s\n' "${id}" "${first_seen}" "${ref}" >> "${TMP}"
    echo "KEEP (${days_left}d left): ${ref}"
  fi
done <<< "$images"

mv "${TMP}" "${LEDGER}"
```

## Blijvende OOM-, crash- en venstergebeurtenislogs { #system-event-logs }

Wanneer een langlopend lokaal model of achtergrondagent 's nachts verdwijnt, heb je feiten van het OS nodig in plaats van gokwerk. Op Linux met `systemd` vangen drie lichte commando's bijna elke stille verdwijning op.

### 1. Blijvende OOM-kill-registratie (`journalctl` en `systemd-oomd`)

Kernel OOM-kills en meldingen van `systemd-oomd` (de userspace out-of-memory daemon) roteren weg uit vluchtige logs bij herstart tenzij je ze vastlegt. Draai dit dagelijks of bij het inloggen om nieuwe OOM-gebeurtenissen aan een plat tekstlogboek toe te voegen zonder dubbele regels (je gebruiker heeft lidmaatschap van de groep `systemd-journal` of `adm` nodig om kernelgebeurtenissen uit het systeemjournaal te lezen):

```bash
mkdir -p "$HOME/.local/state/crash-logs"
journalctl --cursor-file="$HOME/.local/state/crash-logs/oom.cursor" --no-pager \
  -g "Out of memory|Killed process|oom-kill|systemd-oomd" \
  >> "$HOME/.local/state/crash-logs/oom-events.log" 2>/dev/null || true
```

### 2. Core-dump crashtriage (`coredumpctl`)

Wanneer een native programma (C/C++/Rust/Qt/Python C-extensie) stopt met `SIGSEGV` (segmentatiefout) of `SIGABRT` (abort-signaal), legt `systemd-coredump` automatisch de stackmetadata vast:

```bash
# List crashes from the past 7 days
coredumpctl list --since "7 days ago"

# Inspect the most recent crash without opening an interactive debugger
coredumpctl info --no-pager
```

### 3. Lichtgewicht logboek van desktop-venstergebeurtenissen

Voor **GUI**-agents (Graphical User Interface) die in een headless Wayland- of X11-sessie draaien, log je open-, sluit- en crashgebeurtenissen van vensters naar een roterend bestand zodat je weet of een browser of editor proper afsloot of midden in een stap verdween:

```bash
# Example for X11 (xprop/xev) or Wayland compositors exposing an event socket:
# Redirect your compositor's event stream through a bounded log writer
log_window_event() {
  local log="$HOME/.local/state/crash-logs/window-events.log"
  mkdir -p "$(dirname "$log")"
  printf '%s %s\n' "$(date -u +%FT%TZ)" "$1" >> "$log"
  tail -n 2000 "$log" > "${log}.tmp" && mv "${log}.tmp" "$log"
}

# Usage example: log_window_event "closewindow browser-worker-1"
```

## Probleemoplossing

| Symptoom | Waarschijnlijke oorzaak | Oplossing |
| :--- | :--- | :--- |
| `git merge-tree: unknown option --write-tree` | Git-versie is ouder dan `2.38` | Upgrade Git (`git --version`) voordat je object-store merges gebruikt. |
| `fatal: update_ref failed for ref 'refs/heads/main': is at <NEW> but expected <OLD>` | Een andere worker schoof `main` op tijdens het draaien van de tests | Herhaal de samenvoeging en de tests met `bash ~/.local/bin/merge-branch-cas.sh worker main "pytest -q"`. |
| Tests falen in de losse worktree door ontbrekende `.venv` of `node_modules` | Niet-getrackte lokale afhankelijkheidsmappen worden niet meegekopieerd naar een nieuwe Git-worktree | Verwijs `TEST_CMD` naar je gedeelde virtualenv-binary (bijvoorbeeld `"$PWD/.venv/bin/pytest -q"` opgelost voor `cd`) of draai `npm ci --offline` / `uv sync --frozen` in de verificatiestap. |
| `git status` toont gestagede omkeringen op uitgecheckte `main` na een CAS-merge | `git update-ref` verschoof `refs/heads/main` zonder de actieve index of werkmap bij te werken | Werk interactief op featurebranches (`git merge --ff-only main`), of synchroniseer een schone `main`-checkout met `git reset --keep HEAD`. |
| Tekstuele merge slaagde, maar productietests faalden | Semantisch conflict (bv. seconden vs. milliseconden over twee branches) | Houd integratietests in de poort met de losse worktree zodat foute merges nooit op `main` landen. |
| Oude toegangsdatum | Het bestandssysteem werkt die soms laat of nooit bij | Controleer eerst geplande taken. |
| `coredumpctl list` blijft leeg na een crash | `systemd-coredump` is niet geïnstalleerd of `ulimit -c` staat op `0` | Installeer `systemd-coredump` en bekijk `/etc/systemd/coredump.conf`. |

Voor het beheersmodel achter conflictvrije parallelle agentbranches en omkeerbare geautomatiseerde opruiming, zie hoofdstuk 6 (*Parallel Merges & Hygiene*) van [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch6) `[EN]`.

## Kopieerklare prompttemplates

### 1. Zet een object-store CAS merge-poort op voor parallelle branches

```text
Inspecteer de testcommando's en branchstructuur van deze repository.
Voeg een script `scripts/merge-branch-cas.sh` toe met `git merge-tree --write-tree`,
`git commit-tree`, een losse tijdelijke worktree en `git update-ref --stdin`
compare-and-swap op `refs/heads/main`.
Schrijf een regressietest die een semantisch conflict nabootst (Branch A zet een
hulpfunctie om van seconden naar milliseconden, Branch B voegt een aanroep toe
die seconden meegeeft) en bewijs dat de poort de merge weigert zonder de
hoofdwerkmap te wijzigen.
```

### 2. Audit en zet 30 dagen ongebruikte scripts veilig in quarantaine

```text
Scan mijn scriptsmap op <PAD> en maak een statische JSON-afhankelijkheidskaart
die verwijzingen controleert in crontab, ~/.config/systemd/user en ~/Projects.
Lijst elk uitvoerbaar bestand op dat > 30 dagen onaangeroerd is met nul verwijzingen.
Bewaar een reservekopie. Zet alleen goedgekeurde scripts in quarantaine en beoordeel ze na 14 dagen.
Noteer alleen tijdstip, resultaat en nummer van het bovenliggende proces. Stop bij een ontbrekend origineel.
```

### 3. Voeg blijvende OOM- en crashgebeurtenislogging toe

```text
Maak een lichte Linux systemd-usertimer en script dat samenvattingen van kernel
OOM-kill, systemd-oomd en coredumpctl-crashes van de voorbije 24 uur toevoegt
aan ~/.local/state/crash-logs/ (begrensd op 2.000 regels, 0600-rechten) zodat
stille nachtelijke uitval van workers 's ochtends zichtbaar is.
```

### 4. Ruim verouderde Git-worktrees, gemergede branches en buildcaches veilig op

Plak dit wanneer parallelle agentruns verweesde worktrees, al gemergede branches of opgeblazen buildartefacten achterlaten die schijfruimte opslokken; vervang `[werkruimtepad]` en `[quarantaine- of back-upmap]`.

```text
Audit [werkruimtepad] op opruimbaar Git- en buildafval zonder enige vuile werkmap of niet-gemerged werk aan te raken.
1. Lijst alle `git worktree list --porcelain`-items, lokale branches die al in `main` gemerged zijn en herstelbare build- of cachemappen op met exacte schijfgrootte (`du -sh`).
2. Ruim automatisch alleen bewijsbaar veilige items op: schone worktrees waarvan de branch al gemerged is, en herstelbare caches ouder dan 14 dagen.
3. Verplaats niet-gemergede of twijfelachtige oude mappen naar [quarantaine- of back-upmap] in plaats van ze te wissen, en geef voor alle overige items die mijn expliciete goedkeuring vragen een korte beslistabel terug.
```

### 5. Splits een te grote branch-diff op in behapbare delen voor code-review

Plak dit wanneer een branch-diff de regellimiet van een reviewtool overschrijdt of gegenereerde bewijsbestanden en lockfiles mengt met handgeschreven logica; vervang `[basisbranch]`, `[featurebranch]` en `[max aantal regels per reviewdeel, bv. 2000]`.

```text
Inspecteer `git diff --stat [basisbranch]...[featurebranch]` (eerst alleen-lezen) en achterhaal waarom de diff te groot is.
1. Scheid gegenereerde artefacten, lockfiles, snapshots en ruwe bewijs-JSON's van handgeschreven bron- en testwijzigingen; print voor elke groep het exacte aantal regels.
2. Stel een geordende reeks reviewbare branches of commitbereiken voor waarbij elk logicadeel onder [max aantal regels per reviewdeel, bv. 2000] gewijzigde regels blijft en zelfstandig voor tests slaagt.
3. Zodra ik de opsplitsing bevestig (of meteen als alle gegenereerde bestanden via pathspecs uitgesloten kunnen worden), geef je de exacte `git diff`-commando's of gestapelde reviewbranches terug klaar voor onafhankelijke code-review.
```

### 6. Achterhaal de oorzaak van terugkerende crashes en vastlopers uit systeemlogs

Plak dit wanneer een achtergrondworker, testrunner of desktopapp herhaaldelijk vastloopt of geruisloos afsluit en je forensisch bewijs van de grondoorzaak wil voor iemand configuratie aanpast; vervang `[naam van falende app of service]`, `[aantal recente runs, bv. 4]` en `[uitvoerpad voor log]`.

```text
Onderzoek waarom [naam van falende app of service] faalde of vastliep in de voorbije [aantal recente runs, bv. 4] runs. Blijf strikt ALLEEN-LEZEN totdat de grondoorzaak bewezen is.
1. Inspecteer `journalctl`, `coredumpctl` (indien beschikbaar), proces-exitcodes en de eigen opstartlogs van de app rond het exacte tijdstip van elke storing.
2. Hangt het proces op dit moment nog vast, bekijk dan open bestandsdescriptors, wachtstatus van threads en CPU-/I/O-activiteit zonder het voortijdig af te breken.
3. Schrijf een beknopte forensische samenvatting naar [uitvoerpad voor log] met exacte logregels, de bewezen grondoorzaak (geen gokwerk), de kleinste permanente fix en het verificatiecommando dat bewijst dat de crash niet meer terugkomt.
```

## Verder lezen

- [Governing AI Agents, Chapter 6: Parallel Merges and Hygiene](https://lennertvhoy.github.io/governing-ai-agents/#ch6) `[EN]` (begeleidende gids over het aansturen van autonome codingagents)
- [Parallelle agentbatches](wave-orchestration.md)
- [Back-ups en schijfoverleving](../linux/backups-and-disk-survival.md)
- [Headless Hyprland-desktop voor GUI-agents](../safety/headless-agent-desktop.md)

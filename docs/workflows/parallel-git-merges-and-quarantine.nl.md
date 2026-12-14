---
title: Parallelle Git-merges, veilige quarantaine en crashlogs
description: Voeg parallelle agentbranches samen in de Git-objectstore met compare-and-swap, zet 30 dagen onaangeroerde scripts in quarantaine met herstellende vangdraden en leg OOM- en crashlogs vast.
lang: nl
---

# Parallelle Git-merges, veilige quarantaine en crashlogs

Houd je actieve Git-werkmap proper terwijl meerdere AI-agents tegelijk code afleveren, ruim oude scripts en containerimages op zonder vergeten taken stuk te maken en log stille OS-stops zodat achtergrondcrashes een duidelijk spoor achterlaten.

!!! info "Bereik en vereisten"
    - **Git-merge- en quarantainescripts:** Git 2.38+ (vereist voor `git merge-tree --write-tree`), Bash 4+ en Python 3.11+ met SQLite. Werkt op Linux, macOS en Windows via WSL (Windows Subsystem for Linux).
    - **Opmerking voor macOS Bash:** macOS levert Bash 3.2 mee en mist `mapfile`. Installeer Bash 4+ via Homebrew (`brew install bash`) en zorg dat `/opt/homebrew/bin` (of `/usr/local/bin` op Intel Macs) vóór `/bin` in je `PATH` staat zodat `#!/usr/bin/env bash` die gebruikt.
    - **Containerquarantaine:** Optioneel Docker of Podman CLI (Command-Line Interface).
    - **Systeemcrash- en OOM-logs (Out-Of-Memory):** Linux met `systemd` (`journalctl`, `coredumpctl`, optioneel `systemd-oomd`) en optioneel Wayland/X11-desktop-logging.

## Houd daemontelemetrie buiten Git

Verplaats alle operationele telemetrie (heartbeats, runlogs, timingmetrieken en wachtrijstatus) uit je Git-repository's naar een gebruikersgebonden SQLite-database zoals `~/.local/state/agent-ops/telemetry.db` (`chmod 0600`, enkel lezen en schrijven voor de eigenaar, in WAL-modus of Write-Ahead Logging) voordat je parallelle codingagents start.

Zodra achtergronddaemons statusregels toevoegen aan getrackte Markdown- of JSON-bestanden in een repository, botsen alle workers op vuile werkmappen, mislukte rebases (commits opnieuw afspelen op een nieuwere basiscommit) en nutteloze merge-conflicten over tijdstempels. Reserveer Git voor broncode, documentatie en bewuste menselijke of geverifieerde agentcommits.

## Object-store merges met compare-and-swap { #object-store-merge }

### Waarom live merges parallel werk breken

`git checkout main && git merge worker-branch` draaien in je hoofdcheckout loopt stuk zodra twee agents kort na elkaar klaar zijn of wanneer jij ongecommitte wijzigingen open hebt staan in je editor. Erger nog: een zuiver tekstuele 3-way Git-merge kan afsluiten met exitcode `0` terwijl ze een **semantisch conflict** binnensmokkelt: Worker A verandert `retry_delay(value)` van seconden naar milliseconden terwijl Worker B een nieuwe aanroep `retry_delay(30)` toevoegt met seconden in gedachten. Git voegt beide bestanden proper samen, en productie valt stilzwijgend om.

### Wat in de praktijk werkt

Bereken de merge in de objectdatabase van Git zonder je werkmap aan te raken, draai je echte testsuite in een losgekoppelde tijdelijke **worktree** (een aparte checkout die dezelfde Git-objectstore deelt, rechtstreeks uitgecheckt op een commithash in plaats van een benoemde branch) en schuif `refs/heads/main` alleen op via een atomaire **CAS**-update (Compare-And-Swap) zodat een gelijktijdige merge nooit overschreven wordt. In het diagram hieronder is een **SHA** de cryptografische commithash van een Git-object en **HEAD** de aanwijzer naar de actieve commit of branchtop.

```mermaid
flowchart LR
    A["Lees OLD_SHA<br/>(refs/heads/main)"] --> B["git merge-tree --write-tree<br/>(pure object store, 0 werkmapedits)"]
    B --> C["git commit-tree<br/>(kandidaat-commit-SHA)"]
    C --> D["Losse tijdelijke worktree<br/>(draai echte unit-/integratietests)"]
    D -->|"Tests slagen"| E["git update-ref --stdin<br/>(CAS: verwachte OLD_SHA)"]
    D -->|"Tests falen"| F["Breek af & verwijder tijdelijke worktree<br/>(main onaangeroerd)"]
    E -->|"OLD_SHA verschoven"| G["CAS-conflict: probeer opnieuw op nieuwe HEAD"]
```

Maak eerst `~/.local/bin` aan (`mkdir -p ~/.local/bin`), bewaar dit script als `~/.local/bin/merge-branch-cas.sh` en maak het uitvoerbaar (`chmod +x ~/.local/bin/merge-branch-cas.sh`):

```bash
#!/usr/bin/env bash
# Usage: ~/.local/bin/merge-branch-cas.sh <worker-branch> [target-branch] [test-command]
set -euo pipefail

WORKER_BRANCH="${1:?Usage: merge-branch-cas.sh <worker-branch> [target-branch] [test-command]}"
TARGET_BRANCH="${2:-main}"
TEST_CMD="${3:-pytest -q}"
TARGET_REF="refs/heads/${TARGET_BRANCH}"

OLD_SHA="$(git rev-parse --verify "${TARGET_REF}")"
WORKER_SHA="$(git rev-parse --verify "${WORKER_BRANCH}")"

if git merge-base --is-ancestor "${WORKER_SHA}" "${OLD_SHA}"; then
  echo "SKIP: ${WORKER_BRANCH} (${WORKER_SHA:0:8}) is already merged into ${TARGET_BRANCH} (${OLD_SHA:0:8})"
  exit 0
fi

echo "==> Computing object-store merge: ${WORKER_BRANCH} (${WORKER_SHA:0:8}) -> ${TARGET_BRANCH} (${OLD_SHA:0:8})"
# Requires Git 2.38+: exits non-zero on textual merge conflicts without touching the working tree
TREE_SHA="$(git merge-tree --write-tree --no-messages "${OLD_SHA}" "${WORKER_SHA}")"

CANDIDATE_SHA="$(
  git commit-tree "${TREE_SHA}" \
    -p "${OLD_SHA}" \
    -p "${WORKER_SHA}" \
    -m "Merge ${WORKER_BRANCH} into ${TARGET_BRANCH} (verified object-store CAS)"
)"

TMP_WT="$(mktemp -d "${TMPDIR:-/tmp}/git-verify-XXXXXX")"
cleanup() {
  git worktree remove --force "${TMP_WT}" >/dev/null 2>&1 || rm -rf "${TMP_WT}"
  git worktree prune >/dev/null 2>&1 || true
}
trap cleanup EXIT

echo "==> Checking out candidate ${CANDIDATE_SHA:0:8} into detached worktree ${TMP_WT}"
git worktree add --detach --quiet "${TMP_WT}" "${CANDIDATE_SHA}"

echo "==> Running semantic verification: ${TEST_CMD}"
(
  cd "${TMP_WT}"
  bash -lc "${TEST_CMD}"
)

echo "==> Advancing ${TARGET_REF} atomically (CAS expected ${OLD_SHA:0:8})"
printf 'update %s %s %s\n' "${TARGET_REF}" "${CANDIDATE_SHA}" "${OLD_SHA}" | git update-ref --stdin

echo "OK: ${TARGET_BRANCH} updated to ${CANDIDATE_SHA:0:8}"
```

!!! tip "Synchroniseer je uitgecheckte branch na een CAS-update"
    `git update-ref` verplaatst `refs/heads/main` zonder je werkmap of index aan te passen. Staat je interactieve checkout op dat moment op `main`, dan lijkt `git status` gestagede omkeringen van de gemergede commits te tonen totdat je synchroniseert. De properste aanpak is interactief werk op featurebranches te houden en updates binnen te halen met `git merge --ff-only main` (`--ff-only` betekent alleen fast-forward, zonder een mergecommit aan te maken). Blijf je toch op een schone `main` staan, synchroniseer je werkmap dan met `git reset --keep HEAD`.

<!-- check-procedure -->
- **Controle:** Maak een tijdelijke testrepo (`git init -b main`), commit een basisbestand, maak een branch met een unittest en draai `~/.local/bin/merge-branch-cas.sh <branch> main "python3 -m unittest"`; test daarna CAS-veiligheid door met de hand een verouderde `OLD_SHA` door te geven aan `printf 'update refs/heads/main %s %s\n' "$NEW" "$STALE" | git update-ref --stdin`.
- **Verwacht:** De geldige run schuift `refs/heads/main` op terwijl een niet-getrackt bestand in de hoofdwerkmap ongemoeid blijft, en het commando met de verouderde SHA faalt met `fatal: update_ref failed` zonder `main` te wijzigen.
- **Indien anders:** Controleer of `git --version` `2.38` of nieuwer is (`git merge-tree --write-tree` bestond daarvoor niet), en zorg dat het testcommando in de losse worktree draait in plaats van het bovenliggende repopad hard te coderen.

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

In plaats van ongebruikte scripts te wissen waarvan zowel `mtime` (laatste wijzigingstijd) als `atime` (laatste toegangstijd) ouder zijn dan 30 dagen, verplaats je elke kandidaat naar een gedateerde quarantainemap en laat je 14 dagen lang een uitvoerbare **vangdraad-stub** achter op de oorspronkelijke plek. Roept een onbekende taak het script binnen die 14 dagen aan, dan logt de stub het `PPID` van de aanroeper (Parent Process ID, het `PID` van het aanroepende proces), zet het originele bestand atomair terug en voert het naadloos uit met alle oorspronkelijke argumenten. Houd `Q_ROOT` op hetzelfde bestandssysteem als `BIN_DIR` zodat `mv` een atomaire hernoeming uitvoert in plaats van een kopie over bestandssystemen heen.

Bewaar dit als `~/.local/bin/quarantine-scripts.sh` en draai `chmod +x ~/.local/bin/quarantine-scripts.sh`:

```bash
#!/usr/bin/env bash
# Usage: ~/.local/bin/quarantine-scripts.sh <bin-dir> [days-untouched]
set -euo pipefail

BIN_DIR="${1:-$HOME/.local/bin}"
DAYS="${2:-30}"
Q_ROOT="${HOME}/.local/state/script-quarantine"
STAMP="$(date -u +%Y-%m-%d)"
Q_DIR="${Q_ROOT}/${STAMP}"
LOG_FILE="${Q_ROOT}/tripwire.log"

[[ -d "${BIN_DIR}" ]] || exit 0
mkdir -p "${Q_DIR}"

# Find regular owner-executable files untouched (mtime & atime) for > DAYS, skipping existing stubs
while IFS= read -r -d '' script; do
  if grep -q 'QUARANTINE_TRIPWIRE_STUB' "${script}" 2>/dev/null; then
    continue
  fi
  base="$(basename "${script}")"
  archived="${Q_DIR}/${base}"
  mv "${script}" "${archived}"

  cat > "${script}" <<EOF
#!/usr/bin/env bash
# QUARANTINE_TRIPWIRE_STUB (quarantined ${STAMP}; safe to purge after 14 days)
set -euo pipefail
printf '%s RESTORED %s caller_ppid=%s args=%s\n' "\$(date -u +%FT%TZ)" "${base}" "\$PPID" "\$*" >> "${LOG_FILE}"
if [[ -e "${archived}" ]]; then
  mv -f "${archived}" "${script}"
fi
chmod +x "${script}"
exec "${script}" "\$@"
EOF
  chmod +x "${script}"
  echo "Quarantined ${base} -> ${archived} (14-day auto-restoring stub installed)"
done < <(find "${BIN_DIR}" -maxdepth 1 -type f -perm -100 -mtime +"${DAYS}" -atime +"${DAYS}" -print0)
```

Controleer na 14 dagen `${Q_ROOT}/tripwire.log`. Elke stub die nooit geactiveerd werd, mag weg samen met de gearchiveerde kopie:

```bash
# Preview stubs older than 14 days before deleting
find "$HOME/.local/bin" -maxdepth 1 -type f -mtime +14 -exec grep -l 'QUARANTINE_TRIPWIRE_STUB' {} +
```

### 3. 14-dagenquarantaine voor containerimages (nooit `prune -a`)

`docker system prune -a` of `podman system prune -a` veegt elk image weg dat niet aan een draaiende container hangt, inclusief buildcaches voor **CI** (Continuous Integration) en offline rollback-images. Houd in plaats daarvan bij welke images ongebruikt zijn en wis enkel images die 14 volle dagen ongebruikt blijven. Bewaar dit als `~/.local/bin/quarantine-images.sh` en draai `chmod +x ~/.local/bin/quarantine-images.sh`:

```bash
#!/usr/bin/env bash
# Works with docker or podman: CONTAINER_CLI=podman ~/.local/bin/quarantine-images.sh
set -euo pipefail

CLI="${CONTAINER_CLI:-docker}"
STATE_DIR="${HOME}/.local/state/image-quarantine"
LEDGER="${STATE_DIR}/unused-since.tsv"
GRACE_SEC=$((14 * 86400))
NOW="$(date +%s)"
mkdir -p "${STATE_DIR}"
touch "${LEDGER}"

# Resolve every image referenced by any container (running or stopped) to its full image ID
mapfile -t IN_USE_IDS < <(
  "${CLI}" ps -a --format '{{.Image}}' | sort -u | while IFS= read -r img; do
    [[ -z "${img}" ]] && continue
    "${CLI}" image inspect --format '{{.Id}}' "${img}" 2>/dev/null || echo "${img}"
  done | sort -u
)
in_use() {
  local target_id="$1"
  for img_id in "${IN_USE_IDS[@]}"; do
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
    echo "EXPIRED (>14d unused): ${ref} (${id}) -> run '${CLI} rmi ${id}' to delete"
    printf '%s\t%s\t%s\n' "${id}" "${first_seen}" "${ref}" >> "${TMP}"
  else
    days_left=$(( (GRACE_SEC - (NOW - first_seen)) / 86400 ))
    printf '%s\t%s\t%s\n' "${id}" "${first_seen}" "${ref}" >> "${TMP}"
    echo "KEEP (${days_left}d left): ${ref}"
  fi
done < <("${CLI}" images --no-trunc --format '{{.Repository}}:{{.Tag}}\t{{.ID}}' | sort -u)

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
| `fatal: update_ref failed for ref 'refs/heads/main': is at <NEW> but expected <OLD>` | Een andere worker schoof `main` op tijdens het draaien van de tests | Draai `~/.local/bin/merge-branch-cas.sh` opnieuw; CAS ving de race veilig op. |
| Tests falen in de losse worktree door ontbrekende `.venv` of `node_modules` | Niet-getrackte lokale afhankelijkheidsmappen worden niet meegekopieerd naar een nieuwe Git-worktree | Verwijs `TEST_CMD` naar je gedeelde virtualenv-binary (bijvoorbeeld `"$PWD/.venv/bin/pytest -q"` opgelost voor `cd`) of draai `npm ci --offline` / `uv sync --frozen` in de verificatiestap. |
| `git status` toont gestagede omkeringen op uitgecheckte `main` na een CAS-merge | `git update-ref` verschoof `refs/heads/main` zonder de actieve index of werkmap bij te werken | Werk interactief op featurebranches (`git merge --ff-only main`), of synchroniseer een schone `main`-checkout met `git reset --keep HEAD`. |
| Tekstuele merge slaagde, maar productietests faalden | Semantisch conflict (bv. seconden vs. milliseconden over twee branches) | Houd integratietests in de poort met de losse worktree zodat foute merges nooit op `main` landen. |
| Quarantainescript slaat bestanden over op `relatime`-mounts | Linux `relatime` (relatieve toegangstijd, de standaard mount-optie) werkt `atime` enkel bij om de 24u of wanneer ouder dan `mtime` | Dat is veilig voor een drempel van 30 dagen; controleer dat `find ... -mtime +30 -atime +30` enkel echt ongebruikte scripts pakt. |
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
Wis niets: verplaats goedgekeurde kandidaten naar een gedateerde quarantainemap en
installeer 14 dagen lang zichzelf herstellende vangdraad-stubs die aanroeper-PID
en argumenten loggen bij gebruik.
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

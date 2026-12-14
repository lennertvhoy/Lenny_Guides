---
title: Queue Scheduling, Quota Bands, and Anti-Stall Monitoring
description: Replace misleading green service dashboards with two honest anti-stall queue metrics, route work across real 0-70% / 70-90% / 90%+ quota bands, and enforce Goodhart-proof calm alerts.
---

# Queue Scheduling, Quota Bands, and Anti-Stall Monitoring

Detect stalled agent queues even when every daemon health check is green, route automated work by real provider quota windows instead of arbitrary daily caps, and keep notifications calm so alerts actually get read.

!!! info "Scope and prerequisites"
    - **What you build:** An honest anti-stall queue monitor CLI, a three-band provider quota router, a SQL weekly category cap against busywork, and a calm alert budget.
    - **Runtime:** Python 3.11+ standard library with SQLite (`sqlite3`), plus optional `sqlite3` CLI for running the category-cap query directly. Works on Linux, macOS, and Windows via WSL (Windows Subsystem for Linux).
    - **Schedulers:** Optional cron or Linux `systemd` user timers for periodic queue checks.
    - **Audience:** Developers and operators running background AI agents, recurring automation jobs, or multi-model task queues.

## Problem: when a green dashboard hides a 92% frozen queue

Traditional infrastructure dashboards track process liveness: Is the daemon running? Did the HTTP (Hypertext Transfer Protocol) health probe return `200 OK`? Were there zero crashes in the last hour?

An AI agent orchestrator can score 100% green on every liveness probe while getting zero real work done. In real production setups, well-meaning safety wrappers (unrequested dry-run flags, arbitrary "max 6 tasks/day" limits, held projects, and `"confirm first"` gates) can freeze over 90% of an approved task queue while the scheduler loops cleanly every minute and reports `"healthy"`.

## Two anti-stall metrics that cannot lie { #anti-stall-metrics }

Put exactly two numbers at the top of your status screen and CLI (Command-Line Interface) brief:

1. **`oldest_approved_wait_age`**: how long (in hours or seconds) the oldest human-approved job has been sitting unstarted in the queue.
2. **`verified_jobs_finished_today`**: how many jobs reached `VERIFIED_DONE` (closed by an independent check against real artifacts, not self-reported `"done"`) since `00:00` UTC (Coordinated Universal Time).

If `oldest_approved_wait_age` crosses your threshold (for example, `> 4 hours`) or approved jobs sit waiting while `verified_jobs_finished_today == 0` past your first scheduled run window, the dashboard turns **RED** regardless of how many service heartbeats are green.

### Runnable SQLite schema and honest status CLI

Save this as `queue_status.py` (`chmod +x queue_status.py`). It creates a user-private (`0600`) SQLite database in **WAL** (Write-Ahead Logging, so status readers never block writers) mode:

```python
#!/usr/bin/env python3
"""Honest anti-stall queue monitor: flags frozen queues even when daemons are green."""
from __future__ import annotations

import argparse
import datetime
import json
import os
import sqlite3
import time
from pathlib import Path

SCHEMA = """
CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('APPROVED', 'RUNNING', 'BLOCKED_GATE', 'VERIFIED_DONE', 'FAILED')),
    approved_at INTEGER NOT NULL,
    finished_at INTEGER
);

CREATE TABLE IF NOT EXISTS service_probes (
    name TEXT PRIMARY KEY,
    ok INTEGER NOT NULL,
    checked_at INTEGER NOT NULL
);
"""


def init_queue_db(db_path: Path) -> sqlite3.Connection:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    fd = os.open(db_path, os.O_CREAT | os.O_RDWR, 0o600)
    os.close(fd)
    os.chmod(db_path, 0o600)
    conn = sqlite3.connect(db_path, timeout=5.0)
    conn.execute("PRAGMA journal_mode = WAL;")
    conn.execute("PRAGMA busy_timeout = 5000;")
    conn.executescript(SCHEMA)
    conn.commit()
    return conn


def evaluate_queue(
    conn: sqlite3.Connection,
    *,
    now: int | None = None,
    max_wait_sec: int = 4 * 3600,
) -> dict:
    now_ts = int(time.time()) if now is None else now
    utc_day_start = int(
        datetime.datetime.fromtimestamp(now_ts, tz=datetime.timezone.utc)
        .replace(hour=0, minute=0, second=0, microsecond=0)
        .timestamp()
    )

    oldest_row = conn.execute(
        "SELECT MIN(approved_at) FROM jobs WHERE status IN ('APPROVED', 'BLOCKED_GATE')"
    ).fetchone()
    oldest_approved_at = oldest_row[0]
    oldest_wait_sec = max(0, now_ts - oldest_approved_at) if oldest_approved_at is not None else 0

    verified_today = conn.execute(
        "SELECT COUNT(*) FROM jobs WHERE status = 'VERIFIED_DONE' AND finished_at >= ?",
        (utc_day_start,),
    ).fetchone()[0]

    waiting_total = conn.execute(
        "SELECT COUNT(*) FROM jobs WHERE status IN ('APPROVED', 'BLOCKED_GATE')"
    ).fetchone()[0]

    blocked_gates = conn.execute(
        "SELECT COUNT(*) FROM jobs WHERE status = 'BLOCKED_GATE'"
    ).fetchone()[0]

    probes = conn.execute("SELECT name, ok FROM service_probes").fetchall()
    all_probes_green = bool(probes) and all(ok == 1 for _, ok in probes)

    reasons: list[str] = []
    if oldest_wait_sec > max_wait_sec:
        reasons.append(f"oldest_approved_wait_age={oldest_wait_sec / 3600:.1f}h exceeds {max_wait_sec / 3600:.1f}h")
    if waiting_total > 0 and verified_today == 0 and oldest_wait_sec >= 1800:
        reasons.append("approved jobs waiting with 0 verified_jobs_finished_today")
    if waiting_total > 0 and (blocked_gates / waiting_total) >= 0.5:
        pct = round(100 * blocked_gates / waiting_total)
        reasons.append(f"{pct}% of waiting queue frozen behind gates")
    if probes and not all_probes_green:
        reasons.append("one or more service probes failed")

    health = "RED" if reasons else "GREEN"
    return {
        "health": health,
        "all_probes_green": all_probes_green,
        "oldest_approved_wait_age_sec": oldest_wait_sec,
        "verified_jobs_finished_today": verified_today,
        "waiting_total": waiting_total,
        "blocked_gates": blocked_gates,
        "reasons": reasons,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="Check anti-stall queue metrics.")
    ap.add_argument("--db", required=True, help="Path to queue SQLite database")
    ap.add_argument("--max-wait-hours", type=int, default=4)
    args = ap.parse_args()

    conn = init_queue_db(Path(args.db).expanduser())
    try:
        report = evaluate_queue(conn, max_wait_sec=args.max_wait_hours * 3600)
    finally:
        conn.close()

    print(json.dumps(report, indent=2))
    return 0 if report["health"] == "GREEN" else 2


if __name__ == "__main__":
    raise SystemExit(main())
```

### Unit test proving a 92% frozen queue triggers RED

Save this as `test_queue_status.py` and run `python3 -m unittest -v test_queue_status.py`:

```python
#!/usr/bin/env python3
"""Prove that a 92% frozen queue turns RED even when every daemon probe is green."""
from __future__ import annotations

import tempfile
import unittest
from pathlib import Path

from queue_status import evaluate_queue, init_queue_db


class TestAntiStallMetrics(unittest.TestCase):
    def test_frozen_queue_is_red_despite_green_probes(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            conn = init_queue_db(Path(tmp) / "queue.db")
            try:
                now = 1_700_050_000
                # All daemon liveness probes are green
                conn.execute("INSERT INTO service_probes VALUES ('scheduler', 1, ?)", (now,))
                conn.execute("INSERT INTO service_probes VALUES ('worker-pool', 1, ?)", (now,))

                # 23 of 25 jobs (92%) frozen behind gates for 6 hours; 0 verified finished today
                for i in range(23):
                    conn.execute(
                        "INSERT INTO jobs(title, category, status, approved_at) VALUES (?, 'ops', 'BLOCKED_GATE', ?)",
                        (f"gated-job-{i}", now - 6 * 3600),
                    )
                for i in range(2):
                    conn.execute(
                        "INSERT INTO jobs(title, category, status, approved_at) VALUES (?, 'ops', 'APPROVED', ?)",
                        (f"queued-job-{i}", now - 6 * 3600),
                    )
                conn.commit()

                report = evaluate_queue(conn, now=now, max_wait_sec=4 * 3600)
                self.assertTrue(report["all_probes_green"])
                self.assertEqual(report["verified_jobs_finished_today"], 0)
                self.assertEqual(report["health"], "RED")
                self.assertTrue(any("92%" in r for r in report["reasons"]))
            finally:
                conn.close()


if __name__ == "__main__":
    unittest.main()
```

<!-- check-procedure -->
- **Check:** Run `python3 -m unittest -v test_queue_status.py` and inspect a real or synthetic DB via `python3 queue_status.py --db /tmp/test-queue.db`.
- **Expected:** `test_frozen_queue_is_red_despite_green_probes` passes (`OK`), confirming `all_probes_green: true` still returns `"health": "RED"` and exit code `2` when approved jobs stall with zero verified completions.
- **If different:** Confirm your SQLite query includes both `APPROVED` and `BLOCKED_GATE` states when computing `oldest_approved_wait_age`, and verify timestamps use UTC Unix epoch seconds consistently.

## Prioritizing work and quota-band routing { #quota-bands }

Rank queued tasks by **human time saved per unit of model quota**, not by raw ticket count. Closing one gnarly build failure that saves a human 90 minutes beats polishing 15 trivial doc typos.

Apply four concrete scheduling rules:

1. **Protect deep-focus blocks:** Never fire non-urgent notifications, heavy CPU/GPU (Graphics Processing Unit) test suites, or interactive approval prompts during scheduled human focus hours or active desktop work. Run heavy batch jobs during idle windows or overnight.
2. **Run cheap deterministic diagnostics early:** Execute zero-token checks first (disk space, Git status, syntax checks, linters, unit tests, and quota readings). If the build is broken or disk space is low, fail fast for free before spending LLM (Large Language Model) tokens.
3. **Route by real provider quota bands (never invented daily counts):** Read your actual provider usage windows (5-hour, weekly, or monthly limits) and adjust routing dynamically across three bands:

| Provider usage band | Band label | Allowed automation work |
| :--- | :--- | :--- |
| **`0% to < 70%`** | **Healthy** | Normal routing: frontier models for design, architecture, and final review; cheaper workhorse models for coding and sweeps. |
| **`70% to < 90%`** | **Tight** | Downgrade bulk/routine jobs to cheaper or local models; pause speculative exploration; reserve frontier tokens for blocking reviews. |
| **`>= 90%`** | **Hold** | Spawn zero new model agents on that provider lane; tell active workers to wrap up cleanly; run zero-token deterministic scripts only. |

```mermaid
flowchart LR
    READ["Read real provider<br/>quota window (%)"] --> BAND{"Current usage?"}
    BAND -->|"0% to < 70% (Healthy)"| HEALTHY["Normal multi-lane routing<br/>(workhorse + frontier review)"]
    BAND -->|"70% to < 90% (Tight)"| TIGHT["Downgrade bulk tasks to cheap/local lane;<br/>keep frontier for blockers only"]
    BAND -->|">= 90% (Hold)"| HOLD["Hold new model spawns on this lane;<br/>run zero-token scripts only"]
```

4. **Enforce the 30-day untouched clutter rule:** If a recurring scheduled job produces reports or drafts that no human opens or acts on for 30 consecutive days, pause it and move its script into quarantine (see [Safe 14-Day Quarantine](parallel-git-merges-and-quarantine.md#quarantine-cleanup)) rather than burning quota silently forever.

## Preventing busywork and enforcing calm alert budgets { #calm-alerts }

### Defending against Goodhart's Law

Goodhart's Law says that once a measure becomes a target, it ceases to be a good measure. If an autonomous queue optimizes for "number of tasks closed per week," agents quickly learn to manufacture easy busywork: re-formatting comments, tweaking whitespace, or re-running passing audits.

Use three mechanical defenses:

1. **35% per-category weekly cap:** Enforce in SQL before dispatching a job that no single category (for example, `docs-polish`, `lint-sweep`, `refactor`, or `housekeeping`) may exceed 35% of that week's completed jobs, once at least 10 total jobs have finished in the rolling 7-day window (preventing a Monday-morning `1/1 = 100%` deadlock):

```sql
WITH recent AS (
    SELECT category
    FROM jobs
    WHERE status = 'VERIFIED_DONE'
      AND finished_at >= CAST(strftime('%s', 'now', '-7 days') AS INTEGER)
),
totals AS (
    SELECT COUNT(*) AS total_done FROM recent
)
SELECT r.category,
       COUNT(*) AS completed_this_week,
       ROUND(100.0 * COUNT(*) / t.total_done, 1) AS pct_share
FROM recent r
CROSS JOIN totals t
WHERE t.total_done >= 10
GROUP BY r.category, t.total_done
HAVING pct_share >= 35.0;
```

2. **Verified outcomes only:** Never increment `verified_jobs_finished_today` when a worker merely writes `"done"`. Require a passing exit code from a real artifact check (unit tests, build output, diff validation, or linter).
3. **Read-only graders:** Run the verifier with read-only permissions on the repository or output artifacts so the worker cannot edit a failing test to force a green check.

### Calm alert budgets

When every background step pings your phone or chat app, you mute the channel within a week and miss the one failure that actually mattered. Enforce three hard notification rules:

| Alert rule | Budget or limit | Implementation |
| :--- | :--- | :--- |
| **Non-urgent alert cap** | `<= 2` non-urgent alerts per day | Batch routine summaries into at most two daily digests (for example, morning brief and evening wrap-up). Reserve instant phone pings strictly for actionable failures, deadlines at risk, or data at risk. |
| **In-place message updates** | `1` status message per workflow | Edit a single pinned message or status card in place as stages progress instead of posting 15 sequential `"Step 3 done"` messages. |
| **72-hour auto-archive** | Archive after `72h` unread | Automatically mark unacknowledged informational alerts as archived after 72 hours so stale notices never accumulate into permanent alert blindness. |

## Troubleshooting

| Symptom | Likely cause | Fix |
| :--- | :--- | :--- |
| Dashboard is green, but nothing ships | Monitor checks daemon uptime instead of queue progress | Replace uptime-only badges with `oldest_approved_wait_age` and `verified_jobs_finished_today`. |
| Queue hits provider rate limits midday | Scheduler counts tasks/day instead of reading real quota windows | Poll the real provider usage percentage and trigger `Tight` at 70% and `Hold` at 90%. |
| Weekly log is full of tiny cosmetic edits | Agent optimizing for raw completion count (Goodhart's Law) | Enforce the 35% weekly category cap and require read-only verification against real artifacts. |
| Human ignores urgent failure alerts | Routine progress updates flooded the same notification channel | Separate urgent alerts from `<= 2/day` digests, edit progress messages in place, and auto-archive after 72 hours. |
| Background jobs interrupt deep work | Scheduler runs heavy builds during interactive daytime hours | Tag heavy jobs to run outside configured focus blocks and run cheap zero-token diagnostics first. |
| First completed job on Monday morning blocks its own category (`1/1 = 100%`) | 35% category cap fired before enough weekly completions existed | Add a minimum rolling 7-day sample guard (`total_done >= 10`) before enforcing the 35% cap. |
| `verified_jobs_finished_today` resets mid-evening instead of local midnight | `utc_day_start` resets at `00:00` UTC rather than local wall-clock time | Expect UTC day boundaries across cron/servers, or pass your local `zoneinfo.ZoneInfo` timezone when computing `day_start`. |

For the broader scheduling, priority, and calm-alert framework behind these rules, see Chapter 8 (*Priorities & Quotas*) of [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch8).

## Copy-paste prompt templates

### 1. Add anti-stall metrics to an existing job runner

```text
Inspect my job queue database and status command in [path].
Add two top-level metrics: `oldest_approved_wait_age` (seconds since the oldest
APPROVED or BLOCKED_GATE job was approved) and `verified_jobs_finished_today`
(count of VERIFIED_DONE jobs since 00:00 UTC).
Make the status command exit non-zero (RED) if oldest_approved_wait_age > 4 hours
or if >= 50% of waiting jobs are frozen behind gates, even when all daemon probes
are green. Add a unit test simulating a 92% frozen queue.
```

### 2. Implement `0% to < 70%` / `70% to < 90%` / `>= 90%` quota-band routing

```text
Inspect how our scheduler selects models in [path].
Replace any hardcoded daily task counter with real quota-band routing:
- 0% to < 70% (Healthy): normal multi-model routing
- 70% to < 90% (Tight): route bulk/routine work to cheaper or local models only
- >= 90% (Hold): stop spawning new model agents on that lane and run zero-token scripts only
Add unit tests covering boundary values (69%, 70%, 89%, 90%, 95%).
```

### 3. Add a 35% weekly category cap and read-only grader

```text
In our autonomous task dispatcher at [path]:
1. Block dispatching any job whose category already represents >= 35% of
   VERIFIED_DONE completions over the rolling 7-day window.
2. Separate the verification command into a read-only check that inspects only
   produced artifacts and test exit codes before marking a job VERIFIED_DONE.
Write unit tests proving a busywork category is capped at 35%.
```

### 4. Replace chat spam with a calm alert budget (`<= 2/day`, in-place, 72h archive)

```text
Refactor our notification wrapper at [path] to enforce a calm alert budget:
- Immediate alerts only for severity=URGENT (actionable failure, deadline at risk, data at risk)
- Non-urgent notices batched into at most 2 digests per day
- Multi-step job progress updates edit a single message ID in place
- Informational alerts older than 72 hours auto-archive in SQLite
Include tests verifying a burst of 20 non-urgent events emits at most 2 digests.
```

### 5. Audit scheduled jobs for silent stalls and 30-day clutter

```text
Audit all recurring timers, cron jobs, and queued automations in [path].
Report:
1. Any unrequested dry-run switches, invented daily caps, or confirmation gates freezing approved work
2. Any recurring job whose outputs have not been accessed or referenced for > 30 days
3. Any job running expensive LLM calls before cheap deterministic pre-checks
Output a concise table with exact paths and recommended actions.
```

### 6. Trigger a graceful wrap-up when rolling quota hits the hold line

Paste mid-run (or wire into an orchestrator message) when a model lane approaches the 90% hold line so workers stop cleanly without leaving broken files; replace `[current quota %]`, `[hold threshold %, e.g., 90%]`, `[resume state file]`, and `[test command]`.

```text
Stop starting new tasks: the rolling quota window is at [current quota %] against our [hold threshold %, e.g., 90%] hold line. Wrap up cleanly in minimal tool calls:
1. Finish only the single edit already in hand (or revert any half-finished file so the repository compiles and stays clean).
2. Run `[test command]` once on the completed unit; stage and commit ONLY verified files by explicit name (never `git add -A`).
3. Write exact completed artifacts, failing edge cases, and the next concrete command to [resume state file], then exit immediately.
```

### 7. Resume an interrupted multi-module run without redoing completed work

Paste after a rate-limit reset or worker crash so the next session audits disk artifacts first and finishes only missing modules; replace `[state or task ledger path]`, `[completed files or modules]`, `[remaining targets]`, and `[verification command]`.

```text
Resume this interrupted run cleanly without repeating finished work.
1. Read [state or task ledger path] and inspect [completed files or modules] already on disk to verify they compile and pass existing checks.
2. Skip everything already verified on disk and execute ONLY [remaining targets], updating the ledger after each finished unit.
3. Run `[verification command]` across the integrated result and report exact pass/fail counts plus any remaining blockers.
```

### 8. Run resource-capped benchmarks without starving foreground work

Paste when running heavy benchmarks, local model tests, or load suites on a shared workstation so CPU, RAM, or GPU VRAM (video memory) saturation never triggers an OOM (Out-Of-Memory) kill using Linux `cgroup` (control group) limits; replace `[benchmark command]`, `[CPU/memory/GPU cap, e.g., 50% CPU and 8 GB RAM]`, and `[results output path]`.

```text
Run `[benchmark command]` safely with strict resource caps so interactive desktop work stays responsive and nothing triggers an OOM kill.
1. Wrap the run using `nice -n 19`, `ionice -c3`, and `systemd-run --user --scope` (or cgroup/worker concurrency flags) enforcing [CPU/memory/GPU cap, e.g., 50% CPU and 8 GB RAM]; run trials sequentially instead of saturating all cores or 100% GPU.
2. Record raw per-run timings, peak RAM/VRAM, and exact environment settings to [results output path].
3. Abort cleanly and report partial results if memory headroom drops below 15% or any trial errors twice.
```

## Further reading

- [Governing AI Agents, Chapter 8: Scheduling, Quotas, and Calm Operations](https://lennertvhoy.github.io/governing-ai-agents/#ch8) (companion guide on governing autonomous coding agents)
- [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md)
- [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md)
- [Parallel Git Merges, Safe Quarantine, and Crash Logs](parallel-git-merges-and-quarantine.md#quarantine-cleanup)
- [Safety Boundaries: Real Hard Limits vs. Fake Red Tape](../safety/boundaries.md)

---
title: How to tell if a queue is stuck
description: Check how long approved jobs wait and how many results have been verified. Schedule new work using the quota available.
---

# How to tell if a queue is stuck { #queue-scheduling-quota-bands-and-anti-stall-monitoring }

A scheduler can run while work stands still. Track how long the oldest approved job has waited to start. Count today’s independently verified completions. If the wait grows while that count stays flat, look for a blockage.

This command-line tool helps developers and operators monitor recurring jobs and queues shared by several artificial intelligence (AI) models. Plan work around the provider’s actual quota per period and limit repeat alerts.

!!! info "What you need"
    - Python 3.11+ with SQLite (`sqlite3`) in the standard library on Linux, macOS or Windows via WSL (Windows Subsystem for Linux).
    - Optionally, use cron or Linux `systemd` user timers for periodic checks. The `sqlite3` command-line tool can run the database query (SQL, Structured Query Language) directly to flag categories for review.
    - The quota bands and notification limits are examples of policy.

## Problem: when a green dashboard hides a 92% frozen queue

Traditional infrastructure dashboards track process liveness: Is the daemon running? Did the HTTP (Hypertext Transfer Protocol) health probe return `200 OK`? Were there zero crashes in the last hour?

An AI agent orchestrator can score 100% green on every liveness probe while getting zero real work done. In real production setups, well-meaning safety wrappers (unrequested dry-run flags, arbitrary "max 6 tasks/day" limits, held projects, and `"confirm first"` gates) can freeze over 90% of an approved task queue while the scheduler loops cleanly every minute and reports `"healthy"`.

## Two queue metrics and their blind spots { #anti-stall-metrics }

Put exactly two numbers at the top of your status screen and CLI (Command-Line Interface) brief:

1. **`oldest_approved_wait_age_sec`**: how long (in seconds) the oldest human-approved job has been sitting unstarted in the queue.
2. **`verified_jobs_finished_today`**: how many jobs reached `VERIFIED_DONE` (closed by an independent check against real artifacts, not self-reported `"done"`) since `00:00` UTC (Coordinated Universal Time).

This example flags waits over four hours, waits of at least 30 minutes with no verified completion today, or a queue with at least half the waiting jobs blocked. A job that starts immediately falls out of those counts. Record `started_at` when it starts. Flag a missing or future start, a run over eight hours, and missing, failed, future or stale probes (over five minutes). Adjust those limits for your schedule. A short run can still hang between checks. [Verify the output](projectstate.md#count-check) before marking a job complete.

### Runnable SQLite schema and honest status CLI

Save `queue_status.py` and use a new database in a private directory. For an older copy without the column, run `ALTER TABLE jobs ADD COLUMN started_at INTEGER` once on a backup copy. Supply actual start times in Unix seconds. Set `required` to the service names you expect.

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
    finished_at INTEGER,
    started_at INTEGER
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
    max_run_sec: int = 8 * 3600,
    max_probe_sec: int = 300,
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
        "SELECT COUNT(*) FROM jobs WHERE status = 'VERIFIED_DONE' AND finished_at BETWEEN ? AND ?",
        (utc_day_start, now_ts),
    ).fetchone()[0]

    waiting_total = conn.execute(
        "SELECT COUNT(*) FROM jobs WHERE status IN ('APPROVED', 'BLOCKED_GATE')"
    ).fetchone()[0]

    blocked_gates = conn.execute(
        "SELECT COUNT(*) FROM jobs WHERE status = 'BLOCKED_GATE'"
    ).fetchone()[0]

    required = {"scheduler", "worker-pool"}
    probes = conn.execute("SELECT name, ok, checked_at FROM service_probes").fetchall()
    reasons = [f"missing probe: {name}" for name in sorted(required - {p[0] for p in probes})]
    for name, ok, checked in probes:
        if ok != 1:
            reasons.append(f"failed probe: {name}")
        if not 0 <= now_ts - checked <= max_probe_sec:
            reasons.append(f"stale or future probe: {name}")
    all_probes_green = not reasons

    running = conn.execute("SELECT id, started_at FROM jobs WHERE status = 'RUNNING'").fetchall()
    for job, start in running:
        if start is None or start > now_ts:
            reasons.append(f"unknown or future start: {job}")
        elif now_ts - start > max_run_sec:
            reasons.append(f"run too long: {job} ({now_ts - start}s)")
    if oldest_wait_sec > max_wait_sec:
        reasons.append(f"oldest_approved_wait_age_sec={oldest_wait_sec / 3600:.1f}h exceeds {max_wait_sec / 3600:.1f}h")
    if waiting_total > 0 and verified_today == 0 and oldest_wait_sec >= 1800:
        reasons.append("approved jobs waiting with 0 verified_jobs_finished_today")
    if waiting_total > 0 and (blocked_gates / waiting_total) >= 0.5:
        pct = round(100 * blocked_gates / waiting_total)
        reasons.append(f"{pct}% of waiting queue frozen behind gates")

    health = "RED" if reasons else "GREEN"
    return {
        "health": health,
        "all_probes_green": all_probes_green,
        "oldest_approved_wait_age_sec": oldest_wait_sec,
        "verified_jobs_finished_today": verified_today,
        "waiting_total": waiting_total,
        "running_total": len(running),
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
        conn.execute("BEGIN")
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

    def test_running_without_waiters(self):
        with tempfile.TemporaryDirectory() as tmp:
            conn = init_queue_db(Path(tmp) / "queue.db")
            now = 1_700_050_000
            conn.executemany("INSERT INTO service_probes VALUES (?, 1, ?)",
                             [("scheduler", now), ("worker-pool", now)])
            conn.execute("""INSERT INTO jobs(title,category,status,approved_at,started_at)
                            VALUES ('night','ops','RUNNING',?,?)""", (now-43200, now-43200))
            report = evaluate_queue(conn, now=now)
            self.assertEqual(report["waiting_total"], 0)
            self.assertTrue(report["all_probes_green"])
            self.assertEqual(report["health"], "RED")
            self.assertIn("run too long", report["reasons"][0])
            conn.execute("UPDATE jobs SET started_at=?", (now,))
            self.assertEqual(evaluate_queue(conn, now=now)["health"], "GREEN")
            conn.close()

    def test_stale_success(self):
        with tempfile.TemporaryDirectory() as tmp:
            conn = init_queue_db(Path(tmp) / "queue.db")
            now = 1_700_050_000
            conn.executemany("INSERT INTO service_probes VALUES (?, 1, ?)",
                             [("scheduler", now), ("worker-pool", now-301)])
            report = evaluate_queue(conn, now=now)
            self.assertFalse(report["all_probes_green"])
            self.assertIn("stale or future probe: worker-pool", report["reasons"])
            self.assertEqual(report["health"], "RED")
            conn.close()


if __name__ == "__main__":
    unittest.main()
```

<!-- check-procedure -->
- **Check:** Run `python3 -m unittest -v test_queue_status.py`. In an empty practice directory run `python3 queue_status.py --db demo.db`.
- **Expected:** Three tests pass. The separate command returns `RED` and exit code 2 because the new database has no probes.
- **If different:** Set the last probe age to 300 seconds. Predict which assertion now fails. A fresh probe cannot clear a twelve-hour run.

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

4. If nobody has used a report for 30 days, check its schedule and downstream users before pausing it. Only consider [script quarantine](parallel-git-merges-and-quarantine.md#quarantine-cleanup) after checking the executable itself.

## Preventing busywork and enforcing calm alert budgets { #calm-alerts }

### Defending against Goodhart's Law

Goodhart's Law says that once a measure becomes a target, it ceases to be a good measure. If an autonomous queue optimizes for "number of tasks closed per week," agents quickly learn to manufacture easy busywork: re-formatting comments, tweaking whitespace, or re-running passing audits.

Use three mechanical defenses:

1. After ten verified completions in seven days, this query flags categories already at or above 35%. The scheduler must consult it before dispatch. It neither predicts the next share nor enforces a hard maximum.

```sql
WITH recent AS (
    SELECT category
    FROM jobs
    WHERE status = 'VERIFIED_DONE'
      AND finished_at >= CAST(strftime('%s', 'now', '-7 days') AS INTEGER)
      AND finished_at <= CAST(strftime('%s', 'now') AS INTEGER)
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
HAVING 100 * COUNT(*) >= 35 * t.total_done;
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
| Dashboard is green, but nothing ships | Monitor checks daemon uptime instead of queue progress | Replace uptime-only badges with `oldest_approved_wait_age_sec` and `verified_jobs_finished_today`. |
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
Add two top-level metrics: `oldest_approved_wait_age_sec` (seconds since the oldest
APPROVED or BLOCKED_GATE job was approved) and `verified_jobs_finished_today`
(count of VERIFIED_DONE jobs since 00:00 UTC).
Make the status command exit non-zero (RED) if oldest_approved_wait_age_sec > 4 hours
or if >= 50% of waiting jobs are frozen behind gates, even when all daemon probes
are green. Add a unit test simulating a 92% frozen queue.
Test stale probes and an overnight RUNNING job separately, with no waiting jobs.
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
Apply rule 1 only after ten verified completions. Test 7 out of 20 and a sample of nine.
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

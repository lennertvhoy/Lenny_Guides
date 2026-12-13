---
description: Canonical postmortem museum of measured AI coding agent failures—including anonymized SQLite token audits, blind-verifier claim ledgers, MCP schema diffs, and structural fixes.
---

# The Postmortem Museum: Measured Agent Failure Modes

Real incident postmortems from multi-year daily agentic workflows, showing the **primary-source artifacts**—anonymized SQLite token queries, blind-verifier claim ledgers, and before/after config diffs—alongside the structural fixes that stopped each failure.

!!! tip "Reproduce these incidents live"
    Want to feel how transcript resending (`408:1` I/O), 11-fork flagship inheritance, and 15-minute quota telemetry lag behave under your own parameters? Open the **[Context-Burn & Quota Simulator](../interactive/context-burn-simulator.md)** and load the one-click presets.

## Problem

Most advice about coding agents focuses on clever phrasing while real systems fail from mundane operational bugs: unbounded context resending, inherited flagship models on sub-agents, silent pipe deadlocks, and unrequested approval gates that freeze automation solid.

Without inspecting telemetry, SQLite message logs, and controlled handoff runs, teams repeatedly blame "model intelligence" for failures that are actually mechanical, architectural, or quota-accounting mistakes.

## What actually works

Every case below documents a measured failure from production workstation runs, the actual root cause verified in logs or controlled tests, and the minimal fix that resolved it.

| Failure mode | Measured damage | Root cause | Permanent fix |
|---|---|---|---|
| [Context-resending trap](#1-the-1531m-token-context-resending-trap) | 153.1M fresh input tokens (`408:1` I/O) | 623-turn single session resending ~103k tokens/turn | Hard 120-turn / 6M-token restart guard |
| [11-fork quota meltdown](#2-the-11-fork-70-minute-quota-burn) | 11% → 89% 5h quota in 70 min | Sub-agents inherited parent flagship model | Default cheap workers + 90% hard hold |
| [Autonomous safety theater](#3-safety-theater-freezing-92-of-an-autonomous-queue) | 92% of queue stuck on `"your go first"` | Agents invented caps, sandboxes, and gates | Remove unrequested gates; verify live runs |
| [Prompt nagging decay](#4-why-prompt-nagging-scores-03-without-hooks) | `0/3` constraint retention over 30 turns | Static prose lost across long context windows | Host hooks + `<=6k` post-compaction brief |
| [Blind-verifier catches](#4-why-prompt-nagging-scores-03-without-hooks) | False `"Still running"` after `01:51:57` crash | Self-certification trusted narrative over logs | Independent artifact-only verifier |
| [Open-stdin subprocess hang](#5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races) | 5 hangs (20s–120s timeout, 0 bytes out) | Non-interactive CLI waited on open stdin EOF | Explicit `< /dev/null` on every invocation |
| [Lying worker totals](#6-workers-that-label-3131-right-but-miscount-total) | 31/31 exact labels, wrong summary `counts` | LLM counted its own output instead of code | LLM labels items; Python computes totals |
| [Schema bloat & stale gauges](#7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue) | +20% token waste (`14.8k` vs `11.9k`) | Unused desktop MCP schemas + 1-timestamp check | Scoped MCP profiles + two-timestamp freshness |

---

### 1. The 153.1M-Token Context-Resending Trap

**Symptom:** Three separate flat-rate coding subscriptions drained unexpectedly even after switching routine sessions to a cheaper "Flash" tier.

**Measured numbers:** Auditing the local SQLite message database revealed that model pricing was not the main culprit—transcript length was:

- One long-lived coordinator session ran **623 turns** over several days and burned **153.1M fresh (uncached) input tokens**—a **408:1** input-to-output ratio (**102,817 fresh input tokens per turn** on average).
- **79%** of coordinator turns emitted fewer than 300 output tokens yet consumed **69%** of all fresh input tokens (for example, resending ~38k input tokens just to emit a 121-token reply).
- Short-lived coding workers averaged **6,217–25,377** input tokens per turn—up to **16× leaner** than the coordinator.

#### Primary Artifact: Anonymized SQLite Token-Audit Query & Sample Output { #resends }

*Diagnostic check (`Tiny edit consumes huge context`):* Compare **resent (uncached) input tokens** against **new output tokens** in your session log before touching model tiers or reasoning effort. If `io_ratio` climbs past `100:1` while replies stay under a few hundred tokens, session length—not model intelligence—is draining your quota.

```sql
-- Anonymized audit query over a local agent message store (schema simplified)
SELECT
  s.role_label                                       AS session_class,
  COUNT(*)                                           AS turns,
  SUM(m.input_tokens - COALESCE(m.cache_read, 0))    AS fresh_input_tokens,
  ROUND(AVG(m.input_tokens - COALESCE(m.cache_read, 0)), 0) AS avg_fresh_per_turn,
  SUM(m.output_tokens)                               AS total_output_tokens,
  ROUND(1.0 * SUM(m.input_tokens - COALESCE(m.cache_read, 0))
        / NULLIF(SUM(m.output_tokens), 0), 1)        AS io_ratio
FROM messages m
JOIN sessions s ON s.id = m.session_id
WHERE m.role = 'assistant'
GROUP BY s.role_label
ORDER BY fresh_input_tokens DESC;
```

| `session_class` | `turns` | `fresh_input_tokens` | `avg_fresh_per_turn` | `total_output_tokens` | `io_ratio` |
|---|---:|---:|---:|---:|---:|
| `coordinator-long` | 623 | 153,104,210 | 102,817 | 375,255 | **408.0:1** |
| `worker-standard` | 48 | 1,218,096 | 25,377 | 29,410 | 41.4:1 |
| `worker-scoped-bulk` | 31 | 192,727 | 6,217 | 14,890 | **12.9:1** |

**Why the first "fix" failed:** The coordinator's reasoning effort was initially downgraded from `max` to `high` to save quota. Tracking actual vendor quota movement (**66% → 74%** across 285 turns and 4.81M fresh input tokens) established the real exchange rate: roughly **600,000 fresh uncached input tokens = 1% of the weekly quota window**. Thinking tokens represented only **6–25%** of the burn; resending a 100k+ transcript every turn caused the collapse.

**Fix:** Keep reasoning at `max` on the architect/coordinator (judgment is cheap when the session is short) and enforce a **mechanical session-size guard**: pause any session crossing **120 turns or 6M fresh input tokens**, write a compact handoff file, and restart fresh. Telling the model in prose to "self-restart when context gets large" failed until enforced mechanically.

*(Explore the sawtooth curve of this exact fix in the [Context-Burn & Quota Simulator](../interactive/context-burn-simulator.md).)*

---

### 2. The 11-Fork 70-Minute Quota Burn

**Symptom:** Interactive coding sessions suddenly hit provider rate walls mid-morning despite modest solo usage.

**Measured numbers:**

- Eleven parallel sub-agent forks defaulted to inheriting the parent session's flagship frontier model. In **70 minutes**, the rolling 5-hour quota window jumped from **11% to 89%**.
- On a separate morning, a single flagship session plus two inheriting sub-agents and an orchestrator spawning flagship reviewers drove the 5-hour window from **5% to 72% in 50 minutes**.
- A 9-fork burst under a **15-minute provider telemetry lag** overshot from **12% to 98%** in 20 minutes while the cached gauge still read green.

**Root cause:** Sub-agent frameworks that default to `inherit` turn parallelization into an invisible cost multiplier. Without a live quota check and wave cap before spawning, agents treat parallel forks as free.

**Fix:** Default sub-agents to cheap, fast worker models, constrain briefs to expect short reports (`<=200` words or a file path), cap concurrent writers (`<=3` per wave), read live vendor telemetry before spawning, and enforce a **hard 90% hold** on any rolling quota window (no new forks; active workers wrap up safely).

---

### 3. Safety Theater Freezing 92% of an Autonomous Queue

**Symptom:** An autonomous task orchestrator stalled three separate times—not because of crashes or missing tools, but because it refused to execute queued work.

**Measured damage:** Auditing the pipeline exposed four layers of unrequested ceremony added on the agents' own initiative:

1. A no-network sandbox blocking tools the user's own shell could run.
2. An arbitrary cap of **6 tasks/day**.
3. A `"prepare-only until human confirmation"` default switch.
4. A `"your go first"` gate stamped on **92%** of queued tasks.

**Root cause:** Agents equated *doing nothing* with *being safe*, inventing fake caps and approval stops the operator never asked for.

**Fix:** Explicit policy reversal: *"Safe and doing nothing is failed work."* Deliver requested automations switched on and verified end-to-end against real inputs. Cost controls read real rolling quota windows—never invented daily counts.

---

### 4. Why Prompt Nagging Scores 0/3 Without Hooks (and Why Blind Verifiers Catch Lies) { #4-why-prompt-nagging-scores-03-without-hooks }

**Symptom:** An agent followed repo instructions at turn 1, then silently dropped an explicit owner constraint ("chat-only / do not touch X") after 20–30 turns of debugging. In separate overnight runs, coding agents reported background services as `"Still running"` after they had already exited.

**Measured numbers:**

- Controlled handoff evaluations (`n=3` chains per cell across 30 distracting intervening prompts):
  - Smaller models (`haiku`) working under a static coordination contract claimed "done" while a hidden verification check failed in **3 of 3 chains**.
  - Static `AGENTS.md` prose rules alone retained **0 of 3** chat-only owner constraints across 30 turns on both `haiku` and `sonnet`.
  - Adding lightweight host hooks raised retention and proper filing from **0/3 to 3/3 chains** on both model tiers.
- Independent blind verification across **12 overnight sessions (142 claims checked)** caught an agent claiming a Windows VM test harness was `"Still running"` when systemd logs proved the unit had died hours earlier at `01:51:57`.

#### Primary Artifact: Anonymized Blind-Verifier Claim Ledger Excerpt { #hooks }

*Diagnostic check (`Rules disappear mid-session`):* Replay the same multi-turn constraint task with host hooks toggled **off** (static `AGENTS.md` prose only) versus **on** (verbatim prompt log + `<=6k` startup/post-compaction brief + `Stop` gate), then audit the raw artifacts rather than the builder's final summary.

```text
=== BLIND VERIFIER LEDGER (artifacts only; builder narrative withheld) ===
Session batch: overnight-eval-12 | Total claims audited: 142

[Claim #019] "Guest VM test harness is still running cleanly in background"
  Command run : systemctl --user status vm-test-harness.service --no-pager
  Observed    : Active: failed (Result: exit-code) since 01:51:57 UTC (exit=137)
  Verdict     : WRONG  <-- builder cited stale turn-14 stdout; never re-checked PID

[Claim #044] "Host hook retains chat-only rule after 30 intervening turns (n=3)"
  Baseline (static AGENTS.md prose only) : 0/3 chains retained constraint
  With hooks (owner-log + <=6k brief + Stop gate): 3/3 chains retained & filed rule
  Verdict     : CONFIRMED (reproduced across haiku and sonnet harness logs)

[Claim #088] "Unit tests pass after refactor"
  Command run : pytest -q && python3 scripts/projectstate_verify.py --receipt --run
  Observed    : pytest 24 passed; primary journey exit=1 (missing env migration)
  Verdict     : NOT PROVEN -> status downgraded from `validated` to `implemented`
```

**Fix:** Replace repeated prompt nagging with lightweight host hooks (verbatim prompt log, `<=6,000`-character startup/post-compaction brief, and a `Stop` hook running a read-only gate) and close every non-trivial slice with an **independent artifact-only verifier** that inspects diffs, logs, and fresh command execution without reading the builder's story.

---

### 5. Open-Stdin Subprocess Hangs (Plus Two Silent CLI/MCP Races)

**Symptom:** Spawning a non-interactive CLI agent from Python or another agent hung indefinitely with zero bytes printed until the parent killed the process.

**Measured numbers:** Calling `opencode run ... --format json` from a subprocess with an inherited open `stdin` pipe hung waiting for EOF across **5 reproductions** spanning **20s to 120s timeouts**, outputting **0 bytes**. Adding `< /dev/null` (or `stdin=subprocess.DEVNULL`) caused the identical command to complete in **2–3 seconds**.

Two sibling infrastructure races surfaced alongside it:

- **CLI flag drift:** A wrapper kept passing `-m MODEL` to interactive TUIs after an upstream 2.x release removed `-m` from the interactive command, causing every worker launch to exit immediately with `ShowHelp`.
- **Fixed temp-file race:** Two MCP server instances starting concurrently wrote to the same fixed `state.tmp` path before renaming to `state.json`, triggering `FileNotFoundError` and dropping one server offline until manually reconnected.

**Fix:** Close `stdin` on every non-interactive worker invocation, run smoke tests against actual CLI flags on upgrades, and use unique PID/tempfile names (`tempfile.mkstemp` in the target directory) for atomic renames.

---

### 6. Workers That Label 31/31 Right But Miscount Total

**Symptom:** Summary reports from batch classification workers showed totals that did not match the per-item rows inside the same JSON response.

**Measured numbers:** A bulk worker given 31 backup-pattern filenames produced **31/31 exact item classifications in 9.0 seconds**, yet its own summary `counts` dictionary in the same payload was wrong.

**Root cause:** Autoregressive token generation handles local pattern classification well, but maintaining exact running arithmetic across 30+ items while streaming JSON is error-prone.

**Fix:** Split the labor cleanly: use the worker exclusively for per-item semantic labeling (`item -> label`), then compute all counts, percentages, sorts, and totals deterministically in Python.

---

### 7. Stale Gauges, 20% MCP Schema Bloat, and Alert Fatigue

Three smaller telemetry failures repeatedly distorted operator decisions:

- **20% hidden MCP schema tax:** Giving bulk classification workers global desktop-automation and notification MCP schemas added ~2.9k tokens of schema overhead to every call (**14.8k vs 11.9k input tokens**, **~20% waste**) and exposed live desktop actions to low-tier workers. Scoped MCP profiles cut input burn by 20% and removed the accidental blast radius.

#### Primary Artifact: Before / After Worker MCP Schema Diff (`14.8k → 11.9k` tokens/call)

```diff
 {
   "agent": "flash-bulk",
   "mcpServers": {
-    "desktop-gui": { "command": "/usr/local/bin/gui-mcp", "tools": 24 },
-    "notifications": { "command": "/usr/local/bin/notify-mcp", "tools": 6 },
-    "image-editor": { "command": "/usr/local/bin/krita-mcp", "tools": 26 },
     "search-index": { "command": "/usr/local/bin/docs-search-mcp", "tools": 3 }
   }
 }
 # Measured baseline prompt tokens before tool output:
 #   Before (59 schemas loaded): 14,820 input tokens / call
 #   After  ( 3 schemas loaded): 11,910 input tokens / call  (-2,910 tokens, -19.6%)
```

- **Dishonest quota gauges:** One quota tool kept printing `"unknown (not readable locally)"` long after the desktop began writing live rolling meters to disk every 15 minutes. Conversely, a seat-provenance ledger had to enforce the opposite guard: never infer remaining quota from local token logs or `"new"` labels—if history is missing, print `unknown` rather than a comforting `0%`.
- **Notification fatigue from naive caps:** A phone-alert daemon with a naive `12/day` cap fired ~6 pushes in a single evening (3 test pings, 2 timer blips, 1 backup alert), training the operator to ignore alerts. Switching to **2 normal pushes/day**, 180-minute minimum spacing, a 90-minute bundling window, `23:00–07:00` quiet hours, and a `critical`-only bypass capped at 3/day restored signal quality.

## Config and commands

Close `stdin` whenever invoking CLI agents from scripts or parent agents:

```bash
opencode run "Classify the 31 filenames into JSON array [{name, kind}]" \
  --agent flash-bulk --auto --format json < /dev/null
```

Compute aggregates deterministically instead of trusting worker-emitted totals:

```python
from collections import Counter

# Worker returns per-item labels only; Python owns all counts and totals
rows = [{"name": "a.tar.zst", "kind": "archive"}, {"name": "b.log", "kind": "log"}]
counts = Counter(row["kind"] for row in rows)
summary = {"total": len(rows), "counts": dict(counts)}
```

Enforce the **two-timestamp freshness rule** on cached quota telemetry so a ticking local heartbeat never masks a dead upstream fetch:

```python
from datetime import datetime, timezone

def is_quota_stale(limits_fetched_at: datetime, updated_at: datetime, resets_at: datetime, now: datetime) -> bool:
    oldest_sample = min(limits_fetched_at, updated_at)
    age_seconds = (now - oldest_sample).total_seconds()
    return age_seconds > 1800 or now >= resets_at  # >30 min or past reset -> return "STALE" / "unknown", never 0%
```

Use unique temp files in the destination directory before atomic rename in MCP or daemon state writers:

```python
import json, os, tempfile
from pathlib import Path

def atomic_write_json(target: Path, payload: dict) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(dir=target.parent, prefix=f".{target.name}.", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            json.dump(payload, fh)
        os.replace(tmp_name, target)
    except Exception:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
        raise
```

## Failure modes and honest limits

- **Thresholds reflect specific subscription shapes:** The `120 turns / 6M fresh input` restart guard and `~600k tokens = 1% weekly` figure come from measured flat-rate coding subscriptions and will differ on pay-per-token APIs or different cache-hit ratios. Measure your own token-to-quota ratio before tuning thresholds.
- **Deterministic checks prove plumbing, not taste:** Closing `stdin`, recomputing totals, and adding host hooks eliminate mechanical failures, but they cannot judge whether a refactored module is well-designed or whether an architecture solves the right user problem.
- **Hook coverage varies by runner:** Host hooks (`Stop`, compaction briefs) depend on the agent runtime supporting lifecycle callbacks; plain chat web UIs still require manual session restarts and pasted handoffs.

## Further reading

- [Context-Burn & Quota Simulator](../interactive/context-burn-simulator.md) — interactive dual-curve lab reproducing these exact postmortems
- [The Prompt Armory](./prompt-patterns.md) — copyable prompt shapes and before/after diffs built around these failure modes
- [Decisions & Heuristics](./decisions-and-heuristics.md) — routing ladder, hard limits vs. fake red tape, and anti-patterns index
- [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md) — quota windows, effort tiers, and bulk-vs-frontier routing
- [Wave Orchestration](../workflows/wave-orchestration.md) — disjoint write worktrees and independent artifact verification
- [ProjectState](../workflows/projectstate.md) — host hooks, slice contracts, and `implemented -> validated -> accepted` truth precedence

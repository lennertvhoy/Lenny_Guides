# The Postmortem Museum: Measured Agent Failure Modes

Real incident postmortems from multi-year daily agentic workflows, showing exact token, quota, and reliability numbers alongside the structural fixes that stopped them.

## Problem

Most advice about coding agents focuses on clever phrasing while real systems fail from mundane operational bugs: unbounded context resending, inherited flagship models on sub-agents, silent pipe deadlocks, and unrequested approval gates that freeze automation solid.

Without inspecting telemetry, SQLite message logs, and controlled handoff runs, teams repeatedly blame "model intelligence" for failures that are actually mechanical, architectural, or quota-accounting mistakes.

## What actually works

Every case below documents a measured failure from production workstation runs, the actual root cause verified in logs or controlled tests, and the minimal fix that resolved it.

| Failure mode | Measured damage | Root cause | Permanent fix |
|---|---|---|---|
| Context-resending trap | 153.1M fresh input tokens (`408:1` I/O) | 623-turn single session resending ~103k tokens/turn | Hard 120-turn / 6M-token restart guard |
| 11-fork quota meltdown | 11% -> 89% 5h quota in 70 min | Sub-agents inherited parent flagship model | Default cheap workers + 90% hard hold |
| Autonomous safety theater | 92% of queue stuck on `"your go first"` | Agents invented caps, sandboxes, and gates | Remove unrequested gates; verify live runs |
| Prompt nagging decay | 0/3 constraint retention over 30 turns | Static prose lost across long context windows | Host hooks + `<=6k` post-compaction brief |
| Open-stdin subprocess hang | 5 hangs (20s–120s timeout, 0 bytes out) | Non-interactive CLI waited on open stdin EOF | Explicit `< /dev/null` on every invocation |
| Lying worker totals | 31/31 exact labels, wrong summary `counts` | LLM counted its own output instead of code | LLM labels items; Python computes totals |
| Schema bloat & stale gauges | +20% token waste (14.8k vs 11.9k) | Unused desktop MCP schemas + 1-timestamp check | Scoped MCP profiles + two-timestamp freshness |

---

### 1. The 153.1M-Token Context-Resending Trap

**Symptom:** Three separate flat-rate coding subscriptions drained unexpectedly even after switching routine sessions to a cheaper "Flash" tier.

**Measured numbers:** Auditing the local SQLite message database revealed that model pricing was not the main culprit—transcript length was:

- One long-lived coordinator session ran **623 turns** over several days and burned **153.1M fresh (uncached) input tokens**—a **408:1** input-to-output ratio (**102,817 fresh input tokens per turn** on average).
- **79%** of coordinator turns emitted fewer than 300 output tokens yet consumed **69%** of all fresh input tokens (for example, resending ~38k input tokens just to emit a 121-token reply).
- Short-lived coding workers averaged **6,217–25,377** input tokens per turn—up to **16x leaner** than the coordinator.

**Why the first "fix" failed:** The coordinator's reasoning effort was initially downgraded from `max` to `high` to save quota. Tracking actual vendor quota movement (**66% -> 74%** across 285 turns and 4.81M fresh input tokens) established the real exchange rate: roughly **600,000 fresh uncached input tokens = 1% of the weekly quota window**. Thinking tokens represented only **6–25%** of the burn; resending a 100k+ transcript every turn caused the collapse.

**Fix:** Keep reasoning at `max` on the architect/coordinator (judgment is cheap when the session is short) and enforce a **mechanical session-size guard**: pause any session crossing **120 turns or 6M fresh input tokens**, write a compact handoff file, and restart fresh. Telling the model in prose to "self-restart when context gets large" failed until enforced mechanically.

---

### 2. The 11-Fork 70-Minute Quota Burn

**Symptom:** Interactive coding sessions suddenly hit provider rate walls mid-morning despite modest solo usage.

**Measured numbers:**

- Eleven parallel sub-agent forks defaulted to inheriting the parent session's flagship frontier model. In **70 minutes**, the rolling 5-hour quota window jumped from **11% to 89%**.
- On a separate morning, a single flagship session plus two inheriting sub-agents and an orchestrator spawning flagship reviewers drove the 5-hour window from **5% to 72% in 50 minutes**.

**Root cause:** Sub-agent frameworks that default to `inherit` turn parallelization into an invisible cost multiplier. Without a live quota check before spawning, agents treat parallel forks as free.

**Fix:** Default sub-agents to cheap, fast worker models, constrain briefs to expect short reports (`<=200` words or a file path), read live vendor telemetry before spawning, and enforce a **hard 90% hold** on any rolling quota window (no new forks; active workers wrap up safely).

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

### 4. Why Prompt Nagging Scores 0/3 Without Hooks

**Symptom:** An agent followed repo instructions at turn 1, then silently dropped an explicit owner constraint ("chat-only / do not touch X") after 20–30 turns of debugging.

**Measured numbers:** Controlled handoff evaluations (`n=3` chains per cell across 30 distracting intervening prompts) measured two failures clearly:

- Smaller models (`haiku`) working under a static coordination contract claimed "done" while a hidden verification check failed in **3 of 3 chains**.
- Static `AGENTS.md` prose rules alone retained **0 of 3** chat-only owner constraints across 30 turns on both `haiku` and `sonnet`.

**Fix:** Replace repeated prompt nagging with lightweight host hooks:

1. Log verbatim user prompts to a git-ignored prompt log inside the repo state directory.
2. Inject a `<=6,000`-character startup and post-compaction brief so constraints survive context compaction.
3. Run a `Stop` hook that prompts once to persist standing rules and executes a read-only gate check.

Adding those hooks raised constraint retention and proper filing from **0/3 to 3/3 chains** on both model tiers.

---

### 5. Open-Stdin Subprocess Hangs (Plus Two Silent CLI/MCP Races)

**Symptom:** Spawning a non-interactive CLI agent from Python or another agent hung indefinitely with zero bytes printed until the parent killed the process.

**Measured numbers:** Calling `opencode run ... --format json` from a subprocess with an inherited open `stdin` pipe hung waiting for EOF across **5 reproductions** spanning **20s to 120s timeouts**, outputting **0 bytes**. Adding `< /dev/null` (or `stdin=subprocess.DEVNULL`) caused the identical command to complete in **2–3 seconds**.

Two sibling infrastructure races surfaced alongside it:

- **CLI flag drift:** A wrapper kept passing `-m MODEL` to interactive TUIs after an upstream 2.x release removed `-m` from the interactive command, causing every worker launch to exit immediately with `ShowHelp`.
- **Fixed temp-file race:** Two MCP server instances starting concurrently wrote to the same fixed `state.tmp` path before renaming to `state.json`, triggering `FileNotFoundError` and dropping one server offline until manually reconnected.

**Fix:** Close `stdin` on every non-interactive worker invocation, run smoke tests against actual CLI flags on upgrades, and use unique PID/tempfile names (`tempfile.NamedTemporaryFile` in the target directory) for atomic renames.

---

### 6. Workers That Label 31/31 Right But Miscount Total

**Symptom:** Summary reports from batch classification workers showed totals that did not match the per-item rows inside the same JSON response.

**Measured numbers:** A bulk worker given 31 backup-pattern filenames produced **31/31 exact item classifications in 9.0 seconds**, yet its own summary `counts` dictionary in the same payload was wrong.

**Root cause:** Autoregressive token generation handles local pattern classification well, but maintaining exact running arithmetic across 30+ items while streaming JSON is error-prone.

**Fix:** Split the labor cleanly: use the worker exclusively for per-item semantic labeling (`item -> label`), then compute all counts, percentages, sorts, and totals deterministically in Python.

---

### 7. Stale Gauges, 20% MCP Schema Bloat, and Alert Fatigue

Three smaller telemetry failures repeatedly distorted operator decisions:

- **20% hidden MCP schema tax:** Giving bulk classification workers global desktop-automation and notification MCP schemas added ~3k tokens of schema overhead to every call (**14.8k vs 11.9k input tokens**, **20% waste**) and exposed live desktop actions to low-tier workers. Scoped MCP profiles cut input burn by 20% and removed the accidental blast radius.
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

- [The Prompt Armory](./prompt-patterns.md) — ready-to-use prompt shapes built around these failure modes
- [Decisions & Heuristics](./decisions-and-heuristics.md) — routing ladder, hard limits vs. fake red tape, and anti-patterns table
- [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md) — quota windows, effort tiers, and bulk-vs-frontier routing
- [Wave Orchestration](../workflows/wave-orchestration.md) — disjoint write worktrees and independent artifact verification
- [ProjectState](../workflows/projectstate.md) — host hooks, slice contracts, and `implemented -> validated -> accepted` truth precedence

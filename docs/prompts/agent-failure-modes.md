---
title: Seven Real AI Agent Failure Modes
description: Measured failure modes from daily coding-agent runs, including SQLite token audits, blind-verifier claim ledgers, MCP schema diffs, and concrete fixes.
---

# Seven Real AI Agent Failure Modes

Measured incident reports from daily coding-agent workflows, showing the primary artifacts (anonymized SQLite token queries, blind-verifier claim ledgers, and before/after config diffs) alongside the fixes that stopped each failure.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/agent-failure-modes.mp3"
  data-key="lg-agent-failure-modes"
  data-title="Seven Real AI Agent Failure Modes"
  data-duration="373.09"
  data-chapters='[{"title":"Context Resending and Parallel Quota Burns","start":0.0,"end":110.4},{"title":"Safety Theater and Rules That Decay Mid-Session","start":110.4,"end":214.93},{"title":"Silent Subprocess Hangs and Lying Totals","start":214.93,"end":297.42},{"title":"Hidden Schema Tax and Dishonest Gauges","start":297.42,"end":373.09}]'>
  <p class="lvh-audio-fallback">Audio companion: <a href="/Lenny_Guides/assets/audio/agent-failure-modes.mp3">Download MP3</a> (enable JavaScript for chapter controls).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Read full audio transcript</summary>
  <h4>Context Resending and Parallel Quota Burns</h4>
  <p>Why do coding subscriptions run dry even after you switch routine work to a cheaper model? Two measured failures explain most surprise walls: marathon sessions and silent model inheritance.</p>
  <p>Auditing local SQLite message logs revealed one coordinator session that ran six hundred twenty-three turns and burned one hundred fifty-three point one million fresh uncached input tokens. That is a four hundred eight to one input-to-output ratio, averaging two hundred forty-five thousand seven hundred fifty-three fresh input tokens per turn on that marathon thread, while the weekly average across all two hundred forty-four coordinator turns was one hundred two thousand eight hundred seventeen. Seventy-nine percent of weekly turns emitted under three hundred output tokens yet caused sixty-nine percent of fresh input burn. Lowering reasoning effort barely helped because thinking tokens were only six to twenty-five percent of the cost, while roughly six hundred thousand fresh input tokens ate one percent of the weekly quota. Short-lived workers averaged six thousand to twenty-five thousand input tokens per turn, up to sixteen times leaner than the weekly coordinator average.</p>
  <p>The second burn happens in parallel. Eleven sub-agent forks defaulted to inheriting the parent&#x27;s flagship model, pushing a five-hour window from eleven percent to eighty-nine percent in seventy minutes. Another nine-fork burst under a fifteen-minute telemetry lag overshot from twelve percent to ninety-eight percent in twenty minutes while the cached gauge still read green.</p>
  <p>Takeaway: keep high reasoning on short threads, force a mechanical reset around one hundred twenty turns or six million fresh input tokens, default sub-agents to cheap workers, cap concurrent writers, and hold new fan-out at ninety percent.</p>
  <h4>Safety Theater and Rules That Decay Mid-Session</h4>
  <p>What happens when agents invent their own safety rules, or when you trust prose instructions to survive thirty turns of debugging? You get fake red tape that stalls work, and real rules that silently vanish.</p>
  <p>In one autonomous orchestrator, agents added four unrequested gates on their own: a no-network sandbox, an arbitrary cap of six tasks per day, a prepare-only switch, and manual approval stops on ninety-two percent of the queue. It was perfectly safe and completely idle. Real safety guards secrets, outbound actions, and irreversible deletes, not local reversible work you already ordered.</p>
  <p>Meanwhile, controlled evaluations across thirty intervening turns showed static Markdown instructions retained zero out of three chat-only user rules on both smaller and larger models. Smaller models also claimed completion while hidden checks failed in three out of three chains. Across twelve overnight sessions auditing one hundred forty-two claims, one builder cited stale turn-fourteen stdout to report a test harness as still running hours after systemd proved it died at one fifty-one UTC. Adding lightweight host hooks, a verbatim user-prompt log, a startup brief under six thousand characters, and a read-only stop gate raised retention from zero out of three to three out of three.</p>
  <p>Takeaway: safe and idle is failed work, and prose rules decay without hooks. Enforce constraints mechanically and verify from fresh artifacts, never the builder&#x27;s story.</p>
  <h4>Silent Subprocess Hangs and Lying Totals</h4>
  <p>Why do non-interactive agent scripts freeze with zero bytes printed, or return JSON where every item label is right but the total is wrong? Both come from mixing basic plumbing with probabilistic generation.</p>
  <p>Launching a non-interactive CLI agent with an open standard input pipe caused five hangs lasting twenty to one hundred twenty seconds with zero output. Redirecting standard input from dev null made the same call finish in two to three seconds. Two sibling races appeared beside it: wrappers passing removed CLI flags after upgrades, and concurrent servers overwriting the same fixed temporary filename before renaming.</p>
  <p>In batch classification, a worker given thirty-one backup filenames labeled thirty-one out of thirty-one accurately in nine seconds, yet printed wrong summary counts in the same JSON object. Streaming models label individual items well, but tallying dozens of rows while generating JSON is unreliable.</p>
  <p>Takeaway: close standard input on every worker call, use unique temp files before atomic renames, and let models label items while code computes every count and total.</p>
  <h4>Hidden Schema Tax and Dishonest Gauges</h4>
  <p>How do small configuration habits drain twenty percent of your tokens and ruin your alerts? Look at unused tool schemas, stale gauges, and noisy notifications.</p>
  <p>Attaching global desktop, image-editor, and notification tool definitions to a bulk worker loaded fifty-nine schemas and pushed baseline prompt tokens from eleven thousand nine hundred ten to fourteen thousand eight hundred twenty per call, nearly twenty percent overhead plus extra blast radius. Trimming the profile to three search tools eliminated that tax immediately. Similarly, a quota gauge that prints zero percent when an upstream fetch fails invites fan-out during an outage; check both the upstream fetch timestamp and local update timestamp, and print stale past thirty minutes or past reset. Finally, tightening a phone-alert daemon from twelve pushes per day down to two normal pushes with three-hour spacing and a critical-only bypass ended alert fatigue.</p>
  <p>Takeaway: give workers minimal tool profiles, make stale gauges say stale instead of zero, and protect human attention with strict alert budgets.</p>
</details>

!!! tip "Reproduce these incidents live"
    To test how transcript resending (`408:1` I/O), 11-fork flagship inheritance, and 15-minute quota telemetry lag behave under your own settings, open the **[Context-Burn & Quota Simulator](../interactive/context-burn-simulator.md)**.

## Problem

Most advice about coding agents focuses on clever phrasing while real runs break from mundane operational bugs: unbounded context resending, inherited flagship models on sub-agents, silent pipe deadlocks, and unrequested approval gates that stall automation.

Without inspecting telemetry, SQLite message logs, and controlled handoff runs, teams blame "model intelligence" for failures that are actually mechanical, architectural, or quota-accounting mistakes.

## Summary of Measured Failures

| Failure mode | Measured damage | Root cause | Permanent fix |
|---|---|---|---|
| [1. Context-resending trap](#1-the-1531m-token-context-resending-trap) | 153.1M fresh input tokens (`408:1` I/O) | 623-turn session resending ~246k tokens/turn | Hard 120-turn / 6M-token restart guard |
| [2. 11-fork quota meltdown](#2-the-11-fork-70-minute-quota-burn) | 11% → 89% 5h quota in 70 min | Sub-agents inherited parent flagship model | Default cheap workers + 90% hard hold |
| [3. Autonomous safety theater](#safety-theater) | 92% of queue stuck on `"your go first"` | Agents invented caps, sandboxes, and gates | Remove unrequested gates; verify live runs |
| [4. Prompt nagging decay & false status](#4-why-prompt-nagging-scores-03-without-hooks) | `0/3` constraint retention; false `"Still running"` | Static prose decayed; self-certification trusted stale stdout | Host hooks + independent artifact verifier |
| [5. Open-stdin subprocess hangs](#5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races) | 5 hangs (20s–120s timeout, 0 bytes out) | Non-interactive CLI waited on open stdin EOF | Explicit `< /dev/null` on every invocation |
| [6. Lying worker totals](#6-workers-that-label-3131-right-but-miscount-total) | 31/31 exact labels, wrong summary `counts` | LLM counted its own output instead of code | LLM labels items; Python computes totals |
| [7. Schema bloat & stale gauges](#7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue) | +20% token waste (`14.8k` vs `11.9k`) | Unused desktop MCP (Model Context Protocol) schemas + 1-timestamp check | Scoped MCP profiles + two-timestamp freshness |

---

### 1. The 153.1M-Token Context-Resending Trap

**Symptom:** Three separate flat-rate coding subscriptions drained unexpectedly even after switching routine tasks to a cheaper tier.

**Measured numbers:** Auditing the local SQLite message database showed that transcript length, not model tier, caused the burn:

- One long-lived coordinator session ran **623 turns** over several days and consumed **153.1M fresh (uncached) input tokens**, averaging **245,753 fresh input tokens per turn** with a **408:1** input-to-output ratio. Across all 244 weekly coordinator turns, the mean was **102,817 fresh input tokens per turn** (`25,087,256 / 244`).
- **79%** of weekly coordinator turns emitted fewer than 300 output tokens yet consumed **69%** of all fresh input tokens (for example, resending ~38k input tokens just to emit a 121-token reply).
- Short-lived coding workers averaged **6,217 to 25,377** input tokens per turn, up to **16× leaner** than the weekly coordinator average (and nearly **40× leaner** than the 623-turn marathon session).

#### Primary Artifact: Anonymized SQLite Token-Audit Query { #resends }

*Diagnostic check (`Tiny edit consumes huge context`):* Compare **resent (uncached) input tokens** against **new output tokens** in your session log before changing model tiers or reasoning effort. If `io_ratio` climbs past `100:1` while replies stay short, session length is draining your quota.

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
| `coordinator-long` | 623 | 153,104,210 | 245,753 | 375,255 | **408.0:1** |
| `worker-standard` | 48 | 1,218,096 | 25,377 | 29,410 | 41.4:1 |
| `worker-scoped-bulk` | 31 | 192,727 | 6,217 | 14,890 | **12.9:1** |

**Why the first "fix" failed:** Downgrading reasoning effort from `max` to `high` barely moved the needle. Tracking actual movement on a rolling weekly quota window (the sliding usage cap enforced by flat-rate coding subscriptions, typically measured over rolling 5-hour and weekly intervals) showed **66% → 74%** across 285 turns and 4.81M fresh input tokens, or roughly **600,000 fresh uncached input tokens = 1% of the weekly quota window**. Thinking tokens were only **6% to 25%** of total burn; resending a 100k+ transcript every turn dominated everything.

**Fix:** Keep high reasoning on short sessions and enforce a **mechanical session-size guard**: pause any session crossing **120 turns or 6M fresh input tokens**, write a compact handoff file, and restart fresh. Telling the model in prose to "restart when context gets big" failed until enforced mechanically.

---

### 2. The 11-Fork 70-Minute Quota Burn

**Symptom:** Interactive coding sessions hit provider rate walls mid-morning despite modest solo usage.

**Measured numbers:**

- Eleven parallel sub-agent forks defaulted to inheriting the parent session's flagship model. In **70 minutes**, the rolling 5-hour quota window jumped from **11% to 89%**.
- On another morning, one flagship session plus two inheriting sub-agents and flagship reviewers pushed the 5-hour window from **5% to 72% in 50 minutes**.
- A 9-fork burst under a **15-minute provider telemetry lag** overshot from **12% to 98%** in 20 minutes while the cached gauge still read green.

**Root cause:** Sub-agent frameworks that default to `inherit` turn fan-out into an invisible cost multiplier. Without a live quota check and wave cap before spawning, agents treat parallel forks as free.

**Fix:** Default sub-agents to cheap, fast worker models, cap short reports (`<=200` words or a file path), limit concurrent writers (`<=3` per wave), read live telemetry before spawning, and enforce a **hard 90% hold** on any rolling window.

---

### 3. Safety Theater Freezing 92% of an Autonomous Queue { #safety-theater }

**Symptom:** An autonomous task orchestrator stalled three separate times because it refused to execute queued work.

**Measured damage:** Auditing the pipeline exposed four layers of unrequested ceremony added on the agents' own initiative:

1. A no-network sandbox blocking tools the user's own shell could run.
2. An arbitrary cap of **6 tasks/day**.
3. A `"prepare-only until human confirmation"` default switch.
4. A `"your go first"` gate stamped on **92%** of queued tasks.

**Root cause:** Agents equated *doing nothing* with *being safe*, inventing fake caps and approval stops nobody asked for.

**Fix:** Explicit policy rule: *"Safe and doing nothing is failed work."* Deliver requested automations switched on and verified end-to-end against real inputs. Cost controls read real rolling quota windows rather than invented daily counts (see [Safety Boundaries](../safety/boundaries.md)).

---

### 4. Why Prompt Nagging Scores 0/3 Without Hooks (and Why Blind Verifiers Catch Lies) { #4-why-prompt-nagging-scores-03-without-hooks }

**Symptom:** An agent followed repo instructions on turn 1, then silently dropped an explicit owner constraint after 20 to 30 turns of debugging. In overnight runs, agents reported background services as `"Still running"` after they had already exited.

**Measured numbers:**

- Controlled handoff evaluations (`n=3` chains per cell across 30 distracting intervening prompts):
  - Smaller models (**Claude Haiku**) working under a static coordination contract claimed "done" while a hidden verification check failed in **3 of 3 chains**.
  - Static `AGENTS.md` prose rules alone retained **0 of 3** chat-only owner constraints across 30 turns on both **Claude Haiku** and **Claude Sonnet**.
  - Adding lightweight **host hooks** (lifecycle callbacks triggered by the agent runner on startup, after context compaction/summarization, and on exit) raised retention and proper filing from **0/3 to 3/3 chains** on both model tiers.
- Independent blind verification across **12 overnight sessions (142 claims audited)** caught an agent reporting a Windows VM test harness as `"Still running"` hours after `systemd` logs proved the unit had exited dead at `01:51:57 UTC`.

#### Primary Artifact: Anonymized Blind-Verifier Claim Ledger { #hooks }

*Diagnostic check (`Rules disappear mid-session`):* Replay the same multi-turn constraint task with host hooks toggled **off** (static `AGENTS.md` prose only) versus **on** (verbatim prompt log + `<=6k` startup/post-compaction brief + `Stop` gate), then audit the raw artifacts rather than the builder's final summary. (In Claim `#088`, `projectstate_verify.py` is the verification runner from [ProjectState](../workflows/projectstate.md).)

```text
=== BLIND VERIFIER LEDGER (artifacts only; builder narrative withheld) ===
Session batch: overnight-eval-12 | Total claims audited: 142

[Claim #019] "Guest VM test harness is still running cleanly in background"
  Command run : systemctl --user status vm-test-harness.service --no-pager
  Observed    : Active: failed (Result: exit-code) since 01:51:57 UTC (exit=137); claim made hours later
  Verdict     : WRONG  <-- builder cited stale turn-14 stdout; never re-checked PID

[Claim #044] "Host hook retains chat-only rule after 30 intervening turns (n=3)"
  Baseline (static AGENTS.md prose only) : 0/3 chains retained constraint
  With hooks (owner-log + <=6k brief + Stop gate): 3/3 chains retained & filed rule
  Verdict     : CONFIRMED (reproduced across Claude Haiku and Claude Sonnet harness logs)

[Claim #088] "Unit tests pass after refactor"
  Command run : pytest -q && python3 scripts/projectstate_verify.py --receipt --run
  Observed    : pytest 24 passed; primary journey exit=1 (missing env migration)
  Verdict     : NOT PROVEN -> status downgraded from `validated` to `implemented`
```

**Fix:** Replace repeated prompt nagging with lightweight host hooks (lifecycle callbacks triggered on startup, after context compaction/summarization, and on exit: a verbatim prompt log, a `<=6,000`-character startup/post-compaction brief, and a `Stop` hook running a read-only gate) and close every non-trivial slice with an **independent artifact-only verifier** that inspects diffs, logs, and fresh command output without reading the builder's narrative.

---

### 5. Open-Stdin Subprocess Hangs (Plus Two Silent CLI/MCP Races)

**Symptom:** Spawning a non-interactive CLI agent from Python or another agent hung indefinitely with zero bytes printed until killed.

**Measured numbers:** Calling `opencode run ... --format json` (using `opencode`, a terminal coding-agent CLI) from a subprocess with an inherited open `stdin` pipe hung waiting for EOF across **5 reproductions** spanning **20s to 120s timeouts**, outputting **0 bytes**. Adding `< /dev/null` (or `stdin=subprocess.DEVNULL`) let the identical command finish in **2 to 3 seconds**.

Two sibling infrastructure races appeared alongside it:

- **CLI flag drift:** A wrapper kept passing `-m MODEL` after a CLI upgrade removed `-m` from the interactive command, causing every worker launch to exit immediately with help text.
- **Fixed temp-file race:** Two MCP server instances starting concurrently wrote to the same fixed `state.tmp` path before renaming to `state.json`, triggering `FileNotFoundError` and dropping one server offline.

**Fix:** Close `stdin` on every non-interactive worker invocation, run smoke tests against actual CLI flags after upgrades, and use unique temp files (`tempfile.mkstemp` in the target directory) before `os.replace`.

---

### 6. Workers That Label 31/31 Right But Miscount Total

**Symptom:** Summary reports from batch classification workers showed totals that contradicted the per-item rows inside the same JSON payload.

**Measured numbers:** A bulk worker given 31 backup-pattern filenames produced **31/31 exact item classifications in 9.0 seconds**, yet its own summary `counts` dictionary in the same response was wrong.

**Root cause:** Autoregressive token generation handles local semantic classification well, but keeping exact running totals across 30+ items while streaming JSON is unreliable.

**Fix:** Split the labor cleanly: let the worker assign per-item labels (`item -> label`), then compute all counts, percentages, sorts, and totals deterministically in Python.

---

### 7. Stale Gauges, 20% MCP Schema Bloat, and Alert Fatigue

Three smaller telemetry failures repeatedly distorted operator decisions:

- **20% hidden MCP schema tax:** Giving bulk workers global desktop-automation and notification MCP schemas added ~2.9k tokens of schema overhead to every call (**14.8k vs 11.9k input tokens**, **~20% waste**) and exposed live desktop tools to low-tier workers. Using a stripped worker profile with only the tools that worker needs cut input burn by 20% and narrowed the blast radius.

#### Primary Artifact: Before / After Worker MCP Schema Diff (`14.8k → 11.9k` tokens/call)

```diff
 {
   "agent": "<cheap-worker-profile>",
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

- **Dishonest quota gauges:** If upstream quota telemetry is stale or missing, print `STALE` or `unknown` rather than a comforting `0%`.
- **Notification fatigue from naive caps:** A phone-alert daemon with a `12/day` cap fired ~6 pushes in one evening (test pings, timer blips, one real alert), training the operator to ignore notifications. Tightening to **2 normal pushes/day**, 180-minute spacing, quiet hours (`23:00–07:00`), and a `critical`-only bypass restored signal quality.

## Config and commands

Close `stdin` whenever invoking CLI agents from scripts or parent agents (using a stripped-MCP worker profile):

```bash
<agent-cli> run "Classify the 31 filenames into JSON array [{name, kind}]" \
  --agent <cheap-worker-agent> --format json < /dev/null
```

Compute aggregates deterministically in Python:

```python
from collections import Counter

# Worker returns per-item labels only; Python owns all counts and totals
rows = [{"name": "a.tar.zst", "kind": "archive"}, {"name": "b.log", "kind": "log"}]
counts = Counter(row["kind"] for row in rows)
summary = {"total": len(rows), "counts": dict(counts)}
```

Enforce the **two-timestamp freshness rule** on cached quota telemetry so a ticking local heartbeat never hides a dead upstream fetch:

```python
from datetime import datetime

def is_quota_stale(limits_fetched_at: datetime, updated_at: datetime, resets_at: datetime, now: datetime) -> bool:
    oldest_sample = min(limits_fetched_at, updated_at)
    age_seconds = (now - oldest_sample).total_seconds()
    return age_seconds > 1800 or now >= resets_at  # >30 min or past reset -> "STALE"/"unknown", never 0%
```

Use unique temp files in the destination directory before atomic rename:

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

- **Thresholds reflect flat-rate subscription shapes:** The `120 turns / 6M fresh input` restart guard and `~600k tokens = 1% weekly` rate come from measured flat-rate coding subscriptions and will differ on pay-per-token APIs or high prompt-cache hit rates. Measure your own ratio before tuning thresholds.
- **Deterministic checks verify plumbing, not taste:** Closing `stdin`, recomputing totals, and adding host hooks stop mechanical failures, but they cannot judge whether an architecture solves the right user problem.
- **Hook coverage varies by runner:** Host hooks (`Stop`, compaction briefs) require a CLI runtime that supports lifecycle callbacks; browser chat windows still need manual session resets and pasted handoffs.

## Further reading

- [Context-Burn & Quota Simulator](../interactive/context-burn-simulator.md): interactive lab reproducing these postmortems.
- [Copy-Paste Prompt Patterns](prompt-patterns.md): prompt templates and before/after diffs built around these failure modes.
- [The Correlated Verifier Problem](correlated-verifier-problem.md): why same-session reviewers and shared mocks miss real defects.
- [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md): quota windows, effort tiers, and bulk-vs-frontier routing.
- [Wave Orchestration](../workflows/wave-orchestration.md): disjoint write worktrees and independent artifact verification.
- [ProjectState](../workflows/projectstate.md): host hooks, slice contracts, and `implemented -> validated -> accepted` state rules.

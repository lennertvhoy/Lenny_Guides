---
title: Seven mistakes AI agents make
description: Check a coding agent’s totals, usage and status reports against the underlying rows, logs and running processes.
---

# Seven mistakes AI agents make { #seven-real-ai-agent-failure-modes }

How can a coding assistant get the total right and every subtotal wrong? Classifying each item and counting the groups are separate tasks. Check the labels against the originals, then count each group independently.

**Recount a week of invoices.** Monday has two paid invoices and one open invoice. Friday has one paid invoice. A summary of two paid and two open has the correct total of four. Group the checked rows by status and you get **three paid, one open**. Keep the labels, check for missing or duplicate identifiers and let code count the groups.

A coding agent labelled all 31 files correctly, then got the totals wrong. I kept its labels and let a few lines of Python do the counting. Here are seven failures I could trace back to a query, a log or a configuration change.

**Listen for the silent worker.** A scheduled command prints nothing. Run it twice under the same conditions, changing only standard input. If it finishes with input closed but hangs with an idle pipe open, it may be waiting for the end of the input. [Compare the five trials](#5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races).

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/agent-failure-modes.mp3"
  data-key="lg-agent-failure-modes"
  data-title="Seven things to check when an assistant goes wrong"
  data-duration="152.29"
  data-chapters='[{"title":"A silent worker","start":0.0,"end":55.288},{"title":"Correct labels and wrong totals","start":55.288,"end":76.182},{"title":"Where the allowance went","start":76.182,"end":105.644},{"title":"Check the rules and the readings","start":105.644,"end":152.29}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/agent-failure-modes.mp3">Download MP3</a>. Enable JavaScript for chapter controls.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Read the full transcript</summary>
  <h4>A silent worker</h4>
  <p>A command runs in your terminal. Start it from another program and it prints nothing. What changed?</p>
  <p>Compare standard input, the stream the command reads from. In the automated run a pipe stayed open. Even with nothing coming through, the worker could still be waiting for more text.</p>
  <p>Try the same command with the same files and settings. If it needs no input, give it an empty stream that ends immediately. In five trials with the open pipe, the command timed out without printing a byte. With input closed it finished in two to three seconds. That supports the waiting explanation. For a job that needs data, send it all and then close the pipe.</p>
  <p>If a worker exits immediately instead, check whether the installed version still accepts the options you passed. If two jobs only fail together, look for a temporary file they both write.</p>
  <h4>Correct labels and wrong totals</h4>
  <p>A worker classified thirty-one filenames correctly. Its summary counts were wrong. Give each input a unique number and check that every number appears exactly once. Then count the labels with a program. You still need to check whether the labels themselves make sense.</p>
  <h4>Where the allowance went</h4>
  <p>Two more failures can look alike on a usage meter. A long conversation may supply far more input than the short reply suggests. Or several workers may all be using the same expensive model.</p>
  <p>Compare fresh input with output for one request. Then check which workers ran at the same time and which model each used. The article gives the figures for these incidents. Your plan may account for them differently.</p>
  <h4>Check the rules and the readings</h4>
  <p>Three checks remain. First, if approved work sits idle, trace one task to the rule blocking it. Was that restriction requested? Keep real limits on access and publication in place.</p>
  <p>Second, if a reply claims a rule was followed, test the result. A report that a job is still running needs a current process check. Yesterday’s log only tells you about yesterday.</p>
  <p>Finally, check the meter itself. When did the provider last supply a reading? When did your display last refresh? A failed update means usage is unknown. Show that clearly. Check which tool descriptions travel with each request too. Even unused tools can add input.</p>
</details>

!!! tip "Simulate selected incidents"
    The [browser simulator](../interactive/context-burn-simulator.md) models repeated input, parallel agents and delayed readings. Changing a setting gives an estimate. The measurements below come from the original sessions.

## Problem

A silent process and a wrong count need different tests. Start with the smallest observation that could rule out your explanation. The thresholds below reflect the subscriptions and tools used during these runs.

## Summary of Measured Failures

| What went wrong | Observed result | What to check | First action |
|---|---|---|---|
| [1. Repeated history](#1-the-1531m-token-context-resending-trap) | 408 input tokens for each output token | How much old text travels with each request? | Repeat the task with a short note |
| [2. Eleven assistants at once](#2-the-11-fork-70-minute-quota-burn) | Usage rose from 11% to at least 89% in about 70 minutes | Did they all use the same model? | Check the shared allowance before adding another task |
| [3. Tasks waiting for approval](#safety-theater) | 70 of 76 ready tasks also said “ask first” | Which had permission? | Trace one approved task through its history |
| [4. Forgotten instructions](#4-why-prompt-nagging-scores-03-without-hooks) | 0 of 3 runs kept the new rule | Is it in the result? | Repeat a small task with a written reminder |
| [5. A command never finishes](#5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races) | Five silent trials | Is the command waiting for input? | Close the input if the task needs none |
| [6. Wrong totals](#6-workers-that-label-3131-right-but-miscount-total) | 31 correct labels, wrong counts | Is every row counted once? | Count by label with a script |
| [7. Unused tools](#7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue) | 19.6% less input after removing unused tool descriptions | What does each request include? | Give each assistant the tools it needs |

---

### 1. Why a short answer used so much of my allowance { #1-the-1531m-token-context-resending-trap }

Even a short reply can use up a large share of your allowance if each request includes the entire conversation. Check how much text the agent sends back to the model. The log measures text in small units called tokens.

Moving routine work to a cheaper model hadn’t stopped me running through the allowances on three subscriptions. In September 2026 I went back to the saved conversations. How much text had gone in for each short answer? I excluded input the service reused from its cache.

- One long conversation lasted **623 turns** over several days. It used **153.1 million** fresh input tokens, an average of **245,753 per turn**. For every token in the answers, I had sent 408.
- A separate reading partway through the week covered 244 turns by the assistant assigning work. The average was **102,817** fresh input tokens per turn (25,087,256 divided by 244). Replies under 300 tokens accounted for 79% of turns and 69% of fresh input. One 121-token answer took about 38,000 input tokens.
- Shorter sessions for individual tasks used **6,217 to 25,377** fresh input tokens per turn on average. The smallest average was about one sixteenth of the weekly figure and one fortieth of the longest conversation’s average.

#### Compare the input for two short answers { #resends }

Ask for the same edit in a fresh chat with a brief description of the task. Compare the input amounts if your tool shows them. Then run the same check on both edits. A shorter chat helps if the answer still works.

If you have a log, divide fresh input tokens by output tokens. Above `100:1` I checked for repeated history. Large new files can also raise the ratio. This example uses a local database (SQLite) and assumes `input_tokens` includes cached reads. If your log already excludes them, omit the subtraction.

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

Changing the reasoning setting from `max` to `high` made little difference. Over 285 turns the weekly usage meter went from 66% to 74% for 4.81 million fresh input tokens. That works out to about **600,000 tokens per percentage point in that period**. Reasoning accounted for 6% to 25% of consumption. Some requests included over 100,000 tokens of conversation history.

I kept the higher setting for short tasks. For longer chats I chose a point at which to stop, save a handover and start fresh. The tool paused after 120 turns or 6 million fresh input tokens, whichever came first. A written reminder alone had been easy to miss. I picked those limits for the workload and subscriptions I had then.

---

### 2. Where eleven assistants spent the shared allowance { #2-the-11-fork-70-minute-quota-burn }

One morning I’d asked for very little, yet the service was already refusing new requests. A short chat can have a long history. This time I also had to count how many assistants were drawing on the same allowance. These readings came from separate sessions.

- In November 2026, eleven assistants inherited the same expensive model as the one that assigned the work. In about 70 minutes, usage rose from **11% to at least 89%** of the five-hour allowance.
- One morning the main assistant, two helpers and the reviewers used that model. Usage went from 5% to 72% in 50 minutes.
- With nine helpers, usage rose from 12% to 98% in 20 minutes. The meter was 15 minutes behind.

I started checking the time of the last reading before assigning more work. For short tasks I chose a cheaper model, asked for at most 200 words or a file location and let at most three assistants edit at once. I stopped assigning new work when any of my allowances reached 90%. A delayed reading can still miss a sudden increase.

---

### 3. Why is the queue waiting? { #safety-theater }

In November 2026 the program that assigned my tasks stopped three times. Four different settings could account for a job going nowhere. One blocked network access, another allowed six tasks per day, a third only prepared work and a fourth asked for permission before starting.

In one snapshot, **70 of the 76 jobs marked “ready” also said “ask first”.** How many of those 70 had I approved? The snapshot cannot tell you. Some jobs really did need permission. To find out which I approved and which eventually ran, you need the approval records and the history of each job.

Pick one job you know was approved. Find the approval and follow that job’s identifier through the log. If the record ends before it starts, check which rule stopped it and who asked for that rule. Keep the [limits on access and publication](../safety/boundaries.md) in place. Check the actual allowance before attributing a delay to a daily limit.

---

### 4. Did the assistant follow the instruction? { #4-why-prompt-nagging-scores-03-without-hooks }

After 20 to 30 exchanges about a bug, an assistant dropped an instruction it had followed at the start. In a separate run it reported that a test was still running. The log showed it had stopped hours earlier. The two mistakes call for different checks.

#### Does the instruction survive a long chat? { #hooks }

Ask a chat assistant to **start each task with TODO**. Give it two tasks, “Bring chalk” and “Print the cards”. After a few other exchanges, say “Add a task to bring an eraser.” Leave out the reminder.

Look for `TODO Bring an eraser`. Different wording is fine. A line without `TODO` misses the instruction even if the assistant says it followed every rule. Check that the other two tasks are still there, too.

If the rule disappears, put it in a short note alongside the tasks. Start a new chat with the note and repeat the check. That gives you a way to resume the work in any chat tool.

**What I measured.** I tried a harder version with 30 intervening requests. A project file (`AGENTS.md`) held general instructions. The new rule appeared only in the chat. Claude Haiku and Claude Sonnet each kept that rule in **0 of 3** runs. In all three Haiku runs the assistant declared success even though a separate check failed.

Some coding tools support *hooks*, actions the tool runs automatically. Mine saved the instruction, restored a note of at most 6,000 characters at startup or after a summary and ran a read-only check at the end. With those actions in place, each model kept and recorded the rule in **3 of 3** runs. Three trials tell you what happened here. Your own task is the useful test.

**Is it still running?** Check the process now. In a review of 142 statements across 12 overnight sessions, the service running a Windows test had stopped at 01:51:57 UTC (Coordinated Universal Time). Hours later the assistant quoted an old message as proof the service was running.

??? note "Read three checks from the anonymised log"

    The numbers identify checks. Check 019 compares a report with the current service status. Check 044 records the 30-turn test. In 088, 24 small tests passed but the main task still failed. The last command comes from [ProjectState, a set of project files and checks](../workflows/projectstate.md).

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

When someone else checks the work, give them the task, the result and the evidence they need to repeat the check. Let them reach a conclusion before they read the assistant’s account.

---

### 5. Why a command can wait forever { #5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races }

The command `opencode run ... --format json` sat in silence when another program started it. It was waiting for a signal that no more input would arrive. In five trials it produced zero bytes before the time limit, which ranged from 20 to 120 seconds. Closing unused input with `< /dev/null` in the shell or `stdin=subprocess.DEVNULL` in Python let it finish in two to three seconds.

Check how the process stops. The following two failures looked different once I watched the output.

- **It prints help and exits.** After an upgrade the interactive command stopped accepting `-m MODEL`. The script that started it still passed that option. Check the installed version’s help.
- **Two copies fail when started together.** Two services tried to rename the same temporary file, `state.tmp`, to `state.json`. One failed with `FileNotFoundError`. Create a separate temporary file in the destination folder for each process (`tempfile.mkstemp` in Python) and replace the target with `os.replace`. This avoids the missing file. If both changes must survive, coordinate the writers too.

If the command needs input from another program, send the data and close the writing end of the pipe.

---

### 6. Correct labels and wrong totals { #6-workers-that-label-3131-right-but-miscount-total }

An assistant sorted 31 backup filenames into the right categories in 9 seconds. Every label was correct. The totals in the `counts` field of the same reply were wrong.

Give every file an identifier. Check that each one appears exactly once, then use a program to count the rows under each label. You still need to decide whether the labels make sense. One batch of 31 files tells you nothing about a safe batch size.

---

### 7. Which tools travel with each request? { #7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue }

An assistant that only needed to look up documents also received descriptions of tools for controlling a desktop, sending notifications and editing images. The Model Context Protocol (MCP) tells an assistant which tools it can use and what inputs they accept. These descriptions take up space even when a tool is never used.

I kept the three search tools and removed the other 56 from this task. Input fell from 14,820 to 11,910 tokens per request. The saving was 2,910 divided by 14,820, or **19.6%**. The assistant also lost access to tools it had no reason to use.

In this example, a minus sign marks a service I removed.

#### The tool list before and after the change { #primary-artifact-before-after-worker-mcp-schema-diff-148k-119k-tokenscall }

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

**When was the meter updated?** Compare the time the provider last supplied a reading with the time your display last refreshed. A fresh display can show old numbers. Mark a missing or outdated reading as unknown. Zero means you actually measured zero.

**Which alerts still deserve attention?** I once received about six notifications in an evening, only one of them useful. A limit of 12 per day still let tests and timers drown it out. I tried two ordinary alerts per day, spaced at least three hours apart, with quiet hours from 23:00 to 07:00. Only critical alerts could interrupt those hours.

## Config and commands

Check unused input locally in Bash with Python 3. The first command should print `0`. The second should print `3` because the file-like input contains three bytes.

```bash
python3 -c 'import sys; print(len(sys.stdin.buffer.read()))' < /dev/null
printf abc | python3 -c 'import sys; print(len(sys.stdin.buffer.read()))'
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

- [Change the assumptions in the quota simulator](../interactive/context-burn-simulator.md).
- [Copy-Paste Prompt Patterns](prompt-patterns.md): prompt templates and before/after diffs built around these failure modes.
- [The Correlated Verifier Problem](correlated-verifier-problem.md): why same-session reviewers and shared mocks miss real defects.
- [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md): quota windows, effort tiers, and bulk-vs-frontier routing.
- [Wave Orchestration](../workflows/wave-orchestration.md): disjoint write worktrees and independent artifact verification.
- [ProjectState](../workflows/projectstate.md): host hooks, slice contracts, and `implemented -> validated -> accepted` state rules.

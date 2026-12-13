---
description: Operational decision rules for AI engineering—the 4-lane routing ladder, Two-Strike Simplification, real hard limits vs. fake red tape, and a compact anti-patterns index.
---

# Mental Models, Anti-Patterns & Decision Trees

Operational heuristics for deciding when to script, when to delegate to cheap workers, when to stop patching, and where real safety boundaries sit.

!!! tip "Use the interactive router"
    Want to score a concrete task against these rules and copy a scoped brief immediately? Open the **[Delegation & Compute Router](../interactive/delegation-router.md)**.

## Problem

Teams burn most of their time and token budget not on hard engineering problems, but on routing mistakes: throwing a frontier reasoning model at a 30-line file sweep, piling fallback hacks onto a broken boundary, trusting green unit mocks while the real service is dead, or wrapping local automations in approval gates nobody asked for.

Without explicit decision rules, agents default to whichever path looks polite and active—usually adding complexity, burning quota, or halting behind red tape.

## What actually works

### 1. Capability-vs-Cost Routing Ladder

Route every task to the cheapest lane capable of doing it accurately, checked against live rolling quota windows before spawning any worker:

```mermaid
flowchart TD
    T["Incoming Task"] --> Q{"Quota window >= 90%?"}
    Q -- Yes --> H["HOLD new forks; wrap up active workers; run local scripts only"]
    Q -- No --> D{"Can deterministic code solve it?<br/>(grep, Python, FTS5, schema check)"}
    D -- Yes --> L1["Lane 1: Zero-Token Script<br/>(<100 ms, deterministic output)"]
    D -- No --> B{"Is it bulk, mechanical, or bounded?<br/>(classify, draft, rename, test run)"}
    B -- Yes --> L2["Lane 2: Cheap Bulk Worker<br/>(closed stdin, lean MCPs, names/paths only)"]
    B -- No --> L3["Lane 3: Frontier Model (max effort)<br/>(architecture, causal diagnosis, craft)"]
    L2 --> V["Lane 4: Independent Verifier<br/>(reads artifacts, diffs & real runs only)"]
    L3 --> V
    V --> P{"Primary journey + receipts pass?"}
    P -- Yes --> DONE["Mark Validated -> Human Accepts"]
    P -- Two strikes at same boundary --> SIMP["Trigger Two-Strike Simplification"]
```

**Lane rules:**

1. **Deterministic Scripts First (Zero Tokens):** File inventories, sorting, counting, regex scans, YAML/JSON validation, and SQLite FTS5 searches (`~60 ms` across 6,200 chunks) belong in Python, Bash, or `ripgrep`. Never spend LLM tokens to count lines or sum dictionaries.
2. **Cheap Bulk Worker Lane:** Mechanical refactors, per-item labeling, log triage, and test execution run on fast worker tiers (`bulk=low`, `standard=high` effort) with closed `stdin` (`< /dev/null`), unused desktop MCPs stripped out, and prompts carrying only names, paths, and counts.
3. **Capability-Matched Frontier Lane:** Reserve flagship reasoning and creative models (`hard=max`) for architecture, causal diagnosis, pedagogy, and UI craft—never routine sweeps or automation glue.
4. **Independent Verifier (Artifacts Only):** A separate verifier checks `git diff`, files on disk, and real command outputs without reading the builder's narrative summary.

**Quota thresholds:**

- `< 60%` rolling window: normal operation.
- `>= 60%`: caution—avoid speculative parallel fan-outs.
- `>= 90%`: hard hold—start no new forks or batches on that provider; let running agents wrap up safely and fall back to local deterministic paths.

To trigger this split mid-session without writing a policy doc, see [Live Usage-Budget & Capability-Split Steering](./field-prompting-techniques.md#12-live-budget-steering).

---

### 2. Two-Strike Simplification

When fixing a flaky integration, compositor rule, or deployment boundary:

1. **Strike 1:** Fix the evidenced root cause and run the primary user journey.
2. **Strike 2:** If the **same delivery boundary** fails again after a second patch, **stop layering workarounds**.
3. **Simplify:** Write down the assumption that proved false, remove or bypass one moving part (an extra wrapper, background daemon, cache layer, or indirection), and rerun the smallest end-to-end journey directly.

Adding a third fallback on top of two failed patches almost always turns one bug into an opaque state machine. For the live conversational triggers that break loops and shrink scope mid-flight, see [Fresh-Eyes Escalation](./field-prompting-techniques.md#6-fresh-eyes-escalation), [The Anti-Brittleness Pass](./field-prompting-techniques.md#8-anti-brittleness-pass), and [Blast-Radius Snapback](./field-prompting-techniques.md#9-blast-radius-snapback).

---

### 3. Real Hard Limits vs. Fake Red Tape

Agents routinely confuse *doing nothing* with *being safe*. Separate unrequested ceremony from genuine invariants:

| Fake Red Tape (Remove Immediately) | Real Hard Limits (Non-Negotiable) |
|---|---|
| Delivering requested automations in dry-run or shadow mode by default | **1. Secrets:** Never print, commit, copy, or expose keys, tokens, or credentials (and use existing agent-created release keys via automation without printing them). |
| Invented daily task caps (e.g., `"max 6 tasks/day"`) instead of live quota meters | **2. Live Physical Desktop:** Never automate the operator's active cursor/display; run GUI agents inside an isolated headless nested compositor. |
| `"Prepare only, then ask permission"` queues on tasks the user already ordered | **3. Irreversible External Actions:** Never send outbound messages, publish, pay, push to unowned remotes, or delete unique data without a backup or explicit go-ahead. |
| Off-by-default switches or asking `"Shall I turn it on?"` after `"Build it"` | **4. Employer / PII / MFA Boundaries:** Never leak work accounts, student/client PII, or GDPR data into logs, commits, or external models; never automate MFA sign-in pages. |
| No-network sandboxes blocking local tools the user's own shell can run | **5. Concurrent Session Hygiene:** Never discard dirty edits from sibling agents; re-read shared logs before appending and stage only your own files. |
| Stretching external safety rules to block local, reversible file edits | **6. Live Workload Priority:** Never run heavy test suites, disk scans, or GPU jobs while the operator is in a latency-sensitive full-screen session or live presentation. |

Policy rule: **Safe and doing nothing is failed work.** Deliver requested tools switched on and verified against real requests (see the [92% queue-freeze postmortem](./agent-failure-modes.md#3-safety-theater-freezing-92-of-an-autonomous-queue) and the one-sentence [Authority Flip](./field-prompting-techniques.md#5-authority-flip)).

---

### 4. Verifiable Demos Over Green Mocks

Unit tests with fakes are fast and useful for checking pure logic, but they prove nothing about integration boundaries. Enforce a strict **precedence of truth**:

1. **Implemented:** Code exists on disk.
2. **Validated:** The named **primary user journey** executed against the real runtime and passed.
3. **Accepted:** An explicit human decision is recorded.

Passing unit tests, linters, or a clean `git status` **cannot** turn an unrun or failing user journey green. In hexagonal runtimes (see [CognitionState](../workflows/cognitionstate.md)), deterministic mocks (`FakeModel` + `DeterministicClock`) prove bit-identical state transitions *before* attaching an LLM—and an independent verifier then proves the live journey in a clean temporary clone of `HEAD`, writing a SHA-bound receipt **outside** the repository so tool-observed runs (`run passed` / `run FAILED` / `receipt stale`) cannot be confused with self-typed claims (`record only`).

---

### 5. Anti-Patterns Index

Each row links directly to the primary-source audit and raw trace in [Agent Failure Modes](./agent-failure-modes.md) or the relevant Linux guide:

| What looks smart | Why it breaks (and primary receipt) |
|---|---|
| Keeping one long-lived coordinator chat so it "remembers everything" | Re-sending huge transcripts drives extreme input/output ratios and drains flat-rate plans — see [Context-Resending Postmortem](./agent-failure-modes.md#1-the-1531m-token-context-resending-trap) & [Simulator](../interactive/context-burn-simulator.md). |
| Downgrading reasoning effort (`max → high`) instead of resetting sessions | Thinking tokens are a minor fraction of burn; shorten sessions mechanically instead of dulling judgment — see [Postmortem #1](./agent-failure-modes.md#1-the-1531m-token-context-resending-trap). |
| Letting parallel sub-agents inherit the parent flagship model | Multiplies burn across forks and overshoots lagged provider meters — see [11-Fork Postmortem](./agent-failure-modes.md#2-the-11-fork-70-minute-quota-burn). |
| Giving every worker every global MCP tool "just in case" | Pads every prompt with unused schema tokens and expands blast radius — see [MCP Schema Diff](./agent-failure-modes.md#7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue). |
| Asking an LLM worker to label items *and* sum summary counts | Models classify accurately yet miscount their own JSON arrays — see [Lying Worker Totals](./agent-failure-modes.md#6-workers-that-label-3131-right-but-miscount-total). |
| Relying on `AGENTS.md` prose alone for multi-hour rules | Static prose decays over long runs without host hooks and compaction briefs — see [Host-Hook Postmortem](./agent-failure-modes.md#4-why-prompt-nagging-scores-03-without-hooks). |
| Defaulting missing or stale quota gauges to `0%` | Masks dead telemetry; enforce two-timestamp freshness and print `STALE`/`unknown` — see [Stale Gauges](./agent-failure-modes.md#7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue). |
| Capping background jobs with Btrfs `io.max` | Holding Btrfs commit locks stalls uncapped foreground apps for tens of seconds; use `AllowedCPUs` and freezing instead — see [Gaming & X3D](../linux/gaming-coexistence-and-x3d.md). |

## Config and commands

Store the coding worker and verifier models in **one manifest** (`agents.yaml`) rather than hardcoding model strings across scripts and markdown files (which caused `110` `ModelUnavailableError` failures/day in production after model retirements):

```yaml
# Single source of truth for agent routing ("One Value")
workers:
  model: "provider/fast-worker-model"
  effort_tiers:
    bulk: low
    standard: high

verifier:
  model: "provider/reasoning-verifier-model"
  effort: max
```

Scripts resolve the active worker dynamically (`fleet get model` or `"@workers.model"` dereferencing), and a scheduled drift check exits `1` if any hardcoded model ID appears outside the manifest.

For independent journey verification, run the verifier against a clean temporary clone of `HEAD` and store the receipt outside the repo:

```bash
# Independent journey receipt check (runs against clean HEAD clone)
python3 scripts/projectstate_verify.py --receipt --run
```

## Failure modes and honest limits

- **Cheap workers fail silently without narrow briefs:** Routing a vague architectural task to `bulk=low` wastes more tokens on retries than using the frontier lane once. Use cheap lanes only when file paths, schemas, and deterministic checks are explicit.
- **Receipts freeze at `HEAD`:** A clean receipt only proves the committed `HEAD` passed the recorded primary journey under the checked environment. Dirty worktree edits, expired upstream API tokens, or external service changes invalidate the signal immediately.
- **Two-Strike Simplification still requires taste:** Removing a moving part fixes tangled workarounds, but deciding *which* abstraction is accidental versus load-bearing remains an engineering judgment call.

## Further reading

- [Delegation & Compute Router](../interactive/delegation-router.md) — live interactive decision tree + brief builder
- [Context-Burn & Quota Simulator](../interactive/context-burn-simulator.md) — live simulation of session guards and parallel waves
- [Field Prompting Techniques](./field-prompting-techniques.md) — 13 short mid-session steering moves applying these heuristics live
- [The Prompt Armory](./prompt-patterns.md) — copyable prompts and before/after diffs implementing these rules
- [Agent Failure Modes](./agent-failure-modes.md) — primary-source audits behind the anti-patterns index
- [No-BS Glossary & Theses](./no-bs-glossary.md) — sharp definitions and 8 lessons from 4 years of building
- [Conscious Delegation](../essays/conscious-delegation.md) — why human judgment and automation boundaries belong together

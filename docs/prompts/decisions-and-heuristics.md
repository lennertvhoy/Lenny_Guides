# Mental Models, Anti-Patterns & Decision Trees

Operational heuristics for deciding when to script, when to delegate to cheap workers, when to stop patching, and where real safety boundaries sit.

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
2. **Cheap Bulk Worker Lane:** Mechanical refactors, per-item labeling, log triage, and test execution run on fast worker tiers (`bulk=low`, `standard=high` effort) with closed `stdin` (`< /dev/null`), desktop/GUI MCPs stripped out (saving ~20% input tokens), and prompts carrying only names, paths, and counts.
3. **Capability-Matched Frontier Lane:** Reserve flagship reasoning and creative models (`hard=max`) for architecture, causal diagnosis, pedagogy, and UI craft—never routine sweeps or automation glue.
4. **Independent Verifier (Artifacts Only):** A separate verifier checks `git diff`, files on disk, and real command outputs without reading the builder's narrative summary.

**Quota thresholds:**

- `< 60%` rolling window: normal operation.
- `>= 60%`: caution—avoid speculative parallel fan-outs.
- `>= 90%`: hard hold—start no new forks or batches on that provider; let running agents wrap up safely and fall back to local deterministic paths.

---

### 2. Two-Strike Simplification

When fixing a flaky integration, compositor rule, or deployment boundary:

1. **Strike 1:** Fix the evidenced root cause and run the primary user journey.
2. **Strike 2:** If the **same delivery boundary** fails again after a second patch, **stop layering workarounds**.
3. **Simplify:** Write down the assumption that proved false, remove or bypass one moving part (an extra wrapper, background daemon, cache layer, or indirection), and rerun the smallest end-to-end journey directly.

Adding a third fallback on top of two failed patches almost always turns one bug into an opaque state machine.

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

Policy rule: **Safe and doing nothing is failed work.** Deliver requested tools switched on and verified against real requests.

---

### 4. Verifiable Demos Over Green Mocks

Unit tests with fakes are fast and useful for checking pure logic, but they prove nothing about integration boundaries. Enforce a strict **precedence of truth**:

1. **Implemented:** Code exists on disk.
2. **Validated:** The named **primary user journey** executed against the real runtime and passed.
3. **Accepted:** An explicit human decision is recorded.

Passing unit tests, linters, or a clean `git status` **cannot** turn an unrun or failing user journey green. In hexagonal runtimes (`domain/`, `ports/`, `application/`, `adapters/`), deterministic mocks (`FakeModel` + `DeterministicClock`) prove bit-identical state transitions *before* attaching an LLM—and an independent verifier then proves the live journey in a clean temporary clone of `HEAD`, writing a SHA-bound receipt **outside** the repository so tool-observed runs (`run passed` / `run FAILED` / `receipt stale`) cannot be confused with self-typed claims (`record only`).

---

### 5. Anti-Patterns Table

| What looks smart | What actually breaks |
|---|---|
| Keeping one long-lived coordinator chat so it "remembers everything" | Re-sending 100k+ tokens every turn hits **408:1** input/output ratios (`153.1M` fresh input tokens over `623` turns), draining subscriptions even on cheap tiers. |
| Downgrading reasoning effort from `max` to `high` to save quota | Thinking tokens are only **6–25%** of burn; you get worse architectural judgment while still paying ~`600k` fresh input tokens per `1%` weekly quota. |
| Letting sub-agents inherit the parent session's flagship model | Eleven parallel forks can jump a 5-hour quota window from **11% to 89% in 70 minutes**. |
| Giving every worker every global MCP tool "just in case" | Unused desktop/notification schemas add **~20% input token overhead** (`14.8k` vs `11.9k`) per call and hand GUI control to low-tier workers. |
| Asking an LLM worker to classify items and also return summary `counts` | Workers produce `31/31` exact per-item labels yet miscount their own totals inside the same JSON payload. |
| Putting strict behavioral rules in `AGENTS.md` prose alone | Over `30` distracting turns, static rules retain **0/3** owner constraints unless reinforced by host hooks and compact post-compaction briefs. |
| Inferring remaining quota from local logs or defaulting missing gauges to `0%` | Local logs miss concurrent sessions and cache hits; unverified/stale (`>30 min`) gauges must print `unknown` or `STALE`, never a fake `0%`. |
| Applying `io.max` bandwidth limits to keep background jobs polite | Holding Btrfs log/commit locks under an `io.max` cap stalls uncapped apps for up to **37 seconds** while NVMe `%util` looks idle; use `AllowedCPUs` and service freezing instead. |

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
# Example independent journey receipt check (runs against clean HEAD clone)
python3 scripts/projectstate_verify.py --receipt --run
```

## Failure modes and honest limits

- **Cheap workers fail silently without narrow briefs:** Routing a vague architectural task to `bulk=low` wastes more tokens on retries than using the frontier lane once. Use cheap lanes only when file paths, schemas, and deterministic checks are explicit.
- **Receipts freeze at `HEAD`:** A clean receipt only proves the committed `HEAD` passed the recorded primary journey under the checked environment. Dirty worktree edits, expired upstream API tokens, or external service changes invalidate the signal immediately.
- **Two-Strike Simplification still requires taste:** Removing a moving part fixes tangled workarounds, but deciding *which* abstraction is accidental versus load-bearing remains an engineering judgment call.

## Further reading

- [The Prompt Armory](./prompt-patterns.md) — concrete copyable prompts implementing these rules
- [Agent Failure Modes](./agent-failure-modes.md) — full postmortem numbers behind the anti-patterns table
- [No-BS Glossary & Theses](./no-bs-glossary.md) — sharp definitions and 8 lessons from 4 years of building
- [Conscious Delegation](../essays/conscious-delegation.md) — why human judgment and automation boundaries belong together
- [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md) — practical model tiering and fallback setups
- [Gaming Coexistence & X3D](../linux/gaming-coexistence-and-x3d.md) — why `AllowedCPUs` + service freezing beats `io.max`

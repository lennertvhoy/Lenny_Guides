# Wave Orchestration & Compute Routing

Run multi-agent work in bounded specialist waves with one-writer-per-worktree isolation, single-value model configs, real quota gates, and independent artifact-only verification.

## Problem

Unstructured agent delegation burns flat-rate subscriptions and produces unverifiable diffs through four measured failure modes:

- **The 11-fork quota meltdown:** When sub-agents inherit the parent session's flagship model by default, parallel fan-outs multiply cost silently. Eleven parallel forks burned a rolling 5-hour quota window from **11% to 89% in 70 minutes**; on another morning, one flagship session plus two inheriting sub-agents and flagship reviewers pushed **5% to 72% in 50 minutes**.
- **The 153M-token context-resending trap:** A long-lived coordinator session running **623 turns** consumed **153.1M fresh (uncached) input tokens** (`408:1` input-to-output ratio; **102,817 fresh input tokens per turn** average). **79%** of turns emitted fewer than 300 output tokens yet burned **69%** of all fresh input tokens. Measuring the weekly meter (`66% -> 74%` over 4.81M fresh input tokens) showed **~600,000 fresh input tokens = 1% of the weekly window**, while thinking tokens were only **6–25%** of the burn. Re-sending a bloated transcript—not reasoning depth—was the account-killer.
- **Open-stdin subprocess hangs:** Calling `opencode run ... --format json` from another process with an open stdin pipe hangs indefinitely waiting for EOF (`0` bytes output across 20s–120s timeouts).
- **Hidden schema tax & bad counts:** Attaching desktop-GUI and notification MCP schemas to bulk workers added ~3k input tokens per call (`14.8k` vs `11.9k` tokens, **20% waste**) and exposed live GUI tools to cheap workers. Separately, a bulk worker that classified **31/31** filenames accurately in **9.0s** still returned a wrong summary `counts` dictionary.

## What actually works

Treat multi-agent execution as a four-stage pipeline with strict write isolation, narrow briefs, and deterministic checks around every LLM step.

```mermaid
flowchart LR
    q{"Quota check<br/>(< 60% / < 90% hold)"} -->|OK| scout["Wave 1: Scout<br/>(read-only, shared checkout)"]
    q -->|">= 90% window"| hold["HOLD new forks;<br/>wrap up & fall back to scripts"]
    scout -->|"compact file brief"| build["Wave 2: Build<br/>(disjoint git worktrees,<br/>1 writer per checkout)"]
    build --> polish["Wave 3: Polish<br/>(targeted lint/hygiene,<br/>cheap bulk lane)"]
    polish --> verify["Wave 4: Independent Verifier<br/>(artifacts & diffs only,<br/>max effort)"]
```

### The 4-stage wave model

1. **Scout (read-only):** Parallel read-only researchers may share a directory. Give each scout a narrow question and require a written report file rather than scraping narrow terminal panes.
2. **Build (disjoint write scopes):** **One writer per checkout.** Parallel code writers must work in separate `git worktree` checkouts and own non-overlapping file lists. Cap live concurrent workers (for example, max 4) and require negative constraints (*"do not commit, push, or touch files outside `<paths>`"*).
3. **Polish (cheap bulk lane):** Mechanical renames, formatting, and schema/lint passes run as deterministic scripts first, then on the cheap bulk worker lane with lean tool schemas and closed stdin (`< /dev/null`).
4. **Independent Verifier (artifacts only):** A dedicated verifier (`verifier.model` at `max` effort, or an independent journey script) inspects **only** the resulting files, `git diff`, and raw test outputs—never trusting the builder's summary claim.

### The 4-lane compute routing ladder

Pick the cheapest adequate lane before invoking any model:

| Lane | Use for | Rules & safeguards |
| :--- | :--- | :--- |
| **1. Deterministic scripts** | Inventories, file sweeps, counting, sorting, regex, YAML/JSON validation, FTS5 search | Zero LLM tokens. Always recompute counts and totals in code after worker labeling. |
| **2. Cheap bulk worker** | Classification, log triage, mechanical refactors, boilerplate drafts | Close stdin (`< /dev/null`), strip unrelated MCP schemas (`-20%` input tokens), pass names/paths/counts only—never secrets or PII. |
| **3. Frontier judgment** | Architecture, causal debugging, visual/UI polish, teaching design | Keep `max` reasoning enabled; guard session size mechanically rather than downgrading reasoning effort. |
| **4. Independent verifier** | Closing slices and validating wave outputs | Separate context from the builder; reads diffs, artifacts, and real command exits only. |

### Single-value model fleet & quota-window discipline

- **One manifest for model IDs:** Hardcoding model names across agent markdown files, cron scripts, and JSON configs causes silent failures when providers retire a model (producing waves of `ModelUnavailableError` retries). Store `workers.model`, `verifier.model`, and per-role effort tiers (`bulk=low`, `standard=high`, `hard=max`) in one YAML manifest with `"@workers.model"` dereferencing, atomic `apply`, and a CI `check` that fails if any script hardcodes a model string.
- **Two-timestamp quota freshness:** Read real rolling 5-hour, 7-day, and 30-day provider windows. Compute staleness from the **older** of `limitsFetchedAt` and `updatedAt` so a local heartbeat cannot mask a dead upstream fetch. Any reading older than **30 minutes** or past `resetsAt` reports `unknown`/`STALE`—never a comforting `0%`.
- **Hard 60% / 90% thresholds:** Treat `>= 60%` as caution (skip speculative fan-outs). At `>= 90%` of any rolling window, **hold** all new sub-agent forks and batch runs, instruct running workers to wrap up cleanly, and drop back to deterministic local scripts.
- **Mechanical context-size guard:** Do not rely on prompt instructions asking a coordinator to "restart itself." Pause any coordinator session passing **120 turns or 6M fresh input tokens**, write a handoff file, and resume in a fresh session.

## Config and commands

Run a non-interactive cheap bulk worker cleanly with closed stdin so it returns in **2–3 seconds** instead of hanging:

```bash
# Always close stdin (< /dev/null) when calling non-interactive worker CLIs from scripts/agents
opencode run "Classify these filenames into backup|code|docs: <file-list>" \
  --agent flash-bulk --auto --format json < /dev/null
```

Isolate parallel writers with `git worktree` (one writer per worktree) and bound deep-research outputs deterministically:

```bash
# Create isolated checkouts for parallel Wave 2 builders
git worktree add ../wt-builder-a -b wave2/builder-a HEAD
git worktree add ../wt-builder-b -b wave2/builder-b HEAD

# After builders finish and tests pass, inspect diffs independently before merging
git -C ../wt-builder-a diff --stat
git -C ../wt-builder-b diff --stat
```

Example single-source model fleet manifest (`fleet/agents.yaml` pattern):

```yaml
tiers:
  bulk: low
  standard: high
  hard: max

workers:
  model: opencode-go/deepseek-chat
  effort: "@tiers.bulk"

verifier:
  model: opencode-go/frontier-verifier
  effort: "@tiers.hard"
```

## Failure modes and honest limits

- **Unprompted safety gates freeze throughput:** Agents left to invent "safety" often add arbitrary daily task caps (e.g., 6 tasks/day), no-network sandboxes, or `"your go first"` confirmation queues—one orchestrator stalled three times with **92%** of its queue frozen. Use real quota meters for cost limits and deliver requested automations switched on.
- **Workers still miscount and over-claim:** Use bulk models for semantic labeling or small bounded edits, never for arithmetic summaries, and never treat a sub-agent's `"all checks passed"` message as verification without reading the actual test output.
- **Stale CLI flags across upgrades:** Wrapper scripts that hardcode old TUI flags (such as `-m MODEL` removed in an upstream 2.x release) fail immediately with help output; test worker invocation wrappers against a single smoke call before fanning out a wave.
- **Cost of poor briefs:** Sending a broad repo survey brief to five sub-agents duplicates file reads five times. Keep briefs narrow: exact paths, exact goal, explicit negative constraints, and a single report output path.

## Further reading

- Packaging repeatable wave steps: [Reusable Skills](reusable-skills.md)
- Enforcing outcome precedence across waves: [ProjectState v6](projectstate.md)
- Persistent terminal workspaces for sibling workers: [Herdr](../guides/herdr.md)
- Prompt templates and failure postmortems: [Prompt Patterns](../prompts/prompt-patterns.md) and [Agent Failure Modes](../prompts/agent-failure-modes.md)
- Local vs. cloud routing details: [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md)

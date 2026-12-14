---
title: Wave Orchestration & Compute Routing
description: Run multi-agent coding work in bounded specialist waves with one-writer-per-worktree isolation, single-manifest model configs, real quota holds, and artifact-only verification.
---

# Wave Orchestration & Compute Routing

Run multi-agent coding work in bounded specialist **waves** (focused batches of parallel agents that run to a clean checkpoint before the next stage starts) with one-writer-per-worktree isolation, single-source model configs, real quota gates, and independent artifact-only verification.

## Problem

Unstructured parallel delegation burns flat-rate subscriptions and produces unverifiable diffs through four concrete failure modes documented with raw measurements in [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md):

- **Flagship model inheritance:** Sub-agents inheriting a parent's flagship model multiply rolling 5-hour quota spend linearly ([Failure Mode #2](../prompts/agent-failure-modes.md#2-the-11-fork-70-minute-quota-burn)).
- **Long-thread context resending:** Unbounded coordinator chats resend 100k+ tokens every turn (`408:1` input-to-output ratio) until weekly quota collapses ([Failure Mode #1](../prompts/agent-failure-modes.md#1-the-1531m-token-context-resending-trap)).
- **Open-stdin subprocess hangs:** Headless CLI invocations block indefinitely waiting for EOF unless `< /dev/null` is passed ([Failure Mode #5](../prompts/agent-failure-modes.md#5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races)).
- **Hidden MCP schema bloat and lying totals:** Attaching unneeded **MCP** (Model Context Protocol, a standard for connecting AI models to external tools) schemas adds ~20% input-token waste per call, and bulk workers miscount their own summary totals ([Failure Modes #6 and #7](../prompts/agent-failure-modes.md#6-workers-that-label-3131-right-but-miscount-total)).

## What actually works

Treat multi-agent execution as a four-stage pipeline with strict write isolation, narrow briefs, and deterministic checks around every LLM step.

```mermaid
flowchart LR
    q{"Quota check<br/>(< 60% / < 90% hold)"} -->|OK| scout["Wave 1: Scout<br/>(read-only, shared checkout)"]
    q -->|">= 90% window"| hold["HOLD new forks;<br/>wrap up & fall back to scripts"]
    scout -->|"compact file brief"| build["Wave 2: Build<br/>(disjoint git worktrees,<br/>1 writer per checkout)"]
    build --> polish["Wave 3: Polish<br/>(targeted lint/hygiene,<br/>cheap bulk lane)"]
    polish --> verify["Wave 4: Independent Verifier<br/>(artifacts & diffs only,<br/>high effort)"]
```

### The 4-stage wave model

1. **Scout (read-only):** Parallel read-only researchers can share a checkout. Give each scout one narrow question and require a written report file rather than scraping terminal panes.
2. **Build (disjoint write scopes):** **One writer per checkout.** Parallel code writers work in separate `git worktree` checkouts and own non-overlapping file lists. Cap live concurrent writers (typically 2 to 4) and require negative constraints (*"do not commit, push, or touch files outside `<paths>`"*).
3. **Polish (cheap bulk lane):** Mechanical renames, formatting, and schema checks run as deterministic scripts first, then on a cheap bulk worker with lean tool schemas and closed stdin (`< /dev/null`).
4. **Independent Verifier (artifacts only):** A dedicated verifier inspects **only** the resulting files, `git diff`, and raw test outputs, never trusting the builder's summary.

### The 4-lane compute routing ladder

This matches the four compute lanes in [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md), followed by an independent verification stage for LLM-produced changes:

| Lane | Use for | Rules & safeguards |
| :--- | :--- | :--- |
| **1. Deterministic Scripts** | Inventories, file sweeps, counting, sorting, regex, YAML/JSON checks, local search | Zero LLM tokens. Always compute counts and totals in code after worker labeling. |
| **2. Local GPU Inference** | Local text-to-speech, OCR, offline/privacy-sensitive drafting (Ollama, `llama.cpp`) | Keeps restricted data off cloud APIs and keeps drafts moving when cloud quotas hit a 90% hold. |
| **3. Cheap Bulk Worker** | Classification, log triage, mechanical refactors, boilerplate drafts | Close stdin (`< /dev/null`), strip unrelated MCP schemas (`-20%` input tokens), pass names/paths only, never secrets or PII. |
| **4. Frontier Model** | Architecture, causal debugging, UI polish, teaching design | Keep high reasoning enabled; cap session length mechanically instead of downgrading reasoning depth. |

**Verification stage (Independent Verifier):** Close non-trivial work from Lanes 3 and 4 with a separate verifier context that reads only diffs, artifacts, and real command exit codes, never the builder's summary.

### Single-source model manifest and quota-window discipline

- **One manifest for model IDs:** Hardcoding model names across scripts causes silent breakage whenever providers rename or retire a model. Store `workers.model`, `verifier.model`, and effort tiers in one shared YAML manifest and add a lint check that fails if any script hardcodes a model string.
- **Two-timestamp quota freshness:** Compute staleness from the **older** of the upstream fetch timestamp and the local update timestamp so a ticking local heartbeat never masks a dead upstream fetch. Readings older than 30 minutes or past the window reset time report `STALE`/`unknown`, never `0%`.
- **Hard 60% / 90% thresholds:** At `>= 60%`, skip speculative fan-outs. At `>= 90%` of any rolling window, **hold** all new forks, let running workers wrap up cleanly, and drop back to deterministic scripts and local inference.
- **Mechanical context-size guard:** Pause any coordinator crossing **120 turns or 6M fresh input tokens**, write a handoff file, and restart fresh.

## Config and commands

Run a non-interactive cheap bulk worker cleanly with closed stdin so it returns in **2 to 3 seconds** instead of hanging:

```bash
# Always close stdin (< /dev/null) when calling non-interactive worker CLIs
<agent-cli> run "Classify these filenames into backup|code|docs: <file-list>" \
  --agent <cheap-worker-profile> --format json < /dev/null
```

Isolate parallel writers with `git worktree` (one writer per worktree):

```bash
git worktree add ../wt-builder-a -b wave2/builder-a HEAD
git worktree add ../wt-builder-b -b wave2/builder-b HEAD

# After builders finish and tests pass, inspect diffs independently before merging
git -C ../wt-builder-a diff --stat
git -C ../wt-builder-b diff --stat
```

Example single-source model manifest (`models.yaml`):

```yaml
tiers:
  bulk: low
  standard: high
  hard: max

workers:
  model: "<cheap-bulk-model-id>"
  effort: low

verifier:
  model: "<frontier-verifier-model-id>"
  effort: max
```

## Failure modes and honest limits

- **Unrequested safety gates freeze throughput:** Agents left to invent safety rules often add arbitrary daily task caps or `"your go first"` queues ([Failure Mode #3](../prompts/agent-failure-modes.md#safety-theater)). Throttle on real quota telemetry instead.
- **Workers still miscount and over-claim:** Use bulk models for semantic labeling or small bounded edits, never arithmetic totals, and always read raw test output.
- **Stale CLI flags across upgrades:** Wrapper scripts that hardcode old terminal user interface (TUI) flags fail immediately after upstream upgrades; run a one-shot smoke check before fanning out a wave.
- **Cost of broad briefs:** Sending a broad repo survey brief to five sub-agents reads every file five times. Keep briefs narrow: exact paths, exact goal, explicit negative constraints, and one report output path.

## Further reading

- [Reusable Skills](reusable-skills.md): packaging repeatable wave steps.
- [ProjectState v6](projectstate.md): enforcing outcome precedence across waves.
- [Copy-Paste Prompt Patterns](../prompts/prompt-patterns.md) and [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md)
- [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md): 6-row delegation and compute-lane routing table.

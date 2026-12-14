---
title: Wave Orchestration & Compute Routing
description: Run multi-agent coding work in bounded specialist waves with one-writer-per-worktree isolation, single-manifest model configs, real quota holds, and artifact-only verification.
---

# Wave Orchestration & Compute Routing

Run multi-agent coding work in bounded specialist **waves** (focused batches of parallel agents that run to a clean checkpoint before the next stage starts) with one-writer-per-worktree isolation, single-source model configs, real quota gates, and independent artifact-only verification.

*Scope: For developers coordinating two or more CLI coding agents on Linux, macOS, or Windows/WSL (Windows Subsystem for Linux) with Git 2.38+; covers execution shapes, isolated worktrees, quota-aware compute lanes, and safe branch convergence.*

## Problem

Unstructured parallel delegation burns flat-rate subscriptions and produces unverifiable diffs through four concrete failure modes documented with raw measurements in [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md):

- **Flagship model inheritance:** Sub-agents inheriting a parent's flagship model multiply rolling 5-hour quota spend linearly ([Failure Mode #2](../prompts/agent-failure-modes.md#2-the-11-fork-70-minute-quota-burn)).
- **Long-thread context resending:** Unbounded coordinator chats resend 100k+ tokens every turn (`408:1` input-to-output ratio) until weekly quota collapses ([Failure Mode #1](../prompts/agent-failure-modes.md#1-the-1531m-token-context-resending-trap)).
- **Open-stdin subprocess hangs:** Headless **CLI** (command-line interface) invocations block indefinitely waiting for **EOF** (end of file) unless `< /dev/null` is passed ([Failure Mode #5](../prompts/agent-failure-modes.md#5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races)).
- **Hidden MCP schema bloat and lying totals:** Attaching unneeded **MCP** (Model Context Protocol, a standard for connecting AI models to external tools) schemas adds ~20% input-token waste per call, and bulk workers miscount their own summary totals ([Failure Modes #6 and #7](../prompts/agent-failure-modes.md#6-workers-that-label-3131-right-but-miscount-total)).

## Before You Fan Out: Four Execution Shapes

!!! info "Prerequisites (Linux, macOS, or Windows/WSL)"
    Requires **Git 2.38+** (for `git worktree` and `git merge-tree --write-tree`), any terminal multiplexer such as **`tmux`** (a terminal multiplexer for split panes and persistent sessions), **Zellij**, or built-in editor splits (VS Code, Cursor, Ghostty), and any CLI coding agent (Claude Code, Codex, OpenCode, Gemini CLI, or GitHub Copilot CLI). Works on Linux, macOS, and Windows via WSL.

Most coding tasks do **not** need parallel panes. A **`git worktree`** is a built-in Git feature that checks out a second branch into its own sibling folder while sharing one `.git` repository database, so two agents can edit files and run tests at the same time without overwriting each other's working tree. Pick the smallest execution shape that keeps context clean and file edits isolated:

| Execution shape | Use it when | Key rule |
| :--- | :--- | :--- |
| **Same pane** | Small, sequential edits in one subsystem while your active chat is still short (under ~80 turns) and focused. | Verify after each step; switch shapes the moment a side tangent or second bug threatens to clutter the thread. |
| **Ephemeral subagent** | Narrow, read-only research, log triage, or an isolated module check that would bloat your main context. | Pass only the exact question, relevant file paths, and a word cap; discard the subagent once it returns its summary. |
| **Parallel pane + Git worktree** | Two or more independent features, refactors, or fixes that need to build and test concurrently without colliding on one working directory. | Give each pane its own `git worktree` folder and non-overlapping file ownership, lock shared interfaces first, and merge back in one convergence pass. |
| **Fresh zero-history session** | After two failed fix attempts, around turn 100, or whenever you need an unbiased code or cold-reader review. | Hand the new session only disk truth (a `<=6 KB` handoff, raw error log, or raw `git diff`) so old guesses cannot bias it. |

**Aligning human resets (~100 turns) with automated caps (120 turns):** Interactive human sessions work best when you proactively write a compact handoff and start fresh around **~100 turns** (or earlier after two failed fix attempts), before dead ends clutter the prompt. Unattended coordinator loops enforce a hard mechanical ceiling at **120 turns** (or **6M fresh input tokens**) so automated runs cannot silently drift into a 600-turn token fire.

## What actually works

Treat multi-agent execution as a four-stage pipeline with strict write isolation, narrow briefs, and deterministic checks around every **LLM** (large language model) step.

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
| **2. Local GPU Inference** | Local text-to-speech, **OCR** (optical character recognition), offline/privacy-sensitive drafting via **Ollama** or **`llama.cpp`** (local open-weight LLM runners) | Keeps restricted data off cloud APIs and keeps drafts moving when cloud quotas hit a 90% hold. |
| **3. Cheap Bulk Worker** | Classification, log triage, mechanical refactors, boilerplate drafts | Close stdin (`< /dev/null`), strip unrelated MCP schemas (`-20%` input tokens), pass names/paths only, never secrets or **PII** (personally identifiable information). |
| **4. Frontier Model** | Architecture, causal debugging, UI polish, teaching design | Keep high reasoning enabled; cap session length mechanically instead of downgrading reasoning depth. |

**Verification stage (Independent Verifier):** Close non-trivial work from Lanes 3 and 4 with a separate verifier context that reads only diffs, artifacts, and real command exit codes, never the builder's summary.

### Single-source model manifest and quota-window discipline

- **One manifest for model IDs:** Hardcoding model names across scripts causes silent breakage whenever providers rename or retire a model. Store `workers.model`, `verifier.model`, and effort tiers in one shared YAML manifest and add a lint check that fails if any script hardcodes a model string.
- **Two-timestamp quota freshness:** Compute staleness from the **older** of the upstream fetch timestamp and the local update timestamp so a ticking local heartbeat never masks a dead upstream fetch. Readings older than 30 minutes or past the window reset time report `STALE`/`unknown`, never `0%`.
- **Hard 60% / 70% / 90% thresholds:** Speculative multi-pane fan-outs pause early at `>= 60%`, general backlog shifts to the Tight band at `>= 70%` (see [Queue Scheduling & Quota Bands](queue-scheduling-and-anti-stall.md#quota-bands)), and at `>= 90%` of any rolling window you **hold** all new forks, let running workers wrap up cleanly, and drop back to deterministic scripts and local inference.
- **Mechanical context-size guard:** Pause any coordinator crossing **120 turns or 6M fresh input tokens**, write a handoff file, and restart fresh.

### Seven Reusable Multi-Agent Workflow Patterns

Once you pick a multi-pane or multi-session shape, almost every repeatable task fits one of seven patterns:

1. **Contract-First Split & Convergence:** Lock shared schemas, function signatures, and disjoint file ownership in a short spec (`docs/contract.md`) before spawning parallel worktrees. When streams finish, run a five-step convergence pass (freeze edits, verify each branch locally, merge into one integration tree, run full cross-module tests for semantic drift, and remove temporary worktrees).

```mermaid
flowchart LR
    contract["1. Lock Contract<br/>(docs/contract.md)"] --> wtA["2a. Stream A Worktree<br/>(disjoint files + tests)"]
    contract --> wtB["2b. Stream B Worktree<br/>(disjoint files + tests)"]
    wtA --> merge["3. Integration Merge<br/>(merge-tree / detached wt)"]
    wtB --> merge
    merge --> verify["4. Full Combined Tests<br/>(catch semantic drift)"]
    verify --> clean["5. Land & Prune<br/>(remove temp worktrees)"]
```

2. **Builder / Breaker Adversarial Pair:** Assign one worker to implement the change and a second, zero-history session (ideally from a different model family) whose sole job is to break the diff. The breaker ignores reassuring comments, hunts for boundary bugs and weakened assertions, and hands concrete failing tests back to the builder.
3. **Sidecar / Watchdog Pane:** Keep a lightweight read-only pane beside your active builder to watch logs, run continuous type-checks or unit tests, monitor live quota windows, or flag edits outside allowed paths (see [Prompt #5 below](#5-run-a-read-only-sidecar-pane)). Because the sidecar never edits files, it catches drift early without creating merge conflicts.
4. **Staged Relay Pipeline:** Pass multi-stage work (spec, implementation, test hardening, release notes) across short sequential sessions through plain disk artifacts (`STATE.yaml`, diffs, and test logs) instead of one marathon thread (see [Prompt #6 below](#6-staged-relay-handoff-via-disk-artifacts)). Each stage starts fresh with sharp context and explicit exit criteria.
5. **Scout -> Plan -> Fan-Out:** Launch cheap read-only scouts first to map unfamiliar subsystems and gather exact file paths. Combine their short reports into one concrete plan with disjoint file ownership, then fan out write workers only after every boundary is clear.
6. **Compound the Environment:** Close every multi-agent run by asking what slowed a brand-new worker down. Turn repeated manual checks, setup steps, or style fixes into a shared script, linter rule, test fixture, or skill so the next parallel run starts faster and cleaner.
7. **Blueprint Forge -> Expensive Render:** Keep one cheap, clean chat dedicated purely to refining a plain-text blueprint of the final product (a slide-by-slide PowerPoint outline with speaker notes and visual cues, a client proposal, a video script, or an app spec). Start with a [20-question 0-10 interview](../prompts/prompt-patterns.md#8-20-question-0-10-anchored-project-kickoff) to lock trade-offs, run separate side chats for research, legal checks, or [Weighted Dimension Grading](weighted-dimension-grading.md) (5-step weighted-dimension scoring), and paste the finished blueprint into an expensive execution tool (such as **Copilot Cowork**, Microsoft's autonomous multi-step agent mode, a media generator, or a heavy coding run) only once you are confident in the text. If the output misses, edit the cheap blueprint and re-run fresh instead of burning costly credits patching the output.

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

### Step-by-Step: Terminal Splits + Isolated Git Worktrees (0 to 100)

Follow this sequence whenever two coding agents need to write code and run tests at the same time in the same repository:

1. **Lock the contract on the base branch first:** Commit `docs/contract.md` (shared types, API payloads, error codes, and exact file lists owned by Stream A vs. Stream B) so both worktrees branch from the same ground truth.
2. **Create two sibling worktrees from a clean commit:**

```bash
# Run from your primary repository root
git fetch origin
git worktree add ../wt-stream-a -b feat/stream-a HEAD
git worktree add ../wt-stream-b -b feat/stream-b HEAD
git worktree list
```

3. **Open dedicated terminal panes (one directory per pane):** In **`tmux`**, create a coordinator pane plus two worker panes pinned to their worktree folders (in **Zellij**, VS Code, Cursor, or Ghostty, open two side-by-side terminal splits and `cd` into each worktree manually):

```bash
# Create a 3-pane tmux layout: top coordinator, bottom-left Stream A, bottom-right Stream B
tmux new-session -d -s multi-agent -c "$PWD"
tmux split-window -v -t multi-agent:0 -c "$PWD/../wt-stream-a"
tmux split-window -h -t multi-agent:0.1 -c "$PWD/../wt-stream-b"
tmux select-pane -t multi-agent:0.0
tmux attach -t multi-agent
```

4. **Brief each worker with explicit negative constraints:** Give each pane its own prompt listing (a) exact owned files, (b) `docs/contract.md` as read-only reference, (c) negative constraints (*"Do NOT edit files outside your list, do NOT touch `docs/contract.md`, do NOT push or merge"*), and (d) the targeted test command to run before stopping.
5. **Monitor progress from the coordinator pane without interrupting builders:** Inspect status and diff scope remotely using `git -C` so you never steal focus or type into a busy worker pane:

```bash
# Read-only coordinator checks from your main repo pane
git -C ../wt-stream-a status -sb
git -C ../wt-stream-a diff --stat
git -C ../wt-stream-b status -sb
git -C ../wt-stream-b diff --stat
```

### The 5-Step Convergence Runbook (Merging 2+ Parallel Streams Safely)

Never blindly merge two green agent branches straight into `main`. Even a zero-conflict Git merge can break runtime behavior (for example, Stream A changing a timeout from seconds to milliseconds while Stream B adds a new caller assuming seconds). Run these five steps from your coordinator pane:

```bash
# Step 1: Freeze check (confirm both worktrees have clean committed state, zero stray edits)
test -z "$(git -C ../wt-stream-a status --porcelain)" || { echo "Stream A dirty"; exit 1; }
test -z "$(git -C ../wt-stream-b status --porcelain)" || { echo "Stream B dirty"; exit 1; }

# Step 2: File overlap check (verify disjoint file ownership against base branch 'main')
comm -12 \
  <(git diff --name-only main...feat/stream-a | sort) \
  <(git diff --name-only main...feat/stream-b | sort)
# Expected: empty output. Any listed path requires manual review before merging.

# Step 3: Dry-run merge in Git's object store (zero working-tree changes), then dependency-ordered integration merge
git merge-tree --write-tree feat/stream-a feat/stream-b >/dev/null
git worktree add --detach ../wt-integrate main
git -C ../wt-integrate merge --no-ff feat/stream-a -m "Integrate stream A"
git -C ../wt-integrate merge --no-ff feat/stream-b -m "Integrate stream B"

# Step 4: Combined semantic-drift test (run the FULL cross-module test suite on the merged tree)
# Replace pytest -q with your repo's full cross-module test command
(cd ../wt-integrate && pytest -q)

# Step 5: Land cleanly and remove temporary worktrees (only after Step 4 passes)
INTEGRATED_SHA=$(git -C ../wt-integrate rev-parse HEAD)
OLD_MAIN=$(git rev-parse refs/heads/main)
printf 'update refs/heads/main %s %s\n' "$INTEGRATED_SHA" "$OLD_MAIN" | git update-ref --stdin
git worktree remove ../wt-integrate ../wt-stream-a ../wt-stream-b
git worktree prune
git branch -d feat/stream-a feat/stream-b
```

For unattended background merges when your primary working tree has dirty uncommitted edits, see [Parallel Git Merges & Quarantine](parallel-git-merges-and-quarantine.md) for the pure `git merge-tree --write-tree` + `git commit-tree` + compare-and-swap pattern.

## Troubleshooting Multi-Pane Disasters { #troubleshooting-multi-pane }

| Disaster | Root Cause | Recovery & Prevention |
| :--- | :--- | :--- |
| **Text merge conflicts across streams** | Both panes edited the same shared file (often a router, barrel export, or config file) because ownership was not split up front. | Abort the merge (`git -C ../wt-integrate merge --abort`), resolve the interface in `docs/contract.md`, let one designated integrator resolve the shared file, and add the Step 2 `comm -12` overlap check before future merges. |
| **Semantic drift after a clean text merge** | Stream A and Stream B touched disjoint files and passed local unit tests, yet disagree on units, defaults, or schema keys. | Never skip Step 4 (full cross-module tests on `../wt-integrate`). Add a contract test that asserts shared schema shapes and units, then fix the mismatch in one pane before landing. |
| **Stale, locked, or `"already checked out"` worktrees** | A previous session deleted a worktree directory with `rm -rf` instead of `git worktree remove`, or tried to check out a branch already active in another pane. | Run `git worktree list` to inspect bindings, `git worktree prune` to drop deleted paths, and create a distinct branch name (`-b feat/stream-c`) per worktree. |
| **Runaway quota burn across panes** | Three or four panes all inherited a flagship model and looped on failing tests simultaneously. | Check live quota before fanning out, hold new forks at `>= 90%`, pin mechanical workers to a cheap model in `models.yaml`, and stop any pane after two failed fix attempts. |
| **Wrong-pane or wrong-directory edits** | A worker prompt did not state its working directory, or a human typed into the coordinator pane instead of a worktree pane. | Check `pwd` and `git branch --show-current` at the top of every brief, run a read-only sidecar watching `git status`, and revert stray edits before merging. |

## End-to-End Chained Prompt Workflows { #chained-prompt-workflows }

Single prompt templates fix one step at a time. Real engineering tasks span scoping, building, verifying, and closing across multiple sessions. The seven end-to-end chains below combine verified prompts from [Copy-Paste Prompt Patterns](../prompts/prompt-patterns.md), [Field Prompting Techniques](../prompts/field-prompting-techniques.md), and the focused operations guides into complete, disk-backed workflows.

### Chain 1: New Feature or Project From Scratch

- **When to run it:** Starting a greenfield project or a multi-file feature where vague requirements, weak tests, or long-chat drift would otherwise waste hours.
- **Chained sequence:**
  1. [Pattern #8 (20-Question Kickoff)](../prompts/prompt-patterns.md#8-20-question-0-10-anchored-project-kickoff) -> saves agreed scope, non-goals, and trade-offs into `PROJECT.md`.
  2. [Pattern #11 (Retrofit 4 Plain Files)](../prompts/prompt-patterns.md#11-retrofit-the-four-plain-files) -> writes `PROJECT.md`, `STATE.yaml`, `AGENTS.md`, and `LOG.md` so every later session boots from disk.
  3. [Pattern #4 (Spec-Before-Code Contract)](../prompts/prompt-patterns.md#4-spec-before-code-contract) -> builds code and tests -> [Pattern #18 (Test Runner & Mutation Check)](../prompts/prompt-patterns.md#18-test-runner-mutation-check) proves the test runner actually fails on a deliberately injected bug.
  4. **Gate (fresh zero-history session):** [Pattern #19 (Blind Raw-Diff Code Review)](../prompts/prompt-patterns.md#19-blind-raw-diff-code-review) inspects only the raw `git diff` and acceptance criteria without reading builder commentary.
  5. **Clean close:** [Pattern #16 (Clean ~Turn-100 Reset)](../prompts/prompt-patterns.md#16-clean-turn-100-reset-permission-safe-handoff) updates `STATE.yaml`, appends the verified commit hash and raw test output to `LOG.md`, and clears chat history.
- **Handoff and reset rule:** Lock scope into `PROJECT.md` and `STATE.yaml` before writing code, open a brand-new zero-history session (ideally on a second model) for Step 4, and reset the builder thread around turn 100 once `LOG.md` records the verified commit.

### Chain 2: Parallel Multi-Agent Sprint Without Collisions

- **When to run it:** Splitting a multi-module task across two or more concurrent coding panes without branch conflicts, quota overshoots, or semantic merge drift.
- **Chained sequence:**
  1. [Pattern #29 (Zero-Token Deterministic Probe)](../prompts/prompt-patterns.md#29-zero-token-deterministic-probe-first) + [Wave Template #10 (Pre-Flight Quota Gate)](#10-pre-flight-quota-deterministic-probe-gate-before-spawning-parallel-workers) -> saves raw repo status, baseline test output, and live quota headroom to a probe file before spawning any writer.
  2. [Pattern #12 (Choose Execution Shape)](../prompts/prompt-patterns.md#12-choose-the-right-execution-shape) -> [Pattern #13 (Contract-First Split Into Two Worktrees)](../prompts/prompt-patterns.md#13-contract-first-split-into-two-worktrees) -> writes `docs/contract.md` with shared interfaces and strictly non-overlapping file lists.
  3. Parallel builders commit inside sibling Git worktrees -> [Pattern #23 (Object-Store Merge)](../prompts/prompt-patterns.md#23-object-store-merge-14-day-quarantine) (see [Object-Store Merges](parallel-git-merges-and-quarantine.md#object-store-merge)) + [Pattern #14 (Converge Parallel Streams)](../prompts/prompt-patterns.md#14-converge-parallel-agent-streams-safely) merges without touching live working trees and runs the full cross-module test suite on the combined result.
  4. **Gate (fresh zero-history session):** [Pattern #3 (Artifact-Only Independent Verifier)](../prompts/prompt-patterns.md#3-artifact-only-independent-verifier) grades only the combined diff, contract, and raw test output before updating the target branch.
- **Handoff and reset rule:** Freeze the probe output and `docs/contract.md` on disk before spawning writers, keep every writer in its own Git worktree on disjoint files, and run Step 4 in a fresh verifier session that never saw the builder chats.

### Chain 3: Stuck Bug or Silent Crash Recovery

- **When to run it:** A bug, flaky test, or silent process crash survives two fix attempts in the same thread and the agent starts patching symptoms instead of proving causes.
- **Chained sequence:**
  1. [Move #6 (Fresh-Eyes Escalation)](../prompts/field-prompting-techniques.md#6-fresh-eyes-escalation) -> halts speculative patching immediately after failure #2.
  2. [Move #15 (Unbiased Raw-Observations Dump)](../prompts/field-prompting-techniques.md#15-unbiased-raw-observations-dump) -> writes a clean observation file (`handoff-observations.md`) containing only exact commands, file paths, and raw logs (including out-of-memory and crash dumps from [Crash Event Logs](parallel-git-merges-and-quarantine.md#system-event-logs)), with zero theories or guesses.
  3. **Fresh zero-history session:** [Pattern #34 (Deep Root-Cause Diagnosis Before Patching)](../prompts/prompt-patterns.md#34-deep-root-cause-diagnosis-before-patching) proves one falsifiable root cause in read-only mode, rules out at least two competing causes, and only then applies the smallest permanent fix with raw before/after proof.
  4. **Clean close:** [Pattern #17 (Turn a Mistake Into a Permanent Rule)](../prompts/prompt-patterns.md#17-turn-a-mistake-into-a-permanent-rule) or [Reusable Skills](reusable-skills.md#copy-paste-prompt-templates) captures the prevention rule in `AGENTS.md` or a tested `SKILL.md` package.
- **Handoff and reset rule:** Pass only `handoff-observations.md` (raw logs and reproduction steps, no prior chat guesses) into a brand-new zero-history session at Step 3, and close only after the fix and its permanent guardrail are verified.

### Chain 4: Public Documentation & UI Ship Gate

- **When to run it:** Preparing any public web page, README, interactive browser lab, printable PDF, translated mirror, or spoken audio companion for release.
- **Chained sequence:**
  1. **Fresh read-only session:** [Pattern #20 (Four-Point Cold-Reader Public Text Audit)](../prompts/prompt-patterns.md#20-four-point-cold-reader-public-text-audit) checks first-use definitions, upfront scope, runnable commands, and tone, writing concrete findings to a review checklist.
  2. [Pattern #33 (Multi-Repo Cross-Surface Parity Audit)](../prompts/prompt-patterns.md#33-multi-repo-cross-surface-parity-audit) -> produces a single parity table aligning counts, versions, dates, and links across web pages, READMEs, PDFs, feeds, and metadata files.
  3. [Pattern #30 (360px/1280px Light+Dark Visual Audit)](../prompts/prompt-patterns.md#30-multi-viewport-theme-visual-audit) inside an isolated browser (see [Headless Virtual Desktop](../safety/headless-agent-desktop.md#copy-paste-prompt-templates)) -> inspects real desktop and mobile screenshots in both light and dark themes for horizontal overflow, clipping, and contrast failures.
  4. **Gate (footprint sweep):** Run the outbound scrubbing checks in [Data Isolation & Door Checks](../safety/data-isolation-and-crash-safe-outbox.md#door-checks) to strip accidental secrets, personal file paths, or private tool names from staged files and Git history.
  5. **Clean close:** [Pattern #31 (Canonical-Source to Multi-Language & Audio Sync)](../prompts/prompt-patterns.md#31-canonical-source-i18n-audio-sync) updates translated mirrors and audio scripts only after canonical English passes Steps 1 through 4.
- **Handoff and reset rule:** Run Steps 1 through 4 in fresh read-only sessions that inspect rendered output and raw diffs, save one ranked fix ledger on disk, apply edits to canonical English first, and propagate translations last.

### Chain 5: Unfreezing a Stalled Automation Queue

- **When to run it:** Background schedulers or agent queues report green health checks while real approved tasks sit waiting, fail silently, or burn rolling model quota.
- **Chained sequence:**
  1. [Pattern #25 (Audit a Green Setup for Stalls)](../prompts/prompt-patterns.md#25-audit-a-green-setup-for-stalls-sort-backlog-by-quota-band) + [Anti-Stall Metrics](queue-scheduling-and-anti-stall.md#anti-stall-metrics) -> records oldest approved wait age and 7-day completed count into a baseline queue audit report.
  2. [Pattern #21 (Add Six Hard Limits & Strip Fake Red Tape)](../prompts/prompt-patterns.md#21-add-six-hard-limits-strip-fake-red-tape) -> deletes unrequested dry-run defaults, arbitrary daily task caps, and invented approval gates while writing the six real boundaries clearly into `AGENTS.md`.
  3. [Quota-Band Routing](queue-scheduling-and-anti-stall.md#quota-bands) -> sorts pending backlog work across the 0% to < 70% (Healthy), 70% to < 90% (Careful), and >= 90% (Hold) bands using real provider quota windows.
  4. **Gate & clean close:** [Move #14 (Graceful Hold-Line Wrap-Up)](../prompts/field-prompting-techniques.md#14-graceful-hold-line-wrap-up) + [Queue Resume Templates](queue-scheduling-and-anti-stall.md#copy-paste-prompt-templates) checkpoints completed unit commits and remaining work items to disk whenever usage hits 90%, so the next window resumes cleanly without repeating finished work.
- **Handoff and reset rule:** Write the baseline stall metrics to disk before removing gates, keep `AGENTS.md` as the single source of hard boundaries, and save a checkpoint file before stopping or opening a fresh resume session at the 90% hold line.

### Chain 6: Sensitive Data & Crash-Safe External Actions

- **When to run it:** Designing or running workflows that touch private or employer data, consult an external reasoning model, or trigger external webhooks, emails, or API writes.
- **Chained sequence:**
  1. [Move #13 (Zero-Tool Frontier Consultant)](../prompts/field-prompting-techniques.md#13-zero-tool-consultant) -> strips problem context into a sanitized plain-text brief (schemas, constraints, and measurements only; zero credentials or private records) and runs a one-shot read-only consultation in an empty directory.
  2. [Domain Isolation](../safety/data-isolation-and-crash-safe-outbox.md#domain-isolation) + [SQLite Secure Scrub](../local-ai/shared-sqlite-memory-mcp.md#sqlite-vacuum) -> separates `0600` personal and work databases with `ATTACH` refusal, vacuums deleted rows, and scrubs outbound drafts before publication.
  3. [Employer Browser Boundary](../safety/data-isolation-and-crash-safe-outbox.md#door-checks) -> enforces draft-only employer access with zero automated multi-factor authentication (MFA) sign-in or unapproved external sends.
  4. **Gate & recovery:** [Pattern #24 (Crash-Safe Outbox Recovery & Inbound Triage)](../prompts/prompt-patterns.md#24-crash-safe-outbox-recovery-zero-tool-inbound-triage) (see [Crash-Safe Outbox](../safety/data-isolation-and-crash-safe-outbox.md#crash-safe-outbox)) isolates untrusted inbound text in a tool-free session and reconciles crashed `NEEDS_CHECK` sends read-only inside the idempotency time-to-live (TTL) window before allowing any retry.
- **Handoff and reset rule:** Pass only the scrubbed architecture brief into the isolated zero-tool consultation (never a live repo or private database), verify every recommendation against local code, and log every outbox state transition (`PENDING`, `NEEDS_CHECK`, `SENT`) to SQLite before retrying after a crash.

### Chain 7: Monthly Self-Compounding Hygiene Loop

- **When to run it:** Once a month (or after a large release sprint) to turn repeated prompts into tested skills, trim bloated docs, quarantine stale scripts safely, and verify that encrypted backups actually restore.
- **Chained sequence:**
  1. [Pattern #32 (Mine Session History Into Prompts & Skills)](../prompts/prompt-patterns.md#32-mine-session-history-prompts-skills) + [Reusable Skills](reusable-skills.md#copy-paste-prompt-templates) -> extracts recurring command-line instructions into a maintenance list and packages the best ones as tested `SKILL.md` skills or deterministic hooks.
  2. [Move #16 (7/10 Salvage-or-Cut Editorial Prune)](../prompts/field-prompting-techniques.md#16-salvage-or-cut-editorial-prune) -> scores public guides, landing pages, and helper scripts honestly, salvaging high-value sections and cutting low-value filler instead of endlessly polishing weak artifacts.
  3. [Pattern #23 (14-Day Quarantine Cleanup)](../prompts/prompt-patterns.md#23-object-store-merge-14-day-quarantine) + [Safe Quarantine](parallel-git-merges-and-quarantine.md#quarantine-cleanup) -> prunes merged worktrees and moves 30-day untouched scripts into a 14-day quarantine behind auto-restoring tripwire stubs.
  4. **Gate & clean close:** [Clean-Container Backup Restore Drill](../linux/backups-and-disk-survival.md#restore-drill) restores a real canary file inside a fresh zero-cache container, checks the 14-day rolling median disk trend, and appends the verified results to `LOG.md`.
- **Handoff and reset rule:** Run Steps 1 and 2 as read-only audits that output a ranked monthly maintenance ledger on disk, apply Step 3 cleanup reversibly through 14-day quarantine stubs, and close the loop in a fresh session only after the clean-container restore hash matches.

## Copy-Paste Prompt Templates

Replace the text inside `[square brackets]` with your own paths, branches, and commands before pasting into any coding agent. The core templates align with [Governing AI Agents, Chapter 3](https://lennertvhoy.github.io/governing-ai-agents/#ch3), while keeping extended worktree and recovery variants here; template 10 adds a pre-flight deterministic probe and quota gate before fanning out parallel workers.

### 1. Choose the Right Execution Shape

```text
Do not edit files yet. Inspect [repo scope] for this task: [task description]. Recommend the smallest safe execution shape from four options: (1) Same pane (short sequential work), (2) Ephemeral subagent (read-only lookup or narrow check), (3) Parallel panes with separate git worktrees (independent concurrent streams with disjoint files), or (4) Fresh zero-history session (clean reset or blind review). Explain your choice in five lines, name the exact file boundaries or shared interfaces if splitting, and state the verification command before starting.
```

### 2. Contract-First Split Into Two Worktrees

```text
We are splitting [feature goal] into two parallel streams: Stream A ([stream A scope]) and Stream B ([stream B scope]). Before spawning any write workers, write a short contract file (docs/contract.md) locking down shared data formats, function signatures, error codes, and strictly non-overlapping file lists for each stream. Then give me the exact git worktree add commands for two sibling folders, a self-contained worker brief for each stream referencing docs/contract.md, and the combined verification command ([integration test command]) we will run once both streams finish.
```

### 3. Converge Parallel Agent Streams Safely

```text
Run a five-step convergence pass to merge [branch A] and [branch B] onto [base branch] without corrupting any active worktree: (1) confirm both branches have clean git status and no uncommitted leftovers, (2) verify each branch passes its own targeted tests, (3) merge both into a temporary integration worktree branched from [base branch] and report any text or interface conflicts, (4) run the full cross-module test command ([full test command]) on the combined tree to catch semantic mismatches (such as mismatched units, defaults, or schema fields), and (5) only after full tests pass, fast-forward or update [base branch], remove the temporary integration worktree, and print the final git log and raw test output.
```

### 4. Builder / Breaker Adversarial Pair

```text
You are the Breaker in a Builder/Breaker pair with zero prior chat history. Inspect ONLY [changed files] and the raw git diff against these acceptance criteria: [spec or acceptance criteria]. Ignore reassuring inline comments or commit messages. Your job is to break the implementation: look for boundary bugs, missing error handling, race conditions, weakened assertions, and assumptions that contradict the spec. For every defect you find, write a minimal failing test or exact reproduction command using [test command] and return a numbered list with file paths and line numbers. Do not edit production code.
```

### 5. Run a Read-Only Sidecar Pane

```text
Act as a read-only sidecar watchdog in this pane. Never edit source files, commit, or reset git state. Periodically check git status, git diff --stat, [log or build path], and run [watch command, e.g., pytest -q or tsc --noEmit]. Alert me concisely whenever you detect: (1) edits outside [allowed file paths], (2) newly failing tests, type errors, or runtime warnings, (3) unrequested DRY_RUN flags, bare || true fallbacks, or hardcoded local paths, or (4) files growing unexpectedly large. Keep every update under 8 lines with exact file paths.
```

### 6. Staged Relay Handoff via Disk Artifacts

```text
Stage [completed stage] is finished. Package a clean relay handoff on disk for the next fresh session running [next stage]. Verify git status and save or update [artifact paths] (such as STATE.yaml and a <=6 KB handoff.md) containing only: (1) verified facts and exact commit SHAs, (2) concrete acceptance criteria and exact file scope for [next stage], (3) commands already run with pass/fail results, (4) explicit authorization boundaries (what external actions are or are not permitted), and (5) disproved dead ends to drop. Print the compact kickoff prompt I should paste into the fresh [next stage] session.
```

### 7. Build a Textual Blueprint First

```text
Do not generate the final artifact yet. This chat is our cheap Blueprint Forge for [deliverable type, e.g., PowerPoint deck, client proposal, or web app] aimed at [audience and goal] under these constraints: [constraints]. Maintain one complete, plain-text representation of the finished product (for slides: slide titles, key points, visual layout cues, and speaker notes; for docs or apps: exact structure, interfaces, and acceptance checks). Before drafting, ask up to 10 concrete 0-10 anchored questions if any trade-off is unclear. Whenever I paste findings from a separate research, legal, or review chat, fold only the verified changes cleanly into the blueprint. Only when I say 'lock blueprint', print the complete, self-contained prompt I can paste into a fresh expensive execution session to compile the final product in one shot.
```

### 8. Fix the Blueprint, Not the Expensive Output

```text
The rendered output from our fresh execution run missed the mark in these specific ways: [what looked wrong in the rendered output]. Do NOT tell me how to hand-patch the output. Instead: (1) diagnose which lines in our textual blueprint were vague, missing, or contradictory enough to let a probabilistic builder guess wrong, (2) update the textual blueprint so those requirements are explicit and testable, and (3) output the clean, updated one-shot build prompt so I can compile again in a brand-new execution session.
```

### 9. Run a Weighted-Dimension Quality Audit

```text
Audit [project surface or blueprint] using a five-step weighted-dimension pass. (1) Map every file, page, or artifact in scope. (2) Define [number of dimensions, e.g., 20 or 50] concrete, measurable quality dimensions grouped by theme, each scorable from 0.0 to 10.0 by a probe or cold-reader check. (3) Read ONLY safe project context from [safe local docs to read] (exclude secrets, credentials, and private/employer folders) to assign independent 0.00-1.00 importance weights per dimension without forcing them to sum to 1.00. (4) Grade each dimension from real checks and probes, not impressions. (5) Compute weighted deficit = weight * (1 - grade/10) with a realistic 9.5/10 ceiling, and sort every dimension into four quadrants: Q1 Optimize Now (weight >= 0.70, grade < 8.0), Q2 Protect (weight >= 0.70, grade >= 8.0), Q3 Freeze Polishing (weight < 0.70, grade >= 8.0), and Q4 Defer. Print the top 10 deficits to fix first and the explicit Q3 Freeze list to stop touching.
```

### 10. Pre-Flight Quota & Deterministic Probe Gate Before Spawning Parallel Workers

```text
Do NOT spawn parallel workers yet. First run a zero-token deterministic pre-flight probe script (Bash or Python stdlib) against [repo root] and save the raw output to [probe output path]:
1. Measure live rolling quota headroom on [target model lane] and enforce hard thresholds: pause speculative multi-pane fan-outs at >= 60%, hold all new model spawns at >= 90%, and fail closed if the quota reading is stale (> 30 minutes old).
2. Print `git status --porcelain`, `git worktree list`, active branch names, and run `[baseline check command]` so parallel writers never branch off a broken commit or collide with dirty worktrees.
3. Stop immediately and report exact probe numbers if any precondition fails; only propose the disjoint worktree fan-out plan once every pre-flight check is green.
```

## Failure modes and honest limits

- **Unrequested safety gates freeze throughput:** Agents left to invent safety rules often add arbitrary daily task caps or `"your go first"` queues ([Failure Mode #3](../prompts/agent-failure-modes.md#safety-theater)). Throttle on real quota telemetry instead.
- **Workers still miscount and over-claim:** Use bulk models for semantic labeling or small bounded edits, never arithmetic totals, and always read raw test output.
- **Stale CLI flags across upgrades:** Wrapper scripts that hardcode old terminal user interface (TUI) flags fail immediately after upstream upgrades; run a one-shot smoke check before fanning out a wave.
- **Cost of broad briefs:** Sending a broad repo survey brief to five sub-agents reads every file five times. Keep briefs narrow: exact paths, exact goal, explicit negative constraints, and one report output path.

## Further reading

- [Governing AI Agents, Chapter 3](https://lennertvhoy.github.io/governing-ai-agents/#ch3): everyday steering, four execution shapes, and five durable multi-agent patterns.
- [Weighted Dimension Grading](weighted-dimension-grading.md): five-step quality-alignment scoring paired with Blueprint Forge audits.
- [Parallel Git Merges & Quarantine](parallel-git-merges-and-quarantine.md): object-store merges (`merge-tree --write-tree`) and 14-day cleanup quarantines.
- [Queue Scheduling & Anti-Stall Metrics](queue-scheduling-and-anti-stall.md): pacing background queues by quota band and catching silent stalls.
- [Reusable Skills](reusable-skills.md): packaging repeatable wave steps.
- [ProjectState v6](projectstate.md): plain-file project governance workflow enforcing outcome precedence across waves.
- [Copy-Paste Prompt Patterns](../prompts/prompt-patterns.md) and [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md)
- [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md): 6-row delegation and compute-lane routing table.

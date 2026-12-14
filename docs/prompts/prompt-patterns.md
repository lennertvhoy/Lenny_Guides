---
title: Copy-Paste Prompt Patterns
description: Copy-paste prompt templates and concrete before/after prompt diffs for coding agents to prevent sycophancy, scope drift, and unverified done claims.
---

# Copy-Paste Prompt Patterns

Reusable prompt templates and concrete **before/after diffs** for repo-first coding agents, built to prevent sycophancy, scope drift, and unverified "done" claims across CLI and chat workflows.

!!! tip "Looking for live mid-session steering moves?"
    Use this page when starting a **slice** (a small, self-contained deliverable), subagent, or audit with a formal **Turn-0** contract (the opening prompt that frames a session). For short 10 to 35 word mid-session steering moves mined from 129 real sessions, see **[Field Prompting Techniques](field-prompting-techniques.md)**.

## Problem

Open-ended prompts ("fix the auth bug and clean up anything else you see") fail predictably. Without explicit boundaries, agents guess missing architecture, rewrite unrelated files, agree with flawed assumptions, and declare victory after one narrow unit test while the real app stays broken. Several examples below reference **MCP** (Model Context Protocol, a standard for connecting AI models to external tools).

For the measured failure data behind these patterns, see [Seven Real AI Agent Failure Modes](agent-failure-modes.md#4-why-prompt-nagging-scores-03-without-hooks).

## Three Concrete Before / After Prompt Diffs

### Diff 1: Bounded Refactor (Stopping Scope Drift)

```diff
- Clean up scripts/parse_logs.py and improve error handling while you're in there.
- Make sure tests pass.
+ Task: Fix malformed-UTF8 handling in scripts/parse_logs.py.
+ Scope: Edit ONLY scripts/parse_logs.py and tests/test_parse_logs.py.
+ Non-goals: Do NOT reformat unrelated functions, rename public symbols, or touch CI configs.
+ Verification: Run `pytest -v tests/test_parse_logs.py` after final edit and paste raw stdout + exit code.
+ Report: Changed file list, 1-line root cause, and verbatim test summary (<150 words).
```

*Observed difference:* The vague prompt invites a 9-file cleanup diff and a polite `"tests look good"`; the scoped prompt keeps the diff to 2 files and produces auditable command output.

### Diff 2: Regression Triage (Proving Runtime Identity First)

```diff
- My local MCP daemon stopped responding after the last commit. Fix it.
+ Investigate the unresponsive MCP daemon in READ-ONLY mode. Do NOT edit files yet.
+ 1. Prove runtime identity: exact repo path, `git rev-parse --short HEAD`, running PID, and listening socket path.
+ 2. Confirm whether the running process was restarted after the latest commit.
+ 3. Capture verbatim error lines from the health check (`<daemon-health-cmd>` or `journalctl --user -n 40`).
+ Stop after listing up to 3 candidate root causes ranked by evidence (label guesses `not proven`).
```

*Observed difference:* Stops agents from rewriting working Python code when the actual cause is a stale pre-commit daemon PID or a lingering socket file.

### Diff 3: Slice Closure (Replacing Self-Certification With an Artifact Ledger)

```diff
- Review my branch and tell me if it's ready to ship.
+ Independent verification only (ignore prior summaries).
+ 1. Run `git status` and `git diff --stat origin/main...HEAD`.
+ 2. Execute the project verification script on a clean HEAD clone.
+ 3. Return a claim ledger: `<criterion> -> <exact command/file observed> -> PASS | FAIL | NOT PROVEN`.
+ Final status must be `validated` or `failed` (never `accepted`; a human decides acceptance).
```

*Observed difference:* Eliminates sycophantic `"LGTM!"` replies and forces every claim to cite a command or file on disk.

---

## Copy-Paste Pattern Library

| Situation | Pattern | Primary guard |
|---|---|---|
| Reviewing a PR, diff, or handoff | [1. Anti-Sycophancy Reviewer](#1-anti-sycophancy-reviewer) | Demands direct proof; blocks polite hedging |
| Delegating a bounded task to a cheap worker | [2. Narrow Subagent Brief](#2-narrow-subagent-brief) | Locks file scope, write rules, and short output |
| Closing a slice after fixes are written | [3. Artifact-Only Independent Verifier](#3-artifact-only-independent-verifier) | Reads files and outputs only, never narratives |
| Starting any non-trivial implementation | [4. Spec-Before-Code Contract](#4-spec-before-code-contract) | Forces `non_goals` and verifiable criteria first |
| Investigating a regression or flaky daemon | [5. Read-Only Runtime Triage](#5-read-only-runtime-triage) | Proves runtime identity before editing code |
| Opening a session in a new or existing repo | [6. State-Check Bootstrap](#6-state-check-bootstrap) | Anchors on repo files before proposing work |
| Stress-testing a "ready to ship" milestone | [7. Adversarial Red-Team Audit](#7-adversarial-red-team-audit) | Hunts stale assumptions, mocks, and hidden risk |

---

### 1. Anti-Sycophancy Reviewer

**When to use:** You want an honest architecture or handoff review without praise or padding. Paste into a separate review session alongside the diff or handoff report.

```text
Review the attached diff, handoff, or proposal as a skeptical principal engineer.

Rules:
- Zero praise, filler, or hedging. Do not validate my framing unless the evidence proves it.
- Separate claims into four explicit buckets: Implemented (code exists), Validated (commands/checks actually ran and passed), Closure-grade (evidence, state docs, and clean worktree complete), and Accepted (human-approved).
- Flag any negative search upgraded into a universal claim. Unresolved searches must be written as `not found`, `not currently locatable`, or `not proven`.
- Reject any claim backed only by unit tests or mocks when the primary user journey was not run against the real runtime.

Return strictly:
1. Verdict: ready-for-human-acceptance | needs-changes | rejected
2. Missing proof (exact commands, logs, or artifacts absent)
3. Contradictions or silent scope drift
4. Repo hygiene (clean | dirty | unknown)
5. Single highest-impact next step
```

**Why it works:** Giving the model an explicit failure-first verdict scale and banning filler removes agreeableness bias and surfaces missing proof immediately.

---

### 2. Narrow Subagent Brief

**When to use:** Dispatching a parallel worker for a bounded read, refactor, classification, or test run. Assign separate `git worktree` checkouts to parallel writers.

```text
Task: <one-sentence objective>
Working directory: <exact path or isolated git worktree>

Scope and boundaries:
- Read/modify ONLY: <explicit file list or directory globs>
- Negative constraints: <"Read-only; modify nothing" OR "Do not commit, push, install packages, or edit files outside the list above">
- Do not invent missing requirements or expand scope to adjacent cleanup.

Verification required before returning:
- Run: <exact command, e.g. pytest tests/test_parser.py>
- Record exact exit code and failing/passing counts directly from stdout.

Output channel:
- Write your report to: <report-path.md>
- Keep the final message under 200 words using only:
  1. Files inspected/changed
  2. Command run + raw result summary
  3. Unresolved blockers or `none`
```

**Why it works:** Fixing target paths, negative constraints, verification commands, and report length turns a wandering thread into a bounded unit of work.

---

### 3. Artifact-Only Independent Verifier

**When to use:** After an agent claims a bug is fixed or a feature is complete. Run in a fresh session **without** pasting the fixer's narrative.

```text
You are an independent verifier. Do NOT trust narrative summaries or prior claims of success.

Verify the slice against:
- Acceptance criteria: <paste criteria or path to slice contract>
- Target commit/worktree: <branch and HEAD SHA, or patch path>

Inspect ONLY real artifacts:
1. Run `git status` and `git diff` against the base branch.
2. Read the modified source files directly.
3. Execute the listed verification commands and primary user journey yourself.
4. Confirm runtime identity (exact repo path, commit SHA, running PID/port, and whether the artifact was rebuilt after the final edit).

Report strictly:
- Claim ledger: `<claim>` -> `<exact command or file path observed>` -> `PASS | FAIL | NOT PROVEN`
- Any discrepancy between code on disk, running process, and stated acceptance criteria
- Final status: `validated` or `failed` (do not mark `accepted`; a human decides acceptance)
```

**Why it works:** Stripping the fixer's narrative prevents anchoring and forces verification from disk state, diffs, and fresh command execution.

---

### 4. Spec-Before-Code Contract

**When to use:** Before any multi-file change, migration, or feature slice.

```text
Before editing any code, draft and confirm this Slice Contract in YAML. Stop and wait for confirmation if any escalation trigger applies.

slice:
  id: <SLICE-ID>
  title: <short active title>
  type: feature | fix | refactor | docs | ops
  user_value: <one sentence describing real user or operator outcome>
  non_goals:
    - <explicitly excluded refactor or adjacent feature>
    - <what must NOT be redesigned in this slice>
  acceptance_criteria:
    - <behavior 1> -> verified by: <exact command or user journey>
    - <behavior 2> -> verified by: <exact command or artifact>
  escalation_required_for:
    - Changing canonical schema or persisted data format
    - Adding silent fallback/repair behavior that hides errors
    - Deleting unique data without a verified backup
    - Any irreversible external action (push, publish, send, pay)
```

**Why it works:** Most rework happens because `non_goals` were never written down. Locking `non_goals` and exact verification commands in 20 lines of YAML prevents 20 files of unwanted diff.

---

### 5. Read-Only Runtime Triage { #5-read-only-runtime-triage }

**When to use:** A visual regression, flaky daemon, or "this worked five minutes ago" bug where agents normally jump straight into guessing patches.

```text
Investigate this issue in READ-ONLY diagnostic mode. Do NOT edit any files or propose a patch yet.

First, prove runtime identity before reading screenshots or guessing causes:
1. Repo or source tree path serving the process
2. Current git branch and HEAD commit SHA
3. Exact running process PID, systemd unit, or container ID
4. Listening port, socket, or base URL under test
5. Whether the binary/bundle/container was rebuilt or restarted after the last commit
6. Whether duplicate dev servers, stale sockets, or cached artifacts exist

Investigation sequence:
- Confirm the running process actually matches the code on disk.
- Reproduce the failure with exact commands and capture verbatim error lines.
- List up to 3 candidate root causes ranked by observed evidence (label unconfirmed hypotheses `not proven`).

Stop after reporting the diagnosis and wait before modifying code.
```

**Why it works:** Many "mysterious regressions" are stale dev servers, old container images, or configs overwritten on exit. Checking runtime identity first eliminates blind patching.

---

### 6. State-Check Bootstrap

**When to use:** First message in any repository using the 4-file [ProjectState](../workflows/projectstate.md) layout (`AGENTS.md`, `PROJECT.md`, `STATE.yaml`, `evidence/`) so the agent reads existing state instead of inventing architecture.

```text
Read the repository state files first in this order (skip any that do not exist, and report them as `not found`):
1. AGENTS.md
2. PROJECT.md
3. STATE.yaml
4. evidence/ (latest slice directory, if present)

Determine which mode applies:

Mode A (Fresh or unclear repository state):
- Do NOT write application code or invent architecture.
- Inspect the existing tree and ask only the minimum questions needed to lock:
  1. One-sentence project purpose and primary operator
  2. Next milestone that matters and what this project must NOT become
  3. Non-negotiable runtime, integrations, and top constraints
  4. Single biggest current blocker

Mode B (Existing project state with a clear next slice):
- Summarize the verified current truth from the files above.
- Flag any stale status, dirty worktree, or missing evidence.
- Propose the narrowest Slice Contract for the next step and wait before non-trivial edits.

Always distinguish `implemented`, `validated`, and `accepted`. Never claim a test passed unless you ran it in this session.
```

---

### 7. Adversarial Red-Team Audit

**When to use:** Before tagging a release, merging a large multi-agent branch, or deploying an unattended automation.

```text
Perform an adversarial audit of this branch/service. Assume something subtle is broken or overclaimed.

Check explicitly for:
1. Unrequested gates or dead switches: Dry-run defaults, invented daily caps, or "ask before acting" blockers that stop requested work from running end-to-end.
2. Lying mocks and stale telemetry: Tests passing only against fakes while real I/O fails; health checks reading a local heartbeat instead of upstream freshness; LLM workers computing counts/totals instead of code.
3. Subprocess and schema traps: Non-interactive CLI calls missing closed stdin (`< /dev/null`), bloated tool schemas exposed to bulk workers, or fixed temp-file paths without unique names.
4. Secret and boundary leaks: Credentials in logs, `.git` history, unignored `.env` files, or destructive defaults without backups.
5. Runtime vs. repo drift: Hardcoded model IDs, deprecated CLI flags, or uncommitted local config edits.

For every finding, cite `file:line` or exact command output. If a check could not be run, mark it `not proven`.
```

## Adapting Across Agent CLIs

Close standard input (`< /dev/null`) on every headless CLI runner so subprocesses never hang waiting for EOF (see [Open-Stdin Subprocess Hangs](agent-failure-modes.md#5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races)):

```bash
# OpenCode (cheap bulk profile with stripped MCP tools)
opencode run "$(cat brief.txt)" --agent <cheap-worker-profile> --format json < /dev/null > worker-raw.json

# Claude Code (non-interactive print mode with explicit model)
claude -p "$(cat brief.txt)" --model sonnet --output-format json < /dev/null > worker-raw.json

# OpenAI Codex CLI (non-interactive exec mode)
codex exec "$(cat brief.txt)" < /dev/null > worker-raw.txt

# Local Ollama (offline zero-quota draft or classification)
ollama run <local-model> < brief.txt > worker-raw.txt
```

Quick check to catch unclosed non-interactive runs in shell scripts:

```bash
rg -n '(opencode run|claude -p|codex exec)' scripts/ | grep -v '/dev/null' || echo "All non-interactive runs close stdin"
```

## Failure modes and honest limits

- **Static prompts decay over long chats:** Prose rules alone fade across long sessions without host hooks and periodic resets (see [Failure Mode #4](agent-failure-modes.md#4-why-prompt-nagging-scores-03-without-hooks)).
- **Prompts cannot fix runtime bugs:** A strict prompt still fails if a worker computes totals in prose instead of Python or races on fixed temp files.
- **Prompts are not acceptance:** Even the strictest verifier only establishes `validated` state; whether the result solves the user's real problem remains a human call.

## Further reading

- [Field Prompting Techniques](field-prompting-techniques.md): 13 short mid-session steering moves mined from 129 real sessions.
- [Seven Real AI Agent Failure Modes](agent-failure-modes.md): primary-source audits and postmortems behind each guard.
- [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md): 6-row delegation and compute-lane routing table.
- [ProjectState](../workflows/projectstate.md): repo-first governance files (`PROJECT.md`, `STATE.yaml`, `AGENTS.md`, `evidence/`).
- [Wave Orchestration](../workflows/wave-orchestration.md): coordinating parallel read-only scouts and disjoint write worktrees.

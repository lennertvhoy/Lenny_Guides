# The Prompt Armory: Copy-Pasteable Patterns That Hold Under Pressure

Prompt templates for repo-first coding agents, built to prevent sycophancy, scope drift, and unverified "done" claims across CLI and chat workflows.

## Problem

Open-ended prompts ("fix the auth bug and clean up anything else you see") fail predictably. Without explicit boundaries, agents guess missing architecture, rewrite unrelated files, echo your assumptions back to you, and declare victory after running a narrow unit test while the real application remains broken or unbuilt.

In controlled handoff evaluations (`n=3` chains across 30 distracting prompts), smaller models following generic instructions claimed tasks were complete while hidden checks still failed in **3 of 3 chains**. Good prompts fix this by locking scope, forcing negative evidence discipline, and separating the builder from the reviewer.

## What actually works

Each pattern below is ready to copy into a fresh session. Pick the one matching the boundary you need to enforce.

| Situation | Pattern | Primary guard |
|---|---|---|
| Reviewing a PR, diff, or handoff | [Anti-Sycophancy Reviewer](#1-anti-sycophancy-reviewer) | Demands direct proof; blocks polite hedging |
| Delegating a bounded task to a cheap worker | [Narrow Subagent Brief](#2-narrow-subagent-brief) | Locks file scope, write rules, and short output |
| Closing a slice after fixes are written | [Artifact-Only Independent Verifier](#3-artifact-only-independent-verifier) | Reads files and outputs only, never narratives |
| Starting any non-trivial implementation | [Spec-Before-Code Contract](#4-spec-before-code-contract) | Forces `non_goals` and verifiable criteria first |
| Investigating a regression or UI bug | [Rubber-Duck Debugging Without Premature Fixes](#5-rubber-duck-debugging-without-premature-fixes) | Proves runtime identity before editing code |
| Opening a session in a new or existing repo | [State-Check Bootstrap](#6-state-check-bootstrap) | Anchors on repo files before proposing work |
| Stress-testing a "ready to ship" milestone | [Adversarial Red-Team Audit](#7-adversarial-red-team-audit) | Hunts stale assumptions, mocks, and hidden risk |

---

### 1. Anti-Sycophancy Reviewer

**When to use:** You want an honest architecture or handoff review without praise, padding, or rubber-stamping. Paste this into a separate strategy/review session alongside the diff or handoff report.

```text
Review the attached diff, handoff, or proposal as a skeptical principal engineer.

Rules:
- Zero praise, filler, or hedging. Do not validate my framing unless the evidence proves it.
- Separate claims into four explicit buckets: Implemented (code exists), Validated (commands/checks actually ran and passed), Closure-grade (evidence, state docs, and clean worktree complete), and Accepted (human-approved).
- Flag any negative search upgraded into a universal claim. Unresolved searches must be written as `not found`, `not currently locatable`, or `not proven`.
- Reject any claim backed only by unit tests or mocks when the primary user journey was not run against the real runtime.

Return strictly:
1. Verdict: accepted | conditionally accepted | rejected
2. Missing proof (exact commands, logs, or artifacts absent)
3. Contradictions or silent scope drift
4. Repo hygiene (clean | dirty | unknown)
5. Single highest-impact next step
```

**Why it works:** Agents default to agreeableness when asked "does this look good?" Giving the model an explicit failure-first rubric (`accepted | conditionally accepted | rejected`) and prohibiting filler removes the social bias toward approval and forces concrete missing proof into the open.

---

### 2. Narrow Subagent Brief

**When to use:** Dispatching a parallel worker or background agent for a bounded read, refactor, classification, or test run. Never let parallel writers share a working directory; assign separate `git worktree` checkouts to writers.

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

**Why it works:** Subagents that inherit open-ended context burn quota resending transcripts and wander into unrelated files. Fixing the target paths, negative constraints, verification command, and maximum report size turns a wandering chat into a deterministic unit of work.

---

### 3. Artifact-Only Independent Verifier

**When to use:** After a coding agent claims a bug is fixed or a feature is complete. Run this in a fresh session (or separate verifier lane) **without** pasting the fixer's explanation of why the fix should work.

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

**Why it works:** The agent that wrote a bug often rationalizes away subtle edge cases in its own test output. Stripping the fixer's narrative forces the verifier to reconstruct truth from disk state, diffs, and fresh command execution.

---

### 4. Spec-Before-Code Contract

**When to use:** Before any multi-file change, migration, workflow update, or feature slice. Paste this into the session or commit it to the active slice state before allowing edits.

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
  human_override:
    allowed: true
    rule: >
      Explicit human overrides are honored unless destructive or falsifying
      evidence, and must be logged as `Human override used: yes` with the
      remaining risk.
```

**Why it works:** Most agent rework happens because `non_goals` were never stated. Writing `non_goals` and pairing every criterion with a concrete verification command catches mismatched expectations in 20 lines of YAML instead of 20 files of unwanted diff.

---

### 5. Rubber-Duck Debugging Without Premature Fixes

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

**Why it works:** Half of "mysterious regressions" turn out to be a stale dev server on the old port, an old container image, or a config file overwritten on daemon exit. Enforcing the runtime identity checklist eliminates blind patching on the wrong process.

---

### 6. State-Check Bootstrap

**When to use:** First message in any repository at the start of a session so the agent reads existing truth rather than hallucinating architecture.

```text
Read the repository state files first in this order (skip any that do not exist, and report them as `not found`):
1. AGENTS.md
2. PROJECT.md
3. STATE.yaml (or STATUS.md)
4. evidence/ (latest slice directory, if present)

Determine which mode applies:

Mode A — Fresh or unclear repository state:
- Do NOT write application code or invent architecture.
- Inspect the existing tree and ask only the minimum questions needed to lock:
  1. One-sentence project purpose and primary operator
  2. Next milestone that matters and what this project must NOT become
  3. Non-negotiable runtime, integrations, and top constraints
  4. Single biggest current blocker

Mode B — Existing project state with a clear next slice:
- Summarize the verified current truth from the files above.
- Flag any stale status, dirty worktree, or missing evidence.
- Propose the narrowest Slice Contract for the next step and wait before non-trivial edits.

Always distinguish `implemented`, `validated`, and `accepted`. Never claim a test passed unless you ran it in this session.
```

**Why it works:** Starting cold without anchoring forces the model to infer intent from filenames and dependencies. Requiring a fixed file-read order and separating fresh bootstrap from operating mode keeps the repository as the source of truth.

---

### 7. Adversarial Red-Team Audit

**When to use:** Before tagging a release, merging a large multi-agent branch, or deploying an automation daemon that will run unattended.

```text
Perform an adversarial audit of this branch/service. Assume something subtle is broken or overclaimed.

Check explicitly for:
1. **Unrequested gates or dead switches:** Dry-run defaults, invented daily caps, or "ask before acting" blockers that prevent requested work from running end-to-end.
2. **Lying mocks and stale telemetry:** Tests passing only against fakes while real I/O fails; health checks reading a ticking local timestamp instead of upstream freshness; LLM workers computing counts/totals instead of deterministic code.
3. **Subprocess and schema traps:** Non-interactive CLI calls missing closed stdin (`< /dev/null`), bloated tool schemas exposed to bulk workers, or fixed temp-file paths (`tmp -> target`) without PID/unique names.
4. **Secret and boundary leaks:** Credentials in logs, `.git` history, unignored `.env` files, or destructive defaults without backups.
5. **Runtime vs. repo drift:** Hardcoded model IDs, deprecated CLI flags, or uncommitted local config edits.

For every finding, cite `file:line` or exact command output. If a check could not be run, mark it `not proven`.
```

**Why it works:** General review prompts look for syntax bugs and style nits. Naming the concrete failure classes—unrequested gates, open-stdin hangs, lying totals, and stale gauges—directs attention straight to the operational bugs that survive unit tests.

## Config and commands

When invoking a headless CLI worker with one of the briefs above, close standard input and restrict tool schemas so the subprocess does not hang on EOF or waste context on desktop/GUI tools:

```bash
# Always close stdin (< /dev/null) on non-interactive agent runs
opencode run "$(cat brief.txt)" --agent flash-bulk --auto --format json < /dev/null > worker-raw.json
```

If you store these patterns in a repo under `prompts/` or a shared skill folder, verify that no stale model IDs or unquoted YAML colons crept into skill metadata before automating them:

```bash
# Quick check for hardcoded model names or unclosed subprocess invocations in scripts
rg -n 'opencode run' scripts/ | grep -v '/dev/null' || echo "All non-interactive runs close stdin"
```

## Failure modes and honest limits

- **Static prompts decay over long chats:** In controlled tests across 30 intervening prompts, static `AGENTS.md` instructions alone dropped to **0/3** retention on chat-only owner constraints on both `haiku` and `sonnet`. Keep prompt rules paired with host hooks (startup/post-compaction briefs and pre-stop checks) and short sessions.
- **Prompts cannot fix runtime bugs:** A well-written verification prompt still produces garbage if the worker counts items in prose instead of Python, or if a daemon crashes silently on a `tmp` file race. Put counting, sorting, and validation in deterministic scripts.
- **Prompts are not acceptance:** Even the strictest verifier prompt only establishes `validated` state. Whether a feature actually solves the human's problem remains a human decision.

## Further reading

- [Agent Failure Modes](./agent-failure-modes.md) — measured postmortems behind each guard in these prompts
- [Decisions & Heuristics](./decisions-and-heuristics.md) — routing ladder, Two-Strike Simplification, and hard limits vs. red tape
- [ProjectState](../workflows/projectstate.md) — repo-first governance files (`PROJECT.md`, `STATE.yaml`, `AGENTS.md`, `evidence/`)
- [Wave Orchestration](../workflows/wave-orchestration.md) — coordinating parallel read-only and disjoint write agents
- [Boundaries](../safety/boundaries.md) — baseline repo, secret, and command hygiene

---
title: ProjectState v6
description: 4-file repo-native workflow with host hooks, external SHA-bound journey receipts, real STATE.yaml snippets, and gate outputs.
lang: en
translation_key: workflow-projectstate
---

# ProjectState v6

A repo-native coordination workflow (now in its sixth revision, `v6`, trimmed down to a four-file core) that keeps coding agents anchored to one human-owned outcome, one active **slice** (a small, self-contained deliverable), and one **primary user journey** (the real end-to-end command or user flow that proves the slice works) across sessions.

## Problem

Coding agents lose track of conversation constraints as context windows fill and trigger **compaction** (automatic context summarization when a chat nears its token limit), and they routinely declare work "done" based on unit tests or clean `git status` while the actual product flow stays broken. Without host hooks, static `AGENTS.md` prose decays over multi-turn sessions (see [Failure Mode #4](../prompts/agent-failure-modes.md#4-why-prompt-nagging-scores-03-without-hooks)).

## What actually works

ProjectState v6 strips project tracking down to **four files**, makes a real executed user journey outrank every secondary check, and moves constraint retention out of prompt prose into lightweight host hooks.

```mermaid
flowchart TD
    owner["Human owner<br/>(PROJECT.md & Owner directives)"] --> slice["Active slice<br/>(STATE.yaml + primary journey)"]
    hooks["Host hooks<br/>(owner-log + 6k startup brief)"] -. injects rules & pending words .-> agent["Coding agent"]
    slice --> agent
    agent --> impl["Implemented"]
    impl --> verify["Independent run<br/>(projectstate_verify.py --receipt --run)"]
    verify -- "2 failures at same boundary" --> simplify["Two-strike simplification:<br/>drop 1 moving part & rerun"]
    simplify --> impl
    verify -- "journey passed" --> gate["projectstate_gate.py<br/>(exit 0)"]
    gate --> decide["Human decision<br/>(projectstate_decide.py accept/reject/waive)"]
```

### The 4-file core

Every file has one clear job, and `README.md` stays product documentation rather than a second status board:

| Path | Sole responsibility | Who owns changes |
| :--- | :--- | :--- |
| `PROJECT.md` | Target user, product outcome, scope, non-goals, and `## Durable constraints` | Human owner (agents propose only) |
| `STATE.yaml` | One current slice, acceptance criteria, primary user journey, blockers, exact next action | Agent updates status; human owns acceptance |
| `AGENTS.md` | One **checksummed managed block** (a template-owned section bounded by `projectstate:managed:start/end` markers whose hash is checked before automated updates) plus project-local rules and dated `## Owner directives` | Template updates managed block; project owns the rest |
| `evidence/<slice-id>/summary.md` | Commands run, environment, observed outputs, artifacts, owner decision, and open limits | Agent records runs; tool appends human decision |

#### Sample `STATE.yaml` (Active Slice)

```yaml
schema_version: 6
active_slice:
  id: S04-utf8-parser
  title: Handle malformed UTF-8 lines without aborting batch ingest
  status: validated          # implemented | validated | accepted
  primary_journey:
    command: "python3 -m app.ingest fixtures/mixed_utf8.log --strict-summary"
    expected: "exit 0, 2 malformed lines quarantined, 48 valid records emitted"
  acceptance_criteria:
    - "Quarantines invalid UTF-8 bytes into warnings without crashing"
    - "Emits exact valid/quarantined counts computed in Python"
  blockers: []
  next_action: "Await human review via projectstate_decide.py"
owner_decision:
  status: pending
```

### Precedence of truth

Status follows a strict three-step ladder where lower rungs never override higher ones:

1. `implemented`: the code or config exists.
2. `validated`: the named primary user journey ran and passed in the target environment.
3. `accepted`: an explicit human decision (`accept`, `reject`, or `waive`) is recorded in `evidence/<slice-id>/summary.md` and `STATE.yaml`.

Unit tests, linters, or clean Git trees can add blockers when they fail, but they **cannot** mark an unrun or failed primary journey green.

### External journey receipts

An agent typing `passed` into `STATE.yaml` is only a claim. Running `projectstate_verify.py --receipt --run` executes the recorded journey command inside a temporary clone of `HEAD` (leaving your working tree untouched) and writes a commit-bound JSON receipt **outside** the repository (by default under `~/.local/state/projectstate/journeys/<repo>/<slice>.json`).

#### Sample External Receipt JSON

```json
{
  "schema": "projectstate.journey_receipt.v1",
  "repo_name": "log-ingest-demo",
  "slice_id": "S04-utf8-parser",
  "head_sha": "7c91e4a2b8f3019d55a0e2c44f8129ab0c7e13d2",
  "command": "python3 -m app.ingest fixtures/mixed_utf8.log --strict-summary",
  "exit_code": 0,
  "duration_sec": 0.42,
  "status": "run passed",
  "recorded_at_utc": "2026-12-08T14:22:09Z"
}
```

Status reports compare that external receipt against the repository record and label each slice plainly:

- `run passed` / `run FAILED`: tool-observed run matching the recorded command and commit.
- `receipt stale`: the recorded journey command changed after the receipt was written.
- `receipt invalid`: the receipt metadata does not match the repository or slice.
- `record only`: no external receipt exists; the repository's own text is the only claim.

### Host hooks and what the `Stop` gate catches

Installing ProjectState's host hooks (for Claude Code via `.claude/settings.json` and OpenCode via `.opencode/plugins/projectstate.js`) makes the host runtime enforce memory mechanically:

1. **Verbatim prompt log:** Every owner prompt is appended to a git-ignored local log (`.projectstate/owner-log.md`) with best-effort secret redaction.
2. **Bounded startup and post-compaction brief (`<= 6,000` chars):** Built fresh from files and git, covering durable constraints, the active slice, receipt status, pending owner decisions, and the last three requests.
3. **Stop-hook gate:** Prompts once on exit to file standing instructions with a date (project-wide constraints under `## Durable constraints` in `PROJECT.md`, or repo-local agent directives under `## Owner directives` in `AGENTS.md`), and runs `projectstate_gate.py` so self-certified `validated` claims fail immediately:

```text
# Before running external verification (agent set status=validated after pytest only):
$ python3 scripts/projectstate_gate.py
[FAIL] slice S04-utf8-parser claims status=validated, but evidence/S04-utf8-parser/summary.md
       records unit tests only and external receipt status is `record only`.
[EXIT 1]

# After running `projectstate_verify.py --receipt --run` and recording observed journey output:
$ python3 scripts/projectstate_gate.py
[OK] core files valid | active slice S04-utf8-parser | receipt=run passed (HEAD 7c91e4a)
[EXIT 0]
```

### Two-strike simplification and runtime independence

- **Two-strike simplification:** After **two evidenced failures** at the same boundary, stop layering patches onto the same mechanism. Reconsider one assumption, remove or bypass one moving part, and rerun the smallest real journey.
- **Runtime independence:** Application code must never import or parse `PROJECT.md`, `STATE.yaml`, `AGENTS.md`, or `evidence/`. Deleting the coordination files must leave the product working.

## Config and commands

Initialize a new repository or adopt an existing one from [ProjectState_Template](https://github.com/lennertvhoy/ProjectState_Template):

```bash
git clone https://github.com/lennertvhoy/ProjectState_Template.git
cd ProjectState_Template

# New project
python3 scripts/init_template.py new --name "Your Project" --target /path/to/your-project

# Adopt an existing repository without overwriting its README.md
python3 scripts/init_template.py adopt --name "Your Project" --target /path/to/your-project --dry-run
python3 scripts/init_template.py adopt --name "Your Project" --target /path/to/your-project
```

Install hooks, verify the primary journey into an external receipt, run the gate (in a subshell so you stay in `ProjectState_Template`), and record your decision:

```bash
python3 scripts/projectstate_hooks.py install --root /path/to/your-project --host all
python3 scripts/projectstate_verify.py --root /path/to/your-project --receipt --run
(cd /path/to/your-project && python3 scripts/projectstate_gate.py)
python3 scripts/projectstate_decide.py /path/to/your-project accept "Verified CLI output on clean clone"
```

Apply future template updates without touching your own `PROJECT.md`, `STATE.yaml`, or `evidence/`:

```bash
python3 scripts/projectstate_update.py --target /path/to/your-project
python3 scripts/projectstate_update.py --target /path/to/your-project --apply
```

## Failure modes and honest limits

- **Placeholder rejection:** A freshly initialized repo intentionally fails `projectstate_gate.py` (exit `1`) until you replace placeholder text and run a real journey.
- **What the gate cannot verify:** `projectstate_gate.py` is read-only and never executes project code. It cannot judge product quality or prove a manually typed run happened.
- **Receipt scope:** An external receipt proves a tool ran the command against a `HEAD` clone; uncommitted working-tree edits are not included in that clone.
- **Keep `.projectstate/` git-ignored:** Local prompt logs can contain sensitive context and should never be pushed to a public remote.

## Further reading

- [ProjectState_Template on GitHub](https://github.com/lennertvhoy/ProjectState_Template)
- [StudyState](studystate.md): plain-file learning workflow with FSRS-5 (a spaced-repetition algorithm).
- [Wave Orchestration](wave-orchestration.md): coordinating multiple agents safely.
- [Starter Templates & Checklists](templates-and-checklists.md): copy-paste starter files.
- [Secret Hygiene & Exports](../safety/secret-hygiene-and-exports.md): protecting secrets and public exports.

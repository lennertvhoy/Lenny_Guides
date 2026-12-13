---
description: ProjectState v6 field guide—4-file repo-native governance, host hooks, external SHA-bound journey receipts, real STATE.yaml snippets, and gate outputs.
---

# ProjectState v6

A repo-native coordination workflow that keeps coding agents anchored to one human-owned outcome, one active slice, and one real user journey across sessions.

## Problem

Coding agents forget conversation constraints as context windows fill and compact, and they routinely declare work "done" based on unit tests, linters, or clean `git status` while the actual product flow stays broken. Without host hooks, static `AGENTS.md` prose decays over multi-turn sessions (see the [0/3 → 3/3 host-hook postmortem](../prompts/agent-failure-modes.md#4-why-prompt-nagging-scores-03-without-hooks)).

## What actually works

ProjectState v6 strips the workflow down to **four files**, makes a real executed user journey outrank every secondary check, and moves constraint retention out of prompt prose into lightweight host hooks.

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

Every file has one responsibility, and `README.md` stays product documentation rather than a second state tracker:

| Path | Sole responsibility | Who owns changes |
| :--- | :--- | :--- |
| `PROJECT.md` | Target user, product outcome, scope, non-goals, and durable constraints | Human owner (agents propose only) |
| `STATE.yaml` | One current slice, acceptance criteria, primary user journey, blockers, exact next action | Agent updates status; human owns acceptance |
| `AGENTS.md` | One checksummed managed block (`projectstate:managed:start/end`) plus project-local rules and dated owner directives | Template updates managed block; project owns the rest |
| `evidence/<slice-id>/summary.md` | Commands run, environment, observed outputs, artifacts, owner decision, and open limits | Agent records runs; tool appends human decision |

#### Sample `STATE.yaml` (Anonymized Active Slice)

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

Status follows a strict ladder where lower rungs never override higher ones:

1. `implemented`: the code or config exists.
2. `validated`: the named primary user journey ran and passed in the named environment.
3. `accepted`: an explicit human decision (`accept`, `reject`, or `waive`) is recorded in `evidence/<slice-id>/summary.md` and `STATE.yaml`.

Unit tests, repository validators, or clean Git trees can add blockers when they fail, but they **cannot** mark an unrun or failed primary journey green.

### External journey receipts

An agent typing `passed` into `STATE.yaml` is only a claim. Running `projectstate_verify.py --receipt --run` executes the recorded journey command inside a temporary clone of `HEAD` (leaving your working tree untouched) and writes a SHA-bound JSON receipt **outside** the repository (by default under `~/.local/state/projectstate/journeys/<repo>/<slice>.json`).

#### Sample External Receipt JSON (`projectstate_verify.py --receipt --run`)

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

Fleet reports compare that external receipt against the repository record and label each slice honestly:

- `run passed` / `run FAILED` — tool-observed run matching the recorded command and commit context.
- `receipt stale` — the recorded journey command changed after the receipt was written.
- `receipt invalid` — the receipt metadata does not match the repository or slice.
- `record only` — no external receipt exists; the repository's own text is the only proof.

### Host hooks & what the `Stop` gate catches

Relying on an agent to remember a rule you gave in chat fails reliably. Installing ProjectState's host hooks (for Claude Code via `.claude/settings.json` and OpenCode via `.opencode/plugins/projectstate.js`) makes the host runtime enforce memory mechanically:

1. **Verbatim prompt log:** Every owner prompt is appended to a git-ignored local log (`.projectstate/owner-log.md`) with best-effort secret redaction. Pasted blocks and scheduler charters are filtered out so noise does not pollute recall.
2. **Bounded startup & post-compaction brief (`<= 6,000` chars):** Built fresh from files and git—covering durable constraints, the active slice, whether the journey has a real receipt or `record only`, any pending owner decision, unfiled standing instructions, and the last three owner requests.
3. **Stop-hook gate & filing prompt:** When the owner gave a standing instruction during the session, the hook prompts once on exit to file it verbatim under `## Durable constraints` with a date, and runs `projectstate_gate.py` so self-certified `validated` claims fail immediately:

```text
# Before running external verification (agent edited STATE.yaml to `validated` after pytest only):
$ python3 scripts/projectstate_gate.py
[FAIL] slice S04-utf8-parser claims status=validated, but evidence/S04-utf8-parser/summary.md
       records unit tests only and external receipt status is `record only`.
[EXIT 1]

# After running `projectstate_verify.py --receipt --run` and recording observed journey output:
$ python3 scripts/projectstate_gate.py
[OK] core files valid | active slice S04-utf8-parser | receipt=run passed (HEAD 7c91e4a)
[EXIT 0]
```

### Two-strike simplification & runtime independence

- **Two-strike simplification:** After **two evidenced failures** at the same delivery boundary, stop layering patches onto the same mechanism. Record the assumption you are reconsidering, remove or bypass one moving part, and rerun the smallest real journey. The gate blocks further slice closure until that review exists.
- **Runtime independence:** Product code must never import, parse, or require `PROJECT.md`, `STATE.yaml`, `AGENTS.md`, or `evidence/` to start or run. Deleting the coordination layer must leave the application working.

## Config and commands

Initialize a new repository or adopt an existing one from a [ProjectState_Template](https://github.com/lennertvhoy/ProjectState_Template) checkout (`--target` requires an absolute path without `..`):

```bash
# New project (core profile by default; use --profile hardened only when exposure demands it)
python3 scripts/init_template.py new --name "Your Project" --target /path/to/your-project

# Adopt an existing repository without overwriting its README.md
python3 scripts/init_template.py adopt --name "Your Project" --target /path/to/your-project --dry-run
python3 scripts/init_template.py adopt --name "Your Project" --target /path/to/your-project
```

Install host hooks, verify the primary journey into an external receipt, run the gate, and record the owner's decision:

```bash
# 1. Install host hooks (Claude Code + OpenCode)
python3 scripts/projectstate_hooks.py install --root /path/to/your-project --host all

# 2. Execute the recorded journey in a temp HEAD clone and write an external receipt
python3 scripts/projectstate_verify.py --root /path/to/your-project --receipt --run

# 3. Validate contract and evidence consistency (exit 0 = validated, 1 = unfinished/blocked, 2 = invalid core)
cd /path/to/your-project && python3 scripts/projectstate_gate.py

# 4. Record the human decision (accept | reject | waive)
python3 scripts/projectstate_decide.py /path/to/your-project accept "Verified CLI output on clean clone"
```

When the template updates, preview and apply mechanical updates without touching `PROJECT.md`, `STATE.yaml`, `evidence/`, or your project-owned `AGENTS.md` sections:

```bash
python3 scripts/projectstate_update.py --target /path/to/your-project
python3 scripts/projectstate_update.py --target /path/to/your-project --apply
```

## Failure modes and honest limits

- **Placeholder rejection:** A newly initialized repo intentionally fails `projectstate_gate.py` (exit `1`) until you replace `Not yet defined`, `TODO`, and `TBD` placeholders and run a real journey.
- **What the gate cannot verify:** `projectstate_gate.py` is read-only and never executes repository commands. It cannot judge whether prose describes a good product, prove a manually typed run happened, or authenticate who ran `projectstate_decide.py`.
- **Receipt scope:** An external receipt proves a tool observed the command against a `HEAD` clone; it does not prevent someone with local filesystem access from editing the receipt JSON, and uncommitted working-tree changes are not included in the `HEAD` clone run.
- **Unattended & multi-repo sprawl:** Keep `.projectstate/` git-ignored so local prompt logs containing sensitive context never reach a public remote. Use `projectstate_fleet.py --stdout` for a read-only check across a folder of repositories without running any repo's code.

## Further reading

- Source template: [ProjectState_Template on GitHub](https://github.com/lennertvhoy/ProjectState_Template)
- Plain-file learning workflow: [StudyState](studystate.md)
- Deterministic cognitive-architecture runtime: [CognitionState](cognitionstate.md)
- Coordinating multiple agents safely: [Wave Orchestration](wave-orchestration.md)
- Copy-paste starter files: [Stealable Templates & Launch Checklists](templates-and-checklists.md)
- Protecting secrets and public exports: [Secret Hygiene & Exports](../safety/secret-hygiene-and-exports.md)

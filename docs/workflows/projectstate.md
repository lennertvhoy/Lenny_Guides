---
title: How do you know a change works?
description: Define what a user should be able to do, run that task and record the result for the version you checked.
lang: en
translation_key: workflow-projectstate
---

# How do you know a change works? { #projectstate-v6 }

Before changing code, write down the user’s task and the expected result. Run the task and record what happened on the version you tested. The project owner decides whether to accept the change.

Can a user import a damaged file? Even if every unit test passes, count the saved records and check which ones were set aside.

For developers working with coding agents. The examples use Git, Python 3.11+ and Bash on Linux, macOS or Windows with the Windows Subsystem for Linux (WSL).

## What gets lost between sessions? { #problem }

A coding agent can report success when the unit tests pass or `git status` shows no pending changes. It may also lose a requirement during **compaction**, when a long conversation is automatically summarised to fit the space available. Even standing instructions in `AGENTS.md` can fade from view over many turns (see [how to check a forgotten instruction](../prompts/agent-failure-modes.md#4-why-prompt-nagging-scores-03-without-hooks)).

## Keep the goal and the evidence in four files { #what-actually-works }

**ProjectState v6** is a way to track the goal, the current task (a *slice*), agent instructions and evidence in four files. The check that counts runs the user’s task. Small routines in the program that runs the agent (*host hooks*) bring the rules back into the conversation.

```mermaid
flowchart TD
    owner["Human owner<br/>(PROJECT.md & Owner directives)"] --> slice["Active slice<br/>(STATE.yaml + primary journey)"]
    hooks["Host hooks<br/>(owner-log + 6k startup brief)"] -. injects rules & pending words .-> agent["Coding agent"]
    slice --> agent
    agent --> impl["Implemented"]
    impl --> verify["Record the run<br/>(projectstate_verify.py --run)"]
    verify -- "2 failures at same boundary" --> simplify["Two-strike simplification:<br/>drop 1 moving part & rerun"]
    simplify --> impl
    verify -- "journey passed" --> gate["projectstate_gate.py<br/>(exit 0)"]
    gate --> receipt["Check committed version<br/>(--receipt --run)"]
    receipt --> decide["Human decision<br/>(projectstate_decide.py accept/reject/waive)"]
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

Excerpt from a generated file before verification. Keep the remaining fields in the template.

```yaml
current_slice:
  id: s04-utf8-parser
  objective: "Keep valid UTF-8 lines even when a batch contains invalid bytes."
  status: implemented
  acceptance:
    - "Save all 48 valid lines in order and isolate the two malformed lines."
  primary_journey:
    description: "Compare both outputs with a known 50-line input."
    command: "python3 check_counts.py"
    environment: "Python 3.11 on Linux"
    status: not_run
    evidence: "evidence/s04-utf8-parser/summary.md"
validation:
  primary_journey: not_run
  automated_tests: not_run
  human_acceptance: pending
```

### Precedence of truth

Status follows a strict three-step ladder where lower rungs never override higher ones:

1. `implemented`: the code or config exists.
2. `validated`: the named primary user journey ran and passed in the target environment.
3. `accepted` requires explicit human acceptance. Rejection (`rejected`) and a waiver (`waived`) are separate decisions.

Unit tests, linters, or clean Git trees can add blockers when they fail, but they **cannot** mark an unrun or failed primary journey green.

### External journey receipts

An agent typing `passed` into `STATE.yaml` is only a claim. Running `projectstate_verify.py --receipt --run` executes the recorded journey command inside a temporary clone of `HEAD` (leaving your working tree untouched) and writes a commit-bound JSON receipt **outside** the repository (by default under `~/.local/state/projectstate/journeys/<repo>/<slice>.json`).

### Count the saved lines { #count-check }

In an empty practice directory, run this Bash block. It creates a tiny importer and a check for UTF-8, a text encoding. The check compares both saved files byte for byte with the expected rows. A parser can exit successfully after dropping a row or duplicating another one.

```bash
cat > ingest.py <<'PY'
from pathlib import Path
import sys

with open("valid.txt", "wb") as good, open("quarantine.bin", "wb") as bad:
    for row in Path(sys.argv[1]).read_bytes().splitlines(keepends=True):
        try:
            row.decode("utf-8")
        except UnicodeDecodeError:
            bad.write(row)
        else:
            good.write(row)
PY

cat > check_counts.py <<'PY'
from pathlib import Path
import subprocess, sys, tempfile

parser = Path(__file__).with_name("ingest.py").resolve()
with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    rows = [f"row-{i}\n".encode() for i in range(48)]
    broken = [b"\xff\n", b"\xfe\n"]
    sample = root / "mixed_utf8.log"
    sample.write_bytes(b"".join(rows[:24] + broken + rows[24:]))
    subprocess.run([sys.executable, parser, sample], cwd=root, check=True)
    good = (root / "valid.txt").read_bytes().splitlines(keepends=True)
    bad = (root / "quarantine.bin").read_bytes().splitlines(keepends=True)
    print(f"valid={len(good)} quarantined={len(bad)}")
    if (len(good), len(bad)) != (48, 2) or good != rows or bad != broken:
        raise SystemExit("Unexpected counts, contents or order")
PY
python3 check_counts.py
```

#### Sample External Receipt JSON

Illustrative extract from `s04-utf8-parser.json` and the corresponding line in the adjacent `s04-utf8-parser.log`. The verifier stores the command’s exit code in the receipt and its output in the log.

```json
{
  "format": "projectstate-journey-receipt/1",
  "repository": "log-ingest-demo",
  "slice": "s04-utf8-parser",
  "head": "7c91e4a2b8f3019d55a0e2c44f8129ab0c7e13d2",
  "ran_in": "clone-of-head",
  "command": "python3 check_counts.py",
  "exit_code": 0,
  "result": "passed"
}
```

```text
valid=48 quarantined=2
```

In the practice copy insert `if row == b"row-0\n": continue` immediately before `try:` at the same indentation. Run `python3 check_counts.py`. The importer still returns 0 but the check prints `valid=47 quarantined=2` and exits 1. Keep the task at `implemented`. Remove the injected fault, rerun and verify that the receipt matches the repository, task, command and exact commit. Try [a second importer fault](templates-and-checklists.md#first-repair).


Compare the receipt to the current revision. Use these labels in the handoff.

- `run passed` / `run FAILED`: tool-observed run matching the recorded command and commit.
- `receipt stale` means the command or tested revision no longer matches.
- `receipt invalid`: the receipt metadata does not match the repository or slice.
- `record only`: no external receipt exists; the repository's own text is the only claim.

### Host hooks and what the `Stop` gate catches

Installing ProjectState's host hooks (for Claude Code via `.claude/settings.json` and OpenCode via `.opencode/plugins/projectstate.js`) makes the host runtime enforce memory mechanically:

1. **Verbatim prompt log:** Every owner prompt is appended to a git-ignored local log (`.projectstate/owner-log.md`) with best-effort secret redaction.
2. **Bounded startup and post-compaction brief (`<= 6,000` chars):** Built fresh from files and git, covering durable constraints, the active slice, receipt status, pending owner decisions, and the last three requests.
3. The stop hook reminds you to file standing instructions and checks the repository record. The gate reports `OUTCOME NOT VALIDATED` (exit 1) for an incomplete outcome or `RECORDED OUTCOME VALIDATED` (exit 0) for consistent passing evidence. Invalid records exit 2. The external receipt is a separate check.

### Two-strike simplification and runtime independence

- **Two-strike simplification:** After **two evidenced failures** at the same boundary, stop layering patches onto the same mechanism. Reconsider one assumption, remove or bypass one moving part, and rerun the smallest real journey.
- **Runtime independence:** Application code must never import or parse `PROJECT.md`, `STATE.yaml`, `AGENTS.md`, or `evidence/`. Deleting the coordination files must leave the product working.

## Config and commands

Initialize a new repository or adopt an existing one from [ProjectState_Template](https://github.com/lennertvhoy/ProjectState_Template):

```bash
git clone https://github.com/lennertvhoy/ProjectState_Template.git
cd ProjectState_Template
project="$(dirname "$PWD")/your-project"

# New project
python3 scripts/init_template.py new --name "Your Project" --target "$project"
```

For an existing repository, skip the `new` command and set `project` to its absolute path. Preview the changes, then apply them.

```bash
python3 scripts/init_template.py adopt --name "Your Project" --target "$project" --dry-run
python3 scripts/init_template.py adopt --name "Your Project" --target "$project"
```

Replace the placeholders in `PROJECT.md` and `STATE.yaml`, specify the command a user would run and commit the files you want to test. The external check uses the last commit. Install the optional hooks for Claude Code or OpenCode if you use either host.

```bash
python3 scripts/projectstate_hooks.py install --root "$project" --host all
```

First record the run in the project. After reviewing and committing the tested files and evidence, run the second block from the template directory to check that revision independently. `--receipt` alone never updates `STATE.yaml`.

```bash
(cd "$project" && python3 scripts/projectstate_verify.py --run &&
  python3 scripts/projectstate_gate.py)
```

```bash
python3 scripts/projectstate_verify.py --root "$project" --receipt --run
```

Only record acceptance if the result matches the intended outcome.

```bash
python3 scripts/projectstate_decide.py "$project" accept "Verified CLI output on clean clone"
```

Apply future template updates without touching your own `PROJECT.md`, `STATE.yaml`, or `evidence/`:

```bash
python3 scripts/projectstate_update.py --target "$project"
python3 scripts/projectstate_update.py --target "$project" --apply
```

The template now ships [19 lines of managed instructions](https://github.com/lennertvhoy/ProjectState_Template/blob/main/core/AGENTS.managed.md). The executable checks stayed in place. Before trimming your own instructions, see [why visible tests can miss defects](../prompts/correlated-verifier-problem.md).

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

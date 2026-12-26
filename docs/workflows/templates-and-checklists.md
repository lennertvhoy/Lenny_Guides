---
title: Passing work to the next person
description: Record the goal, the next action and a check the next person can repeat.
---

# Passing work to the next person { #starter-templates-checklists }

Could someone pick up your work tomorrow? A **template** records the goal, the next step and the expected result. A **checklist** tells the next person what to verify.

For coding agents, put project rules in `AGENTS.md` and recurring procedures in `SKILL.md`. The checklists also cover incident reports and privacy before publication.

For a first coding project use a text editor, Bash and Python 3.11+ on Linux, macOS or Windows with the Windows Subsystem for Linux (WSL). The summary also uses Git. Start with the four files below or [repair a small importer in 30 minutes](#first-repair).

For a project with an executable check, use [ProjectState](projectstate.md). To track answers and schedule revision, use [StudyState](studystate.md). For an example of a decision that files alone cannot settle, see [what happens when a paid request is interrupted](https://lennertvhoy.github.io/stateport-recovery/), a design proposal.

## Config and commands

<a id="compact-files"></a>

### Four files to start with { #6-four-compact-5-line-starter-templates }

Place these four files at the project root. They describe the goal, current task, previous checks and next action. Use `AGENTS.md` separately if you need standing instructions. Adapt the sample export task to your project.

**`PROJECT.md`**

```markdown
# Project: [Name]
Goal: [One sentence on what this does]
Non-goals: [What not to touch]
Done means: [Exact observable output]
Verify command: pytest -q
```

**`STATE.yaml`**

```yaml
task: "Fix CSV export missing header"
scope: ["src/export.py", "tests/test_export.py"]
status: in_progress
verify: "pytest tests/test_export.py"
next: "Run blind diff review in a fresh session"
```

**`LOG.md`** (append-only; search with `rg` or read the tail instead of loading the full file; replace `[square brackets]` with your own values)

```markdown
## [YYYY-MM-DD]: Initialized plain-file state
- Scope: src/export.py header fix.
- Verify: pytest tests/test_export.py (exit 0).
- Traps: keep legacy delimiter untouched.
- Commit: [verified-short-sha].
```

**`HANDOFF.md`** (put the urgent instruction first)

```markdown
# Handoff ([YYYY-MM-DD])
Exact next step: [single concrete action + target file paths]
Verified HEAD: [branch] @ [short-sha] (tests: [command + exit code])
Authorized external actions: none
Dead guesses dropped: [disproved theory 1]; [disproved theory 2]
```

### 1. Minimal `AGENTS.md`

Use this minimal project contract when adopting a lightweight repository without full [ProjectState v6](projectstate.md) (a plain-file project governance workflow) **vendoring** (copying managed template files directly into your repository), or place project-local rules below `<!-- projectstate:managed:end -->` when using the template. Throughout this template, a **primary journey** (or **primary user journey**) means the real end-to-end command or user flow that proves the active slice works:

```markdown
# AGENTS.md

## Session read order
1. Read `PROJECT.md` (user, outcome, non-goals, `## Durable constraints`).
2. Read `STATE.yaml` (active slice, primary journey, blockers, exact next action).
3. Inspect the latest `evidence/<slice-id>/summary.md` before changing code.

## Authority & outcome rules
- The human owner defines outcome, scope, and acceptance. Agents propose changes and record observed evidence.
- Truth ladder: `implemented` -> `validated` (named primary journey ran and passed) -> `accepted` (human decision recorded).
- Unit tests and linters never mark a failed or unrun primary user journey green.
- After two evidenced failures at the same boundary, stop layering patches: reconsider one assumption, remove or bypass one moving part, and rerun the smallest real journey.

## Local rules
- Primary test command: `pytest`
- Primary journey command: `<exact-command-here>`
- Runtime code must stay independent of coordination files (`PROJECT.md`, `STATE.yaml`, `AGENTS.md`, `evidence/`).
- Never commit secrets, `.env` files, personal paths, or internal scratch logs.

## Owner directives
<!-- File project-wide durable constraints in PROJECT.md under ## Durable constraints; keep repo-local agent directives here. -->
- YYYY-MM-DD: <standing instruction copied verbatim from owner>
```

### 2. Minimal `SKILL.md` skeleton

Use this skeleton for a [tested procedure](reusable-skills.md). Quote the description and keep it under 1,024 characters for compatibility with the example check.

```markdown
---
name: <skill-name>
description: "What this workflow produces and exact trigger phrases. Use when asked to <task>. Do NOT use for <adjacent task; link other skill>."
---

# <Skill Title>

## Why this exists
- Prevents: <exact failure mode or drift this skill eliminates>.
- Proven against: <date or release where a real run succeeded>.

## Steps
1. Verify prerequisites (`<check-command>`).
2. Run deterministic helper: `python3 scripts/<helper>.py --input "$1" --output "$2"`.
3. Inspect the output artifact directly before reporting completion.

## Traps
- <Trap 1, e.g., close stdin (`< /dev/null`) when invoking non-interactive sub-CLIs.>
- <Trap 2, e.g., never pass absolute personal home paths into generated outputs.>

## Verification
Run `bash tests/test.sh` (must exit `0` without touching production state or secrets).
```

### 3. Incident Postmortem template

Write postmortems around measured blast radius and the mechanical guard that stops recurrence, rather than vague promises to "be more careful":

```markdown
# Incident Postmortem: <Short Title>

- **Date:** YYYY-MM-DD
- **Severity / Scope:** <What stopped working, for how long, and which workflows were affected>
- **Measured Blast Radius:** <Exact numbers observed: tokens burned, quota % jump, tasks stalled, failed runs>

## Symptom
<What failed visibly and how it was detected.>

## Root cause
<Exact code path, missing guard, stale flag, or structural feedback loop.>

## Immediate containment
<Commands or config changes that stopped the bleeding.>

## Structural fix (mechanical guard)
- Guard added: <e.g., hard 90% quota hold, closed stdin `< /dev/null`, isolated `git worktree`, 120-turn checkpoint>
- Why prose rules alone were insufficient: <brief note>

## Verification evidence
- Command run after fix: `<exact command>`
- Observed result: `<exit code, timing, or test count>`
```

### 4. New Public Repo Launch Checklist

Run through this before making any repository public or publishing a release:

- [ ] **License matches intent:** Explicit `LICENSE` file present at repo root.
- [ ] **Clean `README.md`:** States what the project does in 2 lines, gives a working quickstart (`install` + `verify`), lists real limits honestly, and links to live docs/demo if hosted.
- [ ] **No internal scaffolding leaked:** Remove unreferenced agent scratch dumps (`WORKLOG.md`, `BACKLOG.md`, `session-*-report.md`, or boilerplate `Not yet defined` files) unless the repo intentionally ships a template.
- [ ] **Safe environment config:** `.gitignore` excludes `.env`, `.env.*`, keys (`*.pem`, `*.key`), local state folders (`.projectstate/`, `runtime/current/`), and build caches; `.env.example` holds dummy placeholders only.
- [ ] **Fresh-clone verification:** Run the test suite, linter, and primary user journey from a clean clone or temporary worktree.
- [ ] **GitHub metadata aligned:** Set repository description, homepage URL, and topic tags, and cut a tagged release matching `VERSION`.

### 5. Pre-Push Verification Checklist

Run before every `git push` to a public or shared remote:

- [ ] **Commit author identity:** Confirm `git log -1 --format="%an <%ae>"` uses your intended public or noreply address.
- [ ] **Fail-closed privacy and secret scan on the staged diff:** Check `git diff --cached` and tracked files for local home directories (`/home/<user>`), private hostnames, Tailscale/**VPN** (Virtual Private Network) or **LAN** (local area network) IPs, **API** (application programming interface) tokens, employer names, or unredacted logs.
- [ ] **Dirty-tree isolation:** Confirm `git status` contains only files you intended to change; never discard edits left by another session without inspecting them.
- [ ] **Strict build and tests after final edit:** Run the repository's real verification commands (`pytest`, `ruff check`, `mkdocs build --strict`, or `agent_privacy_check.py` if using [StudyState](studystate.md), a plain-file study workflow) **after** your last edit and inspect the actual exit code.
- [ ] **No `force-push` to shared branches:** Use normal forward commits unless explicitly rewriting an isolated staging branch you own.

### A session summary in 6,144 bytes { #7-standalone-diy-6-kb-post-compaction-brief-hook }

When a tool summarises a long chat, reload the handoff first. This script reserves one byte for the final newline and keeps complete UTF-8 characters. Later files can be cut off. Read the full instructions before acting.

Run `mkdir -p scripts` and save the following as `scripts/session_brief.sh`.

```bash
#!/usr/bin/env bash
set -euo pipefail
python3 - <<'PY'
from pathlib import Path
import subprocess, sys

def git(*args):
    p = subprocess.run(["git", "--no-optional-locks", *args], capture_output=True)
    return p.stdout.decode("utf-8", "replace").strip() if p.returncode == 0 else None

branch = git("rev-parse", "--abbrev-ref", "HEAD") or "no-git"
head = git("rev-parse", "--short", "HEAD") or "none"
status = git("status", "--porcelain")
dirty = "unknown" if status is None else len(status.splitlines())
out = f"Branch: {branch} @ {head}\nDirty entries: {dirty}\n".encode()[:512]
for name in ("HANDOFF.md", "STATE.yaml", "AGENTS.md", "PROJECT.md", "LOG.md"):
    path = Path(name)
    if path.is_file() and not path.is_symlink():
        with path.open("rb") as stream:
            out += f"\n--- {name} ---\n".encode() + stream.read(6144)
text = out[:6143].decode("utf-8", "ignore")
sys.stdout.buffer.write(text.encode("utf-8") + b"\n")
PY
```

Run from the project root. A temporary folder holds a 20,001-byte description and a short urgent handoff. Try putting `PROJECT.md` first in a copy of the script. The size check alone would miss the lost instruction.

```bash
(
  set -euo pipefail
  script="$PWD/scripts/session_brief.sh"
  tmp=$(mktemp -d)
  cd "$tmp"
  python3 -c 'import sys; sys.stdout.buffer.write("é".encode("utf-8") * 10000 + bytes([10]))' > PROJECT.md
  echo 'URGENT: rerun python3 check.py' > HANDOFF.md
  bash "$script" > brief.txt
  python3 - <<'PY'
from pathlib import Path
data = Path("brief.txt").read_bytes()
if len(data) > 6144 or not data.endswith(b"\n") or "URGENT: rerun python3 check.py" not in data.decode("utf-8"):
    raise SystemExit("Check size, encoding, newline and handoff")
print("OK", len(data), "bytes")
PY
)
```

Wire the script into your coding CLI's hook config (example for Claude Code in `.claude/settings.json`; adapt the event names if your CLI uses `onSessionStart` / `onCompact`):

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup|compact",
        "hooks": [
          {
            "type": "command",
            "command": "bash scripts/session_brief.sh"
          }
        ]
      }
    ]
  }
}
```

## Four-Point Cold-Reader Public Text Gate { #cold-reader-gate }

Coding agents share your session context, so they routinely write READMEs, docs, diagrams, and guides that make sense only to someone who already knows your machine and earlier drafts. Run every human-facing page through this four-point gate before publishing:

- [ ] **1. First-use definitions & zero private leaks:** Explain every project name, brand name, and specialist acronym in plain words where it first appears on that page. Strip all local home paths, internal ticket IDs, and private workstation helper names.
- [ ] **2. Upfront scope & prerequisites:** State within the first screen what the tool or page does, who it is for, exact OS/hardware/account requirements, the UI language, and whether anything is archived, read-only, or unmeasured.
- [ ] **3. Cold-runnable commands & UI/diagram parity:** Confirm every copy-paste quickstart runs in order (`git clone`, `cd`, dependency installs) with zero undefined variables, and confirm every chart, diagram, or interactive widget defines its metrics and matches real UI labels and colors.
- [ ] **4. Cross-surface parity with a fresh session:** Verify that body prose, diagrams, printable PDFs, metadata dates, and release notes agree with each other, and check that zero links point to deleted pages or archived-repo issue trackers.

Paste this audit prompt into a **fresh read-only session** (zero prior history) before pushing public text, replacing `[file or URL]` and `[companion files]`:

```text
Read [file or URL] as a complete stranger with zero knowledge of my machine, other repos, or earlier drafts. Audit it strictly against this four-point gate and quote every failing line: (1) First-use definitions: flag every project name, brand name, or specialist acronym not explained in plain English where it first appears on this page, plus any leaked local paths, ticket IDs, or private workstation tool names. (2) Upfront scope and prerequisites: verify that the first screen states what this does, who it is for, exact OS/hardware/account requirements, the UI language, and whether anything is archived, read-only, or unmeasured. (3) Cold-runnable commands and UI/chart parity: check that every copy-paste quickstart runs in order (git clone, cd, dependency installs) with zero undefined variables, and that every chart, diagram, or interactive widget defines its metrics and matches actual UI colors and layout. (4) Cross-surface parity: compare this page against [companion files, e.g., PDFs, SVGs, metadata dates, release notes] and list every contradiction or dead link. Output a numbered list of concrete fixes with exact quotes.
```

## Reusable Monday-Morning Checklist & 30-Minute First AI-Assisted Project

Use this weekly checklist alongside the 30-minute hands-on starter exercise from [Governing AI Agents, Chapter 9](https://lennertvhoy.github.io/governing-ai-agents/#ch9).

### Reusable Monday-Morning Checklist

- [ ] **Before starting:** Are the goal, non-goals, and exact test command written in `PROJECT.md` and `AGENTS.md`?
- [ ] **During work:** Are chats staying under ~100 turns, and are live usage quotas below 90% before spawning parallel workers?
- [ ] **Before trusting green tests:** Did the real app run end to end, and did a deliberate planted bug make the test suite fail?
- [ ] **Before pushing or sending:** Did a fresh session inspect the raw diff, did any public text pass the [cold-reader gate](#cold-reader-gate), and did a secret scan pass with zero work or personal data leaks?
- [ ] **Before closing:** Are verified facts, explicit external-action permissions, and the exact next step saved to plain files so tomorrow's session starts clean?

<a id="first-repair"></a>

### 30-Minute First AI-Assisted Project (5-Step Exercise)

No repository yet? Open an empty folder in Bash. Your importer reads comma-separated values. If a middle field is blank, the last value silently shifts to the wrong column. Give the agent only `importer.py` to edit. Keep `check.py` and `importer.before` unchanged.

```bash
cat > importer.py <<'PY'
import csv

def fields(row):
    return [v for v in next(csv.reader([row])) if v]
PY
cp importer.py importer.before
cat > check.py <<'PY'
from importer import fields

for row, expected in [('A,,C', ['A', '', 'C']), ('"A,B",C,', ['A,B', 'C', ''])]:
    actual = fields(row)
    if actual != expected:
        raise SystemExit(f"{row}: expected {expected}, got {actual}")
print("PASS 2")
PY
python3 check.py
```

Expect `A,,C: expected ['A', '', 'C'], got ['A', 'C']` and exit 1. Ask for the smallest repair. Inspect `diff -u importer.before importer.py` (exit 1 means different). Run `python3 check.py` again. Then follow the five steps with this example or a small bug in your own repository.

??? example "Compare your repair and handoff"
    Use `return next(csv.reader([row]))`. Expect `PASS 2`. Restore the filter `if v` in a disposable copy and confirm the same failure, then repair it again. Leave this note in `HANDOFF.md` with the actual results. “From this folder run `python3 check.py`. Two cases pass. The filter dropped blanks. Next test a leading empty field in `,A,C`. No external actions.”

1. **Scope & Acceptance Test (~5 min):** Write three plain sentences describing the exact input, expected output, and one terminal command that verifies the fix and fails before the fix is applied. List what is explicitly out of scope.
2. In five minutes adapt the [four files](#compact-files) (`PROJECT.md`, `STATE.yaml`, `LOG.md`, `HANDOFF.md`) to the repair. Ask the agent to read them first.
3. **Diff Review (~5 min):** When the agent finishes, run `git diff` and read every changed line yourself. Reject edits outside `STATE.yaml` scope, unrequested `DRY_RUN` switches, bare `|| true` fallbacks, or weakened test assertions. If the agent loops twice on the same bug, close the chat and start fresh with only the raw error and file paths.
4. **Independent Proof (~10 min):** Run the real build or CLI end to end. Plant one tiny deliberate boundary bug in the changed logic, run your test command to confirm it actually fails, revert the bug, and hand **only** the raw `git diff` (zero chat history) to a fresh model session asked to find ways the change could break.
5. **Durable Memory (~5 min):** Append a 5-line dated entry to `LOG.md` (commit hash, exact verify command, trap to avoid), update `STATE.yaml` with the next concrete step, drop dead guesses, and close the chat so tomorrow's session starts fresh.

For the folder without Git, use the comparison with `importer.before` instead of `git diff` and record the filenames instead of a commit. Next [turn the conversion into a tested skill](reusable-skills.md) or [check how many records an importer saved](projectstate.md#count-check).

For copy-paste prompts matching each of these five steps, see [Governing AI Agents, Chapter 9](https://lennertvhoy.github.io/governing-ai-agents/#ch9).

## Troubleshooting

| Symptom | Likely cause | Fix |
| :--- | :--- | :--- |
| `scripts/session_brief.sh` prints `no-git` or fails to fire on startup | Hook ran from a parent directory instead of the repository root, or the script lacks `+x` | Run `chmod +x scripts/session_brief.sh` and invoke it via an explicit repo-relative or absolute path inside your hook config. |
| A coding CLI ignores your new `SKILL.md` without error | Unquoted colon in `description:` or `description` exceeds 1024 characters | Wrap `description` in double quotes, shorten it under 1024 characters, and validate with PyYAML before symlinking. |
| Pre-push checklist passed locally, but a secret still appeared on GitHub | Secret was committed in an older Git commit outside `git diff --cached` | Scan full Git history with `gitleaks git`, rotate the leaked token immediately, and export via an orphan root commit if needed. |

## Failure modes and honest limits

- **Checklists fail when treated as checkbox theater:** Running a regex scan without reading `git diff --stat` misses newly added binary screenshots or oversized log folders.
- **Template drift:** Copying `AGENTS.md` or `SKILL.md` into ten repos without an update path recreates drift; use `projectstate_update.py` (ProjectState's managed template sync script) or symlinked `~/.agents/skills/` for active repos.

## Further reading

- [Governing AI Agents, Chapter 9](https://lennertvhoy.github.io/governing-ai-agents/#ch9): full 30-minute exercise, step-by-step prompts, and Monday-morning checklist.
- [ProjectState v6](projectstate.md): full governance workflow.
- [StudyState](studystate.md): plain-file learning workflow.
- [Shared SQLite Memory via MCP](../local-ai/shared-sqlite-memory-mcp.md): sharing plain-file memory across multiple coding CLIs over **MCP** (Model Context Protocol, a standard for connecting AI models to external tools).
- [Reusable Skills](reusable-skills.md): skill distribution and smoke tests.
- [Wave Orchestration & Compute Routing](wave-orchestration.md): multi-agent wave rules.
- [Secret Hygiene & Exports](../safety/secret-hygiene-and-exports.md): detailed secret scrubbing.

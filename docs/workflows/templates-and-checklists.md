---
title: Starter Templates & Checklists
description: Copy-paste starter files and pre-flight checklists for AGENTS.md, SKILL.md, incident postmortems, new public repositories, and pre-push privacy checks.
---

# Starter Templates & Checklists

Copy-paste starter files and pre-flight checklists for `AGENTS.md`, `SKILL.md`, incident postmortems, new public repositories, and pre-push privacy checks.

!!! info "Prerequisites & Scope"
    Works on Linux, macOS, and Windows via WSL (Windows Subsystem for Linux) with Git and Bash (`scripts/session_brief.sh` requires Bash and Git). Use these plain-text skeletons, checklists, and 30-minute starter steps in any repository without installing extra tooling.

## Problem

Starting every project or postmortem from a blank file causes predictable omissions: missing read-order contracts, unquoted YAML descriptions that break strict skill loaders, postmortems that describe symptoms without naming a mechanical guard, and public pushes that accidentally ship local paths, personal emails, or internal scratch logs.

## What actually works

Keep minimal, plain-text skeletons that declare explicit ownership, deterministic verification steps, and fail-closed privacy checks before any remote push. Each template skips unrequested ceremony (no arbitrary daily task caps, no dry-run-only defaults) while keeping real boundaries intact.

## Config and commands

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

Drop this into `~/.agents/skills/<skill-name>/SKILL.md` and keep `description` quoted and strictly under **1024 characters** so strict YAML loaders (including GitHub Copilot CLI) never drop it silently:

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

### 6. Four Compact 5-Line Starter Templates

If you want plain-file session memory in a small repository without installing full [ProjectState v6](projectstate.md), drop these four compact templates at the repository root (alongside `AGENTS.md` above). Keeping `HANDOFF.md` explicit about external permissions and dropped theories prevents fresh sessions from acting on stale assumptions.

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

**`HANDOFF.md`** (write around turn 100 or before opening a fresh session; keep under 6 KB)

```markdown
# Handoff ([YYYY-MM-DD])
Verified HEAD: [branch] @ [short-sha] (tests: [command + exit code])
Authorized external actions: none
Dead guesses dropped: [disproved theory 1]; [disproved theory 2]
Exact next step: [single concrete action + target file paths]
```

### 7. Standalone DIY `<=6 KB` Post-Compaction Brief Hook

Long chats lose rules written 50 turns earlier once the **CLI** (command-line interface) compacts earlier history. Readers who do not install full `ProjectState_Template` (a plain-file governance scaffold) can get the same protection with one small read-only shell script (`scripts/session_brief.sh`) wired into their coding agent's startup and compaction hooks.

Save `scripts/session_brief.sh` (`chmod +x scripts/session_brief.sh`):

```bash
#!/usr/bin/env bash
set -euo pipefail

# Emit a concise, verified <=6 KB project brief for session start or post-compaction
MAX_BYTES=6144
out=$(
  {
    echo "=== SESSION BRIEF (disk truth) ==="
    echo "Branch: $(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo 'no-git') @ $(git rev-parse --short HEAD 2>/dev/null || echo 'none')"
    echo "Dirty files: $(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')"
    for f in PROJECT.md STATE.yaml AGENTS.md HANDOFF.md; do
      if [[ -f "$f" ]]; then
        echo ""
        echo "--- $f ---"
        head -n 30 "$f"
      fi
    done
  } | head -c "$MAX_BYTES"
)
printf '%s\n' "$out"
```

Verify the byte budget from your terminal:

```bash
bytes=$(bash scripts/session_brief.sh | wc -c)
test "$bytes" -le 6144 && echo "OK: brief is ${bytes} bytes (<= 6144)"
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

### 30-Minute First AI-Assisted Project (5-Step Exercise)

Do not overhaul fifty repositories on day one. Pick one real 30-minute bug fix or small utility in a Git repository you already own and run these five steps in order:

1. **Scope & Acceptance Test (~5 min):** Write three plain sentences describing the exact input, expected output, and one terminal command that verifies the fix and fails before the fix is applied. List what is explicitly out of scope.
2. **Plain-File State (~5 min):** Add the four compact root files (`PROJECT.md`, `AGENTS.md`, `STATE.yaml`, and `LOG.md` from section 6 above) and tell the coding agent to read them first instead of pasting long paragraphs into chat.
3. **Diff Review (~5 min):** When the agent finishes, run `git diff` and read every changed line yourself. Reject edits outside `STATE.yaml` scope, unrequested `DRY_RUN` switches, bare `|| true` fallbacks, or weakened test assertions. If the agent loops twice on the same bug, close the chat and start fresh with only the raw error and file paths.
4. **Independent Proof (~10 min):** Run the real build or CLI end to end. Plant one tiny deliberate boundary bug in the changed logic, run your test command to confirm it actually fails, revert the bug, and hand **only** the raw `git diff` (zero chat history) to a fresh model session asked to find ways the change could break.
5. **Durable Memory (~5 min):** Append a 5-line dated entry to `LOG.md` (commit hash, exact verify command, trap to avoid), update `STATE.yaml` with the next concrete step, drop dead guesses, and close the chat so tomorrow's session starts fresh.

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

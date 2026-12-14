---
title: Starter Templates & Checklists
description: Copy-paste starter files and pre-flight checklists for AGENTS.md, SKILL.md, incident postmortems, new public repositories, and pre-push privacy checks.
---

# Starter Templates & Checklists

Copy-paste starter files and pre-flight checklists for `AGENTS.md`, `SKILL.md`, incident postmortems, new public repositories, and pre-push privacy checks.

## Problem

Starting every project or postmortem from a blank file causes predictable omissions: missing read-order contracts, unquoted YAML descriptions that break strict skill loaders, postmortems that describe symptoms without naming a mechanical guard, and public pushes that accidentally ship local paths, personal emails, or internal scratch logs.

## What actually works

Keep minimal, plain-text skeletons that declare explicit ownership, deterministic verification steps, and fail-closed privacy checks before any remote push. Each template skips unrequested ceremony (no arbitrary daily task caps, no dry-run-only defaults) while keeping real boundaries intact.

## Config and commands

### 1. Minimal `AGENTS.md`

Use this minimal project contract when adopting a lightweight repository without full [ProjectState v6](projectstate.md) vendoring (or place project-local rules below `<!-- projectstate:managed:end -->` when using the template). Throughout this template, a **primary journey** (or **primary user journey**) means the real end-to-end command or user flow that proves the active slice works:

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
- [ ] **Fail-closed privacy and secret scan on the staged diff:** Check `git diff --cached` and tracked files for local home directories (`/home/<user>`), private hostnames, Tailscale/VPN or LAN IPs, API tokens, employer names, or unredacted logs.
- [ ] **Dirty-tree isolation:** Confirm `git status` contains only files you intended to change; never discard edits left by another session without inspecting them.
- [ ] **Strict build and tests after final edit:** Run the repository's real verification commands (`pytest`, `ruff check`, `mkdocs build --strict`, or `agent_privacy_check.py` if using StudyState) **after** your last edit and inspect the actual exit code.
- [ ] **No `force-push` to shared branches:** Use normal forward commits unless explicitly rewriting an isolated staging branch you own.

## Failure modes and honest limits

- **Checklists fail when treated as checkbox theater:** Running a regex scan without reading `git diff --stat` misses newly added binary screenshots or oversized log folders.
- **Template drift:** Copying `AGENTS.md` or `SKILL.md` into ten repos without an update path recreates drift; use `projectstate_update.py` or symlinked `~/.agents/skills/` for active repos.

## Further reading

- [ProjectState v6](projectstate.md): full governance workflow.
- [StudyState](studystate.md): plain-file learning workflow.
- [Reusable Skills](reusable-skills.md): skill distribution and smoke tests.
- [Wave Orchestration & Compute Routing](wave-orchestration.md): multi-agent wave rules.
- [Secret Hygiene & Exports](../safety/secret-hygiene-and-exports.md): detailed secret scrubbing.

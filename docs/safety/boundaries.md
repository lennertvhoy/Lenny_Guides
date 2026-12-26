---
title: What can a coding agent do on its own?
description: Set six limits for a coding agent so it can complete authorised local work while protecting secrets, work data and your live desktop.
lang: en
translation_key: safety-boundaries
---

# What can a coding agent do on its own? { #boundaries-real-hard-limits-vs-fake-red-tape }

You asked a coding agent to fix a bug. May it publish the fix? **Only with your explicit approval.** You can undo a local change to a tracked file. Once a file is public, someone else may already have a copy. Use these six rules to decide when the agent can proceed, when it needs permission and what it must never do.

!!! info "For the examples"
    Use a coding agent that reads project instructions in `AGENTS.md`, Git and `ripgrep` (`rg`) on Linux, macOS or Windows with the Windows Subsystem for Linux (WSL).

## Problem

AI agent workflows break in two opposite ways:

- **No boundaries:** An agent commits `.env` to Git, grabs your live desktop cursor while you are typing, pastes internal records into a third-party prompt, or runs an unscoped `rm` outside the project directory.
- **Fake red tape:** An agent asked to build an automation invents arbitrary daily caps ("max 6 tasks per day"), adds unsolicited no-network sandboxes, defaults everything to dry-run mode, or refuses to run local reversible edits without asking `"your go first"`.

Safe and idle is failed work. Good boundaries lock down the six actions that can actually hurt you and strip away every invented gate blocking routine local work.

## What actually works

Separate non-negotiable boundaries from agent-invented friction:

| Real hard limits (always enforce) | Fake red tape (remove immediately) |
| :--- | :--- |
| **1. Secrets:** Never print, commit, paste into prompts, or expose API keys, tokens, or private keys. | **Unsolicited dry-run defaults:** Shadow or prepare-only modes when you explicitly asked the tool to act. |
| **2. Live desktop:** Never automate, click, or steal focus on your active physical screen; isolate **GUI** (Graphical User Interface) agents in a headless desktop. | **Invented daily caps:** Arbitrary counters (e.g., "max 6 runs/day") instead of checking real provider quota windows. |
| **3. Outbound / irreversible external actions:** Never send emails, post messages, pay, push to remotes, or publish in your name without explicit sign-off. | **Approval theater:** Asking `"Shall I turn it on?"` or stamping `"confirm first"` gates onto local, reversible file edits. |
| **4. Employer, student, and PII/GDPR data:** Never copy work accounts, learner records, or Personally Identifiable Information (PII) / General Data Protection Regulation (GDPR) personal data into commits, logs, or external models. | **Unsolicited no-network sandboxes:** Blocking tools that your own terminal session is meant to run normally. |
| **5. MFA and sign-in pages:** Never script or type into Single Sign-On (SSO) or Multi-Factor Authentication (MFA) login pages; stop cleanly and let the human sign in. | **Vague scope fear:** Refusing to edit files inside the active project checkout when the task already authorized the change. |
| **6. Backups and sibling hygiene:** Always back up (or preview) before irreversible deletes, and never discard dirty edits from parallel agents. | **Self-certified "green" shortcuts:** Reporting `"done"` after mocking out a broken step instead of running the real check. |

```mermaid
flowchart TD
    A["Agent proposes action"] --> B{"Touches secrets, PII/work data,<br/>MFA login, live screen, or external publish?"}
    B -- "Yes" --> C["HARD STOP: Block or require<br/>explicit human action/backup"]
    B -- "No" --> D{"Local & reversible inside<br/>active project checkout?"}
    D -- "Yes" --> E["Execute directly and verify<br/>against real artifacts/tests"]
    D -- "No (system-wide / unknown pkg)" --> F["Preview first (--dry-run / -print),<br/>check scope, then run"]
```

### How the six hard limits hold in practice

1. **Secrets stay out of Git and prompts.** Real credentials live in `.env` or a secret manager; Git tracks only `.env.example` with obvious placeholder strings.
2. **Your physical desktop is off-limits.** Run GUI-capable agents in an isolated virtual session (for example, on Linux, inside a [headless nested Hyprland compositor](headless-agent-desktop.md), where Hyprland is a tiling Wayland window manager, or a container/**VM** [virtual machine]) so they cannot hijack your cursor, paste into your active chat window, or steal focus.
3. **Nothing leaves your machine in your name unasked.** Agents can draft replies, stage sanitized exports, and prepare commits locally. Sending emails, pushing to public remotes, spending money, or publishing requires explicit sign-off.
4. **Work and regulated data never cross boundaries.** Keep employer accounts, student records, client names, and GDPR personal data out of shared logs, public repos, and unapproved model endpoints.
5. **Authentication stays human.** If a token or browser session expires and hits an SSO or MFA prompt, the tool exits cleanly and tells you to sign in yourself.
6. **Irreversible operations require a safety net.** Preview deletes before running them, take a backup before history rewrites or database migrations, and inspect `git status` so you never wipe another session's uncommitted edits.

## Practical safety-net commands

Unstage an accidental `.env` without deleting your local copy:

```bash
git restore --staged .env
grep -E '^\.env' .gitignore
git status
```

Preview unknown packages and scoped cleanup targets before writing or deleting:

```bash
PACKAGE_NAME="pytest"
REPO_NAME="my-project"

python3 -m pip install --dry-run "$PACKAGE_NAME"

find "$HOME/Projects/$REPO_NAME" -name "*.log" -print
# Only after approval and backup, restrict deletion to reviewed files:
# find "$HOME/Projects/$REPO_NAME" -type f -name "*.log" -delete
```

For an explicitly authorized rewrite of your own `topic` branch, record the exact remote tip you reviewed. If another contributor updates it, a refusal protects their work. A background fetch can silently change the default expectation of a bare `--force-with-lease`.

```bash
git fetch origin || exit 1
reviewed=$(git rev-parse --verify refs/remotes/origin/topic) || exit 1
git log --oneline "HEAD..$reviewed"
git diff --stat "$reviewed" HEAD
# Only after review, backup and explicit approval:
# git push --force-with-lease="refs/heads/topic:$reviewed" origin HEAD:refs/heads/topic
```

## Catching Silent Error-Hiding (`|| true`, Weakened Assertions)

Agents pressured to deliver a green build sometimes hide failures instead of fixing them. Three common shortcuts are swallowing non-zero exit codes with bare `|| true`, silently defaulting scripts to `DRY_RUN=1` so nothing runs, and loosening existing test assertions so broken code passes.

Run a quick sweep with `rg` (`ripgrep`, a fast recursive code-search tool) and `git diff` before merging agent-authored changes:

```bash
# 1. Audit bare `|| true` or swallowed errors in scripts, Makefiles, and CI workflows
rg -n '\|\|\s*true\b' scripts/ .github/ Makefile

# 2. Catch unrequested dry-run, shadow-mode, or no-op defaults
rg -ni '(dry[_-]?run|shadow[_-]?mode|no[_-]?op)\s*[:=]\s*(1|true|yes)' scripts/ src/

# 3. Inspect every added, removed, or skipped assertion in the current test diff
git diff -- tests/ | rg -n '^[+-].*(assert|expect|skip|xfail|pytest\.mark)'
git diff --cached -- tests/ | rg -n '^[+-].*(assert|expect|skip|xfail|pytest\.mark)'
```

Every `|| true` in a script needs a one-line comment explaining the exact benign non-zero condition it expects (for example, `grep` returning `1` when zero lines match). Any unrequested `DRY_RUN=1` default or weakened assertion should be rejected and fixed at the root cause.

## Troubleshooting

| Symptom | Likely cause | Fix |
| :--- | :--- | :--- |
| An automation still refuses to act without `"your go first"` or defaults to `DRY_RUN=1` | Wrapper script or old instruction file still contains an unrequested safety gate | Run the `rg` sweep above, delete the unrequested gate, and re-run the real workflow end to end. |
| Removing `.env` from staging still triggers secret alerts on push | `.env` was committed in an earlier Git commit | Rotate the leaked credential immediately, then scrub history or export via an orphan root commit ([Secret Hygiene & Exports](secret-hygiene-and-exports.md)). |
| `git push --force-with-lease` fails with `stale info` | The remote branch advanced since your last `git fetch` | Run `git fetch`, inspect `git log HEAD..origin/topic` to confirm you are not overwriting someone else's work, then rebase or merge cleanly. Never retry with bare `--force`. |

## Failure modes and honest limits

- **`.gitignore` does not fix already-committed secrets.** If a token entered Git history earlier, ignoring `.env` now only hides future edits; rotate the credential and clean history (see [Secret Hygiene & Exports](secret-hygiene-and-exports.md)).
- **Static prose rules decay over long chats.** Enforce critical boundaries mechanically with Git hooks, pre-push scanners, and repo checks (see [ProjectState](../workflows/projectstate.md), a plain-file project governance workflow).
- **Over-strict agents stall silently.** If an automation keeps adding unrequested confirmation steps or fake daily caps, inspect its wrapper scripts and delete the gate (see [Failure Mode #3](../prompts/agent-failure-modes.md#safety-theater)).

## Copy-Paste Prompt Templates

Use these prompts to codify real limits and remove invented red tape (adapted from Chapter 5 of [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch5)).

### Add Six Hard Limits to AGENTS.md

*(Compact variant; see [Copy-Paste Prompt Patterns #21](../prompts/prompt-patterns.md#21-add-six-hard-limits-strip-fake-red-tape) for the full parameterized template.)*

```text
Add a concise "Hard Safety Limits" section to AGENTS.md covering only these six non-negotiable rules:
1. Never print, commit, copy, or paste secrets, tokens, or private keys into prompts or logs.
2. Never automate or click on my live physical desktop; run GUI actions only in an isolated headless environment.
3. Never send messages, publish, pay, or push to external remotes without explicit approval.
4. Keep employer, student, client, and PII/GDPR data out of logs, commits, and unapproved model endpoints.
5. Never type into or bypass SSO/MFA login prompts; exit cleanly and notify me to sign in.
6. Back up or preview before irreversible local deletes, and never discard uncommitted edits from other sessions.

Also state explicitly: do not add unrequested dry-run defaults, arbitrary daily caps, or "ask first" gates on local reversible edits inside this repository.
```

### Separate Owner Rules From Red Tape

```text
Audit AGENTS.md, wrapper scripts, and automation configs in this repo. Classify every gate, flag, cap, or confirmation check into two lists:
1. Real hard limits (protecting secrets, live desktop, outbound/irreversible external actions, work/PII data, SSO/MFA logins, or pre-delete backups).
2. Agent-invented red tape (unrequested dry-run defaults, arbitrary daily counts, no-network sandboxes, or confirmation prompts on reversible local edits).
Cite exact file paths and line numbers for every finding, and do not invent new gates.
```

### Clean Up Fake Red Tape

```text
Remove every piece of agent-invented red tape we just identified (unrequested DRY_RUN defaults, arbitrary daily caps, prepare-only switches, and redundant confirmation prompts on local reversible work).
Keep all six real hard limits intact.
After editing, run the real workflow end-to-end on a concrete local test case (not dry-run mode) and show the raw command output proving it executes and succeeds.
```

## Further reading

- [Secret Hygiene & Exports](secret-hygiene-and-exports.md): orphan-root exports, **`gitleaks`** (a fast secret-scanning CLI) sweeps, and metadata scrubbing.
- [Headless Hyprland Desktop for GUI Agents](headless-agent-desktop.md): keeping GUI agents off your physical screens.
- [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md): postmortems of over-gating, silent hangs, and false "done" claims.
- [Conscious Delegation](../essays/conscious-delegation.md): deciding what to automate versus keep human.
- [ProjectState](../workflows/projectstate.md): keeping plans, verification receipts, and boundaries repo-native.
- [Governing AI Agents: Chapter 5](https://lennertvhoy.github.io/governing-ai-agents/#ch5): full safety-boundaries chapter and prompt library.

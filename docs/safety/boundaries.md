---
title: "Safety Boundaries: Real Hard Limits vs. Fake Red Tape"
description: Separate the six real safety boundaries every AI coding agent must obey from unrequested dry-run gates, arbitrary daily caps, and approval theater.
lang: en
translation_key: safety-boundaries
---

# Boundaries: Real Hard Limits vs. Fake Red Tape

Clear safety limits keep an AI coding agent useful and fast without burying your terminal under approval bureaucracy or letting reckless commands touch secrets or production data.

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
| **2. Live desktop:** Never automate, click, or steal focus on your active physical screen; isolate GUI agents in a headless desktop. | **Invented daily caps:** Arbitrary counters (e.g., "max 6 runs/day") instead of checking real provider quota windows. |
| **3. Outbound / irreversible external actions:** Never send emails, post messages, pay, push to remotes, or publish in your name without explicit sign-off. | **Approval theater:** Asking `"Shall I turn it on?"` or stamping `"confirm first"` gates onto local, reversible file edits. |
| **4. Employer, student, and PII/GDPR data:** Never copy work accounts, learner records, or Personally Identifiable Information (PII) / GDPR personal data into commits, logs, or external models. | **Unsolicited no-network sandboxes:** Blocking tools that your own terminal session is meant to run normally. |
| **5. MFA and sign-in pages:** Never script or type into SSO or MFA login pages; stop cleanly and let the human sign in. | **Vague scope fear:** Refusing to edit files inside the active project checkout when the task already authorized the change. |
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
2. **Your physical desktop is off-limits.** Run GUI-capable agents in an isolated virtual session (for example, on Linux, inside a [headless nested Hyprland compositor](headless-agent-desktop.md) or a container/VM) so they cannot hijack your cursor, paste into your active chat window, or steal focus.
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
python3 -m pip install --dry-run <package-name>

find ~/Projects/<repo> -name "*.log" -print
# Inspect output, then run:
find ~/Projects/<repo> -name "*.log" -delete
```

Replace bare `--force` pushes on branches you own with `--force-with-lease`, which refuses to push if the remote branch changed since your last fetch so you never overwrite someone else's commits blindly:

```bash
git push --force-with-lease
```

## Failure modes and honest limits

- **`.gitignore` does not fix already-committed secrets.** If a token entered Git history earlier, ignoring `.env` now only hides future edits; rotate the credential and clean history (see [Secret Hygiene & Exports](secret-hygiene-and-exports.md)).
- **Static prose rules decay over long chats.** Enforce critical boundaries mechanically with Git hooks, pre-push scanners, and repo checks (see [ProjectState](../workflows/projectstate.md)).
- **Over-strict agents stall silently.** If an automation keeps adding unrequested confirmation steps or fake daily caps, inspect its wrapper scripts and delete the gate (see [Failure Mode #3](../prompts/agent-failure-modes.md#safety-theater)).

## Further reading

- [Secret Hygiene & Exports](secret-hygiene-and-exports.md): orphan-root exports, `gitleaks` sweeps, and metadata scrubbing.
- [Headless Hyprland Desktop for GUI Agents](headless-agent-desktop.md): keeping GUI agents off your physical screens.
- [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md): postmortems of over-gating, silent hangs, and false "done" claims.
- [Conscious Delegation](../essays/conscious-delegation.md): deciding what to automate versus keep human.
- [ProjectState](../workflows/projectstate.md): keeping plans, verification receipts, and boundaries repo-native.

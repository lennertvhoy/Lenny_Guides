# Boundaries: Real Hard Limits vs. Fake Red Tape

Clear safety limits keep an AI coding agent useful and fast without turning your terminal into an approval bureaucracy or letting reckless commands hit production data.

## Problem

AI agent workflows fail in two opposite ways:

- **No boundaries:** An agent commits `.env` to Git, scrapes your live desktop cursor while you are typing, dumps internal logs into a third-party prompt, or runs an unscoped `rm` across your home directory.
- **Fake red tape:** An agent asked to automate a workflow invents arbitrary daily caps ("max 6 tasks per day"), adds unsolicited no-network sandboxes, defaults everything to dry-run mode, or refuses to touch local files without a `"your go first"` prompt.

Safe and doing nothing is failed work. Good boundaries lock down the six actions that can genuinely hurt you—and strip away every invented gate blocking routine local work.

## What actually works

Separate non-negotiable boundaries from fake agent-invented friction:

| Real hard limits (always enforce) | Fake red tape (remove immediately) |
| :--- | :--- |
| **1. Secrets:** Never print, commit, paste into prompts, or expose API keys, tokens, or private keys. | **Unsolicited dry-run defaults:** Shadow or prepare-only modes when you explicitly asked the tool to act. |
| **2. Live desktop:** Never automate, click, or steal focus on your active physical screen; isolate GUI agents in a headless desktop. | **Invented daily caps:** Arbitrary counters (e.g., "max 6 runs/day") instead of checking real provider quota windows. |
| **3. Outbound / irreversible external actions:** Never send emails, post messages, pay, push to remotes, or publish in your name without explicit sign-off. | **Approval theater:** Asking `"Shall I turn it on?"` or stamping `"confirm first"` gates onto local, reversible file edits. |
| **4. Employer, student, and PII/GDPR data:** Never copy work accounts, learner records, or personal data into commits, logs, or external models. | **Unsolicited no-network sandboxes:** Blocking tools that your own terminal session is meant to run normally. |
| **5. MFA and sign-in pages:** Never script or type into employer/personal SSO or MFA login pages; stop and let the human sign in. | **Vague scope fear:** Refusing to edit files inside the active project checkout when the task already authorized the change. |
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

1. **Secrets stay out of Git and prompts.** Real credentials live in `.env` or a secret manager; Git tracks only `.gitignore` and `.env.example` with obvious placeholder strings. Never ask the operator for release signing keys that local automation already manages in a protected keystore.
2. **Your physical desktop is off-limits.** GUI-capable agents run inside a [headless nested compositor](./headless-agent-desktop.md) so they cannot hijack your mouse, paste into your active chat window, or read unrelated windows.
3. **Nothing leaves your machine in your name unasked.** Agents can draft replies, stage sanitized exports, and prepare commits locally. Sending emails, running `git push --force`, spending money, or flipping a repo public requires your explicit go-ahead.
4. **Work and regulated data never cross boundaries.** Keep employer accounts, student scores, client names, and GDPR personal data out of shared logs, public repos, and unapproved model endpoints.
5. **Authentication stays human.** If a token or browser session expires and hits an SSO or MFA prompt, the tool exits cleanly and tells you to sign in yourself.
6. **Irreversible operations require a safety net.** Preview filesystem deletes with `-print` before `-delete`, take a backup before history rewrites or database migrations, and inspect `git status` so you never wipe another session's uncommitted changes.

## Config and commands

### 1. Establish a secret-safe baseline in your project

Change into your project repository (`~/Projects/<repo>`) and ensure Git ignores local secret files while tracking a shape-only `.env.example`:

```bash
cd ~/Projects/<repo>
cat >> .gitignore << 'EOF'
.env
.env.*
!.env.example
*.key
*.pem
secrets/
EOF
```

Create `.env.example` with non-secret placeholder values only:

```bash
cat > .env.example << 'EOF'
# Copy to .env and fill in real local values
API_KEY=your-api-key-here
DATABASE_URL=sqlite:///dev.db
EOF
```

Verify `.env` does not appear in Git status and stage only the safe files:

```bash
git status
git add .gitignore .env.example
```

### 2. Unstage an accidental `.env` before it hits history

If an agent stages `.env` by mistake, unstage it without deleting your local file, verify `.gitignore`, and check `git status`:

```bash
git restore --staged .env
grep -E '^\.env' .gitignore
git status
```

### 3. Preview unknown packages and scoped deletes

Before installing a package an agent proposes, inspect dependencies without writing to disk:

```bash
python3 -m pip install --dry-run <package-name>
```

Before running any cleanup command, list targets inside the project directory first, verify the list, and only then delete within that scope:

```bash
find ~/Projects/<repo> -name "*.log" -print
# Inspect output, then run:
find ~/Projects/<repo> -name "*.log" -delete
```

### 4. Replace destructive force-pushes with lease checks

When rewriting a feature branch you own, never run bare `--force`; verify nobody else updated the remote branch first:

```bash
git push --force-with-lease
```

### 5. Phone vs. workstation approval split

Small screens hide context. Use a phone terminal only for lightweight checks, and keep security-sensitive reviews on your main workstation:

| Task | Workstation | Phone |
| :--- | :--- | :--- |
| Reading status or short test output | Good | Good |
| Approving a small, scoped diff | Good | Good |
| Reviewing multi-file diffs or merges | Fast | Error-prone |
| Auditing `.env`, `sudo`, or public exports | Required | Avoid |

## Failure modes and honest limits

- **`.gitignore` does not fix already-committed secrets.** If a token was committed earlier, ignoring `.env` now only hides future edits. You must rotate the credential and scrub history (see [Secret Hygiene & Public Exports](./secret-hygiene-and-exports.md)).
- **Static prose rules decay over long chats.** Long agent sessions gradually forget constraints buried in prompt headers. Enforce critical rules mechanically with Git hooks, pre-push scanners, and repo state checks (see [ProjectState](../workflows/projectstate.md)).
- **Over-strict agents stall silently.** If an agent keeps adding unrequested confirmation steps or fake daily quotas, audit its wrapper scripts and remove the gate rather than working around it manually.

## Further reading

- [Secret Hygiene & Public Exports](./secret-hygiene-and-exports.md) — orphan-root exports, `gitleaks` sweeps, and metadata scrubbing.
- [Headless Agent Desktop Isolation](./headless-agent-desktop.md) — isolating GUI agents off your physical screens.
- [Agent Failure Modes](../prompts/agent-failure-modes.md) — real postmortems of over-gating, silent hangs, and false "done" claims.
- [ProjectState](../workflows/projectstate.md) — keeping plans, verification receipts, and boundaries repo-native.
- [Herdr](../guides/herdr.md) — running persistent terminal agent sessions safely from workstation or phone.

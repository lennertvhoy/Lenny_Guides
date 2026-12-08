# Reusable Skills (`SKILL.md` Engineering)

Package repeatable workflows into one canonical `SKILL.md` directory shared across Claude Code, OpenCode, Codex, Gemini, and GitHub Copilot CLI with deterministic helper scripts and fast smoke tests.

## Problem

Re-explaining the same slide format, build pipeline, or diagnostic checklist in every new session wastes tokens and invites silent regressions. Even worse, maintaining separate instruction copies for Claude Code, OpenCode, Codex, and Gemini causes prompt drift within days—and subtle formatting mistakes (such as an unquoted colon in YAML frontmatter) cause strict CLIs to drop a skill silently with no error message.

## What actually works

Keep **one canonical folder** per proven workflow under `~/.agents/skills/<name>/` and expose it to every agent runtime without duplicating files.

```mermaid
flowchart TD
    src["Canonical skill folder<br/>~/.agents/skills/&lt;name&gt;/"] -->|"SKILL.md + scripts/ + reference/ + tests/test.sh"| check["check --run-tests<br/>(YAML, length &lt;1024, parity, smoke test)"]
    src -->|"symlink per skill"| claude["Claude Code<br/>~/.claude/skills/&lt;name&gt;"]
    src -->|"native / symlink"| gemini["Gemini / Antigravity<br/>~/.gemini/skills/&lt;name&gt;"]
    src -->|"native read"| opencode["OpenCode &amp; Codex<br/>(~/.agents/skills)"]
    src -->|"strict YAML parse"| copilot["GitHub Copilot CLI<br/>(~/.agents/skills)"]
    src -->|"BM25 SQLite FTS5 index<br/>(porter stemming + redaction)"| search["Local skill search"]
```

### Canonical folder layout

| Path | Purpose | Hard rules |
| :--- | :--- | :--- |
| `<name>/SKILL.md` | YAML frontmatter + short exact instructions | `name` must equal folder `<name>`; `description` quoted and `< 1024` chars |
| `<name>/scripts/` | Deterministic scripts executed by the steps | No hardcoded `/home/<user>` paths; install heavy deps outside the skill |
| `<name>/reference/` | Schemas, field limits, longer notes | Linked from `SKILL.md` so the main skill stays compact |
| `<name>/tests/test.sh` | Fast smoke test returning exit `0` | Proves plumbing still works; skips cleanly during latency-sensitive full-screen sessions |

### Writing trigger descriptions that actually fire

The `description` field is the discovery interface—write it for the model deciding *whether* to load the skill, not as marketing prose:

- **Lead with concrete actions and exact trigger phrases:** State what the skill produces, the exact commands or file formats involved, and phrases a user actually types.
- **State negative scope (`Do NOT use for...`):** If two skills overlap (for example, building a new slide deck vs. restyling an existing PDF), include one sentence routing the adjacent task to the right skill.
- **Always quote `description` in YAML:** GitHub Copilot CLI uses strict YAML parsing and **silently drops** any skill whose `description` contains an unquoted `: ` or exceeds **1024 characters**.

### Cross-agent discovery & verification

- **Symlinks over copies:** OpenCode, Codex, and Copilot CLI read `~/.agents/skills` natively. Claude Code and Gemini/Antigravity read their own skill directories via per-skill symlinks (`ln -s ~/.agents/skills/<name> ~/.claude/skills/<name>` and `~/.gemini/skills/<name>`).
- **Automated weekly skill check (`check --run-tests`):** Validate folder-to-`name` parity, strict YAML parsing, `< 1024`-character description length, live symlinks, and run every skill's `tests/test.sh` on a schedule. For GPU or audio tools (such as local TTS), have `test.sh` render a minimal sample clip and verify duration with `ffprobe`—while checking for active full-screen latency-sensitive processes first so tests never interfere with live desktop workloads.
- **Local full-text search:** Indexing `SKILL.md` files into a local SQLite FTS5 table with porter stemming and secret redaction lets any agent find the right skill in milliseconds instead of loading every skill body into context.

## Config and commands

Create a new skill skeleton, symlink it into agent skill directories, and verify discovery across runtimes:

```bash
# 1. Scaffold the canonical skill directory
mkdir -p ~/.agents/skills/my-skill/{scripts,reference,tests}

# 2. Link into Claude Code and Gemini skill directories
ln -s ~/.agents/skills/my-skill ~/.claude/skills/my-skill
ln -s ~/.agents/skills/my-skill ~/.gemini/skills/my-skill

# 3. Verify symlinks and strict YAML / smoke tests
ls -l ~/.claude/skills/my-skill ~/.gemini/skills/my-skill
bash ~/.agents/skills/.tools/check --run-tests
```

Verify individual agent runtimes detect the skill without burning paid tokens where local inspection commands exist:

```bash
# Codex (local prompt-input check, zero model call)
codex debug prompt-input hi | grep my-skill

# GitHub Copilot CLI (strict YAML check)
copilot skill list

# OpenCode (close stdin so non-interactive run does not hang)
opencode run "List the exact names of every skill your skill tool offers" -m <free-model> < /dev/null
```

Example `tests/test.sh` smoke test structure (fast, deterministic, zero secrets):

```bash
#!/usr/bin/env bash
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# Guard: do not run heavy/GPU checks while a latency-sensitive full-screen session is active
if pgrep -x GameThread >/dev/null 2>&1; then
  echo "SKIP: latency-sensitive session active"
  exit 0
fi

# Verify helper script parses CLI flags and outputs expected structure on synthetic input
python3 "$SKILL_DIR/scripts/run_tool.py" --help >/dev/null
echo "PASS: my-skill smoke test"
```

## Failure modes and honest limits

- **Green smoke tests do not prove output quality:** `tests/test.sh` and `check --run-tests` confirm that YAML parses, symlinks resolve, and scripts still execute without crashing. They do **not** prove that an LLM-generated report, slide deck, or code change meets human quality standards.
- **Silent Copilot YAML drops:** An unquoted colon followed by a space inside `description:` (for example, `Use for: X`) causes strict parsers to skip the entire skill without raising an exception in interactive runs. Always wrap `description` in double quotes and run the YAML check.
- **Personal data leaking into shared skills:** Never embed personal home paths, credentials, student records, or client details inside `SKILL.md` or `tests/test.sh`; use generic synthetic fixtures only.
- **Writing skills before a workflow works:** Do not author a skill speculatively before a workflow has succeeded end-to-end on a real task. Package what already worked, including the traps that actually bit you.

## Further reading

- Starter `SKILL.md` skeleton: [Stealable Templates & Launch Checklists](templates-and-checklists.md)
- Running skills inside multi-agent waves: [Wave Orchestration & Compute Routing](wave-orchestration.md)
- Repo-first project and study workflows: [ProjectState v6](projectstate.md) and [StudyState](studystate.md)
- Secret and export rules: [Secret Hygiene & Exports](../safety/secret-hygiene-and-exports.md)

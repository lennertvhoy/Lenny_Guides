---
title: Reusable Skills (SKILL.md Engineering)
description: Package repeatable workflows into one canonical SKILL.md directory shared across Claude Code, OpenCode, Codex, Gemini, and GitHub Copilot CLI with deterministic helper scripts and smoke tests.
---

# Reusable Skills (`SKILL.md` Engineering)

Package repeatable workflows into one canonical `SKILL.md` directory shared across Claude Code, OpenCode, Codex, Gemini, and GitHub Copilot CLI, backed by deterministic helper scripts and fast smoke tests.

!!! info "Prerequisites & Scope"
    Requires Bash and Python 3 with `PyYAML` (`pip install pyyaml`) on Linux, macOS, or Windows via WSL (Windows Subsystem for Linux). Built for developers maintaining one shared library of reusable coding-agent workflows across multiple CLIs.

## Problem

Re-explaining the same slide format, build pipeline, or diagnostic checklist in every new session wastes tokens and invites silent regressions. Maintaining separate instruction copies for each coding **CLI** (command-line interface) causes drift within days, and subtle YAML mistakes (such as an unquoted colon in frontmatter) cause strict CLIs to drop a skill silently with no error message.

## What actually works

Keep **one canonical folder** per proven workflow under `~/.agents/skills/<name>/` and expose it to every agent runtime via symlinks instead of copying files.

```mermaid
flowchart TD
    src["Canonical skill folder<br/>~/.agents/skills/&lt;name&gt;/"] -->|"SKILL.md + scripts/ + reference/ + tests/test.sh"| check["Skill validator<br/>(YAML, length &lt;1024, parity, smoke test)"]
    src -->|"symlink per skill"| claude["Claude Code<br/>~/.claude/skills/&lt;name&gt;"]
    src -->|"symlink per skill"| gemini["Gemini CLI<br/>~/.gemini/skills/&lt;name&gt;"]
    src -->|"native read"| opencode["OpenCode &amp; Codex<br/>(~/.agents/skills)"]
    src -->|"strict YAML parse"| copilot["GitHub Copilot CLI<br/>(~/.agents/skills)"]
    src -->|"SQLite full-text search index<br/>(FTS5)"| search["Local skill search"]
```

### Canonical folder layout

| Path | Purpose | Hard rules |
| :--- | :--- | :--- |
| `<name>/SKILL.md` | YAML frontmatter + short exact instructions | `name` must equal folder `<name>`; `description` quoted and `< 1024` chars |
| `<name>/scripts/` | Deterministic scripts executed by the steps | No hardcoded `/home/<user>` paths; install heavy deps outside the skill |
| `<name>/reference/` | Schemas, field limits, longer notes | Linked from `SKILL.md` so the main skill stays compact |
| `<name>/tests/test.sh` | Fast smoke test returning exit `0` | Proves plumbing still works on synthetic input without touching live state |

### Writing trigger descriptions that actually fire

The `description` field is the discovery interface. Write it for the model deciding *whether* to load the skill, not as promotional copy:

- **Lead with concrete actions and exact trigger phrases:** State what the skill produces, the exact commands or file formats involved, and phrases a user actually types.
- **State negative scope (`Do NOT use for...`):** If two skills overlap (for example, building a new slide deck vs. restyling an existing PDF), add one sentence routing the adjacent task to the right skill.
- **Always quote `description` in YAML:** Strict YAML parsers (including GitHub Copilot CLI) **silently drop** any skill whose `description` contains an unquoted `: ` or exceeds **1024 characters**.

### Cross-agent discovery and verification

- **Symlinks over copies:** OpenCode, Codex, and Copilot CLI read `~/.agents/skills` natively. Claude Code and Gemini read their own skill directories via per-skill symlinks (`ln -s ~/.agents/skills/<name> ~/.claude/skills/<name>` and `~/.gemini/skills/<name>`).
- **Automated weekly validation:** Run a small validation script on a schedule to check folder-to-`name` parity, strict YAML parsing, `< 1024`-character description length, live symlinks, and every skill's `tests/test.sh`. For GPU or audio tools, have `test.sh` render a minimal sample clip and verify duration with `ffprobe` (from FFmpeg).
- **Local full-text search:** Indexing `SKILL.md` files into a local SQLite FTS5 table lets any agent find the right skill in milliseconds without loading every skill body into context.

## Config and commands

Create a new skill skeleton, symlink it into agent directories, and verify strict YAML and smoke tests:

```bash
# 1. Scaffold the canonical skill directory
mkdir -p ~/.agents/skills/my-skill/{scripts,reference,tests}

# 2. Link into Claude Code and Gemini skill directories
mkdir -p ~/.claude/skills ~/.gemini/skills
ln -s ~/.agents/skills/my-skill ~/.claude/skills/my-skill
ln -s ~/.agents/skills/my-skill ~/.gemini/skills/my-skill

# Create ~/.agents/skills/my-skill/SKILL.md and tests/test.sh first
# (see Starter Templates & Checklists for the SKILL.md skeleton).

# 3. Verify YAML frontmatter length/syntax and run the skill smoke test
# Requires PyYAML (pip install pyyaml)
python3 -c '
import pathlib, yaml
p = pathlib.Path.home() / ".agents/skills/my-skill/SKILL.md"
fm = yaml.safe_load(p.read_text().split("---")[1])
assert fm["name"] == "my-skill"
assert len(fm["description"]) < 1024
print("OK:", fm["name"], len(fm["description"]), "chars")
'
bash ~/.agents/skills/my-skill/tests/test.sh
```

Verify individual agent runtimes detect the skill:

```bash
# Codex (local prompt-input check, zero model call)
codex debug prompt-input hi | grep my-skill

# GitHub Copilot CLI (strict YAML check)
copilot skill list

# OpenCode (close stdin so non-interactive run does not hang)
AGENT_PROFILE="flash-bulk"
opencode run "List the exact names of every skill your skill tool offers" --agent "$AGENT_PROFILE" < /dev/null
```

Example `tests/test.sh` smoke test structure (fast, deterministic, zero secrets):

```bash
#!/usr/bin/env bash
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# Verify helper script parses CLI flags and outputs expected structure on synthetic input
python3 "$SKILL_DIR/scripts/run_tool.py" --help >/dev/null
echo "PASS: my-skill smoke test"
```

## Troubleshooting

| Symptom | Likely cause | Fix |
| :--- | :--- | :--- |
| GitHub Copilot CLI or another strict loader silently skips a skill | Unquoted `: ` inside `description:` or `description` is `>= 1024` characters | Double-quote `description`, shorten it under 1024 characters, and validate with the PyYAML snippet above. |
| Claude Code or Gemini CLI cannot find a renamed skill | Symlink under `~/.claude/skills/` or `~/.gemini/skills/` still points to the old canonical directory | Remove the dangling symlink and re-link `ln -s ~/.agents/skills/<name> ...`, and confirm `name:` in `SKILL.md` matches the folder name. |
| Automated `opencode run` skill check hangs indefinitely | Non-interactive CLI waited for standard input EOF | Always append `< /dev/null` to non-interactive CLI checks. |

## Failure modes and honest limits

- **Green smoke tests do not prove output quality:** `tests/test.sh` confirms that YAML parses, symlinks resolve, and scripts run without crashing. It does **not** prove that an **LLM** (large language model) generated report, slide deck, or code change meets human quality standards.
- **Silent strict-YAML drops:** An unquoted colon followed by a space inside `description:` (for example, `Use for: X`) causes strict parsers to skip the entire skill without raising an interactive error. Always wrap `description` in double quotes.
- **Personal data leaking into shared skills:** Never embed personal home paths, credentials, student records, or client details inside `SKILL.md` or `tests/test.sh`; use synthetic fixtures only.
- **Writing skills too early:** Do not author a skill before a workflow has succeeded end-to-end on a real task. Package what already worked, including the traps that actually bit you.

## Copy-Paste Prompt Templates

Replace the placeholders inside `[square brackets]` before pasting. Template 1 packages a single proven workflow (adapted from Chapter 2 of [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch2)); Template 2 mines recurring patterns across your past sessions into tested skills and deterministic hooks.

### 1. Turn a Workflow Into a Skill

```text
Package the workflow we just completed into one canonical reusable skill under `~/.agents/skills/[skill-name]/`:
1. Write `SKILL.md` with strict YAML frontmatter (`name` matching `[skill-name]` and a double-quoted `description` under 1024 characters stating exact trigger phrases and negative scope: "Do NOT use for...").
2. Keep the body concise: exact ordered steps, real failure traps we hit, and paths to helper scripts in `scripts/`.
3. Move any deterministic checks or transforms into `scripts/` with zero hardcoded user home paths, secrets, or personal/client data.
4. Add a fast `tests/test.sh` smoke test on synthetic input that exits `0`, symlink the folder into `~/.claude/skills/[skill-name]` and `~/.gemini/skills/[skill-name]`, validate the YAML with PyYAML, and run `bash tests/test.sh`.
```

### 2. Mine Recurring Session Prompts Into Tested Skills & Automation Hooks

```text
Mine [sanitized transcript folder or JSON] to identify recurring workflows and steering habits (appearing at least [minimum recurrence count, e.g., 3] times) that should be promoted out of chat into permanent repo or skill assets:
1. Strip automated tool payloads and system reminders; cluster real human requests by task class (debugging, visual audits, release checks, handoffs, cleanup, quota pacing).
2. For each top cluster, classify the right permanent home: a zero-token deterministic script or pre-commit hook, a canonical `~/.agents/skills/[skill-name]/SKILL.md` with `tests/test.sh`, or a copy-paste prompt template.
3. Draft the top candidate into [output directory] with strict double-quoted YAML frontmatter (< 1024 chars), synthetic-only fixtures, and a leak check proving zero personal paths, secrets, or private tool names appear.
```

## Further reading

- [Starter Templates & Checklists](templates-and-checklists.md): copy-paste `SKILL.md` skeleton.
- [Wave Orchestration & Compute Routing](wave-orchestration.md): running skills inside multi-agent waves.
- [ProjectState v6](projectstate.md) (plain-file project governance workflow) and [StudyState](studystate.md) (plain-file spaced-repetition study workflow).
- [Secret Hygiene & Exports](../safety/secret-hygiene-and-exports.md): keeping secrets out of shared skills.
- [Governing AI Agents: Chapter 2](https://lennertvhoy.github.io/governing-ai-agents/#ch2): reusable skill engineering and prompt library.

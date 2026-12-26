---
title: How to reuse a tested procedure
description: Write down when a procedure applies, what to do and how to check the result. Share one copy across coding tools.
---

# How to reuse a tested procedure { #reusable-skills-skillmd-engineering }

If you keep explaining the same task, write down when to use the procedure, the steps that worked and how to check the result. Try it on a small sample. Could someone else follow the instructions and tell if it worked?

For a coding agent, that reusable procedure is called a **skill**. Put the instructions in `SKILL.md` alongside scripts for routine steps and a quick test.

!!! info "What you need"
    Developers using coding tools from the command line need Bash and Python 3 with `PyYAML` (`pip install pyyaml`) on Linux, macOS or Windows via WSL (Windows Subsystem for Linux).

## Why separate copies drift { #problem }

Repeating a slide format, build procedure or diagnostic checklist in each session uses up space in the conversation and makes it easy to miss a step. Copies for different tools can diverge within days. Even an unquoted colon in the file header can make a strict tool silently skip the skill. The header uses YAML, a text format for structured data.

## Share one folder across tools { #what-actually-works }

Keep one folder per tested procedure under `~/.agents/skills/<name>/`. Where needed, use symbolic links that point to that same folder. The example covers Claude Code, OpenCode, Codex, Gemini and GitHub Copilot CLI (command-line interface). Check which folders your version reads.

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
- Quote the YAML description so a colon followed by a space is read as text. The 1,024-character limit here is a compatibility check for this example. Each tool has its own discovery rules.

### Cross-agent discovery and verification

- The diagram shows one possible layout. Check where each installed version looks for skills and whether it follows symbolic links.
- **Automated weekly validation:** Run a small validation script on a schedule to check folder-to-`name` parity, strict YAML parsing, `< 1024`-character description length, live symlinks, and every skill's `tests/test.sh`. For GPU or audio tools, have `test.sh` render a minimal sample clip and verify duration with `ffprobe` (from FFmpeg).
- **Local full-text search:** Indexing `SKILL.md` files into a local SQLite FTS5 table lets any agent find the right skill in milliseconds without loading every skill body into context.

## Config and commands

In an empty directory with PyYAML installed, build a small converter. Ask for “a comma-separated row as an array” and expect this skill. Ask for “a spreadsheet formula” and expect another tool. Use the [starter repair](templates-and-checklists.md#first-repair) to practise preserving empty fields.

```bash
mkdir -p my-skill/{scripts,reference,tests}
cat > my-skill/SKILL.md <<'SKILL'
---
name: my-skill
description: "Convert a comma-separated row to a JSON array, keeping blank fields. Do not use for spreadsheet formulas."
---
From this folder run `python3 scripts/run_tool.py 'A,,C'`.
Check field positions with `bash tests/test.sh`.
SKILL

cat > my-skill/scripts/run_tool.py <<'PY'
import argparse, csv, json

parser = argparse.ArgumentParser()
parser.add_argument("row")
args = parser.parse_args()
print(json.dumps(next(csv.reader([args.row]))))
PY

cat > my-skill/tests/test.sh <<'SH'
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
python3 scripts/run_tool.py --help >/dev/null
python3 scripts/run_tool.py 'A,,"C,D",' | python3 -c '
import json, sys
actual = json.load(sys.stdin)
expected = ["A", "", "C,D", ""]
if actual != expected:
    raise SystemExit(f"expected {expected}, got {actual}")
print("PASS", actual)
'
SH
```

Check the description and then the transformation. A quoted comma belongs inside the third field. The fourth field must still exist.

```bash
(
  set -euo pipefail
  python3 - <<'PY'
from pathlib import Path
import yaml

p = Path("my-skill/SKILL.md")
start, fields, body = p.read_text(encoding="utf-8").split("---\n", 2)
meta = yaml.safe_load(fields)
desc = meta["description"]
if start or meta["name"] != p.parent.name or not body.strip():
    raise SystemExit("Check skill name and instructions")
if not isinstance(desc, str) or not 0 < len(desc.strip()) or len(desc) >= 1024:
    raise SystemExit("Check description")
print("OK", meta["name"])
PY
  bash my-skill/tests/test.sh
)
```

Expect `OK my-skill` and `PASS ['A', '', 'C,D', '']`. In the practice copy replace the helper’s last line with `print("[]")` and repeat. Metadata and `--help` still pass. The comparison fails with `got []`. Restore the converter and retest before installing.

Optional installation for the layout above. This copies the tested folder once and links both tools to it. Start with unused destinations.

```bash
(
  set -euo pipefail
  root="$HOME/.agents/skills"
  mkdir -p "$root"
  [[ ! -e "$root/my-skill" && ! -L "$root/my-skill" ]]
  cp -R my-skill "$root/my-skill"
  for dir in "$HOME/.claude/skills" "$HOME/.gemini/skills"; do
    mkdir -p "$dir"
    [[ ! -e "$dir/my-skill" && ! -L "$dir/my-skill" ]]
    ln -s "$root/my-skill" "$dir/my-skill"
    [[ "$dir/my-skill/SKILL.md" -ef "$root/my-skill/SKILL.md" ]]
    bash "$dir/my-skill/tests/test.sh"
  done
)
```

Open a new session in each tool. Check its skill list for `my-skill` and the exact description. Where supported, inspect `codex debug prompt-input hi` or `copilot skill list`. In OpenCode, use the skill picker or ask it to list skills (a model request may use quota). Test both requests above. A working link alone cannot prove discovery or selection.

## Troubleshooting

| Symptom | Likely cause | Fix |
| :--- | :--- | :--- |
| GitHub Copilot CLI or another strict loader silently skips a skill | Unquoted `: ` inside `description:` or `description` is `>= 1024` characters | Double-quote `description`, shorten it under 1024 characters, and validate with the PyYAML snippet above. |
| Claude Code or Gemini CLI cannot find a renamed skill | Symlink under `~/.claude/skills/` or `~/.gemini/skills/` still points to the old canonical directory | Remove the dangling symlink and re-link `ln -s ~/.agents/skills/<name> ...`, and confirm `name:` in `SKILL.md` matches the folder name. |
| Automated `opencode run` skill check hangs indefinitely | Non-interactive CLI waited for standard input EOF | Always append `< /dev/null` to non-interactive CLI checks. |

## Failure modes and honest limits

- The test checks one conversion. Verify metadata and discovery separately, then check a new row from your own use case.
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

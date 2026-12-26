---
title: A script, local AI or cloud AI?
description: Choose how to handle a coding task based on privacy, cost and how easily you can check the result.
---

# A script, local AI or cloud AI? { #local-ai-vs-frontier-cloud-practical-routing }

Use a script for fixed rules and a local model for private work. For tasks you can share, the table helps you choose a cheaper model for routine work or a more capable one for complex questions.

A model can label files. Can your script count two files called `README.md`? Check that it uses both project and path.

Run the checks with **Python 3 and Bash** on Linux, macOS or Windows with the Windows Subsystem for Linux (WSL). No extra packages, graphics card or AI account are needed. Running a model on your graphics processor (GPU) requires compatible hardware. Cloud models require access to a provider.

!!! info "How to read the usage figures"
    A token is a piece of text a model reads or writes. The percentages show how much of a coding subscription’s allowance (quota) was used over a rolling five hours or a week. If you pay per token through an application programming interface (API), sending the same text again adds to your bill at the applicable rate.

## Where the quota went { #problem }

Giving every assistant the same high-end model by default caused three problems documented in [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md).

1. **Parallel requests.** Eleven assistants using the same top model pushed usage of the five-hour allowance from **11% to 89% in 70 minutes**. In a second run, nine assistants took it from **12% to 98% in 20 minutes**. The provider’s figures lagged by about 15 minutes and the launcher checked only once.
2. **Resending the conversation.** Auditing a long-lived 623-turn coordinator session revealed **153.1M fresh (uncached) input tokens** (`408:1` input-to-output ratio; **~246k fresh input tokens per turn** on that marathon session, alongside a **102,817/turn** weekly coordinator average). Re-sending a 100k+ token transcript every turn burned ~1% of a weekly quota per **~600,000 fresh input tokens**, while reasoning tokens accounted for only **6% to 25%** of total burn.
3. **Counting errors.** Let a model assign labels, then count them in code. The [31-file example](../prompts/agent-failure-modes.md#6-workers-that-label-3131-right-but-miscount-total) shows why. Smaller models also missed hidden checks in all three trials with static instructions.

## Who should handle this task? { #quick-routing-table-delegation-4-compute-lanes }

Pick the first row whose trigger condition matches your task:

| Priority | Trigger condition | Delegation verdict | Compute lane |
| ---: | :--- | :--- | :--- |
| 1 | Irreversible external action (send, publish, pay, delete unique data) | **Refuse Autonomous Execution** | Human-Only Gate (sanitized local draft max) |
| 2 | Restricted data (secrets, tokens, **PII** [Personally Identifiable Information], regulated work records) | **Refuse Cloud Delegation** | **Lane 1** (Deterministic Scripts) or **Lane 2** (Local GPU Inference) |
| 3 | Purely deterministic rule (renames, counts, syntax transforms) and not high-stakes | **Delegate (No LLM [Large Language Model])** | **Lane 1: Deterministic Scripts** (Python / Bash / Makefile) |
| 4 | You cannot verify the output manually yet (no working **Map**, i.e., mental model of how the system works and breaks; see [Conscious Delegation](../essays/conscious-delegation.md)) | **DIY (Build the Map first)** | Human-Only (AI as concept tutor only) |
| 5 | High stakes, costly rollback, novel causal debugging, or slow verification | **Co-Do (Human drives)** | **Lane 4: Frontier Model** + Independent Verifier |
| 6 | Reversible, repeatable, fast to verify via tests or `git diff` | **Delegate and Supervise** | **Lane 3: Cheap Bulk Worker** + Independent Verifier |

### Four ways to do the work and how to check it { #the-4-compute-lanes-plus-independent-verification }

| Lane | Use for | Safeguards |
| :--- | :--- | :--- |
| **1. Deterministic Scripts** | Inventories, file sweeps, counting, sorting, regex, YAML/JSON checks, local search | Zero LLM tokens. Compute all counts and totals in code after worker labeling. |
| **2. Local GPU Inference** | Low-latency **TTS** (text-to-speech), offline/private drafting via **Ollama** or **`llama.cpp`** (local open-weight LLM runners), local **OCR** (optical character recognition) | Zero API cost and no cloud telemetry; enforce **VRAM** (GPU video memory) admission guards on shared GPUs. |
| **3. Cheap Bulk Worker** | Classification, log triage, mechanical refactors, boilerplate drafts | Close stdin (`< /dev/null`), strip unrelated **MCP** (Model Context Protocol, a standard for connecting AI tools to local data and functions) schemas (`-20%` input), pass names/paths only, never secrets or PII. |
| **4. Frontier Model** | Architecture, causal debugging, UI polish, teaching design | Keep high reasoning enabled; cap session length mechanically instead of downgrading reasoning depth. |
| **Verification Stage: Independent Verifier** | Closing slices and validating worker or frontier outputs | Separate context from the producer; inspects diffs, artifacts, and real command outputs only. |

```mermaid
flowchart TD
    TASK["Incoming Task"] --> Q{"Rolling quota >= 90%?"}
    Q -->|"Yes"| HOLD["HOLD new cloud forks; finish active work; use Lanes 1 & 2"]
    Q -->|"No"| L1{"Purely structural / search / count?"}
    L1 -->|"Yes"| DET["Lane 1: Deterministic Scripts (0 tokens, ~60 ms FTS5)"]
    L1 -->|"No"| L2{"Local GPU / privacy / offline?"}
    L2 -->|"Yes"| LOC["Lane 2: Local GPU Inference (Local TTS, Ollama/llama.cpp, OCR)"]
    L2 -->|"No"| L3{"Bounded mechanical draft / triage?"}
    L3 -->|"Yes"| BULK["Lane 3: Cheap Bulk Worker (closed stdin, lean schemas)"]
    L3 -->|"No"| FRON["Lane 4: Frontier Model (architecture, diagnosis, craft)"]
    BULK --> VER["Independent Verifier (artifacts + diffs only)"]
    FRON --> VER
```

## When to run a model locally { #when-local-gpu-inference-beats-cloud-apis }

- **Local speech.** The loaded model produced first audio in 0.1–0.35 seconds. [Set the fallback order](rocm-local-tts-and-vram.md) before using private text. The default includes an online service.
- **Privacy-sensitive and offline drafting:** Running current quantized local models through Ollama or `llama.cpp` (such as Qwen2.5-Coder or Llama 3.x families, sized to your VRAM) plus local OCR keeps sensitive files off third-party APIs and keeps drafts moving when cloud quotas hit a 90% hold.
- **Zero-token search and frame gating:** Local SQLite **FTS5** (SQLite's built-in full-text search engine) searches thousands of documentation chunks in **~60 ms**, and perceptual or MD5 image hashing skips redundant vision calls when a screen has not changed.

## When to use a more capable cloud model { #when-frontier-cloud-models-are-irreplaceable }

- **Causal debugging and architecture:** Tracing multi-process race conditions, **`cgroup`** (Linux control group) deadlocks, or cross-module design trade-offs where cheap models guess plausible patches instead of finding root causes.
- **High-craft UI, slides, and pedagogy:** Work requiring strong visual hierarchy, clean narrative flow, or careful learner progression.
- **Independent artifact verification:** Running a separate high-reasoning verifier that reads **only** diffs, files, and command outputs rather than trusting the producer's summary.

## Ask for advice without sharing your files { #the-zero-tool-frontier-consultant-pattern }

A model can reason about a design choice if you describe the rules it must satisfy. A short example can also save you the cost of repeated tool calls and descriptions of tools the model won’t use.

1. **Prepare the question locally.** Use a script or a low-cost assistant to summarize the structure, measurements, constraints and open choices. Remove secrets, personal data, internal paths and private repository names.
2. **Limit access.** Use a session with tools and connectors disabled. A read-only directory still allows reads. Share only the reviewed text.
3. **Check the advice locally.** Have your local coding assistant verify each assumption, symbol and constraint against the actual code before changing anything.

In measured runs, **3 full architectural consultations cost ~1% of a 5-hour window and ~1% of a weekly window combined (~8.5k to 9k tokens per call)** with zero repo or MCP exposure, compared to burning **15% to 30%** of a rolling window when a max-reasoning model runs live tool loops inside a repository. See [Field Prompting Techniques (#13)](../prompts/field-prompting-techniques.md#13-zero-tool-consultant) for the copy-paste move.

### What to add if the reviewer asks for your code { #zero-tool }

**First brief.** “Can we merge rows by filename?” You can identify a risk, but the question leaves out what makes a row unique.

**Revised brief.** “Each row has `project`, `path` and `category`. Within one project a path occurs once. Both A and B have `README.md`. A later import updates the category. Which key preserves both rows?” Use `(project, path)`. Check locally that a second import for A changes only A and leaves two rows. Extract the schema locally and send invented examples only.

<!-- check-procedure -->
- **Check:** Inspect the sanitized brief you handed the zero-tool consultant. Does it include the exact interface contracts, file layout, measured numbers, and hard constraints needed to answer the question?
- **Expected:** The isolated consultant produces concrete, falsifiable design trade-offs in a single pass without asking to browse your filesystem or invoke tools.
- **If different:** Do not hand it live repo access or MCP tools. Tighten the pre-digest locally by extracting the missing schema, diff, or measurement with a script, then re-run the isolated call.

## How to keep usage in check { #controls-that-keep-the-router-honest }

| Control | Measured failure prevented |
|---|---|
| **Close stdin (`< /dev/null`) on CLI workers** | Non-interactive JSON CLI runs with an open pipe hung 5/5 times until timeout (`20–120 s`); `< /dev/null` finishes in `2–3 s`. |
| **Strip unrelated MCP tools per worker** | Exposing desktop-automation schemas added ~3k tokens/turn (**14.8k vs 11.9k**, **20% waste**) and widened blast radius. |
| **Session-size guard (`120` turns or `6M` fresh input)** | Cuts the `408:1` transcript-resending tax without downgrading reasoning depth. |
| **Single-source model manifest (`models.yaml`)** | Eliminates hardcoded model IDs scattered across scripts (prevented `110` model-unavailable failures/day after a provider rename). |
| **Two-timestamp quota freshness + 60% / 70% / 90% gates** | Computes staleness from the older of the provider fetch timestamp and the local cache update timestamp; readings `>30 min` old report `STALE`/`unknown`, never a fake `0%`. Speculative multi-pane fan-outs pause at 60%, general backlog shifts to Tight at 70%, and all new spawns hit a hard hold at 90%. |
| **Deterministic counting in code** | Workers assign semantic labels; Python or Bash computes every sum, sort, and total. |
| **Zero-tool isolated frontier consult** | Cuts architectural reviews from **15–30%** of a rolling window down to **~8.5–9k tokens/call**. |

## Settings and Python examples { #config-and-commands }

Single-source model manifest pattern (`models.yaml`):

```yaml
# Read by wrapper scripts so model renames touch one file, not 20 scripts
workers:
  model: "<cheap-bulk-model-id>"
  effort: low

verifier:
  model: "<frontier-verifier-model-id>"
  effort: high
```

Try the revised brief locally with Python 3. Change the key to `path` alone and the check must fail.

```python
from collections import Counter
rows = {}
for project, path, category in [
    ("A", "README.md", "draft"),
    ("B", "README.md", "draft"),
    ("A", "README.md", "ready"),
]:
    key = (project, path)
    rows[key] = category
assert rows == {("A", "README.md"): "ready", ("B", "README.md"): "draft"}
print(Counter(rows.values()))
```

For a larger batch, use one JSON object per file in an array. Save it as `labels.json` and check for missing or duplicate filenames against your input list before counting. For example, try `[{"file":"a.md","category":"draft"},{"file":"b.md","category":"ready"}]`.

```bash
python3 - <<'PYTHON'
import json
from collections import Counter
with open("labels.json", encoding="utf-8") as f:
    labels = json.load(f)
if sorted(row["file"] for row in labels) != ["a.md", "b.md"]:
    raise SystemExit("Check input coverage")
print(Counter(row["category"] for row in labels))
PYTHON
```

For a separate command-line example, this Bash wrapper closes standard input and selects a temporary working directory. It does not disable tools. Use only a synthetic question here.

```bash
(
EMPTY_DIR=$(mktemp -d) || exit 1
trap 'rmdir "$EMPTY_DIR"' EXIT
codex exec --ephemeral --skip-git-repo-check -s read-only -C "$EMPTY_DIR" \
  "A and B each have README.md. Is path alone unique across projects?" < /dev/null
)
```

## Limits and troubleshooting { #failure-modes-and-honest-limits }

- **Telemetry lag:** Provider quota counters can lag **~15 minutes** behind actual spend. Checking quota once before spawning a large batch still risks overshooting from 12% to 98%. Cap parallel waves at `<= 3` workers and re-check between waves.
- **Prompt-only restart rules fail:** Telling a long session in prose to "restart when context grows large" fails reliably; only a mechanical guard checking turn count (`120`) and fresh input tokens (`6M`) enforces the reset.
- **Static contract decay:** Across `n=3` controlled multi-turn chains (30 distracting prompts), static `AGENTS.md` instructions retained **0/3** chat-only constraints on smaller models, while lightweight host hooks raised retention to **3/3**.
- **Local VRAM ceiling:** On a 16 GB GPU, a 2B neural TTS model (`~8.2–10 GiB` VRAM) and a large quantized local LLM cannot stay resident together without unloading; enforce mutual exclusion via a VRAM admission check.

## Prompts to adapt { #copy-paste-prompt-templates }

Replace the text inside `[square brackets]` with your own repository path, manifest path, or design question before pasting (see also [Queue Scheduling & Anti-Stall Guards](../workflows/queue-scheduling-and-anti-stall.md) for scheduling multi-worker waves cleanly).

### Keep model settings and quotas in one place { #centralize-model-config-quotas }

```text
Audit [repository path] for hardcoded LLM model IDs and unguarded fan-out loops.
1. List every script or config that hardcodes a model name, and consolidate them into one [manifest path, e.g., models.yaml] manifest separating cheap bulk workers (`workers.model`, `workers.effort`) from frontier verifiers (`verifier.model`, `verifier.effort`).
2. Add a pre-launch quota check that reads real provider usage telemetry, treats readings older than 30 minutes as `STALE` (never `0%`), pauses speculative multi-pane fan-outs at 60%, shifts general backlog to Tight at 70%, and holds new worker spawns at 90% of any rolling window.
3. Ensure every non-interactive CLI worker invocation closes stdin (`< /dev/null`) and computes counts or totals in Python/Bash rather than in model prose.
Show the diff and run a syntax and smoke test on the updated scripts.
```

### Ask for a second opinion without tools { #prep-a-zero-tool-second-opinion }

```text
Compress our current architectural question ([architectural question or decision]) into a single sanitized brief under 400 words so we can run a zero-tool, read-only max-reasoning consultation in an empty temporary directory:
1. State the exact problem, interface contracts, measured numbers, and hard constraints.
2. List the two or three candidate designs and the specific trade-offs we need judged.
3. Strip all secrets, PII (Personally Identifiable Information), internal hostnames, local home paths, and private repo names.
4. Do not attach Model Context Protocol (MCP) tool servers or live repo access; I will verify the consultant's recommendations against the real code locally afterward.
```

## Further reading

- [Read text aloud on an AMD graphics card](rocm-local-tts-and-vram.md): socket activation and `/sys/class/drm` VRAM guards.
- [Connect Krita to AI with Python](building-zero-dep-mcp-servers.md): avoiding the 20% MCP schema tax.
- [Wave Orchestration](../workflows/wave-orchestration.md): capped parallel waves and independent verifiers.
- [Queue Scheduling & Anti-Stall Guards](../workflows/queue-scheduling-and-anti-stall.md): keeping automated queues bounded and responsive.
- [Context-Burn & Quota Simulator](../interactive/context-burn-simulator.md): model transcript-resending burn interactively.
- [Field Prompting Techniques (#13)](../prompts/field-prompting-techniques.md#13-zero-tool-consultant): zero-tool consultant drill.

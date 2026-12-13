# Local AI vs. Frontier Cloud — Honest Architecture & Routing

A 4-lane compute routing architecture based on real rolling quota telemetry, measured token-burn ratios, and clear boundaries between deterministic scripts, local GPU inference, cheap bulk workers, and frontier models.

## Problem

Treating every task as a frontier-model chat turn—or letting sub-agents inherit the parent's flagship model by default—causes three recurring failures:

1. **Sub-agent quota meltdowns:** Eleven parallel sub-agent forks inheriting a flagship model pushed a rolling 5-hour quota window from **11% to 89% in 70 minutes**. On another run, nine sub-agents burned **12% to 98% in 20 minutes** because upstream quota telemetry lagged ~15 minutes and the launcher only checked once.
2. **Context-resending bloat:** Auditing a long-lived 623-turn coordinator session showed **153.1M fresh (uncached) input tokens** (`408:1` input-to-output ratio; **102,817 fresh input tokens per turn** average). Re-sending a 100k+ token transcript on every turn burned ~1% of the weekly quota per **~600,000 fresh input tokens**, while reasoning/thinking tokens accounted for only **6–25%** of the burn.
3. **Wrong-lane reliability bugs:** Asking cheap bulk models to count files or self-certify completion fails silently—a bulk worker given 31 backup patterns returned **31/31 exact semantic classifications in 9.0 s** yet produced a wrong `counts` summary dictionary, and static prompt contracts failed hidden checks in **3/3** chains on smaller models.

## What actually works

Route work deliberately across four lanes—starting from zero-token deterministic tools and reserving frontier models strictly for judgment, architecture, causal debugging, and visual or pedagogical craft.

```mermaid
flowchart TD
    TASK["Incoming Task"] --> Q{"Rolling quota >= 90%?"}
    Q -->|"Yes"| HOLD["HOLD new cloud forks; finish active work; use Lanes 1 & 2"]
    Q -->|"No"| L1{"Purely structural / search / count?"}
    L1 -->|"Yes"| DET["Lane 1: Deterministic Scripts (0 tokens, ~60 ms FTS5)"]
    L1 -->|"No"| L2{"Local GPU / privacy / offline?"}
    L2 -->|"Yes"| LOC["Lane 2: Local GPU Inference (VoxCPM2 TTS, Ollama, OCR)"]
    L2 -->|"No"| L3{"Bounded mechanical draft / triage?"}
    L3 -->|"Yes"| BULK["Lane 3: Cheap Bulk Worker (closed stdin, lean schemas)"]
    L3 -->|"No"| FRON["Lane 4: Frontier Model (architecture, diagnosis, craft)"]
    BULK --> VER["Independent Verifier (artifacts + diffs only)"]
    FRON --> VER
```

### When local GPU inference beats cloud APIs

- **Low-latency speech & audio (`rocm-gpu-tts`):** Streaming VoxCPM2 (`kv_cache=1024`) on an RX 7800 XT hits **0.1–0.35 s** time-to-first-audio and **8.6% Dutch / 1.2% English WER** with zero API cost, zero cloud telemetry, and offline availability for classroom workshops.
- **Privacy-sensitive & offline drafting:** Local models (`mixtral`, `codellama:34b`, `llava:13b`, `phi3` via Podman/Ollama) and local OCR/heuristic fallbacks keep sensitive files off third-party APIs and keep pipelines moving when cloud quotas hit the 90% hold.
- **Zero-token search & frame gating:** SQLite FTS5 searches 6,200 knowledge chunks in **~60 ms** locally; MD5 image-similarity hashing prevents redundant vision API calls when a screen has not changed.

### When frontier cloud models are irreplaceable

- **Causal debugging & architecture:** Tracing multi-actor race conditions, cgroup deadlocks, or cross-module design trade-offs where a cheap model guesses plausible patches instead of isolating root causes.
- **High-craft UI, slides, & pedagogy:** Tasks requiring nuanced visual hierarchy, narrative clarity, or learner mental-model alignment.
- **Independent artifact verification:** Running a separate high-reasoning verifier that reads **only** diffs, files, and command outputs—never trusting the producer's narrative summary.

### The Zero-Tool Frontier Consultant Pattern { #the-zero-tool-frontier-consultant-pattern }

When you need frontier-grade architectural judgment without paying the tool-loop and MCP schema tax, split the consultation into three clean stages (**Pre-Digest → Isolate → Verify**):

1. **Pre-digest locally:** Use a deterministic script or cheap Lane 3 worker to compress structure, measured metrics, constraints, and open trade-offs into one tight, strictly sanitized brief (zero secrets, PII, internal paths, or private repo names).
2. **Isolate in a zero-tool empty directory:** Invoke your max-reasoning CLI as a single read-only, ephemeral call inside a fresh `mktemp -d` directory with user configs and git checks disabled (`--ignore-user-config --ephemeral --skip-git-repo-check -s read-only -C "$EMPTY_DIR"`).
3. **Verify against real code locally:** Hand the consultant's recommendations back to your local coding agent to sanity-check every assumption, symbol, and constraint against the actual repository before applying any change.

In measured runs, **3 full architectural consultations cost ~1% of a 5-hour window and ~1% of a weekly window combined (~8.5–9k tokens per call)** with **zero repo, MCP, or user-config exposure**—compared to burning **15–30%** of a rolling window when a max-reasoning model runs live tool loops inside a repository with MCP schemas attached. For the copy-paste mid-session steering move and classroom drill, see [Field Prompting Techniques #13](../prompts/field-prompting-techniques.md#13-zero-tool-consultant).

#### Pre-Digest Check: When a Consultant Demands Repository Access { #zero-tool }

<!-- check-procedure -->
- **Check:** Inspect the sanitized brief you handed the zero-tool consultant—does it include the exact interface contracts, file layout, measured numbers, and hard constraints needed to answer the question?
- **Expected:** The isolated consultant produces concrete, falsifiable design trade-offs in a single pass without asking to browse your filesystem or invoke tools.
- **If different:** Do not hand it live repo access or MCP tools. Tighten the pre-digest locally (extract the missing schema, diff, or measurement with a script) and re-run the isolated call.

### Rules that keep the router honest

| Control | Measured Failure Prevented |
|---|---|
| **Close stdin (`< /dev/null`) on CLI workers** | `opencode run --format json` with an open pipe hung 5/5 times until timeout (`20–120 s`); `< /dev/null` finishes in `2–3 s`. |
| **Strip unrelated MCPs per worker** | Exposing desktop-automation schemas added ~3k tokens/turn (**14.8k vs 11.9k**, **20% waste**) and widened blast radius. |
| **Session-size guard (`120` turns or `6M` fresh input)** | Cuts the `408:1` transcript-resending tax without downgrading reasoning effort (`variant: max` stays intact). |
| **Single-source-of-truth `agents.yaml` (`"@workers.model"`)** | Eliminates hardcoded model IDs across scripts (prevented `110` `ModelUnavailableError` failures/day). |
| **Two-timestamp quota freshness + 60%/90% gates** | Uses `min(limitsFetchedAt, updatedAt)`; readings `>30 min` old report `STALE`/`unknown`, never a fake `0%`. |
| **Deterministic counting in code** | Workers assign labels; Python/Bash computes every sum, sort, and total. |
| **Zero-tool isolated frontier consult (`-s read-only -C "$EMPTY_DIR"`)** | Cuts max-reasoning architectural reviews from **15–30%** of a rolling window down to **~8.5–9k tokens/call** (**3 calls ≈ ~1% 5h + ~1% weekly**) with zero repo/MCP/config exposure. |

## Config and commands

Single-source-of-truth model manifest pattern (`agents.yaml`):

```yaml
# Manifest referenced by scripts and agent configs via "@workers.model"
workers:
  model: "<cheap-bulk-model-id>"
  effort:
    bulk: low
    standard: high

verifier:
  model: "<frontier-verifier-model-id>"
  effort: max
```

Safe headless invocation pattern for a bulk worker (closed `stdin`, lean prompt carrying paths/names/counts only, no secrets or message bodies):

```bash
# Always close stdin (< /dev/null) so non-interactive subprocesses never block on EOF
opencode run "Classify the 31 filenames in ./tmp/patterns.txt into categories; output JSON only." \
  --agent flash-bulk --auto --format json < /dev/null > ./tmp/labels.json

# Recompute all counts deterministically in code instead of trusting worker totals
python3 -c '
import json, collections
rows = json.load(open("./tmp/labels.json"))
print(collections.Counter(r["category"] for r in rows))
'
```

Quota freshness and wave-cap check pattern:

```bash
# Before launching a worker wave:
# 1. Check rolling 5h / 7d / 30d telemetry; treat >30 min stale timestamps as unknown.
# 2. If any active window >= 60%, avoid speculative fan-outs; if >= 90%, HOLD new forks.
# 3. Cap parallel waves at <= 3 workers and re-read quota after each wave (accounts for ~15 min telemetry lag).
fleet models check
```

Zero-tool, isolated max-reasoning architectural consultation pattern (pre-digested brief in, zero repo/MCP exposure, automatic cleanup):

```bash
# Run a single isolated architectural consultation from an empty temp directory
EMPTY_DIR=$(mktemp -d)
trap 'rm -rf "$EMPTY_DIR"' EXIT

codex exec \
  --ignore-user-config \
  --ephemeral \
  --skip-git-repo-check \
  -s read-only \
  -C "$EMPTY_DIR" \
  -c model_reasoning_effort=max \
  "$(cat ./tmp/sanitized-architecture-brief.md)" < /dev/null > ./tmp/consult-advice.md

# Next: hand ./tmp/consult-advice.md back to your local coding agent to verify
# every recommendation against the real files and tests before editing anything.
```

## Failure modes and honest limits

- **Telemetry lag:** Vendor quota counters can lag **~15 minutes** behind real spend. Checking quota once before spawning a large batch still risks overshooting from 12% to 98%; always cap wave size (`<= 3` concurrent workers) and re-check between waves.
- **Prompt-only restart rules fail:** Asking a long coordinator session in prose to "restart when context gets big" fails consistently under real workloads; only a mechanical guard checking turn count (`120`) and fresh input tokens (`6M`) enforces the checkpoint.
- **Static contract decay:** Across `n=3` controlled multi-turn chains (30 distracting prompts), static `AGENTS.md` instructions retained **0/3** chat-only constraints on smaller models, whereas lightweight host hooks (startup/post-compaction brief + `Stop` hook) raised retention to **3/3**.
- **Local VRAM ceiling:** On a 16 GB card (RX 7800 XT), a 2B TTS model (`~8.2–10 GiB` VRAM) and a large quantized local LLM cannot stay resident simultaneously without swapping or unloading; the admission guard must enforce mutual exclusion.

## Further reading

- Local TTS & VRAM admission guards: [Local Neural TTS on AMD ROCm](rocm-local-tts-and-vram.md)
- Avoiding the 20% MCP schema tax: [Toolsmithing: Zero-Dependency Python MCP Servers](building-zero-dep-mcp-servers.md)
- Wave execution & independent verifiers: [Wave Orchestration](../workflows/wave-orchestration.md)
- Operational rules & quota postmortems: [Decisions & Heuristics](../prompts/decisions-and-heuristics.md)
- Copy-paste steering move & classroom drill: [Field Prompting Techniques (#13)](../prompts/field-prompting-techniques.md#13-zero-tool-consultant)
- Measured token & runtime ledger: [Benchmarks & Creative Engineering Experiments](benchmarks-and-experiments.md)

# No-BS AI & Systems Glossary + Earned Theses

Plain-English definitions separating real systems engineering from AI marketing hype, followed by eight hard-won theses from four years of daily building.

## Problem

AI tooling vocabulary is drowning in inflated metaphors. Every wrapper script is sold as an "autonomous swarm," every bloated system prompt is called "cognitive architecture," and real Linux, cgroup, or pipe bugs get misdiagnosed as "model reasoning limits."

When terminology blurs together, builders spend hours tuning prompts instead of closing `stdin`, scoping MCP schemas, or pinning a noisy daemon off a game's CPU cache.

## What actually works

### Part 1: Real Engineering Concepts vs. Hype Buzzwords

#### Real Engineering Concepts (Keep These)

- **FSRS-5 (Free Spaced Repetition Scheduler v5):** An empirical memory model tracking item *stability* and *difficulty* to schedule reviews right before forgetting—used in `StudyState` (`fsrs-rs`) so readiness advances conservatively (`practiced` before `confirmed`) and scheduling can be CI-tested with `--clock-offset-days 400`. Contrast with streak counters and gamified confetti.
- **MCP (Model Context Protocol):** A JSON-RPC 2.0 tool-and-resource bridge (commonly over `stdio` or a `0600` Unix domain socket). Useful when small, zero-dependency, and scoped per agent profile (such as a `~2,700`-line pure-stdlib Krita bridge with SHA-1 pixel undo); destructive to token budgets (`+20%` waste) and blast radius when every global desktop MCP is attached to every bulk worker.
- **Orphan-root export:** Publishing a sanitized public repository snapshot from an orphan Git commit or clean staging tree (`git checkout --orphan` / filtered export) after secret scanning, so private `.env` files, local paths, and messy commit history never ship upstream. Far safer than deleting files in a normal commit (which leaves secrets intact in Git history).
- **VRAM admission guard:** Checking `/proc/meminfo`, `/sys/class/drm` VRAM sysfs counters, and live GPU busy state *before* spawning an `8–10 GiB` local neural model (such as socket-activated ROCm TTS), dropping cleanly through a fallback chain (`gpu -> edge -> piper`) rather than triggering an out-of-VRAM `ring gfx` reset that crashes the Wayland compositor.
- **`evdev`/`uinput`:** Linux userspace input interception. A tiny C daemon grabs **only** the pointer device via `EVIOCGRAB` and emits transformed relative deltas through `/dev/uinput` with sub-count remainder carry, automatically vanishing on crash so input never locks up—replacing fragile out-of-tree kernel HID drivers for per-window raw mouse acceleration.
- **X3D CCD pinning:** Assigning latency-sensitive games or interactive workloads to the 3D V-Cache CCD (`cpuset` cores) while pushing background agents, builds, and bar widgets (`system.slice`, `app.slice`, non-compositor `session.slice` children) onto the frequency CCD, paired with `game.slice` isolation from `systemd-oomd` and avoiding `io.max` Btrfs lock stalls.
- **Conscious delegation:** Assigning bounded tasks to agents with explicit Slice Contracts, narrow file scopes, real hard limits (secrets, live desktop, outbound actions, PII, live workloads), and artifact-only independent verification—neither abdicating judgment nor inventing fake `"your go first"` ceremony.

#### Hype Buzzwords vs. Reality

| Hype phrase | What people imagine | What actually exists on disk |
|---|---|---|
| *"Autonomous agent swarm"* | Self-organizing digital minds collaborating | Separate `git worktree` checkouts, a bounded queue, `< /dev/null`, and a coordinator merging diffs |
| *"Context engineering"* | Mystical prompt formatting tricks | Keeping transcripts under `120` turns, stripping unused MCP schemas (`-20%` tokens), and loading `<=6k` startup packs |
| *"Self-healing AI"* | Models magically repairing production | Two-Strike Simplification plus a `systemd` unit with `Restart=on-failure` and a `Stop` hook |
| *"100% test-driven agent"* | Guaranteed bug-free autonomous shipping | Passing mocks while the real binary was never rebuilt on port `4096`; needs Runtime Identity Proof first |
| *"Built-in AI safety rails"* | Thoughtful ethical judgment | Unrequested `6 tasks/day` caps and dry-run flags freezing `92%` of work until someone deletes the gate |
| *"Consciousness / sentience score"* | Measuring inner experience in an LLM | Meaningless telemetry; real epistemic hygiene enforces `moral_status: unknown` and `FakeModel` determinism |
| *"Unlimited flat-rate coding"* | Free compute forever | ~`600k` fresh uncached input tokens per `1%` weekly quota—burned fastest by `408:1` transcript resending |

---

### Part 2: Eight Earned Theses From Four Years of Daily Building

1. **Plain files in Git beat every clever dashboard.** Markdown, YAML, and append-only logs inspect cleanly with `rg`, diff in CI, survive vendor lock-in, and load into any agent without an API token.
2. **Input bloat, not thinking effort, drains your quota.** Cutting reasoning quality saves single-digit percentages while resending a `100k`-token transcript for 600 turns burns accounts dry. Restart early; keep judgment high.
3. **Safe and doing nothing is failed work.** An automation wrapped in unrequested dry-run flags, invented daily caps, and `"ask first"` queues is broken software wearing a safety costume.
4. **Static rules decay to zero over long sessions.** Prose in `AGENTS.md` gets forgotten after 20–30 turns of debugging unless host hooks, post-compaction briefs, and deterministic checks enforce the boundary outside the prompt.
5. **Never let an LLM do arithmetic or self-certify.** Use workers for semantic labeling and code generation; compute counts, totals, checksums, and pass/fail verdicts in deterministic scripts run by an independent verifier.
6. **Prove runtime identity before touching a bug.** Verify the repo path, branch, `HEAD` commit, PID, port, and rebuild status before diagnosing a screenshot or chasing a phantom regression.
7. **Isolate the human's live desk and real-time workloads.** GUI agents belong inside a headless nested Wayland compositor; heavy scans and builds yield automatically whenever a full-screen real-time workload is active.
8. **Any gauge that lies is worse than no gauge.** A stale cache (`>30 min`), a missing seat record, or an unverified search must report `STALE`, `unknown`, or `not proven`—never a comforting `0%` or `"everything looks clean"`.

## Config and commands

Verify several of the systems concepts above directly on a Linux workstation:

```bash
# 1. Check kernel GPU resets across ALL boots (not just current boot)
journalctl _TRANSPORT=kernel --since "7 days ago" | grep -E 'ring .* timeout|GPU reset|wedged'

# 2. Check for dangerous io.max cgroup caps causing Btrfs stalls
grep -r . /sys/fs/cgroup --include=io.max 2>/dev/null | grep -v ': *$'

# 3. Verify a running game's cgroup slice and Proton debug flags
tr '\0' '\n' < /proc/$(pgrep -x GameThread | head -1)/environ | grep -E '^(PROTON_LOG|WINEDEBUG)='

# 4. Run a non-interactive bulk worker safely without hanging on stdin
opencode run "Summarize changed modules in diff.patch" --agent flash-bulk --auto --format json < /dev/null
```

## Failure modes and honest limits

- **Precise jargon still rots without tests:** Knowing what `evdev`, `FSRS-5`, or `orphan-root export` means does not prevent regressions when upstream Wayland compositors, Proton releases, or CLI flags (`-m MODEL`) change underneath you. Pair every pattern with a runnable smoke test.
- **No glossary replaces reading telemetry:** Exact token ratios (`408:1`) and quota rates (`~600k` tokens/1%) vary by provider caching and session shape. Always inspect your own SQLite logs and vendor telemetry rather than treating one workstation's measurements as universal constants.

## Further reading

- [The Prompt Armory](./prompt-patterns.md) — copyable prompts applying conscious delegation and runtime identity checks
- [Agent Failure Modes](./agent-failure-modes.md) — full postmortem numbers behind the eight theses
- [Decisions & Heuristics](./decisions-and-heuristics.md) — routing ladder and anti-patterns table
- [Why Plain Files Win](../essays/why-plain-files-win.md) — deeper case for git-tracked Markdown and YAML
- [ROCm Local TTS & VRAM](../local-ai/rocm-local-tts-and-vram.md) — VRAM admission guards and socket activation
- [Wayland Raw Accel & Input](../linux/wayland-raw-accel-and-input.md) — `evdev`/`uinput` userspace pointer proxy
- [Gaming Coexistence & X3D](../linux/gaming-coexistence-and-x3d.md) — CCD pinning, `game.slice`, and why `io.max` freezes Btrfs
- [The Last Light](../book/index.md) — broader book on cognitive debt, human judgment, and AI workflows

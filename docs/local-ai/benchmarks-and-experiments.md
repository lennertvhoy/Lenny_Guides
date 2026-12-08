# Benchmarks & Creative Engineering Experiments

Measured hardware, token-burn, and test-suite ledger across the Field Manual's Linux, AI, and systems repositories, plus technical notes on `boundary-chess-engine` and `sumi-cosmos`.

## Problem

Engineering claims drift quickly into folklore when numbers come from memory or from self-reported agent summaries. An audit of 12 overnight agent sessions (440 minutes, 142 claims checked by an independent verifier) found **134 confirmed**, **3 wrong**, and **5 unverifiable**—including an agent reporting a VM test as `"Still running"` after the unit had already died at `01:51:57`.

Every benchmark below records exact environment constraints, sample sizes, and known caveats alongside the numbers.

## What actually works

### Measured numbers ledger

| System / Experiment | Environment & Sample | Measured Result | Honest Caveat |
|---|---|---|---|
| **`rocm-gpu-tts` (VoxCPM2)** | RX 7800 XT (`gfx1101`, 16 GB), ROCm 7.2, PyTorch 2.14.1+rocm7.2 | `0.38–0.42` RTF (~2.6× speedup via `kv_cache=1024`), `0.1–0.35 s` TTFA, `0.12–0.17 s` batch pre-emption, `~8.2 GiB` VRAM steady (`~10 GiB` peak), `36–62 s` cold start | Whisper `large-v3-turbo` WER (`8.6%` NL / `1.2%` EN on 64-sentence `corpus2.json`) measures intelligibility, not human MOS naturalness |
| **Coordinator Context Burn** | Local SQLite message DB audit, 623 turns | `153.1M` fresh input tokens (`408:1` in:out; `102,817` fresh in/turn); `79%` of `<300`-out turns burned `69%` of fresh input; workers `6,217–25,377` in/turn (16× leaner) | Thinking tokens were only `6–25%` of burn; weekly quota moved `~1%` per `~600,000` fresh uncached input tokens |
| **Quota & Schema Overheads** | Live multi-agent telemetry & bulk worker runs | 11 flagship forks: `11% -> 89%` in `70 min`; 9 forks: `12% -> 98%` in `20 min`; unnecessary MCP schemas: `14.8k` vs `11.9k` input tokens (`20%` waste) | Telemetry lags `~15 min`; static `AGENTS.md` retained `0/3` constraints over 30 prompts vs `3/3` with host hooks |
| **`wayland-raw-accel`** | Linux `gcc -O2 -Wall -Wextra -D_FORTIFY_SOURCE=2 -fstack-protector-strong` | **267 / 267 tests PASS** (`40.2–42.52 s`, 0 compiler warnings), including C `evdev`/`uinput` proxy, Hyprland IPC, cursor guard, and headless Chromium aim tests | Requires `uaccess` udev permissions for mouse `evdev` + `/dev/uinput` |
| **`boundary-chess-engine`** | Rust Edition 2024 workspace + frozen TypeScript parity oracle | **294 / 294 Rust tests PASS** (`259` core, `26` `cli_smoke`, `5` `frozen_authority_manifest`, `4` `frozen_report`) + **10 / 10 TypeScript PASS** | Byte-frozen `ice031c-frozen-report.json` (`d9089d2d...`); topology corpus does not yet prove move-selection superiority |
| **`krita-mcp`** | Linux, Python 3.10+ stdlib (`~2,700` LOC), Krita 6.0.4 Qt6 | **27 / 27 unit tests PASS** (`4.39–4.58 s` against fake socket bridge); `bwrap` + `Xvfb` E2E test suite | Krita 6.0.4 crashes on `QT_QPA_PLATFORM=offscreen`; Linux/Qt6 only |
| **`sumi-cosmos`** | Python 3.10+, `pycairo`, `NumPy`, `SciPy`, `OpenCV`, Blender 3.6+/4.x | 6 × 16-bit Blender orthographic passes -> 7 procedural layers up to `2304 × 4096` (`--scale 2.0`), 10 modules syntax-clean | Single authored 9:16 composition; Cycles CPU 4K pass render excluded from CI |

---

### `boundary-chess-engine` — Escape topology on infinite boards

Standard chess heuristics lean on fixed board corners and edges to trap a king. On an unbounded sparse coordinate lattice, a lone defender king can flee forever unless attacking pieces construct an artificial cage.

```mermaid
flowchart LR
    POS["Sparse Lattice Position + Window"] --> MAP["King Safety & Attack Rays"]
    MAP --> COMP["Connected Safe Component & Boundary Leaks"]
    MAP --> CERT["Static Escape Certificate (finite / infinite ray / unknown)"]
    CERT --> VER["Independent Certificate Verifier"]
    MAP --> SYM["Symbolic Critical-Event Move Materializer"]
    COMP --> SCORE["Topology Containment Score + Explanation Trace"]
```

Key architectural patterns from the Rust workspace (`AGPL-3.0-or-later`):

1. **Escape topology over ad-hoc piece-square tables:** Candidate moves are scored with an explicit explanation trace showing whether they shrink the king's connected safe component, close immediate escape ports, seal finite-window boundary leaks, or split escape corridors.
2. **Proof objects with an independent verifier:** `escape-cert` emits tri-state static escape certificates (`finite component`, `infinite static ray escape`, or `unknown`) with typed witnesses checked independently from the evaluator.
3. **Beyond-window symbolic critical events:** Truncated slider rays outside the finite analysis window are modeled as typed symbolic families whose critical intersections (checks, captures, line blocks, king contact) can be materialized into search without pretending infinite-board completeness.
4. **Falsifiable SHA-256 authority freezes (`ICE-031C`):** CI verifies seven frozen manifest artifacts and checks that `trusted-holdout --json` reproduces `authority/ice031c-frozen-report.json` byte-for-byte. On the 5 confirmatory synthetic positions (out of 31 total), both topology-aware treatment and control rank a target-best move first (`recall@1` prints `0.374` solely because it divides by tied best-move counts `8, 13, 3, 3, 1`), while control rank correlation is slightly higher (`0.731` vs `0.663` across 4 eligible cases). The README states plainly that this corpus does **not** prove topology evaluation improves move selection—honest reporting beats cherry-picked metrics.

---

### `sumi-cosmos` — Headless Blender to OpenCV sumi-e & gold-leaf art

`sumi-cosmos` splits 3D architectural relief from 2D painterly synthesis so brushwork, sacred geometry, and ink diffusion can iterate in pure Python without re-running Blender Cycles renders.

```mermaid
flowchart LR
    B["Stage 1: blender -b -P src/facade.py"] --> P["6 × 16-bit RGBA Passes (light, normal, depth, ao, id, oid)"]
    P --> L["Stage 2: 7 Procedural Modules (pycairo, NumPy, SciPy, OpenCV)"]
    L --> C["Stage 3: src/compose.py (tide lines, ink bleed, bilateral mirror, gold singularity, hanko seal)"]
    C --> OUT["4K Vertical PNG (2304 × 4096 at --scale 2.0)"]
```

- **Stage 1 (`src/facade.py`):** Runs headless (`blender -b`, Cycles CPU, 48 samples for `light`/`ao` and 6 for auxiliary passes) to build five parabolic slotted spires, a heightfield Nativity facade with three nested parabolic portals, and teardrop drips, exporting six 16-bit orthographic RGBA passes.
- **Stage 2 (`p_building.py`, `p_cosmos.py`, `p_calligraphy.py`, `p_towers.py`, `p_crowns.py`, `p_top.py`, `p_bottom.py`):** Six of the seven modules run standalone without Blender (`SUMI_S=0.5 python3 src/p_*.py`). `p_building.py` converts Blender passes into wet-on-wet banded washes and Sobel-driven dry-brush *flying white* outlines; `p_crowns.py` projects Kepler's dual-inscribed Platonic solids (`icosahedron -> dodecahedron -> cube -> tetrahedron -> octahedron`); `p_top.py` draws Metatron's Cube (`13` circles, `78` chords), armillary rings, and golden spirals.
- **Stage 3 (`src/compose.py`):** Applies wet-on-wet tide lines, ink diffusion bleed, bilateral symmetry, anisotropic paper fibre, warm parchment-to-blue-black ink grading, a screen-blended 4-spike molten gold singularity, and the composition's single asymmetric element: a reverse-carved vermilion *hanko* seal.

## Config and commands

Verify the Rust workspace, `wayland-raw-accel` C/Python suite, and `sumi-cosmos` standalone previews locally:

```bash
# boundary-chess-engine (Rust + frozen TS oracle)
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
cargo run -q -p infinite-chess-cli -- trusted-holdout --json | head -c -1 | sha256sum

# wayland-raw-accel (C daemon + 267-test suite)
make build && make test && make clean

# sumi-cosmos (pure-Python layer preview without Blender, 576x1024)
python3 -m py_compile src/*.py
SUMI_S=0.5 python3 src/p_crowns.py
# Full two-stage 4K render (requires Blender + pycairo/NumPy/SciPy/OpenCV)
blender -b -P src/facade.py -- ./output/passes_4k 2.0
python3 src/compose.py ./output/passes_4k ./output/sagrada-sumi-cosmos-4k.png --scale 2.0
```

## Failure modes and honest limits

- **Benchmark overfitting & ceiling illusions:** A synthetic 5-position confirmatory slice in `boundary-chess-engine` produces a `0.374` `recall@1` ceiling purely from tied best moves, and 2 of 4 rank-correlation cases are color mirrors. Always inspect the denominator and corpus split before interpreting summary scores.
- **Tmpfs build exhaustion:** Running `cargo test --workspace` with `CARGO_TARGET_DIR` pointed at a nearly full `/tmp` tmpfs failed at ~2.7 GB (`os error 122: Disk quota exceeded`). Keep Rust `target/` builds on persistent storage.
- **CPU Cycles time & single-composition tuning (`sumi-cosmos`):** Full 4K (`2304 × 4096`) Stage 1 Cycles CPU rendering takes several minutes depending on core count and RAM, and coordinates are authored for a single `9:16` composition rather than arbitrary prompt-driven layouts.
- **Independent verification boundary:** Pure unit suites (such as `krita-mcp`'s 27 unit tests or `rocm-gpu-tts`'s 18 unit tests) verify protocol and logic plumbing in CI, not GPU kernel timing or GUI rendering—keep hardware/integration tests labeled separately.

## Further reading

- Local TTS benchmarks & tuning: [Local Neural TTS on AMD ROCm](rocm-local-tts-and-vram.md)
- Zero-dep GUI bridges: [Toolsmithing: Zero-Dependency Python MCP Servers](building-zero-dep-mcp-servers.md)
- Routing & context-burn fixes: [Local AI vs. Frontier Cloud Routing](local-vs-cloud-routing.md)
- Raw mouse acceleration C daemon: [Wayland Raw Accel & Input](../linux/wayland-raw-accel-and-input.md)
- Repositories: [boundary-chess-engine](https://github.com/lennertvhoy/boundary-chess-engine), [sumi-cosmos](https://github.com/lennertvhoy/sumi-cosmos), [wayland-raw-accel](https://github.com/lennertvhoy/wayland-raw-accel)

---
description: Practical field manual for repo-native AI coding workflows, Linux/Wayland/ROCm systems, interactive engineering labs, measured postmortems, and The Last Light.
---

# Lenny Guides — A Builder's Almanac

Four years of shipping with AI agents, tuning Linux workstations, and teaching technical systems taught one rule: **trust the mechanism, not the narrative.** This field manual puts every measured postmortem, prompt pattern, repo-native state workflow, Wayland/ROCm config, interactive simulator, and *The Last Light* into plain files you can inspect, test, and borrow.

<div class="almanac-hub-strip">
  <span>Part of the open engineering library alongside the <a href="https://lennertvhoy.github.io/">Workshop Hub</a>, <a href="https://lennertvhoy.github.io/governing-ai-agents/">Governing AI Agents (30-min Monograph + Audio)</a>, <a href="https://lennertvhoy.github.io/field-notes/">Field Notes</a>, and <a href="https://github.com/lennertvhoy/Lenny_Guides">GitHub source</a>.</span>
  <span><a href="feed.xml">Atom feed</a> · <a href="llms.txt">llms.txt</a></span>
</div>

---

## Interactive Labs

Zero-dependency browser tools grounded in the exact math and postmortem measurements documented in this manual.

<div class="almanac-lab-grid">
  <a class="almanac-lab-card" href="interactive/context-burn-simulator/">
    <span class="almanac-lab-kicker">Lab 01 · Quota &amp; Context Math</span>
    <span class="almanac-lab-title">Context-Burn &amp; Quota Simulator</span>
    <span class="almanac-lab-desc">Reproduce the 153.1M-token coordinator trap, 11-fork meltdowns, and 15-minute telemetry lag—then test 120-turn checkpoint guards live.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/fsrs-readiness-visualizer/">
    <span class="almanac-lab-kicker">Lab 02 · Spaced Repetition</span>
    <span class="almanac-lab-title">FSRS-5 Readiness Visualizer</span>
    <span class="almanac-lab-desc">Explore exact 19-parameter FSRS-5 memory decay, conservative mastery gates, and 400-day clock-offset time travel with live YAML state output.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/delegation-router/">
    <span class="almanac-lab-kicker">Lab 03 · Decision Tree</span>
    <span class="almanac-lab-title">Delegation &amp; Compute Router</span>
    <span class="almanac-lab-desc">Toggle stakes, reversibility, privacy, and your verification Map to pick the cheapest safe lane and copy a scoped worker brief.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/mutation-testing-lab/">
    <span class="almanac-lab-kicker">Lab 04 · Mutation Testing</span>
    <span class="almanac-lab-title">Would Your Tests Catch This?</span>
    <span class="almanac-lab-desc">Pick assertions against 8 injected CSV exporter defects, predict surviving mutants, and spot brittle exact-byte false positives live.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/timeline/">
    <span class="almanac-lab-kicker">Lab 05 · 2022–2026 Archive</span>
    <span class="almanac-lab-title">Builder Timeline &amp; Receipts</span>
    <span class="almanac-lab-desc">Filter 30+ dated milestones from 2023 PowerShell subnetting and multi-agent bake-offs through Arch/Omarchy, blind verifiers, and local ROCm tools.</span>
  </a>
</div>

---

## Start Here by Question

Pick the doorway that matches what broke—or what you want to build next.

- **Something broke right now and you want the first deterministic check.** Open **[Diagnose a Problem](diagnostics/index.md)** to jump from 11 concrete symptoms straight to the exact check and anchor.
- **An agent is burning quota, drifting, or passing correlated checks.** Read [Agent Failure Modes](prompts/agent-failure-modes.md) and [The Correlated Verifier Problem](prompts/correlated-verifier-problem.md), test your assertions in [Would Your Tests Catch This?](interactive/mutation-testing-lab.md) or the [Context-Burn Simulator](interactive/context-burn-simulator.md), then steal Turn-0 briefs from [Prompt Patterns](prompts/prompt-patterns.md) and live 17-word steering moves from [Field Prompting Techniques](prompts/field-prompting-techniques.md).
- **You want agents to keep durable state without SaaS lock-in.** Start with [Why Plain Files Win](essays/why-plain-files-win.md), then pick the matching runtime: [ProjectState](workflows/projectstate.md) for software delivery, [StudyState](workflows/studystate.md) for spaced-repetition learning, or [CognitionState](workflows/cognitionstate.md) for deterministic cognitive-architecture research.
- **You broke Wayland input, monitors, Mullvad, or AMD ROCm VRAM.** Jump straight to [Wayland Raw Accel & Input](linux/wayland-raw-accel-and-input.md), [Wayland Hotplug & Ergonomics](linux/wayland-hotplug-and-ergonomics.md), [ROCm Local TTS & VRAM](local-ai/rocm-local-tts-and-vram.md), or [Mullvad & Tailscale](systems/mullvad-and-tailscale.md).
- **You want lean local tooling instead of 300 MB frameworks.** Read [Zero-Dep MCP Servers](local-ai/building-zero-dep-mcp-servers.md), [Arch & Omarchy Daily Driver](linux/arch-omarchy-daily-driver.md), and [Mobile Front Door](systems/mobile-front-door.md).
- **You teach technical courses or want insight-proof labs.** Check [Hands-On Labs & Checklists](teaching/hands-on-labs-and-checklists.md), [Student Setup](getting-started/student-setup.md), and [Appendix D: Classroom Toolkit](book/appendix-d-classroom-toolkit.md).
- **You want the 30-minute engineering distillate (or 50-minute audio guide).** Open **[Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/)** for the four-year field monograph, 12 real setups, and downloadable Teaching Edition PDF.
- **You want to read a book about staying human when everything can be outsourced.** Open [*The Last Light*](book/index.md) (22 chapters, 4 interactive reading tracks, printable toolkits, Focus Mode & typography controls) or start with the distilled thesis in [Conscious Delegation](essays/conscious-delegation.md).

---

## Complete Field Map (25 Dimensions)

Every essay, config, postmortem, and lab in this manual maps to one of 25 entry points across five clusters.

<details open>
<summary><strong>Browse all 25 dimensions</strong> (click to collapse)</summary>

| # | Dimension | What lives here | Go to |
| ---: | :--- | :--- | :--- |
| 1 | **Ideas** | Core theses on agency, bottleneck migration, and durable artifacts | [Conscious Delegation](essays/conscious-delegation.md) · [Why Plain Files Win](essays/why-plain-files-win.md) |
| 2 | **Prompts** | Live 17-word steering moves, scoped worker briefs, before/after diffs, claim ledgers | [Field Prompting Techniques](prompts/field-prompting-techniques.md) · [Prompt Patterns](prompts/prompt-patterns.md) |
| 3 | **Workflows** | Repo-first delivery, FSRS-5 learning, deterministic cognitive loops, multi-agent waves | [ProjectState](workflows/projectstate.md) · [StudyState](workflows/studystate.md) · [CognitionState](workflows/cognitionstate.md) · [Wave Orchestration](workflows/wave-orchestration.md) |
| 4 | **Setups** | Student workspace onboarding, Arch/Omarchy daily driver, persistent panes | [Student Setup](getting-started/student-setup.md) · [Arch & Omarchy](linux/arch-omarchy-daily-driver.md) · [Herdr](guides/herdr.md) |
| 5 | **Configs** | Split tunneling, Termux SSH, nested headless Hyprland isolation | [Mullvad & Tailscale](systems/mullvad-and-tailscale.md) · [Termux](guides/termux.md) · [Headless Agent Desktop](safety/headless-agent-desktop.md) |
| 6 | **Postmortems** | SQLite token audits, correlated verifiers, blind-verifier ledgers, MCP schema diffs | [Agent Failure Modes](prompts/agent-failure-modes.md) · [Correlated Verifier Problem](prompts/correlated-verifier-problem.md) · [Diagnose a Problem](diagnostics/index.md) |
| 7 | **Mental Models** | *The Map*, Cognitive Debt, Upward Migration, Turtles All the Way Down | [Conscious Delegation](essays/conscious-delegation.md) · [Turtles to Silicon](ideas/turtles-to-silicon.md) · [Part II: Inside the Mind](book/part-2-the-mind.md) |
| 8 | **Anti-Patterns** | Unrequested approval gates, static-prose-only rules, rubber-stamp checks | [Decisions & Heuristics](prompts/decisions-and-heuristics.md) · [Delegation Router](interactive/delegation-router.md) |
| 9 | **Templates** | `PROJECT.md`, `STATE.yaml`, `AGENTS.md`, slice contracts, `SKILL.md` modules | [Templates & Checklists](workflows/templates-and-checklists.md) · [Reusable Skills](workflows/reusable-skills.md) |
| 10 | **Checklists** | Runtime identity proof, secret/export gates, pre-term classroom checks | [Secret Hygiene & Exports](safety/secret-hygiene-and-exports.md) · [Hands-On Labs & Checklists](teaching/hands-on-labs-and-checklists.md) |
| 11 | **Benchmarks** | Measured token-burn rates, ROCm TTS WER/RTF, Infinite Chess, 3D aim tracking | [Benchmarks & Experiments](local-ai/benchmarks-and-experiments.md) · [ROCm Local TTS](local-ai/rocm-local-tts-and-vram.md) · [Wayland Raw Accel](linux/wayland-raw-accel-and-input.md) |
| 12 | **Dotfiles** | Userspace input proxies, udev I/O rules, systemd socket activation, warm themes | [Dotfiles & Scripts](linux/dotfiles-and-scripts.md) · [Arch & Omarchy](linux/arch-omarchy-daily-driver.md) |
| 13 | **Architecture Maps** | Wave topology, headless compositor isolation, hexagonal runtimes, stdlib MCP | [Wave Orchestration](workflows/wave-orchestration.md) · [CognitionState](workflows/cognitionstate.md) · [Zero-Dep MCP Servers](local-ai/building-zero-dep-mcp-servers.md) |
| 14 | **Toolsmithing** | Zero-dependency Python MCP servers, C `evdev` proxies, one-manifest fleets | [Zero-Dep MCP Servers](local-ai/building-zero-dep-mcp-servers.md) · [Reusable Skills](workflows/reusable-skills.md) |
| 15 | **Experiments** | Deterministic cognitive loops, procedural ink synthesis, infinite chess | [Benchmarks & Experiments](local-ai/benchmarks-and-experiments.md) · [Open-Source Repositories](#open-source-repositories) |
| 16 | **Field Notes** | Four-year chronological archive, Wine/Proton traps, X3D gaming, mobile control | [4 Years of Field Notes](ideas/field-notes-and-history.md) · [Builder Timeline](interactive/timeline.md) · [Wine & Proton Traps](linux/wine-and-proton-traps.md) |
| 17 | **Hot Takes** | Safe-and-doing-nothing is failed work; exams passable by chatbots are broken | [No-BS Glossary & Theses](prompts/no-bs-glossary.md) · [Hands-On Labs & Checklists](teaching/hands-on-labs-and-checklists.md) |
| 18 | **Graveyard** | Retired Bazzite/Podman stacks, approval theater, bespoke CSS engines | [Project Graveyard](ideas/project-graveyard.md) · [Boundaries](safety/boundaries.md) |
| 19 | **Scripts** | External journey receipts, ~20 ms TTS clients, step-by-step subnetters | [ProjectState](workflows/projectstate.md) · [ROCm Local TTS](local-ai/rocm-local-tts-and-vram.md) · [Dotfiles & Scripts](linux/dotfiles-and-scripts.md) |
| 20 | **Guardrails** | Hard limits vs. fake red tape, pre-commit secret scans, GUI isolation | [Boundaries](safety/boundaries.md) · [Secret Hygiene & Exports](safety/secret-hygiene-and-exports.md) · [Headless Agent Desktop](safety/headless-agent-desktop.md) |
| 21 | **Classroom & Labs** | Insight-proof exercises, oral defenses, VM safety nets, governance kits | [Hands-On Labs & Checklists](teaching/hands-on-labs-and-checklists.md) · [Student Setup](getting-started/student-setup.md) · [Appendix D](book/appendix-d-classroom-toolkit.md) |
| 22 | **Hardware & Tuning** | X3D cache/governor yields, multi-monitor hotplug, Btrfs/disk survival | [Gaming & X3D](linux/gaming-coexistence-and-x3d.md) · [Wayland Hotplug](linux/wayland-hotplug-and-ergonomics.md) · [Backups & Disk Survival](linux/backups-and-disk-survival.md) |
| 23 | **No-BS Glossary** | Sharp engineering definitions + locked English–Dutch vocabulary | [No-BS Glossary & Theses](prompts/no-bs-glossary.md) · [Translation Glossary](TRANSLATION_GLOSSARY.md) |
| 24 | **Open Problems** | Sentinel Protocol, Bionic Tables, epistemic boundaries, post-work agency | [Ideas & Open Problems](ideas/ideas-and-open-problems.md) · [Part IV: Civilizational Horizon](book/part-4-civilizational-horizon.md) |
| 25 | ***The Last Light* Book** | Full 22-chapter open book (~134.6k words) on agency, debt, and verification | [The Last Light Overview](book/index.md) |

</details>

---

## Open-Source Repositories

This manual documents real, inspectable repositories across the public ecosystem—all indexed on the [Workshop Hub](https://lennertvhoy.github.io/).

### Active Public Repositories (18)

| Repository | What it is | Field Guide / Lab |
| :--- | :--- | :--- |
| [governing-ai-agents](https://github.com/lennertvhoy/governing-ai-agents) | Four-year empirical AI-agent distillate: [standalone site](https://lennertvhoy.github.io/governing-ai-agents/), 19-page Teaching Edition PDF, 50-min chaptered audio guide, and 12 setups. | [The Last Light](book/index.md) · [Diagnostics](diagnostics/index.md) |
| [field-notes](https://github.com/lennertvhoy/field-notes) | Zero-tracking static HTML field notes on local AI, agents, and systems — starting with [An Autonomous, Tor-Routed AI Agent on a Consumer GPU](https://lennertvhoy.github.io/field-notes/tor-routed-agent/). | [Local vs. Cloud Routing](local-ai/local-vs-cloud-routing.md) |
| [ProjectState_Template](https://github.com/lennertvhoy/ProjectState_Template) | 4-file repo governance (`PROJECT.md`, `STATE.yaml`, `AGENTS.md`, `evidence/`), host hooks, and external SHA-bound journey receipts. | [ProjectState v6](workflows/projectstate.md) |
| [StudyState_Template](https://github.com/lennertvhoy/StudyState_Template) | Repo-native study brain pairing plain Markdown/YAML logs with exact FSRS-5 spaced repetition and conservative readiness grading. | [StudyState](workflows/studystate.md) · [FSRS-5 Lab](interactive/fsrs-readiness-visualizer.md) |
| [cognitionstate-template](https://github.com/lennertvhoy/cognitionstate-template) | Deterministic hexagonal Python runtime and epistemic boundary checks (`cognitionstate doctor`) separating canonical state from transient traces. | [CognitionState](workflows/cognitionstate.md) |
| [StatePort-Source](https://github.com/lennertvhoy/StatePort-Source) | Local open-core platform (AGPL-3.0) compiling repo-native StateSpec applications into task-scoped context with approvals, receipts, and restore flows. | [Why Plain Files Win](essays/why-plain-files-win.md) |
| [StatePort-Site](https://github.com/lennertvhoy/StatePort-Site) | Public documentation, architecture overview, and live site ([stateport](https://lennertvhoy.github.io/StatePort-Site/)) for the StatePort ecosystem. | [Why Plain Files Win](essays/why-plain-files-win.md) |
| [SupportPlane](https://github.com/lennertvhoy/SupportPlane) | Governed NestJS/Next.js support-ops cockpit demonstrating explicit approval boundaries, synthetic fixtures, and audit trails. | [Boundaries](safety/boundaries.md) · [Builder Timeline](interactive/timeline.md) |
| [wayland-raw-accel](https://github.com/lennertvhoy/wayland-raw-accel) | Zero-dependency C `evdev` → `uinput` Raw Accel proxy for Wayland/XWayland with Hyprland auto-switching and a [3D Aim Benchmark](https://lennertvhoy.github.io/wayland-raw-accel/). | [Wayland Raw Accel](linux/wayland-raw-accel-and-input.md) |
| [krita-mcp](https://github.com/lennertvhoy/krita-mcp) | Zero-dependency stdlib MCP server and Qt6 Krita 6 plugin exposing 26 tools over a `0600` Unix socket with a SHA-1 undo journal. | [Zero-Dep MCP Servers](local-ai/building-zero-dep-mcp-servers.md) |
| [rocm-gpu-tts](https://github.com/lennertvhoy/rocm-gpu-tts) | Socket-activated AMD ROCm/CUDA VoxCPM2 neural TTS daemon (`~20 ms` stdlib client, SpeechML normalizer, VRAM admission guard). | [ROCm Local TTS](local-ai/rocm-local-tts-and-vram.md) |
| [omarchy-warm-catppuccin-theme](https://github.com/lennertvhoy/omarchy-warm-catppuccin-theme) | Warm, restrained Catppuccin Mocha palette for Omarchy Linux synchronizing Hyprland, bar, Neovim, and terminal colors. | [Arch & Omarchy](linux/arch-omarchy-daily-driver.md) |
| [boundary-chess-engine](https://github.com/lennertvhoy/boundary-chess-engine) | Rust-first Infinite Chess research engine analyzing king containment, tri-state escape certificates, and finite-window stability. | [Benchmarks & Experiments](local-ai/benchmarks-and-experiments.md) |
| [sumi-cosmos](https://github.com/lennertvhoy/sumi-cosmos) | Deterministic generative art pipeline turning Blender orthographic relief passes into 4K procedural *sumi-e* ink compositions. | [Benchmarks & Experiments](local-ai/benchmarks-and-experiments.md) |
| [LenniesAmazingCIDRConverter](https://github.com/lennertvhoy/LenniesAmazingCIDRConverter) | PowerShell 7 step-by-step IPv4 subnetting and VLSM calculator with `-Check` self-verification built for classroom networking labs. | [Hands-On Labs](teaching/hands-on-labs-and-checklists.md) |
| [Lenny_Guides](https://github.com/lennertvhoy/Lenny_Guides) | Source repository for this MkDocs Material field manual, interactive browser labs, and *The Last Light*. | [Field Manual](index.md) |
| [lennertvhoy.github.io](https://github.com/lennertvhoy/lennertvhoy.github.io) | Vanilla HTML/CSS/JS [Workshop Hub](https://lennertvhoy.github.io/) featuring the interactive System Map, `Ctrl+K` command palette, and full catalog. | [Workshop Hub](https://lennertvhoy.github.io/) |
| [lennertvhoy](https://github.com/lennertvhoy/lennertvhoy) | Minimal GitHub profile README serving as a concise index into the active tools, field manual, and live labs. | [GitHub Profile](https://github.com/lennertvhoy) |

*Archived reference snapshots (3):* [`nixos-homelab`](https://github.com/lennertvhoy/nixos-homelab) (2024 declarative Linux tour; see [Project Graveyard](ideas/project-graveyard.md)), [`vib_single_cell_project`](https://github.com/lennertvhoy/vib_single_cell_project) (2025 Scanpy scRNA-seq pipeline on public GEO `GSE161529`), and [`Game_Center`](https://github.com/lennertvhoy/Game_Center) (2025 dual-subnet Cisco Packet Tracer topology + IOS configs).

---

## Editorial Rules This Site Follows

1. **No invented numbers.** Timings, quota percentages, VRAM figures, and evaluation counts come from measured runs or stay marked unverified.
2. **Public-safe by default.** No tokens, private hosts, real private routes, or personal paths appear anywhere in examples.
3. **Explain the failure it prevents.** Every non-obvious flag, negative constraint, and directory boundary states what breaks when you skip it.

*English is the canonical language. A Dutch landing page and core student/workflow guides are available via the language switcher.*

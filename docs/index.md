# Lenny Guides — A Builder's Almanac

Four years of shipping with AI agents, tuning Linux workstations, and teaching technical systems taught one rule: trust the mechanism, not the narrative. This almanac puts every hard-won config, postmortem, prompt pattern, repo-native state workflow, and *The Last Light* into plain files you can inspect, borrow, and run.

---

## Start Here by Mood

Pick the door that matches what broke—or what you want to build next.

- **I want to steal prompts.** Go straight to [Prompt Patterns](prompts/prompt-patterns.md) for scoped worker briefs, A/B/C decision menus, and claim ledgers, then pair them with [ProjectState](workflows/projectstate.md).
- **I broke Wayland, input, or Mullvad.** Jump to [Wayland Hotplug & Ergonomics](linux/wayland-hotplug-and-ergonomics.md), [Wayland Raw Accel & Input](linux/wayland-raw-accel-and-input.md), or [Mullvad & Tailscale](systems/mullvad-and-tailscale.md).
- **I want real AI war stories.** Read [Agent Failure Modes](prompts/agent-failure-modes.md) for quota meltdowns, open-stdin hangs, lying counts, and overnight verification catches.
- **I want agents to keep state without SaaS lock-in.** Start with [Why Plain Files Win](essays/why-plain-files-win.md), then adopt [ProjectState](workflows/projectstate.md) for builds or [StudyState](workflows/studystate.md) for learning.
- **I want local AI on AMD hardware or agent control from my phone.** Check [ROCm Local TTS & VRAM](local-ai/rocm-local-tts-and-vram.md), [Mobile Front Door](systems/mobile-front-door.md), and [Termux](guides/termux.md).
- **I want to read a book about staying human.** Open [*The Last Light*](book/index.md) or start with the distilled thesis in [Conscious Delegation](essays/conscious-delegation.md).

---

## The 25-Dimension Map

Every note, failure log, script, and essay in this almanac maps to one of 25 entry points.

| # | Dimension | What lives here | Go to |
| ---: | :--- | :--- | :--- |
| 1 | **Ideas** | Core theses on agency, bottleneck migration, and durable artifacts | [Conscious Delegation](essays/conscious-delegation.md) · [Why Plain Files Win](essays/why-plain-files-win.md) |
| 2 | **Prompts** | Scoped worker briefs, negative constraints, A/B/C forks, temporal grounding | [Prompt Patterns](prompts/prompt-patterns.md) |
| 3 | **Workflows** | Repo-first delivery, FSRS-5 spaced repetition, multi-agent waves | [ProjectState](workflows/projectstate.md) · [StudyState](workflows/studystate.md) · [Wave Orchestration](workflows/wave-orchestration.md) |
| 4 | **Setups** | Student workspace onboarding, Arch/Omarchy daily driver, persistent panes | [Student Setup](getting-started/student-setup.md) · [Arch & Omarchy](linux/arch-omarchy-daily-driver.md) · [Herdr](guides/herdr.md) |
| 5 | **Configs** | Split tunneling, Termux SSH, nested headless Hyprland isolation | [Mullvad & Tailscale](systems/mullvad-and-tailscale.md) · [Termux](guides/termux.md) · [Headless Agent Desktop](safety/headless-agent-desktop.md) |
| 6 | **Postmortems** | 11-fork quota spikes, 153M-token transcript bloat, `01:51:57` false claims | [Agent Failure Modes](prompts/agent-failure-modes.md) |
| 7 | **Mental Models** | *The Map*, Cognitive Debt, Upward Migration, Turtles All the Way Down | [Conscious Delegation](essays/conscious-delegation.md) · [Part II: Inside the Mind](book/part-2-the-mind.md) |
| 8 | **Anti-Patterns** | Unrequested approval gates, static-prose-only rules, rubber-stamp checks | [Agent Failure Modes](prompts/agent-failure-modes.md) · [Decisions & Heuristics](prompts/decisions-and-heuristics.md) |
| 9 | **Templates** | `PROJECT.md`, `STATE.yaml`, `AGENTS.md`, slice contracts, `SKILL.md` modules | [ProjectState](workflows/projectstate.md) · [Reusable Skills](workflows/reusable-skills.md) |
| 10 | **Checklists** | Runtime identity proof, secret/export gates, pre-term classroom checks | [Secret Hygiene & Exports](safety/secret-hygiene-and-exports.md) · [Hands-On Labs & Checklists](teaching/hands-on-labs-and-checklists.md) |
| 11 | **Benchmarks** | Measured token-burn rates, ROCm TTS RTF/VRAM numbers, 3D aim tracking | [Local vs. Cloud Routing](local-ai/local-vs-cloud-routing.md) · [ROCm Local TTS](local-ai/rocm-local-tts-and-vram.md) · [Wayland Raw Accel](linux/wayland-raw-accel-and-input.md) |
| 12 | **Dotfiles** | Userspace input proxies, udev I/O rules, systemd socket activation | [Arch & Omarchy](linux/arch-omarchy-daily-driver.md) · [Backups & Disk Survival](linux/backups-and-disk-survival.md) |
| 13 | **Architecture Maps** | Wave topology, headless compositor isolation, stdlib MCP bridges | [Wave Orchestration](workflows/wave-orchestration.md) · [Headless Agent Desktop](safety/headless-agent-desktop.md) · [Zero-Dep MCP Servers](local-ai/building-zero-dep-mcp-servers.md) |
| 14 | **Toolsmithing** | Zero-dependency Python MCP servers, C `evdev` proxies, one-manifest fleets | [Zero-Dep MCP Servers](local-ai/building-zero-dep-mcp-servers.md) · [Reusable Skills](workflows/reusable-skills.md) |
| 15 | **Experiments** | Deterministic cognitive loops, procedural ink synthesis, infinite chess | [Open-Source Repositories](#open-source-repositories) · [Why Plain Files Win](essays/why-plain-files-win.md) |
| 16 | **Field Notes** | Wine/Proton traps, X3D gaming coexistence, phone-first agent control | [Wine & Proton Traps](linux/wine-and-proton-traps.md) · [Gaming & X3D](linux/gaming-coexistence-and-x3d.md) · [Mobile Front Door](systems/mobile-front-door.md) |
| 17 | **Hot Takes** | Safe-and-doing-nothing is failed work; exams passable by chatbots are broken | [Decisions & Heuristics](prompts/decisions-and-heuristics.md) · [Hands-On Labs & Checklists](teaching/hands-on-labs-and-checklists.md) |
| 18 | **Graveyard** | Retired approval theater, naive push caps, prompt-only security rules | [Agent Failure Modes](prompts/agent-failure-modes.md) · [Boundaries](safety/boundaries.md) |
| 19 | **Scripts** | External journey receipts, ~20 ms TTS clients, step-by-step subnetters | [ProjectState](workflows/projectstate.md) · [ROCm Local TTS](local-ai/rocm-local-tts-and-vram.md) · [Open-Source Repositories](#open-source-repositories) |
| 20 | **Guardrails** | Hard limits vs. fake red tape, pre-commit secret scans, GUI isolation | [Boundaries](safety/boundaries.md) · [Secret Hygiene & Exports](safety/secret-hygiene-and-exports.md) · [Headless Agent Desktop](safety/headless-agent-desktop.md) |
| 21 | **Classroom & Labs** | Insight-proof exercises, oral defenses, VM safety nets, governance kits | [Hands-On Labs & Checklists](teaching/hands-on-labs-and-checklists.md) · [Student Setup](getting-started/student-setup.md) · [Appendix D: Classroom Toolkit](book/appendix-d-classroom-toolkit.md) |
| 22 | **Hardware & Tuning** | X3D cache/governor yields, multi-monitor hotplug, disk bloat recovery | [Gaming & X3D](linux/gaming-coexistence-and-x3d.md) · [Wayland Hotplug](linux/wayland-hotplug-and-ergonomics.md) · [Backups & Disk Survival](linux/backups-and-disk-survival.md) |
| 23 | **No-BS Glossary** | Locked English–Dutch engineering vocabulary (`tailnet`, `handoff`, `repo first`) | [Translation Glossary](TRANSLATION_GLOSSARY.md) |
| 24 | **Open Problems** | Epistemic boundaries, unbounded king-escape certificates, post-work agency | [Part IV: Civilizational Horizon](book/part-4-civilizational-horizon.md) · [Open-Source Repositories](#open-source-repositories) |
| 25 | ***The Last Light* Book** | Full 22-chapter field guide on agency, cognitive debt, and verification | [The Last Light Overview](book/index.md) |

---

## Open-Source Repositories

The almanac documents real software. Every template, proxy, server, and tool below lives in public Git repositories alongside the [main portfolio](https://lennertvhoy.github.io/).

| Repository | What it is |
| :--- | :--- |
| [ProjectState_Template](https://github.com/lennertvhoy/ProjectState_Template) | Minimal 4-file repo governance (`PROJECT.md`, `STATE.yaml`, `AGENTS.md`, `evidence/`), host hooks, and external SHA-bound journey receipts. |
| [StudyState_Template](https://github.com/lennertvhoy/StudyState_Template) | Repo-native study workspace pairing plain Markdown/YAML progress logs with FSRS-5 spaced repetition and conservative readiness grading. |
| [StatePort-Source](https://github.com/lennertvhoy/StatePort-Source) | Local platform compiling repo-native StateSpec applications into task-scoped context with approvals, receipts, backups, and restore flows. |
| [cognitionstate-template](https://github.com/lennertvhoy/cognitionstate-template) | Deterministic Python reference runtime and epistemic boundary checks (`cognitionstate doctor`) separating canonical state from transient traces. |
| [boundary-chess-engine](https://github.com/lennertvhoy/boundary-chess-engine) | Rust-first Infinite Chess research engine analyzing king containment, tri-state escape certificates, and finite-window stability. |
| [wayland-raw-accel](https://github.com/lennertvhoy/wayland-raw-accel) | Zero-dependency C `evdev` → `uinput` Raw Accel proxy for Wayland/XWayland with window-aware Hyprland curves and a 3D aim benchmark. |
| [krita-mcp](https://github.com/lennertvhoy/krita-mcp) | Zero-dependency stdlib MCP server and Qt6 Krita 6 plugin exposing 26 layer/draw/filter tools over a `0600` Unix socket with an undo journal. |
| [rocm-gpu-tts](https://github.com/lennertvhoy/rocm-gpu-tts) | Socket-activated AMD ROCm/CUDA VoxCPM2 neural TTS daemon (`~20 ms` stdlib client, SpeechML normalizer, VRAM admission guard, and fallbacks). |
| [sumi-cosmos](https://github.com/lennertvhoy/sumi-cosmos) | Deterministic generative art pipeline rendering Blender orthographic relief passes into 4K procedural *sumi-e* ink-and-cosmos compositions. |
| [LenniesAmazingCIDRConverter](https://github.com/lennertvhoy/LenniesAmazingCIDRConverter) | PowerShell 7 step-by-step IPv4 subnetting and VLSM calculator built for classroom networking labs and self-verification. |

---

## Editorial Rules This Site Follows

1. **No invented numbers.** Timings, quota percentages, VRAM figures, and evaluation counts come from measured runs or stay marked unverified.
2. **Public-safe by default.** No tokens, private hosts, real private routes, or personal paths appear anywhere in examples.
3. **Explain the failure it prevents.** Every non-obvious flag, negative constraint, and directory boundary states what breaks when you skip it.

*English is the canonical language. A Dutch landing page and core guides are available via the language switcher.*

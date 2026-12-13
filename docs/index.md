---
title: Lenny Guides
description: Practical guides, troubleshooting checklists, and browser labs for AI coding workflows, Linux systems, local AI, and IT teaching.
lang: en
translation_key: home-index
---

# Lenny Guides

Practical guides, troubleshooting notes, Linux configs, and browser labs from daily work with AI coding agents and teaching IT. Everything here is plain Markdown and YAML you can read, test, and adapt on your own machine.

<div class="almanac-hub-strip">
  <span>Part of <a href="https://lennertvhoy.github.io/">lennertvhoy.github.io</a> · <a href="https://github.com/lennertvhoy/Lenny_Guides">Source on GitHub</a></span>
  <span><a href="feed.xml">Atom feed</a> · <a href="llms.txt">llms.txt</a></span>
</div>

## Featured Standalone Guides

- **[Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/):** 8-chapter practical handbook (plus printable PDF and audio walkthrough) on controlling coding agents with plain files, independent verifiers, and real quota limits.
- **[Tor-Routed Local Agent](https://lennertvhoy.github.io/field-notes/tor-routed-agent/):** Step-by-step field note on running a local autonomous agent on a consumer GPU with all outbound traffic routed strictly through Tor.

---

## Start Here by Problem

Pick the section that matches what broke or what you want to set up:

- **Something broke right now and you want the first check:** Open **[Diagnose a Problem](diagnostics/index.md)** to map 11 common failures straight to the first deterministic check.
- **An agent is burning quota, ignoring rules, or passing weak tests:** Read [Seven Real AI Agent Failure Modes](prompts/agent-failure-modes.md) and [The Correlated Verifier Problem](prompts/correlated-verifier-problem.md), then use [Copy-Paste Prompt Patterns](prompts/prompt-patterns.md) and [Field Prompting Techniques](prompts/field-prompting-techniques.md).
- **You want agents to keep project or study state in plain files:** Pick [ProjectState](workflows/projectstate.md) for software projects, [StudyState](workflows/studystate.md) for FSRS-5 spaced repetition, [Wave Orchestration](workflows/wave-orchestration.md) for parallel worker batches, or [Starter Templates & Checklists](workflows/templates-and-checklists.md).
- **You need clear rules on what to delegate and what to lock down:** Read [Conscious Delegation](essays/conscious-delegation.md), [Safety Boundaries](safety/boundaries.md), [Secret Hygiene & Exports](safety/secret-hygiene-and-exports.md), and [Headless Hyprland Desktop for GUI Agents](safety/headless-agent-desktop.md).
- **You are tuning Linux, VPNs, local GPU TTS, or MCP servers:** Start with [Local vs. Cloud Routing](local-ai/local-vs-cloud-routing.md), [ROCm Local TTS & VRAM](local-ai/rocm-local-tts-and-vram.md), [Zero-Dep MCP Servers](local-ai/building-zero-dep-mcp-servers.md), [Mullvad VPN & Tailscale](linux/mullvad-and-tailscale.md), [Backups & Disk Survival](linux/backups-and-disk-survival.md), or [Gaming Coexistence & cgroup Isolation](linux/gaming-coexistence-and-x3d.md).
- **You teach IT or want a clean student lab setup:** Start with [Classroom AI Toolkit](teaching/classroom-ai-toolkit.md), [Hands-On Labs & Checklists](teaching/hands-on-labs-and-checklists.md), [Student Setup](getting-started/student-setup.md), [Tailscale](guides/tailscale.md), and [Termux](guides/termux.md).

---

## Interactive Labs

Four runnable browser tools that execute locally with no backend or tracking (see [All Interactive Labs](interactive/index.md)):

<div class="almanac-lab-grid">
  <a class="almanac-lab-card" href="interactive/mutation-testing-lab/">
    <span class="almanac-lab-kicker">Lab 01 · Mutation Testing</span>
    <span class="almanac-lab-title">Would Your Tests Catch This?</span>
    <span class="almanac-lab-desc">Inject 8 real bugs into a CSV exporter, watch weak tests stay green, and spot brittle assertions that fail on valid output.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/fsrs-readiness-visualizer/">
    <span class="almanac-lab-kicker">Lab 02 · Spaced Repetition</span>
    <span class="almanac-lab-title">FSRS-5 Readiness Visualizer</span>
    <span class="almanac-lab-desc">Compare cramming against spaced review on exam day, inspect FSRS-5 memory decay curves, and scrub up to 365 days forward.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/context-burn-simulator/">
    <span class="almanac-lab-kicker">Lab 03 · Token &amp; Quota Math</span>
    <span class="almanac-lab-title">Context-Burn &amp; Quota Simulator</span>
    <span class="almanac-lab-desc">Model why long chats burn tokens quadratically, compare API cost against rolling quotas, and test 120-turn resets.</span>
  </a>
  <a class="almanac-lab-card" href="https://lennertvhoy.github.io/wayland-raw-accel/">
    <span class="almanac-lab-kicker">Lab 04 · 3D Input Benchmark</span>
    <span class="almanac-lab-title">3D Aim Curve Benchmark</span>
    <span class="almanac-lab-desc">Test custom mouse acceleration curves directly in a 3D WebGL target range built alongside wayland-raw-accel.</span>
  </a>
</div>

---

## How These Guides Are Written

1. **Concrete measurements over vague claims:** Timings, token counts, VRAM usage, and failure rates come from real runs.
2. **Public-safe examples:** No credentials, personal hostnames, or private routes appear in configs or scripts.
3. **Failure-first explanations:** Every non-obvious flag or constraint explains what breaks when you omit it.

*English is the primary language. Ten core landing, setup, workflow, essay, and safety guides are also written in natural Dutch via the language switcher.*

---
title: Lenny Guides
description: Practical guides, troubleshooting checklists, and browser labs for AI coding workflows, Linux systems, local AI, and IT teaching.
lang: en
translation_key: home-index
---

# Lenny Guides

Neither blind hype nor blanket refusal: practical plain-file workflows, classroom drills, Linux configs, browser labs, and failure checks that keep human judgment in command while AI does real work. Everything here is plain Markdown and YAML you can read, test, and adapt on your own machine.

<div class="almanac-hub-strip">
  <span>Part of <a href="https://lennertvhoy.github.io/">lennertvhoy.github.io</a> · <a href="https://github.com/lennertvhoy/Lenny_Guides">Source on GitHub</a></span>
  <span><a href="feed.xml">Atom feed</a> · <a href="llms.txt">llms.txt</a></span>
</div>

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/guides-overview.mp3"
  data-key="lg-guides-overview"
  data-title="How to use these guides, diagnostics, and workflows"
  data-duration="180.75"
  data-chapters='[{"title":"Start With What Broke","start":0.0,"end":57.15},{"title":"Plain Files Over Chat Memory","start":57.15,"end":119.17},{"title":"Test Assumptions With Concrete Proofs","start":119.17,"end":180.75}]'>
  <p class="lvh-audio-fallback">Audio companion: <a href="/Lenny_Guides/assets/audio/guides-overview.mp3">Download MP3</a> (enable JavaScript for chapter controls).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Read full audio transcript</summary>
  <h4>Start With What Broke</h4>
  <p>How do you actually use a technical handbook without reading thirty pages you do not need today? Start from the failure in front of you, not from a table of contents.</p>
  <p>Suppose your coding agent just burned half your rolling quota in twenty minutes, or ignored a rule you gave it ten turns ago, or passed every unit test while breaking the real app. You do not need general advice about prompt engineering. You need one deterministic first check that separates a model mistake from a plumbing bug. That is why these guides lead with a symptom-first diagnostic map covering nineteen common failures across agents, test verification, Linux systems, and classroom setups.</p>
  <p>Takeaway: treat this site like a troubleshooting bench, not a textbook. Name the exact failure first, run one concrete check, and only read the guide attached to the cause you just proved.</p>
  <h4>Plain Files Over Chat Memory</h4>
  <p>Why do the workflows here keep insisting on plain Markdown and YAML files instead of trusting long chat histories? Because language models are stateless, and long conversations degrade quietly.</p>
  <p>When you leave rules, project status, or study progress trapped inside one chat window, three things go wrong. Older constraints drift out of focus, resending the full transcript every turn drains your quota, and a fresh session starts blind. Moving project state, spaced-repetition schedules, and handoff briefs into small plain files inside your repository fixes all three. You can inspect them with standard tools, diff them in Git, and hand them to a fresh agent that has zero chat baggage.</p>
  <p>Takeaway: if a rule, status update, or study checkpoint matters tomorrow, get it out of the chat transcript and onto disk in a plain file.</p>
  <h4>Test Assumptions With Concrete Proofs</h4>
  <p>What separates a useful engineering guide from opinionated blog prose? Numbers you can reproduce and experiments you can break yourself.</p>
  <p>Every setup here, from shared SQLite memory, safe parallel Git merges, and crash-safe outboxes to local GPU text-to-speech, split-tunnel VPN configs, and classroom AI rubrics, documents what actually breaks when you skip a flag or trust a shortcut. All thirty-six guides are available in English, Dutch, and French, and alongside the written guides sit four local browser labs where you can inject bugs into a green test suite, compare cramming against spaced repetition, model quadratic token burn, or test mouse acceleration curves with zero tracking.</p>
  <p>Takeaway: do not take any rule here on faith. Pick one habit you rely on today, test it against a real failure case or one of the browser labs, and keep only what survives.</p>
</details>

## Featured Standalone Guides

- **[Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/):** 10-chapter practical handbook with 38 curated prompt templates (plus printable PDF and audio walkthrough) on controlling coding agents with plain files, independent verifiers, and real quota limits.
- **[Conscious Delegation](essays/conscious-delegation.md) & [Classroom AI Toolkit](teaching/classroom-ai-toolkit.md):** The human-judgment and education pillar covering the 5-question Map Test, checks for cognitive debt (shipping fluent work you cannot explain or debug yourself), real boundaries vs. fake red tape, 7 classroom exercises, 4 oral checks, and 3 AI-use policy templates.
- **[Tor-Routed Local Agent](https://lennertvhoy.github.io/field-notes/tor-routed-agent/):** Step-by-step field note on running a local autonomous agent on a consumer GPU with all outbound traffic routed strictly through Tor.

---

## Start Here by Problem

Pick the section that matches what broke or what you want to set up:

- **Something broke right now and you want the first check:** Open **[Diagnose a Problem](diagnostics/index.md)** to map 19 common failures straight to the first deterministic check.
- **An agent is burning quota, ignoring rules, or passing weak tests:** Read [Seven Real AI Agent Failure Modes](prompts/agent-failure-modes.md) and [The Correlated Verifier Problem](prompts/correlated-verifier-problem.md), then use [Copy-Paste Prompt Patterns](prompts/prompt-patterns.md) and [Field Prompting Techniques](prompts/field-prompting-techniques.md).
- **You want agents to keep project or study state in plain files:** Pick [ProjectState](workflows/projectstate.md) for software projects, [StudyState](workflows/studystate.md) for **FSRS-5** (Free Spaced Repetition Scheduler, an open-source spaced-repetition model), [Wave Orchestration](workflows/wave-orchestration.md) for parallel worker batches, [Safe Parallel Merges & Quarantine](workflows/parallel-git-merges-and-quarantine.md) for object-store Git merges and 14-day cleanup quarantines, [Queue Scheduling & Anti-Stall Health](workflows/queue-scheduling-and-anti-stall.md) for honest queue metrics and quota-band routing, [Reusable Skills](workflows/reusable-skills.md) for shared CLI workflows, [Weighted Dimension Grading](workflows/weighted-dimension-grading.md) for prioritizing multi-repo quality gaps, or [Starter Templates & Checklists](workflows/templates-and-checklists.md).
- **You need clear rules on what to delegate, how models work underneath, and what to lock down:** Read [Conscious Delegation](essays/conscious-delegation.md), [Turtles All the Way Down](essays/turtles-to-silicon.md) (tracing prompts down to GPU memory bandwidth and logic gates), [Safety Boundaries](safety/boundaries.md), [Secret Hygiene & Exports](safety/secret-hygiene-and-exports.md), [Data Isolation & Crash-Safe Outboxes](safety/data-isolation-and-crash-safe-outbox.md) (separated trust domains, tool-free inbound triage, and duplicate-safe outbound queues), and [Headless Hyprland Desktop for GUI Agents](safety/headless-agent-desktop.md) (using Hyprland, a Wayland tiling window manager).
- **You are tuning Linux, VPNs, local GPU text-to-speech (TTS), or Model Context Protocol (MCP) servers:** Start with [Local vs. Cloud Routing](local-ai/local-vs-cloud-routing.md), [ROCm Local TTS & VRAM](local-ai/rocm-local-tts-and-vram.md) (AMD's open-source GPU compute stack and GPU video memory limits), [Zero-Dep MCP Servers](local-ai/building-zero-dep-mcp-servers.md), [Shared SQLite Memory & Session Brief MCP](local-ai/shared-sqlite-memory-mcp.md) (one local SQLite full-text memory server shared across coding CLIs), [Mullvad VPN & Tailscale](linux/mullvad-and-tailscale.md), [Backups & Disk Survival](linux/backups-and-disk-survival.md), or [Gaming Coexistence & cgroup Isolation](linux/gaming-coexistence-and-x3d.md) (Linux control groups for resource limits).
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
    <span class="almanac-lab-desc">Test custom mouse acceleration curves directly in a 3D WebGL target range built alongside wayland-raw-accel (a Linux Wayland mouse-acceleration utility).</span>
  </a>
</div>

---

## How These Guides Are Written

1. **Concrete measurements over vague claims:** Timings, token counts, GPU video memory (VRAM) usage, and failure rates come from real runs.
2. **Public-safe examples:** No credentials, personal hostnames, or private routes appear in configs or scripts.
3. **Failure-first explanations:** Every non-obvious flag or constraint explains what breaks when you omit it.

*All 36 guides and interactive lab pages are available in English (canonical default), Dutch ([Nederlands](https://lennertvhoy.github.io/Lenny_Guides/nl/)), and French ([Français](https://lennertvhoy.github.io/Lenny_Guides/fr/)) via the language switcher.*

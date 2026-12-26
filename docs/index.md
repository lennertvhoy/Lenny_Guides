---
title: Lenny Guides
description: Practical guides, troubleshooting checklists, and browser labs for AI coding workflows, Linux systems, local AI, and IT teaching.
lang: en
hide: [toc]
translation_key: home-index
---

# Guides { #lenny-guides }

When should you trust an AI answer? See how a language model works, then catch a bug that passed the tests. You only need a browser.

[Topics](#start-with-a-question) · [Troubleshooting](diagnostics/index.md) · [Listen](#listen)

## Your first experiment

<div class="learning-path" markdown="1">

1. [How a language model uses your words](essays/turtles-to-silicon.md)
   Why does “make it shorter” work in one chat and fail in another?
2. [What to check before you delegate](essays/conscious-delegation.md)
   Read a router rule that grants access to hundreds of computers instead of two.
3. [Try the testing lab](interactive/mutation-testing-lab.md)
   Switch on one check to catch the missing row in an export.
4. [Why two checks can miss the same bug](prompts/correlated-verifier-problem.md)
   Compare visible and hidden tests in a study of coding agents.

</div>

## Start with a question

<div class="guide-row" markdown="1">

### Why did my tests miss a bug?

- [What the hidden tests caught](https://lennertvhoy.github.io/field-notes/harness-benchmark/)
- [Seven failures I measured](prompts/agent-failure-modes.md)
- [Handbook for supervising coding agents](https://lennertvhoy.github.io/governing-ai-agents/)

</div>

<div class="guide-row" markdown="1">

### What can I delegate to AI?

- [Set permissions](safety/boundaries.md)
- [Keep secrets out of exports](safety/secret-hygiene-and-exports.md)
- [Prevent duplicate sends](safety/data-isolation-and-crash-safe-outbox.md)

</div>

<div class="guide-row" markdown="1">

### How do I start a coding session?

- [Starter files](workflows/templates-and-checklists.md)
- [Opening prompts](prompts/prompt-patterns.md)
- [Correct course mid-task](prompts/field-prompting-techniques.md)
- [Reuse a procedure](workflows/reusable-skills.md)

</div>

<div class="guide-row" markdown="1">

### What should the next session remember?

- [ProjectState tracks software changes](workflows/projectstate.md)
- [StudyState schedules revision](workflows/studystate.md)
- [What happens if a paid request is interrupted?](https://lennertvhoy.github.io/stateport-recovery/)

</div>

<div class="guide-row" markdown="1">

### How do I coordinate several agents?

- [Rank the work](workflows/weighted-dimension-grading.md)
- [Divide tasks](workflows/wave-orchestration.md)
- [Spot a stalled queue](workflows/queue-scheduling-and-anti-stall.md)
- [Merge changes](workflows/parallel-git-merges-and-quarantine.md)

</div>

<div class="guide-row" markdown="1">

### Can I run a model on my own computer?

- [Choose local or cloud](local-ai/local-vs-cloud-routing.md)
- [Generate speech on AMD graphics cards](local-ai/rocm-local-tts-and-vram.md)

</div>

<div class="guide-row" markdown="1">

### How can I connect an agent to tools?

- [Build a tool server in Python](local-ai/building-zero-dep-mcp-servers.md)
- [Share a searchable database](local-ai/shared-sqlite-memory-mcp.md)
- [Isolate a Linux desktop](safety/headless-agent-desktop.md)

</div>

<div class="guide-row" markdown="1">

### How do I run Linux services together?

- [Route traffic with Mullvad and Tailscale](linux/mullvad-and-tailscale.md)
- [Test an agent on the Tor anonymity network](https://lennertvhoy.github.io/field-notes/tor-routed-agent/)
- [Restore a backup](linux/backups-and-disk-survival.md)
- [Limit background jobs](linux/gaming-coexistence-and-x3d.md)

</div>

<div class="guide-row" markdown="1">

### How do I prepare a class?

- [Assess AI-assisted work](teaching/classroom-ai-toolkit.md)
- [Plan practical exercises](teaching/hands-on-labs-and-checklists.md)
- [Set up a workstation](getting-started/student-setup.md)
- [Private network with Tailscale](guides/tailscale.md)
- [Android terminal with Termux](guides/termux.md)

</div>

## Interactive Labs

Compare revision schedules, test an exporter, estimate chat costs or try a mouse acceleration curve. [Explore the four labs](interactive/index.md) in a browser with JavaScript. No account needed.

## Listen to the introduction { #listen }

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

## How These Guides Are Written

1. **Concrete measurements over vague claims:** Timings, token counts, GPU video memory (VRAM) usage, and failure rates come from real runs.
2. **Public-safe examples:** No credentials, personal hostnames, or private routes appear in configs or scripts.
3. **Failure-first explanations:** Every non-obvious flag or constraint explains what breaks when you omit it.

*All 36 guides and interactive lab pages are available in English (canonical default), Dutch ([Nederlands](https://lennertvhoy.github.io/Lenny_Guides/nl/)), and French ([Français](https://lennertvhoy.github.io/Lenny_Guides/fr/)) via the language switcher.*

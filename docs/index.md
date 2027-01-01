---
title: Lenny Guides
description: Practical guides, troubleshooting checklists, and browser labs for AI coding workflows, Linux systems, local AI, and IT teaching.
lang: en
hide: [toc]
translation_key: home-index
---

<div class="guide-opening" markdown="1">
<div class="guide-intro" markdown="1">

# Guides { #lenny-guides }

How do you know when you can trust an AI answer? It helps to decide what you’d expect before you see it. Try the four examples here and check what the assistant missed. All you need is a browser.

[Topics](#start-with-a-question) · [Troubleshooting](diagnostics/index.md) · [Listen](#listen)

</div>
<div class="guide-lessons" markdown="1">

## Your first experiment

<div class="learning-path" markdown="1">

1. [What context does a model need?](essays/turtles-to-silicon.md)
   Why does “Make it shorter” work in one chat and fail in another?
2. [What to check before you delegate](essays/conscious-delegation.md)
   A rule meant for two computers covers 256 addresses. Try a third computer to see why the difference matters.
3. [Try the testing lab](interactive/mutation-testing-lab.md)
   Which check would catch a missing row in an export? Try it.
4. [Why two checks can miss the same bug](prompts/correlated-verifier-problem.md)
   Compare visible and hidden tests in a study of coding agents.

</div>
</div>
</div>

**Teaching with just a browser?** Read the first two examples together. What did the chat assume “it” meant? Which third computer would the rule let through? Stop when you can explain one missed defect and name a check that would catch it.

## Start with a question

<div class="guide-row" markdown="1">

### Why did my tests miss a bug?

- [What the hidden tests caught](https://lennertvhoy.github.io/field-notes/harness-benchmark/)
- [Seven failures I measured](prompts/agent-failure-modes.md)
- [What stays human when AI writes the code? (Chapter 9)](https://lennertvhoy.github.io/governing-ai-agents/#ch9)
- [Try your first task with an assistant (Chapter 10)](https://lennertvhoy.github.io/governing-ai-agents/#ch10)
- [Read the full guide to supervising AI agents](https://lennertvhoy.github.io/governing-ai-agents/)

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

[Reading paths and sources](https://lennertvhoy.github.io/Lenny_Guides/reference/)

## Listen to the introduction { #listen }

**Why can a short reply use so much quota?** The app may send the chat history again. Compare [uncached input with new output](prompts/agent-failure-modes.md#resends). In one case a reply of 121 tokens (pieces of text) took about 38,000 input tokens. Repeat the task with a short summary in a fresh chat. If input drops and the answer still works, shorten the history before switching models.

The English audio is a scripted introduction. The page total includes the labs.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/guides-overview.mp3"
  data-key="lg-guides-overview"
  data-title="Where to start when a short reply uses a lot of quota"
  data-duration="111.836"
  data-chapters='[{"title":"Start with the symptom","start":0.0,"end":38.248},{"title":"Test one explanation","start":38.248,"end":82.518},{"title":"Leave a repeatable check","start":82.518,"end":111.836}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/guides-overview.mp3">Download MP3</a>. Enable JavaScript for chapter controls.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Read the full transcript</summary>
  <h4>Start with the symptom</h4>
  <p>Your coding assistant says “Done.” One word. Yet the usage meter has jumped. Should you switch models?</p>
  <p>Open the troubleshooting guide and look for a small edit that used a lot of context. Look up the usage record for that request. Compare the number of fresh input tokens with the number of output tokens. Tokens are pieces of text the model processes. Fresh input is the part the service reports as uncached.</p>
  <p>Imagine twenty thousand fresh tokens going in and just ten coming out. The reply is short. What filled the request?</p>
  <h4>Test one explanation</h4>
  <p>Perhaps the app included a long conversation or a large tool result. The counts alone cannot tell you which. Check the request details if available. Then ask the same question in a fresh chat with a short summary. Keep the model, tools and task the same.</p>
  <p>Compare the new counts. Did fresh input fall? Did the answer still pass the same check? If both are true, try a short handoff next time. If input stays high, look at files and tool descriptions added to every request.</p>
  <p>If you only have a quota meter, check its update time and whether other jobs share the allowance. A jump on that meter cannot tell you what one reply cost.</p>
  <h4>Leave a repeatable check</h4>
  <p>Write a plain text note for the next session. Include the task, the model and tools, the exact question, both pairs of counts and the check you ran. Leave out private data.</p>
  <p>For example, if the task was to fix an export, record that two rows with the same number must survive in order. The next session can repeat that check before accepting a shorter prompt. You now have a way to test whether a smaller request still gets the job done.</p>
</details>

## How These Guides Are Written

1. **Concrete measurements over vague claims:** Timings, token counts, GPU video memory (VRAM) usage, and failure rates come from real runs.
2. **Public-safe examples:** No credentials, personal hostnames, or private routes appear in configs or scripts.
3. **Failure-first explanations:** Every non-obvious flag or constraint explains what breaks when you omit it.

*Use the language switcher for English, [Dutch](https://lennertvhoy.github.io/Lenny_Guides/nl/) or [French](https://lennertvhoy.github.io/Lenny_Guides/fr/).*

---
title: Interactive Labs
description: Four browser-native engineering simulators and benchmarks for mutation testing, spaced-repetition memory decay, token burn, and 3D mouse-curve testing.
lang: en
translation_key: labs-and-demos
---

# Interactive Labs

Four interactive browser tools built to test concrete engineering trade-offs. All four run locally in your browser with no backend and no tracking.

**Audio correction.** The memory lab compares schedules with the same number of reviews. It does not measure hours studied. Predicted recall is the chance of remembering an answer on a given day. Readiness is a separate rating based on graded work.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/labs-overview.mp3"
  data-key="lg-labs-overview"
  data-title="What each of the 4 interactive browser labs proves"
  data-duration="176.89"
  data-chapters='[{"title":"Mutation Testing and False Green Suites","start":0.0,"end":46.35},{"title":"Cramming Against Spaced Repetition","start":46.35,"end":95.48},{"title":"Quadratic Token Burn and Quota Traps","start":95.48,"end":138.8},{"title":"Measuring Input Curves Instead of Guessing","start":138.8,"end":176.89}]'>
  <p class="lvh-audio-fallback">Audio companion: <a href="/Lenny_Guides/assets/audio/labs-overview.mp3">Download MP3</a> (enable JavaScript for chapter controls).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Read full audio transcript</summary>
  <h4>Mutation Testing and False Green Suites</h4>
  <p>Can a test suite report one hundred percent green and still ship broken code? The first browser lab, Would Your Tests Catch This, proves how easily that happens.</p>
  <p>You pit ten selectable assertions against eight pre-injected boundary bugs in a CSV exporter, like skipping quotes around a field with a comma, trimming meaningful spaces, or dropping leading zeros from zero zero seven. Happy-path tests stay completely green. Meanwhile, a brittle test checking exact raw bytes rejects a valid alternate exporter that quotes every field.</p>
  <p>Takeaway: test consumer behavior through an independent parser, not happy-path examples and not exact formatting bytes.</p>
  <h4>Cramming Against Spaced Repetition</h4>
  <p>Why does cramming feel productive the night before an exam yet collapse two weeks later? The second lab, the FSRS-5 Readiness Visualizer, puts memory decay on a real timeline.</p>
  <p>Using the nineteen-parameter Free Spaced Repetition Scheduler model, you pit last-minute cramming against short spaced reviews and scrub up to three hundred sixty-five days ahead. Recall drops fast after cramming while spaced reviews flatten the curve, and conservative readiness gates hold back topics until memory stability actually stays high.</p>
  <p>Takeaway: review timing beats total study hours, and readiness means predicted recall on exam day.</p>
  <h4>Quadratic Token Burn and Quota Traps</h4>
  <p>Why can one long chat cost more than a dozen focused sessions? The third lab, the Context-Burn and Quota Simulator, makes the math unmistakable.</p>
  <p>Every turn resends the entire conversation history, so input tokens grow quadratically even on two-sentence replies. You can also test parallel sub-agents inheriting a flagship model, or a fifteen-minute telemetry lag while the gauge still reads green, then see what a one-hundred-twenty-turn reset saves.</p>
  <p>Takeaway: session length and inherited model tiers drain budgets far faster than reasoning effort.</p>
  <h4>Measuring Input Curves Instead of Guessing</h4>
  <p>How do you know whether a custom mouse acceleration curve improves aim instead of merely feeling smoother? The fourth lab, the 3D Aim Curve Benchmark, replaces gut feel with seeded A/B trials.</p>
  <p>Built alongside the Wayland raw acceleration daemon, it runs a local 3D WebGL target range with pointer lock so you can compare curves across identical paths and export real scores.</p>
  <p>Takeaway: test any workflow or hardware tweak against a controlled baseline before locking it in.</p>
</details>

---

<div class="almanac-lab-grid">
  <a class="almanac-lab-card" href="mutation-testing-lab/">
    <span class="almanac-lab-kicker">Lab 01 · Mutation Testing</span>
    <span class="almanac-lab-title">Would Your Tests Catch This?</span>
    <span class="almanac-lab-desc">Can your tests catch a missing row without rejecting a valid file? Try ten checks against two correct exporters and eight faulty ones.</span>
  </a>
  <a class="almanac-lab-card" href="fsrs-readiness-visualizer/">
    <span class="almanac-lab-kicker">Lab 02 · Spaced Repetition</span>
    <span class="almanac-lab-title">FSRS-5 Readiness Visualizer</span>
    <span class="almanac-lab-desc">Change the exam date and compare two revision schedules using the Free Spaced Repetition Scheduler (FSRS-5) memory model.</span>
  </a>
  <a class="almanac-lab-card" href="context-burn-simulator/">
    <span class="almanac-lab-kicker">Lab 03 · Token &amp; Quota Math</span>
    <span class="almanac-lab-title">Context-Burn &amp; Quota Simulator</span>
    <span class="almanac-lab-desc">Estimate the cost of sending a whole conversation again versus starting a new chat with a summary.</span>
  </a>
  <a class="almanac-lab-card" href="https://lennertvhoy.github.io/wayland-raw-accel/" target="_blank" rel="noopener">
    <span class="almanac-lab-kicker">Lab 04 · 3D WebGL · Pointer Lock (captures cursor; press Esc to release)</span>
    <span class="almanac-lab-title">3D Aim Curve Benchmark ↗</span>
    <span class="almanac-lab-desc">Playable 3D tracking benchmark with seeded A/B trial export for comparing mouse sensitivity and custom acceleration curves, built alongside wayland-raw-accel (an open-source Linux Wayland mouse-curve tool).</span>
  </a>
</div>

---

## Companion Guides

- **Verification and failure modes:** [The Correlated Verifier Problem](../prompts/correlated-verifier-problem.md) · [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md) · [Diagnose a Problem](../diagnostics/index.md)
- **Study and compute routing:** [StudyState](../workflows/studystate.md) · [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md) · [Classroom AI Toolkit](../teaching/classroom-ai-toolkit.md)
- **Standalone handbook:** [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/)

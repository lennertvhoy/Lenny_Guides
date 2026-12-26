---
title: Interactive Labs
description: Try four browser experiments on missing rows, review schedules, chat costs and mouse settings.
lang: en
hide: [toc]
translation_key: labs-and-demos
---

# Interactive Labs

**All your tests pass. Could an order still go missing?** An export must keep every row, even when two orders share a customer number. A test with one row can miss that mistake.

All four experiments run in your browser with JavaScript. No account or installation needed. You can explore the mouse sensitivity curve on a touchscreen. Timed rounds require a desktop browser with Pointer Lock, a mouse and a keyboard.

[Companion Guides](#companion-guides) · [Optional audio guide](#listen)

<div class="lab-directory">
  <a class="lab-entry" href="mutation-testing-lab/">
    <span class="lab-kicker">Lab 01 · Mutation testing</span>
    <span class="lab-title">Would your tests catch a missing order?</span>
    <span class="lab-desc">Can you catch the missing row and accept both valid files? Choose the basic continuous integration test (Naive Green CI, 0 of 8 faults caught), then add check #7.</span>
  </a>
  <a class="lab-entry" href="fsrs-readiness-visualizer/">
    <span class="lab-kicker">Lab 02 · Spaced repetition</span>
    <span class="lab-title">When should you review?</span>
    <span class="lab-desc">Recall is the chance of remembering an answer. Open “Compare three schedules”. Keep five reviews, move the exam date and compare recall. When was the last review in each schedule?</span>
  </a>
  <a class="lab-entry" href="context-burn-simulator/">
    <span class="lab-kicker">Lab 03 · Chat costs</span>
    <span class="lab-title">What does a long chat cost?</span>
    <span class="lab-desc">Resending the whole chat can make even a short reply costly. Compare uninterrupted chat with a restart every 120 turns. Which decisions must the summary keep?</span>
  </a>
  <a class="lab-entry" href="https://lennertvhoy.github.io/wayland-raw-accel/" target="_blank" rel="noopener">
    <span class="lab-kicker">Lab 04 · Experimental design</span>
    <span class="lab-title">Track a moving target ↗</span>
    <span class="lab-desc">Compare fixed and variable sensitivity on the same path. Use a mouse and a desktop browser that can capture the pointer (Pointer Lock). Press Esc to release it.</span>
  </a>
</div>

## Companion Guides

- **Verification and failure modes** · [The Correlated Verifier Problem](../prompts/correlated-verifier-problem.md) · [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md) · [Diagnose a Problem](../diagnostics/index.md)
- **Study and compute routing** · [StudyState study planner](../workflows/studystate.md) · [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md) · [Classroom AI Toolkit](../teaching/classroom-ai-toolkit.md)
- **Standalone handbook** · [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/)

## Audio guide { #listen }

The English audio tour includes a question about two files that look different. Which one would you accept?

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/labs-overview.mp3"
  data-key="lg-labs-overview"
  data-title="Four experiments to try in your browser"
  data-duration="147.586"
  data-chapters='[{"title":"The missing row","start":0.0,"end":56.248},{"title":"Five reviews on two schedules","start":56.248,"end":91.278},{"title":"The cost of a short reply","start":91.278,"end":119.012},{"title":"A fair mouse test","start":119.012,"end":147.586}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/labs-overview.mp3">Download MP3</a>. Enable JavaScript for chapter controls.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Read the full transcript</summary>
  <h4>The missing row</h4>
  <p>Your tests pass, but someone just lost a row of data. How could that happen? In the first lab, two rows share the number seven. One holds the letter A, the other B. An exporter keeps just one row for each number. A test with a single row will never catch that.</p>
  <p>Start with the basic test that catches zero faults. Add check seven. It reads the file back and looks for both values in their original order.</p>
  <p>Now compare two files of comma-separated values. One exporter puts quotation marks around every field. The other uses them only where needed, for instance around a name containing a comma. Which file is right?</p>
  <p><em>Pause for 2 seconds.</em></p>
  <p>Both can be right. Use a separate reader to recover the rows and compare their values. If the rules allow both styles, demanding identical bytes would reject a good file.</p>
  <h4>Five reviews on two schedules</h4>
  <p>In the memory lab, try five reviews with the same ratings on both schedules. One groups the reviews close together. The other spreads them out. Move the exam date and compare the estimated chance of remembering the answer on that day.</p>
  <p>Check when each schedule last showed the question. A more recent review can affect the comparison. The lab counts reviews, without measuring study hours. The study planner rates readiness separately using graded work. Neither score tells you your exam grade.</p>
  <h4>The cost of a short reply</h4>
  <p>The chat simulator counts tokens, the pieces of text a model processes. Suppose each request includes all the earlier messages. Even a one-word reply can follow a long input.</p>
  <p>Change the number of turns. Compare that estimate with starting fresh from a summary. Check what your service actually sends, reuses and charges for before treating the difference as money you could save.</p>
  <h4>A fair mouse test</h4>
  <p>For the last experiment, use a mouse and a desktop browser that can capture it. Press Escape to release it.</p>
  <p>Try tracking a moving target with fixed sensitivity, then with sensitivity that increases as you move faster. Keep the same seed, the number that recreates the target path. Alternate several runs and compare average time on target. Would you still pick the setting that felt better on the first try?</p>
</details>

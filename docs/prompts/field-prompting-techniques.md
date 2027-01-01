---
title: 16 ways to steer a coding assistant mid-task
description: Choose a follow-up instruction when a coding assistant proposes too broad a change or reports success without evidence. Each of the 16 examples includes a five-minute exercise.
---

# 16 ways to steer a coding assistant mid-task { #field-prompting-techniques-16-live-steering-moves }

One test takes too long. Your coding assistant wants to give every test more time. That could hide a slowdown elsewhere. [Limit the change to this test](#9-blast-radius-snapback) and ask how long it takes before and after the change.

If it still fails, [pass on what you observed](#15-unbiased-raw-observations-dump) so someone else can investigate without inheriting your diagnosis. Practise on paper or with an assistant that can read the relevant files.

If you listen to the recording, pause at each problem and decide what to send. The medians of 17 and 16 words describe two samples of prompts. Neither study tested whether shorter prompts work better.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/field-prompting.mp3"
  data-key="lg-field-prompting"
  data-title="Choosing a follow-up question"
  data-duration="133.042"
  data-chapters='[{"title":"What the samples tell us","start":0.0,"end":30.16},{"title":"Limit the change","start":30.16,"end":57.566},{"title":"Ask for evidence","start":57.566,"end":87.372},{"title":"Start again without the diagnosis","start":87.372,"end":133.042}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/field-prompting.mp3">Download MP3</a>. Enable JavaScript for chapter controls.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Read the full transcript</summary>
  <h4>What the samples tell us</h4>
  <p>How long should your next instruction be? In one developer’s records, the median length of five hundred and sixty-six human turns was seventeen words. A separate collection of nine hundred and sixty-six distinct prompts had a median of sixteen.</p>
  <p>Those figures describe habits. Neither sample tested whether a shorter instruction got a better result. Try three situations from the guide. After each one, choose what you would ask next.</p>
  <h4>Limit the change</h4>
  <p>One button is too wide on a phone. The assistant proposes changing the shared style for every button on the site. What would you say?</p>
  <p><em>Pause for 4 seconds.</em></p>
  <p>“Try a change just for this button first. Show me which other pages would be affected by a shared change.”</p>
  <p>You have set a boundary and left room to show that the shared style really is at fault.</p>
  <h4>Ask for evidence</h4>
  <p>The assistant says the tests pass. On your phone, tapping Save still leaves the form open. What evidence would settle this?</p>
  <p><em>Pause for 4 seconds.</em></p>
  <p>“Enter a sample value on a phone, tap Save, reopen the record and show me the value that came back.”</p>
  <p>An open form alone cannot tell you whether the value was saved. Reopening the record tests the part you care about.</p>
  <h4>Start again without the diagnosis</h4>
  <p>Two fixes later, the value still disappears. The handoff says, “The cache is definitely broken. Fix it.” What should a fresh reviewer receive?</p>
  <p><em>Pause for 4 seconds.</em></p>
  <p>“On the test form, enter seven, tap Save and reopen the same record. I expected seven. The field was empty. Here are the steps, the version and the recording. Can you reproduce it?”</p>
  <p>Include any relevant error message after removing private details. Keep the theory about the cache out of that first request. The next person can now test the observation and form an independent explanation.</p>
</details>

I looked at 1,600 transcripts from one developer’s work with three command-line tools for coding assistants. After I set aside automated requests and tool output, 129 conversations remained. The developer wrote 566 messages in those conversations.

- The median message had **17 words**. Pasted instructions and logs raised the average to 135.3.
- **48.1%** of messages had at most **15 words**, and **77.4%** had at most **60**.
- In **36 conversations**, the developer wrote at least three messages. In **19**, they wrote at least ten. The longest exchange had 41.

For a new task, start with an [opening prompt](prompt-patterns.md). For a correction, copy just the instruction in the box. Add any missing paths or constraints. The five-minute drills below each box show what to check.

---

## Which instruction fits your situation? { #quick-reference-cockpit-table }

Pick a situation below. The link takes you to a short instruction and a way to check the result.

| Situation | Instruction |
|---|---|
| A long chat is ending | [1. Prepare the next task](#1-one-big-prompt) |
| Reviews overlap | [2. Separate inspection from editing](#2-recon-then-synthesis) |
| Tests pass but the interface may fail | [3. Show the working interface](#3-forced-demo-trap) |
| One example is wrong | [4. Find related mistakes](#4-error-class-escalation) |
| Local work comes back as instructions | [5. Finish authorised work](#5-authority-flip) |
| Two fixes failed | [6. Get a fresh diagnosis](#6-fresh-eyes-escalation) |
| A draft piles up numbers | [7. Explain the decision](#7-editorial-snapback) |
| The script fails intermittently | [8. Test failure paths](#8-anti-brittleness-pass) |
| One test is slow | [9. Limit the change](#9-blast-radius-snapback) |
| The same error returns | [10. Prevent a recurrence](#10-upstream-immunity-capture) |
| A new session needs context | [11. Record what is verified](#11-consolidate-and-switch-mode) |
| Parallel work consumes quota | [12. Choose tools by task](#12-live-budget-steering) |
| You need a second opinion | [13. Ask without tool access](#13-zero-tool-consultant) |
| A usage limit is close | [14. Leave a restart point](#14-graceful-hold-line-wrap-up) |
| A diagnosis may bias the reviewer | [15. Pass on observations](#15-unbiased-raw-observations-dump) |
| The draft repeats itself | [16. Decide what to keep](#16-salvage-or-cut-editorial-prune) |

### How often each approach came up { #observed-frequency-in-the-129-session-corpus }

The first row means that 87 of the 566 messages concerned tool choice or usage limits. Those messages came from 46 separate conversations. The counts describe how one person worked. They don’t tell you which approach works best.

| What the developer asked for | Examples | Messages | Share of 566 | Conversations |
|---|---|---:|---:|---:|
| Choose a model to fit the task and the remaining budget | [12. Choose tools by task](#12-live-budget-steering){ .technique-link } | 87 | 15.4% | 46 |
| Show the result working | [3. Show the working interface](#3-forced-demo-trap){ .technique-link } | 79 | 14.0% | 61 |
| Finish work that was already authorised | [5. Finish authorised work](#5-authority-flip){ .technique-link } | 44 | 7.8% | 27 |
| Ask for a second check | [4. Find related mistakes](#4-error-class-escalation){ .technique-link }<br>[6. Get a fresh diagnosis](#6-fresh-eyes-escalation){ .technique-link } | 44 | 7.8% | 31 |
| Split the job and hand over the results | [1. Prepare the next task](#1-one-big-prompt){ .technique-link }<br>[2. Separate inspection from editing](#2-recon-then-synthesis){ .technique-link }<br>[11. Record what is verified](#11-consolidate-and-switch-mode){ .technique-link } | 41 | 7.2% | 22 |
| Correct a mistaken assumption | [4. Find related mistakes](#4-error-class-escalation){ .technique-link }<br>[9. Limit the change](#9-blast-radius-snapback){ .technique-link } | 38 | 6.7% | 27 |
| Prevent the same mistake next time | [10. Prevent a recurrence](#10-upstream-immunity-capture){ .technique-link } | 36 | 6.4% | 29 |
| Keep the author’s wording and intent | [7. Explain the decision](#7-editorial-snapback){ .technique-link } | 33 | 5.8% | 19 |
| Limit changes and check side effects | [8. Test failure paths](#8-anti-brittleness-pass){ .technique-link }<br>[9. Limit the change](#9-blast-radius-snapback){ .technique-link } | 29 | 5.1% | 20 |
| Look up a previous decision | [11. Record what is verified](#11-consolidate-and-switch-mode){ .technique-link } | 17 | 3.0% | 12 |

*I added [asking for advice without giving tool access](#13-zero-tool-consultant) and techniques 14–16 after this count. Their frequency is unknown.*

!!! info "What changed in a second sample of 966 messages?"
    The second sample covered 966 distinct messages with private details removed (474 Antigravity, 246 OpenCode, 222 Claude Code, 24 Codex). The median was 16 words and the mean 23. Of these prompts, 48.9% had at most 15 words and 72.4% at most 30. Examples 14–16 draw on this sample.

---

## The 16 Field Techniques

### 1. Prepare the next task { #1-one-big-prompt }

```text
Write a prompt for the next session. Name one improvement, the
editable files, exclusions and the commands that will prove it
works.
```

**5-Min Drill:** Point an agent at any repo for 2 minutes to inspect weak spots, then fire this move. Count how many exact file paths, non-goals, and verification commands it surfaces compared to a one-liner you would have typed. *Skip when* you have not verified the outgoing session's diagnosis against real code yet.

---

### 2. Separate inspection from editing { #2-recon-then-synthesis }

```text
Have one reader inspect each area without editing. Combine
duplicate findings and assign separate files to each writer
before any changes.
```

**5-Min Drill:** Spawn 3 read-only scouts (`links/docs`, `accessibility/UX`, `build/scripts`) capped at 150 words each on a medium repo, then feed only their summaries to one synthesizer to pick the top 3 fixes. *Skip for* single-file bugs.

---

### 3. Show the working interface { #3-forced-demo-trap }

```text
Record the main tasks on phone and desktop with sample data.
Watch the recording and report any step you cannot complete.
```

**5-Min Drill:** Ask an agent to build a small responsive card grid, wait for "done," then fire this move requiring desktop and mobile screenshots inspected by the agent itself. *Skip for* headless libraries where a CLI replay is the real primary journey.

---

### 4. Find related mistakes { #4-error-class-escalation }

```text
List the kinds of mistakes we found. Check every document for
related cases. Report proposed fixes and examples that should
stay unchanged.
```

**Five minutes, five documents.** The current command uses `--output`, the only heading is `#install` and the button reads `Export`. A is the first reported error. Which other instructions need fixing?

- A · Setup — run `tool --out`.
- B · Quick start — use `--out` and see `#setup`.
- C · History — “Version 1 used `--out`.”
- D · Help — click `Download` and see `#install`.
- E · Example — use `--output` and click `Export`.

??? note "Answer key"
    Fix the flags in A and B, the link in B and the button name in D. Score three additional defects beyond A. Count false alarms separately for changing the quotation in C, the link in D or either correct instruction in E. A perfect sweep finds 3 of 3 and flags 0 of 4 valid cases.

---

### 5. Finish authorised work { #5-authority-flip }

```text
Run the agreed reversible local edits and checks yourself. Report
the results. Keep all existing limits on publishing, sending and
deleting.
```

See [Safety Boundaries](../safety/boundaries.md).

**5-Min Drill:** Ask an agent to configure a local Git pre-commit check; if it hands you commands to run manually, fire this move and compare time to a verified working setup. *Skip for* production deploys, public pushes, or outbound messages.

---

### 6. Get a fresh diagnosis { #6-fresh-eyes-escalation }

```text
Stop editing. Give a fresh reviewer only the failing command,
shareable output and relevant files. Ask what test would
distinguish the possible causes.
```

**5-Min Drill:** Seed a chat with a plausible wrong hypothesis, watch it loop, then pass only the error trace and source path to a fresh session and compare accuracy. *Skip on* Turn 1 or obvious typos.

---

### 7. Explain the decision { #7-editorial-snapback }

```text
Replace slogans with the decision each number helps a reader
make. Keep the evidence and flag figures that need context.
```

**5-Min Drill:** Circle every contrast cliché and unmotivated metric in a 200-word draft README, apply this move, and read both versions aloud. *Skip for* legal notices or strict API reference tables.

---

### 8. Test failure paths { #8-anti-brittleness-pass }

```text
Find fixed delays, unchecked exits and silent fallbacks. Wait for
a specific event with a timeout. Test the failure path.
```

**5-Min Drill:** Give an agent a fragile 40-line script with `sleep 2` and unchecked exit codes, fire this move, and inspect the failure-handling diff. *Skip for* microsecond hot loops.

---

### 9. Limit the change { #9-blast-radius-snapback }

```text
Edit only tests/test_export.py. Leave pytest.ini and
tests/conftest.py unchanged. Run the export test and show the
changed paths.
```

**Check.** Run `python -m pytest tests/test_export.py` before and after the edit. Compare `git diff --name-only` with the initial state. The original failure must disappear without weakening the assertion or changing either shared file.

---

### 10. Prevent a recurrence { #10-upstream-immunity-capture }

```text
Fix this case. Add a reusable check for the same mistake and show
it catching a broken example while accepting a valid one.
```

**5-Min Drill:** Pick one mistake an AI made twice this week (unclosed stdin, invented flags, broken relative links) and have it write a 15-line checker script plus smoke test. *Skip for* throwaway prototypes.

---

### 11. Record what is verified { #11-consolidate-and-switch-mode }

```text
Save verified results, open questions, file paths and the next
command in HANDOFF.md. Ask the next reviewer to check them
against the files.
```

See [Failure Mode #1](agent-failure-modes.md#1-the-1531m-token-context-resending-trap).

**Five-minute check.** After three turns, open a fresh session with only `HANDOFF.md`. Can it identify the next command and one issue that remains untested?

---

### 12. Choose tools by task { #12-live-budget-steering }

```text
Check remaining quota. Use scripts for inventories, a small model
for drafts and a stronger reviewer for decisions that need
judgment.
```

See [Failure Mode #2](agent-failure-modes.md#2-the-11-fork-70-minute-quota-burn).

**5-Min Drill:** Split a 3-step job (link scan, draft fixes, homepage tone review) across a Python script, a cheap worker, and a frontier model, then estimate token savings. *Skip for* one-turn questions.

---

### 13. Ask without tool access { #13-zero-tool-consultant }

```text
Using only the supplied brief, compare the three options. State
assumptions, name a risk for each and propose a local test.
```

**Setup.** Prepare a shareable brief of up to 400 words with constraints, measurements and three options. Remove private names, paths and secrets. Use a session with tools disabled. An empty directory alone cannot enforce that. The reported 15–30 tool calls and 15–30% quota use describe a different setup. Three brief-only consultations together used about 1% of each measured five-hour and weekly window (8,500–9,000 tokens per call).

See [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md#the-zero-tool-frontier-consultant-pattern).

**Five-minute check.** Write a 250-word brief about a fictional project. Check three recommendations against its files and tests. Which are supported, contradicted or still untested?

---

### 14. Leave a restart point { #14-graceful-hold-line-wrap-up }

```text
Start no new work. Check the current edit, preserve unfinished
changes and record the next command and remaining files.
```

**Check.** Simulate the example 90% threshold during a three-file change. Can another session resume from the recorded command and distinguish tested files from unfinished ones?

---

### 15. Pass on observations { #15-unbiased-raw-observations-dump }

```text
Save the command, file paths, expected result, exact error and
timing. Omit theories, suggested fixes and earlier conclusions.
```

**Try rewriting “The cache is broken.”** A useful handoff reads “`python -m pytest tests/test_export.py` failed twice in 30 seconds. Expected 3 rows, got 2.” The next reviewer can test the cache or another explanation.

---

### 16. Decide what to keep { #16-salvage-or-cut-editorial-prune }

```text
Score sections for reader value. Keep eight or above, suggest one
repair for seven and list lower scores for possible removal.
Leave the draft intact.
```

**5-Min Drill:** Run this move on a 1,500-word draft guide or README and inspect the `< 7/10` cut list. Measure how much shorter and clearer the page becomes when you delete the cut items instead of rewriting them. *Skip for* compliance docs or API references where every field must remain documented.

---

## Failure Modes and Honest Limits

A short instruction depends on shared context. If paths, permissions or success criteria are missing, supply them. On long tasks, record them in a file. Verify the actual result even when a reply sounds confident.

## Further Reading

- [Copy-Paste Prompt Patterns](prompt-patterns.md): formal Turn-0 contracts, subagent briefs, and before/after diffs.
- [Seven Real AI Agent Failure Modes](agent-failure-modes.md): measured postmortems behind session resets, blind verifiers, and anti-red-tape rules.
- [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md#the-zero-tool-frontier-consultant-pattern): 4-lane routing and zero-tool consultation workflow.
- [Classroom AI Toolkit](../teaching/classroom-ai-toolkit.md) and [Hands-On Labs & Checklists](../teaching/hands-on-labs-and-checklists.md): classroom drills and pre-session checklists.
- [Wave Orchestration](../workflows/wave-orchestration.md): coordinating parallel read-only scouts and disjoint write worktrees.

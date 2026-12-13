# Appendix C — Cognitive Debt Repayment Plan

**Cross-references:** [Chapter 3 (The Half-Sleep)](part-1-diagnosis.md#chapter-3-the-half-sleep), [Chapter 11 (The Map)](part-3-practical-core.md#chapter-11-the-map), [Chapter 13 (Verification)](part-3-practical-core.md#chapter-13-verification) · **Live companion:** [FSRS-5 Readiness Visualizer](../interactive/fsrs-readiness-visualizer.md)

**Purpose:** A diagnostic and repayment system for when output has outrun understanding.
**Use case:** Personal audit, workshop exercise, team retrospective, onboarding protocol.

---

## C.1 What Is Cognitive Debt?

Cognitive debt is the gap between what you can produce and what you actually understand. It accrues when AI-generated output outruns your comprehension with no plan to close the gap.

**It is NOT created every time you use AI.** It is created when you ship, submit, or act on output you could not reproduce, defend, or fix if the AI disappeared.

Like financial debt, small amounts are manageable. Large amounts compound silently. Unlike financial debt, cognitive debt has no monthly statement — you must audit yourself.

**Sources of debt (see Chapter 3 — The Half-Sleep):**

| Source | Example |
|--------|---------|
| Acceptance without comprehension | Shipping code that works but you cannot trace line-by-line |
| Map degradation | Forgetting how to do manually what you once did expertly |
| Verification decay | Spot-checks becoming rubber stamps over time |
| Context-bound understanding | Able to use the solution in one setting, unable to adapt it |
| Skill atrophy through delegation | Core capability delegated so long it requires rebuild |

---

## C.2 Cognitive Debt Identification Worksheet

**Instructions:** Answer each question honestly. Score each 0–4.

| Score | Meaning |
|-------|---------|
| 0 | Never — this does not describe me |
| 1 | Rarely — happened once or twice in the past month |
| 2 | Sometimes — happens a few times per month |
| 3 | Often — happens weekly or more |
| 4 | Frequently — happens multiple times per week; this is my norm |

---

### Section A — Production-Understanding Gap

| # | Question | Score (0–4) |
|---|----------|-------------|
| 1 | I have submitted work where I could not explain a significant portion of the output. | ____ |
| 2 | I have presented a solution that worked but I did not understand why it worked. | ____ |
| 3 | I have fixed a problem by regenerating AI output rather than understanding the root cause. | ____ |
| 4 | I have recommended an approach to a colleague based on AI output I had not fully evaluated. | ____ |
| 5 | I have made a decision using AI-generated analysis that I could not independently verify. | ____ |

**Section A subtotal:** ____ / 20

---

### Section B — Map Degradation

*(Chapter 11 — The Map: your internal model of quality, failure modes, hidden risks, and verification methods)*

| # | Question | Score (0–4) |
|---|----------|-------------|
| 6 | I used to be able to do this task manually; now I rely on AI without trying first. | ____ |
| 7 | When AI gives me output, I no longer mentally simulate what I would have done differently. | ____ |
| 8 | I skip reading the full output and jump to the conclusion or summary. | ____ |
| 9 | I have stopped reading the sources AI cites; I trust the synthesis is sufficient. | ____ |
| 10 | I cannot articulate the trade-offs between the approach AI chose and the alternatives it rejected. | ____ |

**Section B subtotal:** ____ / 20

---

### Section C — Verification Decay

*(Chapter 13 — Verification: the discipline of confirming that what you received is what you need)*

| # | Question | Score (0–4) |
|---|----------|-------------|
| 11 | My verification has become "it looks right" rather than "I checked it." | ____ |
| 12 | I accept AI output faster now than I did six months ago for the same type of task. | ____ |
| 13 | I no longer test edge cases; I assume the AI handled them. | ____ |
| 14 | I have shipped code, content, or analysis that had errors I would have caught a year ago. | ____ |
| 15 | When AI output contains an error, I am surprised — I had stopped expecting errors. | ____ |

**Section C subtotal:** ____ / 20

---

### Scoring Interpretation

| Total Score | Severity | Action Required |
|-------------|----------|-----------------|
| **0–5** | Low debt. Normal AI-assisted work. | Maintain practices. Re-assess quarterly. |
| **6–15** | Moderate debt. Specific gaps exist. | Targeted repayment: pick 2–3 questions you scored highest on and apply matching repayment method (Section C.3). |
| **16–30** | Significant debt. Understanding erosion underway. | Immediate repayment plan: block time this week. Apply all five methods to your top 3 risk areas. |
| **31–60** | Severe debt. Professional and learning damage likely. | Emergency intervention: stop delegating affected tasks. Manual rebuild required. Seek peer review or mentorship. |

**My score: ** _______ / 60  **Severity level: **_______________________

**Highest-scoring questions (my priority debts):**

1. Question # ____ (score: ____) — _________________________________________
2. Question # ____ (score: ____) — _________________________________________
3. Question # ____ (score: ____) — _________________________________________

---

## C.3 The Five Repayment Methods

Each method repairs a different type of debt. Match the method to the gap.

| Method | Best For | Time | Debt Type Addressed |
|--------|----------|------|---------------------|
| **EXPLAIN** | Output accepted without understanding | 30–90 min | Production gap |
| **TEST** | Verification decay; stopped finding errors | 45–120 min | Verification decay |
| **TEACH** | Professional knowledge feels borrowed, not owned | 2 × 30 min | Production gap + Map degradation |
| **TRANSFER** | Understanding trapped in one context | 60–180 min | Context-bound understanding |
| **RECONSTRUCT** | Map degraded; manual capability lost | 2–6 hours | Severe Map degradation |

---

### Method 1: EXPLAIN — The Feynman Protocol

**Use when:** You used output you could not explain; you accepted synthesis without comprehension.

**Goal:** Rebuild the Map by forcing explanation from scratch.

**Protocol:**

1. Select one piece of AI output you have used but could not fully explain.
2. Without looking at the output, write an explanation of what it does and why — as if teaching a bright 12-year-old.
3. Where you get stuck, mark the spot. That is your debt.
4. Return to the AI output. Trace through each stuck point — line by line, step by step.
5. Reconstruct the logic yourself with AI as tutor, not as source.
6. Explain it again from blank paper. Repeat until you can teach it without notes.

**Verification:** Can you explain it to a peer who asks "why?" three times?

**This week I will EXPLAIN:** _____________________________________________

**Scheduled for:** __________________ **Completed:** [ ]

---

### Method 2: TEST — The Stress-Test Protocol

**Use when:** You trust AI output too much; you have stopped finding errors; verification has decayed.

**Goal:** Restore verification discipline by deliberately breaking things.

**Protocol:**

1. Take recent AI output you accepted without deep review (code, analysis, content, config).
2. Deliberately try to break it. Ask:
   - What if the input is malformed?
   - What if the edge case is extreme?
   - What if the core assumption is wrong?
3. Run the actual tests. Do not just think about them — execute them.
4. For each error found: trace the root cause yourself before asking AI to fix it.
5. Document the failure modes you discovered. Add them to your personal Map.
6. Build one test case the AI did not generate. Make it part of your ongoing verification.

**Verification:** Can you list 3 ways this output could fail and how you would detect each?

**This week I will TEST:** ________________________________________________

**Scheduled for:** __________________ **Completed:** [ ]

---

### Method 3: TEACH — The Peer-Teaching Protocol

**Use when:** You need to externalize and solidify understanding of AI-assisted work.

**Goal:** Convert borrowed knowledge into owned knowledge through teaching.

**Protocol:**

1. Schedule 30 minutes with a colleague, student, or peer.
2. Teach them the task — the full task, not just the AI output — using a fresh example they choose (not the one AI already solved).
3. Let them ask questions. Every question you struggle to answer is a debt point.
4. After the session, revisit those debt points with AI as tutor.
5. Schedule a follow-up where you teach the same topic to someone else.
6. Iterate until the topic feels owned, not borrowed.

**Verification:** Can someone learn this from you without using the AI that generated your original output?

**This week I will TEACH:** _______________________________________________

**To whom:** _________________________ **Scheduled for:** __________________ **Completed:** [ ]

---

### Method 4: TRANSFER — The Context-Shift Protocol

**Use when:** You understand the output in one context but could not adapt it to a new situation.

**Goal:** Convert context-bound understanding into general, transferable knowledge.

**Protocol:**

1. Take something AI helped you produce (analysis, design, solution, argument).
2. Change ONE significant variable: different industry, different scale, different constraint, different audience.
3. Adapt the solution to the new context WITHOUT regenerating from scratch.
4. Where you get stuck, you have context-bound understanding. That is debt.
5. Work through the stuck points manually, with AI as consultant, not generator.
6. Document the transfer principles: what transferred directly, what had to change, and why.

**Verification:** Can you apply this knowledge to a situation the AI has never seen?

**This week I will TRANSFER:** ____________________________________________

**New context I will apply it to:** ________________________________________

**Scheduled for:** __________________ **Completed:** [ ]

---

### Method 5: RECONSTRUCT — The Blank-Slate Protocol

**Use when:** Your Map has degraded significantly; you used to know this but have lost it to delegation.

**Goal:** Rebuild manual capability for a Core skill.

**Protocol:**

1. Choose a task you once did manually but now delegate entirely.
2. Do it manually. No AI. No notes. No references. From memory and reasoning alone.
3. Where you get stuck — and you will — mark the gap.
4. Only after exhausting your own knowledge, consult resources (documentation, textbooks, your old notes — not AI first).
5. Then use AI as tutor to fill the specific gaps you identified.
6. Do the task again manually. Repeat until you can do it start to finish.
7. Re-integrate AI at a lower delegation stage (Stage 1 or 2, not 3+). See Appendix B.

**Verification:** Can you perform this task in an environment with no AI access?

**This week I will RECONSTRUCT:** _________________________________________

**Scheduled for:** __________________ **Completed:** [ ]

---

## C.4 Monthly Tracking Template

**Instructions:** Photocopy this page at the start of each month. Review weekly. Keep completed sheets to track trends.

```
COGNITIVE DEBT REPAYMENT LOG — Month: _______________ Year: _______________

DEBT ITEMS IDENTIFIED (from worksheet or early warning signs):

Item 1: _________________________________________________________________
Repayment method: [ ] EXPLAIN  [ ] TEST  [ ] TEACH  [ ] TRANSFER  [ ] RECONSTRUCT
Time scheduled: ___________  Date completed: ___________  [ ]
Verification result: ____________________________________________________

Item 2: _________________________________________________________________
Repayment method: [ ] EXPLAIN  [ ] TEST  [ ] TEACH  [ ] TRANSFER  [ ] RECONSTRUCT
Time scheduled: ___________  Date completed: ___________  [ ]
Verification result: ____________________________________________________

Item 3: _________________________________________________________________
Repayment method: [ ] EXPLAIN  [ ] TEST  [ ] TEACH  [ ] TRANSFER  [ ] RECONSTRUCT
Time scheduled: ___________  Date completed: ___________  [ ]
Verification result: ____________________________________________________
```

### Weekly Prevention Checklist

| # | Prevention Action | W1 | W2 | W3 | W4 |
|---|-------------------|----|----|----|----|
| 1 | One manual execution of a Core task (no AI) | [ ] | [ ] | [ ] | [ ] |
| 2 | One peer-teaching session on an AI-assisted topic | [ ] | [ ] | [ ] | [ ] |
| 3 | One stress-test of accepted AI output | [ ] | [ ] | [ ] | [ ] |
| 4 | One context-shift exercise (apply knowledge to new situation) | [ ] | [ ] | [ ] | [ ] |
| 5 | Re-took Identification Worksheet (score: ____ / 60) | [ ] | [ ] | [ ] | [ ] |

### End-of-Month Review

| Metric | Value |
|--------|-------|
| Debt items identified this month | _______ |
| Debt items fully repaid | _______ |
| New debts prevented (caught before shipping) | _______ |
| Net debt trend | [ ] Decreasing  [ ] Stable  [ ] Increasing |
| Re-take worksheet score | _______ / 60 (was: _______ / 60) |

**What worked this month:** _______________________________________________

**What I will change next month:** ________________________________________

**One priority debt for next month:** ______________________________________

---

## C.5 Early Warning Signs — Cognitive Debt Accumulation

These signs appear before the debt becomes critical. Spot them early. Act immediately.

| # | Warning Sign | Severity | Immediate Action |
|---|-------------|----------|-----------------|
| 1 | You accepted output you could not explain. | Medium | Apply EXPLAIN within 24 hours. |
| 2 | You shipped work containing an error you would have caught a year ago. | High | Apply TEST this week. Audit other recent output. |
| 3 | You recommended something to a colleague based on AI output you had not verified. | High | Contact colleague. Acknowledge uncertainty. Verify together. |
| 4 | You cannot do a task manually that you used to do easily. | Critical | Apply RECONSTRUCT. Block 2–4 hours this week. |
| 5 | You feel surprised when AI makes an error. | Medium | Apply TEST. Your expectations are miscalibrated. (Ch 13 — Verification) |
| 6 | You skip reading AI output before using it. | High | Switch to Co-Do (Stage 2) for this task until discipline returns. (Appendix B) |
| 7 | You cannot teach a topic you present as expertise. | Critical | Apply EXPLAIN first, then TEACH. Do not teach borrowed knowledge. |
| 8 | Your verification time per output has dropped to near-zero. | High | Reinstate sampling-based verification. Add random deep audits. |
| 9 | You are delegating tasks that define your professional value. | Critical | Immediate halt. Move to Stage 6 (Conscious Refusal) for these tasks. |
| 10 | You feel anxiety when thinking about doing a task without AI. | Medium | This is a signal, not weakness. Apply RECONSTRUCT gradually. (Ch 3 — The Half-Sleep) |

### Personal Early Warning Sign Tracker

**Check any you have experienced in the past 30 days:**

- [ ] #1 — Accepted without understanding
- [ ] #2 — Shipped an error I should have caught
- [ ] #3 — Recommended unverified output
- [ ] #4 — Cannot do a former manual task
- [ ] #5 — Surprised by AI error
- [ ] #6 — Skip reading AI output
- [ ] #7 — Cannot teach an expertise topic
- [ ] #8 — Near-zero verification time
- [ ] #9 — Delegating Core value tasks
- [ ] #10 — Anxiety about manual work

**Count checked:** ____ / 10

| Count | Status | Action |
|-------|--------|--------|
| 0–1 | Healthy | Continue current practices. |
| 2–3 | Caution | Apply targeted repayment this week. Re-assess in 14 days. |
| 4–6 | Warning | Full repayment plan required. Block calendar time. Reduce delegation. |
| 7–10 | Critical | Emergency rebuild. Stop delegating. Seek peer support. Apply RECONSTRUCT to every Core skill. |

**My status:** _______________________

---

## C.6 Quick-Reference: Repayment Method Selector

Use this flowchart to choose your method in 10 seconds.

```
I have cognitive debt. Which method do I use?
|
+-- "I used output I couldn't explain" --------> EXPLAIN (Method 1)
|
+-- "I stopped finding errors in AI output" ---> TEST (Method 2)
|
+-- "I can't teach this though I present it" --> TEACH (Method 3)
|
+-- "I understand it here but not elsewhere" --> TRANSFER (Method 4)
|
+-- "I used to know this but I've lost it" ----> RECONSTRUCT (Method 5)
|
+-- Multiple apply? ---------------------------> Start with EXPLAIN,
                                                 then most specific method
```

---

## C.7 Organizational Cognitive Debt Audit

For teams and organizations. Use in retrospectives, quarterly reviews, or compliance audits.

| # | Audit Question | Red Flag Threshold | Your Result |
|---|---------------|-------------------|-------------|
| 1 | What % of AI-assisted output is reviewed by someone who could reproduce it? | < 50% | ____% |
| 2 | How many critical processes have ≥2 people who understand them end-to-end? | < 2 people | ____ |
| 3 | If AI tools fail, how long until a human can take over effectively? | > 4 hours | ____ hrs |
| 4 | What % of AI-assisted decisions are documented with human reasoning? | < 30% | ____% |
| 5 | How often do you test AI output against reality (not just expectations)? | < monthly | _______ |
| 6 | Do you have a list of Core capabilities that must be preserved manually? | No list = risk | [ ] Yes [ ] No |

**Red flags triggered:** ____ / 6

**Priority action for team:** _____________________________________________

---

*Appendix C — Cognitive Debt Repayment Plan  |  From The Last Light*
*Photocopy the worksheet (Section C.2), tracking template (Section C.4), and warning sign tracker (Section C.5) for ongoing use.*

!!! tip "Put this into practice" {: .book-practice }
    - **Track durable recall without cramming:** Model your retention curve in the [FSRS-5 Readiness Visualizer](../interactive/fsrs-readiness-visualizer.md) or run [StudyState](../workflows/studystate.md).
    - **Rebuild verification depth:** Test whether your checks catch injected defects in [Would Your Tests Catch This?](../interactive/mutation-testing-lab.md).
    - **Next in the toolkit:** [Appendix D — Insight-Proof Classroom Toolkit](appendix-d-classroom-toolkit.md) · [Book Overview](index.md).

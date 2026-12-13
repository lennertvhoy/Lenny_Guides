# Appendix A — Conscious Delegation Decision Tree

**Cross-references:** [Chapter 9 (Conscious Delegation)](part-3-practical-core.md#chapter-9-conscious-delegation), [Chapter 10 (Cost of Refusal)](part-3-practical-core.md#chapter-10-the-cost-of-refusal), [Chapter 11 (The Map)](part-3-practical-core.md#chapter-11-the-map), [Chapter 13 (Verification)](part-3-practical-core.md#chapter-13-verification) · **Live companion:** [Delegation & Compute Router](../interactive/delegation-router.md)

---

## How to Use This Appendix

1. Pick a task you are considering delegating to AI.
2. Walk through the decision tree below in order.
3. Do not skip questions. Each question filters out a delegation mode that would harm you.
4. Record your decision and the date. Revisit the same task quarterly — tasks migrate categories as your Map deepens or your role changes.

---

## A.1 Quick-Reference Flowchart

```
START: I have a task. Should I use AI?
|
+-- [Q1] Is the task bound by law, ethics, or safety to require human judgment?
|   |-- YES --> REFUSE ENTIRELY (Red-Zone Task)
|   +-- NO  --> [Q2]
|
+-- [Q2] Do I have a working "Map" for this task?
|   |   (Can I define quality, spot failure, and verify without AI?)
|   |
|   |-- NO  --> DO IT YOURSELF (AI as tutor only)
|   +-- YES --> [Q3]
|
+-- [Q3] Is the task Core, Supervisory, or Disposable?
|   |
|   +-- CORE      --> [Q3a] Does AI use erode a capacity I must preserve?
|   |   |-- YES --> DO IT YOURSELF (AI as sparring partner)
|   |   +-- NO  --> CO-DO WITH AI (You drive; AI assists)
|   |
|   +-- SUPERVISORY --> [Q4]
|   +-- DISPOSABLE  --> DELEGATE TO AI (SUPERVISE) + Auto verification
|
+-- [Q4] Can I verify AI output faster than doing it myself?
|   |-- YES --> DELEGATE TO AI (SUPERVISE) + Your verification protocol
|   +-- NO  --> CO-DO WITH AI (Split work; verify as you go)
```

---

## A.2 The Five Delegation Modes

| Mode | When to Use | Human Role | AI Role | Verification |
|------|-------------|------------|---------|-------------|
| **DIY** | Building the Map; Core skill preservation; Map absent; Learning phase | Full execution + judgment | Tutor or sparring partner only | Self-check; teach it to someone else |
| **Co-Do** | Complex Core tasks; creative work; problem-solving; verification ≈ execution cost | Drives process; makes key decisions; reviews/corrects | Generates options, drafts, alternatives; surfaces edge cases | Real-time: every AI contribution checked before adoption |
| **Delegate (Supervise)** | Supervisory tasks with clear criteria; repeatable workflows | Define task; set criteria; spot-check; handle exceptions | Executes; iterates on feedback; produces drafts | Sampling (10-20%) + exception review + monthly deep audit |
| **Delegate (Verify)** | Disposable tasks; high-volume, low-risk output | Design verification protocol; verify samples; monitor for drift | Produces output at scale; accepts verification rules | Automated checks + spot human review + statistical sampling |
| **Refuse** | Red-Zone tasks; policy/ethics/safety violations; Map so absent that delegation = gambling | Full human ownership | Not used | N/A |

---

## A.3 Decision Criteria at Each Branch

### Q1: Red-Zone Check — Is This Task Legally, Ethically, or Safety-Critical?

**If YES to any below → REFUSE AI DELEGATION ENTIRELY**

| Red-Zone Category | Examples | Core Principle |
|-------------------|----------|----------------|
| Criminal justice | Sentencing, parole, evidence evaluation | Irreversible harm; due process requires human judgment |
| Medical diagnosis/treatment | Primary diagnosis, treatment selection, dosing | Life-or-death stakes; human must decide |
| Mental health crisis | Suicide risk assessment, crisis intervention | Simulation ≠ empathy; lethality of error |
| Voting/elections | Ballot counting, voter eligibility, certification | Democratic legitimacy requires transparent human process |
| Legal liability | Court decisions, liability assignment | Accountability chain requires named human judgment |
| Safety-critical sign-off | Bridge design, aircraft control, medical device firmware | Catastrophic failure mode; regulatory human certification required |
| Child welfare | Removal from home, custody, abuse assessment | Irreversible trauma; bias in training data |

**Yellow-Zone Tasks — Proceed only with heightened supervision:**

| Task | Required Mode | Extra Safeguards |
|------|--------------|-------------------|
| Hiring decisions | Co-Do (AI screens; human decides) | Bias audit; structured interviews; diverse review panel |
| Financial advice to individuals | Co-Do + compliance review | Regulatory check; suitability assessment; documentation |
| News/journalism | Co-Do (AI drafts; journalist verifies) | Source verification; original reporting; editorial oversight |
| Academic grading | Supervised (AI assists only) | Human final grade; oral follow-up; plagiarism check |
| Public policy drafting | Co-Do + multi-stakeholder review | Impact assessment; equity audit; public comment period |

---

### Q2: Map Check — Do I Have the Map?

**The Map = your internal model of what quality looks like, what failure looks like, what risks are hidden, and how to verify without AI.**

Answer each question. All five must be YES to proceed past this gate.

| # | Map Test Question | If NO → |
|---|-------------------|---------|
| 1 | Can I describe what "good" looks like in 2 sentences? | DIY. Build the Map first. |
| 2 | Can I identify 3 common failure modes? | DIY. Build the Map first. |
| 3 | Have I done this task manually at least 5 times? | DIY. Build the Map first. |
| 4 | Can I spot an AI error without consulting another source? | DIY. Build the Map first. |
| 5 | Would I stake my professional reputation on my ability to verify AI output here? | DIY. Build the Map first. |

**Why this matters:** Delegating without the Map is not delegation. It is gambling. The Map is what protects you when the AI is wrong. If you cannot spot the error, you will ship it.

**Building the Map (if you answered NO to any test):**
1. Do the task yourself. No AI. Full manual execution.
2. Document what "good" looks like — write it down.
3. List 3 things that could go wrong and how you would catch each.
4. Do the task again manually. Refine your quality definition.
5. Only after 5 repetitions: re-run Q2.

---

### Q3: Core/Supervisory/Disposable Classification

Use this test to classify the task. Classification determines delegation mode.

| Classification | Test Question | Delegation Path |
|----------------|---------------|-----------------|
| **Core** | "If I stopped doing this myself, would my employer/client notice a loss of unique value?" | → Q3a |
| **Supervisory** | "Can AI produce a first draft, but only I can evaluate which draft is right?" | → Q4 |
| **Disposable** | "If this disappeared entirely, would my professional capability decrease?" | → Delegate (Supervise) + auto verification |

**Q3a: Core Task Follow-Up — Does AI use erode a capacity I must preserve?**

| # | Preservation Test | If YES → | If NO → |
|---|-------------------|----------|---------|
| 1 | If I delegate this for 6 months, will my judgment in this domain degrade? | DIY (AI as sparring partner only) | Co-Do with AI |
| 2 | Is this task the source of insights that transfer to other work I do? | DIY (AI as sparring partner only) | Co-Do with AI |
| 3 | Would I be embarrassed or unable to explain my reasoning if challenged? | DIY (AI as sparring partner only) | Co-Do with AI |
| 4 | Does doing this task build a skill my career trajectory depends on? | DIY (AI as sparring partner only) | Co-Do with AI |

---

### Q4: Verification Cost vs. Execution Cost

For Supervisory tasks only. This determines whether you Co-Do or Delegate with supervision.

| Scenario | Delegation Mode | Rationale |
|----------|----------------|-----------|
| I can verify faster than doing it myself | **Delegate (Supervise)** | Net time saved; quality preserved |
| Verification takes roughly as long as doing it | **Co-Do with AI** | Split effort; retain judgment; build efficiency |
| I cannot verify without essentially redoing the work | **DIY** (until Map improves) | Delegation here is gambling |

**How to estimate verification cost:**
1. Generate one sample output using AI.
2. Time how long it takes you to verify it thoroughly (spot errors, check facts, assess quality).
3. Time how long it takes you to produce equivalent output yourself.
4. Compare. If verification ≤ 40% of execution time, Delegate (Supervise). Otherwise, Co-Do.

---

## A.4 Red Flags — When to Pause and Reassess

These signals indicate your delegation decision is drifting. When you see one, stop and re-run the decision tree.

| Red Flag | Meaning | Action |
|----------|---------|--------|
| Accepted AI output you didn't fully understand | Cognitive debt accumulating | Stop. Explain the output in your own words before proceeding. |
| Delegated a task you couldn't describe to someone else | Map absent or degraded | Rebuild Map. Do the task manually next time. |
| Verification became a rubber stamp | Supervision decay | Switch to Co-Do mode for 2 weeks. Rebuild discipline. |
| Delegating tasks that used to be Core | Skill migration downward | Pause delegation. Do the Core task manually for one cycle. |
| Can't explain WHY the AI got it right (or wrong) | Understanding gap | Use Explain repayment method (Appendix C). |
| Task changed subtly but delegation pattern didn't | Context drift | Re-run this decision tree. Task may have migrated categories. |
| Delegating because you're bored, not because it's efficient | Aversion migration | Boredom in Core work signals a problem with the work, not the tool. Address the work. |
| Supervising so many AI tasks you're stretched thin | Supervision overload | Reduce delegation scope. Increase Co-Do. Or delegate verification itself (if Disposable). |
| Output quality has declined over time without you noticing | Drift blindness | Apply Test repayment method (Appendix C). Audit recent outputs. |
| You feel anxiety at the idea of doing this task without AI | Over-dependence signal | This is data, not weakness. Apply Reconstruct method (Appendix C). |

---

## A.5 Practical Examples — Walking Through the Tree

### Example 1: Writing a Client Proposal

| Step | Question | Answer | Result |
|------|----------|--------|--------|
| Q1 | Is this Red-Zone? | No — not legally/safety bound | → Q2 |
| Q2 | Do I have the Map? | Yes — I know what wins proposals | → Q3 |
| Q3 | Core/Supervisory/Disposable? | Core — this defines my value | → Q3a |
| Q3a | Does AI erode a needed capacity? | Yes — persuasive reasoning is my edge | **→ DIY with AI as sparring partner** |

**Final decision:** Write the proposal myself. Use AI to stress-test arguments, find weaknesses, generate counterpoints. Do not let AI draft the core narrative.

---

### Example 2: Summarizing 50 Research Papers

| Step | Question | Answer | Result |
|------|----------|--------|--------|
| Q1 | Is this Red-Zone? | No | → Q2 |
| Q2 | Do I have the Map? | Yes — I know this literature | → Q3 |
| Q3 | Classification? | Supervisory — AI can read faster, but I judge what matters | → Q4 |
| Q4 | Verify faster than doing? | Yes — verification is spot-checking, not re-reading | **→ Delegate (Supervise)** |

**Final decision:** AI generates summaries. I define criteria (what to extract, what to flag). I spot-check 15% deeply. I handle anomalies. Monthly audit: read one full paper against its summary.

---

### Example 3: Recommending a Medication to a Patient

| Step | Question | Answer | Result |
|------|----------|--------|--------|
| Q1 | Is this Red-Zone? | Yes — medical treatment selection | **→ REFUSE ENTIRELY** |

**Final decision:** AI may provide information about drug interactions and dosing guidelines. Human clinician makes the recommendation. Accountability chain ends with a named human.

---

### Example 4: Generating Weekly Status Reports

| Step | Question | Answer | Result |
|------|----------|--------|--------|
| Q1 | Is this Red-Zone? | No | → Q2 |
| Q2 | Do I have the Map? | Yes — I've written hundreds | → Q3 |
| Q3 | Classification? | Disposable — friction, not formation | **→ Delegate (Supervise) + auto verify** |

**Final decision:** AI generates from project data. Template enforces format. I review for 5 minutes before sending. Quarterly: does anyone read these? If not, cancel them.

---

### Example 5: Debugging a Complex System Failure

| Step | Question | Answer | Result |
|------|----------|--------|--------|
| Q1 | Is this Red-Zone? | No (unless safety-critical system) | → Q2 |
| Q2 | Do I have the Map? | Partial — I've debugged similar but not this exact failure | → Q2 |
| Q2 | Map sufficient? | No — failure mode is novel | **→ Co-Do with AI** |

**Final decision:** AI generates hypotheses and suggests diagnostic steps. I evaluate each hypothesis against my system knowledge. I run the tests. I decide which hypothesis to pursue. I document the root cause myself.

---

## A.6 Task Classification Worksheet

Use this for each recurring task you perform. Revisit quarterly.

| Task | Red-Zone? (Y/N) | Map Present? (Y/N) | Core / Supervisory / Disposable | Delegation Mode | Date | Review Date |
|------|-----------------|--------------------|-------------------------------|----------------|------|-------------|
| | | | | | | |
| | | | | | | |
| | | | | | | |
| | | | | | | |
| | | | | | | |

**Quarterly review questions:**
1. Has any task migrated from Core to Supervisory or Disposable? (Warning: skill erosion.)
2. Has any task migrated from Disposable to Core? (Your role may have evolved.)
3. Have any verification protocols become rubber stamps?
4. Are there tasks I should move to Stage 6 (Conscious Refusal) for a period?

---

## A.7 The "Cost of Refusal" Check

*(Cross-reference: Chapter 10)*

Refusing AI delegation has costs. Conscious refusal is principled; stubborn refusal is expensive. Check before you refuse:

| Refusal Type | Test | If YES → | If NO → |
|-------------|------|----------|---------|
| Is this refusal principled? | Can I articulate WHY this task must stay human? | Refuse. Document your reasoning. | Reconsider. "It feels wrong" is not a principle. |
| Is this refusal affordable? | Can I absorb the time/quality cost of doing this manually? | Refuse if principled. | Consider Co-Do as compromise. |
| Is this refusal strategic? | Does manual execution build a capacity I will need? | Refuse. This is investment, not cost. | Consider whether the capacity is worth the price. |
| Is this refusal performative? | Am I refusing to signal virtue rather than protect capability? | Do not refuse. Performative refusal wastes capacity on the wrong things. | N/A |

**Cost of Refusal Worksheet:**

| Task | Time cost of DIY | Quality cost of DIY | What I gain by refusing | Is the gain worth the cost? | Decision |
|------|------------------|---------------------|------------------------|---------------------------|----------|
| | | | | | |
| | | | | | |

---

## A.8 Wallet-Card Summary

Cut, fold, or screenshot this section. Keep it visible.

---

### CONSCIOUS DELEGATION — WALLET CARD

**RED ZONE → REFUSE**
- Criminal justice | Medical diagnosis | Mental health crisis
- Voting/elections | Legal liability | Safety-critical sign-off
- Child welfare

**NO MAP? → DO IT YOURSELF**
- Build the Map first. AI as tutor only.
- Test: Can I spot AI errors here without help?

**CORE TASK? → DIY or CO-DO**
- Preserve judgment. AI assists; you decide.
- Ask: Does delegating this erode a capacity I need?

**SUPERVISORY? → SUPERVISE + VERIFY**
- Define criteria. Spot-check 10-20%. Handle exceptions.
- Monthly deep audit on one item.

**DISPOSABLE? → DELEGATE + AUTO-VERIFY**
- Monitor for drift. Periodic audit.
- Ask: Does anyone even read this?

**RED FLAGS → PAUSE & RE-RUN**
- [ ] Accepted without understanding
- [ ] Can't explain why it's right
- [ ] Verification is rubber-stamp
- [ ] Delegating what used to be Core
- [ ] Boredom-driven delegation
- [ ] Supervision overload

**REFUSE ONLY IF:**
- [ ] Reason is principled (I can say why)
- [ ] Cost is affordable (I can absorb it)
- [ ] Gain is strategic (builds needed capacity)
- [ ] Not performative (not for signaling)

---

*Revisit this card monthly. Tasks migrate. Maps degrade. Red flags accumulate silently.*

!!! tip "Put this into practice" {: .book-practice }
    - **Run the live router:** Score a real task and copy a scoped worker brief in the [Delegation & Compute Router](../interactive/delegation-router.md).
    - **Read the field essay:** [Conscious Delegation](../essays/conscious-delegation.md) and [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md).
    - **Continue in the book:** [Appendix B — The Delegation Maturity Ladder](appendix-b-maturity-ladder.md) · [Book Overview & Tracks](index.md).

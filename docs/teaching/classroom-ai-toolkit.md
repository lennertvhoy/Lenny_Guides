---
title: Classroom AI Toolkit
description: Ready-to-use classroom exercises, oral checks, a 6-criterion grading rubric, peer-teaching prompts, and 3 AI-use policy templates for courses where AI is allowed.
---

# Classroom AI Toolkit

A student hands in a perfect solution. Change one number and ask what breaks. Their prediction tells you which part they understand and where to start the next lesson. Pick one of seven exercises, try a short oral check or adapt the marking rubric. You can start with pen and paper.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/classroom-ai-toolkit.mp3"
  data-key="lg-classroom-ai-toolkit"
  data-title="Practical Classroom Drills, Oral Checks and AI Policies"
  data-duration="314.39"
  data-chapters='[{"title":"Insight-Proof Assignments Without Banning AI","start":0.0,"end":117.66},{"title":"Short Oral Checks and the Six-Criterion Rubric","start":117.66,"end":224.78},{"title":"Choosing an AI Policy and Running Week One","start":224.78,"end":314.39}]'>
  <p class="lvh-audio-fallback">Audio companion: <a href="/Lenny_Guides/assets/audio/classroom-ai-toolkit.mp3">Download MP3</a> (enable JavaScript for chapter controls).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Read full audio transcript</summary>
  <h4>Insight-Proof Assignments Without Banning AI</h4>
  <p>Can you allow AI in a technical course without grading whoever writes the best prompt? Yes, by shifting graded work from static delivery to proof of understanding under changing constraints.</p>
  <p>That is the Insight-Proof Principle. AI excels at replication and clean synthesis, so static homework rewards blind delegation. AI cannot adapt an explanation live to a confused classmate or transfer an idea under a flipped constraint without starting over. Seven classroom exercises target those human skills directly.</p>
  <p>In Explain It Three Ways, students explain one concept to a twelve-year-old with no jargon, an expert peer with real limits, and a skeptic with three objections; surface copying yields three near-identical drafts. In Variable Swap, students solve a base problem with normal resources, then adapt their own solution closed-book when one constraint flips, like scaling load one hundred times. In Critique and Correct, students audit an AI-generated artifact holding four planted flaws, factual, logical, structural, and hidden bias, naming both what works and what AI missed.</p>
  <p>The remaining four are Teach the Back Row for live no-notes peer teaching, Failure Autopsy for tracing a broken artifact to root cause before revealing whether human or AI wrote it, the Blank Paper Protocol announced forty-eight hours ahead to guard core manual fluency, and Prompt Archaeology comparing minimal, structured, and adversarial prompts on one task to expose how framing shifts hallucinations.</p>
  <p>Takeaway: let AI help students study and draft, then grade adaptation, critique, and live explanation that a model cannot fake.</p>
  <h4>Short Oral Checks and the Six-Criterion Rubric</h4>
  <p>How do you catch over-delegation in five minutes without turning class into an interrogation? Pair short oral checks with a transparent six-criterion rubric.</p>
  <p>Four oral formats fit normal lab time. The Three-Why Drill takes three to five minutes: pick one decision in submitted work and ask why up to three times. Saying I chose a hash table because it is fast stays on the surface; explaining ten thousand exact user-ID lookups per second where range queries are not needed shows real trade-off grasp.</p>
  <p>Cold Adaptation transfers an explained principle to a new domain on the spot, like applying subscription pricing logic to a nonprofit clinic. Devil&#x27;s Advocate raises one factual, one logical, and one practical objection to test whether the student concedes real limits honestly. And the Walk-Through traces code or a router config step by step with sudden what-if probes, where saying I am not sure, here is how I would verify it counts as a strong answer.</p>
  <p>Grade AI-permitted work on six criteria scored one to four: Understanding, Defense, and Critical Evaluation at twenty percent each, Transfer and Metacognition at fifteen percent each, and Original Contribution at ten percent. Schedule this through a Process Portfolio across the term, or a Two-Stage Exam splitting credit fifty-fifty between an AI-permitted take-home project and a closed-book oral defense.</p>
  <p>Takeaway: five minutes of structured follow-up questions reveals more real learning than a ten-page take-home essay.</p>
  <h4>Choosing an AI Policy and Running Week One</h4>
  <p>What should go into your syllabus on day one so expectations stay unambiguous? Pick one of three policy templates instead of vague bans.</p>
  <p>Minimal High-Trust uses one rule: use AI to study, draft, or debug, provided you can explain, defend orally, and adapt everything you submit, backed by regular oral spot-checks. Moderate Traffic-Light tags tasks green where AI is encouraged, yellow where AI is allowed with a two-line disclosure note, and red with zero AI on oral checks, peer teaching, and blank-paper sessions. Comprehensive Institutional maps every assignment type into a formal permission table with a disclosure checkbox and explicit escalation rules for committee review.</p>
  <p>In week one, share the policy on day one and ask what edge cases are missing, model Explain It Three Ways yourself on day two, run Critique and Correct on day three, run a twenty-five-minute peer-teaching loop on day four, and hold a low-stakes practice oral check in week two so it feels like a technical conversation rather than a trap.</p>
  <p>Takeaway: set clear green, yellow, and red boundaries on day one, model the standard yourself, and check weekly that deep understanding with clunky prompts passes while clever prompting without understanding fails.</p>
</details>

## The Insight-Proof Principle

A classroom does not need to ban AI to protect real learning. It needs assignments where AI can assist with drafting or research, while the graded work requires understanding, adaptation, and live explanation that a model cannot fake for the student.

| # | Pillar | What it means |
|---|--------|---------------|
| 1 | Proof of process | How the student reasoned matters more than polished output. |
| 2 | Defense, not delivery | Students explain, justify, and adapt their work instead of only handing in files. |
| 3 | Transfer, not replication | Students apply a concept to a new constraint or context. |
| 4 | Peer teaching | Explaining a concept to a confused classmate exposes gaps written tests miss. |
| 5 | Metacognitive reflection | Students name what changed in their mental model and where they got stuck. |

A language model can draft or rephrase an explanation on demand, and it handles replication and clean synthesis well. What it cannot do is read silent confusion in a live classroom, or prove that a student's own mind holds a transferable mental model during a closed-book Variable Swap or a no-notes peer exchange. The exercises below target those human skills directly.

---

## Seven Classroom Exercises

### 1. Explain It Three Ways

- **Goal:** Distinguish surface mimicry from real understanding. Surface knowledge produces three near-identical explanations; deep understanding produces three genuinely different ones.
- **Time:** 15 to 25 minutes in class, or take-home with a short oral check.
- **AI rule:** Allowed for initial study; not allowed when writing or recording the three explanations.

**Procedure:**

1. Assign a concept students have studied.
2. Each student produces three explanations of the same concept:
   - **To a 12-year-old beginner:** No jargon, one concrete example, and one everyday analogy.
   - **To an expert peer:** Technical precision, accurate terminology, edge cases, and limits.
   - **To a skeptic:** Address three realistic objections, admit limitations, and explain why the idea still holds.
3. Submit in writing (300 to 500 words each) or as short voice recordings (2 to 3 minutes each).

**Watch for:** Identical sentence patterns across all three versions (a sign of AI copy-paste) or unexplained jargon in the beginner version.

---

### 2. Variable Swap

- **Goal:** Check whether a student understands the underlying structure or only copied a static recipe.
- **Time:** 20 to 30 minutes.
- **AI rule:** Allowed for the base task; closed-book during the swap (15 to 20 minutes).

**Procedure:**

1. Students solve a base problem using normal course resources.
2. Hand out the Variable Swap: the same problem with **one changed variable** (scale shifts by 100x, a constraint reverses, a dependency is added, or the domain changes).
3. Students adapt their own solution without regenerating from scratch.
4. Students document what changed, what stayed the same, and what downstream effects appeared.

**Watch for:** Students throwing away their whole solution instead of adapting it, or updating only the obvious number while missing downstream consequences.

---

### 3. Critique and Correct

- **Goal:** Train students to audit AI output instead of accepting fluent errors.
- **Time:** 20 to 30 minutes.
- **AI rule:** Students may ask AI to review the text after their first pass, but their submission must catch issues the model missed.

**Procedure:**

1. Give students an AI-generated artifact (code, router config, essay, or analysis) containing four planted flaws:
   - One factual error
   - One logical error
   - One structural error
   - One subtle bias or unstated assumption
2. Students complete a critique worksheet:
   - What is accurate and useful? (Recognizing good parts matters as much as hunting bugs.)
   - Quote each flaw, classify it, explain why it is wrong, and propose a fix.
   - Rate trustworthiness (1 to 5) with justification.
   - State what they would do differently from scratch.

**Watch for:** Students catching only typos, or dismissing the whole piece instead of separating solid reasoning from subtle bugs.

---

### 4. Teach the Back Row

- **Goal:** Use peer teaching to expose hidden gaps in real time.
- **Time:** 25 to 35 minutes in class.
- **AI rule:** Allowed during the 10-minute prep; no notes, slides, or AI during the live exchange.

**Procedure:**

1. Assign each student in a pair a different concept to master (10 minutes prep).
2. Round 1 (10 minutes): Student A teaches Student B with no notes. Student B asks clarifying questions, acts confused, and tests edge cases.
3. Round 2 (10 minutes): Swap roles for the second concept.
4. Reflection (5 minutes): Each student writes one thing they understood better after teaching it and one gap they uncovered.

**Watch for:** Reading off a phone, rushing past confusion, or bluffing an answer instead of saying "I am not sure, here is how I would check."

---

### 5. Failure Autopsy

- **Goal:** Build diagnostic skill by tracing a broken output back to its root cause.
- **Time:** 25 to 35 minutes.
- **AI rule:** No AI during the initial autopsy; allowed afterward for comparison.

**Procedure:**

1. Hand students a failed artifact (broken code, flawed config, weak argument, or failed experiment) without saying whether a human or an AI produced it.
2. Students fill out a five-part autopsy:
   - **Symptom:** What is visibly broken?
   - **Root cause:** Which assumption or decision caused the failure?
   - **Fix:** How do you repair the cause, not just the symptom?
   - **Prevention:** What check or process change stops this from recurring?
   - **Pattern:** Is this failure typical for this type of tool or workflow?
3. Reveal the source afterward and compare.

**Watch for:** Eloquent symptom descriptions with no causal trace, or "just regenerate it" offered as a fix.

---

### 6. Blank Paper Protocol

- **Goal:** Keep core manual skills sharp so students hold an independent mental model of the subject.
- **Time:** 45 to 75 minutes.
- **AI rule:** No AI, no notes, no devices.

**Procedure:**

1. Announce at least 48 hours ahead so it is a fair test of core fundamentals, not a trap.
2. Test core reasoning only: explaining concepts, solving canonical problems, deriving from first principles, and making trade-off calls. Skip trivia lookups and formatting drills.
3. After collecting the manual work, let students compare their work with an AI solution and write a 200-word reflection on the differences.

**Watch for:** Large gaps between AI-assisted homework and manual performance, which reveal accumulated **cognitive debt** (the gap between what a student can ship with AI and what they actually understand independently) early enough to fix.

---

### 7. Prompt Archaeology

- **Goal:** Show students that AI output is shaped by how you frame the question, not retrieved from an oracle.
- **Time:** 25 to 35 minutes.
- **AI rule:** Required; the exercise is about using AI critically.

**Procedure:**

1. Give the class one shared task.
2. Students run three prompts:
   - **Minimal:** Bare task statement with no context.
   - **Structured:** Task, target audience, format, and hard constraints.
   - **Adversarial:** The same task framed from an unusual angle or with a strict counter-constraint.
3. Students compare structure, depth, tone, omitted perspectives, and hallucinations that appeared in one run but not another, then write a better fourth prompt and explain why it works.

**Watch for:** Treating the longest output as the best one, or missing fabricated claims that vary between prompts.

---

## Four Oral-Check Formats

AI cannot sit across from you, think under mild pressure, and answer an unexpected follow-up. Use these short verbal checks spontaneously after written or coding submissions.

### 1. The Three-Why Drill (3 to 5 minutes)

Review submitted work together. Pick one key decision and ask "Why?" up to three times.

| Student answer | Level |
|----------------|-------|
| "I chose a hash table." | Claim only |
| "Because lookups need to be O(1)." | Competent: states property |
| "Because we handle 10,000 lookups/sec and linear scans would stall." | Solid: links to constraint |
| "Because we only look up exact user IDs and never run range queries, where hash tables fall down." | Insight: understands trade-offs |

**Pass bar:** Reaches principle-level trade-offs by the second or third "why." Getting stuck at "because it is faster" signals surface copying.

### 2. The Cold Adaptation (5 to 10 minutes)

The student explains a concept on Topic A. Immediately introduce Topic B (different scale, domain, or stakeholder) and ask them to apply the same principle on the spot.

*Example:* After explaining SaaS subscription pricing, ask: "Apply that same logic to a nonprofit clinic serving uninsured patients."

**Pass bar:** Adapts the principle with at most two hints, and notices where the original rule needs to bend instead of repeating it verbatim.

### 3. The Devil's Advocate (5 to 10 minutes)

The student states a position. Raise three genuine objections: one factual, one logical, and one practical.

**Pass bar:** Defends core claims with evidence, concedes valid objections honestly, and sharpens the position instead of getting defensive or folding completely.

### 4. The Walk-Through (5 to 15 minutes)

Best for code, network configs, lab procedures, and proofs. Have the student trace their work step by step while you interrupt with "What if..." probes (empty input, missing file, wrong assumption, half the budget).

**Pass bar:** Explains *why* choices were made rather than reading syntax aloud. "I do not know, here is how I would verify it" counts as a good answer.

---

## Six-Criterion Assessment Rubric

Use this rubric on any assignment where AI assistance is permitted. Score each criterion from 1 to 4 (`1 = Surface`, `2 = Developing`, `3 = Competent`, `4 = Insight`).

| # | Criterion | Weight | What to look for |
|---|-----------|--------|------------------|
| 1 | **Understanding** | 20% | Explains in own words, handles edge cases, connects to core principles. |
| 2 | **Defense** | 20% | Answers "why" questions clearly and refines reasoning under challenge. |
| 3 | **Critical Evaluation** | 20% | Spots errors and blind spots (including ones AI missed) and separates strong parts from weak ones. |
| 4 | **Transfer** | 15% | Applies the principle to a new constraint or context cleanly. |
| 5 | **Metacognition** | 15% | Articulates what changed in their thinking and where they had to verify. |
| 6 | **Original Contribution** | 10% | Adds real judgment, local context, or testing AI did not supply. |

**Scoring rule of thumb:** A score of 3+ on Understanding and Defense shows genuine learning. A score of 4 on Critical Evaluation means the student outperformed the model that helped them. Scores of 1 to 2 on Understanding and Transfer point to cognitive debt (see [Conscious Delegation](../essays/conscious-delegation.md#cognitive-debt-check)).

---

## Peer-Teaching Prompt Cards (25-Minute Format)

A faster, **25-minute closed-book variant of Exercise #4 (Teach the Back Row)** with no-AI prep: 2 min pairing, 5 min no-AI prep, 8 min Round 1, 1 min swap, 8 min Round 2, 1 min written takeaway ("I understood ___ better after teaching it").

**Prompts for the student teaching:**

- Explain the concept as if your partner has never heard of it.
- Your partner looks lost on step 2. Explain it a completely different way.
- What is the single most important thing to remember, and why?
- What did AI get right when you studied this, and what did it gloss over?
- What mistake do beginners make most often here, and how do you avoid it?

**Prompts for the student probing:**

- Ask "why?" three times on one claim.
- Give me a case where this rule breaks down.
- How is this different from the related concept we covered last week?
- What changes if we double the load or flip one constraint?
- Summarize what I just learned in one sentence; did I get it right?

---

## Three AI-Use Policy Templates

Copy and adapt the level that fits your institution and course load.

### Template 1: Minimal (High-Trust)

> **AI Use Policy: [COURSE NAME]**
>
> **One rule:** If you use AI, your submitted work must show understanding that goes beyond what the model generated.
>
> You must be able to explain every claim in your own words, defend your choices orally if asked, point out what AI got right or oversimplified, and adapt the work to a new scenario.
>
> **What costs points:** Handing in AI output without evidence of your own reasoning.
> **What does not:** Using AI to study, explore, draft, or debug, as long as the final understanding is visibly yours.
>
> I reserve the right to ask you to walk through any submitted work in a short oral check.

*Trade-off:* Simple and realistic, but requires regular oral spot-checks so students take it seriously.

### Template 2: Moderate (Traffic-Light)

> **AI Use Policy: [COURSE NAME]**
>
> - **Green Light (AI encouraged):** Initial research, practice problems, alternative explanations, outlines, and debugging hints.
> - **Yellow Light (AI allowed with disclosure):** Written analyses, labs, and data work where the final reasoning and verification must be yours. Attach a two-line note: *"I used AI for: [list]. I completed without AI: [list]."*
> - **Red Light (No AI):** Oral checks, peer teaching, Blank Paper sessions, and any task labeled "No AI."
>
> Using AI on Red-Light tasks, or omitting disclosure on Yellow-Light tasks, is handled under [INSTITUTIONAL INTEGRITY POLICY].

*Trade-off:* Clear expectations and easy to enforce, at the cost of tagging each assignment up front.

### Template 3: Comprehensive (Institutional)

> **AI Use Policy: [COURSE NAME]**
>
> | Assignment type | AI permission | Disclosure required |
> |----------------|---------------|---------------------|
> | Formative exercises and practice drills | Full use | No |
> | Reading summaries and reflection logs | No AI | N/A |
> | Drafts, outlines, and peer-teaching prep | Allowed for learning | Yes |
> | Case analyses and graded labs | Allowed for research; analysis is yours | Yes |
> | Oral checks, Blank Paper exams, final defense | No AI | N/A |
>
> **Disclosure box:** Used AI for `[ ] Ideas  [ ] Research  [ ] Drafting  [ ] Code  [ ] Grammar  [ ] None`. Completed without AI: `[ ] Analysis  [ ] Verification  [ ] Conclusions  [ ] Defense`.
>
> **Consequences:** First minor omission: redo plus review meeting. AI use on a "No AI" task: zero plus integrity report. Repeat violation: course failure and formal referral. When unsure, ask before submitting.

*Trade-off:* Stands up cleanly to formal committee review, with slightly more grading overhead.

---

## Course Patterns and First-Week Rollout

Two grading structures work well alongside these exercises:

1. **Process Portfolio:** Spread the grade across the term instead of one final exam (for example: 10% initial AI-assisted drafts, 25% own analysis, 15% Critique & Correct, 15% peer-teaching reflections, 20% two or three Blank Paper checks, 15% final reflection).
2. **Two-Stage Exam:** Stage 1 is an AI-permitted take-home project (50%); Stage 2 is a closed-book in-class oral defense (50%) using the formats above. Strong Stage 1 paired with weak Stage 2 makes over-delegation unmistakable.

**First-week rollout:** On Day 1, share your AI policy and ask students what edge cases are missing. On Day 2, model *Explain It Three Ways* yourself before asking them to try it. On Day 3, run *Critique and Correct* with planted bugs. On Day 4, run a 25-minute peer-teaching round. In Week 2, run a low-stakes practice oral check so students see it feels like a technical conversation rather than an interrogation.

**Weekly teacher self-check:**

- [ ] Are my assignments measuring understanding, or just rule compliance?
- [ ] Would a student who understands deeply but writes clunky prompts still pass?
- [ ] Would a student who writes clever prompts without understanding fail?
- [ ] Do oral checks feel like conversations about ideas rather than traps?

---

## Quick-Reference Selector

| Goal | Exercise / Format | Time | AI permission |
|------|-------------------|------|---------------|
| Test real comprehension | Explain It Three Ways | 15–25 min | Study only |
| Test structural understanding | Variable Swap | 20–30 min | Base only |
| Build verification habits | Critique & Correct | 20–30 min | After first pass |
| Expose hidden gaps fast | Teach the Back Row | 25–35 min | Prep only |
| Build debugging depth | Failure Autopsy | 25–35 min | After initial autopsy |
| Protect manual fluency | Blank Paper Protocol | 45–75 min | None |
| Build prompting awareness | Prompt Archaeology | 25–35 min | Required |
| Quick comprehension spot-check | Three-Why Drill | 3–5 min | None |
| Test transfer under pressure | Cold Adaptation | 5–10 min | None |
| Test argument rigor | Devil's Advocate | 5–10 min | None |
| Verify code or procedure | Walk-Through | 5–15 min | None |

## Further Reading

- [Hands-On Labs & Checklists](hands-on-labs-and-checklists.md) for concrete IT classroom labs and spaced-repetition study setups.
- [Conscious Delegation](../essays/conscious-delegation.md) for the Map Test, the Cisco VLAN 50 verification walkthrough, and cognitive-debt checks.
- [Field Prompting Techniques](../prompts/field-prompting-techniques.md) and [Would Your Tests Catch This?](../interactive/mutation-testing-lab.md) for 5-minute live classroom demos.
- [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/) for the 10-chapter handbook (with 38 curated prompt templates) and printable PDF.

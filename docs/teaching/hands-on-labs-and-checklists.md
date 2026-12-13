# Classroom Labs, Spaced Review, and Insight-Proof Teaching

Design offline-first technical labs, FSRS-5 spaced-repetition study loops, and insight-proof assessments that verify mental models rather than copy-pasted commands or AI output.

## Problem

Traditional technical worksheets break in two predictable ways once coding assistants enter the classroom:

1. **Blind copy-paste hides missing mental models.** Learners can paste a working command sequence or submit an AI-polished explanation without knowing which subnet boundary, permissions flag, or assumption made it work. The moment one parameter changes, progress stalls.
2. **Brittle lab setups collapse under real classroom conditions.** Labs that depend on live external APIs, uncached package registries, or fragile VM state stall the entire room when Wi-Fi drops or a student breaks a config halfway through.

Banning AI outright creates a policing loop that still measures surface output. The durable fix is to structure labs and reviews around **understanding *why***, offline reliability, and verifiable transfer.

## What actually works

### 1. Build the mental model before the formula

Start with intuition ("gut feeling") before introducing notation or shortcut tables—trace what a shell, packet header, or subnet boundary physically separates before computing bitmasks. Once a learner can sketch why a host falls inside or outside a broadcast domain, binary math becomes a verification step rather than rote memorization.

### 2. Run labs offline-first with safe recovery

- **Local deterministic practice tools:** Subnetting and VLSM drills work best when learners can test edge cases locally without cloud dependencies. Pair pen-and-paper CIDR boundary splits with a local CLI tool such as `LenniesAmazingCIDRConverter` so learners compute network, broadcast, and host ranges offline and verify their own arithmetic immediately.
- **Local-mode AI demos:** When demonstrating AI workflows in class, keep a local model or pre-recorded deterministic trace ready so the lesson continues if external APIs throttle or classroom internet drops.
- **VM snapshots as safety nets:** Take a clean snapshot before any lab involving firewall rules, partitioning, or daemon edits. Learners should be encouraged to break configs, inspect logs, and roll back cleanly in seconds rather than losing a session to recovery.

### 3. Pair labs with `StudyState` and FSRS-5 spaced review

Keep syllabus targets, source registries, evidence logs, and review queues in plain Git-tracked Markdown and YAML (`StudyState`) rather than locking learning history inside a proprietary app:

- **Conservative mastery grading:** One correct answer promotes a topic only to `practiced`, never `confirmed`. Hints, guided repairs, or partial answers keep the grade conservative until the learner reproduces the reasoning unassisted.
- **FSRS-5 scheduling and deterministic activity selection:** Weak or forgotten answers schedule spaced reviews via FSRS-5 (`fsrs-rs`). Next-activity selection follows a strict priority queue: (1) due or overdue reviews -> (2) source freshness checks (`recent_info_check`) on fast-changing tools -> (3) hands-on lab or diagram -> (4) exam-style question -> (5) focused retrieval. Verify scheduling rules against future dates with time-travel checks (`--clock-offset-days`).

### 4. Make assessments insight-proof

From *The Last Light* (Appendix D): *"The classroom should not be AI-free. It should be insight-proof."* Design tasks where AI can act as a tutor during prep, while final credit depends on judgment, adaptation, and defense that AI cannot fake:

| Format | Time | How it prevents blind copy-paste | AI rule |
|---|---|---|---|
| **Variable Swap** | 20–30 min | Learner solves a base lab, then adapts it when one constraint changes (host count, subnet mask, failure mode) without regenerating from scratch. | Allowed for base; **off** during swap |
| **Critique & Correct** | 20–30 min | Learner audits an AI-generated config or answer containing planted factual, logical, and structural bugs and explains each root cause. | Allowed for comparison after first pass |
| **Explain It Three Ways** | 15–25 min | Learner explains one mechanism to a 12-year-old (no jargon), an expert peer (edge cases), and a skeptic (objections). | Tutor for research; **off** for writing |
| **Teach the Back Row** | 25–35 min | Pairs swap roles; the learner playing confused probes edge cases while the explainer answers without notes. | Prep only; **off** during teaching |
| **Three-Why Drill** | 3–5 min | Instructor asks *"Why?"* up to three times on a submitted choice until reasoning hits first principles. | Oral; **off** |
| **Blank Paper Protocol** | 45–75 min | Periodic closed-book execution on core mechanics to detect cognitive debt early. | **Off** |

For thirteen ready-to-run **5-minute AI-steering classroom drills** (paired with copy-paste moves and failure limits), see [Field Prompting Techniques](../prompts/field-prompting-techniques.md).

## Config and commands

### Pre-session lab readiness checklist { #preflight }

Run this check before teaching a hands-on session—and replay the full demo once from an **empty workspace or fresh offline VM snapshot** so hidden instructor-machine configs cannot mask missing dependencies:

<!-- check-procedure -->
- **Check:** Boot the clean student VM snapshot (or empty temp workspace) with Wi-Fi disabled and execute the exact worksheet commands from step 1 to finish.
- **Expected:** Every command, local converter, fixture, and rollback completes within the planned classroom window without fetching uncached packages or reading personal dotfiles.
- **If different:** Vendor the missing binary/fixture into the base snapshot or local lab bundle, re-snapshot, and rerun the clean replay before class starts.

```text
[ ] Base VM snapshot created and rollback tested (< 30 s restore)
[ ] Local lab tools verified offline (e.g., CIDR/VLSM converter, test fixtures, local docs)
[ ] Local AI fallback or cached demo trace tested with Wi-Fi disabled
[ ] Planted-bug files prepared for Critique & Correct
[ ] Variable Swap constraint cards printed or staged offline
[ ] AI disclosure policy posted (Green / Yellow / Red rules)
```

### Classroom AI disclosure template (Green / Yellow / Red)

Include a short disclosure block in lab hand-ins (adapted from Appendix D.6.2):

```markdown
## AI Use Disclosure
- **Green (Allowed for prep/debugging):** Explaining error messages, drilling practice questions, reviewing syntax.
- **Yellow (Allowed with disclosure):** Initial exploration—list what you generated and what you rewrote yourself.
- **Red (No AI):** Variable Swap adaptation, Blank Paper checks, peer teaching, and oral Three-Why defense.

I used AI for: [none / practice / debugging]
I completed without AI: [subnet math / config adaptation / oral defense]
```

### StudyState verification loop

Before marking a lab module complete in a `StudyState` repo:

1. Record the actual commands and observed verification output in `evidence/` (not just *"lab passed"*).
2. Run any due FSRS-5 review queue items before unlocking the next module.
3. Complete one short oral or Variable Swap check—if you cannot explain *why* a route, mask, or systemd flag works without reading the worksheet, log the gap as a review item instead of promoting the skill.

## Failure modes and honest limits

- **Oral checks and Variable Swaps require facilitator time.** Three-to-five-minute drills work well for studio cohorts and labs; larger lectures need structured peer-teaching pairs (`Teach the Back Row`) to avoid instructor bottlenecks.
- **Automated lab graders still test output, not understanding.** Passing a local script or `LenniesAmazingCIDRConverter` check proves the numbers match, not that the learner can derive the boundary under an unseen constraint.
- **Dishonest self-grading breaks FSRS-5.** Marking a hinted answer as fully recalled stretches review intervals too far and hides cognitive debt until exam day.
- **Skipping the snapshot costs class time.** Without a tested pre-lab snapshot, one broken network config turns a 20-minute troubleshooting exercise into an hour of rebuilding environments.

## Further reading

- [Field Prompting Techniques](../prompts/field-prompting-techniques.md) — thirteen 5-minute classroom drills and live agent-steering moves mined from 129 real sessions.
- [StudyState workflow](../workflows/studystate.md) — repo-first learning loop, FSRS-5 queue ordering, and evidence grading.
- [ProjectState workflow](../workflows/projectstate.md) — repo-first execution and independent verification receipts.
- [Student Setup](../getting-started/student-setup.md) — onboarding host tools, Tailscale, Termux, and Herdr.
- [Appendix D: Insight-Proof Classroom Toolkit](../book/appendix-d-classroom-toolkit.md) — full exercise library, oral checks, and rubrics from *The Last Light*.
- [Appendix C: Cognitive Debt Plan](../book/appendix-c-cognitive-debt.md) — rebuilding manual capability after over-delegation.
- [Interactive Tool: Conscious Delegation & Compute Router](../interactive/delegation-router.md) — test whether a task belongs to a script, bulk model, frontier model, or human-only execution.

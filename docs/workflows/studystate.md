---
title: When should you review a topic?
description: Use past answers to plan the next review and a new task to check whether you can apply what you learned.
lang: en
translation_key: workflow-studystate
---

# When should you review a topic? { #studystate }

Guessed right? Use your past answers and confidence to decide **when to review**. To check **what you’ve mastered**, apply the idea in a different setting. One correct answer is too little evidence.

**StudyState** stores your answers and confidence ratings in plain text files. Its scheduling algorithm, **FSRS-5** (Free Spaced Repetition Scheduler), estimates when to revisit each topic. A separate rule tracks mastery.

The browser demo needs no installation. For your own notes, use a coding agent, Git and Python 3.10+ with PyYAML. The commands use Bash on Linux, macOS or Windows with the Windows Subsystem for Linux (WSL).

!!! tip "Try it in your browser"
    Choose **One Lucky Guess** in the [review lab](../interactive/fsrs-readiness-visualizer.md). The cautious rule shows **fragile · 55 (practiced)**. You answered correctly once. What would show that you could solve a different problem tomorrow? Compare cramming with spaced reviews and move the exam date up to 365 days ahead. The lab uses the calculations in `StudyState_Template/scripts/review_state.py`.

## What a tutor can forget { #problem }

Over several weeks, a tutor powered by artificial intelligence (AI) can lose track of weak spots, give too much credit for a guess, grade against an intended question instead of the one asked, or keep testing outdated facts. A long chat or a closed flashcard app can make it hard to review your history in Git.

## Keep your study records separate { #what-actually-works }

Use `StudyState_Template`, the shared starting point, to create a personal Git repository that any coding agent can work with. Study in your own copy so you can update the scripts without changing your notes or scores.

```mermaid
flowchart TD
    start["Session start:<br/>read contract + context pack + study_skill"] --> select["Deterministic activity selector"]
    select -->|"1. due or overdue"| rev["FSRS-5 spaced review"]
    select -->|"2. stale/volatile source"| fresh["recent_info_check"]
    select -->|"3. hands-on / conceptual"| lab["Lab, diagram, or paper exercise"]
    select -->|"4. practiced cert skill"| exam["Exam-style question"]
    select -->|"5. otherwise"| ret["Focused retrieval / explain-back"]
    rev & fresh & lab & exam & ret --> grade["Conservative grading:<br/>1 good answer -> practiced (never confirmed)"]
    grade -->|"weak or lapsed"| fsrs["Update FSRS-5 stability & interval"]
    grade --> record["Record evidence + touched state<br/>& write next action"]
```

### Three repository modes

`state/STUDYSTATE_MODE.yaml` keeps the public template cleanly separated from personal study records:

| Mode | Purpose | Public-safe? |
| :--- | :--- | :--- |
| `template` | Generic mold (`StudyState_Template`); zero learner state or personal data | Yes |
| `bootstrap` | Freshly cast instance before the learner profile and first target are set | Yes |
| `learner_instance` | Active study repository with profile, targets, evidence, sessions, and FSRS queue | Private unless explicitly scrubbed |

### FSRS-5 scheduling and conservative readiness

StudyState ports the 19-parameter **FSRS-5** (`fsrs-rs` v2.0.0, the reference Rust implementation of FSRS-5) power-law retrievability curve:

```text
R(t, S) = (1 + (19 / 81) * (t / S)) ^ (-0.5)
# Hits exactly R = 0.90 when elapsed days t == stability S
```

`R` estimates recall after `t` days given stability `S` in days. The scheduler sets the next review. Track readiness separately with graded work. The browser lab adds its own exam rules.

| Learner result | FSRS rating | Readiness & status effect |
| :--- | :--- | :--- |
| `wrong` / `partial` | `1` (`Again`) | Wrong with low confidence is due today. Other lapses are due tomorrow. An incorrect activity caps readiness at 30, a partial one at 50. |
| `correct + low` | `2` (`Hard`) | Mild stability gain; first correct stays `practiced` (capped `50–55`) |
| `correct + medium` | `3` (`Good`) | A second graded task in another setting helps test transfer. Two answers alone cannot guarantee mastery. |
| `correct + high` | `4` (`Easy`) | Strongest stability gain, still blocked from jumping to `confirmed` on a single answer |
| `skip due review` | None | Record the skip. It adds no graded answer and leaves the review open. |

#### Sample `REVIEW_STATE.yaml` Diff After a Day-18 Lapse

On 19 March, 18 days after your last attempt, you give a wrong answer with medium confidence. Your readiness was 78 and the next review was set for 2 April. Predict the new date and status. What would change with low confidence?

<details markdown="1">
<summary>Compare with the original worked example</summary>

Review tomorrow, 20 March. Low confidence would mean today. The original teaching example below combines a skill record and a review. Its stability and difficulty values are illustrative.

```diff
 skill_id: vlsm-cidr-allocation
-status: confirmed
-readiness: 78
-stability_days: 14.20
-difficulty: 4.82
-lapses: 0
-next_due: "2026-04-02"
+status: weak
+readiness: 30
+stability_days: 1.94
+difficulty: 6.18
+lapses: 1
+last_rating: 1        # wrong + medium confidence -> Again (lapse)
+next_due: "2026-03-20"
```

For a reproducible calculation, run this from `StudyState_Template` after setup. The scheduler writes `stability`, `difficulty` and `due_at`. Starting from the values above it returns `2.6646` days, `6.486` and 20 March. The skill score of 30 is separate.

```bash
python3 - <<'PY'
import sys
from datetime import datetime
sys.path.insert(0, "scripts")
from review_state import record_review_result

item = dict(stability=14.20, difficulty=4.82, lapses=0,
            last_reviewed_at="2026-03-01T10:00:00+00:00")
now = datetime.fromisoformat("2026-03-19T10:00:00+00:00")
for confidence in ("medium", "low"):
    result = record_review_result(item.copy(), "wrong", confidence, now)
    print(result["stability"], result["difficulty"], result["due_at"])
PY
```

</details>

Now try the [review lab](../interactive/fsrs-readiness-visualizer.md). You guess correctly once, then skip the due review. Does mastery improve? No. The first result reaches `practiced` at most and the skipped review supplies no new evidence. Complete the due question, then solve a different problem on another day and explain your method. The lab also checks spacing, stability and predicted recall on exam day.

### Auditable activity selection and context-pack startup

- **Deterministic activity selection:** On every turn, the agent states which priority rule selected the task:
  1. Due or overdue reviews come first.
  2. Stale, missing, or unknown sources on volatile targets trigger a **`recent_info_check`** (a built-in step that verifies fast-changing docs or exam objectives before quizzing you on them).
  3. Hands-on or conceptual skills route to a lab, diagram, or paper exercise.
  4. Certification targets with a `practiced` skill route to exam-style questions.
  5. Everything else routes to focused retrieval or explain-back.
- **Context-pack startup:** At session start, the agent reads a compact generated **context pack** (a short auto-generated startup summary of active targets, weak spots, and due reviews) and the target's `study_skills/<id>/SKILL.md` instead of scanning every raw session log.

## Config and commands

Cast a personal learner instance from [StudyState_Template](https://github.com/lennertvhoy/StudyState_Template) (Python 3.10+, Git, and PyYAML):

```bash
git clone https://github.com/lennertvhoy/StudyState_Template.git
cd StudyState_Template
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt

# Cast an isolated learner instance (do not study inside the template checkout)
python3 scripts/create_instance.py --target ../Study_Me

# Preview or apply template updates later without touching learner state
python3 scripts/update_instance.py --target ../Study_Me
python3 scripts/update_instance.py --target ../Study_Me --apply
```

Verify the template and your personal study repository (StudyState embeds [ProjectState](projectstate.md)'s read-only `projectstate_gate.py` so repo hygiene and session evidence follow the same deterministic check):

```bash
# A. Inside StudyState_Template/ (verify the template and FSRS-5 scheduler)
python3 scripts/run_demo_replay.py
python3 scripts/test_instance_journey.py
python3 scripts/run_tests.py
python3 scripts/run_tests.py --clock-offset-days 365
python3 scripts/template_release.py check
python3 scripts/projectstate_gate.py
python3 scripts/check_studystate.py

# B. Inside your personal study repo (../Study_Me/)
cd ../Study_Me
python3 scripts/projectstate_gate.py
python3 scripts/check_studystate.py
# Scan for personal data before sharing
python3 scripts/agent_privacy_check.py
```

The template now ships [25 lines of managed instructions](https://github.com/lennertvhoy/StudyState_Template/blob/main/core/AGENTS.studystate.md). The executable checks stayed in place. Before trimming your own instructions, see [why visible tests can miss defects](../prompts/correlated-verifier-problem.md).

## Failure modes and honest limits

- **Privacy leakage in personal instances:** Learner profiles, weak spots, and session notes are personal data. Never push a `learner_instance` repository to a public remote without running `agent_privacy_check.py` and reviewing the diff.
- **Unvalidated fresh instances:** A newly cast instance intentionally fails `projectstate_gate.py` until you define the outcome in `PROJECT.md` and record your first real study session.
- **Tutor honesty still depends on grading discipline:** Scripts validate schemas, FSRS intervals, and state transitions, while the simulated future-date suite catches scheduling bugs; however, no script can verify that an LLM graded a free-form explanation strictly if you accept lenient feedback.
- **Domain scope:** StudyState tracks human mastery over weeks; software delivery belongs in [ProjectState](projectstate.md).

## Further reading

- [FSRS-5 Readiness Visualizer](../interactive/fsrs-readiness-visualizer.md): interactive schedule duel and decay curve lab.
- [StudyState_Template on GitHub](https://github.com/lennertvhoy/StudyState_Template)
- [ProjectState v6](projectstate.md): software delivery governance.
- [Classroom AI Toolkit](../teaching/classroom-ai-toolkit.md) and [Hands-On Labs & Checklists](../teaching/hands-on-labs-and-checklists.md)
- [Student Setup](../getting-started/student-setup.md)

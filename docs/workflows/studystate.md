# StudyState

A repo-native study brain in plain Markdown and YAML that coding agents operate using FSRS-5 spaced repetition, conservative readiness grading, and explicit source freshness checks.

## Problem

AI tutors are helpful for quick explanations, but across multi-week study they lose track of weak areas, inflate your readiness after one lucky answer, grade generously against what they *meant* to ask, and test you on stale facts for fast-moving topics. Keeping progress inside a proprietary flashcard app or long chat threads traps your learning history where neither version control nor other tools can audit it.

## What actually works

StudyState turns a Git repository into an auditable study brain (`StudyState_Template`) operated by any coding agent. You do not study inside the template itself; you cast a personal learner instance from the mold so future template updates upgrade scripts and protocols without touching your notes or scores.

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

`state/STUDYSTATE_MODE.yaml` enforces strict boundaries between the public mold and personal study data:

| Mode | Purpose | Public-safe? |
| :--- | :--- | :--- |
| `template` | Generic mold (`StudyState_Template`); zero learner state or personal data | Yes |
| `bootstrap` | Freshly cast instance before the learner profile and first target are set | Yes |
| `learner_instance` | Active study repository with profile, targets, evidence, sessions, and FSRS queue | Private unless explicitly scrubbed |

### Conservative readiness & FSRS-5 scheduling

- **Readiness is earned conservatively:** A skill only moves on a graded answer or recorded external work. One correct answer promotes a skill to `practiced`, never `confirmed`; hints or repaired answers stay conservative.
- **Due reviews are learning debt:** Weak or missed answers enter a spaced-repetition queue scheduled with **FSRS-5** (`fsrs-rs`). Completing a review updates stability, difficulty, and next interval (or resets on a lapse). Skipping a due review is logged as an explicit learner override rather than silently dropped.
- **Auditable activity selection:** On every turn, the agent states which priority rule selected the activity:
  1. Due or overdue reviews come first.
  2. Stale, missing, or unknown sources on volatile targets trigger a `recent_info_check` before an authoritative question.
  3. Hands-on or conceptual skills route to a lab, diagram, or paper exercise.
  4. Certification targets with a `practiced` skill route to exam-style questions.
  5. Everything else routes to focused retrieval or explain-back.
- **Context-pack startup:** At session start, the agent reads a compact generated context pack and the target's `study_skills/<id>/SKILL.md` instead of burning tokens scanning raw session logs.
- **Sibling pattern for cognitive-architecture research:** [cognitionstate-template](https://github.com/lennertvhoy/cognitionstate-template) applies the same plain-file truth boundary to deterministic research runtimes—separating versioned canonical state (`cognition/`) from git-ignored transient traces (`runtime/current/`) via `cognitionstate doctor`, locking invariants like `moral_status.classification: unknown` and `default_decision: deny` in contract tests, and running a scripted `FakeModel` and `DeterministicClock` before any live LLM is attached.

## Config and commands

Cast a personal learner instance from [StudyState_Template](https://github.com/lennertvhoy/StudyState_Template) (Python 3.10+, Git, and PyYAML):

```bash
git clone https://github.com/lennertvhoy/StudyState_Template.git
cd StudyState_Template

# Cast an isolated learner instance (do not study inside the template checkout)
python3 scripts/create_instance.py --target ../Study_Me

# Preview or apply template updates later without touching learner state
python3 scripts/update_instance.py --target ../Study_Me
python3 scripts/update_instance.py --target ../Study_Me --apply
```

Verify the full learning loop, FSRS-5 future-date scheduling (`--clock-offset-days 400`), and privacy hygiene:

```bash
# Run the temporary replay demo without touching any real learner repo
python3 scripts/run_demo_replay.py

# Run the primary end-to-end journey (cast, study, review, source check, update)
python3 scripts/test_instance_journey.py

# Run the test suite at real time and simulated 400 days in the future
python3 scripts/run_tests.py
python3 scripts/run_tests.py --clock-offset-days 400

# Verify template release consistency, ProjectState core, and repository health
python3 scripts/template_release.py check
python3 scripts/projectstate_gate.py
python3 scripts/check_studystate.py

# Inside a learner instance, scan for personal data before sharing
python3 scripts/agent_privacy_check.py
```

For `cognitionstate-template`, validate state boundaries and run deterministic cycle traces:

```bash
cognitionstate doctor
cognitionstate run --cycles 3
pytest && ruff check src tests && mypy src
```

## Failure modes and honest limits

- **Privacy leakage in personal instances:** Learner profiles, weak spots, and session notes are personal data. Never push a `learner_instance` repository to a public remote without running `agent_privacy_check.py` and reviewing the diff explicitly.
- **Unvalidated fresh instances:** A newly cast instance intentionally fails `projectstate_gate.py` until you define the outcome in `PROJECT.md` and record your first real study journey.
- **Tutor honesty still depends on the prompt contract:** Deterministic scripts validate schemas, FSRS intervals, and state transitions, while the `400`-day offset suite catches date-math regressions in CI; however, no script can verify that an LLM graded a free-form explanation strictly if you accept lenient feedback.
- **Domain scope:** StudyState tracks human mastery over weeks; software delivery belongs in [ProjectState](projectstate.md), and deterministic agent-architecture experiments belong in `cognitionstate-template`.

## Further reading

- Templates on GitHub: [StudyState_Template](https://github.com/lennertvhoy/StudyState_Template) and [cognitionstate-template](https://github.com/lennertvhoy/cognitionstate-template)
- Software delivery governance: [ProjectState v6](projectstate.md)
- Packaging domain-specific study skills: [Reusable Skills](reusable-skills.md)
- Student onboarding: [Student Setup](../getting-started/student-setup.md)

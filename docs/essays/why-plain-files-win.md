# Why Plain Files Win

> *Your AI chat is not your project. It is an ephemeral transcript rented from someone else's server.*

Most AI tooling traps the most important parts of your work—goals, decisions, progress, evidence, and half-formed architecture—inside proprietary chat threads and opaque SaaS memory panels. Everything feels fluid until a session compacts, a vendor changes pricing, a model regresses, or you simply want to inspect why a choice was made three weeks ago.

Plain Markdown and YAML under Git look dull beside polished dashboards. They keep winning for one reason: **when state lives as versioned text in your own repository, both humans and agents read the same source of truth, and nothing is locked inside a black box.**

---

## AI Has No Memory—Only Scaffolding

Language models are stateless functions. What gets marketed as "AI memory" is external scaffolding bolted around the model: chat logs, rolling summaries, vector rankers, and hidden system prompts.

Because that scaffolding lives behind a chat UI in most products, three structural failures appear as projects grow:

1. **Transcript bloat masquerading as continuity.** Auditing local SQLite logs after three flat-rate coding subscriptions drained unexpectedly showed the real culprit. One long-lived coordinator session ran **623 turns** and burned **153.1 million fresh uncached input tokens** (`408:1` input-to-output ratio; **102,817 fresh input tokens per turn** on average). **79%** of turns emitted fewer than 300 output tokens while burning **69%** of all fresh input tokens just re-reading the conversation. Measuring the rolling quota move (`66% -> 74%` across 285 turns) revealed ~600,000 fresh input tokens equaled 1% of the weekly window. Cutting reasoning effort was the wrong fix; pausing sessions at **120 turns or 6M fresh input tokens**, checkpointing to a plain handoff file, and restarting fresh fixed the burn.
2. **Goldfish memory on settled decisions.** Without an external Design Decisions Log, agents reopen resolved architecture debates after every context compaction—slowly drifting back toward defaults you already rejected.
3. **Invisible staleness.** A vector store treats a two-year-old note and yesterday's breaking change as neighbors. Plain files let you stamp knowledge decay tiers explicitly (`730d` slow-changing, `30d` moderate, `7d` volatile, `1d` live) and refuse to treat stale context as current fact.

Do not compete on keeping everything inside one giant chat window. Keep sessions disposable and state durable.

---

## Four Real Systems Built on Plain Files

Across four open-source systems in this almanac, plain Markdown/YAML + Git solved concrete engineering problems that chat logs and opaque databases broke.

### 1. `ProjectState`: Governance Without Fragility

[`ProjectState_Template`](https://github.com/lennertvhoy/ProjectState_Template) reduces agent project tracking to four plain files:

- `PROJECT.md` — Human-owned user, outcome, scope, non-goals, and durable constraints.
- `STATE.yaml` — One active slice, acceptance criteria, primary user journey, blockers, and the exact next action.
- `AGENTS.md` — A checksummed contract block plus project-local rules and dated operator directives.
- `evidence/<slice-id>/summary.md` — Commands run, environment, observed outputs, and human decision.

Three properties fall out of keeping those four files in plain text. First, **precedence of truth** is auditable: `implemented` never promotes to `validated` unless the named primary user journey ran and passed, and `accepted` requires a human decision. Second, `projectstate_verify.py --receipt --run` executes the journey inside a temporary clone of `HEAD` and writes a SHA-bound receipt *outside* the repo—separating tool-observed runs from self-typed claims. Third, **runtime independence**: delete all four governance files tomorrow, and the product code still builds and runs unchanged.

### 2. `StudyState`: A Learning Brain You Own

[`StudyState_Template`](https://github.com/lennertvhoy/StudyState_Template) rejects proprietary flashcard and LMS silos. Syllabus targets, learner evidence logs, source freshness checks, and FSRS-5 spaced-repetition queues live in plain Markdown and YAML under Git.

Because the queue and grading rubric sit in readable files:

- One correct answer promotes a skill only to `practiced`, never `confirmed`; hints keep the grade conservative.
- Skipping a scheduled review is recorded as an explicit override rather than silently vanishing.
- An agent starts from a compact compiled context pack instead of dragging months of tutor chat history into every prompt, and CI verifies the FSRS-5 scheduler across time via `--clock-offset-days 400`.

When you finish a course, you do not export a crippled CSV from a subscription app. You keep a clean Git repository of what you actually proved you know.

### 3. `CognitionState`: Truth Boundaries in Code

[`cognitionstate-template`](https://github.com/lennertvhoy/cognitionstate-template) studies persistent, self-modelling cognitive loops without mixing durable identity and model noise into one opaque blob.

`cognitionstate doctor` enforces hard filesystem truth boundaries: versioned canonical state (`cognition/`) stays strictly separate from git-ignored transient traces (`runtime/current/`). Untrusted percepts are quarantined before attention competition, and model outputs are **never** auto-promoted to canonical truth. Pair that with a hexagonal Python runtime (`domain/`, `ports/`, `application/`, `adapters/`) using a scripted `FakeModel` and `DeterministicClock`, and identical inputs produce bit-identical JSONL traces before any live LLM is attached.

### 4. `StatePort`: Plain Files as a Local Application Platform

[`StatePort-Source`](https://github.com/lennertvhoy/StatePort-Source) asks the natural follow-up question: if plain files in Git are best for inspection and longevity, do non-developers have to live inside raw terminals forever?

No. StatePort runs local StateSpec applications (starting with `StudyState`) behind a web interface—approvals, runs, receipts, backups, restore-as-a-new-application, and service restarts—while keeping every application's state in an inspectable local Git repository. Even *The Last Light* book repository adopts the same pattern: plain Markdown with a `CONTRIBUTING.md` for thematic pull requests and a bi-directional glossary linking terms directly to chapters.

---

## When a Database *Does* Belong

Plain files are not a religion; they are the right **canonical layer** for state humans and agents need to read, diff, merge, and back up cleanly.

Where you need fast queries or telemetry—such as indexing 6,200 knowledge chunks into SQLite FTS5 (`~60 ms` search) or logging raw LLM token events—generate the database as a **derived, rebuildable index** from the canonical Markdown/YAML files. If the index corrupts or the schema changes, delete it and rebuild from Git in seconds.

---

## Read Further

- **Workflows:** [ProjectState](../workflows/projectstate.md) · [StudyState](../workflows/studystate.md) · [Wave Orchestration](../workflows/wave-orchestration.md)
- **Failure modes & rules:** [Agent Failure Modes](../prompts/agent-failure-modes.md) · [Decisions & Heuristics](../prompts/decisions-and-heuristics.md)
- **Book:** [Chapter 8: State](../book/part-2-the-mind.md#chapter-8-state) · [Chapter 14: State Driven Development](../book/part-3-practical-core.md#chapter-14-state-driven-development)

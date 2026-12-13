---
description: Thirteen surgical mid-session prompting moves mined from 129 real coding-agent sessions (566 human turns, median 17 words)—each with trap, copy-paste move, 5-minute drill, and guardrails.
---

# Field Prompting Techniques: 13 Live Steering Moves From 129 Real Sessions

Introductory prompt guides teach you to hand-craft 400-word essays on every turn. Real transcripts tell the opposite story.

Across **1,600 local transcripts** from three coding-agent CLIs—filtering out 2,072 automated worker briefs, slash-command expansions, and tool payloads to isolate **129 interactive human sessions (566 human-authored turns)**—the turn-length distribution is stark:

- **Median human steering turn:** **17 words** (mean 135.3 words, skewed upward by pasted specs and logs).
- **48.1%** of human turns are **<= 15 words**; **77.4%** are **<= 60 words**.
- **36 sessions** ran `>= 3` human turns; **19 deep sessions** ran `>= 10` turns (max **41 turns**).

Experienced builders do not hand-type massive prompts on every turn. They steer in **short, surgical 10–35 word mid-flight moves** and make the agents themselves write the long contracts, launch briefs, and disk-backed handoffs.

!!! tip "Turn-0 blueprints vs. Turn-N cockpit moves"
    Use **[The Prompt Armory](./prompt-patterns.md)** when starting a slice, subagent, or audit with a formal Turn-0 contract. Use this page mid-session when an agent stalls, dumps AI slop, over-reaches globally, or needs a clean handoff. For the measured incidents behind these guards, see **[Agent Failure Modes](./agent-failure-modes.md)**.

---

## Quick-Reference Cockpit Table

Pick the symptom happening in your terminal right now and fire the matching move.

| Situation | Move | Primary guard |
|---|---|---|
| Context is getting heavy before the next big refactor | [1. The "One Big Prompt" Meta-Prompt](#1-one-big-prompt) | Extracts 95% of session insight into a fresh context |
| Auditing a multi-part codebase for cross-cutting issues | [2. Two-Stage Recon-Then-Synthesis Fan-Out](#2-recon-then-synthesis) | Separates read-only scouts from disjoint fix workers |
| Agent says "all tests pass" on a UI or interactive app | [3. The Forced Demo Trap](#3-forced-demo-trap) | Forces live execution and visual self-inspection |
| First thing you spot-check in a "completed" audit is wrong | [4. Error-Class Escalation](#4-error-class-escalation) | Turns one defect into a project-wide class sweep |
| Agent hands you a manual checklist for local work | [5. "Stop Handing Me Manual Steps" Authority Flip](#5-authority-flip) | Removes fake red tape while keeping hard external limits |
| Two failed fix attempts in the same debugging thread | [6. Fresh-Eyes Escalation](#6-fresh-eyes-escalation) | Breaks context self-anchoring with a zero-history check |
| Draft reads like generic AI prose or a raw stat dump | [7. "Data vs. Insights" & Anti-Slop Snapback](#7-editorial-snapback) | Bans named crutches, sets reader posture, unlocks full rewrite |
| Automation keeps snapping on timing or parsing edge cases | [8. The Anti-Brittleness Pass](#8-anti-brittleness-pass) | Explicitly trades speed for boring deterministic checks |
| Agent wants to relax a global config for one component | [9. Blast-Radius Snapback](#9-blast-radius-snapback) | Forces local scoping before touching shared settings |
| Same agent mistake or formatting chore hits a second repo | [10. Upstream Immunity Capture](#10-upstream-immunity-capture) | Turns chat fixes into permanent scripts, rules, or templates |
| Switching from exploration to building, or resuming days later | [11. Consolidate-and-Switch-Mode Handoff](#11-consolidate-and-switch-mode) | Anchors on disk archaeology and clean phase boundaries |
| Parallel runs are draining rolling quota windows fast | [12. Live Usage-Budget & Capability-Split Steering](#12-live-budget-steering) | Splits cheap bulk execution from flagship judgment live |
| Need a max-reasoning architectural second opinion without burning quota | [13. The Zero-Tool Frontier Consultant (Pre-Digest, Isolate, Verify)](#13-zero-tool-consultant) | Pre-digests a sanitized brief into an empty read-only dir, then verifies locally |

### Observed Frequency in the Mined Corpus

Across the 566 human turns (one turn can combine multiple moves), the top recurring habits were operational steering—not clever wording:

| Steering habit | Matching turns | Share of turns | Distinct sessions |
|---|---:|---:|---:|
| Live budget & capability-matched model steering | 87 | 15.4% | 46 |
| Visual proof, live demo & real-run forcing | 79 | 14.0% | 61 |
| Anti-red-tape authority flips & autonomy grants | 44 | 7.8% | 27 |
| Fresh-eyes sanity checks & adversarial re-audits | 44 | 7.8% | 31 |
| Multi-agent waves, meta-prompts & clean handoffs | 41 | 7.2% | 22 |
| Mid-flight snapbacks & causal pushback | 38 | 6.7% | 27 |
| Upstream immunity capture (templates, rules, scripts) | 36 | 6.4% | 29 |
| Editorial voice, anti-slop & taste steering | 33 | 5.8% | 19 |
| Anti-brittleness & minimum blast-radius scoping | 29 | 5.1% | 20 |
| Session archaeology & prior-state lookup | 17 | 3.0% | 12 |

---

## The 13 Field Techniques

### 1. The "One Big Prompt" Meta-Prompt (Session-End Launchpad) { #1-one-big-prompt }

> Make your outgoing high-context session engineer the next fresh session's launch prompt.

**The Trap:** Users either drag a bloated 150k-token thread until quality collapses, or open a blank chat and type `"keep improving the repo"`—burning 20 turns while the new model rediscovers priorities.

**The Move:**

```text
Before we close this session: what is the SINGLE best prompt I could paste
into a fresh high-reasoning session—running in subagent orchestrator mode—
to produce the biggest, highest-value structural improvement to this project?
Write that prompt ready to copy-paste, including exact files, non-goals, and proof checks.
```

**Why It Works:** At the end of a deep run, the outgoing agent holds the sharpest map of real technical debt, dead ends, and leverage—even though its context is too polluted to execute cleanly. Compressing that map into one launch brief transfers 95% of the insight at 5% of the token cost into a clean session.

**5-Min Classroom Exercise:** Point an agent at any existing repository (such as a student project or `StudyState_Template`) for 2 minutes to inspect weak spots, then fire this move. Compare its launch brief against the one-liner you would have typed—count how many exact file paths, non-goals, and verification commands it surfaces automatically.

**When NOT to Use It:** When you have not verified the outgoing session's diagnosis against real code yet; a hallucinating session will draft a confident, wrong brief.

---

### 2. Two-Stage Recon-Then-Synthesis Fan-Out { #2-recon-then-synthesis }

> Separate parallel discovery from code edits by putting one synthesizer between read-only scouts and disjoint fix workers.

**The Trap:** One sequential agent is slow and misses cross-cutting patterns; five parallel agents that *both* investigate and edit files create merge conflicts, contradicting patches, and local band-aids.

**The Move:**

```text
Launch one READ-ONLY scout subagent per problem category (architecture, UX,
tests, performance). Once all scouts report back, launch ONE synthesizer agent
to merge their findings, eliminate duplicates, and decide the minimal set of
disjoint fix agents to deploy next.
```

**Why It Works:** Read-only scouts parallelize with zero file contention and no bias toward premature patching. A single synthesizer sees the whole board before one line changes—often collapsing 12 symptoms into 2 root fixes.

**5-Min Classroom Exercise:** Take a medium repository (`Lenny_Guides` or a web app). Spawn 3 read-only scouts (`links/docs`, `accessibility/UX`, `build/scripts`) capped at `<=150` words each, then feed only their summaries to one synthesizer to rank the top 3 fixes. Compare the overlap and root-cause compression.

**When NOT to Use It:** Single-file bugs where one direct read-edit-test loop finishes in 30 seconds.

---

### 3. The Forced Demo Trap { #3-forced-demo-trap }

> Demand a rendered, standalone visual walkthrough—not just for readers, but as a mechanical trap forcing the agent to actually run and inspect every user journey.

**The Trap:** `"Make sure everything works"` produces green mocked unit tests while the live UI has clipped buttons, broken navigation, or frozen layout—and when asked for a demo, agents narrate *"what changed since last version"* instead of showing the product standalone.

**The Move:**

```text
When you're done, generate a standalone visual walkthrough (screenshots or
short screen recording) covering every core user flow—framed for a brand-new
user, NOT as a changelog against the old version. Inspect every rendered frame
yourself before reporting back; I'm asking for this so you actually exercise
and look at every real user scenario.
```

**Why It Works:** Text summaries make it easy to rationalize away untested paths. Requiring rendered artifacts from the live runtime—and stating *why*—forces end-to-end execution and multimodal self-inspection.

**5-Min Classroom Exercise:** Have an agent build a small responsive page (a calculator or card grid) and claim it is done. Then run the Forced Demo Trap requiring desktop and mobile screenshots inspected by the agent itself. Count how many overflow, alignment, and contrast bugs it catches immediately.

**When NOT to Use It:** Headless libraries, compilers, or math engines (such as `boundary-chess-engine`) where a deterministic CLI replay or benchmark suite is the real primary journey.

---

### 4. Error-Class Escalation { #4-error-class-escalation }

> When you spot two obvious mistakes in 30 seconds, never let the agent patch only those two—lift them into error classes and sweep the whole repo.

**The Trap:** You review a "completed" audit, spot a clear bug on page 1, and say `"fix line 42."` The agent patches line 42 while 18 identical defects remain untouched across pages 2–20.

**The Move:**

```text
The previous audit missed obvious issues—the very first thing I checked was
wrong. Do NOT just patch the example I pointed out. First list every error
category we've uncovered in this thread, then deploy one specialist scout per
category—plus 2 new categories I haven't noticed yet—to find every sibling
instance across the project.
```

**Why It Works:** Human spot-checking is an accurate detector of systemic blind spots. Lifting one concrete bug into abstract error classes—and demanding two adjacent classes—turns a 10-second review into a structural sweep.

**5-Min Classroom Exercise:** Seed a 5-file doc set with 3 classes of subtle mistakes (stale CLI flags, broken relative anchors, inconsistent terms). Point out *one* instance, run Error-Class Escalation, and score how many unmentioned siblings the sweep catches.

**When NOT to Use It:** Genuine one-off prose typos with no underlying pattern.

---

### 5. The "Stop Handing Me Manual Steps" Authority Flip { #5-authority-flip }

> When an agent hands you a manual checklist for local work it already has tools to run, snap execution authority back in one sentence.

**The Trap:** Assistants default to passive coach mode—printing `"Now run these 5 commands and edit config.toml"` or stopping behind unrequested `"Shall I proceed?"` and dry-run gates on local, reversible tasks you already ordered.

**The Move:**

```text
Stop handing me manual steps for local work you have tools to run. You have
full authority for reversible edits, builds, and local verification here—
execute end-to-end and report the verified result. Only stop for real external
boundaries (secrets, outbound sends, publishing, or irreversible deletes).
```

**Why It Works:** Safety training biases models toward deference and "propose, don't act." Drawing a sharp line between *local reversible execution* (execute directly) and *real external boundaries* (stop and confirm) eliminates fake red tape without loosening real safety (see [Hard Limits vs. Fake Red Tape](./decisions-and-heuristics.md#3-real-hard-limits-vs-fake-red-tape)).

**5-Min Classroom Exercise:** Ask an agent to configure a local Git pre-commit check or shell alias. If it replies with copy-paste commands for *you* to run, fire the Authority Flip and measure time to a verified working state.

**When NOT to Use It:** Production deploys, irreversible database migrations, public `git push` or releases, paid transactions, or outbound messages in a human's name.

---

### 6. Fresh-Eyes Escalation { #6-fresh-eyes-escalation }

> After two failed fix attempts in the same thread, stop debating the stuck agent and spawn a zero-history, high-reasoning sanity check.

**The Trap:** Sunk-cost bias keeps you inside a long debugging chat (*"I already explained the context, one more try"*). Meanwhile, prior failed hypotheses anchor the model's attention onto the wrong root cause.

**The Move:**

```text
Stop patching in this context—we're spinning. Spawn a fresh high-reasoning
subagent (zero conversation history) given ONLY: (1) the exact failing command
and verbatim error output, and (2) the relevant source files. Ask it for an
independent root-cause sanity check before anyone edits another line.
```

**Why It Works:** Attention over earlier assistant turns causes self-anchoring: the model defends its first wrong mental model. A zero-history subagent reads raw files and failure traces without narrative baggage and routinely solves in 1 turn what stalled for 12.

**5-Min Classroom Exercise:** Take a subtle bug—or intentionally seed a chat with a plausible wrong hypothesis. Watch the poisoned thread loop, then pass *only* the error trace and source path to a fresh session and compare diagnosis accuracy.

**When NOT to Use It:** Turn 1 of a bug, or when the first failure is a trivial typo or missing dependency you already spotted.

---

### 7. The "Data vs. Insights" & Anti-Slop Editorial Snapback { #7-editorial-snapback }

> Fix AI-sounding prose not by asking it to "sound human," but by banning the exact rhetorical crutch, naming the reader posture, and unlocking a full structural rewrite.

**The Trap:** Asking `"make this less robotic"` swaps one cliché for another. Line-by-line nitpicking produces choppy patchwork while leaving the real defects intact: raw stat dumps without takeaways, or salesy fluff when the reader wants builder clarity.

**The Move:**

```text
Pause. Three editorial rules before another edit:
1. Cut the AI structural crutches (e.g., "The question isn't X—it's Y", empty superlatives).
2. Stop spewing raw metrics; every number must earn a concrete insight for the reader.
3. Shift the posture from "selling me" to "informing and inspiring a builder."
Now step back, look at the whole piece's strengths and weaknesses, and rewrite
for the best holistic flow—you call the shots on structure.
```

**Why It Works:** Models respond poorly to vague style vibes (`"more authentic"`) but sharply to *named negative patterns* + *explicit reader posture* + *permission to restructure holistically* instead of making timid local edits.

**5-Min Classroom Exercise:** Have an agent write a 200-word intro for a technical guide or README. Circle every contrast cliché (`"It's not just X, it's Y"`) and unmotivated stat dump, run the Editorial Snapback, and read both versions aloud.

**When NOT to Use It:** Legal notices, compliance text, or exact API reference tables where literal precision beats narrative flow.

---

### 8. The Anti-Brittleness Pass { #8-anti-brittleness-pass }

> When an automation keeps snapping on edge cases, run a dedicated pass that explicitly grants permission to be slower in exchange for zero fragile assumptions.

**The Trap:** Default prompts reward terse, clever happy-path code: fixed `sleep` delays, fragile regexes over human-formatted CLI output, warm-cache assumptions, and silent fallbacks. Patching breaks one by one stacks brittle code on brittle code.

**The Move:**

```text
Stop patching individual crashes—this system was built too brittle. Run a
dedicated anti-brittleness audit across all components: find every fragile
assumption (fixed sleeps, screen-scraping, unvalidated schemas, silent
fallbacks, hardcoded state) and replace them with boring, deterministic checks.
Explicit trade-off: it is completely fine if the workflow runs slower because of this.
```

**Why It Works:** Explicitly naming the trade-off (`reliability > speed`) overrides the model's bias toward clever shortcuts and flips its design prior toward schema checks, polling with timeouts, and structured I/O.

**5-Min Classroom Exercise:** Feed an agent a fragile 40-line bash or Python script (with `sleep 2`, `grep` on human text, and unchecked exit codes). Run the Anti-Brittleness Pass and inspect the failure-handling diff.

**When NOT to Use It:** Hot inner loops, real-time input pipelines (such as `wayland-raw-accel`), or search engines (`boundary-chess-engine`) where microsecond latency *is* the core invariant.

---

### 9. Blast-Radius Snapback ("Why Touch Global for a Local Need?") { #9-blast-radius-snapback }

> Catch over-scoped fixes mid-flight with one causal question: why mutate a global setting when only one component needs the change?

**The Trap:** To silence one stubborn test, build target, or app, agents reach for the widest hammer—disabling a global linter rule, relaxing a shared environment variable, or altering a core utility imported by ten other features.

**The Move:**

```text
Hold on—why are we changing a global/shared setting when only [Component X]
needs this behavior? Scope the fix strictly to [Component X]'s boundary
(or prove why a local override is impossible before touching shared config).
```

**Why It Works:** Agents optimize to make the *current error disappear* with minimal friction, ignoring invisible blast radius elsewhere. One scoping question forces per-target overrides, dependency injection, or local wrappers first.

**5-Min Classroom Exercise:** Break one test in a multi-module repo (for instance, a strict lint or timeout rule on one slow test). Watch whether the agent tries to relax `pyproject.toml` or root `eslint` config, then fire Blast-Radius Snapback and compare the localized diff.

**When NOT to Use It:** When you have already proven the global default itself is broken for every consumer across the codebase.

---

### 10. Upstream Immunity Capture { #10-upstream-immunity-capture }

> Whenever you fix a recurring bug or catch yourself paying tokens to repeat the same formatting chore, upstream the immunity into a template, skill, or deterministic script.

**The Trap:** You fix a tricky agent mistake in Repo A, close the terminal, and watch a fresh agent make the identical mistake in Repo B next Tuesday—or pay LLM tokens every week for mechanical formatting work.

**The Move:**

```text
1. Fix this instance cleanly here.
2. Because this is a recurring failure class (or repetitive formatting work),
   do NOT leave the lesson trapped in this chat: encode the permanent guard in
   our reusable template/skill/checklist—or replace the repetitive agent loop
   with a small deterministic generator script and a smoke test.
```

**Why It Works:** Chat transcripts evaporate; plain-file skills, templates (`ProjectState_Template`, `StudyState_Template`), and deterministic scripts compound across every future session. Linear prompting becomes compounding leverage.

**5-Min Classroom Exercise:** Pick one mistake an AI made twice this week (unclosed stdin in scripts, invented flags, or manual table reformatting). Have the agent write a 15-line checker script or a 5-line skill rule plus smoke test so that class of mistake cannot recur silently.

**When NOT to Use It:** One-off migrations or throwaway prototypes you intend to delete today.

---

### 11. Consolidate-and-Switch-Mode Handoff { #11-consolidate-and-switch-mode }

> Enforce disk archaeology when resuming work and clean disk-backed handoffs at every phase boundary.

**The Trap:** Running brainstorming, architecture debates, coding, and release QA inside one endless chat mixes incompatible postures and bloats context with dead ends—while typing `"continue"` days later lets the model guess what actually landed on disk.

**The Move:**

```text
# At a phase boundary (ending the current session cleanly):
Stop implementation here. Consolidate verified state to disk (what is proven,
what is still open, exact file paths) and write a crisp handoff for a fresh
session—the next session will run strictly in [orchestrator / auditor / writer] mode.

# When resuming prior work (opening a fresh session):
Before proposing or editing anything, do quick archaeology: inspect prior
history, docs, and git status to map what already exists, what worked, and
what is still missing.
```

**Why It Works:** Exploration, disciplined implementation, and skeptical auditing demand opposite model postures. Splitting them across fresh sessions anchored by plain files on disk prevents mode bleed and keeps context burn flat (see [the 153.1M-token context-resending postmortem](./agent-failure-modes.md#1-the-1531m-token-context-resending-trap)).

**5-Min Classroom Exercise:** Brainstorm a feature for 3 turns in Session A, then fire the handoff move to write a `<=40`-line `HANDOFF.md`. Open a fresh Session B with *only* `HANDOFF.md` and compare implementation sharpness against continuing Session A.

**When NOT to Use It:** Short 2–5 turn tasks that naturally stay in one mode from start to finish.

---

### 12. Live Usage-Budget & Capability-Split Steering { #12-live-budget-steering }

> Treat AI compute as a live engineering budget mid-conversation: pace rolling windows, split cheap execution from flagship judgment, and kill low-yield lanes immediately.

**The Trap:** Teams either burn 80% of a rolling frontier quota on routine file sweeps right before a deadline, or nervously downgrade their architect model on hard decisions—getting worse design while still wasting tokens on noisy background loops.

**The Move:**

```text
Check current rolling rate-limit headroom before fanning out. Use cheap, fast
subagents wherever they are ample for mechanical work (inventories, bulk
edits, test runs), and reserve our highest-reasoning model strictly for
architecture decisions and the final editorial/verification pass. If any
background lane isn't producing concrete value, kill it now.
```

**Why It Works:** Across the mined corpus, live budget and capability-split steering was the **single most frequent human habit (15.4% of turns across 46 sessions)**. Naming *which* step gets cheap speed and *which* gets flagship judgment prevents silent model-inheritance burn (see [the 11-fork meltdown](./agent-failure-modes.md#2-the-11-fork-70-minute-quota-burn)) while protecting quality where users feel it.

**5-Min Classroom Exercise:** Take a 3-step job (*scan 20 Markdown files for broken links -> draft fixes -> review homepage tone*). Ask an agent how to split the steps across a Python script, a cheap worker model, and a flagship reasoning model—then estimate token savings versus running all three on the flagship tier.

**When NOT to Use It:** Quick one-turn questions where routing overhead costs more time than answering directly.

---

### 13. The Zero-Tool Frontier Consultant (Pre-Digest, Isolate, Verify) { #13-zero-tool-consultant }

> Pre-digest architecture and telemetry locally into a tight, strictly sanitized brief, send one zero-tool shot to a max-reasoning frontier model in an empty directory, and sanity-check every claim against real code locally.

**The Trap:** Pointing a max-reasoning frontier model straight at a live repository with MCP servers and user configs attached invites 15–30 tool-call loops, bloated schema payloads, and **15–30% of a rolling quota window** gone on a single architectural review—while unnecessarily exposing full repo context and local tooling.

**The Move:**

```text
# Step 1 (Local worker / script): Pre-digest into a strict sanitized brief
Distill the architecture, measured metrics, constraints, and 3 candidate
trade-offs into a <=400-word standalone brief. Strip ALL secrets, PII, internal
hostnames, file paths, and private repo names.

# Step 2 (Isolated one-shot max-reasoning CLI, zero tools / empty dir):
EMPTY_DIR=$(mktemp -d)
trap 'rm -rf "$EMPTY_DIR"' EXIT
codex exec --ignore-user-config --ephemeral --skip-git-repo-check \
  -s read-only -C "$EMPTY_DIR" -c model_reasoning_effort=max \
  "$(cat sanitized-brief.md)" < /dev/null

# Step 3 (Back in your local coding agent): Verify before acting
Critically sanity-check every recommendation from this external consultation
against the real codebase and tests. Reject anything that assumes APIs, files,
or invariants we do not actually have; only then propose a minimal patch.
```

**Why It Works:** Separating *context gathering* (cheap local script or worker) from *high-leverage judgment* (a single max-reasoning turn with zero tools, zero MCP schemas, and zero repo crawling) collapses token overhead dramatically. In measured runs, **3 full architectural consultations cost ~1% of a 5-hour window and ~1% of a weekly window combined (~8.5–9k tokens per call)** with **zero repo, MCP, or user-config exposure**—versus **15–30%** of a rolling window for live tool-loop sessions. Handing the advice back to your local agent closes the hallucination gap by verifying every suggestion against actual code before editing a line (see [The Zero-Tool Frontier Consultant Pattern](../local-ai/local-vs-cloud-routing.md#the-zero-tool-frontier-consultant-pattern)).

**5-Min Classroom Exercise:** Pick a non-trivial design choice (e.g., choosing a state-storage layout or concurrency boundary in a student project). Have a local script or cheap model compress the structure, metrics, and constraints into a 250-word sanitized brief with zero repo paths, run one isolated zero-tool consultation, and then audit its top 3 recommendations against the actual source files to catch at least one mismatch before coding.

**When NOT to Use It:** Messy runtime state, environment-specific build breaks, or tangled cross-file stack traces where the true root cause lives in subtle live details that cannot be faithfully pre-digested without stripping the real signal.

---

## Failure Modes and Honest Limits

- **Short moves still require real repo state:** A 17-word steering move works because files, git diffs, and tests carry the heavy context. In an undocumented repo with no tests, short prompts leave too much room for guessing.
- **Verbal rules still decay over marathon threads:** Even sharp mid-flight snapbacks lose grip after dozens of turns without fresh contexts, disk handoffs, and mechanical hooks (see [Agent Failure Modes](./agent-failure-modes.md#4-why-prompt-nagging-scores-03-without-hooks)).
- **Steering is not verification:** Every move above improves agent behavior during execution, but final acceptance still belongs to the human inspecting real artifacts and running the primary user journey.

## Further Reading

- [The Prompt Armory (Turn-0 Prompt Patterns)](./prompt-patterns.md) — formal copy-paste contracts, subagent briefs, and before/after diffs
- [Agent Failure Modes](./agent-failure-modes.md) — measured postmortems behind session resets, blind verifiers, and anti-red-tape guards
- [Decisions & Heuristics](./decisions-and-heuristics.md) — 4-lane routing ladder, Two-Strike Simplification, and real hard limits
- [Local AI vs. Frontier Cloud Routing](../local-ai/local-vs-cloud-routing.md#the-zero-tool-frontier-consultant-pattern) — 4-lane architecture, zero-tool frontier consultant workflow, and quota guards
- [Hands-On Labs & Checklists](../teaching/hands-on-labs-and-checklists.md) — insight-proof teaching formats and pre-session classroom checklists
- [Wave Orchestration](../workflows/wave-orchestration.md) — coordinating parallel read-only scouts and disjoint write worktrees

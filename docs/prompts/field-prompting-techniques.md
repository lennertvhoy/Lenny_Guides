---
title: Field Prompting Techniques
description: Sixteen short mid-session steering moves mined from 129 real coding-agent sessions (566 human turns, median 17 words) and a 966-prompt follow-up across four CLIs (median 16 words), each with trap, copy-paste move, and 5-minute drill.
---

# Field Prompting Techniques: 16 Live Steering Moves

Introductory prompt guides teach you to write 400-word essays on every turn. Real session transcripts tell the opposite story.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/field-prompting.mp3"
  data-key="lg-field-prompting"
  data-title="Why 16-Word Mid-Flight Steering Beats Essay Prompts"
  data-duration="484.13"
  data-chapters='[{"title":"Why 16-Word Steering Beats 400-Word Essays","start":0.0,"end":99.42},{"title":"Forcing Live Proof, Sweeping Error Classes, and Cutting Red Tape","start":99.42,"end":188.03},{"title":"Breaking Context Loops, Editorial Bloat, and Blast Radius","start":188.03,"end":342.81},{"title":"Parallel Scouts, Hold Lines, and Zero-Tool Consultations","start":342.81,"end":484.13}]'>
  <p class="lvh-audio-fallback">Audio companion: <a href="/Lenny_Guides/assets/audio/field-prompting.mp3">Download MP3</a> (enable JavaScript for chapter controls).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Read full audio transcript</summary>
  <h4>Why 16-Word Steering Beats 400-Word Essays</h4>
  <p>Most prompting guides teach you to write four-hundred-word essays on every turn. What do real coding-agent transcripts actually show?</p>
  <p>Across sixteen hundred local transcripts from three coding CLIs, filtering out automated tool payloads leaves one hundred twenty-nine interactive human sessions and five hundred sixty-six human turns. The median turn is seventeen words. Forty-eight point one percent of turns are fifteen words or fewer, and over three-quarters are sixty words or fewer. The mean reaches one hundred thirty-five words only when someone pastes a spec or error log.</p>
  <p>A follow-up mine of nine hundred sixty-six unique sanitized user prompts across four coding CLIs (four hundred seventy-four from Antigravity, two hundred forty-six from OpenCode, two hundred twenty-two from Claude Code, and twenty-four from Codex) confirmed the exact same pattern: a median of sixteen words, with forty-eight point nine percent at fifteen words or fewer and seventy-two point four percent at thirty words or fewer.</p>
  <p>Short turns work because files, Git diffs, and tests carry the detail. Start a slice with a structured Turn-zero contract, then steer mid-flight with sixteen short ten-to-thirty-five-word moves while letting agents generate the long handoffs and briefs.</p>
  <p>Takeaway: stop writing repetitive essays mid-session. Let files carry the state, and steer in short, concrete moves.</p>
  <h4>Forcing Live Proof, Sweeping Error Classes, and Cutting Red Tape</h4>
  <p>What do you say when an agent claims all tests pass while the live UI is broken, or hands you manual commands for local work it can run itself? Three moves fix this fast.</p>
  <p>First is the Forced Demo Trap, appearing in fourteen percent of turns across sixty-one sessions. Require screenshots or a short visual walkthrough of every core flow framed for a brand-new user, and require the agent to inspect every rendered frame itself before reporting back. Second is Error-Class Escalation. When your very first spot-check is wrong, never just say fix line forty-two. Have the agent list every error category uncovered so far, add two new categories you have not noticed yet, and sweep the whole project for sibling bugs. Third is the Authority Flip. When an assistant slips into passive coach mode or stops behind unrequested approval gates on local reversible work, tell it clearly: execute reversible local edits, builds, and verification end to end, and only stop for real external boundaries like secrets, publishing, or irreversible deletes.</p>
  <p>Takeaway: require rendered proof on visual work, escalate one bug into a repo-wide class sweep, and cut fake red tape while keeping real external boundaries firm.</p>
  <h4>Breaking Context Loops, Editorial Bloat, and Blast Radius</h4>
  <p>What happens when a debugging thread spins after two failed fixes, a draft swells with polite filler, or an agent tries to silence one stubborn test by relaxing a global linter rule? Nine reset, pruning, and snapback moves restore control.</p>
  <p>After two failed attempts, fire Fresh-Eyes Escalation: stop patching in the polluted context and spawn a zero-history sub-agent given only the failing command, exact error output, and relevant source files. When a long thread gets heavy before a big refactor, use the One Big Prompt move: ask the outgoing session to compress its map of dead ends into one copy-paste launch prompt for a fresh session, complete with exact files, non-goals, and proof checks. At phase boundaries between exploring, building, and auditing, use a Consolidate-and-Switch-Mode handoff to write verified state to disk and reset.</p>
  <p>Whenever you hand off an unsolved bug or open audit without biasing the next model's judgment, use the Unbiased Raw-Observations Dump: log only exact file paths, raw commands, and observed outputs with zero theories or preferred conclusions so the fresh session reasons independently.</p>
  <p>When an agent reaches for a shared config to fix one component, use Blast-Radius Snapback to force a local override first. For scripts full of fixed sleeps and fragile regexes, run an Anti-Brittleness Pass stating explicitly that slower, boring deterministic checks are fine. For robotic prose or stat dumps, use an Editorial Snapback naming banned crutches and setting a plain builder-to-builder tone.</p>
  <p>When an entire guide, deck, or module feels bloated and mediocre, fire the Seven-Out-of-Ten Salvage-or-Cut Editorial Prune: grade every section honestly, keep what clears seven out of ten, tighten what is close, and delete the weak filler instead of polishing it forever. And whenever the same mistake hits a second repo, run Upstream Immunity Capture so the guard lives permanently in a script, skill, or checklist.</p>
  <p>Takeaway: treat polluted context like a dirty workbench. Reset cleanly to unbiased disk facts, cut weak filler early, keep edits scoped locally, and encode recurring fixes into scripts.</p>
  <h4>Parallel Scouts, Hold Lines, and Zero-Tool Consultations</h4>
  <p>How do you audit a multi-part codebase, pause cleanly when rolling quota spikes, or get a max-reasoning second opinion without torching your budget? Separate read-only scouts, cheap bulk lanes, graceful stop rules, and isolated frontier judgment.</p>
  <p>Live budget and capability-split steering was the single most common habit in the original corpus at fifteen point four percent of turns across forty-six sessions. For broad audits, use Two-Stage Recon-Then-Synthesis: spawn read-only scouts per category with zero file contention, then feed only their summaries to one synthesizer who picks the minimal set of disjoint fix workers. Keep mechanical work on cheap sub-agents and check rolling headroom before fanning out.</p>
  <p>When a rolling quota window hits your ninety percent hold line mid-run, fire the Graceful Hold-Line Wrap-Up: forbid new tasks, finish only the single edit already in hand or revert half-finished files, run one targeted test, commit only verified files by explicit name, and write the exact resume state to disk before exiting.</p>
  <p>For high-stakes architecture reviews, never point a max-reasoning model straight at a live repo with MCP (Model Context Protocol) tool servers attached, which easily burns fifteen to thirty percent of a rolling window in tool loops. Use the Zero-Tool Frontier Consultant pattern: pre-digest the architecture, metrics, and trade-offs into a sanitized brief under four hundred words with all secrets and paths stripped, run one isolated read-only call in an empty directory, and verify every suggestion against real code before patching. In measured runs, three full consultations cost roughly one percent of a five-hour window and one percent of a weekly window combined, around eight and a half to nine thousand tokens per call.</p>
  <p>Takeaway: gather context locally and cheaply, wrap up cleanly at the ninety percent hold line, spend frontier reasoning on clean pre-digested questions, and verify every external recommendation against real code.</p>
</details>

Across **1,600 local transcripts** from one developer's work across three coding-agent **CLIs** (command-line interfaces), after filtering out automated worker briefs and tool payloads to isolate **129 interactive human sessions (566 human turns)**, the length distribution is sharp:

- **Median human steering turn:** **17 words** (mean 135.3 words, pulled upward by pasted specs and logs).
- **48.1%** of turns are **15 words or fewer**; **77.4%** are **60 words or fewer**.
- **36 sessions** ran 3+ human turns; **19 deep sessions** ran 10+ turns (max 41).

In practice, you do not type long essays every turn. You steer in **short 10 to 35 word mid-flight moves** and let the agents generate the long contracts, launch briefs, and disk-backed handoffs.

!!! tip "Turn-0 blueprints vs. Turn-N steering"
    Use **[Copy-Paste Prompt Patterns](prompt-patterns.md)** when starting a slice, subagent, or audit with a formal Turn-0 contract. Use this page mid-session when an agent stalls, writes generic fluff, over-reaches globally, or needs a clean handoff.

---

## Quick-Reference Cockpit Table

Pick what is going wrong in your terminal right now and use the matching move.

| Situation | Move | Primary guard |
|---|---|---|
| Context is getting heavy before the next big refactor | [1. The "One Big Prompt" Meta-Prompt](#1-one-big-prompt) | Extracts 95% of session insight into a fresh context |
| Auditing a multi-part codebase for cross-cutting issues | [2. Recon-Then-Synthesis Fan-Out](#2-recon-then-synthesis) | Separates read-only scouts from disjoint fix workers |
| Agent says "all tests pass" on a UI or interactive app | [3. The Forced Demo Trap](#3-forced-demo-trap) | Forces live execution and visual self-inspection |
| First thing you spot-check in a "completed" audit is wrong | [4. Error-Class Escalation](#4-error-class-escalation) | Turns one defect into a project-wide class sweep |
| Agent hands you a manual checklist for local work | [5. Authority Flip](#5-authority-flip) | Removes fake red tape while keeping real boundaries |
| Two failed fix attempts in the same debugging thread | [6. Fresh-Eyes Escalation](#6-fresh-eyes-escalation) | Breaks context self-anchoring with a zero-history check |
| Draft reads like generic AI prose or a raw stat dump | [7. Anti-Slop Editorial Snapback](#7-editorial-snapback) | Bans named crutches, sets reader posture, unlocks rewrite |
| Automation keeps snapping on timing or parsing edge cases | [8. The Anti-Brittleness Pass](#8-anti-brittleness-pass) | Explicitly trades speed for boring deterministic checks |
| Agent wants to relax a global config for one component | [9. Blast-Radius Snapback](#9-blast-radius-snapback) | Forces local scoping before touching shared settings |
| Same mistake or formatting chore hits a second repo | [10. Upstream Immunity Capture](#10-upstream-immunity-capture) | Turns chat fixes into permanent scripts, rules, or templates |
| Switching from exploration to building, or resuming days later | [11. Consolidate-and-Switch-Mode Handoff](#11-consolidate-and-switch-mode) | Anchors on disk archaeology and clean phase boundaries |
| Parallel runs are draining rolling quota windows fast | [12. Live Budget & Capability-Split Steering](#12-live-budget-steering) | Splits cheap bulk execution from flagship judgment live |
| Need a max-reasoning architectural second opinion cheaply | [13. Zero-Tool Frontier Consultant](#13-zero-tool-consultant) | Pre-digests a sanitized brief into an empty read-only dir |
| Rolling quota hits the 90% hold line while workers are active | [14. The Graceful Hold-Line Wrap-Up](#14-graceful-hold-line-wrap-up) | Stops new tasks, commits verified files, and logs resume state |
| Handing off an unsolved bug or audit to a fresh session | [15. The Unbiased Raw-Observations Dump](#15-unbiased-raw-observations-dump) | Passes raw facts and error logs with zero leading theories |
| A guide, deck, or module is bloated with mediocre filler | [16. The 7/10 Salvage-or-Cut Editorial Prune](#16-salvage-or-cut-editorial-prune) | Triages every section honestly so weak fluff gets cut, not polished |

### Observed Frequency in the 129-Session Corpus

| Steering habit | Mapped techniques | Matching turns | Share of turns | Distinct sessions |
|---|---|---:|---:|---:|
| Live budget & capability-matched model steering | [#12](#12-live-budget-steering) | 87 | 15.4% | 46 |
| Visual proof, live demo & real-run forcing | [#3](#3-forced-demo-trap) | 79 | 14.0% | 61 |
| Anti-red-tape authority flips & autonomy grants | [#5](#5-authority-flip) | 44 | 7.8% | 27 |
| Fresh-eyes sanity checks & adversarial re-audits | [#4](#4-error-class-escalation), [#6](#6-fresh-eyes-escalation) | 44 | 7.8% | 31 |
| Multi-agent waves, meta-prompts & clean handoffs | [#1](#1-one-big-prompt), [#2](#2-recon-then-synthesis), [#11](#11-consolidate-and-switch-mode) | 41 | 7.2% | 22 |
| Mid-flight snapbacks & causal pushback | [#4](#4-error-class-escalation), [#9](#9-blast-radius-snapback) | 38 | 6.7% | 27 |
| Upstream immunity capture (templates, rules, scripts) | [#10](#10-upstream-immunity-capture) | 36 | 6.4% | 29 |
| Editorial voice, anti-slop & taste steering | [#7](#7-editorial-snapback) | 33 | 5.8% | 19 |
| Anti-brittleness & minimum blast-radius scoping | [#8](#8-anti-brittleness-pass), [#9](#9-blast-radius-snapback) | 29 | 5.1% | 20 |
| Session archaeology & prior-state lookup | [#11](#11-consolidate-and-switch-mode) | 17 | 3.0% | 12 |

*Note: **Technique #13 ([Zero-Tool Frontier Consultant](#13-zero-tool-consultant))** and **Techniques #14 to #16** were added after the original 129-session three-CLI audit, so they do not have rows in the historical frequency table above.*

!!! info "Follow-up 966-prompt mine across four coding CLIs (Antigravity, OpenCode, Claude Code, Codex)"
    A broader follow-up audit mined **966 unique sanitized user prompts** across four coding CLIs (**474 Antigravity**, **246 OpenCode**, **222 Claude Code**, **24 Codex**). It reproduced the exact same short-turn steering profile: **median 16.0 words** (mean 23.0 words), with **48.9% at 15 words or fewer** and **72.4% at 30 words or fewer**. That expanded corpus surfaced three additional recurring mid-flight moves now documented as **Techniques #14, #15, and #16** below.

---

## The 16 Field Techniques

### 1. The "One Big Prompt" Meta-Prompt { #1-one-big-prompt }

**The Trap:** Dragging a bloated 150k-token thread until quality collapses, or opening a blank chat with `"keep improving the repo"` and burning 20 turns rediscovering priorities.

**The Move:**

```text
Before we close this session: what is the SINGLE best prompt I could paste
into a fresh high-reasoning session (acting as coordinator / planner) to produce
the biggest, highest-value structural improvement to this project? Write that
prompt ready to copy-paste, including exact files, non-goals, and proof checks.
```

**Why it works:** The outgoing session holds the sharpest map of debt and dead ends even when its context is too polluted to execute cleanly. Compressing that map into one launch brief transfers the insight into a fresh session at a fraction of the token cost.

**5-Min Drill:** Point an agent at any repo for 2 minutes to inspect weak spots, then fire this move. Count how many exact file paths, non-goals, and verification commands it surfaces compared to a one-liner you would have typed. *Skip when* you have not verified the outgoing session's diagnosis against real code yet.

---

### 2. Two-Stage Recon-Then-Synthesis Fan-Out { #2-recon-then-synthesis }

**The Trap:** One sequential agent misses cross-cutting issues; five parallel agents that both investigate and edit create merge conflicts and local band-aids.

**The Move:**

```text
Launch one READ-ONLY scout subagent per problem category (architecture, UX,
tests, performance). Once all scouts report back, launch ONE synthesizer agent
to merge their findings, eliminate duplicates, and decide the minimal set of
disjoint fix agents to deploy next.
```

**Why it works:** Read-only scouts run in parallel with zero file contention. One synthesizer sees the entire board before a single line changes, often collapsing 12 symptoms into 2 root fixes.

**5-Min Drill:** Spawn 3 read-only scouts (`links/docs`, `accessibility/UX`, `build/scripts`) capped at 150 words each on a medium repo, then feed only their summaries to one synthesizer to pick the top 3 fixes. *Skip for* single-file bugs.

---

### 3. The Forced Demo Trap { #3-forced-demo-trap }

**The Trap:** `"Make sure everything works"` yields green mocked tests while the live UI has clipped buttons or broken layout, and asking for a demo produces a changelog instead of a fresh walkthrough.

**The Move:**

```text
When you're done, generate a standalone visual walkthrough (screenshots or
short screen recording) covering every core user flow, framed for a brand-new
user rather than a changelog against the old version. Inspect every rendered
frame yourself before reporting back so you actually exercise and view every flow.
```

**Why it works:** Requiring rendered artifacts from the live runtime forces end-to-end execution and multimodal self-inspection instead of prose rationalization.

**5-Min Drill:** Ask an agent to build a small responsive card grid, wait for "done," then fire this move requiring desktop and mobile screenshots inspected by the agent itself. *Skip for* headless libraries where a CLI replay is the real primary journey.

---

### 4. Error-Class Escalation { #4-error-class-escalation }

**The Trap:** You spot a clear bug on page 1, say `"fix line 42,"` and 18 sibling defects stay untouched across pages 2 to 20.

**The Move:**

```text
The previous audit missed obvious issues: the very first thing I checked was
wrong. Do NOT just patch the example I pointed out. First list every error
category we've uncovered in this thread, then deploy one specialist scout per
category (plus 2 new categories I haven't noticed yet) to find every sibling
instance across the project.
```

**Why it works:** Human spot-checking quickly exposes systemic blind spots. Lifting one concrete flaw into abstract error classes turns a 10-second check into a repo-wide sweep.

**5-Min Drill:** Seed a 5-file doc set with 3 classes of subtle mistakes (stale flags, broken anchors, inconsistent terms), point out *one* instance, and score how many siblings the sweep finds. *Skip for* genuine one-off typos.

---

### 5. The "Stop Handing Me Manual Steps" Authority Flip { #5-authority-flip }

**The Trap:** Assistants slip into passive coach mode, printing copy-paste steps or stopping behind unrequested `"Shall I proceed?"` gates on local, reversible work you already ordered.

**The Move:**

```text
Stop handing me manual steps for local work you have tools to run. You have
full authority for reversible edits, builds, and local verification here:
execute end-to-end and report the verified result. Only stop for real external
boundaries (secrets, outbound sends, publishing, or irreversible deletes).
```

**Why it works:** Drawing a crisp line between local reversible execution and real external boundaries removes fake red tape without loosening real safety (see [Safety Boundaries](../safety/boundaries.md)).

**5-Min Drill:** Ask an agent to configure a local Git pre-commit check; if it hands you commands to run manually, fire this move and compare time to a verified working setup. *Skip for* production deploys, public pushes, or outbound messages.

---

### 6. Fresh-Eyes Escalation { #6-fresh-eyes-escalation }

**The Trap:** Sunk-cost bias keeps you debating a stuck thread while prior failed guesses anchor the model's attention onto the wrong cause.

**The Move:**

```text
Stop patching in this context; we're spinning. Spawn a fresh high-reasoning
subagent (zero conversation history) given ONLY: (1) the exact failing command
and verbatim error output, and (2) the relevant source files. Ask it for an
independent root-cause sanity check before anyone edits another line.
```

**Why it works:** A zero-history subagent reads raw files and failure traces without narrative baggage and routinely solves in one turn what stalled for twelve.

**5-Min Drill:** Seed a chat with a plausible wrong hypothesis, watch it loop, then pass only the error trace and source path to a fresh session and compare accuracy. *Skip on* Turn 1 or obvious typos.

---

### 7. The "Data vs. Insights" & Anti-Slop Editorial Snapback { #7-editorial-snapback }

**The Trap:** Asking `"make this less robotic"` trades one cliché for another while leaving raw stat dumps and promotional fluff intact.

**The Move:**

```text
Pause. Three editorial rules before another edit:
1. Cut AI structural crutches (e.g., "The question isn't X—it's Y", empty superlatives).
2. Stop spewing raw metrics; every number must earn a concrete insight for the reader.
3. Shift the posture from "selling me" to "informing a builder plainly."
Now step back, assess the whole piece's strengths and weaknesses, and rewrite
for the cleanest flow. You call the shots on structure.
```

**Why it works:** Models respond poorly to vague style requests (`"sound human"`) and sharply to named negative patterns paired with explicit reader posture and permission to restructure holistically.

**5-Min Drill:** Circle every contrast cliché and unmotivated metric in a 200-word draft README, apply this move, and read both versions aloud. *Skip for* legal notices or strict API reference tables.

---

### 8. The Anti-Brittleness Pass { #8-anti-brittleness-pass }

**The Trap:** Default prompts produce clever happy-path scripts full of fixed `sleep` calls, fragile regexes over human CLI output, and silent fallbacks.

**The Move:**

```text
Stop patching individual crashes; this system is too brittle. Run a dedicated
anti-brittleness audit across all components: find every fragile assumption
(fixed sleeps, screen-scraping, unvalidated schemas, silent fallbacks, hardcoded
state) and replace them with boring, deterministic checks. It is completely fine
if the workflow runs slower because of this.
```

**Why it works:** Stating `reliability > speed` explicitly overrides the model's bias toward clever shortcuts and pushes it toward schema checks, polling with timeouts, and structured I/O.

**5-Min Drill:** Give an agent a fragile 40-line script with `sleep 2` and unchecked exit codes, fire this move, and inspect the failure-handling diff. *Skip for* microsecond hot loops.

---

### 9. Blast-Radius Snapback { #9-blast-radius-snapback }

**The Trap:** To silence one stubborn test or build error, agents reach for the widest hammer: disabling a global linter rule or mutating shared config imported everywhere.

**The Move:**

```text
Hold on: why are we changing a global/shared setting when only [Component X]
needs this behavior? Scope the fix strictly to [Component X]'s boundary, or
prove why a local override is impossible before touching shared config.
```

**Why it works:** One causal question blocks invisible blast radius and forces per-target overrides or local wrappers first.

**5-Min Drill:** Break one slow test in a multi-module repo; if the agent tries to edit root linter or timeout settings, fire this move and compare the localized diff. *Skip when* the global default itself is proven broken for every consumer.

---

### 10. Upstream Immunity Capture { #10-upstream-immunity-capture }

**The Trap:** You fix a recurring agent mistake in Repo A, close the terminal, and watch a fresh agent repeat the identical mistake in Repo B next week.

**The Move:**

```text
1. Fix this instance cleanly here.
2. Because this is a recurring failure class (or repetitive formatting work),
   do NOT leave the lesson trapped in this chat: encode the permanent guard in
   our reusable template, skill, or checklist, or replace the repetitive loop
   with a small deterministic script and smoke test.
```

**Why it works:** Chat transcripts disappear; plain-file skills, templates, and deterministic scripts compound across every future session.

**5-Min Drill:** Pick one mistake an AI made twice this week (unclosed stdin, invented flags, broken relative links) and have it write a 15-line checker script plus smoke test. *Skip for* throwaway prototypes.

---

### 11. Consolidate-and-Switch-Mode Handoff { #11-consolidate-and-switch-mode }

**The Trap:** Mixing brainstorming, coding, and release QA inside one marathon thread bloats context, while typing `"continue"` days later lets the model guess what actually landed on disk.

**The Move:**

```text
# At a phase boundary (ending the current session cleanly):
Stop implementation here. Consolidate verified state to disk (what is proven,
what is still open, exact file paths) and write a crisp handoff for a fresh
session running strictly in [orchestrator / auditor / writer] mode.

# When resuming prior work (opening a fresh session):
Before proposing or editing anything, inspect prior history, docs, and git
status on disk to map what already exists, what worked, and what is missing.
```

**Why it works:** Exploration, implementation, and skeptical auditing require opposite postures. Splitting them across fresh sessions anchored to files on disk prevents mode bleed and keeps token burn flat (see [Failure Mode #1](agent-failure-modes.md#1-the-1531m-token-context-resending-trap)).

**5-Min Drill:** Brainstorm for 3 turns in Session A, write a 40-line `HANDOFF.md`, open Session B with only that file, and compare sharpness against continuing Session A. *Skip for* quick 2 to 5 turn tasks.

---

### 12. Live Usage-Budget & Capability-Split Steering { #12-live-budget-steering }

**The Trap:** Burning 80% of a rolling frontier quota on routine file sweeps right before a deadline, or nervously downgrading your architect model on hard decisions.

**The Move:**

```text
Check current rolling rate-limit headroom before fanning out. Use cheap, fast
subagents wherever they are ample for mechanical work (inventories, bulk
edits, test runs), and reserve our highest-reasoning model strictly for
architecture decisions and the final verification pass. If any background lane
isn't producing concrete value, kill it now.
```

**Why it works:** Live budget steering was the single most frequent habit in the corpus (15.4% of turns). Explicitly splitting cheap bulk execution from frontier judgment prevents silent model-inheritance burn (see [Failure Mode #2](agent-failure-modes.md#2-the-11-fork-70-minute-quota-burn)).

**5-Min Drill:** Split a 3-step job (link scan, draft fixes, homepage tone review) across a Python script, a cheap worker, and a frontier model, then estimate token savings. *Skip for* one-turn questions.

---

### 13. The Zero-Tool Frontier Consultant (Pre-Digest, Isolate, Verify) { #13-zero-tool-consultant }

**The Trap:** Pointing a max-reasoning frontier model directly at a live repository with **MCP** (Model Context Protocol, a standard for connecting AI models to external tools) servers attached triggers 15 to 30 tool-call loops and burns **15% to 30% of a rolling quota window** on a single design review.

**The Move** (shown using `codex`, OpenAI's Codex CLI, though any non-interactive reasoning CLI works):

```text
# Step 1 (Local worker / script): Pre-digest into a strict sanitized brief
Distill the architecture, measured metrics, constraints, and 3 candidate
trade-offs into a <=400-word standalone brief. Strip ALL secrets, PII
(personally identifiable information), internal hostnames, file paths, and
private repo names.

# Step 2 (Isolated one-shot max-reasoning CLI, zero tools / empty dir):
#   --ignore-user-config : skip personal rules and MCP tool configs
#   --ephemeral          : do not save local session history
#   --skip-git-repo-check: allow running inside a non-Git temp directory
#   -s read-only         : disable file writes and shell edits
#   -C "$EMPTY_DIR"      : isolate execution inside an empty folder
#   -c model_reasoning_effort=max : spend full reasoning effort on one pass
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

**Why it works:** Separating context gathering (local script or cheap worker) from high-leverage judgment (one isolated zero-tool turn) collapses token cost. In measured runs, **3 full architectural consultations cost ~1% of a 5-hour window and ~1% of a weekly window combined (~8.5k to 9k tokens per call)** with zero repo or MCP exposure (see [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md#the-zero-tool-frontier-consultant-pattern)).

**5-Min Drill:** Compress one design trade-off in a student project into a 250-word sanitized brief, run one isolated zero-tool call, and audit its top 3 recommendations against actual source files to catch at least one mismatch before coding. *Skip for* messy live build breaks where the root cause lives in environment state.

---

### 14. The Graceful Hold-Line Wrap-Up { #14-graceful-hold-line-wrap-up }

**The Trap:** Ignoring a rolling 90% quota warning until the provider hard-cuts the session mid-edit, leaving half-written files, broken builds, and zero handoff notes for the next window.

**The Move:**

```text
Stop starting new tasks: rolling quota is at the 90% hold line. Finish only the
single edit already in hand (or revert any half-finished file so the build stays
green), run one targeted check, commit ONLY verified files by explicit name, and
write the exact resume command and remaining items to [resume state file]. Exit.
```

**Why it works:** Hard-stopping an active agent wastes the work already in progress; letting it keep starting new subtasks burns the last 10% and leaves a dirty repo. One explicit wrap-up rule protects repository integrity and preserves exact resume state in two or three tool calls.

**5-Min Drill:** Mid-way through a 3-file refactor, pretend your rolling quota hit 90% and fire this move. Check `git status`, verify tests still pass on the committed slice, and confirm a fresh session can pick up the remaining files from `[resume state file]` in one turn. *Skip when* you have not modified any files yet.

---

### 15. The Unbiased Raw-Observations Dump { #15-unbiased-raw-observations-dump }

**The Trap:** Handing an unsolved bug or open audit to a fresh session along with your pet theory (`"I think the cache timeout is wrong, confirm and fix"`), which anchors the new model onto your guess before it inspects the evidence.

**The Move:**

```text
Before closing this thread, write an unbiased raw-observations dump to
[observations file]. Include ONLY exact file paths, commands run, verbatim
error outputs, and observed timings or counts. Strip ALL hypotheses, root-cause
guesses, and recommended fixes so the next fresh session reasons from raw facts.
```

**Why it works:** Fresh sessions lose half their diagnostic power when the handoff tells them what to conclude. Separating raw observed evidence from speculation lets the next model (or a different model family) spot causes the first thread talked itself out of.

**5-Min Drill:** Take a stuck debugging thread, generate an unbiased raw-observations file with zero theories, and paste only that file into a brand-new chat. Compare the diagnosis it reaches against the last 5 turns of the old chat. *Skip for* routine tasks where the next step is already verified and mechanical.

---

### 16. The 7/10 Salvage-or-Cut Editorial Prune { #16-salvage-or-cut-editorial-prune }

**The Trap:** Polishing a bloated guide, slide deck, or helper module for six rounds until weak sections sound smooth without actually earning their space on the page.

**The Move:**

```text
Audit every section of [target file or doc set] strictly on a 0-10 reader-value
scale. Sort every block into three buckets: Keep (>= 8/10), Salvage (7/10, fix
in one concrete pass), or Cut (< 7/10, delete rather than polish). Do not rewrite
weak filler to sound nicer; show the exact cut list and tighten only what stays.
```

**Why it works:** Coding and writing models default to adding and smoothing rather than deleting. A hard 7/10 salvage-or-cut threshold gives the model explicit permission to remove redundant sections, dead helpers, and repetitive intros in one clean pass.

**5-Min Drill:** Run this move on a 1,500-word draft guide or README and inspect the `< 7/10` cut list. Measure how much shorter and clearer the page becomes when you delete the cut items instead of rewriting them. *Skip for* compliance docs or API references where every field must remain documented.

---

## Failure Modes and Honest Limits

- **Short moves still rely on real repo state:** A 17-word steering move works because files, git diffs, and tests carry the detail. In an undocumented repo with no tests, short prompts leave too much room to guess.
- **Verbal rules still decay over marathon threads:** Even sharp mid-flight snapbacks lose grip after dozens of turns without fresh contexts, disk handoffs, and host hooks.
- **Steering is not verification:** Every move here improves execution, but final acceptance still requires checking real artifacts and running the primary user journey.

## Further Reading

- [Copy-Paste Prompt Patterns](prompt-patterns.md): formal Turn-0 contracts, subagent briefs, and before/after diffs.
- [Seven Real AI Agent Failure Modes](agent-failure-modes.md): measured postmortems behind session resets, blind verifiers, and anti-red-tape rules.
- [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md#the-zero-tool-frontier-consultant-pattern): 4-lane routing and zero-tool consultation workflow.
- [Classroom AI Toolkit](../teaching/classroom-ai-toolkit.md) and [Hands-On Labs & Checklists](../teaching/hands-on-labs-and-checklists.md): classroom drills and pre-session checklists.
- [Wave Orchestration](../workflows/wave-orchestration.md): coordinating parallel read-only scouts and disjoint write worktrees.

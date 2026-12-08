# Ideas Vault & Open Problems

Active concepts, half-built prototypes, and unresolved engineering problems collected across four years of building AI tooling, local infrastructure, and classroom labs. Some pieces are running in daily workflows; others are documented here so anyone can steal, stress-test, or finish them.

## Ideas Worth Stealing

### 1. Thematic Pull Requests & Bi-Directional Glossaries

Most technical books and course repositories die in one-way PDF exports or noisy comment sections. While structuring [*The Last Light*](../book/index.md), the repository was designed with a `CONTRIBUTING.md` workflow for **Thematic Pull Requests** targeting a `/discussion` branch.

Instead of arguing in detached threads, readers propose conceptual challenges, counter-examples, or terminology refinements as versioned diffs. A companion `glossary.md` acts as a bi-directional index: every term points to its definition, and every definition tracks every chapter that invokes it. When a concept shifts in Chapter 5, you immediately see which arguments in Chapter 14 depend on the old meaning.

### 2. The Sentinel Protocol ("Lobotomy + Prosthesis + OPA")

System prompt rules like *"never exfiltrate secrets"* fail the moment an agent reads an untrusted file containing indirect prompt injection ("semantic privilege escalation"). Worse, capable models can emit urgent, plausible "justification payloads" to talk a tired human approver into clicking Yes.

The Sentinel Protocol (Feb 2026) strips trust out of the prompt layer and moves enforcement outside the model:

```mermaid
flowchart LR
    A["Reasoning Agent<br/>(Native tools removed)"] -->|"JSON-RPC stdio"| B["Go MCP Broker<br/>(Truncates & scopes I/O)"]
    B --> C{"OPA / Rego<br/>Policy Engine"}
    C -->|"ALLOW"| D["Workspace / Shell"]
    C -->|"DENY"| E["Hard Rejection + Audit"]
    C -->|"MANUAL_REVIEW"| F["Out-of-Band Approval<br/>(Verifiable source links)"]
```

1. **The Lobotomy:** Remove native `filesystem`, `shell`, `browser`, and `edit` tools from the reasoning agent's configuration entirely.
2. **The Prosthesis:** Route all external actions through a narrow Go `stdio` MCP broker (`read_resource`, `write_resource`, `run_command`) that truncates oversized files before they blow up the context window.
3. **OPA/Rego Policy Gate:** Deterministic `ALLOW`, `DENY`, and `MANUAL_REVIEW` rules evaluate parameters mechanically. Reviews show verifiable file paths and diffs out-of-band rather than the agent's persuasive prose.
4. **Anti-Scheming Spec (AS1–AS3):** Explicit constraints banning silent workarounds and requiring cross-model verification—a different model family verifies the plan than the one that wrote it.

See also [Boundaries](../safety/boundaries.md) and [Zero-Dep MCP Servers](../local-ai/building-zero-dep-mcp-servers.md).

### 3. "Wasstraat" & Bionic Tables for Dirty RAG Documents

Converting web or LMS exports straight to Markdown poisons vector embeddings with navigation chrome, breadcrumbs, hidden `display:none` blocks, and mangled tables. The **Wasstraat** ("car wash", Feb 2026) preprocessing pipeline cleans the HTML DOM before chunking:

- **Pre-Markdown DOM stripping:** Remove navbars, footers, empty containers, and `display:none` elements with BeautifulSoup before any Markdown converter sees the file.
- **The Bionic Table split:** Inspect every `<table>` for its actual role. *Layout tables* (used purely for alignment) are flattened linearly (`Image -> Text`) so chunk boundaries do not shred sentences across columns. *Complex data tables* using `rowspan` or `colspan` are **kept as raw HTML `<table>` blocks**, because LLMs parse valid HTML tables far more reliably than broken Markdown pipe tables.
- **Mirrored media & strict frontmatter:** Mirror document paths into media directories (`content/lab1/intro.md` maps to `media/lab1/intro/img.png`) and attach strict YAML frontmatter (`uuid`, `audience` ACLs, `last_updated`) so retrieval respects permissions and age.

### 4. Volatility-Aware Context Freshness & Requested-vs-Measured Calibration

Retrieval systems treat a three-year-old architecture note and yesterday's service status with equal confidence. Two lightweight invariants fix most of that rot:

- **Knowledge decay tiers:** Tag reference documents by volatility (`slow_changing: 730d`, `moderate: 30d`, `volatile: 7d`, `live: 1d`). When a file exceeds its window, the context compiler refuses to cite it as current fact until re-verified.
- **Requested-vs-Measured rule:** Borrowed from hardware calibration—never allow an agent or script to report *"configured X"* as *"X is active"*. Every state-changing step must independently read back the measured runtime state (udev rule active, unit running, port bound) before claiming success.
- **Stdlib import guard:** Shipped Python tools run under `python -I` (isolated mode) and import stdlib modules first so stray local files next to an entry point cannot silently shadow standard packages.

### 5. MD5-Deduped Screen Guidance & Local-First Recall

An early helpdesk prototype (`asa`, Jul 2025) streamed browser Screen Capture frames over Node.js and Socket.io to a vision model. Sending frames on a timer burns API quota fast when a user is just reading a static dialog. Gating every capture with an **MD5 image similarity hash** dropped redundant vision calls to zero whenever pixels did not change.

Companion 2025 notes explored an open-source, strictly local alternative to OS-level screen Recall—keeping visual history searchable on local disk without cloud telemetry. That privacy boundary later shaped the [Headless Agent Desktop](../safety/headless-agent-desktop.md) isolation model.

### 6. Named Transition States ("Containers Empty Before They Fill")

Across both systems engineering and societal transitions, the highest-risk interval is not the arrival of the new tool—it is the gap where the old authority has stepped back and the replacement is unverified.

In agent workflows, silent defaults during transitions cause hidden breakage. Instead of letting missing verification fall through to "looks fine," record explicit intermediate states such as `validation: failed` or `stale: pending-rerun` until an independent check replaces them.

### 7. The Fixed-Point / Quine Spec Benchmark

How do you test whether a repo's structured context (`AGENTS.md`, specs, decision logs) actually holds enough signal without relying on frontier-model guesswork? Freeze two seed specification files and run a blind build on a cheap local/bulk lane. In one test, two frozen specs generated an HTTP API, a crash-safe SQLite store, a CLI, and 42 passing tests at $0 API cost in roughly 7 minutes—confirmed by an independent rerun. If the specs cannot regenerate the system cleanly, the documentation is missing constraints.

---

## 8 Open Problems Worth Hacking On

These problems remain unsolved or only crudely mitigated in daily practice. Pull requests, counter-arguments, and working prototypes are welcome.

### 1. Semantic Diffing for Non-Code Knowledge
Git tells you which lines changed in Markdown, not whether a new note contradicts a settled decision in `STATUS.md` or breaks a conceptual link in a glossary. How do you run fast, deterministic contradiction checks across plain-text knowledge bases without burning frontier tokens on every commit?

### 2. Perceptual Hashing That Notices a 1-Pixel Exit Code
MD5 frame hashing eliminates identical screens, but a blinking terminal cursor or clock tick breaks exact hashing on every second frame. Conversely, coarse perceptual hashes (`pHash`) treat a screen with `exit 0` and a screen with `exit 1`—or a tiny red error badge—as identical. What lightweight diffing heuristic separates meaningful UI state changes from cursor noise without running a VLM on every frame?

### 3. Proof-Carrying Approvals Without Human Fatigue
OPA/Rego + out-of-band links stop an agent from sweet-talking a reviewer into approving a destructive command. Yet if a long session fires 40 `MANUAL_REVIEW` prompts, humans revert to rubber-stamping within ten minutes. How do you aggregate, batch, or cryptographically scope capability tokens so humans only review genuine privilege boundaries?

### 4. Volatility Decay Without Manual TTL Bookkeeping
Static decay tags (`730d / 30d / 7d / 1d`) work well until a `730d` architectural note references a flag that broke yesterday, or a `7d` note describes an invariant that stayed stable for a year. How can a file's freshness score react automatically to upstream package updates, git churn in related paths, or failed verification runs?

### 5. Blind Verification for Hardware, Audio, and GUI Side Effects
Independent text verifiers excel at auditing unit tests and logs ([Wave Orchestration](../workflows/wave-orchestration.md)). They struggle when the deliverable is physical or visual: verifying that a GPU thermal pad fixed a hotspot delta under load, that a Wayland monitor hotplug rule survives sleep/wake, or that a Wine installer stopped hanging at 0%. What clean telemetry artifacts let a blind verifier audit OS and hardware claims reliably?

### 6. Oral-Defense & Unseen-Transfer Grading at Classroom Scale
When chatbots pass take-home recall assignments in seconds, assessment has to move to **decisions**, **oral defense**, and **transfer to unseen problems** (*"Readiness gets demonstrated, never claimed"*). That scales easily for 12 learners and poorly for 120. What local, non-surveillance lab harnesses verify student reasoning and live debugging without turning every exam into a week of 1-on-1 interviews?

### 7. Real-Time Local Quota Accounting Under Lagging Provider Telemetry
When upstream usage dashboards lag ~15 minutes behind actual token burn, parallel subagents can spike a 5-hour quota from 12% to 98% before the meter updates. Hard wave caps (max 3 agents per wave plus a 15-minute cooldown guard) stop the bleed, but they also throttle legitimate bursts. How do you build a local, multi-provider accounting proxy accurate enough to enforce soft and hard budgets in real time?

### 8. Compaction-Proof Decision Locks Across Model Families
Even with an external Design Decisions Log, long sessions lose nuance when transcripts compact or hand off between a planner model and a cheaper worker model. The worker quietly re-invents a rejected approach because the *negative constraint* didn't survive summarization. How do you encode architectural refusals ("never do X because Y failed on date Z") as lightweight, enforceable invariants rather than prose bullets?

---

## Further Reading

- [4 Years of Field Notes (2022–2026)](field-notes-and-history.md)
- [The Project Graveyard & Honest Retrospectives](project-graveyard.md)
- [Conscious Delegation](../essays/conscious-delegation.md)
- [Why Plain Files Win](../essays/why-plain-files-win.md)
- [Agent Failure Modes](../prompts/agent-failure-modes.md)

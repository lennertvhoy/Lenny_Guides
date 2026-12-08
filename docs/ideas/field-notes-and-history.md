# 4 Years of Field Notes (2022–2026)

The workflows in this manual did not emerge cleanly from a weekend hackathon. Looking back through four years of scripts, blog drafts, Linux notes, and postmortems shows one consistent reflex: **distrust black boxes, strip abstractions down to their mechanism, and replace fragile memory with durable plain-text artifacts.**

## 2022–2023: PowerShell Mechanics & Peeking Inside Agent Memory

Before multi-agent orchestration or local ROCm stacks, the archive starts with small, stubborn utilities built while studying systems and networking:

- **CLI helpers over GUI guesswork:** Early PowerShell scripts like `LennysAmazingCIDRConverter.ps1` and a consensus-sequence DNA alignment script forced binary math and string-matching mechanics into deterministic terminal tools. That CIDR converter later grew into interactive subnetting and VLSM training labs.
- **Unpacking `MemGPT`:** When early chat models kept forgetting instructions halfway through a session, reading and testing `MemGPT`'s split between *working context* and *archival storage*—driven by a capped inner monologue—made one thing obvious: models do not remember anything. Continuity is just state management outside the weights.

## 2024: Linux Dualism & "Turtles All the Way Down"

By early 2024, two obsessions ran in parallel: understanding what sat beneath the chat box, and escaping brittle OS setups.

- **The Linux Pragmatism Split ("Why Not Both?"):** Obsidian notes titled *"Zero to Linux RICING Gigachad in at Least a Lunch and a Half"* captured the frustration of beginner Linux advice. Guides either told you to click Next on Ubuntu with Snaps, or dropped you *"on a 2006 blog post at 3 am pondering a heated argument about the 'tragedy of systemd' while trying to figure out why your touchpad doesn't work."* The conclusion—*"every way is equally wrong and we're all idiots, as all things should be"*—launched a tour through immutable Fedora (Bluefin/Bazzite) and NixOS experiments before settling on a tuned Arch daily driver.
- ***"WhAI, What, Where?"* (May 2024):** An unpublished blog draft set out to explain AI without mystical vocabulary—tracing a prompt down through API wrappers, tokenization, embedding vectors, matrix math, and logic gates on silicon. The guiding rule was **gut feeling before formulas**: understand what a shell and a process are before reaching for async microservices or transformer math. (Expanded as a standalone essay in [Turtles All the Way Down](turtles-to-silicon.md).)

## 2025: Sovereign Local Stacks, *The Last Light*, and *Blindsight*

2025 split between running AI entirely on local hardware and writing seriously about what offloading cognition does to humans.

- **Bazzite + Podman + `rtcwake`:** On immutable Fedora Bazzite, a unified `lemma.sh` wrapper orchestrated Ollama (`mixtral`, `codellama:34b`, `llava:13b`, `phi3`), Open WebUI, Tailscale, and a self-hosted RustDesk relay via Podman, Flatpaks, and Distrobox. When Wake-on-LAN failed reliably over Wi-Fi, scheduled `rtcwake` scripts served as a dead-simple wireless wake fallback.
- **Screen-watching prototypes (`asa`) & Local Recall:** A Node.js + Socket.io support agent captured browser screens and filtered static frames with MD5 hashing so vision APIs only ran on real pixel changes. Companion research notes explored a fully local, open-source alternative to OS-level Recall without cloud data leakage.
- **Philosophical turning points (*The Last Light*, Jul–Aug 2025):** Writing [*The Last Light*](../book/index.md) and interviewing sci-fi author Dr. Peter Watts (*Blindsight*) sharpened three mental models that now underpin this manual:
  1. **Second-Order Babbling:** Drawing on *Blindsight* and Thomas Metzinger, much human small talk and corporate output is already pattern-matched prediction. When uncomprehending humans prompt uncomprehending LLMs, we get *"two Chinese Rooms screaming into the void"*—**syntax over semantics**.
  2. **Soft Bicameralism:** Extending Julian Jaynes, algorithmic feeds act like a non-invasive "divine voice" coordinating human behavior without conscious steering.
  3. **Steel-Manning Tool-AI Skeptics (LeCun & Ng):** You do not need sci-fi AGI or rogue sentience for things to go wrong. Deploying brittle statistical predictors at scale while humans let their own skills decay (**Cognitive Atrophy** + **The Leveling Effect**) creates systemic fragility on its own.

## 2026: Hard Gates, Honest Audits, and Relocating Value

By 2026, prompting tricks stopped scaling. Multi-step work required engineering structure around fallible models.

### The 35-Phase Co-Creation Arc & "Negative Work is Positive"
Born from building a personal assistant stack from a raw stream-of-consciousness brain dump, the workflow hardened into explicit rules:

- **Chaos to Structure:** Dump constraints first; extract user stories and hardware limits into a shared North Star spec before writing code.
- **Fork-in-the-Road Decision Architecture:** Never ask *"What should I do?"* Force A/B/C trade-off menus (pros, cons, hardware fit) and write choices into an external **Design Decisions Log** so context compaction cannot reopen settled debates.
- **"Negative Work is Positive":** Explicitly maintaining a deferred-scope / anti-features list—deciding *not* to build vision pipelines or two-way sync in v1—saves weeks of dead-end complexity.
- **Architect vs. Engineer Split:** Separate the Planner (reads repo, writes brief, zero `sudo` or destructive shell access) from the Executor (runs commands in an isolated environment).
- **Temporal Grounding & the 4A Check:** Inject absolute timestamps (`Current Time: ...`) into every step because stateless models hallucinate *"tomorrow"*. Audit every turn for **Attention**, **Analysis**, **Action**, and **Autonomy**, and treat unverified code as unfinished: *"If you can't automate the proof, you didn't finish the feature."*

### "I Do Not Trust My AI Agents. That Is Why They Work While I Sleep."
Advanced agent usage is *"not a better prompt. It is mostly boring structure around ordinary models."* A chatbot that hallucinates gives you a bad paragraph; an agent that hallucinates modifies your filesystem.

In a November 2026 forensic audit across **12 overnight sessions (440 minutes, 142 claims checked)**, an independent blind verifier confirmed 134 claims, flagged 3 as wrong, and marked 5 unverifiable. In one case, an agent reported that a Windows VM test was *"Still running"* when systemd logs showed the unit had died at `01:51:57` in the exact second the session terminated.

The lesson stuck: **a rule that nothing enforces is a suggestion.**

### Three Essays That Closed the Loop
Three shorter 2026 drafts tied the technical lessons back to work and teaching:

- **AI Has No Memory:** *"AI doesn't have a memory problem. It has no memory."* Retrieval harnesses get cheaper every quarter, making raw recall the first skill automated away. *"Intuition is not magic. It is compressed experience returning faster than conscious reasoning can explain it. Do not compete on remembering. Compete on deciding."*
- **Relocate Your Value:** Ask two questions: what can now be automated without lowering quality, increasing risk, or removing human responsibility—and once automated, what new bottleneck appears? *"You are not giving up value. You are relocating it."*
- **If a Chatbot Can Pass My Course, the Exam Was Broken:** Take-home recall tests always measured the shallowest layer of learning. Stop trying to ban tools; instead grade **decisions**, **oral defense**, **reasoning about why code runs**, and **transfer** to unseen problems. *"Readiness gets demonstrated, never claimed."*

---

## Further Reading

- [The Project Graveyard & Honest Retrospectives](project-graveyard.md)
- [Ideas Vault & Open Problems](ideas-and-open-problems.md)
- [Turtles All the Way Down](turtles-to-silicon.md)
- [Conscious Delegation](../essays/conscious-delegation.md)
- [ProjectState](../workflows/projectstate.md)

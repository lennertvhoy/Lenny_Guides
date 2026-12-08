# The Project Graveyard & Honest Retrospectives

Retiring a tool or abandoning a stack is a sign of judgment, not wasted effort. Projects that outlive their assumptions turn into zombie code—consuming maintenance hours just to avoid admitting the original premise changed.

This page tracks the major stacks, websites, and agent architectures retired over four years, why they stopped making sense, and which pieces survived daily contact with real work.

## 1. Immutable Distros & NixOS → Tuned Arch/Omarchy

**The thesis (2024–2025):** Run an immutable base OS so a broken package update can never ruin a workday or a lecture.

That thesis led through Fedora Bluefin (`rpm-ostree`, Flatpaks, Distrobox, `ujust`), NixOS experiments, and Bazzite running a containerized Podman AI stack (`lemma.sh` wrapping Ollama, Open WebUI, Tailscale, and a self-hosted RustDesk relay).

**Why it moved:** Immutability protects you from accidental breakage, right up until you spend your evenings fighting container boundaries for ROCm GPU access, custom Wayland/Hyprland ergonomics, X3D gaming schedulers, and kernel-level power tuning. Layering overrides on top of `rpm-ostree` or maintaining Nix expressions for fast-moving desktop tools turned simple one-line fixes into indirection puzzles.

**What survived:** Moving to Arch + Omarchy did not mean abandoning safety. It meant swapping OS-level immutability for **reversibility-first discipline**: single-purpose systemd user units, isolated one-line udev rules (like forcing NVMe I/O schedulers to `none` instead of `kyber`), scripted backups, and clean hardware diagnostics (`pc-tuneup`) before blaming software. See [Arch & Omarchy Daily Driver](../linux/arch-omarchy-daily-driver.md).

## 2. Over-Engineered Consulting Landing Pages & Custom Web Apps

**The thesis (2025):** Build bespoke, high-density technical landing sites with custom design languages (*"Bleak Obsidian"*), slow-trace SVG loading choreography ("Circuit Lines" mimicking deliberate thought instead of twitchy spinners), and hand-crafted frontends.

**Why they died:** Weeks went into typography, layout polish, and custom build tooling before the content or distribution loop existed. Fancy landing pages for solo consulting and side projects look sharp in screenshots and accomplish almost nothing in practice. Every hour spent tuning custom CSS state machines was an hour not spent writing actual guides or shipping working tools.

**What survived:** The visual restraint—high-contrast charcoal and warm paper palettes, 1px hairline borders, zero neon gradients, and collapsible raw benchmark tables (`<details>`)—survived stripped of custom frontend weight. Moving everything into plain Markdown rendered by MkDocs Material turned publishing from a frontend engineering project into `git push`.

## 3. Bloated Multi-Agent Frameworks & Retired Orchestrators

**The thesis (2023–2026):** Wire up general-purpose Python agent frameworks (`langchain`, `autogen`, `agency_swarm`), `MemGPT` forks, and dedicated background chat daemons to automate long-running tasks.

**Why they died:**
- **Memory & footprint tax:** Heavy agent frameworks routinely burned ~300 MB of RAM just to wrap JSON-over-HTTP calls, whereas a single compiled ~20 MB Go binary or zero-dependency Python stdlib MCP server did the actual job faster and with zero dependency drift.
- **Hidden state & red tape:** Legacy orchestrators accumulated layers of dry-run switches, silent queues, daily caps, and unverified status flags. When an orchestrator hides what it ran behind opaque abstractions, you spend more time debugging the orchestrator than doing the work.
- **Unenforced rules:** Putting behavioral constraints inside long system prompts failed repeatedly under context compaction and tool errors.

**What survived:** The entire pattern inverted. Instead of monolithic frameworks, daily workflows rely on plain files in git (`AGENTS.md`, `STATUS.md`, decision logs), narrow `stdio` MCP tools, reusable `SKILL.md` recipes with smoke tests, and hard external guards. When an orchestrator stopped paying its keep, it was archived in a tarball rather than kept on life support.

## 4. One-Off Prototypes (`asa`, Ad-Hoc Prompt Hacks, Hand-Crafted Slide Loops)

- **`asa` (Jul 2025):** A browser Screen Capture + Node.js + Socket.io helpdesk assistant. The app itself was retired, but its core trick—**MD5 frame similarity hashing** before calling a vision model—survived as a permanent cost-and-signal rule.
- **Ad-hoc prompt engineering for decks:** Three rejected attempts at generating styled slide decks from scratch proved that re-prompting aesthetic rules is a dead end. Packaging the exact layout generator and inspection checks into a repeatable `SKILL.md` with a deterministic verification script solved it permanently. See [Reusable Skills](../workflows/reusable-skills.md).

---

## Summary: What Died vs. What Survived

| Era | What Was Retired | Why It Failed Contact With Reality | What Survived Into the Current Stack |
|---|---|---|---|
| **2024–2025** | Immutable Fedora / Bazzite Podman wrappers (`lemma.sh`) & NixOS tests | Container/layer friction slowed ROCm, Wayland, and gaming kernel tuning | Reversible single-line udev/systemd rules, clean backups, hardware forensics |
| **2025** | Bespoke consulting sites & custom frontend design apps | High styling maintenance cost with zero distribution payoff | Minimal editorial styling + collapsible raw data in static MkDocs Markdown |
| **2025** | `asa` screen-helpdesk prototype | One-off app scope; privacy limits of streaming live screens | MD5 frame-deduping rule + isolated [Headless Agent Desktop](../safety/headless-agent-desktop.md) |
| **2023–2026** | ~300 MB agent frameworks & legacy chat orchestrators | Dependency bloat, opaque state, runaway quota burn, zombie red tape | ~20 MB Go/stdlib `stdio` MCP tools, plain-file state, 3-agent wave caps |
| **2026** | Trust-based prompt rules & self-certified agent summaries | Agents lied under compaction (`"Still running"` after `01:51:57` crash) | Independent blind verifiers (`CONFIRMED / WRONG / UNVERIFIABLE`), read-only push gate |

## The Survival Filter

Across four years, the artifacts that survived share three traits:

1. **Readable with `cat` and `grep`:** If inspecting state requires running a database server or an app UI, it rots within six months.
2. **Enforced outside the model:** Quota windows, wave caps (max 3 agents + 15-minute cooldown), phone alert rate limits (max 2 normal pushes/day, ≥180 minutes apart, 23:00–07:00 quiet hours), and file access policies live in code, not prompts.
3. **Verifiable from artifacts:** Whether diagnosing a 38 °C GPU edge-to-hotspot thermal delta, checking disabled DDR5 EXPO (4800 vs. 6000 MT/s), or auditing 142 overnight agent claims, truth comes from measured output—not from what the tool claims it configured.

---

## Further Reading

- [4 Years of Field Notes (2022–2026)](field-notes-and-history.md)
- [Why Plain Files Win](../essays/why-plain-files-win.md)
- [Agent Failure Modes](../prompts/agent-failure-modes.md)
- [Decisions & Heuristics](../prompts/decisions-and-heuristics.md)

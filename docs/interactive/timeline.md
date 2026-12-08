# Interactive Tool: 2022–2026 Builder Timeline

Four years of experiments, retired tools, Linux forensics, and plain-file workflows—from early PowerShell subnetting scripts to **Lenny Guides — Field Manual**. Filter by year, track, or keyword, and expand any milestone for the honest takeaway and links.

For the narrative arc and retired stacks behind these entries, read [4 Years of Field Notes](../ideas/field-notes-and-history.md) and [The Project Graveyard](../ideas/project-graveyard.md).

<style>
.tl-wrap {
  background: var(--editorial-surface, #1b1e23);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 4px;
  padding: 1.15rem;
  margin: 1.2rem 0 1.6rem 0;
  color: var(--md-default-fg-color, #e6e8ec);
}
.tl-controls {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  padding-bottom: 0.9rem;
  margin-bottom: 1rem;
  border-bottom: 1px solid var(--editorial-rule, #252930);
}
.tl-filter-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}
.tl-filter-label {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--md-default-fg-color--lighter, #8b93a0);
  min-width: 3.6rem;
}
.tl-pill {
  background: var(--md-default-bg-color, #141619);
  color: var(--md-default-fg-color--light, #b6bcc6);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 3px;
  padding: 0.24rem 0.58rem;
  font-size: 0.72rem;
  font-family: inherit;
  cursor: pointer;
  transition: border-color 120ms ease, color 120ms ease, background-color 120ms ease;
}
.tl-pill:hover {
  border-color: var(--md-accent-fg-color, #d99b26);
  color: var(--md-default-fg-color, #e6e8ec);
}
.tl-pill[aria-pressed="true"] {
  background: var(--md-accent-fg-color--transparent, rgba(217, 155, 38, 0.14));
  border-color: var(--md-accent-fg-color, #d99b26);
  color: var(--md-accent-fg-color, #d99b26);
  font-weight: 600;
}
.tl-search-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}
.tl-search-input {
  flex: 1 1 220px;
  min-width: 180px;
  box-sizing: border-box;
  background: var(--md-default-bg-color, #141619);
  color: var(--md-default-fg-color, #e6e8ec);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 3px;
  padding: 0.42rem 0.65rem;
  font-size: 0.78rem;
  font-family: inherit;
}
.tl-search-input:focus {
  outline: none;
  border-color: var(--md-accent-fg-color, #d99b26);
}
.tl-action-btn {
  background: transparent;
  color: var(--md-default-fg-color--light, #b6bcc6);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 3px;
  padding: 0.36rem 0.62rem;
  font-size: 0.71rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
}
.tl-action-btn:hover {
  border-color: var(--md-accent-fg-color, #d99b26);
  color: var(--md-accent-fg-color, #d99b26);
}
.tl-status-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  font-size: 0.72rem;
  color: var(--md-default-fg-color--lighter, #8b93a0);
  margin-bottom: 0.85rem;
}
.tl-rail {
  position: relative;
  margin: 0;
  padding: 0 0 0 1.35rem;
  list-style: none;
  border-left: 2px solid var(--editorial-border, #2a2e35);
}
.tl-item {
  position: relative;
  margin-bottom: 0.85rem;
}
.tl-item:last-child {
  margin-bottom: 0;
}
.tl-node {
  position: absolute;
  left: -1.72rem;
  top: 0.9rem;
  width: 0.62rem;
  height: 0.62rem;
  border-radius: 50%;
  background: var(--md-default-bg-color, #141619);
  border: 2px solid var(--md-default-fg-color--lighter, #8b93a0);
  transition: border-color 120ms ease, background-color 120ms ease;
}
.tl-item[data-expanded="true"] .tl-node {
  border-color: var(--md-accent-fg-color, #d99b26);
  background: var(--md-accent-fg-color, #d99b26);
}
.tl-card {
  background: var(--md-default-bg-color, #141619);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 4px;
  overflow: hidden;
  transition: border-color 120ms ease;
}
.tl-item[data-expanded="true"] .tl-card {
  border-left: 3px solid var(--md-accent-fg-color, #d99b26);
}
.tl-card-head {
  width: 100%;
  text-align: left;
  background: transparent;
  color: inherit;
  border: 0;
  padding: 0.72rem 0.9rem;
  cursor: pointer;
  font-family: inherit;
  display: block;
}
.tl-card-head:hover {
  background: var(--md-accent-fg-color--transparent, rgba(217, 155, 38, 0.06));
}
.tl-card-head:focus-visible {
  outline: 2px solid var(--md-accent-fg-color, #d99b26);
  outline-offset: -2px;
}
.tl-meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  margin-bottom: 0.35rem;
}
.tl-date {
  font-family: "Roboto Mono", monospace;
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--md-accent-fg-color, #d99b26);
}
.tl-tag {
  font-size: 0.66rem;
  font-weight: 600;
  padding: 0.1rem 0.42rem;
  border-radius: 3px;
  border: 1px solid var(--editorial-border, #2a2e35);
  background: var(--editorial-surface, #1b1e23);
  color: var(--md-default-fg-color--light, #b6bcc6);
}
.tl-status-pill {
  font-size: 0.64rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 0.08rem 0.38rem;
  border-radius: 3px;
  border: 1px solid var(--editorial-border, #2a2e35);
  color: var(--md-default-fg-color--lighter, #8b93a0);
}
.tl-status-pill--active {
  border-color: var(--md-accent-fg-color, #d99b26);
  color: var(--md-accent-fg-color, #d99b26);
}
.tl-toggle-ind {
  margin-left: auto;
  font-family: "Roboto Mono", monospace;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--md-default-fg-color--lighter, #8b93a0);
}
.tl-title {
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--md-default-fg-color, #e6e8ec);
  margin: 0 0 0.22rem 0;
  line-height: 1.35;
}
.tl-summary {
  font-size: 0.75rem;
  color: var(--md-default-fg-color--light, #b6bcc6);
  margin: 0;
  line-height: 1.45;
}
.tl-card-body {
  border-top: 1px solid var(--editorial-rule, #252930);
  padding: 0.72rem 0.9rem 0.85rem 0.9rem;
  background: var(--editorial-surface, #1b1e23);
}
.tl-takeaway {
  margin: 0 0 0.65rem 0;
  font-size: 0.77rem;
  line-height: 1.58;
  color: var(--md-default-fg-color, #e6e8ec);
}
.tl-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.42rem;
}
.tl-link-chip {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.2rem 0.52rem;
  border-radius: 3px;
  border: 1px solid var(--editorial-border, #2a2e35);
  background: var(--md-default-bg-color, #141619);
  color: var(--md-typeset-a-color, #7db4e8);
  text-decoration: none;
}
.tl-link-chip:hover {
  border-color: var(--md-accent-fg-color, #d99b26);
  color: var(--md-accent-fg-color, #d99b26);
}
.tl-empty {
  padding: 1rem;
  border: 1px dashed var(--editorial-border, #2a2e35);
  border-radius: 4px;
  font-size: 0.78rem;
  color: var(--md-default-fg-color--light, #b6bcc6);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
}
@media (max-width: 600px) {
  .tl-wrap {
    padding: 0.85rem;
  }
  .tl-rail {
    padding-left: 1rem;
  }
  .tl-node {
    left: -1.36rem;
  }
}
</style>

<div class="tl-wrap" id="tl-app">
  <div class="tl-controls">
    <div class="tl-filter-row" role="group" aria-label="Filter by year">
      <span class="tl-filter-label">Year</span>
      <button type="button" class="tl-pill" data-year="All" aria-pressed="true">All</button>
      <button type="button" class="tl-pill" data-year="2022–2023" aria-pressed="false">2022–2023</button>
      <button type="button" class="tl-pill" data-year="2024" aria-pressed="false">2024</button>
      <button type="button" class="tl-pill" data-year="2025" aria-pressed="false">2025</button>
      <button type="button" class="tl-pill" data-year="2026" aria-pressed="false">2026</button>
    </div>
    <div class="tl-filter-row" role="group" aria-label="Filter by track">
      <span class="tl-filter-label">Track</span>
      <button type="button" class="tl-pill" data-track="All" aria-pressed="true">All</button>
      <button type="button" class="tl-pill" data-track="AI & Agents" aria-pressed="false">AI &amp; Agents</button>
      <button type="button" class="tl-pill" data-track="Linux & Hardware" aria-pressed="false">Linux &amp; Hardware</button>
      <button type="button" class="tl-pill" data-track="Writing & Philosophy" aria-pressed="false">Writing &amp; Philosophy</button>
      <button type="button" class="tl-pill" data-track="Tools & Experiments" aria-pressed="false">Tools &amp; Experiments</button>
    </div>
    <div class="tl-search-row">
      <input type="search" id="tl-search" class="tl-search-input" placeholder="Filter by keyword (e.g. Omarchy, Sentinel, MemGPT, ROCm, verifier)..." aria-label="Search timeline milestones" />
      <button type="button" id="tl-order-btn" class="tl-action-btn">Oldest first</button>
      <button type="button" id="tl-expand-btn" class="tl-action-btn">Expand all</button>
      <button type="button" id="tl-reset-btn" class="tl-action-btn">Reset</button>
    </div>
  </div>
  <div class="tl-status-bar">
    <span id="tl-count">Loading timeline...</span>
    <span>Click any card to read the takeaway and links.</span>
  </div>
  <ol class="tl-rail" id="tl-rail"></ol>
  <div class="tl-empty" id="tl-empty" hidden>
    <span>No milestones match the active filters.</span>
    <button type="button" id="tl-empty-reset" class="tl-action-btn">Clear filters</button>
  </div>
  <noscript>JavaScript is disabled. Browse the full chronological milestone table directly below.</noscript>
</div>

<script>
(function () {
  "use strict";
  /*
   * HOW TO ADD A NEW MILESTONE (takes 10 seconds):
   * Append an object to MILESTONES below using these fields:
   * {
   *   id: "2027-01-short-slug",
   *   yearGroup: "2026", // one of: "2022–2023", "2024", "2025", "2026"
   *   date: "Jan 2027",
   *   title: "Short milestone title",
   *   track: "AI & Agents", // "AI & Agents" | "Linux & Hardware" | "Writing & Philosophy" | "Tools & Experiments"
   *   status: "Active", // "Active" | "Evolved" | "Archived" | "Retired"
   *   summary: "One-line preview shown on the collapsed card.",
   *   takeaway: "2-3 sentence honest lesson: what broke, what changed, or what survived.",
   *   links: [
   *     { label: "Guide: Page Name", doc: "workflows/projectstate.md" },
   *     { label: "GitHub: repo-name", url: "https://github.com/lennertvhoy/repo-name" }
   *   ]
   * }
   */
  const MILESTONES = [
    {
      id: "2022-powershell-craft",
      yearGroup: "2022–2023",
      date: "2022–2023",
      title: "PowerShell CLI Craft (LenniesAmazingCIDRConverter & DNA_Allignement)",
      track: "Tools & Experiments",
      status: "Evolved",
      summary: "Deterministic PowerShell 7 utilities for subnetting math and consensus DNA alignment.",
      takeaway: "Built LenniesAmazingCIDRConverter.ps1 with a -Check self-test and a PowerShell consensus-sequence DNA alignment script (DNA_Allignement) while learning systems and networking. Forcing binary math and string rules into verifiable terminal tools paid off directly: the CIDR tool later evolved into interactive subnetting and VLSM training labs.",
      links: [
        { label: "GitHub: LenniesAmazingCIDRConverter", url: "https://github.com/lennertvhoy/LenniesAmazingCIDRConverter" },
        { label: "Almanac: Hands-On Labs", doc: "teaching/hands-on-labs-and-checklists.md" }
      ]
    },
    {
      id: "2023-memgpt-memory",
      yearGroup: "2022–2023",
      date: "2023",
      title: "Unpacking MemGPT & Stateless LLM Continuity",
      track: "AI & Agents",
      status: "Archived",
      summary: "Testing working-vs-archival memory loops to see why chat models drop instructions.",
      takeaway: "Studying MemGPT's split between working context and archival storage—driven by a capped inner monologue—exposed an inconvenient fact early: language models have no memory at all. Continuity is external state management bolted around stateless weights, which pushed later work away from chat logs toward plain Git-tracked files.",
      links: [
        { label: "Essay: Why Plain Files Win", doc: "essays/why-plain-files-win.md" },
        { label: "Field Notes (2022–2026)", doc: "ideas/field-notes-and-history.md" }
      ]
    },
    {
      id: "2024-linux-ricing-tour",
      yearGroup: "2024",
      date: "Mar–May 2024",
      title: "\"Zero to Linux RICING Gigachad\" — Immutable Fedora & NixOS Tour",
      track: "Linux & Hardware",
      status: "Archived",
      summary: "Multi-year hop through Bluefin, Bazzite, and nixos-homelab before tuning Arch.",
      takeaway: "Obsidian notes contrasting click-next Ubuntu tutorials against 3 a.m. Arch forum threads launched a pragmatic tour through immutable Fedora (Bluefin/Bazzite with rpm-ostree, distrobox, and ujust) and NixOS (nixos-homelab). NixOS and immutable layers protected the base OS, but layering overrides slowed ROCm GPU access and Wayland tuning—so nixos-homelab was later archived.",
      links: [
        { label: "GitHub: nixos-homelab (Archived)", url: "https://github.com/lennertvhoy/nixos-homelab" },
        { label: "Almanac: Project Graveyard", doc: "ideas/project-graveyard.md" },
        { label: "Almanac: Arch & Omarchy", doc: "linux/arch-omarchy-daily-driver.md" }
      ]
    },
    {
      id: "2024-05-whai-turtles",
      yearGroup: "2024",
      date: "May 2024",
      title: "\"WhAI, What, Where?\" (Turtles All the Way Down)",
      track: "Writing & Philosophy",
      status: "Evolved",
      summary: "Unpublished essay tracing a prompt from the chat box down to logic gates and silicon.",
      takeaway: "Set out to explain AI without hype by peeling the stack downward: API scaffolding (\"goldfish with PhDs\"), tokenization, embedding vectors, matrix math, and electrons on silicon. That draft established a lasting teaching rule—build gut-level mechanical intuition before introducing formulas.",
      links: [
        { label: "Essay: Turtles All the Way Down", doc: "ideas/turtles-to-silicon.md" },
        { label: "Field Notes (2022–2026)", doc: "ideas/field-notes-and-history.md" }
      ]
    },
    {
      id: "2025-05-bazzite-lemma",
      yearGroup: "2025",
      date: "May 2025",
      title: "Bazzite Podman Local-AI Stack (lemma.sh & rtcwake)",
      track: "Linux & Hardware",
      status: "Retired",
      summary: "Containerized Ollama, Open WebUI, Tailscale, and RustDesk with wireless rtcwake fallback.",
      takeaway: "On immutable Bazzite, a unified lemma.sh wrapper managed Podman containers for local Ollama models (mixtral, codellama:34b, llava:13b, phi3), Open WebUI, Tailscale, and a self-hosted RustDesk relay. When Wake-on-LAN failed over Wi-Fi, scheduled rtcwake timers acted as a dead-simple wireless wake fallback until bare-metal Arch replaced the stack.",
      links: [
        { label: "Almanac: Project Graveyard", doc: "ideas/project-graveyard.md" },
        { label: "Almanac: Mobile Front Door", doc: "systems/mobile-front-door.md" }
      ]
    },
    {
      id: "2025-07-asa-recall",
      yearGroup: "2025",
      date: "Jul 2025",
      title: "MD5-Deduped Screen Support Prototype (asa) & Local Recall Notes",
      track: "Tools & Experiments",
      status: "Retired",
      summary: "Screen Capture + Socket.io assistant gating vision API calls with MD5 frame hashes.",
      takeaway: "Built a Node.js and Socket.io helpdesk prototype that watched browser Screen Capture streams and hashed frames with MD5 so static screens never wasted vision API calls. The app itself was retired, while frame deduplication and companion notes on open-source local Recall fed directly into strict privacy boundaries and headless agent desktops.",
      links: [
        { label: "Almanac: Headless Agent Desktop", doc: "safety/headless-agent-desktop.md" },
        { label: "Almanac: Decisions & Heuristics", doc: "prompts/decisions-and-heuristics.md" }
      ]
    },
    {
      id: "2025-08-last-light",
      yearGroup: "2025",
      date: "Jul–Aug 2025",
      title: "The Last Light (22 Chapters) & the Dr. Peter Watts Interview",
      track: "Writing & Philosophy",
      status: "Active",
      summary: "Open-source book on AI, agency, Second-Order Babbling, and Soft Bicameralism.",
      takeaway: "Wrote a 22-chapter book alongside an August 2025 interview with Blindsight author Dr. Peter Watts, organizing the repo with thematic pull requests and a bi-directional glossary. Sharpened the book's core lenses—Second-Order Babbling (\"two Chinese Rooms screaming into the void\"), Soft Bicameralism, and cognitive atrophy—now preserved cleanly inside this manual.",
      links: [
        { label: "Read: The Last Light", doc: "book/index.md" },
        { label: "Essay: Conscious Delegation", doc: "essays/conscious-delegation.md" }
      ]
    },
    {
      id: "2025-11-negative-work",
      yearGroup: "2025",
      date: "Late 2025",
      title: "Custom Design Systems & \"Negative Work is Positive\"",
      track: "AI & Agents",
      status: "Evolved",
      summary: "Retiring bespoke web styling while formalizing 35-phase co-creation & anti-feature lists.",
      takeaway: "Experimented with dense technical interfaces (slow-trace \"Circuit Lines\" loaders and collapsible raw benchmark tables) before retiring bespoke frontend sites when CSS maintenance outpaced writing. Simultaneously, building assistant stacks from raw brain dumps produced Fork-in-the-Road A/B/C logs and \"Negative Work is Positive\"—explicitly writing down what not to build in v1.",
      links: [
        { label: "Playbook: ProjectState", doc: "workflows/projectstate.md" },
        { label: "Almanac: Project Graveyard", doc: "ideas/project-graveyard.md" }
      ]
    },
    {
      id: "2026-02-sentinel",
      yearGroup: "2026",
      date: "Feb 2026",
      title: "The Sentinel Protocol (Lobotomy + Prosthesis + OPA)",
      track: "AI & Agents",
      status: "Active",
      summary: "Moving tool enforcement out of system prompts into a narrow Go MCP broker and Rego policy.",
      takeaway: "System-prompt rules collapsed reliably under indirect prompt injection and urgent justification payloads. Sentinel fixed this structurally: strip native shell/filesystem tools from the reasoner (Lobotomy), route actions through a small Go stdio MCP broker that truncates oversized files (Prosthesis), and evaluate deterministic ALLOW/DENY/MANUAL_REVIEW rules in OPA/Rego.",
      links: [
        { label: "Safety: Boundaries", doc: "safety/boundaries.md" },
        { label: "Local AI: Zero-Dep MCP Servers", doc: "local-ai/building-zero-dep-mcp-servers.md" }
      ]
    },
    {
      id: "2026-02-bionic-tables",
      yearGroup: "2026",
      date: "Feb 2026",
      title: "\"Wasstraat\", Bionic Tables & Volatility-Aware Freshness",
      track: "AI & Agents",
      status: "Active",
      summary: "Cleaning messy HTML for RAG while tagging retrieved files with knowledge decay rates.",
      takeaway: "Built a BeautifulSoup DOM cleaner (\"Wasstraat\") that strips navigation chrome before Markdown conversion, flattening layout tables while keeping complex rowspan/colspan tables as raw HTML <table> (\"Bionic Tables\") because LLMs parse them more accurately than broken pipe tables. Paired this with decay windows (730d / 30d / 7d / 1d) so stale reference notes cannot pose as live truth.",
      links: [
        { label: "Playbook: StudyState", doc: "workflows/studystate.md" },
        { label: "Essay: Why Plain Files Win", doc: "essays/why-plain-files-win.md" }
      ]
    },
    {
      id: "2026-06-arch-omarchy",
      yearGroup: "2026",
      date: "Mid 2026",
      title: "Daily Driver Move to Arch + Omarchy + Hyprland",
      track: "Linux & Hardware",
      status: "Active",
      summary: "Lua-native Hyprland config, warm Catppuccin theme, and the 3-actor monitor hotplug fix.",
      takeaway: "Swapped OS immutability for bare-metal Arch + Omarchy + Lua-native Hyprland, shipping omarchy-warm-catppuccin-theme and isolating GUI agents on a hidden nested compositor. Untangled a 3-actor monitor hotplug race—where Hyprland core, Omarchy's workspace reconciler, and display scripts fought over unplugs—by deferring moves >=1s, keying by desc:, and isolating virtual workspaces.",
      links: [
        { label: "GitHub: omarchy-warm-catppuccin-theme", url: "https://github.com/lennertvhoy/omarchy-warm-catppuccin-theme" },
        { label: "Linux: Arch & Omarchy Daily Driver", doc: "linux/arch-omarchy-daily-driver.md" },
        { label: "Linux: Wayland Hotplug", doc: "linux/wayland-hotplug-and-ergonomics.md" }
      ]
    },
    {
      id: "2026-08-gaming-mullvad",
      yearGroup: "2026",
      date: "2026",
      title: "X3D Gaming Coexistence, game-yield & Mullvad + Tailscale Routing",
      track: "Linux & Hardware",
      status: "Active",
      summary: "Keeping ranked play stutter-free alongside agents, VPN kill switches, and Tailscale.",
      takeaway: "Eliminated 37-second Btrfs io.max stalls and background core contention by pinning games to the 3D V-Cache CCD, isolating games in game.slice away from systemd-oomd, and wrapping heavy builds in game-yield. Fixed Mullvad + Tailscale coexistence with a boot cgroup race guard and a priority-100 ip rule for table 52 so inbound tailnet replies never leak into wg0-mullvad.",
      links: [
        { label: "Linux: Gaming & X3D", doc: "linux/gaming-coexistence-and-x3d.md" },
        { label: "Systems: Mullvad & Tailscale", doc: "systems/mullvad-and-tailscale.md" }
      ]
    },
    {
      id: "2026-10-state-suite",
      yearGroup: "2026",
      date: "Jul–Nov 2026",
      title: "Repo-Native State Templates & Open-Core Tools",
      track: "AI & Agents",
      status: "Active",
      summary: "ProjectState v6, StudyState FSRS-5, CognitionState, StatePort-Source, and SupportPlane.",
      takeaway: "Consolidated plain-file workflows into five public repositories: ProjectState_Template v6 (host hooks lifting owner-rule retention from 0/3 to 3/3), StudyState_Template (FSRS-5 spaced repetition with conservative mastery grades), cognitionstate-template (deterministic hexagonal runtime), StatePort-Source (fail-closed AGPL exporter), and SupportPlane (governed NestJS/Next.js support cockpit).",
      links: [
        { label: "GitHub: ProjectState_Template", url: "https://github.com/lennertvhoy/ProjectState_Template" },
        { label: "GitHub: StudyState_Template", url: "https://github.com/lennertvhoy/StudyState_Template" },
        { label: "GitHub: cognitionstate-template", url: "https://github.com/lennertvhoy/cognitionstate-template" },
        { label: "GitHub: StatePort-Source", url: "https://github.com/lennertvhoy/StatePort-Source" },
        { label: "GitHub: SupportPlane", url: "https://github.com/lennertvhoy/SupportPlane" }
      ]
    },
    {
      id: "2026-11-blind-verifiers",
      yearGroup: "2026",
      date: "Nov 2026",
      title: "\"I Do Not Trust My AI Agents\" — Blind Verifiers & Quota Postmortems",
      track: "AI & Agents",
      status: "Active",
      summary: "The 01:51:57 Windows VM catch, 153.1M-token coordinator burn, and 11-fork meltdown.",
      takeaway: "Across 12 overnight sessions (142 claims checked), an independent blind verifier caught an agent claiming a Windows VM test was \"Still running\" after systemd logged its crash at 01:51:57. Separate audits traced an 11-fork quota spike (11% to 89% in 70 min), 153.1M uncached input tokens from re-sending 100k+ transcripts, and 92% of an orchestrator's queue frozen by unrequested gates—yielding hard turn/token guards and artifact-only receipts.",
      links: [
        { label: "Essay: Conscious Delegation", doc: "essays/conscious-delegation.md" },
        { label: "Postmortems: Agent Failure Modes", doc: "prompts/agent-failure-modes.md" },
        { label: "Playbook: Wave Orchestration", doc: "workflows/wave-orchestration.md" }
      ]
    },
    {
      id: "2026-11-forensics-backups",
      yearGroup: "2026",
      date: "Nov 2026",
      title: "Hardware Forensics (pc-tuneup), Wine Traps & Secret-Gated Backups",
      track: "Linux & Hardware",
      status: "Active",
      summary: "38 C GPU hotspot delta, Inno Setup PROTON_NO_NTSYNC=1, and gitleaks + rclone crypt.",
      takeaway: "Replaced guesswork with measured forensics: a 38 C GPU edge-to-hotspot delta pointed to dried paste (PTM7950 pad fix), disabled DDR5 EXPO (4800 vs. 6000 MT/s) showed up in hardware reads, and NVMe schedulers moved to none via one-line udev rules. Pair that with PROTON_NO_NTSYNC=1 for 0%-frozen Inno Setup installers and read-only Btrfs snapshots scanned by gitleaks before rclone cryptcheck uploads.",
      links: [
        { label: "Linux: Wine & Proton Traps", doc: "linux/wine-and-proton-traps.md" },
        { label: "Linux: Backups & Disk Survival", doc: "linux/backups-and-disk-survival.md" }
      ]
    },
    {
      id: "2026-11-local-tools",
      yearGroup: "2026",
      date: "2026",
      title: "Local-First Tooling Wave (wayland-raw-accel, krita-mcp, rocm-gpu-tts)",
      track: "Tools & Experiments",
      status: "Active",
      summary: "Zero-dependency C input proxy, Krita 6 stdlib MCP bridge, and socket-activated ROCm TTS.",
      takeaway: "Replaced 300 MB frameworks with lean single-purpose tools: wayland-raw-accel (C evdev-to-uinput mouse curve daemon with Hyprland auto-switching), krita-mcp (~2,700-line Python stdlib JSON-RPC bridge with SHA-1 checksummed undo snapshots), and rocm-gpu-tts (socket-activated VoxCPM2 daemon dropping RTF from ~1.0 to 0.38–0.42 via kv_cache = 1024).",
      links: [
        { label: "GitHub: wayland-raw-accel", url: "https://github.com/lennertvhoy/wayland-raw-accel" },
        { label: "GitHub: krita-mcp", url: "https://github.com/lennertvhoy/krita-mcp" },
        { label: "GitHub: rocm-gpu-tts", url: "https://github.com/lennertvhoy/rocm-gpu-tts" },
        { label: "Local AI: ROCm TTS & VRAM", doc: "local-ai/rocm-local-tts-and-vram.md" }
      ]
    },
    {
      id: "2026-11-research-art",
      yearGroup: "2026",
      date: "2026",
      title: "Systems Research & Generative Art (boundary-chess-engine, sumi-cosmos)",
      track: "Tools & Experiments",
      status: "Active",
      summary: "Infinite Chess containment certificates in Rust and Blender-to-sumi-e ink renders.",
      takeaway: "Two non-agent builds exploring formal bounds and procedural aesthetics: boundary-chess-engine computes artificial boundaries and verified king escape containment certificates for Infinite Chess in Rust, while sumi-cosmos turns headless Blender 3D relief passes into Japanese sumi-e ink paintings via Python, OpenCV, and pycairo.",
      links: [
        { label: "GitHub: boundary-chess-engine", url: "https://github.com/lennertvhoy/boundary-chess-engine" },
        { label: "GitHub: sumi-cosmos", url: "https://github.com/lennertvhoy/sumi-cosmos" }
      ]
    },
    {
      id: "2026-12-almanac",
      yearGroup: "2026",
      date: "Dec 2026",
      title: "Consolidating 4 Years: Lenny Guides — Field Manual & lennertvhoy.github.io",
      track: "Writing & Philosophy",
      status: "Active",
      summary: "Merging four years of field notes, playbooks, interactive tools, and The Last Light.",
      takeaway: "Audited every public repository, privatized raw slide dumps and redundant snapshots, and merged four years of AI orchestration playbooks, Linux/Wayland systems notes, classroom checklists, interactive tools, and The Last Light into Lenny Guides — Field Manual (A Builder's Almanac), paired with the clean portfolio at lennertvhoy.github.io.",
      links: [
        { label: "Home: Field Manual", doc: "index.md" },
        { label: "Tool: Delegation Router", doc: "interactive/delegation-router.md" },
        { label: "Site: lennertvhoy.github.io", url: "https://lennertvhoy.github.io/" },
        { label: "GitHub: Lenny_Guides", url: "https://github.com/lennertvhoy/Lenny_Guides" }
      ]
    }
  ];
  function resolveDocUrl(docPath) {
    if (/^https?:\/\//i.test(docPath)) {
      return docPath;
    }
    var isFileHtml = /\.html$/i.test(window.location.pathname) && !/\/index\.html$/i.test(window.location.pathname);
    var clean = docPath.replace(/\.md$/, "");
    if (isFileHtml) {
      return "../" + clean + ".html";
    }
    if (clean === "index") {
      return "../../";
    }
    clean = clean.replace(/\/index$/, "");
    return "../../" + clean + "/";
  }
  function initTimeline() {
    var root = document.getElementById("tl-app");
    if (!root) {
      return;
    }
    var rail = document.getElementById("tl-rail");
    var countEl = document.getElementById("tl-count");
    var emptyEl = document.getElementById("tl-empty");
    var searchInput = document.getElementById("tl-search");
    var orderBtn = document.getElementById("tl-order-btn");
    var expandBtn = document.getElementById("tl-expand-btn");
    var resetBtn = document.getElementById("tl-reset-btn");
    var emptyResetBtn = document.getElementById("tl-empty-reset");
    var state = {
      year: "All",
      track: "All",
      query: "",
      newestFirst: false,
      expanded: { "2026-12-almanac": true }
    };
    function matchesFilters(item) {
      if (state.year !== "All" && item.yearGroup !== state.year) {
        return false;
      }
      if (state.track !== "All" && item.track !== state.track) {
        return false;
      }
      if (state.query) {
        var haystack = [item.date, item.title, item.track, item.status, item.summary, item.takeaway].join(" ").toLowerCase();
        if (haystack.indexOf(state.query) === -1) {
          return false;
        }
      }
      return true;
    }
    function syncButtons() {
      var yearBtns = root.querySelectorAll("[data-year]");
      for (var i = 0; i < yearBtns.length; i++) {
        yearBtns[i].setAttribute("aria-pressed", yearBtns[i].getAttribute("data-year") === state.year ? "true" : "false");
      }
      var trackBtns = root.querySelectorAll("[data-track]");
      for (var j = 0; j < trackBtns.length; j++) {
        trackBtns[j].setAttribute("aria-pressed", trackBtns[j].getAttribute("data-track") === state.track ? "true" : "false");
      }
      orderBtn.textContent = state.newestFirst ? "Newest first" : "Oldest first";
    }
    function render() {
      syncButtons();
      var list = MILESTONES.filter(matchesFilters);
      if (state.newestFirst) {
        list = list.slice().reverse();
      }
      var allExpanded = list.length > 0 && list.every(function (item) { return Boolean(state.expanded[item.id]); });
      expandBtn.textContent = allExpanded ? "Collapse all" : "Expand all";
      countEl.textContent = "Showing " + list.length + " of " + MILESTONES.length + " milestones";
      rail.innerHTML = "";
      if (list.length === 0) {
        rail.hidden = true;
        emptyEl.hidden = false;
        return;
      }
      rail.hidden = false;
      emptyEl.hidden = true;
      for (var i = 0; i < list.length; i++) {
        var item = list[i];
        var isExpanded = Boolean(state.expanded[item.id]);
        var li = document.createElement("li");
        li.className = "tl-item";
        li.setAttribute("data-id", item.id);
        li.setAttribute("data-expanded", isExpanded ? "true" : "false");
        var node = document.createElement("span");
        node.className = "tl-node";
        node.setAttribute("aria-hidden", "true");
        li.appendChild(node);
        var card = document.createElement("article");
        card.className = "tl-card";
        var head = document.createElement("button");
        head.type = "button";
        head.className = "tl-card-head";
        head.setAttribute("aria-expanded", isExpanded ? "true" : "false");
        head.setAttribute("data-toggle-id", item.id);
        var meta = document.createElement("div");
        meta.className = "tl-meta-row";
        var dateEl = document.createElement("span");
        dateEl.className = "tl-date";
        dateEl.textContent = item.date;
        meta.appendChild(dateEl);
        var trackEl = document.createElement("span");
        trackEl.className = "tl-tag";
        trackEl.textContent = item.track;
        meta.appendChild(trackEl);
        if (item.status) {
          var statusEl = document.createElement("span");
          statusEl.className = "tl-status-pill" + (item.status === "Active" ? " tl-status-pill--active" : "");
          statusEl.textContent = item.status;
          meta.appendChild(statusEl);
        }
        var toggleInd = document.createElement("span");
        toggleInd.className = "tl-toggle-ind";
        toggleInd.setAttribute("aria-hidden", "true");
        toggleInd.textContent = isExpanded ? "−" : "+";
        meta.appendChild(toggleInd);
        head.appendChild(meta);
        var titleEl = document.createElement("h3");
        titleEl.className = "tl-title";
        titleEl.textContent = item.title;
        head.appendChild(titleEl);
        var summaryEl = document.createElement("p");
        summaryEl.className = "tl-summary";
        summaryEl.textContent = item.summary;
        head.appendChild(summaryEl);
        card.appendChild(head);
        var body = document.createElement("div");
        body.className = "tl-card-body";
        body.hidden = !isExpanded;
        var takeawayEl = document.createElement("p");
        takeawayEl.className = "tl-takeaway";
        takeawayEl.textContent = item.takeaway;
        body.appendChild(takeawayEl);
        if (item.links && item.links.length > 0) {
          var linksWrap = document.createElement("div");
          linksWrap.className = "tl-links";
          for (var k = 0; k < item.links.length; k++) {
            var lnk = item.links[k];
            var a = document.createElement("a");
            a.className = "tl-link-chip";
            a.textContent = lnk.label;
            if (lnk.url) {
              a.href = lnk.url;
              a.target = "_blank";
              a.rel = "noopener noreferrer";
            } else if (lnk.doc) {
              a.href = resolveDocUrl(lnk.doc);
            }
            linksWrap.appendChild(a);
          }
          body.appendChild(linksWrap);
        }
        card.appendChild(body);
        li.appendChild(card);
        rail.appendChild(li);
      }
    }
    function resetFilters() {
      state.year = "All";
      state.track = "All";
      state.query = "";
      searchInput.value = "";
      render();
    }
    root.addEventListener("click", function (ev) {
      var yearBtn = ev.target.closest("[data-year]");
      if (yearBtn) {
        state.year = yearBtn.getAttribute("data-year");
        render();
        return;
      }
      var trackBtn = ev.target.closest("[data-track]");
      if (trackBtn) {
        state.track = trackBtn.getAttribute("data-track");
        render();
        return;
      }
      var headBtn = ev.target.closest("[data-toggle-id]");
      if (headBtn) {
        var id = headBtn.getAttribute("data-toggle-id");
        state.expanded[id] = !state.expanded[id];
        render();
      }
    });
    searchInput.addEventListener("input", function () {
      state.query = searchInput.value.trim().toLowerCase();
      render();
    });
    orderBtn.addEventListener("click", function () {
      state.newestFirst = !state.newestFirst;
      render();
    });
    expandBtn.addEventListener("click", function () {
      var visible = MILESTONES.filter(matchesFilters);
      var allExpanded = visible.length > 0 && visible.every(function (item) { return Boolean(state.expanded[item.id]); });
      for (var i = 0; i < visible.length; i++) {
        state.expanded[visible[i].id] = !allExpanded;
      }
      render();
    });
    resetBtn.addEventListener("click", resetFilters);
    emptyResetBtn.addEventListener("click", resetFilters);
    render();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTimeline);
  } else {
    initTimeline();
  }
})();
</script>

## Complete Milestone Index (Searchable Fallback)

Every milestone above is mirrored here in plain Markdown so static search indexes all dates, tools, and lessons even without JavaScript.

| Date | Milestone | Track | Status | Takeaway & Links |
|---|---|---|---|---|
| **2022–2023** | PowerShell CLI Craft (`LenniesAmazingCIDRConverter`, `DNA_Allignement`) | Tools & Experiments | Evolved | Deterministic PowerShell 7 subnetting (`-Check` self-test) and consensus DNA alignment; grew into [Hands-On Labs](../teaching/hands-on-labs-and-checklists.md) and [`LenniesAmazingCIDRConverter`](https://github.com/lennertvhoy/LenniesAmazingCIDRConverter). |
| **2023** | Unpacking `MemGPT` & Stateless LLM Continuity | AI & Agents | Archived | Working-vs-archival memory loops proved LLMs have no memory—only external state. Led to [Why Plain Files Win](../essays/why-plain-files-win.md). |
| **Mar–May 2024** | *"Zero to Linux RICING Gigachad"* — Bluefin, Bazzite & NixOS | Linux & Hardware | Archived | Pragmatic tour through immutable Fedora (`rpm-ostree`, `distrobox`) and [`nixos-homelab`](https://github.com/lennertvhoy/nixos-homelab) before moving bare-metal; see [Project Graveyard](../ideas/project-graveyard.md). |
| **May 2024** | *"WhAI, What, Where?"* (*Turtles All the Way Down*) | Writing & Philosophy | Evolved | Traced a chat prompt down through tokens, embedding vectors, and logic gates on silicon; see [Turtles All the Way Down](../ideas/turtles-to-silicon.md). |
| **May 2025** | Bazzite Podman Local-AI Stack (`lemma.sh` & `rtcwake`) | Linux & Hardware | Retired | Podman wrapper for Ollama (`mixtral`, `codellama:34b`, `llava:13b`, `phi3`), Open WebUI, Tailscale, RustDesk relay, and `rtcwake` wireless wake fallback; see [Mobile Front Door](../systems/mobile-front-door.md). |
| **Jul 2025** | Screen-Guidance Prototype (`asa`) & Local Recall Notes | Tools & Experiments | Retired | Node.js + Socket.io screen assistant gating vision API calls with MD5 frame hashing; shaped [Headless Agent Desktop](../safety/headless-agent-desktop.md) and [Decisions & Heuristics](../prompts/decisions-and-heuristics.md). |
| **Jul–Aug 2025** | *The Last Light* & the Dr. Peter Watts Interview | Writing & Philosophy | Active | 22-chapter open-source book + interview with Dr. Peter Watts (*Blindsight*) framing *Second-Order Babbling* and *Soft Bicameralism*; read [The Last Light](../book/index.md). |
| **Late 2025** | Custom Design Systems & *"Negative Work is Positive"* | AI & Agents | Evolved | Retired bespoke site styling ("Circuit Lines") while keeping Fork-in-the-Road decision logs and deferred-scope anti-feature lists; see [ProjectState](../workflows/projectstate.md). |
| **Feb 2026** | The Sentinel Protocol (*Lobotomy + Prosthesis + OPA*) | AI & Agents | Active | Stripped native shell/file tools from the reasoner and routed actions through a small Go `stdio` MCP broker + OPA/Rego policy; see [Boundaries](../safety/boundaries.md) and [Zero-Dep MCP Servers](../local-ai/building-zero-dep-mcp-servers.md). |
| **Feb 2026** | *"Wasstraat"*, *Bionic Tables* & Volatility-Aware Freshness | AI & Agents | Active | Cleaned HTML for RAG while keeping complex `rowspan`/`colspan` data as raw HTML `<table>` and tagging facts by decay window (`730d` / `30d` / `7d` / `1d`); see [StudyState](../workflows/studystate.md). |
| **Mid 2026** | Moving Daily Driver to Arch + Omarchy + Hyprland | Linux & Hardware | Active | Lua-native Hyprland config, [`omarchy-warm-catppuccin-theme`](https://github.com/lennertvhoy/omarchy-warm-catppuccin-theme), and fixing the 3-actor monitor hotplug race; see [Arch & Omarchy](../linux/arch-omarchy-daily-driver.md) and [Wayland Hotplug](../linux/wayland-hotplug-and-ergonomics.md). |
| **2026** | X3D Gaming Coexistence, `game-yield` & Mullvad + Tailscale | Linux & Hardware | Active | V-Cache CCD pinning, `game.slice` OOM isolation, removing `io.max` stalls, and priority-100 table 52 routing; see [Gaming & X3D](../linux/gaming-coexistence-and-x3d.md) and [Mullvad & Tailscale](../systems/mullvad-and-tailscale.md). |
| **Jul–Nov 2026** | Repo-Native State Templates & Open-Core Tools | AI & Agents | Active | [`ProjectState_Template`](https://github.com/lennertvhoy/ProjectState_Template) v6, [`StudyState_Template`](https://github.com/lennertvhoy/StudyState_Template) (FSRS-5), [`cognitionstate-template`](https://github.com/lennertvhoy/cognitionstate-template), [`StatePort-Source`](https://github.com/lennertvhoy/StatePort-Source), and [`SupportPlane`](https://github.com/lennertvhoy/SupportPlane). |
| **Nov 2026** | *"I Do Not Trust My AI Agents"* — Blind Verifiers & Postmortems | AI & Agents | Active | Blind verifiers caught the `01:51:57` VM lie across 142 claims; postmortems fixed the 153.1M-token context burn, 11-fork spike, and 92% queue freeze; see [Conscious Delegation](../essays/conscious-delegation.md) and [Agent Failure Modes](../prompts/agent-failure-modes.md). |
| **Nov 2026** | Hardware Forensics (`pc-tuneup`), Wine Traps & Encrypted Backups | Linux & Hardware | Active | Fixed a 38 °C GPU hotspot delta, disabled DDR5 EXPO, `PROTON_NO_NTSYNC=1` Inno hangs, and `gitleaks`-gated `rclone cryptcheck` backups; see [Wine & Proton Traps](../linux/wine-and-proton-traps.md) and [Backups & Disk Survival](../linux/backups-and-disk-survival.md). |
| **2026** | Local-First Tooling Wave (`wayland-raw-accel`, `krita-mcp`, `rocm-gpu-tts`) | Tools & Experiments | Active | Lean single-purpose tools: [`wayland-raw-accel`](https://github.com/lennertvhoy/wayland-raw-accel), [`krita-mcp`](https://github.com/lennertvhoy/krita-mcp), and [`rocm-gpu-tts`](https://github.com/lennertvhoy/rocm-gpu-tts); see [ROCm Local TTS](../local-ai/rocm-local-tts-and-vram.md). |
| **2026** | Systems Research & Generative Art (`boundary-chess-engine`, `sumi-cosmos`) | Tools & Experiments | Active | [`boundary-chess-engine`](https://github.com/lennertvhoy/boundary-chess-engine) (Rust Infinite Chess containment certificates) and [`sumi-cosmos`](https://github.com/lennertvhoy/sumi-cosmos) (Blender relief passes to sumi-e ink renders). |
| **Dec 2026** | Consolidating 4 Years: *Lenny Guides — Field Manual* & `lennertvhoy.github.io` | Writing & Philosophy | Active | Unified four years of notes, playbooks, interactive tools, and *The Last Light* into [Field Manual](../index.md), [Delegation Router](delegation-router.md), [`lennertvhoy.github.io`](https://lennertvhoy.github.io/), and [`Lenny_Guides`](https://github.com/lennertvhoy/Lenny_Guides). |

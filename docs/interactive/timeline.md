---
description: Interactive 2022–2026 builder timeline covering 31 dated engineering milestones—from 2023 PGP checksums and PowerShell subnetting to multi-agent bake-offs, Arch/Omarchy, ROCm TTS, and blind verifiers.
---

# Interactive Tool: 2022–2026 Builder Timeline

Four years of experiments, retired stacks, Linux forensics, and plain-file workflows—from October 2023 detached PGP checksums and PowerShell subnetting scripts to **Lenny Guides — Field Manual**. Filter by year, track, or keyword, and expand any milestone for the honest takeaway, code snippets, and deep links.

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
  display: grid;
  grid-template-columns: 3.8rem 1fr;
  align-items: start;
  gap: 0.45rem;
}
.tl-filter-label {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--md-default-fg-color--lighter, #939ba8);
  padding-top: 0.3rem;
}
.tl-pill-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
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
  border-color: var(--md-accent-fg-color, #d9a441);
  color: var(--md-default-fg-color, #e6e8ec);
}
.tl-pill[aria-pressed="true"] {
  background: var(--md-accent-fg-color--transparent, rgba(217, 164, 65, 0.14));
  border-color: var(--md-accent-fg-color, #d9a441);
  color: var(--md-accent-fg-color, #d9a441);
  font-weight: 600;
}
.tl-search-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}
.tl-search-input {
  flex: 1 1 260px;
  min-width: 200px;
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
  border-color: var(--md-accent-fg-color, #d9a441);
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
  border-color: var(--md-accent-fg-color, #d9a441);
  color: var(--md-accent-fg-color, #d9a441);
}
.tl-status-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  font-size: 0.72rem;
  color: var(--md-default-fg-color--lighter, #939ba8);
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
  border: 2px solid var(--md-default-fg-color--lighter, #939ba8);
  transition: border-color 120ms ease, background-color 120ms ease;
}
.tl-item[data-expanded="true"] .tl-node {
  border-color: var(--md-accent-fg-color, #d9a441);
  background: var(--md-accent-fg-color, #d9a441);
}
.tl-card {
  background: var(--md-default-bg-color, #141619);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 4px;
  overflow: hidden;
  transition: border-color 120ms ease;
}
.tl-item[data-expanded="true"] .tl-card {
  border-left: 3px solid var(--md-accent-fg-color, #d9a441);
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
  background: var(--md-accent-fg-color--transparent, rgba(217, 164, 65, 0.08));
}
.tl-card-head:focus-visible {
  outline: 2px solid var(--md-accent-fg-color, #d9a441);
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
  font-size: 0.69rem;
  font-weight: 700;
  color: var(--md-accent-fg-color, #d9a441);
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
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 0.08rem 0.38rem;
  border-radius: 3px;
  border: 1px solid var(--editorial-border, #2a2e35);
  color: var(--md-default-fg-color--light, #b6bcc6);
}
.tl-status-pill--active {
  border-color: var(--md-accent-fg-color, #d9a441);
  color: var(--md-accent-fg-color, #d9a441);
}
.tl-toggle-ind {
  margin-left: auto;
  font-family: "Roboto Mono", monospace;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--md-default-fg-color--lighter, #939ba8);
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
.tl-code {
  margin: 0 0 0.7rem 0;
  padding: 0.6rem 0.75rem;
  background: var(--md-code-bg-color, #141619);
  color: var(--md-code-fg-color, #e6e8ec);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 3px;
  font-family: "Roboto Mono", monospace;
  font-size: 0.7rem;
  line-height: 1.48;
  overflow-x: auto;
  white-space: pre;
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
  border-color: var(--md-accent-fg-color, #d9a441);
  color: var(--md-accent-fg-color, #d9a441);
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
.tl-trace-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.55rem 0.75rem;
  margin-bottom: 0.85rem;
  background: var(--md-accent-fg-color--transparent, rgba(217, 164, 65, 0.14));
  border: 1px solid var(--md-accent-fg-color, #d9a441);
  border-radius: 4px;
  font-size: 0.73rem;
  color: var(--md-default-fg-color, #e6e8ec);
}
.tl-trace-strip[hidden] {
  display: none;
}
.tl-trace-actions {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
.tl-trace-badge {
  font-family: "Roboto Mono", monospace;
  font-size: 0.62rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 0.08rem 0.4rem;
  border-radius: 3px;
  border: 1px solid transparent;
}
.tl-trace-badge--selected {
  background: var(--md-accent-fg-color--transparent, rgba(217, 164, 65, 0.16));
  border-color: var(--md-accent-fg-color, #d9a441);
  color: var(--md-accent-fg-color, #d9a441);
}
.tl-trace-badge--prereq {
  background: rgba(125, 180, 232, 0.15);
  border-color: #7db4e8;
  color: #7db4e8;
}
.tl-trace-badge--downstream {
  background: rgba(78, 201, 148, 0.15);
  border-color: #4ec994;
  color: #4ec994;
}
[data-md-color-scheme="default"] .tl-trace-badge--prereq {
  background: rgba(22, 85, 153, 0.1);
  border-color: #165599;
  color: #165599;
}
[data-md-color-scheme="default"] .tl-trace-badge--downstream {
  background: rgba(15, 107, 71, 0.1);
  border-color: #0f6b47;
  color: #0f6b47;
}
.tl-item[data-trace="dim"] {
  opacity: 0.42;
}
.tl-item[data-trace="selected"] .tl-card {
  border-color: var(--md-accent-fg-color, #d9a441);
  border-left: 3px solid var(--md-accent-fg-color, #d9a441);
}
.tl-item[data-trace="prereq"] .tl-card {
  border-color: #7db4e8;
  border-left: 3px solid #7db4e8;
}
.tl-item[data-trace="downstream"] .tl-card {
  border-color: #4ec994;
  border-left: 3px solid #4ec994;
}
[data-md-color-scheme="default"] .tl-item[data-trace="prereq"] .tl-card {
  border-color: #165599;
  border-left-color: #165599;
}
[data-md-color-scheme="default"] .tl-item[data-trace="downstream"] .tl-card {
  border-color: #0f6b47;
  border-left-color: #0f6b47;
}
.tl-item[data-trace="prereq"] .tl-node {
  border-color: #7db4e8;
  background: #7db4e8;
}
.tl-item[data-trace="downstream"] .tl-node {
  border-color: #4ec994;
  background: #4ec994;
}
@media (max-width: 600px) {
  .tl-wrap {
    padding: 0.85rem;
  }
  .tl-filter-row {
    grid-template-columns: 1fr;
    gap: 0.3rem;
  }
  .tl-filter-label {
    padding-top: 0;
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
  <div class="li-toolbar" role="toolbar" aria-label="Timeline sharing and reset">
    <div class="li-toolbar-group">
      <span class="li-toolbar-label">Lab Instrument</span>
      <button type="button" class="li-btn li-btn--primary" id="tl-share-btn">Copy Shareable Link</button>
      <button type="button" class="li-btn" id="tl-clear-trace-top">Clear Trace</button>
    </div>
    <div class="li-toolbar-group">
      <span class="li-status" id="tl-toolbar-status" aria-live="polite"></span>
    </div>
  </div>
  <div class="tl-controls">
    <div class="tl-filter-row" role="group" aria-label="Filter by year">
      <span class="tl-filter-label">Year</span>
      <div class="tl-pill-group">
        <button type="button" class="tl-pill" data-year="All" aria-pressed="true">All</button>
        <button type="button" class="tl-pill" data-year="2022–2023" aria-pressed="false">2022–2023</button>
        <button type="button" class="tl-pill" data-year="2024" aria-pressed="false">2024</button>
        <button type="button" class="tl-pill" data-year="2025" aria-pressed="false">2025</button>
        <button type="button" class="tl-pill" data-year="2026" aria-pressed="false">2026</button>
      </div>
    </div>
    <div class="tl-filter-row" role="group" aria-label="Filter by track">
      <span class="tl-filter-label">Track</span>
      <div class="tl-pill-group">
        <button type="button" class="tl-pill" data-track="All" aria-pressed="true">All</button>
        <button type="button" class="tl-pill" data-track="AI & Agents" aria-pressed="false">AI &amp; Agents</button>
        <button type="button" class="tl-pill" data-track="Linux & Hardware" aria-pressed="false">Linux &amp; Hardware</button>
        <button type="button" class="tl-pill" data-track="Writing & Philosophy" aria-pressed="false">Writing &amp; Philosophy</button>
        <button type="button" class="tl-pill" data-track="Tools & Experiments" aria-pressed="false">Tools &amp; Experiments</button>
      </div>
    </div>
    <div class="tl-search-row">
      <input type="search" id="tl-search" class="tl-search-input" placeholder="Filter by keyword (Omarchy, ROCm, MCP, VLSM, Scanpy)..." aria-label="Search timeline milestones" />
      <button type="button" id="tl-order-btn" class="tl-action-btn">Oldest first</button>
      <button type="button" id="tl-expand-btn" class="tl-action-btn">Expand all</button>
      <button type="button" id="tl-reset-btn" class="tl-action-btn">Reset</button>
    </div>
  </div>
  <div class="tl-status-bar">
    <span id="tl-count" aria-live="polite">Loading timeline...</span>
    <span>Click any milestone to expand &amp; highlight its prerequisite and downstream dependency chain.</span>
  </div>
  <div class="tl-trace-strip" id="tl-trace-strip" hidden aria-live="polite">
    <span id="tl-trace-text">Showing dependency chain</span>
    <div class="tl-trace-actions">
      <button type="button" id="tl-trace-showall" class="tl-action-btn" hidden>Show full chain</button>
      <button type="button" id="tl-trace-clear" class="tl-action-btn">Clear</button>
    </div>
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
  const DEPS = {
    "2023-10-pgp-checksums": [],
    "2023-12-laccv2-cidr": [],
    "2023-12-packet-tracer": ["2023-12-laccv2-cidr"],
    "2023-12-dna-alignment": ["2023-12-laccv2-cidr"],
    "2023-memgpt-memory": [],
    "2024-01-agent-bakeoff": ["2023-memgpt-memory"],
    "2024-02-vaults-kali-vm": ["2023-10-pgp-checksums"],
    "2024-linux-ricing-tour": ["2024-02-vaults-kali-vm"],
    "2024-05-whai-turtles": ["2023-memgpt-memory"],
    "2025-05-bazzite-lemma": ["2024-linux-ricing-tour"],
    "2025-05-network-trainer-bicep": ["2023-12-laccv2-cidr", "2023-12-packet-tracer"],
    "2025-06-olx-compiler": ["2024-02-vaults-kali-vm"],
    "2025-07-asa-recall": ["2024-01-agent-bakeoff"],
    "2025-07-rx7800xt-matrix": ["2024-01-agent-bakeoff", "2025-05-bazzite-lemma"],
    "2025-08-last-light": ["2024-05-whai-turtles"],
    "2025-10-scanpy-scrna": ["2023-12-dna-alignment"],
    "2025-10-dodona-tutor": ["2025-05-network-trainer-bicep"],
    "2025-11-vlsm-master": ["2023-12-laccv2-cidr", "2025-05-network-trainer-bicep"],
    "2025-11-negative-work": ["2024-01-agent-bakeoff", "2025-06-olx-compiler"],
    "2025-12-game-center": ["2023-12-packet-tracer", "2025-11-vlsm-master"],
    "2026-02-sentinel": ["2024-01-agent-bakeoff", "2025-07-asa-recall"],
    "2026-02-bionic-tables": ["2024-02-vaults-kali-vm", "2025-06-olx-compiler"],
    "2026-06-arch-omarchy": ["2024-linux-ricing-tour", "2025-05-bazzite-lemma"],
    "2026-08-gaming-mullvad": ["2026-06-arch-omarchy"],
    "2026-10-state-suite": ["2023-memgpt-memory", "2024-02-vaults-kali-vm", "2025-11-negative-work", "2026-02-bionic-tables"],
    "2026-11-blind-verifiers": ["2023-10-pgp-checksums", "2025-07-rx7800xt-matrix", "2026-02-sentinel", "2026-10-state-suite"],
    "2026-11-forensics-backups": ["2023-10-pgp-checksums", "2026-06-arch-omarchy", "2026-08-gaming-mullvad"],
    "2026-11-local-tools": ["2025-07-rx7800xt-matrix", "2026-02-sentinel", "2026-06-arch-omarchy"],
    "2026-11-research-art": ["2025-10-scanpy-scrna"],
    "2026-12-almanac": ["2025-08-last-light", "2025-10-dodona-tutor", "2026-10-state-suite", "2026-11-blind-verifiers", "2026-11-local-tools"]
  };
  function computeDependencyChain(targetId) {
    if (!targetId) return { prereqs: {}, downstream: {} };
    var prereqs = {};
    var pStack = (DEPS[targetId] || []).slice();
    while (pStack.length) {
      var cur = pStack.pop();
      if (!prereqs[cur] && cur !== targetId) {
        prereqs[cur] = true;
        var parents = DEPS[cur] || [];
        for (var i = 0; i < parents.length; i++) pStack.push(parents[i]);
      }
    }
    var childrenMap = {};
    var allKeys = Object.keys(DEPS);
    for (var k = 0; k < allKeys.length; k++) {
      var cid = allKeys[k];
      var ps = DEPS[cid] || [];
      for (var j = 0; j < ps.length; j++) {
        if (!childrenMap[ps[j]]) childrenMap[ps[j]] = [];
        childrenMap[ps[j]].push(cid);
      }
    }
    var downstream = {};
    var dStack = (childrenMap[targetId] || []).slice();
    while (dStack.length) {
      var dCur = dStack.pop();
      if (!downstream[dCur] && dCur !== targetId) {
        downstream[dCur] = true;
        var kids = childrenMap[dCur] || [];
        for (var m = 0; m < kids.length; m++) dStack.push(kids[m]);
      }
    }
    return { prereqs: prereqs, downstream: downstream };
  }
  const MILESTONES = [
    {
      id: "2023-10-pgp-checksums",
      yearGroup: "2022–2023",
      date: "Oct 17, 2023",
      title: "PGP-Verified Integrity Discipline (integrity_verification)",
      track: "Linux & Hardware",
      status: "Active",
      summary: "Detached GPG signatures (.asc/.sig) paired with 246 KB SHA checksum manifests for local utilities.",
      takeaway: "Before writing Linux security tooling or release verification gates, verifying utility downloads against detached PGP signatures and SHA manifests established a durable reflex: trust cryptographic hashes and signatures rather than file names or mirror claims.",
      links: [
        { label: "Safety: Secret Hygiene & Exports", doc: "safety/secret-hygiene-and-exports.md" }
      ]
    },
    {
      id: "2023-12-laccv2-cidr",
      yearGroup: "2022–2023",
      date: "Dec 15–16, 2023",
      title: "First Deterministic Binary & IPv4 Math Scripts (LACCV2.ps1 → CIDR Converter)",
      track: "Tools & Experiments",
      status: "Evolved",
      summary: "Bit-by-bit divide-by-2 IPv4 conversion and PowerShell OOP class drills with strict octet bounds.",
      takeaway: "Implemented classroom binary conversion from scratch in LACCV2.ps1 and refactored LennysAmazingCIDRConverter.ps1 (Jan 5, 2024) with [int]::TryParse octet guards and a -Check self-test. Writing exact binary math without library shortcuts turned abstract networking rules into debuggable CLI code that still powers networking labs.",
      snippet: "# LACCV2.ps1 (2023-12-15): divide-by-2 binary conversion from scratch\nwhile ($quotient -ne 0) {\n    $remainder = $quotient % 2\n    $binary = \"$remainder$binary\"\n    $quotient = [math]::Floor($quotient / 2)\n}",
      links: [
        { label: "GitHub: LenniesAmazingCIDRConverter", url: "https://github.com/lennertvhoy/LenniesAmazingCIDRConverter" },
        { label: "Teaching: Hands-On Labs", doc: "teaching/hands-on-labs-and-checklists.md" }
      ]
    },
    {
      id: "2023-12-packet-tracer",
      yearGroup: "2022–2023",
      date: "Dec 17–18, 2023",
      title: "First Cisco Packet Tracer Labs (Cases.pkt, Cisco_IOS.pkt, ARP.pkt)",
      track: "Linux & Hardware",
      status: "Evolved",
      summary: "Four L2/L3 packet-walk topologies built the same weekend as the first PowerShell subnetting scripts.",
      takeaway: "Pairing live ARP resolution and Cisco IOS switching topologies with hand-written binary math tied subnet masks directly to real forwarding behavior—laying the foundation for later segmented topologies and deterministic CLI grading labs.",
      links: [
        { label: "Teaching: Hands-On Labs", doc: "teaching/hands-on-labs-and-checklists.md" }
      ]
    },
    {
      id: "2023-12-dna-alignment",
      yearGroup: "2022–2023",
      date: "Dec 22, 2023",
      title: "Tie-Breaking Bioinformatics in PowerShell (DNA_Allignement.ps1)",
      track: "Tools & Experiments",
      status: "Archived",
      summary: "Consensus DNA sequence script surfacing equal-frequency column ties instead of silently guessing.",
      takeaway: "Iterated past a naive single-winner prototype to explicitly emit -base1/base2 markers whenever column frequencies tied—an early lesson in surfacing ambiguity honestly rather than letting deterministic scripts pick an arbitrary default.",
      snippet: "# DNA_Allignement.ps1 (2023-12-22): surface ties explicitly (e.g. \"-A/T\")\nif ($max_bases.Length -gt 1) {\n    $consensus += \"-$($max_bases -join '/')\"\n} else {\n    $consensus += $max_bases[0]\n}",
      links: [
        { label: "Field Notes (2022–2026)", doc: "ideas/field-notes-and-history.md" }
      ]
    },
    {
      id: "2023-memgpt-memory",
      yearGroup: "2022–2023",
      date: "Late 2023",
      title: "Unpacking MemGPT & Stateless LLM Continuity",
      track: "AI & Agents",
      status: "Archived",
      summary: "Testing working-vs-archival memory loops to see why chat models drop instructions.",
      takeaway: "Studying MemGPT's split between working context and archival storage—driven by a capped inner monologue—exposed an inconvenient fact early: language models have no memory at all. Continuity is external state management bolted around stateless weights, which pushed later work toward plain Git-tracked files.",
      links: [
        { label: "Essay: Why Plain Files Win", doc: "essays/why-plain-files-win.md" },
        { label: "Field Notes (2022–2026)", doc: "ideas/field-notes-and-history.md" }
      ]
    },
    {
      id: "2024-01-agent-bakeoff",
      yearGroup: "2024",
      date: "Jan 26–29, 2024",
      title: "The 4-Day Multi-Agent Framework Bake-Off (ai_coding_team)",
      track: "AI & Agents",
      status: "Retired",
      summary: "Benchmarking MemGPT, AutoGen, LangChain, agency-swarm, gpt-engineer, and openai-assistant-swarm side by side.",
      takeaway: "Wired six competing Python/JS agent frameworks plus a VS Code extension and Obsidian AI plugins inside one workspace in four days. Severe dependency churn, opaque prompt chains, and wrapper sprawl triggered the lasting pivot away from 300 MB agent frameworks toward minimal stdio tools and plain-file state.",
      links: [
        { label: "Essay: Why Plain Files Win", doc: "essays/why-plain-files-win.md" },
        { label: "Local AI: Zero-Dep MCP Servers", doc: "local-ai/building-zero-dep-mcp-servers.md" }
      ]
    },
    {
      id: "2024-02-vaults-kali-vm",
      yearGroup: "2024",
      date: "Feb 12–16, 2024",
      title: "First Knowledge Vaults, Shell Profiles & Kali VM Labs",
      track: "Linux & Hardware",
      status: "Evolved",
      summary: "Markdown Obsidian vaults paired with custom PowerShell profiles and isolated VMware Kali labs.",
      takeaway: "Separating structured plain-text notes from ephemeral chat histories and running Linux tooling inside isolated VMs foreshadowed both repo-native state vaults and headless compositor/VM isolation.",
      links: [
        { label: "Safety: Headless Agent Desktop", doc: "safety/headless-agent-desktop.md" },
        { label: "Playbook: StudyState", doc: "workflows/studystate.md" }
      ]
    },
    {
      id: "2024-linux-ricing-tour",
      yearGroup: "2024",
      date: "Mar–May 2024",
      title: "\"Zero to Linux RICING Gigachad\" — Immutable Fedora & NixOS Tour",
      track: "Linux & Hardware",
      status: "Archived",
      summary: "Pragmatic hop through Bluefin, Bazzite, and nixos-homelab before tuning bare-metal Arch.",
      takeaway: "Notes contrasting click-next tutorials against 3 a.m. Arch threads launched a tour through immutable Fedora (Bluefin/Bazzite with rpm-ostree, distrobox, and ujust) and NixOS (nixos-homelab). Immutable layers protected the base OS, but layering overrides slowed ROCm GPU access and Wayland tuning—so nixos-homelab was later archived.",
      links: [
        { label: "GitHub: nixos-homelab (Archived)", url: "https://github.com/lennertvhoy/nixos-homelab" },
        { label: "Almanac: Project Graveyard", doc: "ideas/project-graveyard.md" },
        { label: "Linux: Arch & Omarchy", doc: "linux/arch-omarchy-daily-driver.md" }
      ]
    },
    {
      id: "2024-05-whai-turtles",
      yearGroup: "2024",
      date: "May 2024",
      title: "\"WhAI, What, Where?\" (Turtles All the Way Down)",
      track: "Writing & Philosophy",
      status: "Evolved",
      summary: "Essay tracing a prompt from the chat box down through tokens, embeddings, and logic gates on silicon.",
      takeaway: "Set out to explain AI without hype by peeling the stack downward: API scaffolding (\"goldfish with PhDs\"), tokenization, embedding vectors, matrix math, and electrons on silicon. That draft established a lasting teaching rule—build gut-level mechanical intuition before introducing formulas.",
      links: [
        { label: "Essay: Turtles All the Way Down", doc: "ideas/turtles-to-silicon.md" },
        { label: "Field Notes (2022–2026)", doc: "ideas/field-notes-and-history.md" }
      ]
    },
    {
      id: "2025-05-bazzite-lemma",
      yearGroup: "2025",
      date: "May 13–18, 2025",
      title: "Bazzite Podman Stack (lemma.sh), Flask Fleet Panel & Immutable udev Friction",
      track: "Linux & Hardware",
      status: "Retired",
      summary: "590-LOC Flask control panel (tool-server.py), Tailscale wake proxy (:7890), rtcwake, and openrgb-udev-install.sh.",
      takeaway: "Managed Podman Ollama/Open WebUI/Tailscale containers via lemma.sh, a Flask fleet panel (tool-server.py with a destructive-command blocklist), a Tailscale Wake-on-LAN proxy on port 7890, and openrgb-udev-install.sh toggling steamos-readonly to install 60-openrgb.rules. Fighting read-only root filesystems for low-level udev rules accelerated the move to bare-metal Arch.",
      links: [
        { label: "Almanac: Project Graveyard", doc: "ideas/project-graveyard.md" },
        { label: "Linux: Arch & Omarchy", doc: "linux/arch-omarchy-daily-driver.md" },
        { label: "Systems: Mobile Front Door", doc: "systems/mobile-front-door.md" }
      ]
    },
    {
      id: "2025-05-network-trainer-bicep",
      yearGroup: "2025",
      date: "May 8 – Jun 11, 2025",
      title: "Full-Stack NetworkConversionTrainer-1 & Bash-to-Bicep Azure Automation",
      track: "Tools & Experiments",
      status: "Archived",
      summary: "Bilingual React/TypeScript/Express/Drizzle subnetting app deployed via generated Azure Bicep templates.",
      takeaway: "Evolved PowerShell subnetting scripts into a Dockerized bilingual web trainer backed by PostgreSQL and an interactive Bash-to-Bicep generator (acr.bicep, appservice.bicep). Inheriting AI-scaffolded special-case math patches (such as a hardcoded /26 subnet fallback) proved that core domain algorithms must stay small, deterministic, and human-verified.",
      links: [
        { label: "GitHub: LenniesAmazingCIDRConverter", url: "https://github.com/lennertvhoy/LenniesAmazingCIDRConverter" },
        { label: "Teaching: Hands-On Labs", doc: "teaching/hands-on-labs-and-checklists.md" }
      ]
    },
    {
      id: "2025-06-olx-compiler",
      yearGroup: "2025",
      date: "Jun 11, 2025",
      title: "Programmatic Open edX / Tutor OLX Course Compiler (edly_tutor)",
      track: "Tools & Experiments",
      status: "Retired",
      summary: "Python Markdown-to-OLX .tar.gz pipeline (generate_olx_course.py) and local WSL2 Tutor deployment.",
      takeaway: "Built a pipeline compiling structured Markdown into Open edX OLX bundles (course.xml root), only to hit Open edX micro-frontend routing failures under direct IP access (strict local.openedx.io hostname requirements). That operational weight pushed future documentation and courseware toward static Git-backed Markdown (MkDocs).",
      links: [
        { label: "Essay: Why Plain Files Win", doc: "essays/why-plain-files-win.md" }
      ]
    },
    {
      id: "2025-07-asa-recall",
      yearGroup: "2025",
      date: "Jun 28 – Jul 1, 2025",
      title: "AI_Support_Agent (asa) 95%-Score Optimization Audit & Local Recall Notes",
      track: "AI & Agents",
      status: "Retired",
      summary: "SHA-256 5-minute frame responseCache, >15% pixel-change gate, and duplicate-listener elimination (21/22 checks).",
      takeaway: "Audited the Node.js + Socket.io screen-capture assistant to cut redundant vision API calls: paired a bounded SHA-256 responseCache with a >15% pixel-change threshold, 10-second throttling, async I/O, and dataset.listenerAdded dedup guards. Quantifying deduplication and duplicate-reply races fed directly into headless agent desktops and cost discipline.",
      snippet: "// asa (2025-06-29): bounded SHA-256 frame response cache\nconst responseCache = new Map();\nconst MAX_CACHE_SIZE = 500;\nconst CACHE_EXPIRY = 5 * 60 * 1000; // 5 minutes",
      links: [
        { label: "Safety: Headless Agent Desktop", doc: "safety/headless-agent-desktop.md" },
        { label: "Prompts: Decisions & Heuristics", doc: "prompts/decisions-and-heuristics.md" }
      ]
    },
    {
      id: "2025-07-rx7800xt-matrix",
      yearGroup: "2025",
      date: "Jul 29, 2025",
      title: "RX 7800 XT Role-Pinned Local Model Matrix (pull_models.sh)",
      track: "AI & Agents",
      status: "Evolved",
      summary: "Four dedicated Ollama lanes on 16 GB AMD VRAM: mixtral, codellama:34b, llava:13b, and phi3.",
      takeaway: "Formalized local workloads into four explicit role-pinned lanes instead of throwing one giant model at every task: reasoning/writing (mixtral), Playwright/code generation (codellama:34b), multimodal diagram inspection (llava:13b), and fast scripting (phi3). That split became the direct blueprint for later compute-routing ladders.",
      links: [
        { label: "Local AI: Local vs. Cloud Routing", doc: "local-ai/local-vs-cloud-routing.md" },
        { label: "Tool: Delegation Router", doc: "interactive/delegation-router.md" }
      ]
    },
    {
      id: "2025-08-last-light",
      yearGroup: "2025",
      date: "Jul–Aug 2025",
      title: "The Last Light (22 Chapters) & the Dr. Peter Watts Interview",
      track: "Writing & Philosophy",
      status: "Active",
      summary: "Open-source book (~134.6k words) on AI, agency, Second-Order Babbling, and Soft Bicameralism.",
      takeaway: "Wrote a 22-chapter book alongside an August 2025 interview with Blindsight author Dr. Peter Watts, organizing the repo with thematic pull requests and a bi-directional glossary. Sharpened the book's core lenses—Second-Order Babbling (\"two Chinese Rooms screaming into the void\"), Soft Bicameralism, and cognitive atrophy—now preserved cleanly inside this manual.",
      links: [
        { label: "Read: The Last Light", doc: "book/index.md" },
        { label: "Essay: Conscious Delegation", doc: "essays/conscious-delegation.md" }
      ]
    },
    {
      id: "2025-10-scanpy-scrna",
      yearGroup: "2025",
      date: "Oct 4–6, 2025",
      title: "Single-Cell RNA-Seq Bioinformatics Pipeline (vib_single_cell_project)",
      track: "Tools & Experiments",
      status: "Archived",
      summary: "Reproducible 23-cell Scanpy pipeline on public GEO breast-tumor dataset GSE161529.",
      takeaway: "Built and executed a self-contained Scanpy notebook (sample GSM4909254_N-PM0019-Total) running QC filtering, normalization, highly-variable-gene selection, PCA, UMAP, and Leiden clustering (igraph + leidenalg). Reinforced the discipline of pinning scientific experiments to public datasets in fully reproducible notebooks.",
      links: [
        { label: "GitHub: vib_single_cell_project (Archived)", url: "https://github.com/lennertvhoy/vib_single_cell_project" }
      ]
    },
    {
      id: "2025-10-dodona-tutor",
      yearGroup: "2025",
      date: "Oct 27, 2025",
      title: "Dutch Interactive Coding Tutor (Dodona Oefeningen)",
      track: "Tools & Experiments",
      status: "Archived",
      summary: "Zero-backend React + TypeScript Dutch programming drill browser inspired by Ghent University's Dodona.",
      takeaway: "Packaged worked Dutch beginner programming drills with progressive code blocks in a static client-side UI (Sidebar, ProblemViewer, CodeBlock). Bridged early PowerShell teaching scripts and the zero-backend interactive labs in this manual.",
      links: [
        { label: "Teaching: Hands-On Labs", doc: "teaching/hands-on-labs-and-checklists.md" }
      ]
    },
    {
      id: "2025-11-vlsm-master",
      yearGroup: "2025",
      date: "Nov 18–25, 2025",
      title: "Rapid Interactive Sprint: ChronoStream & VLSM Master",
      track: "Tools & Experiments",
      status: "Evolved",
      summary: "Deterministic bitwise CIDR/VLSM allocator paired with an AI explanation layer (never AI arithmetic).",
      takeaway: "Contrasted a multimodal timeline briefing prototype (ChronoStream) with VLSM Master, which sorted host demands descending using strict bitwise math in ipUtils.ts while delegating only natural-language tutoring to the model. Separating deterministic calculation from LLM explanation solved the reliability trap hit by earlier calculators.",
      snippet: "// VLSM Master (2025-11-25): deterministic bitwise CIDR sizing\nexport const getCidrFromHosts = (hosts: number): number => {\n  let bitsNeeded = 0;\n  while ((1 << bitsNeeded) < (hosts + 2)) bitsNeeded++;\n  return 32 - bitsNeeded;\n};",
      links: [
        { label: "GitHub: LenniesAmazingCIDRConverter", url: "https://github.com/lennertvhoy/LenniesAmazingCIDRConverter" },
        { label: "Prompts: Agent Failure Modes", doc: "prompts/agent-failure-modes.md" }
      ]
    },
    {
      id: "2025-11-negative-work",
      yearGroup: "2025",
      date: "Late 2025",
      title: "Custom Design Systems & \"Negative Work is Positive\"",
      track: "AI & Agents",
      status: "Evolved",
      summary: "Retiring bespoke web styling while formalizing Fork-in-the-Road A/B/C logs and anti-feature lists.",
      takeaway: "Experimented with dense technical interfaces (slow-trace \"Circuit Lines\" loaders and collapsible benchmark tables) before retiring bespoke frontend sites when CSS maintenance outpaced writing. Simultaneously formalized Fork-in-the-Road A/B/C decision logs and \"Negative Work is Positive\"—explicitly writing down non-goals in v1.",
      links: [
        { label: "Playbook: ProjectState", doc: "workflows/projectstate.md" },
        { label: "Almanac: Project Graveyard", doc: "ideas/project-graveyard.md" }
      ]
    },
    {
      id: "2025-12-game-center",
      yearGroup: "2025",
      date: "Dec 15, 2025",
      title: "Segmented Enterprise Topology in Cisco Packet Tracer (Game_Center)",
      track: "Linux & Hardware",
      status: "Archived",
      summary: "Dual-/24 RFC 1918 Cisco topology behind GC-Router with 7 plain-text IOS configs and Mermaid diagrams.",
      takeaway: "Separated staff/POS/server switches from customer arcade switches across two isolated /24 subnets behind GC-Router, committing 7 plain-text Cisco IOS CLI configs, patching tables, and a Mermaid diagram alongside the .pkt binary so every routing decision stayed auditable via git diff.",
      links: [
        { label: "GitHub: Game_Center (Archived)", url: "https://github.com/lennertvhoy/Game_Center" },
        { label: "Teaching: Hands-On Labs", doc: "teaching/hands-on-labs-and-checklists.md" }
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
        { label: "Playbook: ProjectState", doc: "workflows/projectstate.md" },
        { label: "Playbook: StudyState", doc: "workflows/studystate.md" },
        { label: "Playbook: CognitionState", doc: "workflows/cognitionstate.md" },
        { label: "Lab: FSRS-5 Visualizer", doc: "interactive/fsrs-readiness-visualizer.md" },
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
        { label: "Postmortems: Agent Failure Modes", doc: "prompts/agent-failure-modes.md" },
        { label: "Lab: Context-Burn Simulator", doc: "interactive/context-burn-simulator.md" },
        { label: "Essay: Conscious Delegation", doc: "essays/conscious-delegation.md" }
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
        { label: "Linux: Wayland Raw Accel", doc: "linux/wayland-raw-accel-and-input.md" },
        { label: "Local AI: Zero-Dep MCP Servers", doc: "local-ai/building-zero-dep-mcp-servers.md" },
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
        { label: "Local AI: Benchmarks & Experiments", doc: "local-ai/benchmarks-and-experiments.md" },
        { label: "GitHub: boundary-chess-engine", url: "https://github.com/lennertvhoy/boundary-chess-engine" },
        { label: "GitHub: sumi-cosmos", url: "https://github.com/lennertvhoy/sumi-cosmos" }
      ]
    },
    {
      id: "2026-12-almanac",
      yearGroup: "2026",
      date: "Dec 2026",
      title: "Consolidating 4 Years: Lenny Guides — Field Manual & Workshop Hub",
      track: "Writing & Philosophy",
      status: "Active",
      summary: "Merging four years of field notes, playbooks, 4 interactive labs, and The Last Light.",
      takeaway: "Audited every public repository, privatized raw slide dumps and redundant snapshots, and merged four years of AI orchestration playbooks, Linux/Wayland systems notes, classroom checklists, 4 interactive browser labs, and The Last Light into Lenny Guides — Field Manual alongside the open Workshop Hub at lennertvhoy.github.io.",
      links: [
        { label: "Home: Field Manual", doc: "index.md" },
        { label: "Lab: Context-Burn Simulator", doc: "interactive/context-burn-simulator.md" },
        { label: "Lab: FSRS-5 Visualizer", doc: "interactive/fsrs-readiness-visualizer.md" },
        { label: "Workshop Hub", url: "https://lennertvhoy.github.io/" }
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
    if (!root || root.dataset.bound === "1") {
      return;
    }
    root.dataset.bound = "1";
    var rail = document.getElementById("tl-rail");
    var countEl = document.getElementById("tl-count");
    var emptyEl = document.getElementById("tl-empty");
    var searchInput = document.getElementById("tl-search");
    var orderBtn = document.getElementById("tl-order-btn");
    var expandBtn = document.getElementById("tl-expand-btn");
    var resetBtn = document.getElementById("tl-reset-btn");
    var emptyResetBtn = document.getElementById("tl-empty-reset");
    var traceStrip = document.getElementById("tl-trace-strip");
    var traceText = document.getElementById("tl-trace-text");
    var traceClearBtn = document.getElementById("tl-trace-clear");
    var traceShowAllBtn = document.getElementById("tl-trace-showall");
    var shareBtn = document.getElementById("tl-share-btn");
    var clearTraceTopBtn = document.getElementById("tl-clear-trace-top");
    var toolbarStatus = document.getElementById("tl-toolbar-status");
    var state = {
      year: "All",
      track: "All",
      query: "",
      newestFirst: false,
      traceId: null,
      expanded: { "2026-12-almanac": true }
    };
    function hydrateFromHash() {
      var li = window.LabInstrument;
      if (!li || typeof li.loadHash !== "function") return;
      var restored = li.loadHash("timeline");
      if (!restored) return;
      if (typeof restored.year === "string") state.year = restored.year;
      if (typeof restored.track === "string") state.track = restored.track;
      if (typeof restored.query === "string") {
        state.query = restored.query;
        searchInput.value = restored.query;
      }
      if (typeof restored.newestFirst === "boolean") state.newestFirst = restored.newestFirst;
      if (typeof restored.traceId === "string" && DEPS[restored.traceId]) {
        state.traceId = restored.traceId;
        state.expanded[restored.traceId] = true;
      }
    }
    hydrateFromHash();
    function matchesFilters(item) {
      if (state.year !== "All" && item.yearGroup !== state.year) {
        return false;
      }
      if (state.track !== "All" && item.track !== state.track) {
        return false;
      }
      if (state.query) {
        var haystack = [item.date, item.title, item.track, item.status, item.summary, item.takeaway, item.snippet || ""].join(" ").toLowerCase();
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

      var chain = computeDependencyChain(state.traceId);
      var prereqCount = Object.keys(chain.prereqs).length;
      var downCount = Object.keys(chain.downstream).length;
      if (state.traceId && traceStrip && traceText) {
        var selItem = MILESTONES.find(function (m) { return m.id === state.traceId; });
        var visibleIds = {};
        for (var vi = 0; vi < list.length; vi++) visibleIds[list[vi].id] = true;
        var hiddenInChain = 0;
        Object.keys(chain.prereqs).concat(Object.keys(chain.downstream)).forEach(function (cid) {
          if (!visibleIds[cid]) hiddenInChain += 1;
        });
        traceStrip.hidden = false;
        traceText.textContent =
          "Showing dependency chain: " + (selItem ? selItem.title : state.traceId) +
          " (" + prereqCount + " prerequisite" + (prereqCount === 1 ? "" : "s") +
          " · " + downCount + " downstream" +
          (hiddenInChain > 0 ? " · " + hiddenInChain + " hidden by filters" : "") + ")";
        if (traceShowAllBtn) traceShowAllBtn.hidden = hiddenInChain === 0;
      } else if (traceStrip) {
        traceStrip.hidden = true;
      }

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
        var traceRole = "";
        if (state.traceId) {
          if (item.id === state.traceId) traceRole = "selected";
          else if (chain.prereqs[item.id]) traceRole = "prereq";
          else if (chain.downstream[item.id]) traceRole = "downstream";
          else traceRole = "dim";
          li.setAttribute("data-trace", traceRole);
        }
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
        if (traceRole === "selected" || traceRole === "prereq" || traceRole === "downstream") {
          var tb = document.createElement("span");
          tb.className = "tl-trace-badge tl-trace-badge--" + traceRole;
          tb.textContent = traceRole === "selected" ? "Selected" : (traceRole === "prereq" ? "Prerequisite" : "Downstream");
          meta.appendChild(tb);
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
        if (item.snippet) {
          var pre = document.createElement("pre");
          pre.className = "tl-code";
          var code = document.createElement("code");
          code.textContent = item.snippet;
          pre.appendChild(code);
          body.appendChild(pre);
        }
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
      state.traceId = null;
      searchInput.value = "";
      if (window.LabInstrument) window.LabInstrument.clearStateHash();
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
        state.traceId = state.traceId === id && !state.expanded[id] ? null : id;
        render();
      }
    });
    if (traceClearBtn) {
      traceClearBtn.addEventListener("click", function () {
        state.traceId = null;
        render();
      });
    }
    if (clearTraceTopBtn) {
      clearTraceTopBtn.addEventListener("click", function () {
        state.traceId = null;
        render();
      });
    }
    if (traceShowAllBtn) {
      traceShowAllBtn.addEventListener("click", function () {
        state.year = "All";
        state.track = "All";
        state.query = "";
        searchInput.value = "";
        render();
      });
    }
    if (shareBtn) {
      shareBtn.addEventListener("click", function () {
        if (window.LabInstrument) {
          window.LabInstrument.copyShareLink("timeline", {
            year: state.year,
            track: state.track,
            query: state.query,
            newestFirst: state.newestFirst,
            traceId: state.traceId || undefined
          }, shareBtn, toolbarStatus);
        }
      });
    }
    window.addEventListener("lab-instrument:ready", function () {
      hydrateFromHash();
      render();
    }, { once: true });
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
  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(initTimeline);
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
| **Oct 17, 2023** | PGP-Verified Integrity Discipline (`integrity_verification`) | Linux & Hardware | Active | Detached GPG signatures (`.asc`/`.sig`) + `246 KB` SHA manifests established the reflex to trust cryptographic hashes; see [Secret Hygiene & Exports](../safety/secret-hygiene-and-exports.md). |
| **Dec 15–16, 2023** | First Binary & IPv4 Math Scripts (`LACCV2.ps1` → `LenniesAmazingCIDRConverter`) | Tools & Experiments | Evolved | Divide-by-2 binary math, PowerShell OOP classes, and Jan 2024 `[int]::TryParse` octet guards; see [`LenniesAmazingCIDRConverter`](https://github.com/lennertvhoy/LenniesAmazingCIDRConverter). |
| **Dec 17–18, 2023** | First Cisco Packet Tracer Labs (`Cases.pkt`, `Cisco_IOS.pkt`, `ARP.pkt`) | Linux & Hardware | Evolved | Connected hand-written binary subnetting directly to L2/L3 ARP and IOS switching walks; see [Hands-On Labs](../teaching/hands-on-labs-and-checklists.md). |
| **Dec 22, 2023** | Tie-Breaking Bioinformatics in PowerShell (`DNA_Allignement.ps1`) | Tools & Experiments | Archived | Explicitly emitted `-A/T` consensus ties on equal column counts instead of silently picking an arbitrary base. |
| **Late 2023** | Unpacking `MemGPT` & Stateless LLM Continuity | AI & Agents | Archived | Working-vs-archival memory loops proved LLMs have no memory—only external state. Led to [Why Plain Files Win](../essays/why-plain-files-win.md). |
| **Jan 26–29, 2024** | The 4-Day Multi-Agent Framework Bake-Off (`ai_coding_team`) | AI & Agents | Retired | Wired `MemGPT`, `AutoGen`, `LangChain`, `agency-swarm`, `gpt-engineer`, and `openai-assistant-swarm` side by side; dependency churn drove the pivot to minimal `stdio` tools. |
| **Feb 12–16, 2024** | First Knowledge Vaults, Shell Profiles & Kali VM Labs | Linux & Hardware | Evolved | Structured Markdown vaults paired with custom PowerShell profiles and isolated VMware Kali security labs. |
| **Mar–May 2024** | *"Zero to Linux RICING Gigachad"* — Bluefin, Bazzite & NixOS | Linux & Hardware | Archived | Pragmatic tour through immutable Fedora (`rpm-ostree`, `distrobox`) and [`nixos-homelab`](https://github.com/lennertvhoy/nixos-homelab) before moving bare-metal; see [Project Graveyard](../ideas/project-graveyard.md). |
| **May 2024** | *"WhAI, What, Where?"* (*Turtles All the Way Down*) | Writing & Philosophy | Evolved | Traced a chat prompt down through tokens, embedding vectors, and logic gates on silicon; see [Turtles All the Way Down](../ideas/turtles-to-silicon.md). |
| **May 13–18, 2025** | Bazzite Podman Stack (`lemma.sh`), `tool-server.py`, Wake Proxy (`:7890`) & `openrgb-udev-install.sh` | Linux & Hardware | Retired | Podman AI containers, 590-LOC Flask fleet panel, Tailscale Wake-on-LAN proxy, `rtcwake` fallback, and `steamos-readonly` udev friction; see [Project Graveyard](../ideas/project-graveyard.md). |
| **May 8 – Jun 11, 2025** | Full-Stack `NetworkConversionTrainer-1` & Bash-to-Bicep Azure Scripts | Tools & Experiments | Archived | Bilingual React/TypeScript/Drizzle subnetting trainer deployed via generated Azure Bicep (`acr.bicep`, `appservice.bicep`); exposed why core math must never be AI-patched. |
| **Jun 11, 2025** | Programmatic Open edX / Tutor OLX Compiler (`edly_tutor`) | Tools & Experiments | Retired | Python Markdown-to-OLX `.tar.gz` compiler (`generate_olx_course.py`) and WSL2 Tutor trial; rigid `local.openedx.io` routing pushed docs toward static MkDocs. |
| **Jun 28 – Jul 1, 2025** | `AI_Support_Agent` (`asa`) 95%-Score Optimization Audit & Local Recall Notes | AI & Agents | Retired | Bounded 5-min SHA-256 `responseCache`, >15% pixel-change gate, 10s throttle, and `dataset.listenerAdded` dedup (21/22 audit checks); shaped [Headless Agent Desktop](../safety/headless-agent-desktop.md). |
| **Jul 29, 2025** | RX 7800 XT Role-Pinned Local Model Matrix (`pull_models.sh`) | AI & Agents | Evolved | Four dedicated local Ollama lanes (`mixtral`, `codellama:34b`, `llava:13b`, `phi3`) on 16 GB AMD VRAM—blueprint for [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md). |
| **Jul–Aug 2025** | *The Last Light* & the Dr. Peter Watts Interview | Writing & Philosophy | Active | 22-chapter open book (~134.6k words) + Dr. Peter Watts interview framing *Second-Order Babbling* and *Soft Bicameralism*; read [The Last Light](../book/index.md). |
| **Oct 4–6, 2025** | Single-Cell RNA-Seq Bioinformatics Pipeline (`vib_single_cell_project`) | Tools & Experiments | Archived | Reproducible 23-cell Scanpy pipeline (QC → PCA → UMAP → Leiden) on public GEO dataset `GSE161529`; see [`vib_single_cell_project`](https://github.com/lennertvhoy/vib_single_cell_project). |
| **Oct 27, 2025** | Dutch Interactive Coding Tutor (`Dodona Oefeningen`) | Tools & Experiments | Archived | Zero-backend React + TypeScript Dutch programming drill browser inspired by Ghent University's Dodona platform. |
| **Nov 18–25, 2025** | Rapid Interactive Sprint: `ChronoStream` & `VLSM Master` | Tools & Experiments | Evolved | Kept CIDR/VLSM allocation strictly deterministic in bitwise TypeScript (`getCidrFromHosts`) while delegating only explanation to the LLM. |
| **Late 2025** | Custom Design Systems & *"Negative Work is Positive"* | AI & Agents | Evolved | Retired bespoke site styling ("Circuit Lines") while keeping Fork-in-the-Road decision logs and deferred-scope anti-feature lists; see [ProjectState](../workflows/projectstate.md). |
| **Dec 15, 2025** | Segmented Enterprise Topology in Cisco Packet Tracer (`Game_Center`) | Linux & Hardware | Archived | Dual `/24` RFC 1918 topology behind `GC-Router` with 7 plain-text IOS configs and Mermaid diagram; see [`Game_Center`](https://github.com/lennertvhoy/Game_Center). |
| **Feb 2026** | The Sentinel Protocol (*Lobotomy + Prosthesis + OPA*) | AI & Agents | Active | Stripped native shell/file tools from the reasoner and routed actions through a small Go `stdio` MCP broker + OPA/Rego policy; see [Boundaries](../safety/boundaries.md) and [Zero-Dep MCP Servers](../local-ai/building-zero-dep-mcp-servers.md). |
| **Feb 2026** | *"Wasstraat"*, *Bionic Tables* & Volatility-Aware Freshness | AI & Agents | Active | Cleaned HTML for RAG while keeping complex `rowspan`/`colspan` data as raw HTML `<table>` and tagging facts by decay window (`730d` / `30d` / `7d` / `1d`); see [StudyState](../workflows/studystate.md). |
| **Mid 2026** | Moving Daily Driver to Arch + Omarchy + Hyprland | Linux & Hardware | Active | Lua-native Hyprland config, [`omarchy-warm-catppuccin-theme`](https://github.com/lennertvhoy/omarchy-warm-catppuccin-theme), and fixing the 3-actor monitor hotplug race; see [Arch & Omarchy](../linux/arch-omarchy-daily-driver.md). |
| **2026** | X3D Gaming Coexistence, `game-yield` & Mullvad + Tailscale | Linux & Hardware | Active | V-Cache CCD pinning, `game.slice` OOM isolation, removing `io.max` stalls, and priority-100 table 52 routing; see [Gaming & X3D](../linux/gaming-coexistence-and-x3d.md) and [Mullvad & Tailscale](../systems/mullvad-and-tailscale.md). |
| **Jul–Nov 2026** | Repo-Native State Templates & Open-Core Tools | AI & Agents | Active | [ProjectState](../workflows/projectstate.md) v6, [StudyState](../workflows/studystate.md) (FSRS-5), [CognitionState](../workflows/cognitionstate.md), [`StatePort-Source`](https://github.com/lennertvhoy/StatePort-Source), and [`SupportPlane`](https://github.com/lennertvhoy/SupportPlane). |
| **Nov 2026** | *"I Do Not Trust My AI Agents"* — Blind Verifiers & Postmortems | AI & Agents | Active | Blind verifiers caught the `01:51:57` VM lie across 142 claims; postmortems fixed the 153.1M-token context burn, 11-fork spike, and 92% queue freeze; see [Agent Failure Modes](../prompts/agent-failure-modes.md) and [Context-Burn Simulator](context-burn-simulator.md). |
| **Nov 2026** | Hardware Forensics (`pc-tuneup`), Wine Traps & Encrypted Backups | Linux & Hardware | Active | Fixed a 38 °C GPU hotspot delta, disabled DDR5 EXPO, `PROTON_NO_NTSYNC=1` Inno hangs, and `gitleaks`-gated `rclone cryptcheck` backups; see [Wine & Proton Traps](../linux/wine-and-proton-traps.md). |
| **2026** | Local-First Tooling Wave (`wayland-raw-accel`, `krita-mcp`, `rocm-gpu-tts`) | Tools & Experiments | Active | Lean single-purpose tools: [Wayland Raw Accel](../linux/wayland-raw-accel-and-input.md), [Zero-Dep MCP Servers](../local-ai/building-zero-dep-mcp-servers.md), and [ROCm Local TTS](../local-ai/rocm-local-tts-and-vram.md). |
| **2026** | Systems Research & Generative Art (`boundary-chess-engine`, `sumi-cosmos`) | Tools & Experiments | Active | [`boundary-chess-engine`](https://github.com/lennertvhoy/boundary-chess-engine) (Rust Infinite Chess containment certificates) and [`sumi-cosmos`](https://github.com/lennertvhoy/sumi-cosmos) (Blender relief passes to sumi-e ink renders). |
| **Dec 2026** | Consolidating 4 Years: *Lenny Guides — Field Manual* & Workshop Hub | Writing & Philosophy | Active | Unified four years of notes, playbooks, 4 interactive labs, and *The Last Light* into [Field Manual](../index.md) and [`lennertvhoy.github.io`](https://lennertvhoy.github.io/). |

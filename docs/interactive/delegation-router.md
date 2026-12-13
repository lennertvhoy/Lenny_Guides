---
description: Interactive Conscious Delegation and compute-lane router. Toggle stakes, reversibility, privacy, repetitiveness, and your verification Map to get an instant lane verdict and copyable narrow brief.
---

# Interactive Tool: Conscious Delegation & Compute Router

Use this decision router before starting a task with AI. Toggle stakes, reversibility, privacy sensitivity, repetitiveness, and your ability to verify the result to get a **Conscious Delegation** verdict, an **optimal compute lane**, and a copyable narrow-brief prompt template—updating live alongside the controls.

For the underlying framework, read [Appendix A: Conscious Delegation Decision Tree](../book/appendix-a-decision-tree.md) and [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md).

<style>
.dr-wrap {
  background: var(--editorial-surface, #1b1e23);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 4px;
  padding: 1.15rem;
  margin: 1.2rem 0;
  color: var(--md-default-fg-color, #e6e8ec);
}
.dr-presets {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.45rem 0.65rem;
  align-items: start;
  margin-bottom: 0.9rem;
  padding-bottom: 0.85rem;
  border-bottom: 1px solid var(--editorial-rule, #252930);
}
.dr-presets-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--md-default-fg-color--lighter, #939ba8);
  padding-top: 0.32rem;
}
.dr-presets-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.42rem;
}
.dr-preset-btn {
  background: var(--md-default-bg-color, #141619);
  color: var(--md-default-fg-color--light, #b6bcc6);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 3px;
  padding: 0.28rem 0.6rem;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: border-color 120ms ease, color 120ms ease, background-color 120ms ease;
}
.dr-preset-btn:hover,
.dr-preset-btn[aria-pressed="true"] {
  border-color: var(--md-accent-fg-color, #d9a441);
  color: var(--md-accent-fg-color, #d9a441);
  background: var(--md-accent-fg-color--transparent, rgba(217, 164, 65, 0.14));
}
.dr-mobile-bar {
  display: none;
  margin-bottom: 0.85rem;
  padding: 0.55rem 0.75rem;
  background: var(--md-default-bg-color, #141619);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-left: 3px solid var(--md-accent-fg-color, #d9a441);
  border-radius: 4px;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  flex-wrap: wrap;
}
.dr-mobile-meta {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
}
.dr-mobile-k {
  font-size: 0.64rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--md-default-fg-color--lighter, #939ba8);
}
.dr-mobile-v {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--md-accent-fg-color, #d9a441);
  line-height: 1.3;
}
.dr-mobile-lane {
  font-size: 0.71rem;
  color: var(--md-default-fg-color--light, #b6bcc6);
}
.dr-jump-link {
  font-size: 0.71rem;
  font-weight: 600;
  color: var(--md-accent-fg-color, #d9a441) !important;
  text-decoration: none !important;
  border: 1px solid var(--md-accent-fg-color, #d9a441);
  border-radius: 3px;
  padding: 0.22rem 0.55rem;
  white-space: nowrap;
}
.dr-split {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(300px, 0.95fr);
  gap: 1rem;
  align-items: start;
}
.dr-left {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.dr-right {
  position: sticky;
  top: 4.5rem;
}
.dr-task-label {
  display: block;
  font-size: 0.74rem;
  font-weight: 600;
  margin-bottom: 0.32rem;
  color: var(--md-default-fg-color--light, #b6bcc6);
}
.dr-task-input {
  width: 100%;
  box-sizing: border-box;
  background: var(--md-default-bg-color, #141619);
  color: var(--md-default-fg-color, #e6e8ec);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 3px;
  padding: 0.48rem 0.65rem;
  font-size: 0.78rem;
  font-family: inherit;
}
.dr-task-input:focus {
  outline: none;
  border-color: var(--md-accent-fg-color, #d9a441);
}
.dr-grid {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}
.dr-group {
  background: var(--md-default-bg-color, #141619);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 4px;
  padding: 0.68rem 0.75rem;
}
.dr-group-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 0.45rem;
}
.dr-group-title {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--md-default-fg-color, #e6e8ec);
}
.dr-group-sub {
  font-size: 0.68rem;
  color: var(--md-default-fg-color--lighter, #939ba8);
}
.dr-opts {
  display: flex;
  flex-direction: column;
  gap: 0.28rem;
}
.dr-opt-btn {
  text-align: left;
  background: var(--editorial-surface, #1b1e23);
  color: var(--md-default-fg-color--light, #b6bcc6);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 3px;
  padding: 0.34rem 0.52rem;
  font-size: 0.73rem;
  cursor: pointer;
  font-family: inherit;
  transition: border-color 120ms ease, background-color 120ms ease;
}
.dr-opt-btn:hover {
  border-color: var(--md-accent-fg-color, #d9a441);
}
.dr-opt-btn[aria-pressed="true"] {
  background: var(--md-accent-fg-color--transparent, rgba(217, 164, 65, 0.14));
  border-color: var(--md-accent-fg-color, #d9a441);
  color: var(--md-default-fg-color, #e6e8ec);
  font-weight: 600;
}
.dr-result {
  background: var(--md-default-bg-color, #141619);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-left: 3px solid var(--md-accent-fg-color, #d9a441);
  border-radius: 4px;
  padding: 0.9rem 0.95rem;
  scroll-margin-top: 5rem;
}
.dr-badges {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  margin-bottom: 0.72rem;
}
.dr-badge {
  border: 1px solid var(--editorial-border, #2a2e35);
  background: var(--editorial-surface, #1b1e23);
  border-radius: 3px;
  padding: 0.42rem 0.65rem;
}
.dr-badge-k {
  display: block;
  font-size: 0.64rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--md-default-fg-color--lighter, #939ba8);
}
.dr-badge-v {
  display: block;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--md-accent-fg-color, #d9a441);
  line-height: 1.3;
  margin-top: 0.1rem;
}
.dr-reasons {
  margin: 0.45rem 0 0.85rem 1.15rem;
  padding: 0;
  font-size: 0.75rem;
  color: var(--md-default-fg-color--light, #b6bcc6);
}
.dr-reasons li {
  margin-bottom: 0.25rem;
}
.dr-brief-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.4rem;
}
.dr-brief-title {
  font-size: 0.73rem;
  font-weight: 700;
  color: var(--md-default-fg-color, #e6e8ec);
}
.dr-copy-btn {
  background: transparent;
  color: var(--md-accent-fg-color, #d9a441);
  border: 1px solid var(--md-accent-fg-color, #d9a441);
  border-radius: 3px;
  padding: 0.24rem 0.65rem;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: background-color 120ms ease, color 120ms ease;
}
.dr-copy-btn:hover {
  background: var(--md-accent-fg-color, #d9a441);
  color: #101215;
}
[data-md-color-scheme="default"] .dr-copy-btn:hover {
  color: #ffffff;
}
.dr-brief-box {
  width: 100%;
  box-sizing: border-box;
  min-height: 185px;
  background: var(--md-code-bg-color, #1b1e23);
  color: var(--md-code-fg-color, #e6e8ec);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 3px;
  padding: 0.65rem;
  font-family: "Roboto Mono", monospace;
  font-size: 0.71rem;
  line-height: 1.5;
  resize: vertical;
}
.dr-noscript {
  margin-top: 0.75rem;
  padding: 0.65rem 0.8rem;
  border: 1px dashed var(--editorial-border, #2a2e35);
  border-radius: 3px;
  font-size: 0.75rem;
  color: var(--md-default-fg-color--light, #b6bcc6);
}
.dr-diag {
  margin: 0.7rem 0 0.85rem;
  padding: 0.65rem 0.72rem;
  background: var(--editorial-surface, #1b1e23);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  font-size: 0.72rem;
}
.dr-diag-title {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--md-accent-fg-color, #d9a441);
}
.dr-diag-row {
  color: var(--md-default-fg-color--light, #b6bcc6);
  line-height: 1.45;
}
.dr-diag-row strong {
  color: var(--md-default-fg-color, #e6e8ec);
}
.dr-flips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.2rem;
}
.dr-flip-btn {
  background: var(--md-default-bg-color, #141619);
  color: var(--md-default-fg-color--light, #b6bcc6);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 3px;
  padding: 0.22rem 0.5rem;
  font-size: 0.68rem;
  font-family: inherit;
  cursor: pointer;
  text-align: left;
  transition: border-color 120ms ease, color 120ms ease;
}
.dr-flip-btn:hover {
  border-color: var(--md-accent-fg-color, #d9a441);
  color: var(--md-accent-fg-color, #d9a441);
}
.dr-brief-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
@media (max-width: 960px) {
  .dr-split {
    grid-template-columns: 1fr;
  }
  .dr-right {
    position: static;
  }
  .dr-mobile-bar {
    display: flex;
  }
}
@media (max-width: 600px) {
  .dr-wrap {
    padding: 0.85rem;
  }
  .dr-presets {
    grid-template-columns: 1fr;
  }
  .dr-presets-label {
    padding-top: 0;
  }
}
</style>

<div class="dr-wrap" id="dr-app">
  <div class="li-toolbar" role="toolbar" aria-label="Router sharing and reset">
    <div class="li-toolbar-group">
      <span class="li-toolbar-label">Lab Instrument</span>
      <button type="button" class="li-btn li-btn--primary" id="dr-share-btn">Copy Shareable Link</button>
      <button type="button" class="li-btn" id="dr-reset-btn">Reset Defaults</button>
    </div>
    <div class="li-toolbar-group">
      <button type="button" class="li-btn" id="dr-copy-md">Copy Delegation Brief (Markdown)</button>
      <span class="li-status" id="dr-toolbar-status" aria-live="polite"></span>
    </div>
  </div>
  <div class="dr-presets">
    <span class="dr-presets-label">Examples</span>
    <div class="dr-presets-list" role="group" aria-label="Task presets">
      <button type="button" class="dr-preset-btn" data-preset="rename" aria-pressed="false">Rename 300 logs</button>
      <button type="button" class="dr-preset-btn" data-preset="tests" aria-pressed="false">Draft unit tests</button>
      <button type="button" class="dr-preset-btn" data-preset="kernel" aria-pressed="false">Debug routing drop</button>
      <button type="button" class="dr-preset-btn" data-preset="secrets" aria-pressed="false">Audit .env / PII</button>
      <button type="button" class="dr-preset-btn" data-preset="outbound" aria-pressed="false">Send external reply</button>
    </div>
  </div>

  <div class="dr-mobile-bar" aria-live="polite">
    <div class="dr-mobile-meta">
      <span class="dr-mobile-k">Live Verdict</span>
      <span class="dr-mobile-v" id="dr-mobile-verdict">—</span>
      <span class="dr-mobile-lane" id="dr-mobile-lane">—</span>
    </div>
    <a class="dr-jump-link" href="#dr-result-card">Brief ↓</a>
  </div>

  <div class="dr-split">
    <div class="dr-left">
      <div class="dr-task-row">
        <label class="dr-task-label" for="dr-task-text">Task summary (inserted into the brief template)</label>
        <input class="dr-task-input" id="dr-task-text" type="text" value="Refactor the log parser in scripts/parse_logs.py and add unit tests" />
      </div>
      <div class="dr-grid">
        <div class="dr-group" data-dim="stakes">
          <div class="dr-group-head">
            <span class="dr-group-title">1. Task Stakes</span>
            <span class="dr-group-sub">Blast radius if subtly wrong</span>
          </div>
          <div class="dr-opts">
            <button type="button" class="dr-opt-btn" data-val="low" aria-pressed="false">Low — local draft, formatting, non-critical</button>
            <button type="button" class="dr-opt-btn" data-val="medium" aria-pressed="true">Medium — real codebase, config, or study asset</button>
            <button type="button" class="dr-opt-btn" data-val="high" aria-pressed="false">High — production, security, money, safety, grading</button>
          </div>
        </div>
        <div class="dr-group" data-dim="reversibility">
          <div class="dr-group-head">
            <span class="dr-group-title">2. Reversibility</span>
            <span class="dr-group-sub">Cost of rolling back a mistake</span>
          </div>
          <div class="dr-opts">
            <button type="button" class="dr-opt-btn" data-val="reversible" aria-pressed="true">Easy undo — git branch, VM snapshot, local files</button>
            <button type="button" class="dr-opt-btn" data-val="costly" aria-pressed="false">Costly undo — schema migration, long rebuild</button>
            <button type="button" class="dr-opt-btn" data-val="irreversible" aria-pressed="false">Irreversible — outbound send, publish, pay, wipe</button>
          </div>
        </div>
        <div class="dr-group" data-dim="privacy">
          <div class="dr-group-head">
            <span class="dr-group-title">3. Privacy Sensitivity</span>
            <span class="dr-group-sub">What data the task touches</span>
          </div>
          <div class="dr-opts">
            <button type="button" class="dr-opt-btn" data-val="public" aria-pressed="false">Public / synthetic — safe to share anywhere</button>
            <button type="button" class="dr-opt-btn" data-val="internal" aria-pressed="true">Internal code/docs — no secrets or PII</button>
            <button type="button" class="dr-opt-btn" data-val="restricted" aria-pressed="false">Restricted — secrets, tokens, PII, regulated data</button>
          </div>
        </div>
        <div class="dr-group" data-dim="repetitiveness">
          <div class="dr-group-head">
            <span class="dr-group-title">4. Repetitiveness &amp; Shape</span>
            <span class="dr-group-sub">Rules vs. judgment</span>
          </div>
          <div class="dr-opts">
            <button type="button" class="dr-opt-btn" data-val="deterministic" aria-pressed="false">Deterministic — exact rules, counts, renames</button>
            <button type="button" class="dr-opt-btn" data-val="repeatable" aria-pressed="true">Repeatable — structured boilerplate or checks</button>
            <button type="button" class="dr-opt-btn" data-val="novel" aria-pressed="false">Novel / diagnostic — causal root-cause, design</button>
          </div>
        </div>
        <div class="dr-group" data-dim="map">
          <div class="dr-group-head">
            <span class="dr-group-title">5. Your Map (Verification)</span>
            <span class="dr-group-sub">Can you catch errors manually?</span>
          </div>
          <div class="dr-opts">
            <button type="button" class="dr-opt-btn" data-val="fast" aria-pressed="true">Yes — can verify faster than doing it manually</button>
            <button type="button" class="dr-opt-btn" data-val="slow" aria-pressed="false">Partial — verifying takes as long as doing it</button>
            <button type="button" class="dr-opt-btn" data-val="none" aria-pressed="false">No Map — learning from scratch / cannot verify</button>
          </div>
        </div>
      </div>
    </div>

    <div class="dr-right">
      <div class="dr-result" id="dr-result-card" aria-live="polite">
        <div class="dr-badges">
          <div class="dr-badge">
            <span class="dr-badge-k">Conscious Delegation Verdict</span>
            <span class="dr-badge-v" id="dr-verdict">—</span>
          </div>
          <div class="dr-badge">
            <span class="dr-badge-k">Optimal Compute Lane</span>
            <span class="dr-badge-v" id="dr-lane">—</span>
          </div>
        </div>
        <ul class="dr-reasons" id="dr-reasons"></ul>
        <div class="dr-diag" id="dr-diag">
          <span class="dr-diag-title">Why This Lane &amp; What Would Flip It</span>
          <div class="dr-diag-row"><strong>Decisive answers:</strong> <span id="dr-diag-decisive">—</span></div>
          <div class="dr-diag-row"><strong>Rejected lanes:</strong> <span id="dr-diag-rejected">—</span></div>
          <div class="dr-diag-row"><strong>Human boundary:</strong> <span id="dr-diag-boundary">—</span></div>
          <div class="dr-diag-row">
            <strong>Smallest flip (1 change → different lane):</strong>
            <div class="dr-flips" id="dr-diag-flips"></div>
          </div>
        </div>
        <div class="dr-brief-head">
          <span class="dr-brief-title">Copyable Narrow-Brief Prompt / Action Template</span>
          <div class="dr-brief-actions">
            <button type="button" class="dr-copy-btn" id="dr-copy">Copy brief</button>
          </div>
        </div>
        <textarea class="dr-brief-box" id="dr-brief" readonly></textarea>
      </div>
    </div>
  </div>

  <noscript>
    <div class="dr-noscript">JavaScript is disabled. Use the static routing rules and lookup table directly below.</div>
  </noscript>
</div>

<script>
(function () {
  "use strict";
  function initRouter() {
    var root = document.getElementById("dr-app");
    if (!root || root.dataset.bound === "1") return;
    root.dataset.bound = "1";
    var DEFAULT_TASK = "Refactor the log parser in scripts/parse_logs.py and add unit tests";
    var state = {
      stakes: "medium",
      reversibility: "reversible",
      privacy: "internal",
      repetitiveness: "repeatable",
      map: "fast",
      activePreset: ""
    };
    var DIMS = {
      stakes: { label: "Stakes", values: ["low", "medium", "high"] },
      reversibility: { label: "Reversibility", values: ["reversible", "costly", "irreversible"] },
      privacy: { label: "Privacy", values: ["public", "internal", "restricted"] },
      repetitiveness: { label: "Shape", values: ["deterministic", "repeatable", "novel"] },
      map: { label: "Your Map", values: ["fast", "slow", "none"] }
    };
    var presets = {
      rename: {
        task: "Normalize filenames and update markdown frontmatter dates across 300 notes",
        stakes: "low", reversibility: "reversible", privacy: "internal", repetitiveness: "deterministic", map: "fast"
      },
      tests: {
        task: "Draft pytest edge-case tests for scripts/parse_logs.py against existing fixtures",
        stakes: "medium", reversibility: "reversible", privacy: "internal", repetitiveness: "repeatable", map: "fast"
      },
      kernel: {
        task: "Diagnose why inbound tailnet replies drop when VPN lockdown mode is active",
        stakes: "high", reversibility: "costly", privacy: "internal", repetitiveness: "novel", map: "slow"
      },
      secrets: {
        task: "Inspect .env secrets and customer PII export before backup",
        stakes: "high", reversibility: "reversible", privacy: "restricted", repetitiveness: "repeatable", map: "fast"
      },
      outbound: {
        task: "Send final approval email, publish release, or delete remote production data",
        stakes: "high", reversibility: "irreversible", privacy: "restricted", repetitiveness: "novel", map: "fast"
      }
    };
    var taskInput = document.getElementById("dr-task-text");
    var verdictEl = document.getElementById("dr-verdict");
    var laneEl = document.getElementById("dr-lane");
    var mobileVerdictEl = document.getElementById("dr-mobile-verdict");
    var mobileLaneEl = document.getElementById("dr-mobile-lane");
    var reasonsEl = document.getElementById("dr-reasons");
    var briefEl = document.getElementById("dr-brief");
    var copyBtn = document.getElementById("dr-copy");
    var diagDecisiveEl = document.getElementById("dr-diag-decisive");
    var diagRejectedEl = document.getElementById("dr-diag-rejected");
    var diagBoundaryEl = document.getElementById("dr-diag-boundary");
    var diagFlipsEl = document.getElementById("dr-diag-flips");
    var shareBtn = document.getElementById("dr-share-btn");
    var resetBtn = document.getElementById("dr-reset-btn");
    var copyMdBtn = document.getElementById("dr-copy-md");
    var toolbarStatus = document.getElementById("dr-toolbar-status");

    function hydrateFromHash() {
      var li = window.LabInstrument;
      if (!li || typeof li.loadHash !== "function") return;
      var restored = li.loadHash("delegation-router");
      if (!restored) return;
      ["stakes", "reversibility", "privacy", "repetitiveness", "map"].forEach(function (k) {
        if (typeof restored[k] === "string" && DIMS[k].values.indexOf(restored[k]) !== -1) {
          state[k] = restored[k];
        }
      });
      if (typeof restored.task === "string" && restored.task.trim()) {
        taskInput.value = restored.task;
      }
      state.activePreset = "";
    }
    hydrateFromHash();

    function diagnose(s, res) {
      var decisive = [];
      var rejected = [];
      var boundary = "";
      if (s.reversibility === "irreversible") {
        decisive.push("Reversibility = irreversible (Priority 1 gate)");
        if (s.privacy === "restricted") decisive.push("Privacy = restricted");
        rejected.push("All autonomous AI lanes (blocked by irreversible external blast radius)");
        boundary = "Human executes final send/publish/pay/delete; AI restricted to sanitized local draft.";
      } else if (s.privacy === "restricted") {
        decisive.push("Privacy = restricted (Priority 2 gate)");
        decisive.push("Shape = " + s.repetitiveness);
        rejected.push("Cloud Bulk & Cloud Frontier lanes (secrets/PII cannot leave local machine)");
        boundary = "Human owns secret/PII handling or runs audited local script; verify via gitleaks/diff.";
      } else if (s.repetitiveness === "deterministic" && s.stakes !== "high") {
        decisive.push("Shape = deterministic", "Stakes = " + s.stakes + " (not high)");
        rejected.push("Bulk & Frontier LLMs (non-deterministic token spend on an exact rule)");
        boundary = "Human inspects script diff and exact change counts before committing.";
      } else if (s.map === "none") {
        decisive.push("Your Map = none (Priority 4 gate)");
        rejected.push("Autonomous Bulk/Frontier execution (cannot verify output without a working mental model)");
        boundary = "Human performs the task manually; AI restricted to diagnostic tutoring questions.";
      } else if (s.stakes === "high" || s.reversibility === "costly" || s.repetitiveness === "novel" || s.map === "slow") {
        if (s.stakes === "high") decisive.push("Stakes = high");
        if (s.reversibility === "costly") decisive.push("Reversibility = costly");
        if (s.repetitiveness === "novel") decisive.push("Shape = novel/diagnostic");
        if (s.map === "slow") decisive.push("Your Map = slow verification");
        rejected.push("Cheap Bulk Lane (insufficient judgment margin)", "Deterministic Script (requires root-cause judgment)");
        boundary = "Human drives architecture & reviews every diff; independent verifier closes the claim.";
      } else {
        decisive.push("Stakes = " + s.stakes, "Reversibility = easy undo", "Shape = repeatable", "Your Map = fast");
        rejected.push("Frontier Lane (overkill for reversible boilerplate)", "Human-Only Gate (no irreversible or privacy blocker)");
        boundary = "Human scopes exact target files and verifies output via tests or git diff.";
      }

      // Compute smallest single-dimension flips that select a different lane
      var flips = [];
      var dimKeys = Object.keys(DIMS);
      for (var i = 0; i < dimKeys.length; i++) {
        var dk = dimKeys[i];
        var vals = DIMS[dk].values;
        for (var j = 0; j < vals.length; j++) {
          var v = vals[j];
          if (v === s[dk]) continue;
          var copy = Object.assign({}, s);
          copy[dk] = v;
          var alt = evaluate(copy, taskInput.value);
          if (alt.lane !== res.lane) {
            flips.push({
              dim: dk,
              dimLabel: DIMS[dk].label,
              toVal: v,
              targetLane: alt.lane
            });
          }
        }
      }
      return { decisive: decisive, rejected: rejected, boundary: boundary, flips: flips.slice(0, 4) };
    }
    function evaluate(s, taskText) {
      var reasons = [];
      var verdict = "";
      var lane = "";
      var t = (taskText || "Describe the exact bounded task").trim();
      if (s.reversibility === "irreversible") {
        verdict = "Refuse Autonomous Execution (Human-Only Gate)";
        lane = "Human-Only (AI may draft locally only if sanitized)";
        reasons.push("Irreversible external actions (sending, publishing, paying, deleting unique data) require explicit human execution.");
        if (s.privacy === "restricted") {
          reasons.push("Restricted data (secrets, PII, regulated records) must stay off external models.");
        }
        return { verdict: verdict, lane: lane, reasons: reasons, brief: buildBrief("human", t, s) };
      }
      if (s.privacy === "restricted") {
        verdict = "Refuse Cloud Delegation (Human-Only or Sanitized Local Script)";
        lane = s.repetitiveness === "deterministic" ? "Deterministic Script (Zero LLM)" : "Human-Only (or strictly offline local model)";
        reasons.push("Secrets, credentials, PII, and regulated work data never enter external LLM prompts or logs.");
        reasons.push("Process the sensitive slice locally with a deterministic script, or strip identifiers before asking a model about structure only.");
        return { verdict: verdict, lane: lane, reasons: reasons, brief: buildBrief("restricted", t, s) };
      }
      if (s.repetitiveness === "deterministic" && s.stakes !== "high") {
        verdict = "Delegate — Verify (No LLM Needed)";
        lane = "Deterministic Script (Python / Bash / Makefile)";
        reasons.push("Purely deterministic rules (renames, counts, syntax transforms) are cheaper, faster, and exact in a small script.");
        reasons.push("Reserve model quota for ambiguous steps; verify the script output with a diff or dry check.");
        return { verdict: verdict, lane: lane, reasons: reasons, brief: buildBrief("script", t, s) };
      }
      if (s.map === "none") {
        verdict = "DIY (Build the Map First)";
        lane = "Human-Only (AI as sparring partner on public concepts only)";
        reasons.push("Delegating without a working Map is gambling: if you cannot define quality or catch failure manually, you will ship bad output.");
        reasons.push("Complete the task manually first or run an Explain-It-Three-Ways check before delegating.");
        return { verdict: verdict, lane: lane, reasons: reasons, brief: buildBrief("diy", t, s) };
      }
      if (s.stakes === "high" || s.reversibility === "costly" || s.repetitiveness === "novel" || s.map === "slow") {
        verdict = "Co-Do (Human Drives, AI Assists)";
        lane = "Frontier Judgment Lane + Independent Verifier";
        reasons.push("High stakes, costly rollback, or causal diagnosis require frontier reasoning and step-by-step human review.");
        reasons.push("Close the task with an independent verifier or command output—never trust a self-reported 'it works'.");
        return { verdict: verdict, lane: lane, reasons: reasons, brief: buildBrief("frontier", t, s) };
      }
      verdict = "Delegate — Supervise";
      lane = "Cheap Bulk Lane (Local / Fast Bulk Model)";
      reasons.push("Low/medium stakes, easily reversible (Git/snapshot), and fast to verify make this ideal for a cheap bulk model.");
      reasons.push("Keep the prompt narrow, include only relevant file paths, and verify with a test or git diff.");
      return { verdict: verdict, lane: lane, reasons: reasons, brief: buildBrief("bulk", t, s) };
    }
    function buildBrief(mode, task) {
      if (mode === "human") {
        return [
          "LANE: Human-Only Gate (do NOT execute automatically)",
          "TASK: " + task,
          "RULE: Prepare a read-only checklist or local draft without secrets/PII.",
          "HARD LIMIT: Stop before sending, publishing, paying, or deleting.",
          "HUMAN VERIFICATION: Inspect diff/recipient/target manually before running."
        ].join("\n");
      }
      if (mode === "restricted") {
        return [
          "LANE: Deterministic Local Script / Human-Only (Zero Cloud LLM)",
          "TASK: " + task,
          "PRIVACY GATE: Keep .env, tokens, PII, and regulated data strictly local.",
          "IF MODEL HELP IS NEEDED: Replace sensitive values with synthetic placeholders first.",
          "VERIFICATION: Inspect local output or gitleaks/diff before committing."
        ].join("\n");
      }
      if (mode === "script") {
        return [
          "LANE: Deterministic Script (Zero LLM execution)",
          "TASK: " + task,
          "APPROACH: Write a small Python stdlib or Bash script with explicit inputs/outputs.",
          "ACCEPTANCE CHECK: Print exact counts/paths changed and verify via git diff --stat."
        ].join("\n");
      }
      if (mode === "diy") {
        return [
          "LANE: DIY — Build the Map (AI as tutor only)",
          "TASK: " + task,
          "PROMPT TO AI TUTOR:",
          "\"Do NOT write the final solution for me. Ask me 3 diagnostic questions to test",
          "my mental model of: " + task + ", then point out blind spots in my plan.\""
        ].join("\n");
      }
      if (mode === "frontier") {
        return [
          "LANE: Frontier Judgment + Independent Verifier",
          "OBJECTIVE: " + task,
          "CONSTRAINTS:",
          "- Read the listed target files only; state root cause before editing.",
          "- Propose A/B trade-offs if architecture or system config changes.",
          "- Hard limits: no secrets in output, no unrequested dry-run gates, preserve unrelated comments.",
          "REQUIRED EVIDENCE (no self-certification):",
          "- Exact commands run after final edit + observed exit codes/output.",
          "- Independent verification check confirming the failure no longer reproduces."
        ].join("\n");
      }
      return [
        "LANE: Cheap Bulk Lane (Bounded Worker)",
        "TASK: " + task,
        "SCOPE: Edit ONLY the explicitly named target files; touch nothing else.",
        "INPUTS: [paste exact file paths, counts, or schema — no secrets or unrelated logs]",
        "DONE WHEN:",
        "- Diff stays strictly inside scope.",
        "- Verification command passes and output is pasted verbatim.",
        "REPORT BACK: Changed paths + exact test/diff output (<150 words)."
      ].join("\n");
    }
    function render() {
      var groups = root.querySelectorAll(".dr-group");
      for (var i = 0; i < groups.length; i++) {
        var dim = groups[i].getAttribute("data-dim");
        var btns = groups[i].querySelectorAll(".dr-opt-btn");
        for (var j = 0; j < btns.length; j++) {
          btns[j].setAttribute("aria-pressed", btns[j].getAttribute("data-val") === state[dim] ? "true" : "false");
        }
      }
      var presetBtns = root.querySelectorAll(".dr-preset-btn");
      for (var p = 0; p < presetBtns.length; p++) {
        presetBtns[p].setAttribute("aria-pressed", presetBtns[p].getAttribute("data-preset") === state.activePreset ? "true" : "false");
      }
      var res = evaluate(state, taskInput.value);
      verdictEl.textContent = res.verdict;
      laneEl.textContent = res.lane;
      if (mobileVerdictEl) mobileVerdictEl.textContent = res.verdict;
      if (mobileLaneEl) mobileLaneEl.textContent = res.lane;
      reasonsEl.innerHTML = "";
      for (var k = 0; k < res.reasons.length; k++) {
        var li = document.createElement("li");
        li.textContent = res.reasons[k];
        reasonsEl.appendChild(li);
      }
      briefEl.value = res.brief;
      var diag = diagnose(state, res);
      if (diagDecisiveEl) diagDecisiveEl.textContent = diag.decisive.join(" · ");
      if (diagRejectedEl) diagRejectedEl.textContent = diag.rejected.join("; ");
      if (diagBoundaryEl) diagBoundaryEl.textContent = diag.boundary;
      if (diagFlipsEl) {
        diagFlipsEl.innerHTML = "";
        if (diag.flips.length === 0) {
          var noneSpan = document.createElement("span");
          noneSpan.textContent = "Multiple conditions lock this lane simultaneously.";
          diagFlipsEl.appendChild(noneSpan);
        } else {
          for (var f = 0; f < diag.flips.length; f++) {
            var fl = diag.flips[f];
            var fb = document.createElement("button");
            fb.type = "button";
            fb.className = "dr-flip-btn";
            fb.setAttribute("data-flip-dim", fl.dim);
            fb.setAttribute("data-flip-val", fl.toVal);
            fb.textContent = fl.dimLabel + " → " + fl.toVal + " ⇒ " + fl.targetLane.split("(")[0].trim();
            diagFlipsEl.appendChild(fb);
          }
        }
      }
    }
    root.addEventListener("click", function (ev) {
      var flipBtn = ev.target.closest(".dr-flip-btn");
      if (flipBtn) {
        state[flipBtn.getAttribute("data-flip-dim")] = flipBtn.getAttribute("data-flip-val");
        state.activePreset = "";
        render();
        return;
      }
      var opt = ev.target.closest(".dr-opt-btn");
      if (opt) {
        var group = opt.closest(".dr-group");
        state[group.getAttribute("data-dim")] = opt.getAttribute("data-val");
        state.activePreset = "";
        render();
        return;
      }
      var presetBtn = ev.target.closest(".dr-preset-btn");
      if (presetBtn) {
        var key = presetBtn.getAttribute("data-preset");
        var p = presets[key];
        if (p) {
          taskInput.value = p.task;
          state.stakes = p.stakes;
          state.reversibility = p.reversibility;
          state.privacy = p.privacy;
          state.repetitiveness = p.repetitiveness;
          state.map = p.map;
          state.activePreset = key;
          render();
        }
      }
    });
    taskInput.addEventListener("input", function () {
      state.activePreset = "";
      render();
    });
    copyBtn.addEventListener("click", function () {
      var text = briefEl.value;
      function markCopied() {
        copyBtn.textContent = "Copied";
        setTimeout(function () { copyBtn.textContent = "Copy brief"; }, 1500);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(markCopied, function () {
          briefEl.select();
          document.execCommand("copy");
          markCopied();
        });
      } else {
        briefEl.select();
        document.execCommand("copy");
        markCopied();
      }
    });

    function getShareableState() {
      return {
        stakes: state.stakes,
        reversibility: state.reversibility,
        privacy: state.privacy,
        repetitiveness: state.repetitiveness,
        map: state.map,
        task: taskInput.value
      };
    }

    if (shareBtn) {
      shareBtn.addEventListener("click", function () {
        if (window.LabInstrument) {
          window.LabInstrument.copyShareLink("delegation-router", getShareableState(), shareBtn, toolbarStatus);
        }
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        taskInput.value = DEFAULT_TASK;
        state.stakes = "medium";
        state.reversibility = "reversible";
        state.privacy = "internal";
        state.repetitiveness = "repeatable";
        state.map = "fast";
        state.activePreset = "";
        if (window.LabInstrument) {
          window.LabInstrument.clearStateHash();
          window.LabInstrument.flashFeedback(resetBtn, toolbarStatus, "Reset", "Restored default router inputs.");
        }
        render();
      });
    }
    if (copyMdBtn) {
      copyMdBtn.addEventListener("click", function () {
        var res = evaluate(state, taskInput.value);
        var diag = diagnose(state, res);
        var url = window.LabInstrument
          ? window.LabInstrument.saveHash("delegation-router", getShareableState(), { updateUrl: false })
          : "";
        var md = [
          "## Conscious Delegation Brief",
          "",
          "- **Task:** " + taskInput.value.trim(),
          "- **Verdict:** " + res.verdict,
          "- **Optimal Lane:** " + res.lane,
          "- **Decisive Answers:** " + diag.decisive.join(" · "),
          "- **Rejected Lanes:** " + diag.rejected.join("; "),
          "- **Human Boundary:** " + diag.boundary,
          url ? "- **Permalink:** " + url : "",
          "",
          "```text",
          res.brief,
          "```"
        ].filter(Boolean).join("\n");
        if (window.LabInstrument) {
          window.LabInstrument.copyMarkdown(md, copyMdBtn, toolbarStatus);
        }
      });
    }
    window.addEventListener("lab-instrument:ready", function () {
      hydrateFromHash();
      render();
    }, { once: true });
    render();
  }
  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(initRouter);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRouter);
  } else {
    initRouter();
  }
})();
</script>

## How the router decides (Static Reference)

| Priority | Trigger condition | Verdict | Compute lane |
| ---: | :--- | :--- | :--- |
| 1 | `reversibility == irreversible` | **Refuse Autonomous Execution** | Human-Only Gate (sanitized local draft max) |
| 2 | `privacy == restricted` | **Refuse Cloud Delegation** | Local deterministic script or offline human-only |
| 3 | `repetitiveness == deterministic` and `stakes != high` | **Delegate — Verify (No LLM)** | Deterministic Python / Bash / Makefile script |
| 4 | `map == none` | **DIY (Build the Map First)** | Human-Only (AI as concept tutor only) |
| 5 | `stakes == high` or `costly` or `novel` or `map == slow` | **Co-Do (Human Drives)** | Frontier Judgment Lane + Independent Verifier |
| 6 | Reversible, repeatable, fast to verify | **Delegate — Supervise** | Cheap Bulk Lane with scoped brief & diff check |

1. **Irreversible external actions always stop at a human gate.** Sending emails, publishing releases, paying, or deleting unique data never run autonomously regardless of model strength.
2. **Restricted data stays local.** Secrets, tokens, PII, and regulated work data never enter external LLM prompts—use a local script or strip sensitive fields first.
3. **Deterministic work beats LLMs.** If a rule can be written cleanly in Python or Bash, burning inference tokens introduces variance and wastes quota.
4. **No Map means DIY.** If you cannot tell a right answer from a convincing wrong one, use AI only as a tutor until you build the mental model.
5. **Match model tier to judgment load.** Reversible, verifiable drafts go to the cheap bulk lane; high-stakes diagnosis goes to the frontier lane paired with independent verification.

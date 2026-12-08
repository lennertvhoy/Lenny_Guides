# Interactive Tool: Conscious Delegation & Compute Router

Use this decision router before starting a task with AI. Toggle stakes, reversibility, privacy sensitivity, repetitiveness, and your ability to verify the result to get a **Conscious Delegation** verdict, an **optimal compute lane**, and a copyable narrow-brief prompt template.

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
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-bottom: 1rem;
  padding-bottom: 0.85rem;
  border-bottom: 1px solid var(--editorial-rule, #252930);
}
.dr-presets-label {
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--md-default-fg-color--lighter, #8b93a0);
  align-self: center;
  margin-right: 0.25rem;
}
.dr-preset-btn {
  background: var(--md-default-bg-color, #141619);
  color: var(--md-default-fg-color--light, #b6bcc6);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 3px;
  padding: 0.28rem 0.6rem;
  font-size: 0.72rem;
  cursor: pointer;
  font-family: inherit;
}
.dr-preset-btn:hover {
  border-color: var(--md-accent-fg-color, #d99b26);
  color: var(--md-accent-fg-color, #d99b26);
}
.dr-task-row {
  margin-bottom: 1rem;
}
.dr-task-label {
  display: block;
  font-size: 0.74rem;
  font-weight: 600;
  margin-bottom: 0.35rem;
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
  font-size: 0.8rem;
  font-family: inherit;
}
.dr-task-input:focus {
  outline: none;
  border-color: var(--md-accent-fg-color, #d99b26);
}
.dr-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 0.85rem;
  margin-bottom: 1.1rem;
}
.dr-group {
  background: var(--md-default-bg-color, #141619);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 4px;
  padding: 0.75rem;
}
.dr-group-title {
  font-size: 0.75rem;
  font-weight: 700;
  margin-bottom: 0.15rem;
  color: var(--md-default-fg-color, #e6e8ec);
}
.dr-group-sub {
  font-size: 0.68rem;
  color: var(--md-default-fg-color--lighter, #8b93a0);
  margin-bottom: 0.55rem;
  line-height: 1.35;
}
.dr-opts {
  display: flex;
  flex-direction: column;
  gap: 0.32rem;
}
.dr-opt-btn {
  text-align: left;
  background: var(--editorial-surface, #1b1e23);
  color: var(--md-default-fg-color--light, #b6bcc6);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 3px;
  padding: 0.38rem 0.55rem;
  font-size: 0.74rem;
  cursor: pointer;
  font-family: inherit;
  transition: border-color 120ms ease, background-color 120ms ease;
}
.dr-opt-btn:hover {
  border-color: var(--md-accent-fg-color, #d99b26);
}
.dr-opt-btn[aria-pressed="true"] {
  background: var(--md-accent-fg-color--transparent, rgba(217, 155, 38, 0.14));
  border-color: var(--md-accent-fg-color, #d99b26);
  color: var(--md-default-fg-color, #e6e8ec);
  font-weight: 600;
}
.dr-result {
  background: var(--md-default-bg-color, #141619);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-left: 3px solid var(--md-accent-fg-color, #d99b26);
  border-radius: 4px;
  padding: 0.95rem 1rem;
}
.dr-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-bottom: 0.75rem;
}
.dr-badge {
  border: 1px solid var(--editorial-border, #2a2e35);
  background: var(--editorial-surface, #1b1e23);
  border-radius: 3px;
  padding: 0.35rem 0.65rem;
}
.dr-badge-k {
  display: block;
  font-size: 0.64rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--md-default-fg-color--lighter, #8b93a0);
}
.dr-badge-v {
  display: block;
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--md-accent-fg-color, #d99b26);
}
.dr-reasons {
  margin: 0.45rem 0 0.9rem 1.15rem;
  padding: 0;
  font-size: 0.76rem;
  color: var(--md-default-fg-color--light, #b6bcc6);
}
.dr-reasons li {
  margin-bottom: 0.25rem;
}
.dr-brief-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.4rem;
}
.dr-brief-title {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--md-default-fg-color, #e6e8ec);
}
.dr-copy-btn {
  background: transparent;
  color: var(--md-accent-fg-color, #d99b26);
  border: 1px solid var(--md-accent-fg-color, #d99b26);
  border-radius: 3px;
  padding: 0.24rem 0.65rem;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
}
.dr-copy-btn:hover {
  background: var(--md-accent-fg-color, #d99b26);
  color: var(--md-default-bg-color, #141619);
}
.dr-brief-box {
  width: 100%;
  box-sizing: border-box;
  min-height: 175px;
  background: var(--md-code-bg-color, #1b1e23);
  color: var(--md-code-fg-color, #e6e8ec);
  border: 1px solid var(--editorial-border, #2a2e35);
  border-radius: 3px;
  padding: 0.65rem;
  font-family: "Roboto Mono", monospace;
  font-size: 0.72rem;
  line-height: 1.5;
  resize: vertical;
}
</style>

<div class="dr-wrap" id="dr-app">
  <div class="dr-presets">
    <span class="dr-presets-label">Examples:</span>
    <button type="button" class="dr-preset-btn" data-preset="rename">Rename 300 logs</button>
    <button type="button" class="dr-preset-btn" data-preset="tests">Draft unit tests</button>
    <button type="button" class="dr-preset-btn" data-preset="kernel">Debug routing drop</button>
    <button type="button" class="dr-preset-btn" data-preset="secrets">Audit .env / PII</button>
    <button type="button" class="dr-preset-btn" data-preset="outbound">Send external reply</button>
  </div>
  <div class="dr-task-row">
    <label class="dr-task-label" for="dr-task-text">Task summary (inserted into the brief template)</label>
    <input class="dr-task-input" id="dr-task-text" type="text" value="Refactor the log parser in scripts/parse_logs.py and add unit tests" />
  </div>
  <div class="dr-grid">
    <div class="dr-group" data-dim="stakes">
      <div class="dr-group-title">1. Task Stakes</div>
      <div class="dr-group-sub">Blast radius if the output is subtly wrong.</div>
      <div class="dr-opts">
        <button type="button" class="dr-opt-btn" data-val="low" aria-pressed="false">Low — local draft, formatting, non-critical</button>
        <button type="button" class="dr-opt-btn" data-val="medium" aria-pressed="true">Medium — real codebase, config, or study asset</button>
        <button type="button" class="dr-opt-btn" data-val="high" aria-pressed="false">High — production, security, money, safety, grading</button>
      </div>
    </div>
    <div class="dr-group" data-dim="reversibility">
      <div class="dr-group-title">2. Reversibility</div>
      <div class="dr-group-sub">Cost of rolling back a mistake.</div>
      <div class="dr-opts">
        <button type="button" class="dr-opt-btn" data-val="reversible" aria-pressed="true">Easy undo — git branch, VM snapshot, local files</button>
        <button type="button" class="dr-opt-btn" data-val="costly" aria-pressed="false">Costly undo — schema migration, long rebuild</button>
        <button type="button" class="dr-opt-btn" data-val="irreversible" aria-pressed="false">Irreversible — outbound send, publish, pay, wipe</button>
      </div>
    </div>
    <div class="dr-group" data-dim="privacy">
      <div class="dr-group-title">3. Privacy Sensitivity</div>
      <div class="dr-group-sub">What data the task touches.</div>
      <div class="dr-opts">
        <button type="button" class="dr-opt-btn" data-val="public" aria-pressed="false">Public / synthetic — safe to share anywhere</button>
        <button type="button" class="dr-opt-btn" data-val="internal" aria-pressed="true">Internal code/docs — no secrets or PII</button>
        <button type="button" class="dr-opt-btn" data-val="restricted" aria-pressed="false">Restricted — secrets, tokens, PII, employer data</button>
      </div>
    </div>
    <div class="dr-group" data-dim="repetitiveness">
      <div class="dr-group-title">4. Repetitiveness &amp; Shape</div>
      <div class="dr-group-sub">Can rules express it, or does it need judgment?</div>
      <div class="dr-opts">
        <button type="button" class="dr-opt-btn" data-val="deterministic" aria-pressed="false">Deterministic — exact rules, counts, renames</button>
        <button type="button" class="dr-opt-btn" data-val="repeatable" aria-pressed="true">Repeatable — structured boilerplate or checks</button>
        <button type="button" class="dr-opt-btn" data-val="novel" aria-pressed="false">Novel / diagnostic — causal root-cause, design</button>
      </div>
    </div>
    <div class="dr-group" data-dim="map">
      <div class="dr-group-title">5. Your Map (Verification)</div>
      <div class="dr-group-sub">Can you spot errors without trusting the AI?</div>
      <div class="dr-opts">
        <button type="button" class="dr-opt-btn" data-val="fast" aria-pressed="true">Yes — can verify faster than doing it manually</button>
        <button type="button" class="dr-opt-btn" data-val="slow" aria-pressed="false">Partial — verifying takes as long as doing it</button>
        <button type="button" class="dr-opt-btn" data-val="none" aria-pressed="false">No Map — learning from scratch / cannot verify</button>
      </div>
    </div>
  </div>
  <div class="dr-result" aria-live="polite">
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
    <div class="dr-brief-head">
      <span class="dr-brief-title">Copyable Narrow-Brief Prompt / Action Template</span>
      <button type="button" class="dr-copy-btn" id="dr-copy">Copy brief</button>
    </div>
    <textarea class="dr-brief-box" id="dr-brief" readonly></textarea>
  </div>
</div>

<script>
(function () {
  function initRouter() {
    var root = document.getElementById("dr-app");
    if (!root || root.dataset.bound === "1") return;
    root.dataset.bound = "1";
    var state = {
      stakes: "medium",
      reversibility: "reversible",
      privacy: "internal",
      repetitiveness: "repeatable",
      map: "fast"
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
        task: "Inspect .env secrets and student/customer PII export before backup",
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
    var reasonsEl = document.getElementById("dr-reasons");
    var briefEl = document.getElementById("dr-brief");
    var copyBtn = document.getElementById("dr-copy");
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
          reasons.push("Restricted data (secrets, PII, employer records) must stay off external models.");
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
    function buildBrief(mode, task, s) {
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
      var res = evaluate(state, taskInput.value);
      verdictEl.textContent = res.verdict;
      laneEl.textContent = res.lane;
      reasonsEl.innerHTML = "";
      for (var k = 0; k < res.reasons.length; k++) {
        var li = document.createElement("li");
        li.textContent = res.reasons[k];
        reasonsEl.appendChild(li);
      }
      briefEl.value = res.brief;
    }
    root.addEventListener("click", function (ev) {
      var opt = ev.target.closest(".dr-opt-btn");
      if (opt) {
        var group = opt.closest(".dr-group");
        state[group.getAttribute("data-dim")] = opt.getAttribute("data-val");
        render();
        return;
      }
      var presetBtn = ev.target.closest(".dr-preset-btn");
      if (presetBtn) {
        var p = presets[presetBtn.getAttribute("data-preset")];
        if (p) {
          taskInput.value = p.task;
          state.stakes = p.stakes;
          state.reversibility = p.reversibility;
          state.privacy = p.privacy;
          state.repetitiveness = p.repetitiveness;
          state.map = p.map;
          render();
        }
      }
    });
    taskInput.addEventListener("input", render);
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
    render();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRouter);
  } else {
    initRouter();
  }
})();
</script>

## How the router decides

1. **Irreversible external actions always stop at a human gate.** Sending emails, publishing releases, paying, or deleting unique data never run autonomously regardless of model strength.
2. **Restricted data stays local.** Secrets, tokens, PII, and regulated work data never enter external LLM prompts—use a local script or strip sensitive fields first.
3. **Deterministic work beats LLMs.** If a rule can be written cleanly in Python or Bash, burning inference tokens introduces variance and wastes quota.
4. **No Map means DIY.** If you cannot tell a right answer from a convincing wrong one, use AI only as a tutor until you build the mental model.
5. **Match model tier to judgment load.** Reversible, verifiable drafts go to the cheap bulk lane; high-stakes diagnosis goes to the frontier lane paired with independent verification.

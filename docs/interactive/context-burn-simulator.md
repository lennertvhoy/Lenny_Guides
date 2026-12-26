---
title: Context-Burn & Quota-Trap Simulator
description: Interactive simulator comparing unbounded coding chat token burn against 120-turn plain-file checkpoints, API dollar costs, and parallel sub-agent quotas.
---

# Interactive Lab: Context-Burn & Quota-Trap Simulator

How much does one more question cost in a long chat? A token is a piece of text the model processes. If each turn adds the same number of tokens and resends the entire history, total input grows roughly with the square of the turn count.

Choose a preset, change the turn count and compare the estimated cost of replaying the conversation with starting over from a short written summary. Caching, shorter histories and provider pricing can all change the result. The quota estimates use one observed plan.

Runs in your browser with JavaScript. No account or installation needed.

For the postmortems and routing rules behind these numbers, see [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md) and [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md).


<div class="cb-wrap" id="cb-app" role="region" aria-label="Context-Burn and Quota-Trap Simulator">

  <div class="cb-presets-head">
    <span class="cb-section-eyebrow">Scenario Presets (Measured Incidents &amp; Counterfactuals)</span>
    <span class="cb-preset-status" id="cb-preset-status" aria-live="polite">Preset: Long Unbounded Chat (623 turns)</span>
  </div>
  <p class="cb-ctrl-hint" style="margin: 0 0 0.65rem 0;">
    <strong>Try this first:</strong> Click <strong>Guarded Reset + Cheap-Lane Split</strong> or switch Checkpoint Cadence to <strong>120 turns / 6M guard</strong> to watch quadratic token burn collapse.
  </p>

  <div class="cb-presets" role="group" aria-label="Scenario presets">
    <button type="button" class="cb-preset-btn" data-preset="monolith" aria-pressed="true">
      <span class="cb-preset-title">Long Unbounded Chat (623 turns)</span>
      <span class="cb-preset-sub">153.1M input tokens · 408:1 I/O · measured baseline</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="forks11" aria-pressed="false">
      <span class="cb-preset-title">11 agents using the same model</span>
      <span class="cb-preset-sub">11 agents share one quota · 11% → 89% 5h window in 70m</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="lag9" aria-pressed="false">
      <span class="cb-preset-title">Stale Quota Gauge (15m lag)</span>
      <span class="cb-preset-sub">9 parallel agents · blind past 90% hold gate</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="consultant" aria-pressed="false">
      <span class="cb-preset-title">Pre-Digested Brief vs Live Tool Loop</span>
      <span class="cb-preset-sub">Zero-tool consultant calls vs repo tool-loop replay</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="split" aria-pressed="false">
      <span class="cb-preset-title">Guarded Reset + Cheap-Lane Split</span>
      <span class="cb-preset-sub">120t / 6M checkpoint · 75% bulk offload</span>
    </button>
  </div>

  <div class="cb-kpis" aria-live="polite">
    <div class="cb-kpi" id="cb-kpi-tokens" data-tone="danger">
      <span class="cb-kpi-label">Total Input Tokens</span>
      <span class="cb-kpi-val" id="cb-kpi-tokens-val">153.1M</span>
      <span class="cb-kpi-sub" id="cb-kpi-tokens-sub">vs guarded split lane</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-io" data-tone="danger">
      <span class="cb-kpi-label">Input : Output Ratio</span>
      <span class="cb-kpi-val" id="cb-kpi-io-val">408 : 1</span>
      <span class="cb-kpi-sub" id="cb-kpi-io-sub">avg per turn · peak ctx</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-quota" data-tone="danger">
      <span class="cb-kpi-label">Quota Burn &amp; API Est.</span>
      <span class="cb-kpi-val" id="cb-kpi-quota-val">2.55&times; weekly cap</span>
      <span class="cb-kpi-sub" id="cb-kpi-quota-sub">255.1% weekly · ~$3/1M API</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-mult" data-tone="danger">
      <span class="cb-kpi-label">Savings vs Baseline</span>
      <span class="cb-kpi-val" id="cb-kpi-mult-val">—</span>
      <span class="cb-kpi-sub" id="cb-kpi-mult-sub">unbounded monolith baseline</span>
    </div>
  </div>

  <div class="cb-diagnosis" id="cb-diagnosis" data-tone="danger" aria-live="polite">
    <span class="cb-diagnosis-tag">CHECKPOINT NOW</span>
    Enable JavaScript to inspect turn-by-turn burn curves, or use the calibrated comparison table below.
  </div>

  <div class="cb-chart-card">
    <div class="cb-chart-bar">
      <div class="cb-tabs" role="tablist" aria-label="Simulation chart mode">
        <button type="button" class="cb-tab-btn" role="tab" data-view="cumulative" aria-selected="true">Cumulative Burn &amp; Weekly %</button>
        <button type="button" class="cb-tab-btn" role="tab" data-view="fiveh" aria-selected="false">5h Window &amp; Telemetry Lag</button>
        <button type="button" class="cb-tab-btn" role="tab" data-view="head2head" aria-selected="false">Head-to-Head: Zero-Tool Consultant</button>
      </div>
      <div class="cb-legend" id="cb-legend"></div>
    </div>

    <div class="cb-svg-shell">
      <svg id="cb-svg" class="cb-svg" viewBox="0 0 680 270" role="img" aria-label="Dual-curve comparison of unbounded monolith token burn versus guarded plain-file checkpoint and split-lane burn"></svg>
      <div class="cb-tooltip" id="cb-tooltip" data-visible="false" aria-hidden="true"></div>
    </div>

    <div class="cb-h2h-bar" id="cb-fiveh-bar" hidden>
      <div class="cb-h2h-ctrls">
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Telemetry Meter Lag (synced with Advanced)</span><span id="cb-val-lag-inline">0 min</span></span>
          <input class="cb-range" id="cb-in-lag-inline" type="range" min="0" max="20" step="1" value="0">
        </label>
      </div>
    </div>

    <div class="cb-h2h-bar" id="cb-h2h-bar" hidden>
      <div class="cb-h2h-top">
        <span class="cb-h2h-title">Head-to-Head: Curve A (Live Tool Loop in Repo) vs Curve B (Pre-Digested Brief + Zero-Tool Consultant + Local Verification)</span>
        <button type="button" class="cb-pin-btn" id="cb-pin-a" aria-pressed="false" title="Freeze the current Curve A baseline so you can tweak parameters and compare against it">Pin Curve A</button>
      </div>
      <div class="cb-h2h-metrics" aria-live="polite">
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">Curve A · Live Loop</span>
          <span class="cb-h2h-v" id="cb-h2h-a">—</span>
        </div>
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">Curve B · Zero-Tool</span>
          <span class="cb-h2h-v" id="cb-h2h-b">—</span>
        </div>
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">Token Savings / Mult</span>
          <span class="cb-h2h-v" id="cb-h2h-save">—</span>
        </div>
        <div class="cb-h2h-stat" title="First turn where cumulative Live Loop burn overtakes the upfront brief + consultant calls">
          <span class="cb-h2h-k">Crossover Turn (break-even)</span>
          <span class="cb-h2h-v" id="cb-h2h-cross">—</span>
        </div>
      </div>
      <div class="cb-h2h-ctrls">
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Zero-Tool Consultant Calls</span><span id="cb-val-consult-calls">2 calls</span></span>
          <input class="cb-range" id="cb-in-consult-calls" type="range" min="1" max="6" step="1" value="2">
        </label>
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Sanitized Brief + Reply / Call</span><span id="cb-val-consult-brief">10.0k tok</span></span>
          <input class="cb-range" id="cb-in-consult-brief" type="range" min="4000" max="20000" step="1000" value="10000">
        </label>
      </div>
    </div>

    <div class="cb-chart-foot" id="cb-chart-foot">
      Calibrated to ~600k fresh uncached input = 1% weekly window.
    </div>
  </div>

  <div class="cb-controls-head">
    <span class="cb-section-eyebrow">Core Workload &amp; Guard Parameters</span>
  </div>

  <div class="cb-controls-grid">
    <div class="cb-ctrl">
      <div class="cb-ctrl-top">
        <label class="cb-ctrl-label" for="cb-in-turns">Turns</label>
        <span class="cb-ctrl-val" id="cb-val-turns">623 turns</span>
      </div>
      <input class="cb-range" id="cb-in-turns" type="range" min="10" max="650" step="1" value="623">
      <span class="cb-ctrl-hint">Total turns per active session or fork. Quadratic burn scales as N&sup2;.</span>
    </div>

    <div class="cb-ctrl">
      <div class="cb-ctrl-top">
        <label class="cb-ctrl-label" for="cb-in-mcp">MCP (Model Context Protocol) Servers Active</label>
        <span class="cb-ctrl-val" id="cb-val-mcp">3 (+13.5k)</span>
      </div>
      <input class="cb-range" id="cb-in-mcp" type="range" min="0" max="8" step="1" value="3">
      <span class="cb-ctrl-hint">Models ~4.5k schema tokens per active server (~20%+ bloat on lean prompts).</span>
    </div>

    <div class="cb-ctrl">
      <div class="cb-ctrl-top">
        <label class="cb-ctrl-label" for="cb-in-forks">Agents using the same model</label>
        <span class="cb-ctrl-val" id="cb-val-forks">1 session</span>
      </div>
      <input class="cb-range" id="cb-in-forks" type="range" min="1" max="16" step="1" value="1">
      <span class="cb-ctrl-hint">Each agent runs a separate chat. All of them use the same five-hour quota.</span>
    </div>

    <div class="cb-ctrl">
      <div class="cb-ctrl-top">
        <label class="cb-ctrl-label" for="cb-in-offload">Cheap-Lane Offload</label>
        <span class="cb-ctrl-val" id="cb-val-offload">0% bulk</span>
      </div>
      <input class="cb-range" id="cb-in-offload" type="range" min="0" max="85" step="5" value="0">
      <span class="cb-ctrl-hint">Share of mechanical/bulk turns routed to a cheap lane (~0.12&times; frontier quota weight).</span>
    </div>

    <div class="cb-ctrl cb-ctrl--wide">
      <div class="cb-ctrl-top">
        <span class="cb-ctrl-label">Checkpoint Cadence (Mechanical Session Reset to <code>STATE.yaml</code> + <code>HANDOFF.md</code>)</span>
        <span class="cb-ctrl-hint">Carries ~1.5k-token (~6,000-char) handoff brief</span>
      </div>
      <div class="cb-seg-group" role="group" aria-label="Checkpoint cadence">
        <button type="button" class="cb-seg-btn" data-cp="off" aria-pressed="true">Off (Unbounded)</button>
        <button type="button" class="cb-seg-btn" data-cp="turns120" aria-pressed="false">120 turns</button>
        <button type="button" class="cb-seg-btn" data-cp="tokens6m" aria-pressed="false">6M input tokens</button>
        <button type="button" class="cb-seg-btn" data-cp="both" aria-pressed="false">120 turns / 6M guard</button>
      </div>
    </div>
  </div>

  <details style="margin: 0.85rem 0 1rem 0;">
    <summary><strong>Advanced Parameters</strong> (base prompt, per-turn growth, reasoning effort, telemetry lag, prompt cache)</summary>
    <div class="cb-controls-grid" style="margin-top: 0.75rem;">
      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-base">Base System + Tool Schema</label>
          <span class="cb-ctrl-val" id="cb-val-base">14.5k tok</span>
        </div>
        <input class="cb-range" id="cb-in-base" type="range" min="5000" max="60000" step="500" value="14500">
        <span class="cb-ctrl-hint">System prompt, repo instructions, and core tool declarations resent every turn.</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-growth">Context Growth / Turn</label>
          <span class="cb-ctrl-val" id="cb-val-growth">0.70k / turn</span>
        </div>
        <input class="cb-range" id="cb-in-growth" type="range" min="300" max="2500" step="50" value="700">
        <span class="cb-ctrl-hint">Average user message + file reads + tool outputs appended to history each turn.</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-thinking">Reasoning / Thinking Overhead</label>
          <span class="cb-ctrl-val" id="cb-val-thinking">20% (max)</span>
        </div>
        <input class="cb-range" id="cb-in-thinking" type="range" min="6" max="25" step="1" value="20">
        <span class="cb-ctrl-hint">6% low · 12% high · 20% max. Notice how small this lever is vs context replay.</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-lag">Telemetry Meter Lag</label>
          <span class="cb-ctrl-val" id="cb-val-lag">0 min</span>
        </div>
        <input class="cb-range" id="cb-in-lag" type="range" min="0" max="20" step="1" value="0">
        <span class="cb-ctrl-hint">Delay before the vendor's rolling 5h gauge reflects active parallel burn (15m = blind).</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-cache">Prompt Cache Hit Rate</label>
          <span class="cb-ctrl-val" id="cb-val-cache">0% cached</span>
        </div>
        <input class="cb-range" id="cb-in-cache" type="range" min="0" max="90" step="5" value="0">
        <span class="cb-ctrl-hint">0% reproduces the measured fresh-uncached baseline; slide up to test cache sensitivity.</span>
      </div>
    </div>
  </details>

  <div class="cb-config-box">
    <div class="cb-config-head">
      <span class="cb-config-title">Copyable Mechanical Guard Policy</span>
      <button type="button" class="cb-copy-btn" id="cb-copy-btn">Copy guard config</button>
    </div>
    <p class="cb-ctrl-hint" style="margin: 0 0 0.5rem 0;">Reference policy schema for your own wrapper scripts or agent hooks (not a native CLI config file).</p>
    <pre class="cb-config-pre" id="cb-config-pre"></pre>
  </div>

  <div class="li-toolbar" role="toolbar" aria-label="Experiment sharing and evidence export" style="margin-top: 1rem;">
    <div class="li-toolbar-group">
      <span class="li-toolbar-label">Share &amp; Export</span>
      <button type="button" class="li-btn li-btn--primary" id="cb-share-btn">Copy Shareable Link</button>
      <button type="button" class="li-btn" id="cb-toolbar-reset">Reset Defaults</button>
    </div>
    <div class="li-toolbar-group">
      <button type="button" class="li-btn" id="cb-export-md">Copy Markdown</button>
      <button type="button" class="li-btn" id="cb-export-json">Export JSON</button>
      <button type="button" class="li-btn" id="cb-export-csv">Export CSV</button>
      <span class="li-status" id="cb-toolbar-status" aria-live="polite"></span>
    </div>
  </div>

</div>

The split preset starts with 12,000 tokens. Without resets or cheaper processing, that same workload costs **143.1M** equivalent tokens. The **153.1M** long-chat preset starts with a larger prompt and three tool servers. Savings use unrounded totals.

<noscript markdown="1">
<div class="admonition info">
<p class="admonition-title">Static Calibration Table (JavaScript Disabled)</p>
<p>The interactive SVG simulator requires JavaScript, but all five presets and their exact calibrated outcomes are summarized below.</p>
</div>

| Scenario | Workload Shape | Fresh Input Burn | I/O Ratio | Quota Impact | Structural Takeaway |
|---|---|---:|---:|---:|---|
| **Long Unbounded Chat (623 turns)** | 623 turns, 14.5k base + 3 MCP (+13.5k), 0.70k/turn growth, no checkpoints | `153.1M` | `408 : 1` | `2.55x weekly cap (255.1%)` | Quadratic history replay dominates; cutting reasoning `max → high` saves only ~8% |
| **11 agents using the same model** | 11 agents using the same model, 46 turns each, 2 MCP servers, 70 min burst | `18.7M` | `61 : 1` | `11% → 89.0%` 5h | `inherit` turns fan-out into an 11&times; multiplier; split lane keeps same burst under 35% |
| **Stale Quota Gauge (15m lag)** | 9 parallel agents, 50 turns/fork, 3 MCP servers, 15-min stale gauge (20 min) | `20.6M` | `76 : 1` | `12% → 97.8%` 5h | Crosses 90% Hard Hold at 19m while 15m lagged gauge still reads 25.4% |
| **Pre-Digested Brief vs Live Tool Loop** | 160 turns, 2 isolated zero-tool consultant calls (10k each) + cheap local execution vs live repo loop | `0.4M` vs `13.4M` | `140 : 1` (A) | `0.7%` vs `22.3%` wk | Isolating judgment into brief-only calls skips MCP/history replay (~30&times; leaner after early crossover) |
| **Guarded Reset + Cheap-Lane Split** | 623 turns, lean 12k base, 0 idle MCP, `120t / 6M` guard + 75% cheap-lane offload | `10.8M` eq. | `29 : 1` | `18.0%` weekly | **92.4% saved** against the matching 143.1M baseline (13.2&times; the split cost) |
</noscript>


---

## Model Equations & Calibration Notes

The simulator runs one deterministic equation set across all three views, with no hidden fudge factors per preset:

1. **Per-turn active context** on turn `k` (from `1` to `N`):

```text
B_eff = B_base + 4,500 * N_mcp
C_k   = B_eff + (k_session - 1) * growth_per_turn
```

Whenever a mechanical checkpoint fires (`turns_since_reset >= 120` or `session_fresh_input >= 6,000,000`), history resets to `B_eff + 1,500` tokens (representing a ~6,000-character `STATE.yaml` + `HANDOFF.md` brief).

2. **Frontier-equivalent fresh input** with prompt-cache hit rate `c`, parallel forks `M`, and cheap-lane offload fraction `u` (cheap lane weighted at `0.12x` frontier quota):

```text
F_k = C_k * (1 - c) * M * ((1 - u) + 0.12 * u)
```

3. **Quota and API cost conversion:**
   - **Weekly flat-rate window:** `600,000` fresh uncached input tokens ≈ `1%` weekly quota, scaled by reasoning effort `1 + (r - 20) / 100` (so stepping `max` 20% down to `high` 12% saves ~8%, matching the postmortem).
   - **Rolling 5-hour window:** `240,000` fresh uncached input tokens ≈ `1%` of the 5-hour window, with a dashed **90% Hard Hold Gate** where new forks stop and active workers wrap up.
   - **Pay-per-token API reference:** The KPI card also translates total frontier-equivalent fresh input tokens directly into an illustrative API dollar figure at **$3.00 per 1M input tokens** (typical mid-tier frontier API input pricing) so API users can read cash burn immediately.
   - **Telemetry lag:** The displayed gauge at minute `t` reads true cumulative burn from `max(0, t - L)` minutes earlier, exposing the blind-overshoot window.

!!! note "Honest calibration scope"
    The `600k = 1% weekly` and `240k = 1% 5h` rates reflect observed flat-rate coding subscriptions under fresh uncached input. Pay-per-token APIs and high prompt-cache hit ratios change the dollar slope; use the **Prompt Cache Hit Rate** slider under Advanced Parameters to test cached workloads directly.

## Further Reading

- [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md): raw measurements behind the 153.1M input tokens, 11-fork burn, and 20% MCP schema bloat.
- [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md): four-lane compute routing and 90% rolling window hold rules.
- [ProjectState](../workflows/projectstate.md): plain-file `STATE.yaml` and host-hook handoffs that survive session resets.

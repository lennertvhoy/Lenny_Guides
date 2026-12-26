---
title: What does a long chat cost?
description: Compare chat history with a short summary. Estimate input costs and see when several jobs would exhaust the same allowance.
---

# What does a long chat cost?

Here each question resends the whole chat. The estimate counts **fresh input tokens**, pieces of text the model can’t reuse from a stored copy. The price depends on the model and excludes replies.

**Quota demand** is the share of the allowance needed for all jobs. A delayed meter shows earlier usage. Check its timestamp before starting another job.

[Compare restart rules](#cb-app) for 623 turns with the same model and instructions. Start with no restarts. Then compare restarting every **120 turns** with restarting sooner at **6 million fresh tokens**. Which decisions must the summary keep?

Runs in your browser with JavaScript. No account or installation needed.

<div class="cb-wrap" id="cb-app" role="region" aria-label="Context-Burn and Quota-Trap Simulator">

  <div class="cb-presets-head">
    <span class="cb-section-eyebrow">Compare fresh input tokens</span>
    <span class="cb-preset-status" id="cb-preset-status" aria-live="polite">Preset: Long Unbounded Chat (623 turns)</span>
  </div>
  <div class="cb-ctrl cb-ctrl--wide">
    <div class="cb-ctrl-top">
      <span class="cb-ctrl-label">When should the chat restart?</span>
      <span class="cb-ctrl-hint">Each restart keeps a 1,500-token summary. The last option uses whichever limit comes first. Only the restart rule varies across these four estimates.</span>
    </div>
    <div class="cb-seg-group" role="group" aria-label="Checkpoint cadence">
      <button type="button" class="cb-seg-btn" data-cp="off" aria-pressed="true">Off (Unbounded)<span class="cb-estimate"></span></button>
      <button type="button" class="cb-seg-btn" data-cp="turns120" aria-pressed="false">120 turns<span class="cb-estimate"></span></button>
      <button type="button" class="cb-seg-btn" data-cp="tokens6m" aria-pressed="false">6M input tokens<span class="cb-estimate"></span></button>
      <button type="button" class="cb-seg-btn" data-cp="both" aria-pressed="false">120 turns or 6M tokens<span class="cb-estimate"></span></button>
    </div>
  </div>

  <p class="cb-ctrl-hint">Count text in tokens and cost in weighted units. One fresh token counts as 1 unit on the main model or 0.12 on the cheaper model. The example price is $3 per million units. Each scenario loads new settings.</p>

  <div class="cb-kpis" aria-live="polite">
    <div class="cb-kpi" id="cb-kpi-tokens" data-tone="danger">
      <span class="cb-kpi-label">Fresh input tokens</span>
      <span class="cb-kpi-val" id="cb-kpi-tokens-val">153.1M</span>
      <span class="cb-kpi-sub" id="cb-kpi-tokens-sub">153,071,100 weighted units</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-io" data-tone="danger">
      <span class="cb-kpi-label">Fresh input per output token</span>
      <span class="cb-kpi-val" id="cb-kpi-io-val">408 : 1</span>
      <span class="cb-kpi-sub" id="cb-kpi-io-sub">avg per turn · peak ctx</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-quota" data-tone="danger">
      <span class="cb-kpi-label">Projected quota &amp; input cost</span>
      <span class="cb-kpi-val" id="cb-kpi-quota-val">2.55&times; weekly cap</span>
      <span class="cb-kpi-sub" id="cb-kpi-quota-sub">255.1% weekly · $3 per million units</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-mult" data-tone="danger">
      <span class="cb-kpi-label">Weighted savings</span>
      <span class="cb-kpi-val" id="cb-kpi-mult-val">—</span>
      <span class="cb-kpi-sub" id="cb-kpi-mult-sub">unbounded monolith baseline</span>
    </div>
  </div>

  <div class="cb-diagnosis" id="cb-diagnosis" data-tone="danger" aria-live="polite">
    <span class="cb-diagnosis-tag">CHECKPOINT NOW</span>
    Enable JavaScript to inspect turn-by-turn burn curves, or use the calibrated comparison table below.
  </div>

  <p class="cb-ctrl-hint" style="margin: 0 0 0.65rem 0;">
    Try a handoff. “Keep the customer ID” loses the decision to preserve leading zeros. Would a new chat know that 007 must stay 007?
  </p>

  <strong class="li-heading">Try another scenario</strong>
  <div class="cb-presets" role="group" aria-label="Scenario presets">
    <button type="button" class="cb-preset-btn" data-preset="monolith" aria-pressed="true">
      <span class="cb-preset-title">Long Unbounded Chat (623 turns)</span>
      <span class="cb-preset-sub">153.1M input tokens · no resets</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="forks11" aria-pressed="false">
      <span class="cb-preset-title">11 agents using the same model</span>
      <span class="cb-preset-sub">11% → 89% in 70 minutes</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="lag9" aria-pressed="false">
      <span class="cb-preset-title">Stale Quota Gauge (15m lag)</span>
      <span class="cb-preset-sub">9 agents · start another job?</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="consultant" aria-pressed="false">
      <span class="cb-preset-title">Brief or direct access?</span>
      <span class="cb-preset-sub">Can an adviser spot missing evidence?</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="split" aria-pressed="false">
      <span class="cb-preset-title">Reset and use a cheaper model</span>
      <span class="cb-preset-sub">Shorter prompt · no tools · 75% at a discount</span>
    </button>
  </div>

  <div class="cb-chart-card">
    <div class="cb-chart-bar">
      <div class="cb-tabs" role="tablist" aria-label="Simulation chart mode">
        <button type="button" class="cb-tab-btn" role="tab" data-view="cumulative" aria-selected="true">Cumulative Burn &amp; Weekly %</button>
        <button type="button" class="cb-tab-btn" role="tab" data-view="fiveh" aria-selected="false">5h quota and meter delay</button>
        <button type="button" class="cb-tab-btn" role="tab" data-view="head2head" aria-selected="false">Brief vs direct access</button>
      </div>
      <div class="cb-legend" id="cb-legend"></div>
    </div>

    <div class="cb-svg-shell">
      <svg id="cb-svg" class="cb-svg" viewBox="0 0 680 270" role="img" aria-label="Dual-curve comparison of unbounded monolith token burn versus guarded plain-file checkpoint and split-lane burn"></svg>
      <div class="cb-tooltip" id="cb-tooltip" data-visible="false" aria-hidden="true"></div>
    </div>

    <div class="cb-h2h-bar" id="cb-fiveh-bar" hidden>
      <p class="cb-ctrl-hint">Check the time of the simulated reading. Would you start another job? Set the delay to zero. Does demand change?</p>
      <div class="cb-h2h-ctrls">
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Meter delay</span><span id="cb-val-lag-inline">0 min</span></span>
          <input class="cb-range" id="cb-in-lag-inline" type="range" min="0" max="20" step="1" value="0">
        </label>
      </div>
      <div id="cb-comparison" aria-live="polite"></div>
    </div>

    <div class="cb-h2h-bar" id="cb-h2h-bar" hidden>
      <p class="cb-ctrl-hint">Ask “Can the importer store customer IDs as numbers?” Give A a file containing 007 and 7. Tell B only that IDs contain digits. Record whether B asks for examples. If you send the missing evidence, add one call below. Time the preparation and check that both IDs survive.</p>
      <div class="cb-h2h-top">
        <span class="cb-h2h-title">Compare weighted costs</span>
        <button type="button" class="cb-pin-btn" id="cb-pin-a" aria-pressed="false" title="Freeze the current Curve A baseline so you can tweak parameters and compare against it">Pin Curve A</button>
      </div>
      <div class="cb-h2h-metrics" aria-live="polite">
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">A · Direct access</span>
          <span class="cb-h2h-v" id="cb-h2h-a">—</span>
        </div>
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">B · Brief</span>
          <span class="cb-h2h-v" id="cb-h2h-b">—</span>
        </div>
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">Weighted savings</span>
          <span class="cb-h2h-v" id="cb-h2h-save">—</span>
        </div>
        <div class="cb-h2h-stat" title="First turn where cumulative Live Loop burn overtakes the upfront brief + consultant calls">
          <span class="cb-h2h-k">First turn A costs more</span>
          <span class="cb-h2h-v" id="cb-h2h-cross">—</span>
        </div>
      </div>
      <div class="cb-h2h-ctrls">
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Calls to the adviser</span><span id="cb-val-consult-calls">2 calls</span></span>
          <input class="cb-range" id="cb-in-consult-calls" type="range" min="1" max="6" step="1" value="2">
        </label>
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Brief tokens per call</span><span id="cb-val-consult-brief">10.0k tok</span></span>
          <input class="cb-range" id="cb-in-consult-brief" type="range" min="4000" max="20000" step="1000" value="10000">
        </label>
      </div>
    </div>

    <div class="cb-chart-foot" id="cb-chart-foot">
      Use the arrow keys to inspect the chart.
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
      <span class="cb-ctrl-hint">Turns per chat. Each new question resends the history since the last reset.</span>
    </div>

    <div class="cb-ctrl">
      <div class="cb-ctrl-top">
        <label class="cb-ctrl-label" for="cb-in-mcp">MCP (Model Context Protocol) Servers Active</label>
        <span class="cb-ctrl-val" id="cb-val-mcp">3 (+13.5k)</span>
      </div>
      <input class="cb-range" id="cb-in-mcp" type="range" min="0" max="8" step="1" value="3">
      <span class="cb-ctrl-hint">Each connection adds 4,500 tokens describing the tools on every turn.</span>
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
        <label class="cb-ctrl-label" for="cb-in-offload">Share sent to the cheaper model</label>
        <span class="cb-ctrl-val" id="cb-val-offload">0% bulk</span>
      </div>
      <input class="cb-range" id="cb-in-offload" type="range" min="0" max="85" step="5" value="0">
      <span class="cb-ctrl-hint">Change only the share and watch the fresh token count.</span>
    </div>


  </div>

  <output class="li-result" id="cb-workload-result"></output>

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
          <span class="cb-ctrl-val" id="cb-val-thinking">20%</span>
        </div>
        <input class="cb-range" id="cb-in-thinking" type="range" min="6" max="25" step="1" value="20">
        <span class="cb-ctrl-hint">Compare 12% with the 20% baseline. This changes estimated quota only.</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-lag">Telemetry Meter Lag</label>
          <span class="cb-ctrl-val" id="cb-val-lag">0 min</span>
        </div>
        <input class="cb-range" id="cb-in-lag" type="range" min="0" max="20" step="1" value="0">
        <span class="cb-ctrl-hint">This delays the display only.</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-cache">Prompt Cache Hit Rate</label>
          <span class="cb-ctrl-val" id="cb-val-cache">0% cached</span>
        </div>
        <input class="cb-range" id="cb-in-cache" type="range" min="0" max="90" step="5" value="0">
        <span class="cb-ctrl-hint">Cached input costs zero in this example. Your provider may charge for it.</span>
      </div>
    </div>
  </details>

  <div class="cb-config-box">
    <div class="cb-config-head">
      <span class="cb-config-title">Your selected settings</span>
      <button type="button" class="cb-copy-btn" id="cb-copy-btn">Copy guard config</button>
    </div>
    <p class="cb-ctrl-hint" style="margin: 0 0 0.5rem 0;">This example needs a custom wrapper. Optional safeguards are comments. Savings use your selected settings before any pause.</p>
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

With the original prompt, a restart every 120 turns takes **43.37 million** fresh tokens. Adding the 6 million limit brings it to **38.21 million**. Choose the shorter interval only if the next chat can still tell 007 from 7. The split preset starts at 12,000 tokens without tool servers. Its baseline is **143.1 million** and its weighted saving is **92.4%**.

<noscript markdown="1">
<div class="admonition info">
<p class="admonition-title">Static Calibration Table (JavaScript Disabled)</p>
<p>Rounded estimates for the five scenarios.</p>
</div>

| Scenario | Fresh tokens | Weighted units | Fresh per output token | Quota demand |
|---|---:|---:|---:|---|
| Long chat, 623 turns | 153.07M | 153.07M | 408 | 255.1% weekly |
| 11 agents, 46 turns each | 18.72M | 18.72M | 61 | 11% → 89.0% in 70 minutes |
| 9 agents, 50 turns each | 20.59M | 20.59M | 76 | 12% → 97.8% in 20 minutes |
| Direct access / brief, 160 turns | 13.38M / 3.47M | 13.38M / 0.43M | 139 for A | 22.3% / 0.7% weekly |
| Resets and 75% on the cheaper model | 31.83M | 10.82M | 85 | 18.0% weekly |
</noscript>


---

## Model Equations & Calibration Notes

If each turn adds the same number of tokens and resends the full history, total input grows roughly with the square of the turn count.

The base prompt includes instructions and tool descriptions. Add 4,500 tokens per connected tool server. Count turns from one in each chat.

```text
B_eff = B_base + 4500 * N_mcp
C_k   = B_eff + handoff + (k_session - 1) * growth_per_turn
```

The first chat starts with zero handoff tokens. After a turn reaches either enabled limit, the next turn starts with the base prompt and a 1,500-token summary. The estimate excludes writing that summary. You could save the decisions in `STATE.yaml` and the next step in `HANDOFF.md`.

For each turn, multiply the text by the uncached fraction and number of agents. Then weight the share sent to a cheaper model. Here `c` is the cached fraction, `M` the agent count and `u` the cheaper share.

```text
fresh = C_k * (1 - c) * M
weighted = fresh * ((1 - u) + 0.12 * u)
```

**Quota.** On one observed plan, 600,000 units roughly correspond to 1% of the weekly allowance and 240,000 to 1% of the five-hour allowance. Multiply those percentages by `1 + (r - 20) / 100` for reasoning setting `r`. Going from 20 to 12 cuts projected quota by 8%. The example input price stays fixed and excludes replies. The input ratio assumes 602 output tokens per turn per agent.

**Meter delay.** No usage expires during the example. At minute `t` the meter shows demand at `max(0, t - delay)`. With nine agents, demand first passes 90% at minute 19 while the meter shows 25.4% from minute 4. The split comparison checks the next round for all agents before spending. A pause leaves the rest unfinished.

**Brief.** The adviser reads only your brief. Local work starts at up to 10,000 tokens, adds 55% of normal growth up to 22,000 extra tokens and restarts every 60 turns. It uses up to three workers. Check that the smaller team can still finish the same job.

## Further Reading

- [How repeated input and parallel jobs used up a shared allowance](../prompts/agent-failure-modes.md)
- [Choosing between local and cloud models](../local-ai/local-vs-cloud-routing.md)
- [ProjectState, a way to save decisions in plain files](../workflows/projectstate.md)

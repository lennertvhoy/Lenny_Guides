/* Context-Burn & Quota-Trap Simulator
 * Zero external dependencies. Vanilla JS + responsive inline SVG charts.
 * Calibrated against measured flat-rate coding subscription telemetry:
 *   - ~600,000 fresh uncached input tokens = 1% weekly quota window
 *   - ~240,000 fresh uncached input tokens = 1% rolling 5-hour quota window
 *   - 623-turn monolith: ~153.1M fresh input, 408:1 I/O ratio
 *   - 11 agents running the same model at once: 11% -> 89% 5h window in 70 minutes
 *   - 9 agents running the same model at once + 15m gauge lag: 12% -> 98% blind overshoot
 */
(function () {
  "use strict";

  var WEEKLY_TOKENS_PER_PCT = 600000;
  var FIVE_H_TOKENS_PER_PCT = 240000;
  var MCP_TOKENS_PER_SERVER = 4500;
  var HANDOFF_TOKENS = 1500; // ~6,000 chars STATE.yaml + HANDOFF.md brief
  var AVG_OUTPUT_TOKENS = 602; // calibrated so 153.1M / (623 * 602) = 408:1
  var CHEAP_LANE_WEIGHT = 0.12; // cheap bulk worker quota weight vs frontier
  var HARD_HOLD_PCT = 90;
  var CAUTION_PCT = 60;

  var PRESETS = {
    monolith: {
      label: "Long Unbounded Chat (623 turns)",
      turns: 623,
      basePrompt: 14500,
      mcpServers: 3,
      growthPerTurn: 700,
      thinkingPct: 20,
      forks: 1,
      checkpoint: "off",
      cheapOffload: 0,
      lagMin: 0,
      cacheHitPct: 0,
      startFiveH: 11,
      windowMin: 70,
      consultCalls: 2,
      consultBrief: 10000,
      view: "cumulative"
    },
    forks11: {
      label: "11 agents using the same model",
      turns: 46,
      basePrompt: 14500,
      mcpServers: 2,
      growthPerTurn: 600,
      thinkingPct: 20,
      forks: 11,
      checkpoint: "off",
      cheapOffload: 0,
      lagMin: 5,
      cacheHitPct: 0,
      startFiveH: 11,
      windowMin: 70,
      consultCalls: 2,
      consultBrief: 10000,
      view: "fiveh"
    },
    lag9: {
      label: "Stale Quota Gauge (15m lag)",
      turns: 50,
      basePrompt: 20000,
      mcpServers: 3,
      growthPerTurn: 500,
      thinkingPct: 20,
      forks: 9,
      checkpoint: "off",
      cheapOffload: 0,
      lagMin: 15,
      cacheHitPct: 0,
      startFiveH: 12,
      windowMin: 20,
      consultCalls: 2,
      consultBrief: 10000,
      view: "fiveh"
    },
    consultant: {
      label: "Brief or direct access?",
      turns: 160,
      basePrompt: 14500,
      mcpServers: 3,
      growthPerTurn: 700,
      thinkingPct: 20,
      forks: 1,
      checkpoint: "off",
      cheapOffload: 0,
      lagMin: 0,
      cacheHitPct: 0,
      startFiveH: 11,
      windowMin: 70,
      consultCalls: 2,
      consultBrief: 10000,
      view: "head2head"
    },
    split: {
      label: "Reset and use a cheaper model",
      turns: 623,
      basePrompt: 12000,
      mcpServers: 0,
      growthPerTurn: 700,
      thinkingPct: 20,
      forks: 1,
      checkpoint: "both",
      cheapOffload: 75,
      lagMin: 0,
      cacheHitPct: 0,
      startFiveH: 11,
      windowMin: 70,
      consultCalls: 2,
      consultBrief: 10000,
      view: "cumulative"
    }
  };

  function fmtTokens(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return (n / 1000).toFixed(1) + "k";
    return String(Math.round(n));
  }

  function fmtCompactTokens(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(n >= 10000000 ? 0 : 1) + "M";
    if (n >= 1000) return Math.round(n / 1000) + "k";
    return String(Math.round(n));
  }

  function fmtPct(v) {
    return v.toFixed(1) + "%";
  }

  function fmtWeeklyQuota(v) {
    if (v > 100) {
      return (v / 100).toFixed(2) + "× weekly";
    }
    return v.toFixed(1) + "% wk";
  }

  function thinkingTierLabel(pct) {
    if (pct < 20) return "below baseline";
    if (pct > 20) return "above baseline";
    return "baseline";
  }

  function effort(params) {
    return 1 + (params.thinkingPct - 20) / 100;
  }

  function runCurve(params) {
    var turns = Math.max(1, Math.round(params.turns));
    var mcpServers = Math.max(0, Math.round(params.mcpServers));
    var baseEff = Math.round(params.basePrompt) + mcpServers * MCP_TOKENS_PER_SERVER;
    var growth = params.growthPerTurn;
    var forks = Math.max(1, Math.round(params.forks));
    var checkpoint = params.checkpoint;
    var cheapOffload = params.cheapOffload;
    var cacheMult = 1 - params.cacheHitPct / 100;
    var thinkingMult = effort(params);
    var offloadMult = (1 - cheapOffload / 100) + (cheapOffload / 100) * CHEAP_LANE_WEIGHT;

    var cumRaw = 0;
    var cumWeighted = 0;
    var sessionTurns = 0;
    var sessionFresh = 0;
    var ctx = baseEff;
    var peakCtx = baseEff;
    var checkpointTurns = [];
    var points = [];

    for (var t = 1; t <= turns; t++) {
      var freshPerFork = ctx * cacheMult;
      var rawTurnTokens = freshPerFork * forks;
      var weightedTurnTokens = rawTurnTokens * offloadMult;

      cumRaw += rawTurnTokens;
      cumWeighted += weightedTurnTokens;
      sessionTurns += 1;
      sessionFresh += freshPerFork;

      if (ctx > peakCtx) peakCtx = ctx;

      var weeklyPct = (cumWeighted / WEEKLY_TOKENS_PER_PCT) * thinkingMult;
      var fiveHPct = (cumWeighted / FIVE_H_TOKENS_PER_PCT) * thinkingMult;

      points.push({
        turn: t,
        ctx: ctx,
        cumRaw: cumRaw,
        cumWeighted: cumWeighted,
        weeklyPct: weeklyPct,
        fiveHPct: fiveHPct
      });

      var hitTurnCap = (checkpoint === "turns120" || checkpoint === "both") && sessionTurns >= 120;
      var hitTokenCap = (checkpoint === "tokens6m" || checkpoint === "both") && sessionFresh >= 6000000;

      if (t < turns && (hitTurnCap || hitTokenCap)) {
        checkpointTurns.push({
          turn: t,
          reason: hitTokenCap && !hitTurnCap ? "6M" : (hitTurnCap && !hitTokenCap ? "120t" : "CP"),
          cumWeighted: cumWeighted,
          weeklyPct: weeklyPct
        });
        ctx = baseEff + HANDOFF_TOKENS;
        sessionTurns = 0;
        sessionFresh = 0;
      } else {
        ctx += growth;
      }
    }

    var totalOutput = turns * forks * AVG_OUTPUT_TOKENS;
    var ioRatio = totalOutput > 0 ? cumRaw / totalOutput : 0;
    var finalPt = points[points.length - 1];

    return {
      points: points,
      checkpointTurns: checkpointTurns,
      totalRaw: cumRaw,
      totalWeighted: cumWeighted,
      weeklyPct: finalPt ? finalPt.weeklyPct : 0,
      fiveHBurnPct: finalPt ? finalPt.fiveHPct : 0,
      ioRatio: ioRatio,
      avgInputPerTurn: turns > 0 ? cumRaw / (turns * forks) : 0,
      peakCtx: peakCtx,
      baseEff: baseEff
    };
  }

  function runConsultantCurve(params) {
    // Curve B: Pre-digested brief + isolated zero-tool frontier consultant calls
    // + local cheap-lane execution & deterministic verification.
    var turns = Math.max(1, Math.round(params.turns));
    var forks = Math.max(1, Math.round(params.forks));
    var consultCalls = Math.max(1, Math.round(params.consultCalls || 2));
    var consultBrief = Math.max(2000, Math.round(params.consultBrief || 10000));
    var cacheMult = 1 - (params.cacheHitPct || 0) / 100;
    var thinkingMult = effort(params);

    // Schedule consultant calls evenly across the task (Turn 1, midpoints, near-end)
    var callTurns = {};
    for (var c = 0; c < consultCalls; c++) {
      var ct = c === 0 ? 1 : Math.min(turns, Math.max(2, Math.round(((c) / consultCalls) * turns)));
      callTurns[ct] = (callTurns[ct] || 0) + 1;
    }

    // Upfront local pre-digest cost (repo read + brief synthesis on cheap lane)
    var preDigestFrontierEq = 45000 * CHEAP_LANE_WEIGHT;
    var localBase = Math.min(10000, Math.round(params.basePrompt || 12000));
    var localCtx = localBase;
    var sessionTurns = 0;
    var cumWeighted = preDigestFrontierEq;
    var cumRaw = 45000;
    var points = [];

    for (var t = 1; t <= turns; t++) {
      // Zero-tool consultant call(s) on this turn: brief input, zero MCP/tool schema replay
      if (callTurns[t]) {
        cumRaw += callTurns[t] * consultBrief;
        cumWeighted += callTurns[t] * consultBrief;
      }
      // Local cheap-lane edit/test execution + deterministic verification
      var localStep = localCtx * cacheMult * Math.min(forks, 3);
      cumRaw += localStep;
      cumWeighted += localStep * CHEAP_LANE_WEIGHT;
      sessionTurns += 1;

      var weeklyPct = (cumWeighted / WEEKLY_TOKENS_PER_PCT) * thinkingMult;
      points.push({
        turn: t,
        ctx: localCtx,
        cumRaw: cumRaw,
        cumWeighted: cumWeighted,
        weeklyPct: weeklyPct,
        hadConsult: Boolean(callTurns[t])
      });

      if (sessionTurns >= 60) {
        localCtx = localBase + HANDOFF_TOKENS;
        sessionTurns = 0;
      } else {
        localCtx = Math.min(localBase + 22000, localCtx + Math.round((params.growthPerTurn || 700) * 0.55));
      }
    }

    var finalPt = points[points.length - 1];
    return {
      points: points,
      totalRaw: cumRaw,
      totalWeighted: cumWeighted,
      weeklyPct: finalPt ? finalPt.weeklyPct : 0,
      consultCalls: consultCalls,
      consultBrief: consultBrief
    };
  }

  function simulateAll(state) {
    var hasUserGuards = state.checkpoint !== "off" || state.cheapOffload > 0;

    var monolith = runCurve(Object.assign({}, state, { checkpoint: "off", cheapOffload: 0 }));
    // In the first experiment change only when the chat restarts.
    var guarded = runCurve(Object.assign({}, state, {
      checkpoint: hasUserGuards ? state.checkpoint : "both"
    }));
    var active = hasUserGuards ? guarded : monolith;

    // Separate five-hour comparison. Keep every job, even beyond three agents.
    var duration = state.windowMin;
    var startQ = state.startFiveH;
    var activeSeries = [];
    var laggedSeries = [];
    var safeSeries = [];
    var split = { mcpServers: 0, checkpoint: "both", cheapOffload: 75 };
    var safeCurve = runCurve(Object.assign({}, state, split));
    var budget = (HARD_HOLD_PCT - startQ) * FIVE_H_TOKENS_PER_PCT / effort(state);
    // Each round advances every agent once. Admit only complete rounds.
    var blocked = safeCurve.points.findIndex(function (p) {
      return p.cumWeighted > budget + 1e-6;
    });
    var completed = blocked === -1 ? state.turns : blocked;
    var allowed = completed ? safeCurve.points[completed - 1].cumWeighted : 0;
    var comparison = {
      settings: split,
      budgetWeighted: budget,
      demandWeighted: safeCurve.totalWeighted,
      demandPct: startQ + safeCurve.fiveHBurnPct,
      allowedWeighted: allowed,
      deferredWeighted: safeCurve.totalWeighted - allowed,
      completedTurns: completed * state.forks,
      deferredTurns: (state.turns - completed) * state.forks,
      unfinishedJobs: blocked === -1 ? 0 : state.forks,
      pauseMin: null,
      completionMin: blocked === -1 ? duration : null
    };

    var holdCrossMin = null;
    var holdCrossLaggedVal = null;
    var lockoutMin = null;

    for (var m = 0; m <= duration; m++) {
      var frac = duration > 0 ? m / duration : 1;
      var idx = Math.min(active.points.length - 1, Math.floor(frac * (active.points.length - 1)));
      var burnActual = m === 0 ? 0 : active.points[idx].fiveHPct;
      var actualQ = startQ + burnActual;

      var rounds = m === 0 ? 0 : idx + 1;
      if (rounds > completed && comparison.pauseMin === null) comparison.pauseMin = m;
      var accepted = Math.min(rounds, completed);
      var safeQ = startQ + (accepted ? safeCurve.points[accepted - 1].fiveHPct : 0);

      activeSeries.push({ min: m, pct: actualQ });
      safeSeries.push({ min: m, pct: safeQ, demandPct: startQ + (rounds ? safeCurve.points[idx].fiveHPct : 0) });
    }

    var lagRounded = Math.max(0, Math.round(state.lagMin));
    for (var j = 0; j <= duration; j++) {
      var lagIdx = Math.max(0, j - lagRounded);
      var laggedVal = activeSeries[lagIdx].pct;
      laggedSeries.push({ min: j, pct: laggedVal });

      if (holdCrossMin === null && activeSeries[j].pct >= HARD_HOLD_PCT) {
        holdCrossMin = j;
        holdCrossLaggedVal = laggedVal;
      }
      if (lockoutMin === null && activeSeries[j].pct >= 100) {
        lockoutMin = j;
      }
    }

    var endFiveH = activeSeries[activeSeries.length - 1].pct;
    var endLaggedFiveH = laggedSeries[laggedSeries.length - 1].pct;
    var endSafeFiveH = safeSeries[safeSeries.length - 1].pct;

    var savingsPct = monolith.totalWeighted > 0
      ? Math.max(0, (1 - guarded.totalWeighted / monolith.totalWeighted) * 100)
      : 0;
    var costMultiplier = guarded.totalWeighted > 0
      ? monolith.totalWeighted / guarded.totalWeighted
      : 1;

    var consultant = runConsultantCurve(state);

    return {
      hasUserGuards: hasUserGuards,
      monolith: monolith,
      guarded: guarded,
      active: active,
      consultant: consultant,
      savingsPct: savingsPct,
      costMultiplier: costMultiplier,
      fiveH: {
        duration: duration,
        startQ: startQ,
        activeSeries: activeSeries,
        laggedSeries: laggedSeries,
        safeSeries: safeSeries,
        comparison: comparison,
        endFiveH: endFiveH,
        endLaggedFiveH: endLaggedFiveH,
        endSafeFiveH: endSafeFiveH,
        holdCrossMin: holdCrossMin,
        holdCrossLaggedVal: holdCrossLaggedVal,
        lockoutMin: lockoutMin
      }
    };
  }

  function svgEl(tag, attrs, text) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    if (attrs) {
      var keys = Object.keys(attrs);
      for (var i = 0; i < keys.length; i++) {
        el.setAttribute(keys[i], String(attrs[keys[i]]));
      }
    }
    if (text !== undefined && text !== null) {
      el.textContent = String(text);
    }
    return el;
  }

  function buildPolylinePath(pts) {
    if (!pts.length) return "";
    var parts = ["M " + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1)];
    for (var i = 1; i < pts.length; i++) {
      parts.push("L " + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1));
    }
    return parts.join(" ");
  }

  function sampleIndices(len, maxPts) {
    if (len <= maxPts) {
      var all = [];
      for (var i = 0; i < len; i++) all.push(i);
      return all;
    }
    var out = [];
    for (var j = 0; j < maxPts; j++) {
      out.push(Math.round((j / (maxPts - 1)) * (len - 1)));
    }
    return out;
  }

  // Keep the chart and its pointer coordinates in the same units on phones.
  function chartWidth(svg) {
    var width = Math.min(680, Math.max(260, svg.clientWidth || 680));
    svg.setAttribute("viewBox", "0 0 " + width + " 270");
    return width;
  }

  function renderCumulativeChart(svg, sim, state) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    var W = chartWidth(svg);
    var compact = W < 500;
    var H = 270;
    var pad = { top: 31, right: 56, bottom: 43, left: 56 };
    var plotW = W - pad.left - pad.right;
    var plotH = H - pad.top - pad.bottom;

    var maxWeekly = Math.max(
      105,
      sim.monolith.weeklyPct * 1.08,
      sim.guarded.weeklyPct * 1.08
    );
    var niceStep = maxWeekly > 220 ? 50 : (maxWeekly > 110 ? 25 : 20);
    var yMaxPct = Math.ceil(maxWeekly / niceStep) * niceStep;

    var totalTurns = Math.max(1, Math.round(state.turns));

    function xForTurn(t) {
      if (totalTurns <= 1) return pad.left;
      return pad.left + ((t - 1) / (totalTurns - 1)) * plotW;
    }

    function yForPct(pct) {
      return pad.top + plotH - (Math.min(pct, yMaxPct) / yMaxPct) * plotH;
    }

    // Danger zone above 90% weekly hold gate
    if (HARD_HOLD_PCT < yMaxPct) {
      var yHold = yForPct(HARD_HOLD_PCT);
      svg.appendChild(svgEl("rect", {
        x: pad.left,
        y: pad.top,
        width: plotW,
        height: Math.max(0, yHold - pad.top),
        fill: "var(--cb-danger-tint)"
      }));
    }

    // Horizontal grid lines + dual Y-axis labels (Left: Tokens, Right: Weekly %)
    var ticks = 4;
    for (var g = 0; g <= ticks; g++) {
      var pctVal = (yMaxPct / ticks) * g;
      var yPos = yForPct(pctVal);
      svg.appendChild(svgEl("line", {
        x1: pad.left,
        y1: yPos.toFixed(1),
        x2: pad.left + plotW,
        y2: yPos.toFixed(1),
        stroke: "var(--cb-grid)",
        "stroke-width": 1
      }));
      var tokVal = pctVal * WEEKLY_TOKENS_PER_PCT / effort(state);
      svg.appendChild(svgEl("text", {
        x: pad.left - 8,
        y: (yPos + 3.5).toFixed(1),
        "text-anchor": "end",
        "font-size": 12,
        fill: "var(--cb-axis)"
      }, fmtCompactTokens(tokVal)));
      svg.appendChild(svgEl("text", {
        x: pad.left + plotW + 8,
        y: (yPos + 3.5).toFixed(1),
        "text-anchor": "start",
        "font-size": 12,
        fill: "var(--cb-axis)"
      }, Math.round(pctVal) + "%"));
    }

    // X-axis ticks (Turns)
    var xTicks = compact ? 2 : 5;
    for (var xi = 0; xi <= xTicks; xi++) {
      var tVal = Math.max(1, Math.round(1 + ((totalTurns - 1) * xi) / xTicks));
      var xPos = xForTurn(tVal);
      svg.appendChild(svgEl("line", {
        x1: xPos.toFixed(1),
        y1: pad.top + plotH,
        x2: xPos.toFixed(1),
        y2: pad.top + plotH + 4,
        stroke: "var(--cb-axis)",
        "stroke-width": 1
      }));
      svg.appendChild(svgEl("text", {
        x: xPos.toFixed(1),
        y: pad.top + plotH + 22,
        "text-anchor": "middle",
        "font-size": 12,
        fill: "var(--cb-axis)"
      }, "T" + tVal));
    }

    // Axis titles
    svg.appendChild(svgEl("text", {
      x: pad.left,
      y: 12,
      "text-anchor": "start",
      "font-size": 11,
      "font-weight": 700,
      fill: "var(--cb-axis)"
    }, compact ? "Weighted" : "WEIGHTED INPUT UNITS"));

    svg.appendChild(svgEl("text", {
      x: pad.left + plotW,
      y: 12,
      "text-anchor": "end",
      "font-size": 11,
      "font-weight": 700,
      fill: "var(--cb-axis)"
    }, compact ? "Weekly %" : "WEEKLY DEMAND (%)"));

    svg.appendChild(svgEl("text", {
      x: pad.left + plotW / 2,
      y: H - 3,
      "text-anchor": "middle",
      "font-size": 11,
      fill: "var(--cb-axis)"
    }, compact ? "Turn · tap to inspect" : "Session Turn Index (hover or tap chart to inspect)"));

    // 60% Caution & 90% Hard Hold reference lines
    if (CAUTION_PCT < yMaxPct) {
      var yCaution = yForPct(CAUTION_PCT);
      svg.appendChild(svgEl("line", {
        x1: pad.left,
        y1: yCaution.toFixed(1),
        x2: pad.left + plotW,
        y2: yCaution.toFixed(1),
        stroke: "var(--cb-warn)",
        "stroke-width": 1,
        "stroke-dasharray": "3 4",
        opacity: 0.75
      }));
    }

    if (HARD_HOLD_PCT < yMaxPct) {
      var yGate = yForPct(HARD_HOLD_PCT);
      svg.appendChild(svgEl("line", {
        x1: pad.left,
        y1: yGate.toFixed(1),
        x2: pad.left + plotW,
        y2: yGate.toFixed(1),
        stroke: "var(--cb-accent)",
        "stroke-width": 1.4,
        "stroke-dasharray": "6 4"
      }));
      svg.appendChild(svgEl("text", {
        x: pad.left + 6,
        y: (yGate - 4).toFixed(1),
        "font-size": 11,
        "font-weight": 700,
        fill: "var(--cb-accent)"
      }, compact ? "90%" : "90% WARNING"));
    }

    // Build sampled coordinates for both curves
    var idxs = sampleIndices(sim.monolith.points.length, 140);
    var monoCoords = [];
    var guardCoords = [];
    for (var s = 0; s < idxs.length; s++) {
      var mp = sim.monolith.points[idxs[s]];
      var gp = sim.guarded.points[idxs[s]];
      monoCoords.push([xForTurn(mp.turn), yForPct(mp.weeklyPct)]);
      guardCoords.push([xForTurn(gp.turn), yForPct(gp.weeklyPct)]);
    }

    // Subtle shaded savings band between monolith and guarded
    var bandParts = [];
    for (var b1 = 0; b1 < monoCoords.length; b1++) {
      bandParts.push((b1 === 0 ? "M " : "L ") + monoCoords[b1][0].toFixed(1) + " " + monoCoords[b1][1].toFixed(1));
    }
    for (var b2 = guardCoords.length - 1; b2 >= 0; b2--) {
      bandParts.push("L " + guardCoords[b2][0].toFixed(1) + " " + guardCoords[b2][1].toFixed(1));
    }
    bandParts.push("Z");
    svg.appendChild(svgEl("path", {
      d: bandParts.join(" "),
      fill: "var(--cb-good-tint)",
      opacity: 0.45
    }));

    // Checkpoint tick markers along guarded curve
    var cps = sim.guarded.checkpointTurns;
    var maxMarkers = 8;
    var stride = cps.length > maxMarkers ? Math.ceil(cps.length / maxMarkers) : 1;
    for (var c = 0; c < cps.length; c += stride) {
      var cp = cps[c];
      var cx = xForTurn(cp.turn);
      var cy = yForPct(cp.weeklyPct);
      svg.appendChild(svgEl("line", {
        x1: cx.toFixed(1),
        y1: cy.toFixed(1),
        x2: cx.toFixed(1),
        y2: (pad.top + plotH).toFixed(1),
        stroke: "var(--cb-good)",
        "stroke-width": 1,
        "stroke-dasharray": "2 3",
        opacity: 0.55
      }));
      svg.appendChild(svgEl("circle", {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r: 3,
        fill: "var(--cb-good)"
      }));
    }

    // Monolith curve (solid if active, dashed if user turned guards on)
    svg.appendChild(svgEl("path", {
      d: buildPolylinePath(monoCoords),
      fill: "none",
      stroke: "var(--cb-danger)",
      "stroke-width": sim.hasUserGuards ? 2 : 2.6,
      "stroke-dasharray": sim.hasUserGuards ? "6 4" : "none"
    }));

    // Guarded curve (solid emerald/gold if active, slightly thinner if reference)
    svg.appendChild(svgEl("path", {
      d: buildPolylinePath(guardCoords),
      fill: "none",
      stroke: "var(--cb-good)",
      "stroke-width": sim.hasUserGuards ? 2.6 : 2.1
    }));

    // End-of-curve value labels
    var lastMono = monoCoords[monoCoords.length - 1];
    var lastGuard = guardCoords[guardCoords.length - 1];
    svg.appendChild(svgEl("circle", {
      cx: lastMono[0].toFixed(1),
      cy: lastMono[1].toFixed(1),
      r: 3.8,
      fill: "var(--cb-danger)"
    }));
    svg.appendChild(svgEl("circle", {
      cx: lastGuard[0].toFixed(1),
      cy: lastGuard[1].toFixed(1),
      r: 3.8,
      fill: "var(--cb-good)"
    }));

    // Crosshair group for interactive inspection
    var hoverLine = svgEl("line", {
      x1: pad.left,
      y1: pad.top,
      x2: pad.left,
      y2: pad.top + plotH,
      stroke: "var(--cb-fg-muted)",
      "stroke-width": 1,
      "stroke-dasharray": "2 2",
      visibility: "hidden"
    });
    var hoverDotM = svgEl("circle", { r: 4.5, fill: "var(--cb-danger)", stroke: "var(--cb-bg)", "stroke-width": 1.5, visibility: "hidden" });
    var hoverDotG = svgEl("circle", { r: 4.5, fill: "var(--cb-good)", stroke: "var(--cb-bg)", "stroke-width": 1.5, visibility: "hidden" });
    svg.appendChild(hoverLine);
    svg.appendChild(hoverDotM);
    svg.appendChild(hoverDotG);

    // Axis frame
    svg.appendChild(svgEl("line", {
      x1: pad.left,
      y1: pad.top + plotH,
      x2: pad.left + plotW,
      y2: pad.top + plotH,
      stroke: "var(--cb-border)",
      "stroke-width": 1.2
    }));

    return {
      pad: pad,
      plotW: plotW,
      plotH: plotH,
      W: W,
      inspectAtNorm: function (norm) {
        var idx = Math.max(0, Math.min(sim.monolith.points.length - 1, Math.round(norm * (sim.monolith.points.length - 1))));
        var mp = sim.monolith.points[idx];
        var gp = sim.guarded.points[idx];
        var x = xForTurn(mp.turn);
        var ym = yForPct(mp.weeklyPct);
        var yg = yForPct(gp.weeklyPct);

        hoverLine.setAttribute("x1", x.toFixed(1));
        hoverLine.setAttribute("x2", x.toFixed(1));
        hoverLine.setAttribute("visibility", "visible");
        hoverDotM.setAttribute("cx", x.toFixed(1));
        hoverDotM.setAttribute("cy", ym.toFixed(1));
        hoverDotM.setAttribute("visibility", "visible");
        hoverDotG.setAttribute("cx", x.toFixed(1));
        hoverDotG.setAttribute("cy", yg.toFixed(1));
        hoverDotG.setAttribute("visibility", "visible");

        return {
          xNorm: norm,
          lines: [
            "Turn " + mp.turn + " of " + totalTurns,
            "Baseline · " + fmtTokens(mp.cumRaw) + " fresh · " + fmtTokens(mp.cumWeighted) + " weighted" + " (" + mp.weeklyPct.toFixed(1) + "% wk | prompt " + fmtTokens(mp.ctx) + ")",
            (sim.hasUserGuards ? "Your settings · " : "Reset only · ") + fmtTokens(gp.cumRaw) + " fresh · " + fmtTokens(gp.cumWeighted) + " weighted" + " (" + gp.weeklyPct.toFixed(1) + "% wk | prompt " + fmtTokens(gp.ctx) + ")"
          ]
        };
      },
      clearInspect: function () {
        hoverLine.setAttribute("visibility", "hidden");
        hoverDotM.setAttribute("visibility", "hidden");
        hoverDotG.setAttribute("visibility", "hidden");
      }
    };
  }

  function renderFiveHourChart(svg, sim, state) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    var W = chartWidth(svg);
    var compact = W < 500;
    var H = 270;
    var pad = { top: 31, right: 52, bottom: 43, left: 52 };
    var plotW = W - pad.left - pad.right;
    var plotH = H - pad.top - pad.bottom;

    var fh = sim.fiveH;
    var duration = fh.duration;
    var yMax = Math.max(110, Math.ceil((Math.max(fh.endFiveH, fh.comparison.demandPct) * 1.08) / 20) * 20);

    function xForMin(m) {
      return pad.left + (duration > 0 ? (m / duration) * plotW : 0);
    }

    function yForPct(p) {
      return pad.top + plotH - (Math.min(p, yMax) / yMax) * plotH;
    }

    // Danger zone >= 90%
    var yHold = yForPct(HARD_HOLD_PCT);
    svg.appendChild(svgEl("rect", {
      x: pad.left,
      y: pad.top,
      width: plotW,
      height: Math.max(0, yHold - pad.top),
      fill: "var(--cb-danger-tint)"
    }));

    // Grid lines
    var ticks = [0, 25, 50, 75, 100];
    if (yMax > 120) {
      ticks = [0, Math.round(yMax * 0.25), Math.round(yMax * 0.5), Math.round(yMax * 0.75), yMax];
    }
    for (var i = 0; i < ticks.length; i++) {
      var v = ticks[i];
      if (v > yMax) continue;
      var y = yForPct(v);
      svg.appendChild(svgEl("line", {
        x1: pad.left,
        y1: y.toFixed(1),
        x2: pad.left + plotW,
        y2: y.toFixed(1),
        stroke: "var(--cb-grid)",
        "stroke-width": 1
      }));
      svg.appendChild(svgEl("text", {
        x: pad.left - 8,
        y: (y + 3.5).toFixed(1),
        "text-anchor": "end",
        "font-size": 12,
        fill: "var(--cb-axis)"
      }, v + "%"));
    }

    // X-axis ticks (Minutes)
    var xSteps = compact ? 2 : 4;
    for (var xi = 0; xi <= xSteps; xi++) {
      var mVal = Math.round((duration * xi) / xSteps);
      var xPos = xForMin(mVal);
      svg.appendChild(svgEl("line", {
        x1: xPos.toFixed(1),
        y1: pad.top + plotH,
        x2: xPos.toFixed(1),
        y2: pad.top + plotH + 4,
        stroke: "var(--cb-axis)",
        "stroke-width": 1
      }));
      svg.appendChild(svgEl("text", {
        x: xPos.toFixed(1),
        y: pad.top + plotH + 22,
        "text-anchor": "middle",
        "font-size": 12,
        fill: "var(--cb-axis)"
      }, mVal + "m"));
    }

    svg.appendChild(svgEl("text", {
      x: pad.left,
      y: 12,
      "text-anchor": "start",
      "font-size": 11,
      "font-weight": 700,
      fill: "var(--cb-axis)"
    }, compact ? "5h quota" : "5-HOUR ROLLING QUOTA WINDOW (%)"));

    var forksRounded = Math.max(1, Math.round(state.forks));
    var lagRounded = Math.max(0, Math.round(state.lagMin));

    svg.appendChild(svgEl("text", {
      x: pad.left + plotW,
      y: 12,
      "text-anchor": "end",
      "font-size": 11,
      "font-weight": 700,
      fill: "var(--cb-axis)"
    }, compact ? lagRounded + "m lag" : forksRounded + " AGENT" + (forksRounded > 1 ? "S" : "") + " · " + lagRounded + "m METER LAG"));

    svg.appendChild(svgEl("text", {
      x: pad.left + plotW / 2,
      y: H - 3,
      "text-anchor": "middle",
      "font-size": 11,
      fill: "var(--cb-axis)"
    }, compact ? "Minutes · tap to inspect" : "Elapsed Minutes (hover or tap chart to inspect lag gap)"));

    // 90% Hard Hold line + 100% Lockout line
    svg.appendChild(svgEl("line", {
      x1: pad.left,
      y1: yHold.toFixed(1),
      x2: pad.left + plotW,
      y2: yHold.toFixed(1),
      stroke: "var(--cb-accent)",
      "stroke-width": 1.4,
      "stroke-dasharray": "6 4"
    }));
    svg.appendChild(svgEl("text", {
      x: pad.left + 6,
      y: (yHold - 4).toFixed(1),
      "font-size": 11,
      "font-weight": 700,
      fill: "var(--cb-accent)"
    }, compact ? "90%" : "90% SPLIT LIMIT"));

    if (100 <= yMax) {
      var yLock = yForPct(100);
      svg.appendChild(svgEl("line", {
        x1: pad.left,
        y1: yLock.toFixed(1),
        x2: pad.left + plotW,
        y2: yLock.toFixed(1),
        stroke: "var(--cb-danger)",
        "stroke-width": 1,
        "stroke-dasharray": "2 3",
        opacity: 0.7
      }));
    }

    var actualCoords = [];
    var lagCoords = [];
    var safeCoords = [];
    for (var k = 0; k <= duration; k++) {
      actualCoords.push([xForMin(k), yForPct(fh.activeSeries[k].pct)]);
      lagCoords.push([xForMin(k), yForPct(fh.laggedSeries[k].pct)]);
      safeCoords.push([xForMin(k), yForPct(fh.safeSeries[k].pct)]);
    }

    // Blind-lag shaded polygon between true burn and lagged gauge
    if (lagRounded > 0) {
      var poly = [];
      for (var p1 = 0; p1 < actualCoords.length; p1++) {
        poly.push((p1 === 0 ? "M " : "L ") + actualCoords[p1][0].toFixed(1) + " " + actualCoords[p1][1].toFixed(1));
      }
      for (var p2 = lagCoords.length - 1; p2 >= 0; p2--) {
        poly.push("L " + lagCoords[p2][0].toFixed(1) + " " + lagCoords[p2][1].toFixed(1));
      }
      poly.push("Z");
      svg.appendChild(svgEl("path", {
        d: poly.join(" "),
        fill: "var(--cb-warn-tint)",
        opacity: 0.75
      }));
    }

    // After a pause the dotted line continues to show outstanding demand.
    if (fh.comparison.pauseMin !== null) {
      svg.appendChild(svgEl("path", {
        d: buildPolylinePath(fh.safeSeries.map(function (p) {
          return [xForMin(p.min), yForPct(p.demandPct)];
        })),
        fill: "none", stroke: "var(--cb-good)", "stroke-width": 2, "stroke-dasharray": "2 4"
      }));
    }
    svg.appendChild(svgEl("path", {
      d: buildPolylinePath(safeCoords),
      fill: "none",
      stroke: "var(--cb-good)",
      "stroke-width": 2.3
    }));

    // Lagged provider gauge (dashed amber)
    if (lagRounded > 0) {
      svg.appendChild(svgEl("path", {
        d: buildPolylinePath(lagCoords),
        fill: "none",
        stroke: "var(--cb-warn)",
        "stroke-width": 2,
        "stroke-dasharray": "5 4"
      }));
    }

    // Projected 5h demand (solid danger)
    svg.appendChild(svgEl("path", {
      d: buildPolylinePath(actualCoords),
      fill: "none",
      stroke: "var(--cb-danger)",
      "stroke-width": 2.6
    }));

    // Callout marker where true quota crosses 90% Hard Hold
    if (fh.holdCrossMin !== null) {
      var cx = xForMin(fh.holdCrossMin);
      var cy = yForPct(fh.activeSeries[fh.holdCrossMin].pct);
      svg.appendChild(svgEl("circle", {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r: 4.5,
        fill: "var(--cb-danger)",
        stroke: "var(--cb-bg)",
        "stroke-width": 1.5
      }));
      var calloutX = Math.min(pad.left + plotW - 10, Math.max(pad.left + (compact ? 45 : 202), cx - 6));
      var noteText = lagRounded > 0
        ? "90% at " + fh.holdCrossMin + "m (meter " + fh.holdCrossLaggedVal.toFixed(1) + "%)"
        : "Crosses 90% @ " + fh.holdCrossMin + "m";
      svg.appendChild(svgEl("text", {
        x: calloutX.toFixed(1),
        y: Math.max(pad.top + 12, cy - 23).toFixed(1),
        "text-anchor": "end",
        "font-size": 11,
        "font-weight": 700,
        fill: "var(--cb-danger)"
      }, compact ? fh.holdCrossMin + "m" : noteText));
    }

    // Crosshair
    var hoverLine = svgEl("line", {
      x1: pad.left,
      y1: pad.top,
      x2: pad.left,
      y2: pad.top + plotH,
      stroke: "var(--cb-fg-muted)",
      "stroke-width": 1,
      "stroke-dasharray": "2 2",
      visibility: "hidden"
    });
    var hoverDotA = svgEl("circle", { r: 4.5, fill: "var(--cb-danger)", stroke: "var(--cb-bg)", "stroke-width": 1.5, visibility: "hidden" });
    var hoverDotL = svgEl("circle", { r: 4, fill: "var(--cb-warn)", stroke: "var(--cb-bg)", "stroke-width": 1.5, visibility: "hidden" });
    var hoverDotS = svgEl("circle", { r: 4, fill: "var(--cb-good)", stroke: "var(--cb-bg)", "stroke-width": 1.5, visibility: "hidden" });
    svg.appendChild(hoverLine);
    svg.appendChild(hoverDotA);
    svg.appendChild(hoverDotL);
    svg.appendChild(hoverDotS);

    svg.appendChild(svgEl("line", {
      x1: pad.left,
      y1: pad.top + plotH,
      x2: pad.left + plotW,
      y2: pad.top + plotH,
      stroke: "var(--cb-border)",
      "stroke-width": 1.2
    }));

    return {
      pad: pad,
      plotW: plotW,
      plotH: plotH,
      W: W,
      inspectAtNorm: function (norm) {
        var m = Math.max(0, Math.min(duration, Math.round(norm * duration)));
        var aPt = fh.activeSeries[m];
        var lPt = fh.laggedSeries[m];
        var sPt = fh.safeSeries[m];
        var x = xForMin(m);

        hoverLine.setAttribute("x1", x.toFixed(1));
        hoverLine.setAttribute("x2", x.toFixed(1));
        hoverLine.setAttribute("visibility", "visible");

        hoverDotA.setAttribute("cx", x.toFixed(1));
        hoverDotA.setAttribute("cy", yForPct(aPt.pct).toFixed(1));
        hoverDotA.setAttribute("visibility", "visible");

        hoverDotS.setAttribute("cx", x.toFixed(1));
        hoverDotS.setAttribute("cy", yForPct(sPt.pct).toFixed(1));
        hoverDotS.setAttribute("visibility", "visible");

        var lines = [
          "Minute " + m + " of " + duration,
          "Simulated demand: " + aPt.pct.toFixed(1) + "%"
        ];

        if (lagRounded > 0) {
          hoverDotL.setAttribute("cx", x.toFixed(1));
          hoverDotL.setAttribute("cy", yForPct(lPt.pct).toFixed(1));
          hoverDotL.setAttribute("visibility", "visible");
          lines.push("Simulated meter (-" + lagRounded + "m): " + lPt.pct.toFixed(1) + "% (blind gap " + (aPt.pct - lPt.pct).toFixed(1) + " pts)");
        } else {
          lines.push("Simulated meter " + fmtPct(aPt.pct) + " (no delay)");
          hoverDotL.setAttribute("visibility", "hidden");
        }
        lines.push("Split demand " + fmtPct(sPt.demandPct) + " · allowed " + fmtPct(sPt.pct));

        return { xNorm: norm, lines: lines };
      },
      clearInspect: function () {
        hoverLine.setAttribute("visibility", "hidden");
        hoverDotA.setAttribute("visibility", "hidden");
        hoverDotL.setAttribute("visibility", "hidden");
        hoverDotS.setAttribute("visibility", "hidden");
      }
    };
  }

  function renderHeadToHeadChart(svg, curveA, curveB, state, pinnedLabel) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    var W = chartWidth(svg);
    var compact = W < 500;
    var H = 270;
    var pad = { top: 31, right: 56, bottom: 43, left: 56 };
    var plotW = W - pad.left - pad.right;
    var plotH = H - pad.top - pad.bottom;

    var len = Math.max(curveA.points.length, curveB.points.length);
    function weightedScale(point) {
      return point.cumWeighted / WEEKLY_TOKENS_PER_PCT;
    }
    var maxWeekly = Math.max(25, curveA.totalWeighted / WEEKLY_TOKENS_PER_PCT * 1.1, curveB.totalWeighted / WEEKLY_TOKENS_PER_PCT * 1.15);
    var niceStep = maxWeekly > 220 ? 50 : (maxWeekly > 100 ? 25 : (maxWeekly > 40 ? 10 : 5));
    var yMaxPct = Math.ceil(maxWeekly / niceStep) * niceStep;

    function xForIdx(idx) {
      if (len <= 1) return pad.left;
      return pad.left + (idx / (len - 1)) * plotW;
    }

    function yForPct(pct) {
      return pad.top + plotH - (Math.min(pct, yMaxPct) / yMaxPct) * plotH;
    }

    // Find exact crossover turn where Curve A exceeds Curve B
    var crossoverIdx = null;
    var minLen = Math.min(curveA.points.length, curveB.points.length);
    for (var ci = 0; ci < minLen; ci++) {
      if (curveA.points[ci].cumWeighted > curveB.points[ci].cumWeighted) {
        crossoverIdx = ci;
        break;
      }
    }

    // Horizontal grid lines + dual Y-axis labels
    var ticks = 4;
    for (var g = 0; g <= ticks; g++) {
      var pctVal = (yMaxPct / ticks) * g;
      var yPos = yForPct(pctVal);
      svg.appendChild(svgEl("line", {
        x1: pad.left, y1: yPos.toFixed(1), x2: pad.left + plotW, y2: yPos.toFixed(1),
        stroke: "var(--cb-grid)", "stroke-width": 1
      }));
      svg.appendChild(svgEl("text", {
        x: pad.left - 8, y: (yPos + 3.5).toFixed(1), "text-anchor": "end",
        "font-size": 12, fill: "var(--cb-axis)"
      }, fmtCompactTokens(pctVal * WEEKLY_TOKENS_PER_PCT)));
      svg.appendChild(svgEl("text", {
        x: pad.left + plotW + 8, y: (yPos + 3.5).toFixed(1), "text-anchor": "start",
        "font-size": 12, fill: "var(--cb-axis)"
      }, Math.round(pctVal) + "%"));
    }

    // X-axis ticks
    var xTicks = compact ? 2 : 5;
    for (var xi = 0; xi <= xTicks; xi++) {
      var tVal = Math.max(1, Math.round(1 + ((len - 1) * xi) / xTicks));
      var xPos = xForIdx(tVal - 1);
      svg.appendChild(svgEl("line", {
        x1: xPos.toFixed(1), y1: pad.top + plotH, x2: xPos.toFixed(1), y2: pad.top + plotH + 4,
        stroke: "var(--cb-axis)", "stroke-width": 1
      }));
      svg.appendChild(svgEl("text", {
        x: xPos.toFixed(1), y: pad.top + plotH + 22, "text-anchor": "middle",
        "font-size": 12, fill: "var(--cb-axis)"
      }, "T" + tVal));
    }

    svg.appendChild(svgEl("text", {
      x: pad.left, y: 12, "text-anchor": "start", "font-size": 11, "font-weight": 700, fill: "var(--cb-axis)"
    }, compact ? "Weighted" : pinnedLabel ? "WEIGHTED UNITS (A PINNED)" : "WEIGHTED INPUT UNITS"));

    svg.appendChild(svgEl("text", {
      x: pad.left + plotW, y: 12, "text-anchor": "end", "font-size": 11, "font-weight": 700, fill: "var(--cb-axis)"
    }, compact ? "At 20%" : "WEEKLY % AT 20% EFFORT"));

    svg.appendChild(svgEl("text", {
      x: pad.left + plotW / 2, y: H - 3, "text-anchor": "middle", "font-size": 11, fill: "var(--cb-axis)"
    }, compact ? "Turn · tap to compare" : "Turn Index (hover to compare Curve A vs Curve B)"));

    if (HARD_HOLD_PCT < yMaxPct) {
      var yGate = yForPct(HARD_HOLD_PCT);
      svg.appendChild(svgEl("line", {
        x1: pad.left, y1: yGate.toFixed(1), x2: pad.left + plotW, y2: yGate.toFixed(1),
        stroke: "var(--cb-accent)", "stroke-width": 1.3, "stroke-dasharray": "6 4"
      }));
    }

    var idxsA = sampleIndices(curveA.points.length, 140);
    var idxsB = sampleIndices(curveB.points.length, 140);
    var coordsA = idxsA.map(function (idx) { return [xForIdx(idx), yForPct(weightedScale(curveA.points[idx]))]; });
    var coordsB = idxsB.map(function (idx) { return [xForIdx(idx), yForPct(weightedScale(curveB.points[idx]))]; });

    // Curve A (Live Tool Loop in Repo)
    svg.appendChild(svgEl("path", {
      d: buildPolylinePath(coordsA),
      fill: "none",
      stroke: "var(--cb-danger)",
      "stroke-width": 2.6
    }));

    // Curve B (Zero-Tool Frontier Consultant)
    svg.appendChild(svgEl("path", {
      d: buildPolylinePath(coordsB),
      fill: "none",
      stroke: "#7db4e8",
      "stroke-width": 2.6
    }));

    // Consultant call diamonds along Curve B
    for (var bi = 0; bi < curveB.points.length; bi++) {
      if (curveB.points[bi].hadConsult) {
        var bx = xForIdx(bi);
        var by = yForPct(weightedScale(curveB.points[bi]));
        svg.appendChild(svgEl("circle", {
          cx: bx.toFixed(1), cy: by.toFixed(1), r: 3.4,
          fill: "#7db4e8", stroke: "var(--cb-bg)", "stroke-width": 1.2
        }));
      }
    }

    // Crossover vertical cue
    if (crossoverIdx !== null) {
      var crossX = xForIdx(crossoverIdx);
      var crossY = yForPct(weightedScale(curveB.points[crossoverIdx]));
      svg.appendChild(svgEl("line", {
        x1: crossX.toFixed(1), y1: pad.top, x2: crossX.toFixed(1), y2: pad.top + plotH,
        stroke: "var(--cb-good)", "stroke-width": 1.2, "stroke-dasharray": "3 3"
      }));
      svg.appendChild(svgEl("circle", {
        cx: crossX.toFixed(1), cy: crossY.toFixed(1), r: 4.2,
        fill: "var(--cb-good)", stroke: "var(--cb-bg)", "stroke-width": 1.4
      }));
      var labelAnchor = crossX > pad.left + plotW * 0.65 ? "end" : "start";
      var labelDx = labelAnchor === "end" ? -6 : 6;
      svg.appendChild(svgEl("text", {
        x: (crossX + labelDx).toFixed(1),
        y: (pad.top + 13).toFixed(1),
        "text-anchor": labelAnchor,
        "font-size": 11,
        "font-weight": 700,
        fill: "var(--cb-good)"
      }, "Crossover T" + (crossoverIdx + 1)));
    }

    var hoverLine = svgEl("line", {
      x1: pad.left, y1: pad.top, x2: pad.left, y2: pad.top + plotH,
      stroke: "var(--cb-fg-muted)", "stroke-width": 1, "stroke-dasharray": "2 2", visibility: "hidden"
    });
    var hoverDotA = svgEl("circle", { r: 4.5, fill: "var(--cb-danger)", stroke: "var(--cb-bg)", "stroke-width": 1.5, visibility: "hidden" });
    var hoverDotB = svgEl("circle", { r: 4.5, fill: "#7db4e8", stroke: "var(--cb-bg)", "stroke-width": 1.5, visibility: "hidden" });
    svg.appendChild(hoverLine);
    svg.appendChild(hoverDotA);
    svg.appendChild(hoverDotB);

    svg.appendChild(svgEl("line", {
      x1: pad.left, y1: pad.top + plotH, x2: pad.left + plotW, y2: pad.top + plotH,
      stroke: "var(--cb-border)", "stroke-width": 1.2
    }));

    return {
      pad: pad,
      plotW: plotW,
      plotH: plotH,
      W: W,
      crossoverTurn: crossoverIdx !== null ? crossoverIdx + 1 : null,
      inspectAtNorm: function (norm) {
        var idx = Math.max(0, Math.min(len - 1, Math.round(norm * (len - 1))));
        var pa = curveA.points[Math.min(idx, curveA.points.length - 1)];
        var pb = curveB.points[Math.min(idx, curveB.points.length - 1)];
        var x = xForIdx(idx);
        hoverLine.setAttribute("x1", x.toFixed(1));
        hoverLine.setAttribute("x2", x.toFixed(1));
        hoverLine.setAttribute("visibility", "visible");
        hoverDotA.setAttribute("cx", x.toFixed(1));
        hoverDotA.setAttribute("cy", yForPct(weightedScale(pa)).toFixed(1));
        hoverDotA.setAttribute("visibility", "visible");
        hoverDotB.setAttribute("cx", x.toFixed(1));
        hoverDotB.setAttribute("cy", yForPct(weightedScale(pb)).toFixed(1));
        hoverDotB.setAttribute("visibility", "visible");
        var delta = pa.cumWeighted - pb.cumWeighted;
        return {
          xNorm: norm,
          lines: [
            "Turn " + (idx + 1) + " of " + len,
            "A · T" + pa.turn + " weighted " + fmtTokens(pa.cumWeighted) + " (" + pa.weeklyPct.toFixed(1) + "% wk)",
            "B · T" + pb.turn + " weighted " + fmtTokens(pb.cumWeighted) + " (" + pb.weeklyPct.toFixed(1) + "% wk)",
            delta >= 0 ? "Curve B saves " + fmtTokens(delta) + " here" : "Upfront brief delta: +" + fmtTokens(-delta)
          ]
        };
      },
      clearInspect: function () {
        hoverLine.setAttribute("visibility", "hidden");
        hoverDotA.setAttribute("visibility", "hidden");
        hoverDotB.setAttribute("visibility", "hidden");
      }
    };
  }

  function units(n) {
    return Math.round(n).toLocaleString("en-US");
  }

  function buildDiagnosis(sim, state) {
    var fh = sim.fiveH;
    if (state.view === "fiveh") {
      var minute = fh.holdCrossMin === null ? fh.duration : fh.holdCrossMin;
      var reading = Math.max(0, minute - state.lagMin);
      return {
        tone: fh.holdCrossMin === null ? "warn" : "danger",
        tag: "SIMULATION",
        html: "Minute <strong>" + minute + "</strong> · demand <strong>" + fmtPct(fh.activeSeries[minute].pct) +
          "</strong> · meter <strong>" + fmtPct(fh.activeSeries[reading].pct) + "</strong> from minute " + reading +
          ". " + (fh.holdCrossMin === null ? "Demand stays below 90%." : "First reading at or above 90% for demand.") +
          " Check the timestamp before starting another job."
      };
    }
    if (state.view === "head2head") {
      return {
        tone: "warn", tag: "CHECK THE BRIEF",
        html: "The figures above describe your current settings. Below, A can be pinned. B uses up to three local workers, shorter chats and cheaper processing. Compare the answers and preparation time too."
      };
    }
    return {
      tone: sim.active.weeklyPct >= 90 ? "warn" : "good",
      tag: sim.hasUserGuards ? "YOUR SETTINGS" : "RESET ONLY",
      html: "Fresh input goes from <strong>" + units(sim.monolith.totalRaw) + "</strong> to <strong>" +
        units(sim.guarded.totalRaw) + "</strong> tokens with " + sim.guarded.checkpointTurns.length +
        " resets per chat. " + state.cheapOffload + "% goes to the cheaper model. Changing that share alone leaves the text unchanged."
    };
  }

  function describeComparison(fh) {
    var c = fh.comparison;
    return [
      "Split example · all agents, both reset rules, no tool servers, 75% sent to the cheaper model.",
      "Budget from " + fh.startQ + "% to 90% · " + units(c.budgetWeighted) + " weighted units",
      "Full demand · " + units(c.demandWeighted) + " (" + fmtPct(c.demandPct) + " including prior use)",
      "Allowed · " + units(c.allowedWeighted) + " (" + fmtPct(fh.endSafeFiveH) + ") · " + units(c.completedTurns) + " turns completed",
      "Deferred · " + units(c.deferredWeighted) + " units · " + units(c.deferredTurns) + " turns · " + c.unfinishedJobs + " unfinished jobs",
      c.pauseMin === null ? "All jobs finish at minute " + c.completionMin + "." :
        "Paused at minute " + c.pauseMin + " before the next round. Finish time depends on when quota returns."
    ];
  }

  function buildGuardConfig(state, sim) {
    var turns = state.checkpoint === "turns120" || state.checkpoint === "both";
    var tokens = state.checkpoint === "tokens6m" || state.checkpoint === "both";
    var savings = 100 * (1 - sim.active.totalWeighted / sim.monolith.totalWeighted);
    return [
      "# Selected settings only. Requires a custom wrapper.",
      "session_guard:",
      "  max_turns: " + (turns ? 120 : "null"),
      "  max_fresh_input_tokens: " + (tokens ? 6000000 : "null"),
      "  handoff_tokens: " + (turns || tokens ? HANDOFF_TOKENS : "null"),
      "  reasoning_pct: " + state.thinkingPct,
      "  mcp_servers: " + state.mcpServers,
      "quota_guard:",
      "  parallel_agents: " + state.forks,
      "  cheap_lane_offload_pct: " + state.cheapOffload,
      "# Full workload before any quota pause",
      "# " + state.turns + " turns each, base " + state.basePrompt + ", growth " + state.growthPerTurn +
        ", cache " + state.cacheHitPct + "%",
      "# Weighted savings vs no resets or split = " + savings.toFixed(1) + "%",
      "# " + units(sim.monolith.totalWeighted) + " -> " + units(sim.active.totalWeighted) + " weighted units",
      "# Separate example with both reset rules, no tool servers",
      "# and 75% on the cheaper model, keeping every agent",
      "# Weighted savings before any pause = " +
        fmtPct(100 * (1 - sim.fiveH.comparison.demandWeighted / sim.monolith.totalWeighted)),
      "# Optional safeguards outside this estimate",
      "# Pause before exceeding 90%. Verify the meter timestamp.",
      "# For parallel work consider a smaller group and queue remaining jobs.",
      "# Close standard input for unattended commands that may wait for input."
    ].join("\n");
  }

  function initSimulator() {
    var root = document.getElementById("cb-app");
    if (!root || root.dataset.cbBound === "1") return;
    root.dataset.cbBound = "1";

    var lang = document.documentElement.lang;
    function t(en, nl, fr) {
      return lang === "nl" ? nl : lang === "fr" ? fr : en;
    }
    var state = Object.assign({}, PRESETS.monolith);
    var activePresetKey = "monolith";
    var activeChartHandle = null;
    var pinnedCurveA = null;
    var pinnedInputs = null;
    var lastSim = null;

    function hydrateFromHash() {
      var li = window.LabInstrument;
      if (!li || typeof li.loadHash !== "function") return;
      var restored = li.loadHash("context-burn");
      if (!restored) return;
      function restore(target, source) {
        var ids = {
          turns: "turns", basePrompt: "base", mcpServers: "mcp", growthPerTurn: "growth",
          thinkingPct: "thinking", forks: "forks", cheapOffload: "offload", lagMin: "lag",
          cacheHitPct: "cache", consultCalls: "consult-calls", consultBrief: "consult-brief"
        };
        Object.keys(ids).forEach(function (key) {
          var input = root.querySelector("#cb-in-" + ids[key]);
          if (input && Number.isFinite(source[key])) {
            input.value = String(source[key]);
            target[key] = Number(input.value);
          }
        });
        if (["off", "turns120", "tokens6m", "both"].includes(source.checkpoint)) {
          target.checkpoint = source.checkpoint;
        }
      }
      restore(state, restored);
      if (restored.pin && typeof restored.pin === "object") {
        pinnedInputs = Object.assign({}, PRESETS.monolith);
        restore(pinnedInputs, restored.pin);
        pinnedCurveA = runCurve(pinnedInputs);
      }
      // Preserve the time scale and starting point when sharing a custom view.
      if (restored.windowMin === 20 || restored.windowMin === 70) state.windowMin = restored.windowMin;
      if (restored.startFiveH === 11 || restored.startFiveH === 12) state.startFiveH = restored.startFiveH;
      if (restored.view === "cumulative" || restored.view === "fiveh" || restored.view === "head2head") {
        state.view = restored.view;
      }
      activePresetKey = null;
    }
    hydrateFromHash();

    var el = {
      presetStatus: root.querySelector("#cb-preset-status"),
      presetBtns: root.querySelectorAll(".cb-preset-btn"),
      tabBtns: root.querySelectorAll(".cb-tab-btn"),
      segBtns: root.querySelectorAll(".cb-seg-btn"),
      resetBtn: root.querySelector("#cb-reset-btn"),
      shareBtn: root.querySelector("#cb-share-btn"),
      toolbarReset: root.querySelector("#cb-toolbar-reset"),
      exportMdBtn: root.querySelector("#cb-export-md"),
      exportJsonBtn: root.querySelector("#cb-export-json"),
      exportCsvBtn: root.querySelector("#cb-export-csv"),
      toolbarStatus: root.querySelector("#cb-toolbar-status"),
      h2hBar: root.querySelector("#cb-h2h-bar"),
      fivehBar: root.querySelector("#cb-fiveh-bar"),
      inLagInline: root.querySelector("#cb-in-lag-inline"),
      valLagInline: root.querySelector("#cb-val-lag-inline"),
      h2hPinBtn: root.querySelector("#cb-pin-a"),
      h2hA: root.querySelector("#cb-h2h-a"),
      h2hB: root.querySelector("#cb-h2h-b"),
      h2hSave: root.querySelector("#cb-h2h-save"),
      h2hCross: root.querySelector("#cb-h2h-cross"),
      inConsultCalls: root.querySelector("#cb-in-consult-calls"),
      valConsultCalls: root.querySelector("#cb-val-consult-calls"),
      inConsultBrief: root.querySelector("#cb-in-consult-brief"),
      valConsultBrief: root.querySelector("#cb-val-consult-brief"),
      svg: root.querySelector("#cb-svg"),
      tooltip: root.querySelector("#cb-tooltip"),
      legend: root.querySelector("#cb-legend"),
      chartFoot: root.querySelector("#cb-chart-foot"),
      diagnosis: root.querySelector("#cb-diagnosis"),
      configPre: root.querySelector("#cb-config-pre"),
      copyBtn: root.querySelector("#cb-copy-btn"),
      kpiTokensVal: root.querySelector("#cb-kpi-tokens-val"),
      kpiTokensSub: root.querySelector("#cb-kpi-tokens-sub"),
      kpiTokensCard: root.querySelector("#cb-kpi-tokens"),
      kpiIoVal: root.querySelector("#cb-kpi-io-val"),
      kpiIoSub: root.querySelector("#cb-kpi-io-sub"),
      kpiIoCard: root.querySelector("#cb-kpi-io"),
      kpiQuotaVal: root.querySelector("#cb-kpi-quota-val"),
      kpiQuotaSub: root.querySelector("#cb-kpi-quota-sub"),
      kpiQuotaCard: root.querySelector("#cb-kpi-quota"),
      kpiMultVal: root.querySelector("#cb-kpi-mult-val"),
      kpiMultSub: root.querySelector("#cb-kpi-mult-sub"),
      kpiMultCard: root.querySelector("#cb-kpi-mult"),
      sliders: {
        turns: root.querySelector("#cb-in-turns"),
        basePrompt: root.querySelector("#cb-in-base"),
        mcpServers: root.querySelector("#cb-in-mcp"),
        growthPerTurn: root.querySelector("#cb-in-growth"),
        thinkingPct: root.querySelector("#cb-in-thinking"),
        forks: root.querySelector("#cb-in-forks"),
        cheapOffload: root.querySelector("#cb-in-offload"),
        lagMin: root.querySelector("#cb-in-lag"),
        cacheHitPct: root.querySelector("#cb-in-cache")
      },
      readouts: {
        turns: root.querySelector("#cb-val-turns"),
        basePrompt: root.querySelector("#cb-val-base"),
        mcpServers: root.querySelector("#cb-val-mcp"),
        growthPerTurn: root.querySelector("#cb-val-growth"),
        thinkingPct: root.querySelector("#cb-val-thinking"),
        forks: root.querySelector("#cb-val-forks"),
        cheapOffload: root.querySelector("#cb-val-offload"),
        lagMin: root.querySelector("#cb-val-lag"),
        cacheHitPct: root.querySelector("#cb-val-cache")
      }
    };

    function syncControlsFromState() {
      var keys = Object.keys(el.sliders);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (el.sliders[k]) el.sliders[k].value = String(Math.round(state[k]));
      }

      el.readouts.turns.textContent = Math.round(state.turns) + " turns";
      el.readouts.basePrompt.textContent = (state.basePrompt / 1000).toFixed(1) + "k tok";
      var mcpAdd = Math.round(state.mcpServers) * MCP_TOKENS_PER_SERVER;
      var mcpPct = state.basePrompt > 0 ? Math.round((mcpAdd / state.basePrompt) * 100) : 0;
      el.readouts.mcpServers.textContent =
        Math.round(state.mcpServers) + " (" + (mcpAdd > 0 ? "+" + (mcpAdd / 1000).toFixed(1) + "k / +" + mcpPct + "%" : "lean") + ")";
      el.readouts.growthPerTurn.textContent = (state.growthPerTurn / 1000).toFixed(2) + "k / turn";
      el.readouts.thinkingPct.textContent = Math.round(state.thinkingPct) + "% (" + thinkingTierLabel(state.thinkingPct) + ")";
      el.readouts.forks.textContent = Math.round(state.forks) + (Math.round(state.forks) === 1 ? " agent" : " agents");
      el.readouts.cheapOffload.textContent = Math.round(state.cheapOffload) + "%";
      el.readouts.lagMin.textContent = Math.round(state.lagMin) + " min";
      if (el.inLagInline) el.inLagInline.value = String(Math.round(state.lagMin));
      if (el.valLagInline) el.valLagInline.textContent = Math.round(state.lagMin) + " min";
      el.readouts.cacheHitPct.textContent = Math.round(state.cacheHitPct) + "% cached";

      for (var s = 0; s < el.segBtns.length; s++) {
        var button = el.segBtns[s];
        var checkpoint = button.dataset.cp;
        button.setAttribute("aria-pressed", String(checkpoint === state.checkpoint));
        // Compare like for like, including any cache and workload edits.
        var curve = runCurve(Object.assign({}, state, { checkpoint: checkpoint }));
        button.querySelector(".cb-estimate").textContent = Math.round(curve.totalRaw).toLocaleString(lang);
      }

      for (var p = 0; p < el.presetBtns.length; p++) {
        el.presetBtns[p].setAttribute("aria-pressed", el.presetBtns[p].getAttribute("data-preset") === activePresetKey ? "true" : "false");
      }

      for (var ti = 0; ti < el.tabBtns.length; ti++) {
        var tab = el.tabBtns[ti];
        var selected = tab.dataset.view === state.view;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
      }

      el.presetStatus.textContent = activePresetKey && PRESETS[activePresetKey]
        ? root.querySelector('[data-preset="' + activePresetKey + '"] .cb-preset-title').textContent
        : t("Custom scenario", "Eigen scenario", "Scénario personnalisé");

      if (el.inConsultCalls) el.inConsultCalls.value = String(Math.round(state.consultCalls || 2));
      if (el.valConsultCalls) el.valConsultCalls.textContent = Math.round(state.consultCalls || 2) + " call" + (Math.round(state.consultCalls || 2) === 1 ? "" : "s");
      if (el.inConsultBrief) el.inConsultBrief.value = String(Math.round(state.consultBrief || 10000));
      if (el.valConsultBrief) el.valConsultBrief.textContent = ((state.consultBrief || 10000) / 1000).toFixed(1) + "k tok";
      if (el.h2hPinBtn) {
        el.h2hPinBtn.setAttribute("aria-pressed", pinnedCurveA ? "true" : "false");
        el.h2hPinBtn.textContent = pinnedCurveA ? "Unpin Curve A" : "Pin Curve A";
      }
    }

    function renderLegend(sim) {
      var fh = sim.fiveH;
      if (state.view === "cumulative") {
        el.legend.innerHTML =
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--danger"></span>No resets or split</span>' +
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--good"></span>' +
          (sim.hasUserGuards ? "Your settings" : "Reset only") +
          "</span>" +
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--gate"></span>90% threshold</span>';
        el.chartFoot.textContent =
          "Both lines show weighted units. A reset carries a 1,500-token summary. The 90% threshold is a warning. Curves show full demand even above 100%.";
      } else if (state.view === "head2head") {
        el.legend.innerHTML =
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--danger"></span>A · Direct access' + (pinnedCurveA ? " (Pinned)" : "") + "</span>" +
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--consult"></span>B · Brief and local checks</span>' +
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--good"></span>Crossover Turn</span>';
        el.chartFoot.textContent =
          "B counts 45,000 input tokens to prepare the brief. Preparation and local checks cost 12% of the usual rate. Each brief goes to an adviser at full price. Replies and time are excluded.";
      } else {
        el.legend.innerHTML =
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--danger"></span>Simulated demand %</span>' +
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--warn"></span>Simulated meter · ' + state.lagMin + " min delay</span>" +
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--good"></span>Split allowed · dotted demand</span>' +
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--gate"></span>90% threshold</span>';
        el.chartFoot.textContent =
          "Full demand over " + fh.duration + " minutes includes any prior use. " + (state.lagMin ? "The shaded gap shows what the delayed meter misses." : "The meter and demand coincide.") + " Only the split example pauses before a round would exceed 90%.";
      }
    }

    function render() {
      syncControlsFromState();
      var sim = simulateAll(state);
      lastSim = sim;
      var active = sim.active;
      var fh = sim.fiveH;

      // Fresh volume and weighted cost use separate units.
      el.kpiTokensVal.textContent = fmtTokens(active.totalRaw);
      el.kpiTokensSub.textContent = units(active.totalRaw) + " fresh · " +
        units(active.totalWeighted) + " weighted (cheaper input × 0.12)";
      el.kpiTokensCard.setAttribute("data-tone", sim.hasUserGuards ? "good" : (active.totalWeighted >= 50000000 ? "danger" : "warn"));

      // KPI 2: Input:Output Ratio
      el.kpiIoVal.textContent = Math.max(1, Math.round(active.ioRatio)) + " : 1";
      el.kpiIoSub.textContent = "avg " + fmtTokens(active.avgInputPerTurn) + "/turn · peak " + fmtTokens(active.peakCtx);
      el.kpiIoCard.setAttribute("data-tone", active.ioRatio >= 200 ? "danger" : (active.ioRatio >= 80 ? "warn" : "good"));

      // KPI 3: Quota Burn % (Weekly + 5h) + illustrative $3/1M API cost
      var apiDollars = (active.totalWeighted / 1000000) * 3.0;
      var apiStr = apiDollars >= 100 ? "$" + Math.round(apiDollars) : "$" + apiDollars.toFixed(2);
      if (state.view === "fiveh") {
        el.kpiQuotaVal.textContent = fmtPct(fh.endFiveH) + " 5h";
        el.kpiQuotaSub.textContent =
          "Input ~" + apiStr + " (@$3/1M) · wk +" + fmtPct(active.weeklyPct) + (state.lagMin > 0 ? " · lagged " + fh.endLaggedFiveH.toFixed(1) + "%" : "");
        el.kpiQuotaCard.setAttribute("data-tone", fh.endFiveH >= HARD_HOLD_PCT ? "danger" : (fh.endFiveH >= CAUTION_PCT ? "warn" : "good"));
      } else {
        el.kpiQuotaVal.textContent = fmtWeeklyQuota(active.weeklyPct);
        el.kpiQuotaSub.textContent =
          (active.weeklyPct > 100 ? fmtPct(active.weeklyPct) + " of weekly cap · " : "") +
          "Input ~" + apiStr + " (@$3/1M) · 5h demand " + fmtPct(fh.endFiveH);
        el.kpiQuotaCard.setAttribute("data-tone", active.weeklyPct >= HARD_HOLD_PCT ? "danger" : (active.weeklyPct >= CAUTION_PCT ? "warn" : "good"));
      }

      root.querySelector("#cb-workload-result").textContent =
        t("Fresh input", "Invoer buiten de cache", "Jetons hors cache") + " · " + Math.round(active.totalRaw).toLocaleString(lang) +
        t(" tokens", " tokens", "") + " · " + apiStr + " · " + fmtPct(active.weeklyPct) +
        t(" of weekly quota", " van het weekquotum", " du quota hebdomadaire");

      // KPI 4: Savings vs Baseline (consistent direction: always savings relative to unbounded monolith)
      if (sim.hasUserGuards) {
        el.kpiMultVal.textContent = sim.savingsPct.toFixed(1) + "% saved";
        el.kpiMultSub.textContent = "Baseline costs " + sim.costMultiplier.toFixed(1) + "× as much";
        el.kpiMultCard.setAttribute("data-tone", "good");
      } else {
        el.kpiMultVal.textContent = "0.0% saved";
        el.kpiMultSub.textContent = "No resets or split (" + sim.costMultiplier.toFixed(1) + "× the reset-only cost)";
        el.kpiMultCard.setAttribute("data-tone", sim.costMultiplier >= 4 ? "danger" : (sim.costMultiplier >= 2 ? "warn" : "accent"));
      }

      // Live diagnosis
      var diag = buildDiagnosis(sim, state);
      el.diagnosis.setAttribute("data-tone", diag.tone);
      el.diagnosis.innerHTML = '<span class="cb-diagnosis-tag">' + diag.tag + "</span>" + diag.html;

      // Render active SVG chart
      renderLegend(sim);
      inspectIndex = 0;
      var keys = Array.from(el.legend.children, function (item) { return item.textContent; });
      el.svg.setAttribute("aria-label", keys.join(", ") + ". " + el.chartFoot.textContent + " Use left and right arrows to inspect.");
      if (state.view === "fiveh") {
        var summary = root.querySelector("#cb-comparison");
        summary.replaceChildren();
        describeComparison(fh).forEach(function (line, i) {
          var row = document.createElement(i === 0 ? "strong" : "div");
          row.textContent = line;
          summary.appendChild(row);
        });
      }
      hideInspection();
      if (el.h2hBar) el.h2hBar.hidden = state.view !== "head2head";
      if (el.fivehBar) el.fivehBar.hidden = state.view !== "fiveh";
      if (state.view === "cumulative") {
        activeChartHandle = renderCumulativeChart(el.svg, sim, state);
      } else if (state.view === "head2head") {
        var curveA = pinnedCurveA || sim.active;
        var curveB = sim.consultant;
        activeChartHandle = renderHeadToHeadChart(el.svg, curveA, curveB, state, Boolean(pinnedCurveA));
        var h2hSavings = curveA.totalWeighted > 0 ? ((1 - curveB.totalWeighted / curveA.totalWeighted) * 100) : 0;
        var h2hMult = curveB.totalWeighted > 0 ? (curveA.totalWeighted / curveB.totalWeighted) : 1;
        if (el.h2hA) el.h2hA.textContent = units(curveA.totalRaw) + " fresh · " + units(curveA.totalWeighted) + " weighted (" + curveA.weeklyPct.toFixed(1) + "% wk)";
        if (el.h2hB) el.h2hB.textContent = units(curveB.totalRaw) + " fresh · " + units(curveB.totalWeighted) + " weighted (" + curveB.weeklyPct.toFixed(1) + "% wk)";
        if (el.h2hSave) el.h2hSave.textContent = (h2hSavings >= 0 ? h2hSavings.toFixed(1) + "% saved" : "+" + (-h2hSavings).toFixed(1) + "%") + " · " + h2hMult.toFixed(1) + "x";
        if (el.h2hCross) el.h2hCross.textContent = activeChartHandle.crossoverTurn ? "Turn " + activeChartHandle.crossoverTurn : "No crossover";
      } else {
        activeChartHandle = renderFiveHourChart(el.svg, sim, state);
      }

      // Update copyable guard config
      el.configPre.textContent = buildGuardConfig(state, sim);
    }

    function applyPreset(key) {
      var target = PRESETS[key];
      if (!target) return;
      activePresetKey = key;
      Object.assign(state, target);
      render();
    }

    root.querySelector(".cb-tabs").addEventListener("keydown", function (event) {
      var index = Array.prototype.indexOf.call(el.tabBtns, event.target);
      var count = el.tabBtns.length;
      if (event.key === "Home") index = 0;
      else if (event.key === "End") index = count - 1;
      else if (event.key === "ArrowRight") index = (index + 1) % count;
      else if (event.key === "ArrowLeft") index = (index + count - 1) % count;
      else return;
      event.preventDefault();
      el.tabBtns[index].focus();
      el.tabBtns[index].click();
    });

    // Slider input bindings
    var sliderKeys = Object.keys(el.sliders);
    for (var sk = 0; sk < sliderKeys.length; sk++) {
      (function (key) {
        var input = el.sliders[key];
        if (!input) return;
        input.addEventListener("input", function () {
          state[key] = Number(input.value);
          activePresetKey = null;
          render();
        });
      })(sliderKeys[sk]);
    }

    // Click delegation for presets, tabs, checkpoint segments, reset, copy
    root.addEventListener("click", function (ev) {
      var presetBtn = ev.target.closest(".cb-preset-btn");
      if (presetBtn) {
        applyPreset(presetBtn.getAttribute("data-preset"));
        return;
      }
      var tabBtn = ev.target.closest(".cb-tab-btn");
      if (tabBtn) {
        state.view = tabBtn.getAttribute("data-view");
        render();
        return;
      }
      var segBtn = ev.target.closest(".cb-seg-btn");
      if (segBtn) {
        state.checkpoint = segBtn.getAttribute("data-cp");
        activePresetKey = null;
        render();
        return;
      }
    });

    if (el.resetBtn) {
      el.resetBtn.addEventListener("click", function () {
        pinnedCurveA = null;
        applyPreset("monolith");
      });
    }

    if (el.inLagInline) {
      el.inLagInline.addEventListener("input", function () {
        state.lagMin = Number(el.inLagInline.value);
        activePresetKey = null;
        render();
      });
    }

    if (el.inConsultCalls) {
      el.inConsultCalls.addEventListener("input", function () {
        state.consultCalls = Number(el.inConsultCalls.value);
        activePresetKey = null;
        render();
      });
    }
    if (el.inConsultBrief) {
      el.inConsultBrief.addEventListener("input", function () {
        state.consultBrief = Number(el.inConsultBrief.value);
        activePresetKey = null;
        render();
      });
    }
    if (el.h2hPinBtn) {
      el.h2hPinBtn.addEventListener("click", function () {
        if (pinnedCurveA) {
          pinnedCurveA = null;
        } else if (lastSim) {
          pinnedInputs = Object.assign({}, state);
          pinnedCurveA = lastSim.active;
        }
        render();
      });
    }

    function getShareableState() {
      return {
        turns: Math.round(state.turns),
        basePrompt: Math.round(state.basePrompt),
        mcpServers: Math.round(state.mcpServers),
        growthPerTurn: Math.round(state.growthPerTurn),
        thinkingPct: Math.round(state.thinkingPct),
        forks: Math.round(state.forks),
        checkpoint: state.checkpoint,
        cheapOffload: Math.round(state.cheapOffload),
        lagMin: Math.round(state.lagMin),
        windowMin: state.windowMin,
        startFiveH: state.startFiveH,
        cacheHitPct: Math.round(state.cacheHitPct),
        consultCalls: Math.round(state.consultCalls || 2),
        consultBrief: Math.round(state.consultBrief || 10000),
        pin: pinnedCurveA ? pinnedInputs : null,
        view: state.view
      };
    }

    if (el.shareBtn) {
      el.shareBtn.addEventListener("click", function () {
        if (window.LabInstrument) {
          window.LabInstrument.copyShareLink("context-burn", getShareableState(), el.shareBtn, el.toolbarStatus);
        }
      });
    }
    if (el.toolbarReset) {
      el.toolbarReset.addEventListener("click", function () {
        pinnedCurveA = null;
        applyPreset("monolith");
        if (window.LabInstrument) {
          window.LabInstrument.clearStateHash();
          window.LabInstrument.flashFeedback(el.toolbarReset, el.toolbarStatus, "Reset", "Restored 623 turns without resets.");
        }
      });
    }
    if (el.exportMdBtn) {
      el.exportMdBtn.addEventListener("click", function () {
        var li = window.LabInstrument;
        if (!li || !lastSim) return;
        var url = li.saveHash("context-burn", getShareableState(), { updateUrl: false });
        var curveA = pinnedCurveA || lastSim.active;
        var curveB = lastSim.consultant;
        var md = [
          "## Chat cost estimate",
          "",
          "- Scenario · " + (activePresetKey && PRESETS[activePresetKey] ? PRESETS[activePresetKey].label : "Custom"),
          "- Workload · " + Math.round(state.turns) + " turns · " + Math.round(state.forks) + " agents · " + Math.round(state.mcpServers) + " tool servers · checkpoint=" + state.checkpoint + " · cheaper share=" + Math.round(state.cheapOffload) + "%",
          "- Active input " + units(lastSim.active.totalRaw) + " fresh tokens · " + units(lastSim.active.totalWeighted) + " weighted units (" + fmtPct(lastSim.active.weeklyPct) + " weekly)",
          "- Savings vs baseline " + fmtPct(100 * (1 - lastSim.active.totalWeighted / lastSim.monolith.totalWeighted)),
          "- " + describeComparison(lastSim.fiveH).join("\n- "),
          "- A " + (pinnedCurveA ? "(pinned) " : "") + units(curveA.totalRaw) + " fresh · " + units(curveA.totalWeighted) + " weighted",
          "- B " + units(curveB.totalRaw) + " fresh · " + units(curveB.totalWeighted) + " weighted",
          "- Link · " + url
        ].join("\n");
        li.copyMarkdown(md, el.exportMdBtn, el.toolbarStatus);
      });
    }
    if (el.exportJsonBtn) {
      el.exportJsonBtn.addEventListener("click", function () {
        var li = window.LabInstrument;
        if (!li || !lastSim) return;
        var payload = {
          lab: "context-burn-simulator",
          version: "3.0.0",
          calibration: { cheaperWeight: CHEAP_LANE_WEIGHT, pricePerMillionWeighted: 3, weeklyTokensPerPct: WEEKLY_TOKENS_PER_PCT, fiveHTokensPerPct: FIVE_H_TOKENS_PER_PCT },
          inputs: getShareableState(),
          results: {
            activeFreshTokens: Math.round(lastSim.active.totalRaw),
            activeWeightedUnits: Math.round(lastSim.active.totalWeighted),
            activeWeeklyPct: Number(lastSim.active.weeklyPct.toFixed(2)),
            ioRatio: Number(lastSim.active.ioRatio.toFixed(1)),
            baselineFreshTokens: Math.round(lastSim.monolith.totalRaw),
            curveAFreshTokens: Math.round((pinnedCurveA || lastSim.active).totalRaw),
            curveAWeightedUnits: Math.round((pinnedCurveA || lastSim.active).totalWeighted),
            consultantFreshTokens: Math.round(lastSim.consultant.totalRaw),
            consultantWeightedUnits: Math.round(lastSim.consultant.totalWeighted),
            savingsPct: Number((100 * (1 - lastSim.active.totalWeighted / lastSim.monolith.totalWeighted)).toFixed(2)),
            fiveH: lastSim.fiveH
          }
        };
        li.downloadText("context-burn-experiment.json", JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
        li.flashFeedback(el.exportJsonBtn, el.toolbarStatus, "JSON Saved", "Downloaded context-burn-experiment.json.");
      });
    }
    if (el.exportCsvBtn) {
      el.exportCsvBtn.addEventListener("click", function () {
        var li = window.LabInstrument;
        if (!li || !lastSim) return;
        var curves = {
          baseline: lastSim.monolith, active: lastSim.active,
          comparison: lastSim.guarded, curve_a: pinnedCurveA || lastSim.active,
          consultant: lastSim.consultant
        };
        var headers = ["turn"];
        var length = 0;
        Object.keys(curves).forEach(function (name) {
          length = Math.max(length, curves[name].points.length);
          headers.push(name + "_fresh_tokens", name + "_weighted_units", name + "_weekly_pct");
        });
        var rows = Array.from({ length: length }, function (_, i) {
          var row = [i + 1];
          Object.values(curves).forEach(function (curve) {
            var p = curve.points[i];
            row.push(p ? Math.round(p.cumRaw) : "", p ? Math.round(p.cumWeighted) : "", p ? p.weeklyPct.toFixed(2) : "");
          });
          return row;
        });
        li.downloadText("context-burn-curves.csv", li.toCsv(headers, rows), "text/csv;charset=utf-8");
        li.flashFeedback(el.exportCsvBtn, el.toolbarStatus, "CSV Saved", "Downloaded context-burn-curves.csv.");
      });
    }

    window.addEventListener("lab-instrument:ready", function () {
      hydrateFromHash();
      render();
    }, { once: true });

    if (el.copyBtn) {
      var copyLabel = el.copyBtn.textContent;
      el.copyBtn.addEventListener("click", function () {
        var text = el.configPre.textContent || "";
        function markCopied() {
          el.copyBtn.textContent = "Copied";
          setTimeout(function () { el.copyBtn.textContent = copyLabel; }, 1600);
        }
        function fallbackCopy() {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          var copied = false;
          try { copied = document.execCommand("copy"); } catch (e) {}
          document.body.removeChild(ta);
          if (copied) markCopied();
          else el.copyBtn.textContent = "Select the text to copy";

        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(markCopied, fallbackCopy);
        } else {
          fallbackCopy();
        }
      });
    }

    var inspectIndex = 0;
    el.svg.setAttribute("tabindex", "0");
    function lastIndex() {
      if (state.view === "fiveh") return lastSim.fiveH.duration;
      return Math.max(state.turns, state.view === "head2head" && pinnedCurveA ? pinnedCurveA.points.length : 0) - 1;
    }

    function hideInspection() {
      if (activeChartHandle) activeChartHandle.clearInspect();
      el.tooltip.setAttribute("data-visible", "false");
      el.tooltip.setAttribute("aria-hidden", "true");
    }

    el.svg.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") return hideInspection();
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(ev.key)) return;
      ev.preventDefault();
      var max = lastIndex();
      if (ev.key === "Home") inspectIndex = 0;
      else if (ev.key === "End") inspectIndex = max;
      else inspectIndex = Math.max(0, Math.min(max, inspectIndex + (ev.key === "ArrowRight" ? 1 : -1)));
      el.tooltip.setAttribute("aria-hidden", "false");
      showInspection(inspectIndex / max);
    });
    el.svg.addEventListener("blur", hideInspection);
    el.tooltip.setAttribute("aria-live", "polite");

    // Interactive SVG pointer inspection
    function handlePointer(clientX) {
      if (!activeChartHandle) return;
      var rect = el.svg.getBoundingClientRect();
      if (!rect.width) return;
      var svgX = ((clientX - rect.left) / rect.width) * activeChartHandle.W;
      var norm = (svgX - activeChartHandle.pad.left) / activeChartHandle.plotW;
      norm = Math.max(0, Math.min(1, norm));
      inspectIndex = Math.round(norm * lastIndex());
      showInspection(norm);
    }

    function showInspection(norm) {
      var info = activeChartHandle.inspectAtNorm(norm);
      if (!info) return;

      el.tooltip.textContent = info.lines.join("\n");
      el.tooltip.style.whiteSpace = "pre-line";
      el.tooltip.setAttribute("data-visible", "true");
    }

    el.svg.addEventListener("mousemove", function (ev) {
      handlePointer(ev.clientX);
    });
    el.svg.addEventListener("touchstart", function (ev) {
      if (ev.touches.length) handlePointer(ev.touches[0].clientX);
    }, { passive: true });
    el.svg.addEventListener("touchmove", function (ev) {
      if (ev.touches && ev.touches.length) {
        handlePointer(ev.touches[0].clientX);
      }
    }, { passive: true });
    el.svg.addEventListener("mouseleave", function () {
      if (document.activeElement !== el.svg) hideInspection();
    });

    render();
    var lastWidth = el.svg.clientWidth;
    new ResizeObserver(function () {
      if (el.svg.clientWidth !== lastWidth) {
        lastWidth = el.svg.clientWidth;
        render();
      }
    }).observe(el.svg);
  }

  function bindDocumentObservable() {
    if (window.document$ && typeof window.document$.subscribe === "function" && !window.__cbSimDocSub) {
      window.__cbSimDocSub = true;
      window.document$.subscribe(initSimulator);
    }
  }

  // Boot cleanly on initial page load AND MkDocs Material `navigation.instant`
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      initSimulator();
      bindDocumentObservable();
    });
  } else {
    initSimulator();
    bindDocumentObservable();
  }
  bindDocumentObservable();
})();

/* Context-Burn & Quota-Trap Simulator
 * Zero external dependencies. Vanilla JS + responsive inline SVG charts.
 * Calibrated against measured flat-rate coding subscription telemetry:
 *   - ~600,000 fresh uncached input tokens = 1% weekly quota window
 *   - ~240,000 fresh uncached input tokens = 1% rolling 5-hour quota window
 *   - 623-turn monolith: ~153.1M fresh input, 408:1 I/O ratio
 *   - 11 parallel frontier forks: 11% -> 89% 5h window in 70 minutes
 *   - 9 parallel frontier forks + 15m gauge lag: 12% -> 98% blind overshoot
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
      label: "153.1M Monolith",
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
      view: "cumulative"
    },
    forks11: {
      label: "11-Fork 70-Min Burn",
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
      view: "fiveh"
    },
    lag9: {
      label: "9-Fork Quota-Lag Overshoot",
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
      view: "fiveh"
    },
    split: {
      label: "Plain-File + Cheap-Lane Split",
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
    if (v >= 100) return v.toFixed(1) + "%";
    return v.toFixed(1) + "%";
  }

  function thinkingTierLabel(pct) {
    if (pct <= 8) return "low";
    if (pct <= 15) return "high";
    return "max";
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
    var thinkingMult = 1 + (params.thinkingPct - 20) / 100;
    var offloadMult = (1 - cheapOffload / 100) + (cheapOffload / 100) * CHEAP_LANE_WEIGHT;

    var cumRaw = 0;
    var cumWeighted = 0;
    var sessionTurns = 0;
    var sessionFresh = 0;
    var ctx = baseEff;
    var peakCtx = baseEff;
    var checkpointTurns = [];
    var points = [];
    var replayCrossTurn = null;
    var replayCrossPct = 0;

    for (var t = 1; t <= turns; t++) {
      var freshPerFork = ctx * cacheMult;
      var rawTurnTokens = freshPerFork * forks;
      var weightedTurnTokens = rawTurnTokens * offloadMult;

      cumRaw += rawTurnTokens;
      cumWeighted += weightedTurnTokens;
      sessionTurns += 1;
      sessionFresh += freshPerFork;

      if (ctx > peakCtx) peakCtx = ctx;

      var replayShare = ctx / (ctx + AVG_OUTPUT_TOKENS);
      if (replayCrossTurn === null && replayShare >= 0.985) {
        replayCrossTurn = t;
        replayCrossPct = replayShare * 100;
      }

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
    var ioRatio = totalOutput > 0 ? cumWeighted / totalOutput : 0;
    var finalPt = points[points.length - 1];

    return {
      points: points,
      checkpointTurns: checkpointTurns,
      totalRaw: cumRaw,
      totalWeighted: cumWeighted,
      weeklyPct: finalPt ? finalPt.weeklyPct : 0,
      fiveHBurnPct: finalPt ? finalPt.fiveHPct : 0,
      ioRatio: ioRatio,
      avgInputPerTurn: turns > 0 ? cumWeighted / (turns * forks) : 0,
      peakCtx: peakCtx,
      baseEff: baseEff,
      replayCrossTurn: replayCrossTurn,
      replayCrossPct: replayCrossPct
    };
  }

  function simulateAll(state) {
    var hasUserGuards = state.checkpoint !== "off" || state.cheapOffload > 0;

    // Monolith baseline: same workload, zero checkpoints, zero cheap-lane offload
    var monolith = runCurve({
      turns: state.turns,
      basePrompt: state.basePrompt,
      mcpServers: state.mcpServers,
      growthPerTurn: state.growthPerTurn,
      thinkingPct: state.thinkingPct,
      forks: state.forks,
      checkpoint: "off",
      cheapOffload: 0,
      cacheHitPct: state.cacheHitPct
    });

    // Guarded comparison: if user has guards enabled, use their exact settings;
    // otherwise show the recommended Plain-File (120t / 6M) + 75% Cheap-Lane Split reference.
    var guardedParams = hasUserGuards
      ? {
          turns: state.turns,
          basePrompt: state.basePrompt,
          mcpServers: state.mcpServers,
          growthPerTurn: state.growthPerTurn,
          thinkingPct: state.thinkingPct,
          forks: state.forks,
          checkpoint: state.checkpoint,
          cheapOffload: state.cheapOffload,
          cacheHitPct: state.cacheHitPct
        }
      : {
          turns: state.turns,
          basePrompt: state.basePrompt,
          mcpServers: 0,
          growthPerTurn: state.growthPerTurn,
          thinkingPct: state.thinkingPct,
          forks: state.forks,
          checkpoint: "both",
          cheapOffload: 75,
          cacheHitPct: state.cacheHitPct
        };

    var guarded = runCurve(guardedParams);
    var active = hasUserGuards ? guarded : monolith;

    // Minute-by-minute 5h rolling window & telemetry-lag simulation
    var duration = state.windowMin || (state.lagMin >= 12 && state.forks >= 6 ? 20 : 70);
    var startQ = state.startFiveH || 11;
    var activeSeries = [];
    var laggedSeries = [];
    var safeSeries = [];

    // Safe reference for 5h view: wave-capped (max 3 frontier-equiv) + 75% cheap offload + 90% hold
    var safeOffload = Math.max(state.cheapOffload, 75);
    var safeForks = Math.min(state.forks, Math.max(1, Math.min(3, state.forks)));
    var safeCurve = runCurve({
      turns: state.turns,
      basePrompt: state.basePrompt,
      mcpServers: hasUserGuards ? state.mcpServers : 0,
      growthPerTurn: state.growthPerTurn,
      thinkingPct: state.thinkingPct,
      forks: safeForks,
      checkpoint: hasUserGuards && state.checkpoint !== "off" ? state.checkpoint : "both",
      cheapOffload: safeOffload,
      cacheHitPct: state.cacheHitPct
    });

    var holdCrossMin = null;
    var holdCrossLaggedVal = null;
    var lockoutMin = null;

    for (var m = 0; m <= duration; m++) {
      var frac = duration > 0 ? m / duration : 1;
      var idx = Math.min(active.points.length - 1, Math.floor(frac * (active.points.length - 1)));
      var burnActual = m === 0 ? 0 : active.points[idx].fiveHPct;
      var actualQ = startQ + burnActual;

      var safeIdx = Math.min(safeCurve.points.length - 1, Math.floor(frac * (safeCurve.points.length - 1)));
      var burnSafe = m === 0 ? 0 : safeCurve.points[safeIdx].fiveHPct;
      var safeQ = Math.min(HARD_HOLD_PCT - 2, startQ + burnSafe);

      activeSeries.push({ min: m, pct: actualQ });
      safeSeries.push({ min: m, pct: safeQ });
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

    return {
      hasUserGuards: hasUserGuards,
      monolith: monolith,
      guarded: guarded,
      active: active,
      savingsPct: savingsPct,
      costMultiplier: costMultiplier,
      fiveH: {
        duration: duration,
        startQ: startQ,
        activeSeries: activeSeries,
        laggedSeries: laggedSeries,
        safeSeries: safeSeries,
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

  function renderCumulativeChart(svg, sim, state) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    var W = 680;
    var H = 270;
    var pad = { top: 20, right: 56, bottom: 34, left: 56 };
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
      var tokVal = pctVal * WEEKLY_TOKENS_PER_PCT;
      svg.appendChild(svgEl("text", {
        x: pad.left - 8,
        y: (yPos + 3.5).toFixed(1),
        "text-anchor": "end",
        "font-size": 10,
        fill: "var(--cb-axis)"
      }, fmtCompactTokens(tokVal)));
      svg.appendChild(svgEl("text", {
        x: pad.left + plotW + 8,
        y: (yPos + 3.5).toFixed(1),
        "text-anchor": "start",
        "font-size": 10,
        fill: "var(--cb-axis)"
      }, Math.round(pctVal) + "%"));
    }

    // X-axis ticks (Turns)
    var xTicks = 5;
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
        y: pad.top + plotH + 17,
        "text-anchor": "middle",
        "font-size": 10,
        fill: "var(--cb-axis)"
      }, "T" + tVal));
    }

    // Axis titles
    svg.appendChild(svgEl("text", {
      x: pad.left,
      y: 12,
      "text-anchor": "start",
      "font-size": 9.5,
      "font-weight": 700,
      fill: "var(--cb-axis)"
    }, "CUMULATIVE FRESH INPUT"));

    svg.appendChild(svgEl("text", {
      x: pad.left + plotW,
      y: 12,
      "text-anchor": "end",
      "font-size": 9.5,
      "font-weight": 700,
      fill: "var(--cb-axis)"
    }, "WEEKLY QUOTA (600k = 1%)"));

    svg.appendChild(svgEl("text", {
      x: pad.left + plotW / 2,
      y: H - 3,
      "text-anchor": "middle",
      "font-size": 9.5,
      fill: "var(--cb-axis)"
    }, "Session Turn Index (hover or tap chart to inspect)"));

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
        "font-size": 9.5,
        "font-weight": 700,
        fill: "var(--cb-accent)"
      }, "90% HARD HOLD GATE"));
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
            "Monolith: " + fmtTokens(mp.cumWeighted) + " (" + mp.weeklyPct.toFixed(1) + "% wk | ctx " + fmtTokens(mp.ctx) + ")",
            (sim.hasUserGuards ? "Your Guard: " : "Split Ref: ") + fmtTokens(gp.cumWeighted) + " (" + gp.weeklyPct.toFixed(1) + "% wk | ctx " + fmtTokens(gp.ctx) + ")"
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

    var W = 680;
    var H = 270;
    var pad = { top: 20, right: 52, bottom: 34, left: 52 };
    var plotW = W - pad.left - pad.right;
    var plotH = H - pad.top - pad.bottom;

    var fh = sim.fiveH;
    var duration = fh.duration;
    var yMax = Math.max(110, Math.ceil((fh.endFiveH * 1.08) / 20) * 20);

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
        "font-size": 10,
        fill: "var(--cb-axis)"
      }, v + "%"));
    }

    // X-axis ticks (Minutes)
    var xSteps = 4;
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
        y: pad.top + plotH + 17,
        "text-anchor": "middle",
        "font-size": 10,
        fill: "var(--cb-axis)"
      }, mVal + "m"));
    }

    svg.appendChild(svgEl("text", {
      x: pad.left,
      y: 12,
      "text-anchor": "start",
      "font-size": 9.5,
      "font-weight": 700,
      fill: "var(--cb-axis)"
    }, "5-HOUR ROLLING QUOTA WINDOW (%)"));

    var forksRounded = Math.max(1, Math.round(state.forks));
    var lagRounded = Math.max(0, Math.round(state.lagMin));

    svg.appendChild(svgEl("text", {
      x: pad.left + plotW,
      y: 12,
      "text-anchor": "end",
      "font-size": 9.5,
      "font-weight": 700,
      fill: "var(--cb-axis)"
    }, forksRounded + " FORK" + (forksRounded > 1 ? "S" : "") + " · " + lagRounded + "m METER LAG"));

    svg.appendChild(svgEl("text", {
      x: pad.left + plotW / 2,
      y: H - 3,
      "text-anchor": "middle",
      "font-size": 9.5,
      fill: "var(--cb-axis)"
    }, "Elapsed Minutes (hover or tap chart to inspect lag gap)"));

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
      "font-size": 9.5,
      "font-weight": 700,
      fill: "var(--cb-accent)"
    }, "90% HARD HOLD GATE"));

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

    // Safe split-lane + wave-cap reference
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

    // Actual 5h quota curve (solid danger)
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
      var calloutX = Math.min(pad.left + plotW - 10, Math.max(pad.left + 120, cx - 6));
      var noteText = lagRounded > 0
        ? "90% @ " + fh.holdCrossMin + "m (gauge: " + fh.holdCrossLaggedVal.toFixed(0) + "%)"
        : "Crosses 90% @ " + fh.holdCrossMin + "m";
      svg.appendChild(svgEl("text", {
        x: calloutX.toFixed(1),
        y: Math.max(pad.top + 12, cy - 8).toFixed(1),
        "text-anchor": "end",
        "font-size": 9.5,
        "font-weight": 700,
        fill: "var(--cb-danger)"
      }, noteText));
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
          "Actual 5h Quota: " + aPt.pct.toFixed(1) + "%"
        ];

        if (lagRounded > 0) {
          hoverDotL.setAttribute("cx", x.toFixed(1));
          hoverDotL.setAttribute("cy", yForPct(lPt.pct).toFixed(1));
          hoverDotL.setAttribute("visibility", "visible");
          lines.push("Lagged Gauge (-" + lagRounded + "m): " + lPt.pct.toFixed(1) + "% (blind gap " + (aPt.pct - lPt.pct).toFixed(1) + " pts)");
        } else {
          hoverDotL.setAttribute("visibility", "hidden");
        }
        lines.push("Wave-Cap + Split Ref: " + sPt.pct.toFixed(1) + "%");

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

  function buildDiagnosis(sim, state) {
    var active = sim.active;
    var fh = sim.fiveH;
    var forksR = Math.max(1, Math.round(state.forks));
    var lagR = Math.max(0, Math.round(state.lagMin));
    var thinkR = Math.round(state.thinkingPct);
    var offloadR = Math.round(state.cheapOffload);
    var mcpR = Math.max(0, Math.round(state.mcpServers));
    var turnsR = Math.max(1, Math.round(state.turns));

    // Case 1: Severe telemetry-lag overshoot in parallel burst
    if (forksR >= 4 && lagR >= 10 && fh.holdCrossMin !== null) {
      return {
        tone: "danger",
        tag: "BLIND OVERSHOOT",
        html:
          "With <strong>" + forksR + " parallel frontier forks</strong> and a <strong>" + lagR + "-minute</strong> gauge lag, actual 5h burn crosses the <strong>90% Hard Hold</strong> at minute " + fh.holdCrossMin +
          " while the stale provider meter still reads <strong>" + fh.holdCrossLaggedVal.toFixed(0) + "%</strong>. Cap concurrent frontier waves at <code>&lt;=3</code>, enforce two-timestamp freshness checks, and offload bulk workers to a cheap lane."
      };
    }

    // Case 2: Parallel fork meltdown without offload
    if (forksR >= 4 && offloadR < 40 && fh.endFiveH >= 75) {
      return {
        tone: "danger",
        tag: "FORK MULTIPLIER",
        html:
          "<strong>" + forksR + " inheriting frontier forks</strong> drive the 5h window from <strong>" + fh.startQ + "% to " + fh.endFiveH.toFixed(1) + "%</strong> in " + fh.duration + " minutes (" + fmtTokens(active.totalWeighted) + " fresh input). Routing 75%+ of bulk worker tasks to a cheap lane drops the same burst to <strong>" + fh.endSafeFiveH.toFixed(1) + "%</strong>."
      };
    }

    // Case 3: Unbounded monolith with thinking effort lowered — expose the fallacy
    if (!sim.hasUserGuards && thinkR <= 14 && active.weeklyPct >= 40) {
      var savedByThinking = 20 - thinkR;
      return {
        tone: "warn",
        tag: "WRONG LEVER",
        html:
          "Cutting reasoning effort to <strong>" + thinkR + "% (" + thinkingTierLabel(thinkR) + ")</strong> trims only ~<strong>" + savedByThinking + "%</strong> of burn while your unbounded transcript still consumes <strong>" + fmtTokens(active.totalWeighted) + "</strong> (" + active.weeklyPct.toFixed(1) + "% weekly). Keep reasoning at <code>max</code> and enable a <strong>120-turn / 6M-token</strong> checkpoint to save <strong>" + sim.savingsPct.toFixed(0) + "%</strong>."
      };
    }

    // Case 4: Unbounded monolith context-resending diagnosis
    if (!sim.hasUserGuards) {
      var crossTurn = active.replayCrossTurn || Math.min(turnsR, 45);
      var crossPct = active.replayCrossTurn ? active.replayCrossPct.toFixed(1) : "98.5";
      var mcpNote = mcpR > 0
        ? " Scoped MCP profiles alone trim <strong>" + fmtTokens(mcpR * MCP_TOKENS_PER_SERVER) + "/turn</strong> of idle schema tax."
        : "";
      return {
        tone: active.weeklyPct >= 90 ? "danger" : "warn",
        tag: "CHECKPOINT NOW",
        html:
          "At turn <strong>" + crossTurn + "</strong>, your system prompt + history replay crosses <strong>" + crossPct + "%</strong> of every turn (peak context <strong>" + fmtTokens(active.peakCtx) + "</strong>, <strong>" + Math.round(active.ioRatio) + ":1</strong> I/O) — checkpoint to <code>STATE.yaml</code> + <code>HANDOFF.md</code> at 120 turns or 6M tokens to cut frontier burn by <strong>" + sim.savingsPct.toFixed(1) + "%</strong>." + mcpNote
      };
    }

    // Case 5: Guarded regime active!
    var cpCount = sim.guarded.checkpointTurns.length;
    var cpSummary = cpCount > 0
      ? "<strong>" + cpCount + " mechanical checkpoint" + (cpCount === 1 ? "" : "s") + "</strong>"
      : "<strong>0 checkpoints</strong> (turn count below trigger)";
    return {
      tone: active.weeklyPct >= 90 ? "warn" : "good",
      tag: "GUARDED REGIME",
      html:
        cpSummary + " plus <strong>" + offloadR + "% cheap-lane offload</strong> reduce frontier-equivalent burn from <strong>" + fmtTokens(sim.monolith.totalWeighted) + "</strong> to <strong>" + fmtTokens(active.totalWeighted) + "</strong> (<strong>" + sim.savingsPct.toFixed(1) + "% saved</strong>, <strong>" + sim.costMultiplier.toFixed(1) + "&times;</strong> leaner) while preserving <code>" + thinkingTierLabel(thinkR) + "</code> reasoning on synthesis turns."
    };
  }

  function buildGuardConfig(state, sim) {
    var maxTurns = state.checkpoint === "tokens6m" ? "null" : "120";
    var maxTokens = state.checkpoint === "turns120" ? "null" : "6000000";
    var activeGate = state.checkpoint === "off"
      ? "# WARNING: checkpoints currently OFF in simulator — recommended mechanical bounds below:"
      : "# Active mechanical guard matching your simulator settings:";
    var waveCap = Math.min(3, Math.max(1, Math.round(state.forks)));
    var offload = Math.max(Math.round(state.cheapOffload), 75);

    return [
      activeGate,
      "session_guard:",
      "  max_turns: " + maxTurns + "                  # pause + write STATE.yaml & HANDOFF.md",
      "  max_fresh_input_tokens: " + maxTokens + "  # ~10% weekly ceiling per session",
      "  handoff_brief_max_chars: 6000   # ~1.5k tokens carried across reset",
      "  reasoning_effort: " + thinkingTierLabel(state.thinkingPct) + "           # keep judgment high; shrink transcript instead",
      "  mcp_profile: scoped             # drop unused servers (-4.5k tokens/server/turn)",
      "quota_guard:",
      "  hard_hold_pct: 90               # stop spawning forks; active workers wrap up",
      "  max_parallel_frontier_forks: " + waveCap + "  # never default sub-agents to inherit flagship",
      "  cheap_lane_offload_pct: " + offload + "      # deterministic scripts + bulk worker lane",
      "  telemetry_max_age_sec: 1800     # two-timestamp freshness; stale -> unknown, never 0%",
      "  close_stdin: /dev/null          # prevent non-interactive CLI pipe hangs",
      "# Projected savings vs unbounded monolith: " + sim.savingsPct.toFixed(1) + "% (" + fmtTokens(sim.monolith.totalWeighted) + " -> " + fmtTokens(sim.guarded.totalWeighted) + ")"
    ].join("\n");
  }

  function initSimulator() {
    var root = document.getElementById("cb-app");
    if (!root || root.dataset.cbBound === "1") return;
    root.dataset.cbBound = "1";

    var state = Object.assign({}, PRESETS.monolith);
    var activePresetKey = "monolith";
    var animFrame = null;
    var activeChartHandle = null;

    var el = {
      presetStatus: root.querySelector("#cb-preset-status"),
      presetBtns: root.querySelectorAll(".cb-preset-btn"),
      tabBtns: root.querySelectorAll(".cb-tab-btn"),
      segBtns: root.querySelectorAll(".cb-seg-btn"),
      resetBtn: root.querySelector("#cb-reset-btn"),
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
      el.readouts.forks.textContent = Math.round(state.forks) + (Math.round(state.forks) === 1 ? " session" : " forks");
      el.readouts.cheapOffload.textContent = Math.round(state.cheapOffload) + "% bulk";
      el.readouts.lagMin.textContent = Math.round(state.lagMin) + " min";
      el.readouts.cacheHitPct.textContent = Math.round(state.cacheHitPct) + "% cached";

      for (var s = 0; s < el.segBtns.length; s++) {
        el.segBtns[s].setAttribute("aria-pressed", el.segBtns[s].getAttribute("data-cp") === state.checkpoint ? "true" : "false");
      }

      for (var p = 0; p < el.presetBtns.length; p++) {
        el.presetBtns[p].setAttribute("aria-pressed", el.presetBtns[p].getAttribute("data-preset") === activePresetKey ? "true" : "false");
      }

      for (var t = 0; t < el.tabBtns.length; t++) {
        el.tabBtns[t].setAttribute("aria-selected", el.tabBtns[t].getAttribute("data-view") === state.view ? "true" : "false");
      }

      el.presetStatus.textContent = activePresetKey && PRESETS[activePresetKey]
        ? "Preset: " + PRESETS[activePresetKey].label
        : "Custom scenario";
    }

    function renderLegend(sim) {
      if (state.view === "cumulative") {
        el.legend.innerHTML =
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--danger"></span>Unbounded Monolith</span>' +
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--good"></span>' +
          (sim.hasUserGuards ? "Your Guarded Config" : "Plain-File + Split Ref") +
          "</span>" +
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--gate"></span>90% Hold Gate</span>';
        el.chartFoot.textContent =
          "Calibrated to ~600k fresh uncached input = 1% weekly window · Guarded curve carries a 1.5k-token STATE.yaml + HANDOFF.md brief across resets.";
      } else {
        el.legend.innerHTML =
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--danger"></span>Actual 5h Quota %</span>' +
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--warn"></span>Lagged Meter (-' + Math.round(state.lagMin) + "m)</span>" +
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--good"></span>Wave-Cap + Split Ref</span>' +
          '<span class="cb-legend-item"><span class="cb-swatch cb-swatch--gate"></span>90% Hold Gate</span>';
        el.chartFoot.textContent =
          "Calibrated to ~240k fresh input = 1% rolling 5h window · Shaded amber gap shows quota burned invisibly while telemetry is stale.";
      }
    }

    function render() {
      syncControlsFromState();
      var sim = simulateAll(state);
      var active = sim.active;
      var fh = sim.fiveH;

      // KPI 1: Total Input Tokens
      el.kpiTokensVal.textContent = fmtTokens(active.totalWeighted);
      el.kpiTokensSub.textContent = sim.hasUserGuards
        ? "vs " + fmtTokens(sim.monolith.totalWeighted) + " monolith (" + sim.savingsPct.toFixed(1) + "% saved)"
        : "vs " + fmtTokens(sim.guarded.totalWeighted) + " guarded (" + sim.savingsPct.toFixed(1) + "% reducible)";
      el.kpiTokensCard.setAttribute("data-tone", sim.hasUserGuards ? "good" : (active.totalWeighted >= 50000000 ? "danger" : "warn"));

      // KPI 2: Input:Output Ratio
      el.kpiIoVal.textContent = Math.max(1, Math.round(active.ioRatio)) + " : 1";
      el.kpiIoSub.textContent = "avg " + fmtTokens(active.avgInputPerTurn) + "/turn · peak " + fmtTokens(active.peakCtx);
      el.kpiIoCard.setAttribute("data-tone", active.ioRatio >= 200 ? "danger" : (active.ioRatio >= 80 ? "warn" : "good"));

      // KPI 3: Quota Burn % (Weekly + 5h)
      if (state.view === "fiveh") {
        el.kpiQuotaVal.textContent = fmtPct(fh.endFiveH) + " 5h";
        el.kpiQuotaSub.textContent =
          "weekly +" + fmtPct(active.weeklyPct) + (state.lagMin > 0 ? " · lagged gauge " + fh.endLaggedFiveH.toFixed(0) + "%" : "");
        el.kpiQuotaCard.setAttribute("data-tone", fh.endFiveH >= HARD_HOLD_PCT ? "danger" : (fh.endFiveH >= CAUTION_PCT ? "warn" : "good"));
      } else {
        el.kpiQuotaVal.textContent = fmtPct(active.weeklyPct) + " wk";
        el.kpiQuotaSub.textContent = "5h burst " + fmtPct(fh.endFiveH) + " (starts " + fh.startQ + "%)";
        el.kpiQuotaCard.setAttribute("data-tone", active.weeklyPct >= HARD_HOLD_PCT ? "danger" : (active.weeklyPct >= CAUTION_PCT ? "warn" : "good"));
      }

      // KPI 4: Effective Cost Multiplier
      if (sim.hasUserGuards) {
        var frac = sim.costMultiplier > 0 ? 1 / sim.costMultiplier : 1;
        el.kpiMultVal.textContent = frac.toFixed(2) + "x";
        el.kpiMultSub.textContent = sim.costMultiplier.toFixed(1) + "x cheaper than monolith";
        el.kpiMultCard.setAttribute("data-tone", "good");
      } else {
        el.kpiMultVal.textContent = sim.costMultiplier.toFixed(1) + "x";
        el.kpiMultSub.textContent = "vs Plain-File + Split Lane";
        el.kpiMultCard.setAttribute("data-tone", sim.costMultiplier >= 4 ? "danger" : (sim.costMultiplier >= 2 ? "warn" : "accent"));
      }

      // Live diagnosis
      var diag = buildDiagnosis(sim, state);
      el.diagnosis.setAttribute("data-tone", diag.tone);
      el.diagnosis.innerHTML = '<span class="cb-diagnosis-tag">' + diag.tag + "</span>" + diag.html;

      // Render active SVG chart
      renderLegend(sim);
      el.tooltip.setAttribute("data-visible", "false");
      if (state.view === "cumulative") {
        activeChartHandle = renderCumulativeChart(el.svg, sim, state);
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
      state.checkpoint = target.checkpoint;
      state.view = target.view;
      state.startFiveH = target.startFiveH;
      state.windowMin = target.windowMin;

      if (animFrame) {
        cancelAnimationFrame(animFrame);
        animFrame = null;
      }

      var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var numericKeys = ["turns", "basePrompt", "mcpServers", "growthPerTurn", "thinkingPct", "forks", "cheapOffload", "lagMin", "cacheHitPct"];

      if (reducedMotion) {
        for (var r = 0; r < numericKeys.length; r++) {
          state[numericKeys[r]] = target[numericKeys[r]];
        }
        render();
        return;
      }

      var startVals = {};
      for (var i = 0; i < numericKeys.length; i++) {
        startVals[numericKeys[i]] = state[numericKeys[i]];
      }
      var startTime = performance.now();
      var dur = 240;

      function step(now) {
        if (!document.body.contains(root)) return;
        var t = Math.min(1, (now - startTime) / dur);
        var ease = 1 - Math.pow(1 - t, 3);
        for (var j = 0; j < numericKeys.length; j++) {
          var k = numericKeys[j];
          state[k] = startVals[k] + (target[k] - startVals[k]) * ease;
        }
        if (t >= 1) {
          for (var f = 0; f < numericKeys.length; f++) {
            state[numericKeys[f]] = target[numericKeys[f]];
          }
          animFrame = null;
          render();
        } else {
          render();
          animFrame = requestAnimationFrame(step);
        }
      }
      animFrame = requestAnimationFrame(step);
    }

    // Slider input bindings
    var sliderKeys = Object.keys(el.sliders);
    for (var sk = 0; sk < sliderKeys.length; sk++) {
      (function (key) {
        var input = el.sliders[key];
        if (!input) return;
        input.addEventListener("input", function () {
          if (animFrame) {
            cancelAnimationFrame(animFrame);
            animFrame = null;
          }
          state[key] = Number(input.value);
          if (key === "lagMin" && state.lagMin >= 10 && state.forks >= 4) {
            state.windowMin = 20;
          } else if (key === "forks" && state.forks <= 3) {
            state.windowMin = 70;
          }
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
        applyPreset("monolith");
      });
    }

    if (el.copyBtn) {
      el.copyBtn.addEventListener("click", function () {
        var text = el.configPre.textContent || "";
        function markCopied() {
          el.copyBtn.textContent = "Copied";
          setTimeout(function () { el.copyBtn.textContent = "Copy guard config"; }, 1600);
        }
        function fallbackCopy() {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); } catch (e) {}
          document.body.removeChild(ta);
          markCopied();
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(markCopied, fallbackCopy);
        } else {
          fallbackCopy();
        }
      });
    }

    // Interactive SVG pointer inspection
    function handlePointer(clientX) {
      if (!activeChartHandle) return;
      var rect = el.svg.getBoundingClientRect();
      if (!rect.width) return;
      var svgX = ((clientX - rect.left) / rect.width) * activeChartHandle.W;
      var norm = (svgX - activeChartHandle.pad.left) / activeChartHandle.plotW;
      norm = Math.max(0, Math.min(1, norm));
      var info = activeChartHandle.inspectAtNorm(norm);
      if (!info) return;

      el.tooltip.textContent = info.lines.join("\n");
      el.tooltip.style.whiteSpace = "pre-line";
      if (info.xNorm > 0.56) {
        el.tooltip.style.left = "0.6rem";
        el.tooltip.style.right = "auto";
      } else {
        el.tooltip.style.left = "auto";
        el.tooltip.style.right = "0.6rem";
      }
      el.tooltip.setAttribute("data-visible", "true");
    }

    el.svg.addEventListener("mousemove", function (ev) {
      handlePointer(ev.clientX);
    });
    el.svg.addEventListener("touchmove", function (ev) {
      if (ev.touches && ev.touches.length) {
        handlePointer(ev.touches[0].clientX);
      }
    }, { passive: true });
    el.svg.addEventListener("mouseleave", function () {
      if (activeChartHandle) activeChartHandle.clearInspect();
      el.tooltip.setAttribute("data-visible", "false");
    });

    render();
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

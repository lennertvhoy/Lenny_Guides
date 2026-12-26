---
title: "When should you review what you learned?"
description: Try a lucky guess and compare predicted recall after early, last-minute and spaced reviews with the same tasks and ratings.
---

# When should you review what you learned? { #interactive-lab-fsrs-5-memory-decay-readiness-visualizer }

A lucky guess on a multiple-choice question tells you little about solving a new problem. **Recall** estimates the chance of remembering one answer on a given day. **Readiness** asks whether your work shows you can move on.

The simple rule scores your last answer. The cautious rule, inspired by the [StudyState](../workflows/studystate.md) study planner, also checks task variety and spacing. Neither score out of 100 predicts your exam grade.

[Start with One Lucky Guess](#fs-app). If you switch rules, will the recall estimate from the Free Spaced Repetition Scheduler (FSRS-5) change too?

Runs in your browser with JavaScript. No account or installation needed.

<div class="fs-lab" id="fs-app">
  <p class="fs-panel-sub" style="margin: 0 0 0.65rem 0; line-height: 1.5;">
    <code>R(t)</code> is predicted recall after <code>t</code> days. Stability <code>S</code> is the time until recall falls to 90%. The readiness check asks whether you have shown enough evidence to move on.
  </p>
  <!-- Mode switcher -->
  <div class="fs-mode-tabs" role="tablist" aria-label="FSRS visualizer mode">
    <button type="button" class="fs-mode-tab" role="tab" id="fs-single-tab" data-mode="single" aria-controls="fs-single-panel" aria-selected="true">One timeline &amp; readiness</button>
    <button type="button" class="fs-mode-tab" role="tab" id="fs-duel-tab" data-mode="duel" aria-controls="fs-duel-panel" aria-selected="false">Compare three schedules</button>
  </div>

  <!-- Exam-Day Schedule Duel Panel -->
  <div class="fs-duel-panel" id="fs-duel-panel" role="tabpanel" aria-labelledby="fs-duel-tab" hidden>
    <div class="fs-panel-head">
      <span class="fs-panel-title">Same tasks and ratings, different review days</span>
      <span class="fs-panel-sub">The two blocks use half-day gaps. The late block ends one day before the exam. The spaced schedule uses FSRS intervals shortened when necessary to fit. Change the exam day to rebuild the schedules.</span>
    </div>

    <div class="fs-duel-controls">
      <div class="fs-duel-ctrl">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-duel-count">Identical Review Count</label>
          <span class="fs-slider-val" id="fs-duel-count-val">5 reviews</span>
        </div>
        <input class="fs-range" id="fs-duel-count" type="range" min="3" max="8" step="1" value="5">
      </div>
      <div class="fs-duel-ctrl">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-duel-exam">Exam Day</label>
          <span class="fs-slider-val" id="fs-duel-exam-val">Day 45</span>
        </div>
        <input class="fs-range" id="fs-duel-exam" type="range" min="14" max="120" step="1" value="45">
      </div>
      <div class="fs-duel-ctrl">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-duel-ret">Target Retention</label>
          <span class="fs-slider-val" id="fs-duel-ret-val">90%</span>
        </div>
        <input class="fs-range" id="fs-duel-ret" type="range" min="80" max="95" step="1" value="90">
      </div>
      <div class="fs-duel-ctrl">
        <label class="fs-slider-label" for="fs-duel-profile">Assumed Rating Profile</label>
        <select class="fs-select" id="fs-duel-profile">
          <option value="good">All Good (correct · medium)</option>
          <option value="hard_start">Hard start → Good (realistic climb)</option>
          <option value="mixed">Good + Easy mix (strong recall)</option>
        </select>
      </div>
      <div class="fs-duel-ctrl">
        <label class="fs-slider-label" for="fs-duel-tasks">Tasks in every schedule</label>
        <select class="fs-select" id="fs-duel-tasks">
          <option value="varied">Same mix of tasks</option>
          <option value="single">Recall only</option>
        </select>
      </div>
    </div>
    <p class="fs-panel-sub">The target is the recall probability used to set review intervals. Select recall only to check how the teaching rule responds to a single task type. The dates and memory estimates stay the same.</p>
    <p class="fs-panel-sub" id="fs-duel-sequence"></p>
    <div class="fs-duel-kpis" aria-live="polite">
      <div class="fs-duel-kpi">
        <span class="fs-duel-kpi-k">Recall on exam day</span>
        <span class="fs-duel-kpi-v" id="fs-duel-exam-r">--</span>
        <span class="fs-duel-kpi-sub" id="fs-duel-exam-sub">--</span>
      </div>
      <div class="fs-duel-kpi">
        <span class="fs-duel-kpi-k">Lowest recall from first review through exam</span>
        <span class="fs-duel-kpi-v" id="fs-duel-min-r">--</span>
        <span class="fs-duel-kpi-sub" id="fs-duel-min-sub">--</span>
      </div>
      <div class="fs-duel-kpi">
        <span class="fs-duel-kpi-k">Final stability in days</span>
        <span class="fs-duel-kpi-v" id="fs-duel-stab">--</span>
        <span class="fs-duel-kpi-sub" id="fs-duel-stab-sub">--</span>
      </div>
      <div class="fs-duel-kpi">
        <span class="fs-duel-kpi-k">Readiness on exam day (out of 100)</span>
        <span class="fs-duel-kpi-v" id="fs-duel-work">--</span>
        <span class="fs-duel-kpi-sub" id="fs-duel-work-sub">--</span>
      </div>
    </div>

    <div class="fs-duel-dates" id="fs-duel-dates"></div>
    <div class="fs-svg-wrap">
      <svg class="fs-chart-svg" id="fs-duel-svg" viewBox="0 0 760 280" role="img" aria-label="Early, last-minute and spaced review curves"></svg>
    </div>
    <div class="fs-chart-legend" aria-hidden="true">
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--cram"></span>Early block</span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--late"></span>Last minute</span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--spaced"></span>Spaced</span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--target"></span>Target retention <span class="fs-target-value"></span></span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--exam"></span>Exam Day marker</span>
    </div>
    <p class="fs-duel-note" id="fs-duel-note" aria-live="polite"></p>
  </div>

  <!-- Single Timeline & Readiness Gate Panel (hidden while Duel tab is active) -->
  <div id="fs-single-panel" role="tabpanel" aria-labelledby="fs-single-tab">
  <!-- 1. Realistic Learner Presets -->
  <div class="fs-presets-bar" role="group" aria-label="Realistic learner presets">
    <span class="fs-eyebrow">Choose a review history</span>
    <button type="button" class="fs-preset-btn" data-preset="lucky" aria-pressed="true">One Lucky Guess</button>
    <button type="button" class="fs-preset-btn" data-preset="crammer" aria-pressed="false">Early review block</button>
    <button type="button" class="fs-preset-btn" data-preset="steady" aria-pressed="false">Steady FSRS Spacing</button>
    <button type="button" class="fs-preset-btn" data-preset="holiday" aria-pressed="false">Forgot After Holiday</button>
    <button type="button" class="fs-preset-btn" data-preset="mastery" aria-pressed="false">Exam-Ready Mastery</button>
    <p class="fs-preset-caption" id="fs-preset-caption" aria-live="polite"></p>
  </div>

  <div class="fs-gate-box">
    <div class="fs-gate-header">
      <span class="fs-gate-title">Switch rules and compare the scores. Does the recall estimate change?</span>
      <button type="button" class="fs-switch" id="fs-gate-switch" aria-label="Use the cautious StudyState rule" role="switch" aria-checked="true">
        <span class="fs-switch-knob" aria-hidden="true"></span>
        <span id="fs-gate-switch-text">ON · StudyState Gate</span>
      </button>
    </div>
    <div class="fs-gate-compare">
      <div class="fs-compare-col" id="fs-compare-studystate"></div>
      <div class="fs-compare-col" id="fs-compare-naive"></div>
    </div>
    <p class="fs-gate-reason" id="fs-gate-reason" aria-live="polite"></p>
  </div>

  <div id="fs-followup" class="fs-panel">
    <strong>A learner picks €80 as the price after a 20% discount on €100. Which follow-up could expose a lucky guess?</strong>
    <div class="fs-util-row">
      <button type="button" class="fs-btn-subtle" data-followup="repeat">Repeat the same choices</button>
      <button type="button" class="fs-btn-subtle" data-followup="explain">Ask for the calculation on €60</button>
    </div>
    <span id="fs-followup-result" aria-live="polite"></span>
  </div>

  <!-- 2. Live Metric Readout Cards -->
  <div class="fs-kpi-grid" aria-live="polite">
    <div class="fs-kpi">
      <span class="fs-kpi-label">Current Recall R(now)</span>
      <span class="fs-kpi-value" id="fs-kpi-rnow">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-rnow-sub">--</span>
    </div>
    <div class="fs-kpi">
      <span class="fs-kpi-label">Stability S (90% Window)</span>
      <span class="fs-kpi-value" id="fs-kpi-stability">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-stability-sub">--</span>
    </div>
    <div class="fs-kpi">
      <span class="fs-kpi-label">Difficulty D (1–10)</span>
      <span class="fs-kpi-value" id="fs-kpi-difficulty">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-difficulty-sub">--</span>
    </div>
    <div class="fs-kpi">
      <span class="fs-kpi-label">Next Scheduled Review</span>
      <span class="fs-kpi-value" id="fs-kpi-nextdue">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-nextdue-sub">--</span>
    </div>
    <div class="fs-kpi">
      <span class="fs-kpi-label">Exam-Day Recall R(exam)</span>
      <span class="fs-kpi-value" id="fs-kpi-examr">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-examr-sub">--</span>
    </div>
    <div class="fs-kpi fs-kpi-verdict" id="fs-kpi-verdict-card" data-tier="fragile">
      <span class="fs-kpi-label">Readiness Gate Verdict</span>
      <span class="fs-kpi-value" id="fs-kpi-verdict">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-verdict-sub">--</span>
      <span class="fs-kpi-sub" id="fs-skips"></span>
    </div>
  </div>

  <!-- 3. Crisp Responsive Inline SVG Forgetting Curve -->
  <div class="fs-chart-card">
    <div class="fs-chart-head">
      <span class="fs-chart-title">Power-Law Forgetting Curve: R(t, S) = (1 + (19/81) · t / S)<sup>−0.5</sup></span>
      <span class="fs-chart-hint">Click or drag to move today’s marker up to day 365</span>
    </div>
    <div class="fs-svg-wrap">
      <p class="fs-duel-note" id="fs-review-dates"></p>
      <svg class="fs-chart-svg" id="fs-chart-svg" viewBox="0 0 760 310" role="img" aria-label="Interactive FSRS-5 memory decay curve"></svg>
    </div>
    <div class="fs-chart-legend" aria-hidden="true">
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--curve"></span>R(t) decay &amp; forecast</span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--target"></span>Target retention <span class="fs-target-value"></span></span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--exam"></span>Exam Day marker</span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--overdue"></span>Overdue debt zone</span>
      <span class="fs-legend-item"><span class="fs-dot fs-dot--again"></span>Again</span>
      <span class="fs-legend-item"><span class="fs-dot fs-dot--hard"></span>Hard</span>
      <span class="fs-legend-item"><span class="fs-dot fs-dot--good"></span>Good</span>
      <span class="fs-legend-item"><span class="fs-dot fs-dot--easy"></span>Easy</span>
    </div>
  </div>

  <!-- 4. Interactive Controls: Review History Builder + Time Travel & Gate -->
  <div class="fs-controls-grid">
    <!-- Left Panel: Review History Builder -->
    <div class="fs-panel">
      <div class="fs-panel-head">
        <span class="fs-panel-title">Review History Builder</span>
        <span class="fs-panel-sub">Pick day gap, then append a rating</span>
      </div>

      <div class="fs-gap-row" role="group" aria-label="Elapsed day gap before next review">
        <button type="button" class="fs-gap-btn" data-gap="0.5" aria-pressed="false">+0.5d</button>
        <button type="button" class="fs-gap-btn" data-gap="1" aria-pressed="false">+1d</button>
        <button type="button" class="fs-gap-btn" data-gap="3" aria-pressed="false">+3d</button>
        <button type="button" class="fs-gap-btn" data-gap="7" aria-pressed="true">+7d</button>
        <button type="button" class="fs-gap-btn" data-gap="14" aria-pressed="false">+14d</button>
        <button type="button" class="fs-gap-btn" data-gap="30" aria-pressed="false">+30d</button>
        <button type="button" class="fs-gap-btn" data-gap="optimal" aria-pressed="false" title="Set gap to FSRS-5 next optimal interval">Optimal</button>
        <label class="fs-custom-gap" for="fs-custom-gap">
          <span>Custom:</span>
          <input class="fs-num-input" id="fs-custom-gap" type="number" min="0.25" max="365" step="0.25" value="7" aria-label="Custom elapsed days">
          <span>d</span>
        </label>
      </div>

      <div class="fs-rating-grid" role="group" aria-label="Append FSRS-5 review rating">
        <button type="button" class="fs-rate-btn fs-rate-btn--again" data-rating="1">
          <span class="fs-rate-name">Again [1]</span>
          <span class="fs-rate-meta">wrong / partial</span>
        </button>
        <button type="button" class="fs-rate-btn fs-rate-btn--hard" data-rating="2">
          <span class="fs-rate-name">Hard [2]</span>
          <span class="fs-rate-meta">correct · low</span>
        </button>
        <button type="button" class="fs-rate-btn fs-rate-btn--good" data-rating="3">
          <span class="fs-rate-name">Good [3]</span>
          <span class="fs-rate-meta">correct · med</span>
        </button>
        <button type="button" class="fs-rate-btn fs-rate-btn--easy" data-rating="4">
          <span class="fs-rate-name">Easy [4]</span>
          <span class="fs-rate-meta">correct · high</span>
        </button>
      </div>

      <div class="fs-util-row">
        <label for="fs-mode-select" class="fs-panel-sub">Evidence modes:</label>
        <select class="fs-select" id="fs-mode-select" aria-label="Evidence mode diversity">
          <option value="varied">Varied modes (recall / scenario / explain)</option>
          <option value="single">Single-mode only (recall only)</option>
        </select>
        <button type="button" class="fs-btn-subtle" id="fs-skip-btn" title="Log a StudyState review override without clearing debt">Skip Due (Override)</button>
        <button type="button" class="fs-btn-subtle" id="fs-undo-btn">Undo</button>
        <button type="button" class="fs-btn-subtle" id="fs-reset-btn">Clear All</button>
      </div>
      <p class="fs-panel-sub" style="margin: 0.35rem 0 0.5rem 0; font-size: 0.78rem;">
        The cautious rule needs at least two types of task. Skipping keeps the review open. If it is still in the future, the clock jumps two days past its due date. Share the link to replay the count and decision.
      </p>

      <p class="fs-panel-sub" aria-live="polite" id="fs-skip-feedback"></p>
      <div class="fs-history-list" id="fs-history-list" aria-label="Recorded review events"></div>
    </div>

    <!-- Simulated dates and recall target -->
    <div class="fs-panel">
      <div class="fs-panel-head">
        <span class="fs-panel-title">Change the dates and recall target</span>
        <span class="fs-panel-sub">Scrub up to 365 days forward</span>
      </div>

      <div class="fs-slider-block">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-clock-slider">Simulate Today's Date</label>
          <span class="fs-slider-val" id="fs-clock-val">Day 2</span>
        </div>
        <input class="fs-range" id="fs-clock-slider" type="range" min="0" max="365" step="1" value="2">
        <div class="fs-quick-jumps">
          <button type="button" class="fs-jump-btn" data-jump="last">Last Review</button>
          <button type="button" class="fs-jump-btn" data-jump="due">Due Day</button>
          <button type="button" class="fs-jump-btn" data-jump="exam">Exam Day</button>
          <button type="button" class="fs-jump-btn" data-jump="180">Day 180</button>
          <button type="button" class="fs-jump-btn" data-jump="365">Day 365</button>
        </div>
      </div>

      <div class="fs-slider-block">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-ret-slider">Target Retention (<code>desired_retention</code>)</label>
          <span class="fs-slider-val" id="fs-ret-val">90%</span>
        </div>
        <input class="fs-range" id="fs-ret-slider" type="range" min="80" max="95" step="1" value="90">
      </div>

      <div class="fs-slider-block">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-exam-slider">Exam Day Marker</label>
          <span class="fs-slider-val" id="fs-exam-val">Day 30</span>
        </div>
        <input class="fs-range" id="fs-exam-slider" type="range" min="7" max="180" step="1" value="30">
      </div>
      <output class="li-result" id="fs-time-result"></output>
    </div>
  </div>

  <!-- 5. Live YAML Preview tucked inside details -->
  <details style="margin-top: 1rem;">
    <summary><strong>Live StudyState YAML Preview</strong> (<code>reviews/REVIEW_STATE.yaml</code> &amp; <code>state/SKILL_MAP.yaml</code>)</summary>
    <div class="fs-yaml-card" style="margin-top: 0.65rem;">
      <div class="fs-yaml-head">
        <div class="fs-yaml-tabs" role="tablist" aria-label="YAML state preview">
          <button type="button" class="fs-yaml-tab" role="tab" data-tab="review" aria-selected="true">reviews/REVIEW_STATE.yaml</button>
          <button type="button" class="fs-yaml-tab" role="tab" data-tab="skill" aria-selected="false">state/SKILL_MAP.yaml</button>
        </div>
        <button type="button" class="fs-copy-btn" id="fs-copy-yaml">Copy YAML</button>
      </div>
      <pre class="fs-yaml-pre" id="fs-yaml-pre" aria-live="polite"></pre>
      <div class="fs-yaml-foot">
        <span>Plain files you can inspect, validate, and <code>git diff</code> across semesters.</span>
        <span class="fs-yaml-links">
          <a href="../../workflows/studystate/">Read StudyState Guide &rarr;</a>
          <a href="https://github.com/lennertvhoy/StudyState_Template" target="_blank" rel="noopener">StudyState_Template on GitHub &rarr;</a>
        </span>
      </div>
    </div>
  </details>
  </div> <!-- /#fs-single-panel -->

  <!-- 6. Share & Export Toolbar below main simulator -->
  <div class="li-toolbar" role="toolbar" aria-label="Experiment sharing and evidence export" style="margin-top: 1rem;">
    <div class="li-toolbar-group">
      <span class="li-toolbar-label">Share &amp; Export</span>
      <button type="button" class="li-btn li-btn--primary" id="fs-share-btn">Copy Shareable Link</button>
      <button type="button" class="li-btn" id="fs-toolbar-reset">Reset Defaults</button>
    </div>
    <div class="li-toolbar-group">
      <button type="button" class="li-btn" id="fs-export-md">Copy Markdown</button>
      <button type="button" class="li-btn" id="fs-export-json">Export JSON</button>
      <span class="li-status" id="fs-toolbar-status" aria-live="polite"></span>
    </div>
  </div>
</div>


The memory curve uses the 19 parameters of `fsrs-rs` v2.0.0 from [`StudyState_Template/scripts/review_state.py`](https://github.com/lennertvhoy/StudyState_Template/blob/main/scripts/review_state.py).

<noscript markdown="1">
<div class="admonition note">
<p class="admonition-title">JavaScript disabled: static FSRS-5 worked example</p>
<p>The interactive curve requires JavaScript, but the exact outputs computed by <code>StudyState_Template/scripts/review_state.py</code> (at 90% desired retention, 30-day cap) are shown below:</p>
</div>

| Scenario | Review Sequence | Final Stability `S` | Difficulty `D` | Predicted `R(t)` at Exam | Naive AI Tutor | StudyState Conservative Gate |
| :--- | :--- | ---: | ---: | ---: | :--- | :--- |
| **Early review block** | `D0 Hard`, `D0.5 Good`, `D1.0 Good`, `D1.5 Good` | `3.30 d` | `6.44` | `57.5%` (Day 30) | `exam-ready` (95, false green) | `fragile` (`practiced`, 55) |
| **Steady FSRS Spacing** | `D0 Good`, `+1d`, `+4d`, `+12d`, `+32d Good` | `101.89 d` | `5.24` | `95.6%` (Day 90) | `exam-ready` (95) | `exam-ready` (`confirmed`, 94) |
| **Forgot After Holiday** | `D0, D3, D12 Good` → `D57 Again` → `D58, D63 Good` | `14.64 d` | `6.75` | `83.5%` (Day 90) | `exam-ready` (95, false green) | `progressing` (`demonstrated`, 77) |
| **Exam-Ready Mastery** | `D0, D3 Good`, `D14 Easy`, `D44 Good`, `D90 Easy` | `411.69 d` | `3.60` | `99.2%` (Day 120) | `exam-ready` (100) | `exam-ready` (`confirmed`, 98) |
| **One Lucky Guess** | `D0 Easy` (1 single answer) | `15.69 d` | `3.22` | `83.1%` (Day 30) | `exam-ready` (100, false green) | `fragile` (`practiced`, 55) |
</noscript>

## Under the hood: FSRS-5 math & StudyState's gate

A review date depends on both your memory estimate and how long your teacher is willing to wait before checking again.

**Which day would you choose?** You review on day 20. The model estimates a 60-day interval. Your teacher limits gaps to 30 days. Work out both dates.

??? tip "Compare dates"
    The model suggests day 80 (20 + 60). The planner picks day 50 (20 + 30). An earlier check leaves time to correct a mistake before the next unit. The cap changes the appointment and leaves the memory estimate intact.

### 1. Power-law forgetting curve (`fsrs-rs` v2.0.0)

FSRS-5 models memory with two variables stored per item in `reviews/REVIEW_STATE.yaml`: **stability** `S` (days for recall probability to fall from 100% to 90%) and **difficulty** `D` (clamped to `[1.0, 10.0]`):

- **Retrievability:** `R(t, S) = (1 + (19/81) · (t / S))^(-0.5)`, calibrated so `R(S, S) = 0.90` exactly.
- **Next optimal interval:** `I(S, R_d) = (S / (19/81)) · (R_d^(-2) - 1)`. StudyState caps scheduled intervals at 30 days by default while letting underlying stability `S` grow freely.
- **Same-day cramming (`elapsed < 1d`):** Uses FSRS-5's short-term update `S' = S · exp(w17 · (G - 3 + w18))`, preventing rapid-fire same-day clicks from inflating long-term stability.
- **Post-lapse memory trace (`Again`):** Drops stability via `S'_f = min(S, w11 · D^(-w12) · ((S + 1)^w13 - 1) · exp(w14 · (1 - R)))` and nudges difficulty up, so forgetting hurts while relearning still recovers faster than starting from scratch.

### 2. StudyState `(grade, confidence)` to FSRS rating mapping

| StudyState Verdict | Learner Confidence | FSRS-5 Rating | Scheduler Effect |
| :--- | :--- | :--- | :--- |
| `wrong` / `incorrect` | `low` | `1` (`Again`) | Lapse (`lapses += 1`), reset interval to `0d` (same-day remediation) |
| `wrong` / `partial` | `medium` / `high` | `1` (`Again`) | Lapse (`lapses += 1`), reset interval to `1d` |
| `correct` | `low` | `2` (`Hard`) | Recall with `w15 = 0.2315` stability penalty, difficulty rises |
| `correct` | `medium` | `3` (`Good`) | Standard multi-day recall stability growth |
| `correct` | `high` | `4` (`Easy`) | Recall with `w16 = 2.9898` stability bonus, difficulty falls |

### 3. Why the Conservative Readiness Gate exists

The simple rule uses the last answer alone. The cautious rule in this lab also considers task variety, spacing and missed reviews.

1. **One right answer caps at `practiced` (`55/100`):** `validate_touched_state.py` rejects any skill claiming readiness `>= 70` with fewer than 2 distinct evidence records.
2. **Single-mode repetition stays `fragile`:** Answering flashcards in `recall` mode alone never confirms transfer into `scenario`, `troubleshoot`, or `explain-back`.
3. **Lapses and overrides block promotion:** A `wrong` answer clamps readiness `<= 30` (`weak`); skipping a due review appends an explicit `override_count` entry rather than silently clearing the queue.
4. **Date simulation catches stale confidence:** Running `scripts/run_tests.py --clock-offset-days 365` in CI verifies that overdue review queues surface before new material is allowed.

Continue in the [StudyState Guide](../workflows/studystate.md) or clone [`StudyState_Template`](https://github.com/lennertvhoy/StudyState_Template) to set up your own plain-file study repository.

/* FSRS-5 Memory Decay & StudyState Readiness Visualizer
 * Exact 19-parameter fsrs-rs v2.0.0 math ported 1:1 from StudyState_Template/scripts/review_state.py.
 * Zero external dependencies. Safe for MkDocs Material navigation.instant.
 */
(function (global) {
  "use strict";

  // =========================================================================
  // 1. Exact FSRS-5 Engine (1:1 port of StudyState_Template/scripts/review_state.py)
  // =========================================================================

  var DEFAULT_MAX_INTERVAL_DAYS = 30;
  var DEFAULT_DESIRED_RETENTION = 0.90;

  var RATING_AGAIN = 1;
  var RATING_HARD = 2;
  var RATING_GOOD = 3;
  var RATING_EASY = 4;

  var MIN_STABILITY = 0.1;
  var MIN_DIFFICULTY = 1.0;
  var MAX_DIFFICULTY = 10.0;

  // Power-law forgetting curve: R(t, S) = (1 + FACTOR * t / S) ** DECAY.
  // With DECAY = -0.5 and FACTOR = 19/81, R(S, S) === 0.90 exactly.
  var FSRS_DECAY = -0.5;
  var FSRS_FACTOR = 19.0 / 81.0;

  // Published FSRS-5 default 19-parameter weights (Open Spaced Repetition,
  // fsrs-rs v2.0.0 revision with linear difficulty damping (10 - D) / 9
  // and mean reversion toward D0(Easy)).
  var FSRS_WEIGHTS = Object.freeze([
    0.40255,   // w0:  initial stability (Again)
    1.18385,   // w1:  initial stability (Hard)
    3.173,     // w2:  initial stability (Good)
    15.69105,  // w3:  initial stability (Easy)
    7.1949,    // w4:  initial difficulty base
    0.5345,    // w5:  initial difficulty exponent
    1.4604,    // w6:  difficulty step per rating unit
    0.0046,    // w7:  difficulty mean reversion toward D0(Easy)
    1.54575,   // w8:  recall stability growth factor
    0.1192,    // w9:  recall stability damping exponent
    1.01925,   // w10: recall retrievability factor
    1.9395,    // w11: lapse stability factor
    0.11,      // w12: lapse difficulty exponent
    0.29605,   // w13: lapse stability exponent
    2.2698,    // w14: lapse retrievability factor
    0.2315,    // w15: Hard stability penalty
    2.9898,    // w16: Easy stability bonus
    0.51655,   // w17: short-term (same-day) stability exponent scale
    0.6621     // w18: short-term (same-day) stability offset
  ]);

  var LAPSE_GRADES = { wrong: true, incorrect: true, partial: true };
  var REVIEW_MODES = ["recall", "explain", "scenario", "troubleshoot", "choose-best"];

  function pyRound(value) {
    var floor = Math.floor(value);
    var frac = value - floor;
    if (Math.abs(frac - 0.5) < 1e-12) {
      return floor % 2 === 0 ? floor : floor + 1;
    }
    return Math.round(value);
  }

  function round4(value) {
    return pyRound(value * 10000) / 10000;
  }

  function clampDifficulty(value) {
    return Math.max(MIN_DIFFICULTY, Math.min(MAX_DIFFICULTY, value));
  }

  function gradeConfidenceToRating(grade, confidence) {
    var g = String(grade || "").toLowerCase();
    var c = String(confidence || "").toLowerCase();
    if (LAPSE_GRADES[g]) return RATING_AGAIN;
    if (g === "correct") {
      if (c === "low") return RATING_HARD;
      if (c === "medium") return RATING_GOOD;
      if (c === "high") return RATING_EASY;
      return RATING_GOOD;
    }
    return RATING_AGAIN;
  }

  function ratingToGradeConfidence(rating) {
    if (rating === RATING_AGAIN) return { grade: "wrong", confidence: "low" };
    if (rating === RATING_HARD) return { grade: "correct", confidence: "low" };
    if (rating === RATING_EASY) return { grade: "correct", confidence: "high" };
    return { grade: "correct", confidence: "medium" };
  }

  function ratingLabel(rating) {
    if (rating === RATING_AGAIN) return "Again";
    if (rating === RATING_HARD) return "Hard";
    if (rating === RATING_EASY) return "Easy";
    return "Good";
  }

  function ratingKey(rating) {
    if (rating === RATING_AGAIN) return "again";
    if (rating === RATING_HARD) return "hard";
    if (rating === RATING_EASY) return "easy";
    return "good";
  }

  function fsrsInitialStability(rating, weights) {
    var w = weights || FSRS_WEIGHTS;
    if (rating < 1 || rating > 4) throw new Error("FSRS rating must be 1..4");
    return Math.max(MIN_STABILITY, w[rating - 1]);
  }

  function fsrsInitialDifficulty(rating, weights) {
    var w = weights || FSRS_WEIGHTS;
    if (rating < 1 || rating > 4) throw new Error("FSRS rating must be 1..4");
    return clampDifficulty(w[4] - Math.exp(w[5] * (rating - 1)) + 1.0);
  }

  function fsrsRetrievability(elapsedDays, stability) {
    if (elapsedDays <= 0.0) return 1.0;
    var s = Math.max(MIN_STABILITY, Number(stability));
    return Math.pow(1.0 + FSRS_FACTOR * (elapsedDays / s), FSRS_DECAY);
  }

  function fsrsNextDifficulty(difficulty, rating, weights) {
    var w = weights || FSRS_WEIGHTS;
    var d = clampDifficulty(Number(difficulty));
    var deltaD = -w[6] * (rating - 3);
    var dNext = d + deltaD * (10.0 - d) / 9.0;
    var d0Easy = fsrsInitialDifficulty(RATING_EASY, w);
    var reverted = w[7] * d0Easy + (1.0 - w[7]) * dNext;
    return clampDifficulty(reverted);
  }

  function fsrsShortTermStability(stability, rating, weights) {
    var w = weights || FSRS_WEIGHTS;
    var s = Math.max(MIN_STABILITY, Number(stability));
    return Math.max(MIN_STABILITY, s * Math.exp(w[17] * (rating - 3 + w[18])));
  }

  function fsrsRecallStability(difficulty, stability, retrievability, rating, weights) {
    var w = weights || FSRS_WEIGHTS;
    var s = Math.max(MIN_STABILITY, Number(stability));
    var d = clampDifficulty(Number(difficulty));
    var r = Math.max(0.0, Math.min(1.0, Number(retrievability)));
    var hardPenalty = rating === RATING_HARD ? w[15] : 1.0;
    var easyBonus = rating === RATING_EASY ? w[16] : 1.0;
    var growth =
      Math.exp(w[8]) *
      (11.0 - d) *
      Math.pow(s, -w[9]) *
      (Math.exp(w[10] * (1.0 - r)) - 1.0) *
      hardPenalty *
      easyBonus;
    return Math.max(MIN_STABILITY, s * (1.0 + growth));
  }

  function fsrsForgetStability(difficulty, stability, retrievability, weights) {
    var w = weights || FSRS_WEIGHTS;
    var s = Math.max(MIN_STABILITY, Number(stability));
    var d = clampDifficulty(Number(difficulty));
    var r = Math.max(0.0, Math.min(1.0, Number(retrievability)));
    var postLapse =
      w[11] *
      Math.pow(d, -w[12]) *
      (Math.pow(s + 1.0, w[13]) - 1.0) *
      Math.exp(w[14] * (1.0 - r));
    return Math.max(MIN_STABILITY, Math.min(s, postLapse));
  }

  function fsrsInterval(stability, desiredRetention) {
    var ret = desiredRetention == null ? DEFAULT_DESIRED_RETENTION : desiredRetention;
    if (!(ret > 0.0 && ret < 1.0)) throw new Error("desiredRetention must be in (0, 1)");
    var s = Math.max(MIN_STABILITY, Number(stability));
    return (s / FSRS_FACTOR) * (Math.pow(ret, 1.0 / FSRS_DECAY) - 1.0);
  }

  function lapseInterval(grade, confidence, maxIntervalDays) {
    var g = String(grade || "").toLowerCase();
    var c = String(confidence || "").toLowerCase();
    if ((g === "wrong" || g === "incorrect") && c === "low") return 0;
    return Math.min(maxIntervalDays, 1);
  }

  function initialReviewState(grade, confidence, maxIntervalDays, desiredRetention, weights) {
    var maxInt = maxIntervalDays == null ? DEFAULT_MAX_INTERVAL_DAYS : maxIntervalDays;
    var ret = desiredRetention == null ? DEFAULT_DESIRED_RETENTION : desiredRetention;
    var w = weights || FSRS_WEIGHTS;
    var g = String(grade || "").toLowerCase();
    var rating = gradeConfidenceToRating(g, confidence);
    var stability = round4(fsrsInitialStability(rating, w));
    var difficulty = round4(fsrsInitialDifficulty(rating, w));
    var rawDays = fsrsInterval(stability, ret);
    var interval;
    if (LAPSE_GRADES[g] || rating === RATING_AGAIN) {
      interval = lapseInterval(g, confidence, maxInt);
    } else {
      interval = Math.max(1, Math.min(maxInt, pyRound(rawDays)));
    }
    return {
      interval_days: interval,
      uncapped_interval_days: LAPSE_GRADES[g] || rating === RATING_AGAIN ? interval : Math.max(1, pyRound(rawDays)),
      stability: stability,
      difficulty: difficulty,
      rating: rating
    };
  }

  function recordReviewStep(prev, grade, confidence, elapsedDays, maxIntervalDays, desiredRetention, weights) {
    var maxInt = maxIntervalDays == null ? DEFAULT_MAX_INTERVAL_DAYS : maxIntervalDays;
    var ret = desiredRetention == null ? DEFAULT_DESIRED_RETENTION : desiredRetention;
    var w = weights || FSRS_WEIGHTS;
    var g = String(grade || "").toLowerCase();
    var rating = gradeConfidenceToRating(g, confidence);
    var isLapse = Boolean(LAPSE_GRADES[g] || rating === RATING_AGAIN);
    var elapsed = Math.max(0.0, Number(elapsedDays));

    var stability = Math.max(MIN_STABILITY, Number(prev.stability));
    var difficulty = clampDifficulty(Number(prev.difficulty));
    var lapses = Number(prev.lapses || 0) + (isLapse ? 1 : 0);
    var preR = fsrsRetrievability(elapsed, stability);

    var newDifficulty = fsrsNextDifficulty(difficulty, rating, w);
    var newStability;
    if (elapsed < 1.0) {
      newStability = fsrsShortTermStability(stability, rating, w);
      if (isLapse) {
        newStability = Math.max(MIN_STABILITY, Math.min(stability, newStability));
      }
    } else if (isLapse) {
      newStability = fsrsForgetStability(difficulty, stability, preR, w);
    } else {
      newStability = fsrsRecallStability(difficulty, stability, preR, rating, w);
    }

    var rawDays = fsrsInterval(newStability, ret);
    var interval;
    var uncapped;
    if (isLapse) {
      interval = lapseInterval(g, confidence, maxInt);
      uncapped = interval;
    } else {
      uncapped = Math.max(1, pyRound(rawDays));
      interval = Math.max(1, Math.min(maxInt, uncapped));
    }

    return {
      lapses: lapses,
      stability: round4(newStability),
      difficulty: round4(newDifficulty),
      interval_days: interval,
      uncapped_interval_days: uncapped,
      pre_retrievability: preR,
      rating: rating,
      last_result: g
    };
  }

  function simulateHistory(reviews, opts) {
    var options = opts || {};
    var maxInt = options.maxIntervalDays == null ? DEFAULT_MAX_INTERVAL_DAYS : options.maxIntervalDays;
    var ret = options.desiredRetention == null ? DEFAULT_DESIRED_RETENTION : options.desiredRetention;
    var snapshots = [];
    var current = null;

    for (var i = 0; i < reviews.length; i++) {
      var rev = reviews[i];
      var day = Number(rev.day);
      var gc = rev.grade && rev.confidence
        ? { grade: rev.grade, confidence: rev.confidence }
        : ratingToGradeConfidence(rev.rating);
      var mode = rev.mode || REVIEW_MODES[i % REVIEW_MODES.length];

      if (current === null) {
        var init = initialReviewState(gc.grade, gc.confidence, maxInt, ret);
        current = {
          index: i + 1,
          day: day,
          gap: 0,
          grade: gc.grade,
          confidence: gc.confidence,
          rating: init.rating,
          mode: mode,
          preR: 1.0,
          stability: init.stability,
          difficulty: init.difficulty,
          interval_days: init.interval_days,
          uncapped_interval_days: init.uncapped_interval_days,
          dueDay: day + init.interval_days,
          optimalDueDay: day + init.uncapped_interval_days,
          lapses: 0,
          last_result: gc.grade
        };
      } else {
        var gap = Math.max(0, day - current.day);
        var next = recordReviewStep(current, gc.grade, gc.confidence, gap, maxInt, ret);
        current = {
          index: i + 1,
          day: day,
          gap: gap,
          grade: gc.grade,
          confidence: gc.confidence,
          rating: next.rating,
          mode: mode,
          preR: next.pre_retrievability,
          stability: next.stability,
          difficulty: next.difficulty,
          interval_days: next.interval_days,
          uncapped_interval_days: next.uncapped_interval_days,
          dueDay: day + next.interval_days,
          optimalDueDay: day + next.uncapped_interval_days,
          lapses: next.lapses,
          last_result: next.last_result
        };
      }
      snapshots.push(current);
    }

    function retrievabilityAt(day) {
      if (snapshots.length === 0) return 0;
      if (day < snapshots[0].day) return 0;
      var active = snapshots[0];
      for (var k = 1; k < snapshots.length; k++) {
        if (snapshots[k].day <= day + 1e-9) {
          active = snapshots[k];
        } else {
          break;
        }
      }
      return fsrsRetrievability(Math.max(0, day - active.day), active.stability);
    }

    return {
      snapshots: snapshots,
      latest: snapshots.length > 0 ? snapshots[snapshots.length - 1] : null,
      retrievabilityAt: retrievabilityAt
    };
  }

  function classifyDue(dueDay, nowDay) {
    if (dueDay == null) return "unscheduled";
    if (nowDay >= dueDay - 1e-9) {
      if (dueDay < nowDay - 1.0 - 1e-9) return "overdue";
      return "due";
    }
    return "scheduled";
  }

  // =========================================================================
  // 2. StudyState Conservative Readiness Gate vs. Naive AI Tutor
  // =========================================================================

  function evaluateReadiness(sim, params) {
    var snapshots = sim.snapshots;
    var latest = sim.latest;
    var nowDay = Number(params.clockOffsetDays);
    var examDay = Number(params.examDay);
    var desiredRetention = Number(params.desiredRetention);
    var overrideCount = Number(params.overrideCount || 0);
    var singleModeOnly = Boolean(params.singleModeOnly);

    var rNow = latest ? sim.retrievabilityAt(nowDay) : 0;
    var rExam = latest ? sim.retrievabilityAt(examDay) : 0;
    var dueStatus = latest ? classifyDue(latest.dueDay, nowDay) : "unscheduled";

    // Compute distinct modes & post-lapse clean streak up to latest review
    var distinctModes = {};
    var cleanStreak = 0;
    var totalCorrect = 0;
    var lastWasLapse = false;
    for (var i = 0; i < snapshots.length; i++) {
      var snap = snapshots[i];
      var effMode = singleModeOnly ? "recall" : snap.mode;
      if (snap.rating === RATING_AGAIN) {
        cleanStreak = 0;
        lastWasLapse = true;
      } else {
        cleanStreak += 1;
        totalCorrect += 1;
        lastWasLapse = false;
        distinctModes[effMode] = true;
      }
    }
    var modeCount = Object.keys(distinctModes).length;
    var spanDays = snapshots.length > 1 ? snapshots[snapshots.length - 1].day - snapshots[0].day : 0;

    // --- Naive AI Tutor verdict (demonstrates "false green" failure mode) ---
    var naive;
    if (!latest) {
      naive = {
        tier: "blocked",
        score: 0,
        skillStatus: "pending",
        summary: "No answers yet."
      };
    } else if (lastWasLapse) {
      naive = {
        tier: "fragile",
        score: 40,
        skillStatus: "weak",
        summary: "Missed last question; recommends quick re-read."
      };
    } else if (latest.rating === RATING_HARD) {
      naive = {
        tier: "progressing",
        score: 78,
        skillStatus: "demonstrated",
        summary: "Answered correctly (with hesitation) — calls topic nearly done."
      };
    } else {
      var naiveScore = latest.rating === RATING_EASY ? 100 : 95;
      naive = {
        tier: "exam-ready",
        score: naiveScore,
        skillStatus: "confirmed",
        summary: "Last answer was " + ratingLabel(latest.rating) + " — declares " + naiveScore + "% mastered regardless of spacing, staleness, or mode."
      };
    }

    // --- StudyState Conservative Gate verdict ---
    var tier;
    var skillStatus;
    var score;
    var reason;
    var selectorRule;

    if (!latest) {
      tier = "blocked";
      skillStatus = "pending";
      score = 0;
      reason = "No graded evidence recorded yet. Reading notes never counts as readiness.";
      selectorRule = "Focused Retrieval / Baseline Diagnostic";
    } else if (lastWasLapse) {
      tier = "blocked";
      skillStatus = "weak";
      score = Math.min(30, Math.max(15, Math.round(rNow * 30)));
      reason = "Unresolved lapse on Day " + formatDay(latest.day) + " (Again). StudyState clamps readiness <= 30 until repaired by fresh spaced recall.";
      selectorRule = "Due/Overdue FSRS Remediation Review";
    } else if (overrideCount > 0 && (dueStatus === "due" || dueStatus === "overdue")) {
      tier = "blocked";
      skillStatus = "weak";
      score = 35;
      reason = "Due review skipped (" + overrideCount + " override" + (overrideCount > 1 ? "s" : "") + " logged). StudyState logs the override and refuses to advance readiness.";
      selectorRule = "Overridden Due Review (Debt Open)";
    } else if (dueStatus === "overdue" && rNow < Math.max(0.55, desiredRetention - 0.2)) {
      tier = "blocked";
      skillStatus = "weak";
      score = Math.min(35, Math.max(20, Math.round(rNow * 50)));
      reason = "Overdue & stale: estimated R(now) fell to " + Math.round(rNow * 100) + "% past due Day " + formatDay(latest.dueDay) + ". Re-verify before trusting readiness.";
      selectorRule = "Overdue FSRS Review (Highest Priority)";
    } else if (totalCorrect < 2) {
      tier = "fragile";
      skillStatus = "practiced";
      score = 55;
      reason = "Capped at practiced (55/100): 1 correct answer NEVER proves mastery — StudyState requires >= 2 distinct, varied evidence items for confirmed.";
      selectorRule = dueStatus === "scheduled"
        ? "Varied Mode Transfer Check (avoid single-item false green)"
        : "Due FSRS Review First";
    } else if (modeCount < 2) {
      tier = "fragile";
      skillStatus = "practiced";
      score = 55;
      reason = "Single-mode evidence only (recall). StudyState caps readiness at 55 until demonstrated across >= 2 activity modes (e.g. scenario / troubleshoot).";
      selectorRule = dueStatus === "scheduled"
        ? "Switch Review Mode (Scenario / Explain-Back)"
        : "Due FSRS Review in New Mode";
    } else if (spanDays < 3) {
      tier = "fragile";
      skillStatus = "practiced";
      score = 52;
      reason = "Crammed within " + formatDay(spanDays) + "d (short-term memory only; S = " + latest.stability.toFixed(1) + "d). Multi-day spacing required before trusting readiness.";
      selectorRule = dueStatus === "scheduled"
        ? "Wait for Multi-Day Spaced Retrieval (Day " + formatDay(latest.dueDay) + ")"
        : "Due Spaced Retrieval";
    } else if (latest.lapses > 0 && cleanStreak < 2) {
      tier = "fragile";
      skillStatus = "practiced";
      score = 55;
      reason = "Recent lapse recovery in progress (" + cleanStreak + "/2 clean spaced recalls since lapse). One recovery pass stays at practiced.";
      selectorRule = dueStatus === "scheduled"
        ? "Confirm Post-Lapse Retention on Day " + formatDay(latest.dueDay)
        : "Due Post-Lapse Confirmation Review";
    } else if (dueStatus === "overdue" || rNow < desiredRetention - 0.12) {
      tier = "fragile";
      skillStatus = "practiced";
      score = Math.min(58, Math.max(42, Math.round(rNow * 68)));
      reason = "Overdue at Day " + formatDay(nowDay) + " (due Day " + formatDay(latest.dueDay) + ", R(now) = " + Math.round(rNow * 100) + "%). Complete due review to restore readiness.";
      selectorRule = "Overdue FSRS Review Before New Material";
    } else if (
      snapshots.length >= 3 &&
      spanDays >= 14 &&
      latest.stability >= 14 &&
      rExam >= desiredRetention - 1e-6 &&
      rNow >= desiredRetention - 0.05 &&
      dueStatus !== "overdue"
    ) {
      tier = "exam-ready";
      skillStatus = "confirmed";
      var bonus = Math.min(10, Math.round(Math.log10(Math.max(1, latest.stability)) * 4));
      score = Math.min(98, Math.max(88, Math.round(rExam * 90) + bonus));
      reason = "Confirmed across " + snapshots.length + " spaced reviews (" + modeCount + " modes, " + formatDay(spanDays) + "d span). S = " + latest.stability.toFixed(1) + "d keeps Exam-Day R = " + Math.round(rExam * 100) + "% >= " + Math.round(desiredRetention * 100) + "%.";
      selectorRule = dueStatus === "due"
        ? "Due Maintenance Review (Day " + formatDay(latest.dueDay) + ")"
        : "Maintenance Only — New Material Allowed";
    } else {
      tier = "progressing";
      var examGap = rExam < desiredRetention;
      skillStatus = snapshots.length >= 2 && rExam >= 0.78 ? "demonstrated" : "practiced";
      score = Math.min(82, Math.max(62, Math.round(50 + rExam * 32)));
      if (examGap) {
        reason = "Solid multi-mode progress (" + modeCount + " modes), but predicted Exam-Day R(" + formatDay(examDay) + ") = " + Math.round(rExam * 100) + "% is still below your " + Math.round(desiredRetention * 100) + "% target. Add another spaced review before exam day.";
      } else {
        reason = "Progressing well across " + modeCount + " modes (S = " + latest.stability.toFixed(1) + "d), but needs >= 3 spaced reviews over >= 14 days to lock confirmed exam readiness.";
      }
      selectorRule = dueStatus === "due"
        ? "Due FSRS Review Today"
        : "Exam-Style Checkpoint / Scheduled Review Day " + formatDay(latest.dueDay);
    }

    var falseGreenRisk = naive.tier === "exam-ready" && tier !== "exam-ready";

    return {
      rNow: rNow,
      rExam: rExam,
      dueStatus: dueStatus,
      modeCount: modeCount,
      spanDays: spanDays,
      cleanStreak: cleanStreak,
      falseGreenRisk: falseGreenRisk,
      selectorRule: selectorRule,
      studyState: {
        tier: tier,
        score: score,
        skillStatus: skillStatus,
        reason: reason
      },
      naive: naive
    };
  }

  // =========================================================================
  // 2B. Exam-Day Schedule Duel (Cramming vs Spaced Practice — Same 19-Weight Engine)
  // =========================================================================

  function buildDuelRatings(count, profile) {
    var n = Math.max(2, Math.min(10, Math.round(count || 5)));
    var out = [];
    for (var i = 0; i < n; i++) {
      if (profile === "hard_start") {
        out.push(i === 0 ? RATING_HARD : RATING_GOOD);
      } else if (profile === "mixed") {
        out.push(i >= 2 && i % 2 === 0 ? RATING_EASY : RATING_GOOD);
      } else {
        out.push(RATING_GOOD);
      }
    }
    return out;
  }

  function computeMinRetrievability(sim, examDay) {
    if (!sim || !sim.snapshots.length) return 0;
    var minR = 1.0;
    var snaps = sim.snapshots;
    // Check right before each subsequent review (exact local minima)
    for (var i = 1; i < snaps.length; i++) {
      if (snaps[i].day <= examDay + 1e-9) {
        var preR = fsrsRetrievability(snaps[i].day - snaps[i - 1].day, snaps[i - 1].stability);
        if (preR < minR) minR = preR;
      }
    }
    // Check exam day itself
    var rExam = sim.retrievabilityAt(examDay);
    if (rExam < minR) minR = rExam;
    return minR;
  }

  function runScheduleDuel(opts) {
    var count = Math.max(2, Math.min(10, Math.round((opts && opts.reviewCount) || 5)));
    var examDay = Math.max(10, Math.min(180, Math.round((opts && opts.examDay) || 45)));
    var desiredRetention = (opts && opts.desiredRetention) || DEFAULT_DESIRED_RETENTION;
    var profile = (opts && opts.ratingProfile) || "good";
    var ratings = buildDuelRatings(count, profile);

    // Schedule A: Cramming (identical starting state, all N reviews packed in 0.5d steps)
    var cramReviews = ratings.map(function (rating, idx) {
      return { day: idx * 0.5, rating: rating, mode: "recall" };
    });

    // Schedule B: Spaced Practice (FSRS-5 expanding intervals distributed cleanly inside [0, examDay - 2])
    var targetSpan = Math.max(count, examDay - 2);
    var spacedReviews = [{ day: 0, rating: ratings[0], mode: REVIEW_MODES[0] }];
    // First pass: generate raw FSRS-5 optimal schedule
    var rawDays = [0];
    var probe = simulateHistory([spacedReviews[0]], { desiredRetention: desiredRetention, maxIntervalDays: 365 });
    for (var i = 1; i < ratings.length; i++) {
      var optGap = Math.max(1, probe.latest.uncapped_interval_days);
      var nextRaw = rawDays[i - 1] + optGap;
      rawDays.push(nextRaw);
      probe = simulateHistory(
        rawDays.map(function (d, idx) { return { day: d, rating: ratings[idx], mode: REVIEW_MODES[idx % REVIEW_MODES.length] }; }),
        { desiredRetention: desiredRetention, maxIntervalDays: 365 }
      );
    }
    var rawSpan = rawDays[rawDays.length - 1] || 1;
    var scale = rawSpan > 0 ? Math.min(1.0, targetSpan / rawSpan) : 1.0;
    spacedReviews = [];
    for (var j = 0; j < ratings.length; j++) {
      var scaledDay = j === 0 ? 0 : Math.max(spacedReviews[j - 1].day + 1, Math.round(rawDays[j] * scale * 10) / 10);
      if (scaledDay > examDay - 1) scaledDay = Math.max(spacedReviews[j - 1].day + 1, examDay - 1);
      spacedReviews.push({
        day: scaledDay,
        rating: ratings[j],
        mode: REVIEW_MODES[j % REVIEW_MODES.length]
      });
    }

    var cramSim = simulateHistory(cramReviews, { desiredRetention: desiredRetention, maxIntervalDays: DEFAULT_MAX_INTERVAL_DAYS });
    var spacedSim = simulateHistory(spacedReviews, { desiredRetention: desiredRetention, maxIntervalDays: DEFAULT_MAX_INTERVAL_DAYS });

    var cramEval = evaluateReadiness(cramSim, {
      clockOffsetDays: examDay,
      examDay: examDay,
      desiredRetention: desiredRetention,
      overrideCount: 0,
      singleModeOnly: true
    });
    var spacedEval = evaluateReadiness(spacedSim, {
      clockOffsetDays: examDay,
      examDay: examDay,
      desiredRetention: desiredRetention,
      overrideCount: 0,
      singleModeOnly: false
    });

    return {
      reviewCount: count,
      examDay: examDay,
      desiredRetention: desiredRetention,
      profile: profile,
      cram: {
        sim: cramSim,
        eval: cramEval,
        examR: cramSim.retrievabilityAt(examDay),
        minR: computeMinRetrievability(cramSim, examDay),
        stability: cramSim.latest.stability
      },
      spaced: {
        sim: spacedSim,
        eval: spacedEval,
        examR: spacedSim.retrievabilityAt(examDay),
        minR: computeMinRetrievability(spacedSim, examDay),
        stability: spacedSim.latest.stability
      }
    };
  }

  function renderDuelSvg(svg, duel) {
    if (!svg || !duel) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    var W = 760;
    var H = 280;
    var padL = 48;
    var padR = 24;
    var padT = 34;
    var padB = 34;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var horizon = Math.max(duel.examDay + 10, 20);

    function xOf(day) { return padL + (Math.max(0, Math.min(horizon, day)) / horizon) * plotW; }
    function yOf(ret) { return padT + (1 - Math.max(0, Math.min(1, ret))) * plotH; }

    var yTicks = [0, 0.25, 0.5, 0.75, 1.0];
    for (var yi = 0; yi < yTicks.length; yi++) {
      var rv = yTicks[yi];
      var yy = yOf(rv);
      svg.appendChild(svgEl("line", { x1: padL, y1: yy, x2: W - padR, y2: yy, class: "fs-svg-grid" }));
      svg.appendChild(svgEl("text", { x: padL - 8, y: yy + 3.5, "text-anchor": "end", class: "fs-svg-axis-label" }, Math.round(rv * 100) + "%"));
    }

    var xStep = horizon > 90 ? 20 : (horizon > 45 ? 10 : 5);
    for (var d = 0; d <= horizon; d += xStep) {
      var xx = xOf(d);
      svg.appendChild(svgEl("line", { x1: xx, y1: padT, x2: xx, y2: padT + plotH, class: "fs-svg-grid", "stroke-opacity": "0.45" }));
      svg.appendChild(svgEl("text", { x: xx, y: padT + plotH + 17, "text-anchor": "middle", class: "fs-svg-axis-label" }, "D" + d));
    }

    // Target retention line
    var yTarget = yOf(duel.desiredRetention);
    svg.appendChild(svgEl("line", { x1: padL, y1: yTarget, x2: W - padR, y2: yTarget, class: "fs-svg-target-line" }));

    function drawSimCurve(sim, pathClass, dotColor) {
      var snaps = sim.snapshots;
      for (var i = 0; i < snaps.length; i++) {
        var curr = snaps[i];
        var nextDay = i + 1 < snaps.length ? snaps[i + 1].day : horizon;
        var seg = [];
        var steps = 32;
        for (var s = 0; s <= steps; s++) {
          var t = curr.day + ((nextDay - curr.day) * s) / steps;
          var r = fsrsRetrievability(t - curr.day, curr.stability);
          seg.push((s === 0 ? "M" : "L") + xOf(t).toFixed(2) + "," + yOf(r).toFixed(2));
        }
        svg.appendChild(svgEl("path", { d: seg.join(" "), class: pathClass }));
        if (i + 1 < snaps.length) {
          var preR = fsrsRetrievability(snaps[i + 1].day - curr.day, curr.stability);
          svg.appendChild(svgEl("line", {
            x1: xOf(snaps[i + 1].day), y1: yOf(preR),
            x2: xOf(snaps[i + 1].day), y2: yOf(1.0),
            stroke: dotColor, "stroke-width": 1.2, "stroke-dasharray": "2 2", opacity: 0.65
          }));
        }
      }
      for (var n = 0; n < snaps.length; n++) {
        var dot = svgEl("circle", {
          cx: xOf(snaps[n].day), cy: yOf(1.0), r: 4,
          fill: dotColor, stroke: "var(--fs-bg)", "stroke-width": 1.3
        });
        dot.appendChild(svgEl("title", null, "Review #" + (n + 1) + " Day " + formatDay(snaps[n].day) + " · S=" + snaps[n].stability.toFixed(1) + "d"));
        svg.appendChild(dot);
      }
    }

    drawSimCurve(duel.cram.sim, "fs-svg-duel-cram", "var(--fs-red)");
    drawSimCurve(duel.spaced.sim, "fs-svg-duel-spaced", "var(--fs-green)");

    // Exam Day vertical line & end markers
    var ex = xOf(duel.examDay);
    svg.appendChild(svgEl("line", { x1: ex, y1: padT, x2: ex, y2: padT + plotH, class: "fs-svg-exam-line" }));

    var spacedY = yOf(duel.spaced.examR);
    var cramY = yOf(duel.cram.examR);
    svg.appendChild(svgEl("circle", { cx: ex, cy: spacedY, r: 5, fill: "var(--fs-green)", stroke: "var(--fs-bg)", "stroke-width": 1.8 }));
    svg.appendChild(svgEl("circle", { cx: ex, cy: cramY, r: 5, fill: "var(--fs-red)", stroke: "var(--fs-bg)", "stroke-width": 1.8 }));

    var pillText = "EXAM D" + duel.examDay + " · Spaced " + Math.round(duel.spaced.examR * 100) + "% vs Cram " + Math.round(duel.cram.examR * 100) + "%";
    var pillW = Math.min(plotW, pillText.length * 6.4 + 18);
    var pillX = Math.max(padL, Math.min(W - padR - pillW, ex - pillW / 2));
    svg.appendChild(svgEl("rect", { x: pillX, y: 7, width: pillW, height: 18, rx: 3, class: "fs-svg-pill-exam-bg" }));
    svg.appendChild(svgEl("text", { x: pillX + pillW / 2, y: 19.5, "text-anchor": "middle", class: "fs-svg-pill-text fs-svg-pill-text--blue" }, pillText));

    svg.setAttribute(
      "aria-label",
      "Exam-Day Schedule Duel over " + duel.reviewCount + " reviews to Day " + duel.examDay +
      ": Spaced Practice reaches " + formatPct(duel.spaced.examR) + " vs Cramming at " + formatPct(duel.cram.examR) + "."
    );
  }

  // =========================================================================
  // 3. Realistic Learner Presets
  // =========================================================================

  var PRESETS = {
    crammer: {
      id: "crammer",
      label: "Last-Minute Crammer",
      caption: "4 reviews packed into 1.5 days trigger FSRS-5 short-term damping (elapsed < 1d). Stability stays shallow (3.3d) and recall crashes to 57.5% by Exam Day 30.",
      reviews: [
        { day: 0, rating: RATING_HARD, mode: "recall" },
        { day: 0.5, rating: RATING_GOOD, mode: "recall" },
        { day: 1.0, rating: RATING_GOOD, mode: "recall" },
        { day: 1.5, rating: RATING_GOOD, mode: "recall" }
      ],
      clockOffsetDays: 14,
      examDay: 30,
      desiredRetention: 0.90,
      singleModeOnly: true
    },
    steady: {
      id: "steady",
      label: "Steady FSRS Spacing",
      caption: "5 reviews spaced at +1d, +4d, +12d, and +32d across varied modes grow stability from 3.2d to 101.9d — holding 95.6% retention on Exam Day 90.",
      reviews: [
        { day: 0, rating: RATING_GOOD, mode: "recall" },
        { day: 1, rating: RATING_GOOD, mode: "explain" },
        { day: 5, rating: RATING_GOOD, mode: "scenario" },
        { day: 17, rating: RATING_GOOD, mode: "troubleshoot" },
        { day: 49, rating: RATING_GOOD, mode: "choose-best" }
      ],
      clockOffsetDays: 60,
      examDay: 90,
      desiredRetention: 0.90,
      singleModeOnly: false
    },
    holiday: {
      id: "holiday",
      label: "Forgot After Holiday",
      caption: "Solid start (S = 30.6d), then a 45-day gap + Again lapse on Day 57 collapses S to 3.9d and bumps D to 6.78 — yet 2 short recoveries rebound S to 14.6d faster than scratch.",
      reviews: [
        { day: 0, rating: RATING_GOOD, mode: "recall" },
        { day: 3, rating: RATING_GOOD, mode: "explain" },
        { day: 12, rating: RATING_GOOD, mode: "scenario" },
        { day: 57, rating: RATING_AGAIN, mode: "troubleshoot" },
        { day: 58, rating: RATING_GOOD, mode: "explain" },
        { day: 63, rating: RATING_GOOD, mode: "scenario" }
      ],
      clockOffsetDays: 68,
      examDay: 90,
      desiredRetention: 0.90,
      singleModeOnly: false
    },
    mastery: {
      id: "mastery",
      label: "Exam-Ready Mastery",
      caption: "Consistent Good/Easy recalls across 90 days and all 5 review modes push stability past 400 days (D = 3.60) with 99.2% predicted retention on Exam Day 120.",
      reviews: [
        { day: 0, rating: RATING_GOOD, mode: "recall" },
        { day: 3, rating: RATING_GOOD, mode: "explain" },
        { day: 14, rating: RATING_EASY, mode: "scenario" },
        { day: 44, rating: RATING_GOOD, mode: "troubleshoot" },
        { day: 90, rating: RATING_EASY, mode: "choose-best" }
      ],
      clockOffsetDays: 95,
      examDay: 120,
      desiredRetention: 0.90,
      singleModeOnly: false
    },
    lucky: {
      id: "lucky",
      label: "One Lucky Guess",
      caption: "A single Easy answer on Day 0 makes a Naive AI Tutor declare 100% Mastered — StudyState's Conservative Gate caps it at fragile (practiced, 55/100) until varied proof arrives.",
      reviews: [
        { day: 0, rating: RATING_EASY, mode: "recall" }
      ],
      clockOffsetDays: 2,
      examDay: 30,
      desiredRetention: 0.90,
      singleModeOnly: false
    }
  };

  // =========================================================================
  // 4. Formatting & YAML Generators
  // =========================================================================

  var BASE_EPOCH_MS = Date.UTC(2026, 8, 1, 9, 0, 0); // 2026-09-01T09:00:00Z

  function isoFromDay(day) {
    var ms = BASE_EPOCH_MS + Math.round(Number(day) * 86400 * 1000);
    return new Date(ms).toISOString().replace(".000Z", "Z");
  }

  function formatDay(day) {
    var n = Number(day);
    if (Math.abs(n - Math.round(n)) < 0.05) return String(Math.round(n));
    return n.toFixed(1);
  }

  function formatPct(r) {
    return (Math.max(0, Math.min(1, r)) * 100).toFixed(1) + "%";
  }

  function tierToneClass(tier) {
    if (tier === "exam-ready") return "green";
    if (tier === "progressing") return "gold";
    if (tier === "fragile") return "orange";
    return "red";
  }

  function dueToneClass(dueStatus) {
    if (dueStatus === "scheduled") return "blue";
    if (dueStatus === "due") return "gold";
    if (dueStatus === "overdue") return "red";
    return "orange";
  }

  function buildReviewStateYaml(sim, evalRes, state) {
    var latest = sim.latest;
    var nowIso = isoFromDay(state.clockOffsetDays);
    var header = [
      "# Generated live from FSRS-5 (fsrs-rs v2.0.0) · --clock-offset-days " + formatDay(state.clockOffsetDays),
      "# Verify in StudyState: python3 scripts/select_next_study_action.py --now \"" + nowIso + "\"",
      "---"
    ];

    if (!latest) {
      return header.concat([
        "review_items: []",
        "# Append a review above to schedule your first FSRS-5 item."
      ]).join("\n");
    }

    var lastRevIso = isoFromDay(latest.day);
    var dueIso = isoFromDay(latest.dueDay);
    var evId = "ev_" + String(sim.snapshots.length).padStart(3, "0");
    var reviewId = "rev_fsrs_lab_001";
    var source = latest.lapses > 0 ? "lapsed_review" : (sim.snapshots.length === 1 ? "initial_check" : "spaced_review");

    return header.concat([
      "review_items:",
      "  - id: " + reviewId,
      "    skill_id: skill_distributed_consensus",
      "    evidence_id: " + evId,
      "    target_id: target_systems_exam",
      "    due_at: \"" + dueIso + "\"",
      "    last_reviewed_at: \"" + lastRevIso + "\"",
      "    interval_days: " + latest.interval_days + "          # uncapped FSRS optimal: " + latest.uncapped_interval_days + "d (cap: 30d)",
      "    stability: " + latest.stability.toFixed(4) + "      # days until R(t, S) drops from 100% -> 90%",
      "    difficulty: " + latest.difficulty.toFixed(4) + "     # damped FSRS-5 difficulty in [1.0, 10.0]",
      "    lapses: " + latest.lapses,
      "    priority: " + (evalRes.dueStatus === "overdue" ? "high" : "normal"),
      "    status: " + evalRes.dueStatus,
      "    source: \"" + source + "\"",
      "    override_count: " + state.overrideCount + (state.overrideCount > 0 ? "      # override_logged: true" : ""),
      "    last_result: " + latest.last_result,
      "    # Simulated snapshot at NOW (Day " + formatDay(state.clockOffsetDays) + "): R(now) = " + formatPct(evalRes.rNow) + ", R(exam D" + formatDay(state.examDay) + ") = " + formatPct(evalRes.rExam)
    ]).join("\n");
  }

  function buildSkillMapYaml(sim, evalRes, state) {
    var activeGate = state.conservativeGate ? evalRes.studyState : evalRes.naive;
    var evList = [];
    for (var i = 0; i < sim.snapshots.length; i++) {
      evList.push("ev_" + String(i + 1).padStart(3, "0"));
    }
    var modes = [];
    var seen = {};
    for (var j = 0; j < sim.snapshots.length; j++) {
      var m = state.singleModeOnly ? "recall" : sim.snapshots[j].mode;
      if (!seen[m]) {
        seen[m] = true;
        modes.push(m);
      }
    }

    return [
      "# Excerpt of state/SKILL_MAP.yaml (" + (state.conservativeGate ? "StudyState Conservative Gate ON" : "Naive AI Tutor Mode — Gate OFF") + ")",
      "# Active selector: " + evalRes.selectorRule,
      "---",
      "skills:",
      "  - id: skill_distributed_consensus",
      "    label: \"Raft Consensus & Log Replication\"",
      "    status: " + activeGate.skillStatus,
      "    readiness: " + activeGate.score + "                # gate tier: " + activeGate.tier,
      "    confidence: " + (sim.latest ? sim.latest.confidence : "low"),
      "    evidence_count: " + evList.length,
      "    evidence: [" + evList.join(", ") + "]",
      "    observed_modes: [" + modes.join(", ") + "]",
      "    desired_retention: " + state.desiredRetention.toFixed(2),
      "    exam_day_predicted_r: " + (evalRes.rExam * 100).toFixed(1) + "%",
      "    conservative_gate: " + (state.conservativeGate ? "enforced" : "bypassed_false_green_risk")
    ].join("\n");
  }

  // =========================================================================
  // 5. Crisp Responsive Inline SVG Renderer
  // =========================================================================

  var SVG_NS = "http://www.w3.org/2000/svg";

  function svgEl(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      var keys = Object.keys(attrs);
      for (var i = 0; i < keys.length; i++) {
        node.setAttribute(keys[i], String(attrs[keys[i]]));
      }
    }
    if (text != null) node.textContent = String(text);
    return node;
  }

  function ratingSvgColor(rating) {
    if (rating === RATING_AGAIN) return "var(--fs-red)";
    if (rating === RATING_HARD) return "var(--fs-orange)";
    if (rating === RATING_EASY) return "var(--fs-blue)";
    return "var(--fs-green)";
  }

  function computeHorizon(sim, state) {
    var lastDay = sim.latest ? sim.latest.day : 0;
    var dueHorizon = sim.latest ? Math.min(365, sim.latest.dueDay + 20) : 60;
    var h = Math.max(45, state.examDay + 14, state.clockOffsetDays + 12, lastDay + 24, dueHorizon);
    // Round up to a tidy multiple of 15 or 30
    var step = h > 180 ? 30 : 15;
    return Math.min(380, Math.ceil(h / step) * step);
  }

  function renderSvgChart(svg, sim, evalRes, state) {
    var W = 760;
    var H = 310;
    var padL = 48;
    var padR = 22;
    var padT = 36;
    var padB = 34;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var horizon = computeHorizon(sim, state);

    function xOf(day) {
      return padL + (Math.max(0, Math.min(horizon, day)) / horizon) * plotW;
    }
    function yOf(ret) {
      var clamped = Math.max(0, Math.min(1, ret));
      return padT + (1 - clamped) * plotH;
    }

    // Store geometry for pointer scrubbing
    svg.dataset.horizon = String(horizon);
    svg.dataset.padL = String(padL);
    svg.dataset.plotW = String(plotW);
    svg.dataset.viewW = String(W);

    while (svg.firstChild) svg.removeChild(svg.firstChild);

    // 1. Horizontal grid lines & Y axis labels (0%, 25%, 50%, 75%, 100%)
    var yTicks = [0, 0.25, 0.5, 0.75, 1.0];
    for (var yi = 0; yi < yTicks.length; yi++) {
      var rv = yTicks[yi];
      var yy = yOf(rv);
      svg.appendChild(svgEl("line", {
        x1: padL, y1: yy, x2: W - padR, y2: yy,
        class: "fs-svg-grid"
      }));
      svg.appendChild(svgEl("text", {
        x: padL - 8, y: yy + 3.5,
        "text-anchor": "end",
        class: "fs-svg-axis-label"
      }, Math.round(rv * 100) + "%"));
    }

    // 2. Vertical X axis ticks
    var tickCount = 6;
    var rawStep = horizon / tickCount;
    var niceSteps = [5, 10, 15, 20, 30, 45, 60];
    var xStep = niceSteps[niceSteps.length - 1];
    for (var ns = 0; ns < niceSteps.length; ns++) {
      if (niceSteps[ns] >= rawStep) {
        xStep = niceSteps[ns];
        break;
      }
    }
    for (var d = 0; d <= horizon; d += xStep) {
      var xx = xOf(d);
      svg.appendChild(svgEl("line", {
        x1: xx, y1: padT, x2: xx, y2: padT + plotH,
        class: "fs-svg-grid",
        "stroke-opacity": d === 0 ? "0.8" : "0.45"
      }));
      svg.appendChild(svgEl("text", {
        x: xx, y: padT + plotH + 17,
        "text-anchor": "middle",
        class: "fs-svg-axis-label"
      }, "D" + d));
    }

    // 3. Shaded overdue zone (starting at dueDay + 1 after latest review)
    if (sim.latest && sim.latest.dueDay + 1 < horizon) {
      var overdueStart = Math.max(0, sim.latest.dueDay + 1);
      var ox = xOf(overdueStart);
      var ow = Math.max(0, xOf(horizon) - ox);
      if (ow > 2) {
        svg.appendChild(svgEl("rect", {
          x: ox, y: padT, width: ow, height: plotH,
          class: "fs-svg-overdue"
        }));
        if (ow > 64) {
          svg.appendChild(svgEl("text", {
            x: ox + 6, y: padT + plotH - 8,
            class: "fs-svg-pill-text fs-svg-pill-text--red"
          }, "OVERDUE (30d StudyState cap)"));
        }
      }
    }

    // 4. Target Retention horizontal dashed line
    var yTarget = yOf(state.desiredRetention);
    svg.appendChild(svgEl("line", {
      x1: padL, y1: yTarget, x2: W - padR, y2: yTarget,
      class: "fs-svg-target-line"
    }));
    var targetLabel = "Target " + Math.round(state.desiredRetention * 100) + "%";
    svg.appendChild(svgEl("rect", {
      x: W - padR - 74, y: yTarget - 17, width: 72, height: 15, rx: 3,
      class: "fs-svg-pill-bg"
    }));
    svg.appendChild(svgEl("text", {
      x: W - padR - 38, y: yTarget - 6,
      "text-anchor": "middle",
      class: "fs-svg-pill-text fs-svg-pill-text--gold"
    }, targetLabel));

    // 5. Piecewise Exact FSRS-5 Forgetting Curve
    var snaps = sim.snapshots;
    if (snaps.length > 0) {
      // Historical segments between reviews
      for (var i = 0; i < snaps.length - 1; i++) {
        var curr = snaps[i];
        var next = snaps[i + 1];
        var segPts = [];
        var samples = 36;
        for (var s = 0; s <= samples; s++) {
          var t = curr.day + ((next.day - curr.day) * s) / samples;
          var r = fsrsRetrievability(t - curr.day, curr.stability);
          segPts.push((s === 0 ? "M" : "L") + xOf(t).toFixed(2) + "," + yOf(r).toFixed(2));
        }
        svg.appendChild(svgEl("path", {
          d: segPts.join(" "),
          class: "fs-svg-curve-history"
        }));

        // Discrete review recall jump at next.day
        var preR = fsrsRetrievability(next.day - curr.day, curr.stability);
        svg.appendChild(svgEl("line", {
          x1: xOf(next.day), y1: yOf(preR),
          x2: xOf(next.day), y2: yOf(1.0),
          class: "fs-svg-curve-jump"
        }));
      }

      // Forward forecast curve from latest review to horizon
      var last = snaps[snaps.length - 1];
      if (last.day < horizon) {
        var fPts = [];
        var fSamples = 80;
        for (var fs = 0; fs <= fSamples; fs++) {
          var ft = last.day + ((horizon - last.day) * fs) / fSamples;
          var fr = fsrsRetrievability(ft - last.day, last.stability);
          fPts.push((fs === 0 ? "M" : "L") + xOf(ft).toFixed(2) + "," + yOf(fr).toFixed(2));
        }
        svg.appendChild(svgEl("path", {
          d: fPts.join(" "),
          class: "fs-svg-curve-forecast"
        }));
      }

      // Stability S marker (exact 90% retention point: t = last.day + S)
      var sDay = last.day + last.stability;
      if (sDay <= horizon && sDay >= last.day + 0.25) {
        var sx = xOf(sDay);
        var sy = yOf(0.90);
        svg.appendChild(svgEl("circle", {
          cx: sx, cy: sy, r: 4.5,
          fill: "var(--fs-bg)",
          stroke: "var(--fs-gold)",
          "stroke-width": 2
        }));
        var sTitle = svgEl("title", null, "Stability S = " + last.stability.toFixed(2) + "d (R reaches 90.0% at Day " + formatDay(sDay) + ")");
        svg.lastChild.appendChild(sTitle);
      }

      // Discrete review nodes along top of each recall jump
      for (var n = 0; n < snaps.length; n++) {
        var rvNode = snaps[n];
        if (rvNode.day > horizon) continue;
        var cx = xOf(rvNode.day);
        var cy = yOf(1.0);
        var dot = svgEl("circle", {
          cx: cx, cy: cy, r: 4.8,
          fill: ratingSvgColor(rvNode.rating),
          stroke: "var(--fs-bg)",
          "stroke-width": 1.6
        });
        dot.appendChild(svgEl(
          "title",
          null,
          "#" + rvNode.index + " Day " + formatDay(rvNode.day) + " · " + ratingLabel(rvNode.rating) +
          " (" + rvNode.grade + "/" + rvNode.confidence + ") · S=" + rvNode.stability.toFixed(2) + "d · D=" + rvNode.difficulty.toFixed(2)
        ));
        svg.appendChild(dot);
      }
    } else {
      svg.appendChild(svgEl("text", {
        x: padL + plotW / 2,
        y: padT + plotH / 2,
        "text-anchor": "middle",
        class: "fs-svg-axis-label"
      }, "No reviews yet — click Again, Hard, Good, or Easy below to plot FSRS-5 decay."));
    }

    // 6. Exam Day vertical marker + pill
    var examX = xOf(state.examDay);
    var examY = sim.latest ? yOf(evalRes.rExam) : yOf(0);
    svg.appendChild(svgEl("line", {
      x1: examX, y1: padT, x2: examX, y2: padT + plotH,
      class: "fs-svg-exam-line"
    }));
    if (sim.latest) {
      svg.appendChild(svgEl("polygon", {
        points: [
          examX + "," + (examY - 5.5),
          (examX + 5.5) + "," + examY,
          examX + "," + (examY + 5.5),
          (examX - 5.5) + "," + examY
        ].join(" "),
        fill: "var(--fs-blue)",
        stroke: "var(--fs-bg)",
        "stroke-width": 1.5
      }));
    }

    // 7. --clock-offset-days NOW vertical cursor + pill
    var nowX = xOf(state.clockOffsetDays);
    var nowY = sim.latest ? yOf(evalRes.rNow) : yOf(0);
    svg.appendChild(svgEl("line", {
      x1: nowX, y1: padT, x2: nowX, y2: padT + plotH,
      class: "fs-svg-now-line"
    }));
    if (sim.latest) {
      svg.appendChild(svgEl("circle", {
        cx: nowX, cy: nowY, r: 5.5,
        fill: "var(--fs-gold)",
        stroke: "var(--fs-bg)",
        "stroke-width": 2
      }));
    }

    // 8. Non-overlapping top pills for NOW and EXAM
    var nowText = "NOW D" + formatDay(state.clockOffsetDays) + (sim.latest ? " · " + Math.round(evalRes.rNow * 100) + "%" : "");
    var examText = "EXAM D" + formatDay(state.examDay) + (sim.latest ? " · " + Math.round(evalRes.rExam * 100) + "%" : "");
    var nowPillW = Math.max(88, nowText.length * 6.5 + 14);
    var examPillW = Math.max(92, examText.length * 6.5 + 14);
    var nowPillX = Math.max(padL, Math.min(W - padR - nowPillW, nowX - nowPillW / 2));
    var examPillX = Math.max(padL, Math.min(W - padR - examPillW, examX - examPillW / 2));
    var overlap = Math.abs((nowPillX + nowPillW / 2) - (examPillX + examPillW / 2)) < (nowPillW + examPillW) / 2 + 6;
    var nowPillY = 6;
    var examPillY = overlap ? 22 : 6;

    svg.appendChild(svgEl("rect", {
      x: examPillX, y: examPillY, width: examPillW, height: 17, rx: 3,
      class: "fs-svg-pill-exam-bg"
    }));
    svg.appendChild(svgEl("text", {
      x: examPillX + examPillW / 2, y: examPillY + 12,
      "text-anchor": "middle",
      class: "fs-svg-pill-text fs-svg-pill-text--blue"
    }, examText));

    svg.appendChild(svgEl("rect", {
      x: nowPillX, y: nowPillY, width: nowPillW, height: 17, rx: 3,
      class: "fs-svg-pill-now-bg"
    }));
    svg.appendChild(svgEl("text", {
      x: nowPillX + nowPillW / 2, y: nowPillY + 12,
      "text-anchor": "middle",
      class: "fs-svg-pill-text fs-svg-pill-text--gold"
    }, nowText));

    svg.setAttribute(
      "aria-label",
      sim.latest
        ? "FSRS-5 forgetting curve across " + sim.snapshots.length + " reviews. At Day " + formatDay(state.clockOffsetDays) +
          ", retrievability is " + formatPct(evalRes.rNow) + ", stability is " + sim.latest.stability.toFixed(1) +
          " days, and predicted Exam-Day retention on Day " + formatDay(state.examDay) + " is " + formatPct(evalRes.rExam) + "."
        : "Empty FSRS-5 forgetting curve. Append a review to plot memory decay."
    );
  }

  // =========================================================================
  // 6. Interactive UI Controller
  // =========================================================================

  function cloneReviews(list) {
    return list.map(function (r) {
      return { day: r.day, rating: r.rating, mode: r.mode };
    });
  }

  function initVisualizer() {
    if (typeof document === "undefined") return;
    var root = document.getElementById("fs-app");
    if (!root || root.dataset.bound === "1") return;
    root.dataset.bound = "1";

    var state = {
      viewMode: "duel",
      activePreset: "steady",
      reviews: cloneReviews(PRESETS.steady.reviews),
      gapDays: 7,
      clockOffsetDays: PRESETS.steady.clockOffsetDays,
      examDay: PRESETS.steady.examDay,
      desiredRetention: PRESETS.steady.desiredRetention,
      conservativeGate: true,
      singleModeOnly: PRESETS.steady.singleModeOnly,
      overrideCount: 0,
      yamlTab: "review",
      duelCount: 5,
      duelExamDay: 45,
      duelProfile: "good"
    };

    function hydrateFromHash() {
      var li = global.LabInstrument;
      if (!li || typeof li.loadHash !== "function") return;
      var restored = li.loadHash("fsrs-visualizer");
      if (!restored) return;
      if (restored.viewMode === "single" || restored.viewMode === "duel") state.viewMode = restored.viewMode;
      if (Array.isArray(restored.reviews)) {
        state.reviews = restored.reviews.filter(function (r) {
          return r && typeof r.day === "number" && typeof r.rating === "number";
        });
        state.activePreset = null;
      }
      if (typeof restored.clockOffsetDays === "number") state.clockOffsetDays = restored.clockOffsetDays;
      if (typeof restored.examDay === "number") state.examDay = restored.examDay;
      if (typeof restored.desiredRetention === "number") state.desiredRetention = restored.desiredRetention;
      if (typeof restored.conservativeGate === "boolean") state.conservativeGate = restored.conservativeGate;
      if (typeof restored.singleModeOnly === "boolean") state.singleModeOnly = restored.singleModeOnly;
      if (typeof restored.duelCount === "number") state.duelCount = restored.duelCount;
      if (typeof restored.duelExamDay === "number") state.duelExamDay = restored.duelExamDay;
      if (typeof restored.duelProfile === "string") state.duelProfile = restored.duelProfile;
    }
    hydrateFromHash();

    // Element cache
    var els = {
      shareBtn: root.querySelector("#fs-share-btn"),
      toolbarReset: root.querySelector("#fs-toolbar-reset"),
      exportMdBtn: root.querySelector("#fs-export-md"),
      exportJsonBtn: root.querySelector("#fs-export-json"),
      toolbarStatus: root.querySelector("#fs-toolbar-status"),
      duelPanel: root.querySelector("#fs-duel-panel"),
      singlePanel: root.querySelector("#fs-single-panel"),
      duelCount: root.querySelector("#fs-duel-count"),
      duelCountVal: root.querySelector("#fs-duel-count-val"),
      duelExam: root.querySelector("#fs-duel-exam"),
      duelExamVal: root.querySelector("#fs-duel-exam-val"),
      duelRet: root.querySelector("#fs-duel-ret"),
      duelRetVal: root.querySelector("#fs-duel-ret-val"),
      duelProfile: root.querySelector("#fs-duel-profile"),
      duelSvg: root.querySelector("#fs-duel-svg"),
      duelExamR: root.querySelector("#fs-duel-exam-r"),
      duelExamSub: root.querySelector("#fs-duel-exam-sub"),
      duelMinR: root.querySelector("#fs-duel-min-r"),
      duelMinSub: root.querySelector("#fs-duel-min-sub"),
      duelStab: root.querySelector("#fs-duel-stab"),
      duelStabSub: root.querySelector("#fs-duel-stab-sub"),
      duelWork: root.querySelector("#fs-duel-work"),
      duelWorkSub: root.querySelector("#fs-duel-work-sub"),
      duelNote: root.querySelector("#fs-duel-note"),
      presetCaption: root.querySelector("#fs-preset-caption"),
      kpiRNow: root.querySelector("#fs-kpi-rnow"),
      kpiRNowSub: root.querySelector("#fs-kpi-rnow-sub"),
      kpiStability: root.querySelector("#fs-kpi-stability"),
      kpiStabilitySub: root.querySelector("#fs-kpi-stability-sub"),
      kpiDifficulty: root.querySelector("#fs-kpi-difficulty"),
      kpiDifficultySub: root.querySelector("#fs-kpi-difficulty-sub"),
      kpiNextDue: root.querySelector("#fs-kpi-nextdue"),
      kpiNextDueSub: root.querySelector("#fs-kpi-nextdue-sub"),
      kpiExamR: root.querySelector("#fs-kpi-examr"),
      kpiExamRSub: root.querySelector("#fs-kpi-examr-sub"),
      kpiVerdictCard: root.querySelector("#fs-kpi-verdict-card"),
      kpiVerdict: root.querySelector("#fs-kpi-verdict"),
      kpiVerdictSub: root.querySelector("#fs-kpi-verdict-sub"),
      svg: root.querySelector("#fs-chart-svg"),
      customGap: root.querySelector("#fs-custom-gap"),
      modeSelect: root.querySelector("#fs-mode-select"),
      skipBtn: root.querySelector("#fs-skip-btn"),
      undoBtn: root.querySelector("#fs-undo-btn"),
      resetBtn: root.querySelector("#fs-reset-btn"),
      historyList: root.querySelector("#fs-history-list"),
      clockSlider: root.querySelector("#fs-clock-slider"),
      clockVal: root.querySelector("#fs-clock-val"),
      retSlider: root.querySelector("#fs-ret-slider"),
      retVal: root.querySelector("#fs-ret-val"),
      examSlider: root.querySelector("#fs-exam-slider"),
      examVal: root.querySelector("#fs-exam-val"),
      gateSwitch: root.querySelector("#fs-gate-switch"),
      gateSwitchText: root.querySelector("#fs-gate-switch-text"),
      compareStudy: root.querySelector("#fs-compare-studystate"),
      compareNaive: root.querySelector("#fs-compare-naive"),
      gateReason: root.querySelector("#fs-gate-reason"),
      yamlPre: root.querySelector("#fs-yaml-pre"),
      copyYamlBtn: root.querySelector("#fs-copy-yaml")
    };

    var latestSim = null;
    var latestEval = null;
    var latestDuel = null;

    function applyPreset(presetId) {
      var p = PRESETS[presetId];
      if (!p) return;
      state.activePreset = presetId;
      state.reviews = cloneReviews(p.reviews);
      state.clockOffsetDays = p.clockOffsetDays;
      state.examDay = p.examDay;
      state.desiredRetention = p.desiredRetention;
      state.singleModeOnly = p.singleModeOnly;
      state.overrideCount = 0;
      render();
    }

    function appendReview(rating) {
      var nextDay;
      if (state.reviews.length === 0) {
        nextDay = 0;
      } else {
        var lastDay = state.reviews[state.reviews.length - 1].day;
        var gap = Math.max(0.25, Number(state.gapDays) || 1);
        nextDay = Math.round((lastDay + gap) * 100) / 100;
      }
      var mode = REVIEW_MODES[state.reviews.length % REVIEW_MODES.length];
      state.reviews.push({ day: nextDay, rating: rating, mode: mode });
      state.activePreset = null;
      // Keep NOW at or ahead of the newly added review so user sees it immediately
      if (state.clockOffsetDays < nextDay) {
        state.clockOffsetDays = Math.min(365, Math.ceil(nextDay));
      }
      render();
    }

    function render() {
      var sim = simulateHistory(state.reviews, {
        desiredRetention: state.desiredRetention,
        maxIntervalDays: DEFAULT_MAX_INTERVAL_DAYS
      });
      latestSim = sim;

      var evalRes = evaluateReadiness(sim, {
        clockOffsetDays: state.clockOffsetDays,
        examDay: state.examDay,
        desiredRetention: state.desiredRetention,
        overrideCount: state.overrideCount,
        singleModeOnly: state.singleModeOnly
      });
      latestEval = evalRes;

      // 0. Mode tabs + Exam-Day Schedule Duel panel
      var modeTabs = root.querySelectorAll(".fs-mode-tab");
      for (var mt = 0; mt < modeTabs.length; mt++) {
        modeTabs[mt].setAttribute("aria-selected", modeTabs[mt].getAttribute("data-mode") === state.viewMode ? "true" : "false");
      }
      if (els.singlePanel) {
        els.singlePanel.hidden = state.viewMode !== "single";
      }
      if (els.duelPanel) {
        els.duelPanel.hidden = state.viewMode !== "duel";
        var duel = runScheduleDuel({
          reviewCount: state.duelCount,
          examDay: state.duelExamDay,
          desiredRetention: state.desiredRetention,
          ratingProfile: state.duelProfile
        });
        latestDuel = duel;
        if (els.duelCount) els.duelCount.value = String(duel.reviewCount);
        if (els.duelCountVal) els.duelCountVal.textContent = duel.reviewCount + " reviews";
        if (els.duelExam) els.duelExam.value = String(duel.examDay);
        if (els.duelExamVal) els.duelExamVal.textContent = "Day " + duel.examDay;
        if (els.duelRet) els.duelRet.value = String(Math.round(state.desiredRetention * 100));
        if (els.duelRetVal) els.duelRetVal.textContent = Math.round(state.desiredRetention * 100) + "%";
        if (els.duelProfile) els.duelProfile.value = duel.profile;
        if (els.duelExamR) {
          els.duelExamR.textContent = formatPct(duel.spaced.examR) + " vs " + formatPct(duel.cram.examR);
          var diffPts = ((duel.spaced.examR - duel.cram.examR) * 100).toFixed(1);
          els.duelExamSub.textContent = "Spaced +" + diffPts + " pts on Exam Day " + duel.examDay;
        }
        if (els.duelMinR) {
          els.duelMinR.textContent = formatPct(duel.spaced.minR) + " vs " + formatPct(duel.cram.minR);
          els.duelMinSub.textContent = "Lowest R(t) before exam (Spaced vs Cram)";
        }
        if (els.duelStab) {
          els.duelStab.textContent = duel.spaced.stability.toFixed(1) + "d vs " + duel.cram.stability.toFixed(1) + "d";
          var sRatio = duel.cram.stability > 0 ? (duel.spaced.stability / duel.cram.stability).toFixed(1) : "—";
          els.duelStabSub.textContent = sRatio + "x longer 90%-retention window";
        }
        if (els.duelWork) {
          els.duelWork.textContent = duel.reviewCount + " = " + duel.reviewCount + " reviews";
          els.duelWorkSub.textContent = "Gate: Spaced " + duel.spaced.eval.studyState.tier + " · Cram " + duel.cram.eval.studyState.tier;
        }
        if (els.duelNote) {
          els.duelNote.textContent =
            "Identical workload (" + duel.reviewCount + " reviews, same ratings, same unseen start). " +
            "Spaced practice grows stability to " + duel.spaced.stability.toFixed(1) + "d (" + formatPct(duel.spaced.examR) + " on Day " + duel.examDay + "), " +
            "whereas same-day cramming triggers FSRS-5 short-term damping (S = " + duel.cram.stability.toFixed(1) + "d, " + formatPct(duel.cram.examR) + " on Exam Day). " +
            "StudyState keeps readiness evidence distinct from predicted recall: Cramming stays '" + duel.cram.eval.studyState.tier + "' (" + duel.cram.eval.studyState.score + "/100).";
        }
        if (state.viewMode === "duel") {
          renderDuelSvg(els.duelSvg, duel);
        }
      }

      // 1. Preset button active states + caption
      var presetBtns = root.querySelectorAll(".fs-preset-btn");
      for (var pi = 0; pi < presetBtns.length; pi++) {
        var pid = presetBtns[pi].getAttribute("data-preset");
        presetBtns[pi].setAttribute("aria-pressed", pid === state.activePreset ? "true" : "false");
      }
      if (state.activePreset && PRESETS[state.activePreset]) {
        els.presetCaption.textContent = PRESETS[state.activePreset].caption;
      } else if (sim.latest) {
        els.presetCaption.textContent =
          "Custom review sequence (" + sim.snapshots.length + " reviews over " + formatDay(evalRes.spanDays) +
          "d, " + evalRes.modeCount + " review mode" + (evalRes.modeCount === 1 ? "" : "s") + "). Scrub NOW or append another review to test FSRS-5 behavior.";
      } else {
        els.presetCaption.textContent = "Empty timeline. Choose a preset above or append your first review below.";
      }

      // 2. Live KPI cards
      var latest = sim.latest;
      if (latest) {
        var rTone = evalRes.rNow >= state.desiredRetention ? "green" : (evalRes.rNow >= 0.70 ? "gold" : "red");
        els.kpiRNow.textContent = formatPct(evalRes.rNow);
        els.kpiRNow.className = "fs-kpi-value fs-tone-" + rTone;
        els.kpiRNowSub.innerHTML =
          "Day " + formatDay(state.clockOffsetDays) + " · <span class=\"fs-pill fs-pill--" + dueToneClass(evalRes.dueStatus) + "\">" + evalRes.dueStatus + "</span>";

        els.kpiStability.textContent = latest.stability.toFixed(2) + " d";
        els.kpiStabilitySub.textContent = "R drops 100% -> 90% in " + latest.stability.toFixed(1) + "d · lapses: " + latest.lapses;

        els.kpiDifficulty.textContent = latest.difficulty.toFixed(2) + " / 10";
        els.kpiDifficultySub.textContent = latest.difficulty >= 7 ? "Hard item (slow S growth)" : (latest.difficulty <= 4.5 ? "Easy item (fast S growth)" : "Moderate item difficulty");

        els.kpiNextDue.textContent = "Day " + formatDay(latest.dueDay);
        var optNote = latest.uncapped_interval_days > DEFAULT_MAX_INTERVAL_DAYS
          ? "30d StudyState cap (+" + latest.interval_days + "d) · Uncapped FSRS optimal: Day " + formatDay(latest.optimalDueDay)
          : "Interval +" + latest.interval_days + "d at " + Math.round(state.desiredRetention * 100) + "% target";
        els.kpiNextDueSub.textContent = optNote;

        var examTone = evalRes.rExam >= state.desiredRetention ? "green" : (evalRes.rExam >= 0.75 ? "orange" : "red");
        els.kpiExamR.textContent = formatPct(evalRes.rExam);
        els.kpiExamR.className = "fs-kpi-value fs-tone-" + examTone;
        els.kpiExamRSub.textContent =
          "Exam Day " + formatDay(state.examDay) + (evalRes.rExam >= state.desiredRetention ? " · meets target" : " · below " + Math.round(state.desiredRetention * 100) + "% target");
      } else {
        els.kpiRNow.textContent = "0.0%";
        els.kpiRNow.className = "fs-kpi-value";
        els.kpiRNowSub.textContent = "Unseen · no reviews yet";
        els.kpiStability.textContent = "—";
        els.kpiStabilitySub.textContent = "Days until 90% recall";
        els.kpiDifficulty.textContent = "—";
        els.kpiDifficultySub.textContent = "FSRS-5 scale [1.0, 10.0]";
        els.kpiNextDue.textContent = "Day 0";
        els.kpiNextDueSub.textContent = "Run baseline retrieval first";
        els.kpiExamR.textContent = "0.0%";
        els.kpiExamR.className = "fs-kpi-value fs-tone-red";
        els.kpiExamRSub.textContent = "Exam Day " + formatDay(state.examDay) + " · unseen";
      }

      var activeGate = state.conservativeGate ? evalRes.studyState : evalRes.naive;
      var vTone = tierToneClass(activeGate.tier);
      els.kpiVerdictCard.setAttribute("data-tier", activeGate.tier);
      els.kpiVerdict.textContent = activeGate.tier + " (" + activeGate.score + ")";
      els.kpiVerdict.className = "fs-kpi-value fs-tone-" + vTone;
      els.kpiVerdictSub.innerHTML =
        (state.conservativeGate ? "StudyState" : "Naive Tutor") +
        " · <span class=\"fs-pill fs-pill--" + vTone + "\">" + activeGate.skillStatus + "</span>" +
        (!state.conservativeGate && evalRes.falseGreenRisk ? " <span class=\"fs-pill fs-pill--red\">FALSE GREEN</span>" : "");

      // 3. SVG Chart
      renderSvgChart(els.svg, sim, evalRes, state);

      // 4. Gap buttons & builder controls
      var gapBtns = root.querySelectorAll(".fs-gap-btn");
      for (var gi = 0; gi < gapBtns.length; gi++) {
        var gAttr = gapBtns[gi].getAttribute("data-gap");
        if (gAttr === "optimal") {
          gapBtns[gi].setAttribute("aria-pressed", "false");
        } else {
          gapBtns[gi].setAttribute("aria-pressed", Math.abs(Number(gAttr) - state.gapDays) < 1e-6 ? "true" : "false");
        }
      }
      if (document.activeElement !== els.customGap) {
        els.customGap.value = String(state.gapDays);
      }
      els.modeSelect.value = state.singleModeOnly ? "single" : "varied";
      els.undoBtn.disabled = state.reviews.length === 0;
      els.skipBtn.disabled = !latest;

      // 5. Review history chips
      els.historyList.innerHTML = "";
      if (sim.snapshots.length === 0) {
        var empty = document.createElement("p");
        empty.className = "fs-history-empty";
        empty.textContent = "No reviews recorded yet. Click a rating button above to start at Day 0.";
        els.historyList.appendChild(empty);
      } else {
        for (var hi = 0; hi < sim.snapshots.length; hi++) {
          var sItem = sim.snapshots[hi];
          var chip = document.createElement("button");
          chip.type = "button";
          chip.className = "fs-chip fs-chip--" + ratingKey(sItem.rating);
          chip.setAttribute("data-jump-day", String(sItem.day));
          chip.title = "Jump NOW cursor to Day " + formatDay(sItem.day) + " (" + sItem.mode + ")";
          chip.innerHTML =
            "<span>#" + sItem.index + " D" + formatDay(sItem.day) + " " + ratingLabel(sItem.rating) + "</span>" +
            "<span class=\"fs-chip-s\">S " + sItem.stability.toFixed(1) + "d</span>";
          els.historyList.appendChild(chip);
        }
      }

      // 6. Sliders & Conservative Gate comparison
      els.clockSlider.value = String(Math.round(state.clockOffsetDays));
      els.clockVal.textContent = "Day " + formatDay(state.clockOffsetDays) + " (" + isoFromDay(state.clockOffsetDays).slice(0, 10) + ")";
      els.retSlider.value = String(Math.round(state.desiredRetention * 100));
      els.retVal.textContent = Math.round(state.desiredRetention * 100) + "%";
      els.examSlider.value = String(Math.round(state.examDay));
      els.examVal.textContent = "Day " + formatDay(state.examDay);

      els.gateSwitch.setAttribute("aria-checked", state.conservativeGate ? "true" : "false");
      els.gateSwitchText.textContent = state.conservativeGate ? "ON · StudyState Gate" : "OFF · Naive AI Tutor";

      var ssTone = tierToneClass(evalRes.studyState.tier);
      var nvTone = tierToneClass(evalRes.naive.tier);
      els.compareStudy.innerHTML =
        "<strong>StudyState Gate</strong>" +
        "<span class=\"fs-pill fs-pill--" + ssTone + "\">" + evalRes.studyState.tier + " · " + evalRes.studyState.score + "</span> " +
        "<span>(" + evalRes.studyState.skillStatus + ")</span>";
      els.compareNaive.innerHTML =
        "<strong>Naive AI Tutor</strong>" +
        "<span class=\"fs-pill fs-pill--" + nvTone + "\">" + evalRes.naive.tier + " · " + evalRes.naive.score + "</span> " +
        (evalRes.falseGreenRisk ? "<span class=\"fs-pill fs-pill--red\">FALSE GREEN</span>" : "<span>(" + evalRes.naive.skillStatus + ")</span>");

      els.gateReason.textContent = state.conservativeGate
        ? evalRes.studyState.reason + " Selector: " + evalRes.selectorRule + "."
        : evalRes.naive.summary + (evalRes.falseGreenRisk
            ? " Reality check: StudyState holds this at " + evalRes.studyState.tier + " (" + evalRes.studyState.score + "/100) because " + evalRes.studyState.reason
            : "");

      // 7. Live YAML preview
      var yamlTabs = root.querySelectorAll(".fs-yaml-tab");
      for (var ti = 0; ti < yamlTabs.length; ti++) {
        yamlTabs[ti].setAttribute("aria-selected", yamlTabs[ti].getAttribute("data-tab") === state.yamlTab ? "true" : "false");
      }
      els.yamlPre.textContent = state.yamlTab === "skill"
        ? buildSkillMapYaml(sim, evalRes, state)
        : buildReviewStateYaml(sim, evalRes, state);
    }

    // --- Event wiring ---
    root.addEventListener("click", function (ev) {
      var presetBtn = ev.target.closest(".fs-preset-btn");
      if (presetBtn) {
        applyPreset(presetBtn.getAttribute("data-preset"));
        return;
      }

      var gapBtn = ev.target.closest(".fs-gap-btn");
      if (gapBtn) {
        var g = gapBtn.getAttribute("data-gap");
        if (g === "optimal") {
          state.gapDays = latestSim && latestSim.latest ? Math.max(1, latestSim.latest.uncapped_interval_days) : 3;
        } else {
          state.gapDays = Number(g);
        }
        render();
        return;
      }

      var rateBtn = ev.target.closest(".fs-rate-btn");
      if (rateBtn) {
        appendReview(Number(rateBtn.getAttribute("data-rating")));
        return;
      }

      var chip = ev.target.closest(".fs-chip");
      if (chip) {
        var jumpDay = Number(chip.getAttribute("data-jump-day"));
        if (isFinite(jumpDay)) {
          state.clockOffsetDays = Math.max(0, Math.min(365, jumpDay));
          render();
        }
        return;
      }

      var jumpBtn = ev.target.closest(".fs-jump-btn");
      if (jumpBtn) {
        var target = jumpBtn.getAttribute("data-jump");
        if (target === "last" && latestSim && latestSim.latest) {
          state.clockOffsetDays = Math.min(365, latestSim.latest.day);
        } else if (target === "due" && latestSim && latestSim.latest) {
          state.clockOffsetDays = Math.min(365, latestSim.latest.dueDay);
        } else if (target === "exam") {
          state.clockOffsetDays = Math.min(365, state.examDay);
        } else {
          state.clockOffsetDays = Math.max(0, Math.min(365, Number(target)));
        }
        render();
        return;
      }

      var yamlTab = ev.target.closest(".fs-yaml-tab");
      if (yamlTab) {
        state.yamlTab = yamlTab.getAttribute("data-tab");
        render();
        return;
      }

      var modeTab = ev.target.closest(".fs-mode-tab");
      if (modeTab) {
        state.viewMode = modeTab.getAttribute("data-mode");
        render();
      }
    });

    if (els.duelCount) {
      els.duelCount.addEventListener("input", function () {
        state.duelCount = Number(els.duelCount.value);
        render();
      });
    }
    if (els.duelExam) {
      els.duelExam.addEventListener("input", function () {
        state.duelExamDay = Number(els.duelExam.value);
        render();
      });
    }
    if (els.duelRet) {
      els.duelRet.addEventListener("input", function () {
        state.desiredRetention = Number(els.duelRet.value) / 100;
        render();
      });
    }
    if (els.duelProfile) {
      els.duelProfile.addEventListener("change", function () {
        state.duelProfile = els.duelProfile.value;
        render();
      });
    }

    function getShareableState() {
      return {
        viewMode: state.viewMode,
        reviews: state.reviews,
        clockOffsetDays: state.clockOffsetDays,
        examDay: state.examDay,
        desiredRetention: state.desiredRetention,
        conservativeGate: state.conservativeGate,
        singleModeOnly: state.singleModeOnly,
        duelCount: state.duelCount,
        duelExamDay: state.duelExamDay,
        duelProfile: state.duelProfile
      };
    }

    if (els.shareBtn) {
      els.shareBtn.addEventListener("click", function () {
        if (global.LabInstrument) {
          global.LabInstrument.copyShareLink("fsrs-visualizer", getShareableState(), els.shareBtn, els.toolbarStatus);
        }
      });
    }
    if (els.toolbarReset) {
      els.toolbarReset.addEventListener("click", function () {
        state.viewMode = "duel";
        state.duelCount = 5;
        state.duelExamDay = 45;
        state.duelProfile = "good";
        applyPreset("steady");
        if (global.LabInstrument) {
          global.LabInstrument.clearStateHash();
          global.LabInstrument.flashFeedback(els.toolbarReset, els.toolbarStatus, "Reset", "Restored Steady FSRS Spacing defaults.");
        }
      });
    }
    if (els.exportMdBtn) {
      els.exportMdBtn.addEventListener("click", function () {
        var li = global.LabInstrument;
        if (!li || !latestSim || !latestEval) return;
        var url = li.saveHash("fsrs-visualizer", getShareableState(), { updateUrl: false });
        var md = [
          "## FSRS-5 Memory Decay & Schedule Duel Snapshot",
          "",
          "- **Engine:** `fsrs-rs` v2.0.0 (19-weight power-law forgetting model)",
          "- **Active Mode:** " + (state.viewMode === "duel" ? "Exam-Day Schedule Duel" : "Single Timeline & Readiness Gate"),
          "- **Single Timeline:** " + latestSim.snapshots.length + " review(s) · S=" + (latestSim.latest ? latestSim.latest.stability.toFixed(2) + "d" : "—") + " · R(now D" + formatDay(state.clockOffsetDays) + ")=" + formatPct(latestEval.rNow) + " · R(exam D" + formatDay(state.examDay) + ")=" + formatPct(latestEval.rExam) + " · StudyState Gate=" + latestEval.studyState.tier + " (" + latestEval.studyState.score + "/100)",
          latestDuel
            ? "- **Exam-Day Duel (" + latestDuel.reviewCount + " reviews to Day " + latestDuel.examDay + "):** Spaced R(exam)=" + formatPct(latestDuel.spaced.examR) + " (S=" + latestDuel.spaced.stability.toFixed(1) + "d, min R=" + formatPct(latestDuel.spaced.minR) + ") vs Cramming R(exam)=" + formatPct(latestDuel.cram.examR) + " (S=" + latestDuel.cram.stability.toFixed(1) + "d, min R=" + formatPct(latestDuel.cram.minR) + ")"
            : "",
          "- **Permalink:** " + url
        ].filter(Boolean).join("\n");
        li.copyMarkdown(md, els.exportMdBtn, els.toolbarStatus);
      });
    }
    if (els.exportJsonBtn) {
      els.exportJsonBtn.addEventListener("click", function () {
        var li = global.LabInstrument;
        if (!li || !latestSim || !latestEval) return;
        var payload = {
          lab: "fsrs-readiness-visualizer",
          engine: "fsrs-rs v2.0.0 (19-weight)",
          state: getShareableState(),
          singleTimeline: {
            rNow: Number(latestEval.rNow.toFixed(4)),
            rExam: Number(latestEval.rExam.toFixed(4)),
            stability: latestSim.latest ? latestSim.latest.stability : null,
            difficulty: latestSim.latest ? latestSim.latest.difficulty : null,
            studyStateVerdict: latestEval.studyState,
            naiveVerdict: latestEval.naive
          },
          scheduleDuel: latestDuel ? {
            reviewCount: latestDuel.reviewCount,
            examDay: latestDuel.examDay,
            spaced: { examR: Number(latestDuel.spaced.examR.toFixed(4)), minR: Number(latestDuel.spaced.minR.toFixed(4)), stability: latestDuel.spaced.stability, gate: latestDuel.spaced.eval.studyState.tier },
            cramming: { examR: Number(latestDuel.cram.examR.toFixed(4)), minR: Number(latestDuel.cram.minR.toFixed(4)), stability: latestDuel.cram.stability, gate: latestDuel.cram.eval.studyState.tier }
          } : null
        };
        li.downloadText("fsrs-experiment.json", JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
        li.flashFeedback(els.exportJsonBtn, els.toolbarStatus, "JSON Saved", "Downloaded fsrs-experiment.json.");
      });
    }

    if (typeof window !== "undefined") {
      window.addEventListener("lab-instrument:ready", function () {
        hydrateFromHash();
        render();
      }, { once: true });
    }

    els.customGap.addEventListener("input", function () {
      var val = parseFloat(els.customGap.value);
      if (isFinite(val) && val >= 0.25 && val <= 365) {
        state.gapDays = val;
        render();
      }
    });

    els.modeSelect.addEventListener("change", function () {
      state.singleModeOnly = els.modeSelect.value === "single";
      state.activePreset = null;
      render();
    });

    els.skipBtn.addEventListener("click", function () {
      state.overrideCount += 1;
      if (latestSim && latestSim.latest && state.clockOffsetDays < latestSim.latest.dueDay) {
        state.clockOffsetDays = Math.min(365, latestSim.latest.dueDay + 2);
      }
      state.activePreset = null;
      render();
    });

    els.undoBtn.addEventListener("click", function () {
      if (state.reviews.length > 0) {
        state.reviews.pop();
        state.activePreset = null;
        render();
      }
    });

    els.resetBtn.addEventListener("click", function () {
      state.reviews = [];
      state.overrideCount = 0;
      state.clockOffsetDays = 0;
      state.activePreset = null;
      render();
    });

    els.clockSlider.addEventListener("input", function () {
      state.clockOffsetDays = Number(els.clockSlider.value);
      render();
    });

    els.retSlider.addEventListener("input", function () {
      state.desiredRetention = Number(els.retSlider.value) / 100;
      render();
    });

    els.examSlider.addEventListener("input", function () {
      state.examDay = Number(els.examSlider.value);
      render();
    });

    els.gateSwitch.addEventListener("click", function () {
      state.conservativeGate = !state.conservativeGate;
      render();
    });

    // Pointer scrubbing on SVG chart for --clock-offset-days
    var dragging = false;
    function scrubFromPointer(ev) {
      var rect = els.svg.getBoundingClientRect();
      if (!rect.width) return;
      var viewW = Number(els.svg.dataset.viewW || 760);
      var padL = Number(els.svg.dataset.padL || 48);
      var plotW = Number(els.svg.dataset.plotW || 690);
      var horizon = Number(els.svg.dataset.horizon || 90);
      var svgX = ((ev.clientX - rect.left) / rect.width) * viewW;
      var frac = Math.max(0, Math.min(1, (svgX - padL) / plotW));
      state.clockOffsetDays = Math.max(0, Math.min(365, Math.round(frac * horizon)));
      render();
    }

    els.svg.addEventListener("pointerdown", function (ev) {
      dragging = true;
      if (els.svg.setPointerCapture) {
        try { els.svg.setPointerCapture(ev.pointerId); } catch (_e) {}
      }
      scrubFromPointer(ev);
    });
    els.svg.addEventListener("pointermove", function (ev) {
      if (dragging) scrubFromPointer(ev);
    });
    els.svg.addEventListener("pointerup", function () { dragging = false; });
    els.svg.addEventListener("pointercancel", function () { dragging = false; });

    // One-click Copy YAML button
    els.copyYamlBtn.addEventListener("click", function () {
      var text = els.yamlPre.textContent || "";
      function confirmCopied() {
        els.copyYamlBtn.textContent = "Copied YAML";
        setTimeout(function () {
          els.copyYamlBtn.textContent = "Copy YAML";
        }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(confirmCopied, function () {
          fallbackCopy(text, confirmCopied);
        });
      } else {
        fallbackCopy(text, confirmCopied);
      }
    });

    function fallbackCopy(text, cb) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (_e) {}
      document.body.removeChild(ta);
      cb();
    }

    render();
  }

  // =========================================================================
  // 7. MkDocs Material Lifecycle Hook (DOMContentLoaded + navigation.instant)
  // =========================================================================

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initVisualizer);
    } else {
      initVisualizer();
    }
    if (typeof window !== "undefined" && window.document$ && typeof window.document$.subscribe === "function") {
      if (!window.__fsrsVizSubscribed) {
        window.__fsrsVizSubscribed = true;
        window.document$.subscribe(initVisualizer);
      }
    }
  }

  // Export pure FSRS-5 engine for Node verification tests
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      DEFAULT_DESIRED_RETENTION: DEFAULT_DESIRED_RETENTION,
      DEFAULT_MAX_INTERVAL_DAYS: DEFAULT_MAX_INTERVAL_DAYS,
      FSRS_DECAY: FSRS_DECAY,
      FSRS_FACTOR: FSRS_FACTOR,
      FSRS_WEIGHTS: FSRS_WEIGHTS,
      RATING_AGAIN: RATING_AGAIN,
      RATING_HARD: RATING_HARD,
      RATING_GOOD: RATING_GOOD,
      RATING_EASY: RATING_EASY,
      gradeConfidenceToRating: gradeConfidenceToRating,
      fsrsInitialStability: fsrsInitialStability,
      fsrsInitialDifficulty: fsrsInitialDifficulty,
      fsrsRetrievability: fsrsRetrievability,
      fsrsNextDifficulty: fsrsNextDifficulty,
      fsrsShortTermStability: fsrsShortTermStability,
      fsrsRecallStability: fsrsRecallStability,
      fsrsForgetStability: fsrsForgetStability,
      fsrsInterval: fsrsInterval,
      initialReviewState: initialReviewState,
      recordReviewStep: recordReviewStep,
      simulateHistory: simulateHistory,
      classifyDue: classifyDue,
      evaluateReadiness: evaluateReadiness,
      runScheduleDuel: runScheduleDuel,
      PRESETS: PRESETS
    };
  }
})(typeof globalThis !== "undefined" ? globalThis : this);

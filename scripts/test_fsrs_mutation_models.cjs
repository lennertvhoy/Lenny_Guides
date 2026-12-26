/* Run with node --test scripts/test_fsrs_mutation_models.cjs */
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("../docs/assets/js/fsrs-readiness-visualizer.js");
const mt = require("../docs/assets/js/mutation-testing-lab.js");

test("134–136 · preserve duplicates in order, accept both quoting styles and expose survivors", () => {
  const cases = [
    [[], []],
    [["a7_dupes"], ["M7"]],
    [["a1_comma", "a10_exact_bytes"], ["M1"]],
    [["a1_comma", "a2_quotes", "a5_leading_zero"], ["M1", "M2", "M5"]],
    [mt.ASSERTIONS.slice(0, 8).map(a => a.id), mt.MUTANTS.map(m => m.code)]
  ];
  for (const [ids, expected] of cases) {
    const report = mt.evaluateSuite(ids);
    assert.deepEqual(report.mutants.filter(m => m.killed).map(m => m.mutant.code), expected);
    assert.equal(report.falsePositives.length, Number(ids.includes("a10_exact_bytes")));
    assert.equal(report.refA.allSelectedPassed, true);
    assert.equal(report.refB.allSelectedPassed, !ids.includes("a10_exact_bytes"));
  }
  const check = mt.ASSERTIONS[6];
  assert.ok(check.run(mt.exportRefB).passed);
  for (const wrong of [rows => rows.slice(1), rows => rows.slice().reverse()]) {
    assert.equal(check.run((rows, headers) => mt.exportRefA(wrong(rows), headers)).passed, false);
  }
  const newline = mt.ASSERTIONS[2].run(mt.MUTANTS[2].fn);
  assert.equal(newline.expectedMatrix[1][1], "a\r\nb");
  assert.equal(newline.actualMatrix[1][1], "a\nb");
});

test("136–137 · #9 exercises the real quotes and whitespace defects", () => {
  for (const [value, codes] of [['a"b', []], ['a"b"c', ["M2"]], ["x ", ["M6"]]]) {
    const csv = mt.exportRefB([["7", value]], ["id", "value"]);
    const r = mt.evaluateSuite(["a9_custom"], csv);
    assert.deepEqual(r.mutants.filter(m => m.killed).map(m => m.mutant.code), codes);
  }
  const bad = mt.evaluateSuite(["a9_custom"], "id,value\n7");
  assert.ok(bad.customParseError);
  assert.equal(bad.falsePositives.length, 0);
  assert.equal(bad.kills, 0);
});

test("138 · only review dates change, even at the control limits", () => {
  const d = fs.runScheduleDuel();
  assert.deepEqual([d.cram, d.late, d.spaced].map(r => (r.examR * 100).toFixed(1)), ["74.3", "99.1", "99.7"]);
  assert.deepEqual(d.spaced.sim.snapshots.map(r => r.day), [0, 1, 4, 14, 43]);
  for (const examDay of [14, 45, 120])
    for (const reviewCount of [3, 5, 8])
      for (const ratingProfile of ["good", "hard_start", "mixed"])
        for (const desiredRetention of [0.8, 0.9, 0.95])
          for (const singleModeOnly of [true, false]) {
            const duel = fs.runScheduleDuel({examDay, reviewCount, ratingProfile, desiredRetention, singleModeOnly});
            assert.equal(duel.cram.stability, duel.late.stability);
            assert.equal(duel.late.delay, 1);
            assert.ok(duel.late.examR > duel.cram.examR);
            const tasks = r => r.sim.snapshots.map(({rating, mode}) => [rating, mode]);
            assert.deepEqual(tasks(duel.cram), tasks(duel.spaced));
            assert.deepEqual(tasks(duel.late), tasks(duel.spaced));
            for (const r of [duel.cram, duel.late, duel.spaced]) {
              assert.equal(r.sim.snapshots.length, reviewCount);
              assert.equal(r.eval.modeCount, singleModeOnly ? 1 : Math.min(reviewCount, 5));
              r.sim.snapshots.forEach(({day}, i, all) => {
                assert.ok(day >= 0 && day < examDay);
                if (i) assert.ok(day > all[i - 1].day);
              });
            }
          }
});

test("139–141 · teaching scores, forecast and skipped reviews are separate", () => {
  const lucky = fs.PRESETS.lucky;
  const guess = fs.evaluateReadiness(fs.simulateHistory(lucky.reviews), lucky);
  assert.deepEqual([guess.naive.score, guess.studyState.score, Math.round(100 * guess.rExam)], [100, 55, 83]);
  const mastery = fs.PRESETS.mastery;
  const history = fs.simulateHistory(mastery.reviews);
  assert.deepEqual([history.latest.day, history.latest.dueDay, history.latest.optimalDueDay], [90, 120, 502]);
  const result = overrideCount => fs.evaluateReadiness(history, {...mastery, clockOffsetDays: 122, overrideCount});
  assert.equal(result(0).studyState.score, 58);
  assert.equal(result(1).studyState.score, 35);
  assert.equal(result(1).studyState.tier, "blocked");
  assert.equal(result(0).rExam, result(1).rExam);
});

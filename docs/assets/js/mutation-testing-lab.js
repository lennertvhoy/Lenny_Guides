/* Would Your Tests Catch This? — Interactive CSV Mutation Testing Lab
 * Zero external dependencies. Vanilla JS + inline SVG kill-matrix.
 * Safe for MkDocs Material navigation.instant AND Node CommonJS verification.
 *
 * Contract: UTF-8, comma delimiter, `id,value` header, CRLF (\r\n) record
 * terminators, string preservation, duplicate IDs permitted.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  // =========================================================================
  // 1. Independent Strict RFC-4180 CSV Parser
  // =========================================================================

  function parseStrictCsv(text, opts) {
    var options = opts || {};
    var allowBareLf = Boolean(options.allowBareLf);
    var src = String(text == null ? "" : text);
    var rows = [];
    var row = [];
    var field = "";
    var i = 0;
    var n = src.length;
    var inQuotes = false;
    var fieldStarted = false;
    var justClosedQuote = false;
    var hadBareLf = false;

    if (n === 0) {
      return { ok: true, error: null, rows: [], hadBareLf: false };
    }

    while (i < n) {
      var ch = src[i];

      if (inQuotes) {
        if (ch === '"') {
          if (i + 1 < n && src[i + 1] === '"') {
            field += '"';
            i += 2;
          } else {
            inQuotes = false;
            justClosedQuote = true;
            i += 1;
          }
        } else {
          field += ch;
          i += 1;
        }
        continue;
      }

      if (justClosedQuote) {
        if (ch === ",") {
          row.push(field);
          field = "";
          fieldStarted = false;
          justClosedQuote = false;
          i += 1;
          continue;
        }
        if (ch === "\r" && i + 1 < n && src[i + 1] === "\n") {
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
          fieldStarted = false;
          justClosedQuote = false;
          i += 2;
          continue;
        }
        if (ch === "\n") {
          hadBareLf = true;
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
          fieldStarted = false;
          justClosedQuote = false;
          i += 1;
          continue;
        }
        return {
          ok: false,
          error: "Unexpected character " + JSON.stringify(ch) + " after closing quote at offset " + i,
          rows: rows,
          hadBareLf: hadBareLf
        };
      }

      if (ch === '"' && !fieldStarted) {
        inQuotes = true;
        fieldStarted = true;
        i += 1;
        continue;
      }

      if (ch === '"') {
        return {
          ok: false,
          error: "Unescaped quote inside unquoted field at offset " + i,
          rows: rows,
          hadBareLf: hadBareLf
        };
      }

      if (ch === ",") {
        row.push(field);
        field = "";
        fieldStarted = false;
        i += 1;
        continue;
      }

      if (ch === "\r" && i + 1 < n && src[i + 1] === "\n") {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
        fieldStarted = false;
        i += 2;
        continue;
      }

      if (ch === "\n") {
        hadBareLf = true;
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
        fieldStarted = false;
        i += 1;
        continue;
      }

      if (ch === "\r") {
        return {
          ok: false,
          error: "Bare CR (\\r) outside quoted field at offset " + i,
          rows: rows,
          hadBareLf: hadBareLf
        };
      }

      field += ch;
      fieldStarted = true;
      i += 1;
    }

    if (inQuotes) {
      return {
        ok: false,
        error: "Unterminated quoted field at end of input",
        rows: rows,
        hadBareLf: hadBareLf
      };
    }

    if (fieldStarted || row.length > 0 || justClosedQuote) {
      row.push(field);
      rows.push(row);
    }

    if (!allowBareLf && hadBareLf) {
      return {
        ok: false,
        error: "Record terminator used bare LF instead of CRLF",
        rows: rows,
        hadBareLf: true
      };
    }

    return { ok: true, error: null, rows: rows, hadBareLf: hadBareLf };
  }

  // =========================================================================
  // 2. Reference Exporters (A & B) + 8 Mutants (one defect each from Ref A)
  // =========================================================================

  function normalizeRows(records, headers) {
    var hdr = Array.isArray(headers) && headers.length ? headers.map(String) : ["id", "value"];
    var list = [];
    for (var i = 0; i < records.length; i++) {
      var r = records[i];
      if (Array.isArray(r)) {
        list.push(r.map(function (c) { return String(c == null ? "" : c); }));
      } else {
        list.push([String(r.id == null ? "" : r.id), String(r.value == null ? "" : r.value)]);
      }
    }
    return { headers: hdr, rows: list };
  }

  function quoteMinimal(cell) {
    var s = String(cell == null ? "" : cell);
    if (/[,"\r\n]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function quoteAlways(cell) {
    var s = String(cell == null ? "" : cell);
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function exportRefA(records, headers) {
    var norm = normalizeRows(records, headers);
    var lines = [norm.headers.map(quoteMinimal).join(",")];
    for (var i = 0; i < norm.rows.length; i++) {
      lines.push(norm.rows[i].map(quoteMinimal).join(","));
    }
    return lines.join("\r\n") + "\r\n";
  }

  function exportRefB(records, headers) {
    var norm = normalizeRows(records, headers);
    var lines = [norm.headers.map(quoteAlways).join(",")];
    for (var i = 0; i < norm.rows.length; i++) {
      lines.push(norm.rows[i].map(quoteAlways).join(","));
    }
    return lines.join("\r\n") + "\r\n";
  }

  var MUTANTS = [
    {
      id: "m1_comma_leak",
      code: "M1",
      name: "Comma leak",
      defect: "Skips quoting fields triggered only by a comma.",
      matchingAssertion: "a1_comma",
      fn: function (records, headers) {
        var norm = normalizeRows(records, headers);
        function badQuote(cell) {
          var s = String(cell == null ? "" : cell);
          if (/["\r\n]/.test(s)) {
            return '"' + s.replace(/"/g, '""') + '"';
          }
          return s;
        }
        var lines = [norm.headers.map(badQuote).join(",")];
        for (var i = 0; i < norm.rows.length; i++) {
          lines.push(norm.rows[i].map(badQuote).join(","));
        }
        return lines.join("\r\n") + "\r\n";
      }
    },
    {
      id: "m2_first_escape",
      code: "M2",
      name: "First escape",
      defect: "Doubles only the first embedded quote instead of all quotes.",
      matchingAssertion: "a2_quotes",
      fn: function (records, headers) {
        var norm = normalizeRows(records, headers);
        function badQuote(cell) {
          var s = String(cell == null ? "" : cell);
          if (/[,"\r\n]/.test(s)) {
            return '"' + s.replace('"', '""') + '"';
          }
          return s;
        }
        var lines = [norm.headers.map(badQuote).join(",")];
        for (var i = 0; i < norm.rows.length; i++) {
          lines.push(norm.rows[i].map(badQuote).join(","));
        }
        return lines.join("\r\n") + "\r\n";
      }
    },
    {
      id: "m3_newline_fold",
      code: "M3",
      name: "Newline fold",
      defect: "Normalizes embedded CRLF (\\r\\n) inside cells down to LF (\\n).",
      matchingAssertion: "a3_crlf",
      fn: function (records, headers) {
        var norm = normalizeRows(records, headers);
        var lines = [norm.headers.map(quoteMinimal).join(",")];
        for (var i = 0; i < norm.rows.length; i++) {
          var folded = norm.rows[i].map(function (c) {
            return quoteMinimal(c.replace(/\r\n/g, "\n"));
          });
          lines.push(folded.join(","));
        }
        return lines.join("\r\n") + "\r\n";
      }
    },
    {
      id: "m4_tail_drop",
      code: "M4",
      name: "Tail drop",
      defect: "Omits a trailing empty field at the end of a row.",
      matchingAssertion: "a4_tail",
      fn: function (records, headers) {
        var norm = normalizeRows(records, headers);
        var lines = [norm.headers.map(quoteMinimal).join(",")];
        for (var i = 0; i < norm.rows.length; i++) {
          var cells = norm.rows[i].slice();
          while (cells.length > 1 && cells[cells.length - 1] === "") {
            cells.pop();
          }
          lines.push(cells.map(quoteMinimal).join(","));
        }
        return lines.join("\r\n") + "\r\n";
      }
    },
    {
      id: "m5_numeric_id",
      code: "M5",
      name: "Numeric ID",
      defect: "Casts digit-only IDs to integers (turning \"007\" into \"7\").",
      matchingAssertion: "a5_leading_zero",
      fn: function (records, headers) {
        var norm = normalizeRows(records, headers);
        var lines = [norm.headers.map(quoteMinimal).join(",")];
        for (var i = 0; i < norm.rows.length; i++) {
          var cells = norm.rows[i].slice();
          if (cells.length > 0 && /^\d+$/.test(cells[0])) {
            cells[0] = String(parseInt(cells[0], 10));
          }
          lines.push(cells.map(quoteMinimal).join(","));
        }
        return lines.join("\r\n") + "\r\n";
      }
    },
    {
      id: "m6_silent_trim",
      code: "M6",
      name: "Silent trim",
      defect: "Strips leading and trailing whitespace (turning \" x \" into \"x\").",
      matchingAssertion: "a6_spaces",
      fn: function (records, headers) {
        var norm = normalizeRows(records, headers);
        var lines = [norm.headers.map(quoteMinimal).join(",")];
        for (var i = 0; i < norm.rows.length; i++) {
          var trimmed = norm.rows[i].map(function (c) {
            return quoteMinimal(c.trim());
          });
          lines.push(trimmed.join(","));
        }
        return lines.join("\r\n") + "\r\n";
      }
    },
    {
      id: "m7_key_collision",
      code: "M7",
      name: "Key collision",
      defect: "Indexes rows in a Map keyed by id, dropping duplicate (7,a) when (7,b) arrives.",
      matchingAssertion: "a7_dupes",
      fn: function (records, headers) {
        var norm = normalizeRows(records, headers);
        var map = new Map();
        for (var i = 0; i < norm.rows.length; i++) {
          map.set(norm.rows[i][0], norm.rows[i]);
        }
        var lines = [norm.headers.map(quoteMinimal).join(",")];
        map.forEach(function (cells) {
          lines.push(cells.map(quoteMinimal).join(","));
        });
        return lines.join("\r\n") + "\r\n";
      }
    },
    {
      id: "m8_unicode_drift",
      code: "M8",
      name: "Unicode drift",
      defect: "Applies NFC normalization, rewriting decomposed e\\u0301 into precomposed \\u00e9.",
      matchingAssertion: "a8_unicode",
      fn: function (records, headers) {
        var norm = normalizeRows(records, headers);
        var lines = [norm.headers.map(quoteMinimal).join(",")];
        for (var i = 0; i < norm.rows.length; i++) {
          var nfc = norm.rows[i].map(function (c) {
            return quoteMinimal(typeof c.normalize === "function" ? c.normalize("NFC") : c);
          });
          lines.push(nfc.join(","));
        }
        return lines.join("\r\n") + "\r\n";
      }
    }
  ];

  // =========================================================================
  // 3. Matrix Helpers & 10 Selectable Assertions (+ Naive Baseline Smoke)
  // =========================================================================

  var DEFAULT_CUSTOM_CSV = [
    "id,value",
    '007,"hello, world"',
    '7,"quote ""a"" and ""b"""',
    "7, spaced "
  ].join("\n");

  function matricesEqual(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b)) return false;
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) {
      if (!Array.isArray(a[i]) || !Array.isArray(b[i])) return false;
      if (a[i].length !== b[i].length) return false;
      for (var j = 0; j < a[i].length; j++) {
        if (a[i][j] !== b[i][j]) return false;
      }
    }
    return true;
  }

  function parseCustomMatrix(csvText) {
    return checkCustomMatrix(csvText);
  }

  function checkCustomMatrix(csvText, onWidthError) {
    var parsed = parseStrictCsv(String(csvText || ""), { allowBareLf: true });
    if (!parsed.ok) {
      return { ok: false, error: "Custom CSV parse error: " + parsed.error, headers: null, dataRows: null };
    }
    if (parsed.rows.length < 2) {
      return { ok: false, error: "Custom CSV needs a header row and at least one data row.", headers: null, dataRows: null };
    }
    var width = parsed.rows[0].length;
    if (width < 2) {
      return { ok: false, error: "Custom CSV needs at least 2 columns (e.g. id,value).", headers: null, dataRows: null };
    }
    for (var i = 1; i < parsed.rows.length; i++) {
      var count = parsed.rows[i].length;
      if (count !== width) {
        if (onWidthError) onWidthError(i + 1, count, width);
        return {
          ok: false,
          error: "Row " + (i + 1) + " has " + count + (count === 1 ? " cell" : " cells") + ". The header has " + width + ".",
          headers: null,
          dataRows: null
        };
      }
    }
    return {
      ok: true,
      error: null,
      headers: parsed.rows[0],
      dataRows: parsed.rows.slice(1)
    };
  }

  function makeSemanticAssertion(def) {
    return {
      id: def.id,
      num: def.num,
      short: def.short,
      label: def.label,
      preview: def.preview,
      kind: "semantic",
      targetMutant: def.targetMutant,
      run: function (exporterFn) {
        var headers = def.headers || ["id", "value"];
        var raw = exporterFn(def.fixture, headers);
        var parsed = parseStrictCsv(raw);
        var expected = [headers].concat(def.fixture.map(function (r) {
          return Array.isArray(r) ? r : [r.id, r.value];
        }));
        var passed = parsed.ok && matricesEqual(parsed.rows, expected);
        return {
          passed: passed,
          inputMatrix: expected,
          expectedMatrix: expected,
          actualMatrix: parsed.rows,
          rawOutput: raw,
          parseError: parsed.error,
          reason: passed
            ? "Parsed matrix matched expected strings cell-for-cell."
            : (parsed.error ? "Strict RFC-4180 parse failed: " + parsed.error : def.failHint)
        };
      }
    };
  }

  var BASELINE_SMOKE = {
    id: "smoke",
    num: 0,
    short: "Smoke",
    label: "Naive CI smoke (header + row count)",
    preview: "id=1, value=ok",
    kind: "smoke",
    run: function (exporterFn) {
      var fixture = [{ id: "1", value: "ok" }];
      var raw = exporterFn(fixture, ["id", "value"]);
      var parsed = parseStrictCsv(raw);
      var expected = [["id", "value"], ["1", "ok"]];
      var passed = parsed.ok && parsed.rows.length === 2 && parsed.rows[0][0] === "id" && parsed.rows[0][1] === "value";
      return {
        passed: passed,
        inputMatrix: expected,
        expectedMatrix: expected,
        actualMatrix: parsed.rows,
        rawOutput: raw,
        parseError: parsed.error,
        reason: passed ? "Header and row count check passed." : (parsed.error || "Basic smoke check failed.")
      };
    }
  };

  var ASSERTIONS = [
    makeSemanticAssertion({
      id: "a1_comma",
      num: 1,
      short: "#1 Comma",
      label: "Comma stays in one cell",
      preview: 'value = "a,b"',
      targetMutant: "m1_comma_leak",
      fixture: [{ id: "1", value: "a,b" }],
      failHint: "Unquoted comma split one field into extra columns."
    }),
    makeSemanticAssertion({
      id: "a2_quotes",
      num: 2,
      short: "#2 Quotes",
      label: "Multiple embedded quotes survive",
      preview: 'value = a"b"c',
      targetMutant: "m2_first_escape",
      fixture: [{ id: "2", value: 'a"b"c' }],
      failHint: "Second embedded quote was left unescaped, corrupting CSV framing."
    }),
    makeSemanticAssertion({
      id: "a3_crlf",
      num: 3,
      short: "#3 CRLF",
      label: "Embedded CRLF retains both bytes",
      preview: 'value = "a\\r\\nb"',
      targetMutant: "m3_newline_fold",
      fixture: [{ id: "3", value: "a\r\nb" }],
      failHint: "Embedded \\r\\n was folded into bare \\n inside the cell."
    }),
    makeSemanticAssertion({
      id: "a4_tail",
      num: 4,
      short: "#4 Tail",
      label: "Trailing empty field keeps 2 cells",
      preview: 'id = "7", value = ""',
      targetMutant: "m4_tail_drop",
      fixture: [{ id: "7", value: "" }],
      failHint: "Trailing empty column was dropped, leaving a 1-cell ragged row."
    }),
    makeSemanticAssertion({
      id: "a5_leading_zero",
      num: 5,
      short: "#5 007",
      label: "Leading-zero ID stays string \"007\"",
      preview: 'id = "007", value = "ok"',
      targetMutant: "m5_numeric_id",
      fixture: [{ id: "007", value: "ok" }],
      failHint: "String ID \"007\" was coerced to numeric \"7\"."
    }),
    makeSemanticAssertion({
      id: "a6_spaces",
      num: 6,
      short: "#6 Spaces",
      label: "Leading/trailing spaces survive",
      preview: 'value = "␠x␠"',
      targetMutant: "m6_silent_trim",
      fixture: [{ id: "6", value: " x " }],
      failHint: "Surrounding whitespace was silently trimmed from the cell."
    }),
    makeSemanticAssertion({
      id: "a7_dupes",
      num: 7,
      short: "#7 Dupes",
      label: "Duplicate IDs survive in order",
      preview: "(7,a), (7,b)",
      targetMutant: "m7_key_collision",
      fixture: [{ id: "7", value: "a" }, { id: "7", value: "b" }],
      failHint: "Duplicate ID collapsed earlier row instead of preserving both in order."
    }),
    makeSemanticAssertion({
      id: "a8_unicode",
      num: 8,
      short: "#8 NFD",
      label: "Decomposed Unicode (NFD é) stays decomposed",
      preview: "value = e + \\u0301 (NFD é)",
      targetMutant: "m8_unicode_drift",
      fixture: [{ id: "8", value: "e\u0301" }],
      failHint: "Decomposed e + U+0301 (NFD) was rewritten to precomposed U+00E9 (NFC)."
    }),
    {
      id: "a9_custom",
      num: 9,
      short: "#9 Custom",
      label: "Custom CSV round-trip (local)",
      preview: "Paste or upload rectangular CSV",
      kind: "custom",
      targetMutant: null,
      run: function (exporterFn, customCsvText) {
        var parsedInput = parseCustomMatrix(customCsvText != null ? customCsvText : DEFAULT_CUSTOM_CSV);
        if (!parsedInput.ok) {
          return {
            passed: false,
            inputMatrix: [],
            expectedMatrix: [],
            actualMatrix: [],
            rawOutput: "",
            parseError: parsedInput.error,
            reason: parsedInput.error,
            invalidFixture: true
          };
        }
        var raw = exporterFn(parsedInput.dataRows, parsedInput.headers);
        var parsedOut = parseStrictCsv(raw);
        var expected = [parsedInput.headers].concat(parsedInput.dataRows);
        var passed = parsedOut.ok && matricesEqual(parsedOut.rows, expected);
        return {
          passed: passed,
          inputMatrix: expected,
          expectedMatrix: expected,
          actualMatrix: parsedOut.rows,
          rawOutput: raw,
          parseError: parsedOut.error,
          reason: passed
            ? "All " + parsedInput.dataRows.length + " custom data rows round-tripped identically."
            : (parsedOut.error ? "Strict RFC-4180 parse failed: " + parsedOut.error : "Custom CSV cells differed after round-trip.")
        };
      }
    },
    {
      id: "a10_exact_bytes",
      num: 10,
      short: "#10 Bytes",
      label: "Exact bytes (demands Ref A literals)",
      preview: "output === RefA(fixture)",
      kind: "brittle",
      targetMutant: null,
      run: function (exporterFn) {
        var fixture = [{ id: "1", value: "alpha" }, { id: "2", value: "a,b" }];
        var expectedRaw = exportRefA(fixture, ["id", "value"]);
        var raw = exporterFn(fixture, ["id", "value"]);
        var parsedOut = parseStrictCsv(raw);
        var expectedMatrix = [["id", "value"], ["1", "alpha"], ["2", "a,b"]];
        var passed = raw === expectedRaw;
        return {
          passed: passed,
          inputMatrix: expectedMatrix,
          expectedMatrix: expectedMatrix,
          actualMatrix: parsedOut.rows,
          rawOutput: raw,
          expectedRaw: expectedRaw,
          parseError: parsedOut.error,
          reason: passed
            ? "Raw output matched Reference A byte-for-byte."
            : "Raw bytes differed from Reference A even though semantic CSV cells may still be valid."
        };
      }
    }
  ];

  var ASSERTION_MAP = {};
  for (var ai = 0; ai < ASSERTIONS.length; ai++) {
    ASSERTION_MAP[ASSERTIONS[ai].id] = ASSERTIONS[ai];
  }

  // =========================================================================
  // 4. Suite Evaluation Engine (References First -> Exclude False Positives)
  // =========================================================================

  function evaluateSuite(selectedIds, customCsvText) {
    return runSuite(selectedIds, customCsvText);
  }

  function runSuite(selectedIds, customCsvText, onWidthError) {
    var selSet = {};
    var selList = Array.isArray(selectedIds) ? selectedIds : [];
    for (var s = 0; s < selList.length; s++) {
      if (ASSERTION_MAP[selList[s]]) selSet[selList[s]] = true;
    }

    var customCheck = selSet.a9_custom ? checkCustomMatrix(customCsvText != null ? customCsvText : DEFAULT_CUSTOM_CSV, onWidthError) : { ok: true, error: null };

    // Always evaluate baseline smoke + all 10 assertions for matrix visibility
    var refAResults = { smoke: BASELINE_SMOKE.run(exportRefA) };
    var refBResults = { smoke: BASELINE_SMOKE.run(exportRefB) };

    var falsePositives = [];
    var excludedIds = {};
    var validSelectedIds = [];

    for (var i = 0; i < ASSERTIONS.length; i++) {
      var a = ASSERTIONS[i];
      var isSelected = Boolean(selSet[a.id]);
      var resA = a.run(exportRefA, customCsvText);
      var resB = a.run(exportRefB, customCsvText);
      refAResults[a.id] = resA;
      refBResults[a.id] = resB;

      if (isSelected) {
        if (resA.invalidFixture) {
          // A malformed input says nothing about either reference.
          excludedIds[a.id] = true;
        } else if (!resA.passed || !resB.passed) {
          excludedIds[a.id] = true;
          falsePositives.push({
            assertionId: a.id,
            num: a.num,
            short: a.short,
            label: a.label,
            rejectedRefA: !resA.passed,
            rejectedRefB: !resB.passed,
            detail: !resB.passed ? resB : resA
          });
        } else {
          validSelectedIds.push(a.id);
        }
      }
    }

    var mutantReports = [];
    var killedCount = 0;
    var survivors = [];

    for (var m = 0; m < MUTANTS.length; m++) {
      var mut = MUTANTS[m];
      var smokeRes = BASELINE_SMOKE.run(mut.fn);
      var cells = { smoke: smokeRes };
      var killedBy = [];
      var excludedTriggeredBy = [];
      var firstFailure = null;

      for (var j = 0; j < ASSERTIONS.length; j++) {
        var asrt = ASSERTIONS[j];
        var mRes = asrt.run(mut.fn, customCsvText);
        cells[asrt.id] = mRes;
        if (selSet[asrt.id]) {
          if (excludedIds[asrt.id]) {
            if (!mRes.passed) excludedTriggeredBy.push(asrt.id);
          } else if (!mRes.passed) {
            killedBy.push(asrt.id);
            if (!firstFailure) {
              firstFailure = {
                assertionId: asrt.id,
                num: asrt.num,
                short: asrt.short,
                label: asrt.label,
                result: mRes
              };
            }
          }
        }
      }

      var killed = killedBy.length > 0;
      if (killed) killedCount += 1;
      else survivors.push(mut);

      mutantReports.push({
        mutant: mut,
        smokePassed: smokeRes.passed,
        killed: killed,
        killedBy: killedBy,
        excludedTriggeredBy: excludedTriggeredBy,
        firstFailure: firstFailure,
        cells: cells
      });
    }

    return {
      selectedIds: Object.keys(selSet),
      validSelectedIds: validSelectedIds,
      excludedIds: excludedIds,
      falsePositives: falsePositives,
      customParseError: customCheck.ok ? null : customCheck.error,
      refA: {
        allSelectedPassed: falsePositives.every(function (fp) { return !fp.rejectedRefA; }),
        results: refAResults
      },
      refB: {
        allSelectedPassed: falsePositives.every(function (fp) { return !fp.rejectedRefB; }),
        results: refBResults
      },
      kills: killedCount,
      totalMutants: MUTANTS.length,
      scorePct: Math.round((killedCount / MUTANTS.length) * 100),
      survivors: survivors,
      mutants: mutantReports
    };
  }

  // =========================================================================
  // 5. Formatting & Visible Escape Helpers
  // =========================================================================

  function visualizeString(str) {
    var s = String(str == null ? "" : str);
    if (s === "") return "∅ (empty string)";
    var out = "";
    for (var i = 0; i < s.length; i++) {
      var code = s.charCodeAt(i);
      if (s[i] === "\r") out += "\\r";
      else if (s[i] === "\n") out += "\\n";
      else if (s[i] === " ") out += "␠";
      else if (code === 0x0301) out += "\\u0301";
      else if (code === 0x00e9) out += "é (U+00E9)";
      else out += s[i];
    }
    return out;
  }

  function visualizeRaw(raw) {
    var s = String(raw == null ? "" : raw);
    var out = "";
    for (var i = 0; i < s.length; i++) {
      var code = s.charCodeAt(i);
      if (s[i] === "\r") out += "\\r";
      else if (s[i] === "\n") out += "\\n\n";
      else if (s[i] === " ") out += "␠";
      else if (code === 0x0301) out += "\\u0301";
      else if (code === 0x00e9) out += "é[U+00E9]";
      else out += s[i];
    }
    return out.trimEnd();
  }

  function formatMatrixLines(matrix) {
    if (!Array.isArray(matrix) || !matrix.length) return "(no parsed rows)";
    return matrix.map(function (row, idx) {
      var label = idx === 0 ? "HDR" : "R" + idx;
      var cells = row.map(function (c) { return "[" + visualizeString(c) + "]"; }).join("  ");
      return label + " (" + row.length + " cells): " + cells;
    }).join("\n");
  }

  // =========================================================================
  // 6. Presets & Markdown / JSON / CSV Evidence Exporters
  // =========================================================================

  var PRESETS = {
    naive: {
      label: "Naive Green CI (0/8)",
      caption: "Only the baseline header + row-count smoke test runs. CI turns bright green while all 8 realistic CSV defects survive undetected.",
      selected: []
    },
    partial: {
      label: "Partial Suite (3/8)",
      caption: "These checks catch errors in commas, quotes and leading zeros. They miss changes to line breaks, empty fields, spaces, duplicate IDs and Unicode.",
      selected: ["a1_comma", "a2_quotes", "a5_leading_zero"]
    },
    brittle: {
      label: "Brittle Byte-Matcher (False Positive)",
      caption: "Adds #10 Exact Bytes (demanding Reference A's exact quoting). Reference B — a 100% valid RFC-4180 exporter — fails it, so #10 is excluded from mutation scoring.",
      selected: ["a1_comma", "a10_exact_bytes"]
    },
    full: {
      label: "Full Semantic Suite (8/8)",
      caption: "All 8 contract-grounded semantic assertions run cleanly on both Reference A and Reference B while killing 8/8 mutants with 0 false positives.",
      selected: ["a1_comma", "a2_quotes", "a3_crlf", "a4_tail", "a5_leading_zero", "a6_spaces", "a7_dupes", "a8_unicode"]
    }
  };

  function buildMarkdownReport(report, state, url) {
    var lines = [
      "## Mutation Testing Lab Report — Would Your Tests Catch This?",
      "",
      "- **Kills:** " + report.kills + " / " + report.totalMutants + " (" + report.scorePct + "%)",
      "- **Surviving Mutants:** " + (report.survivors.length ? report.survivors.map(function (m) { return m.code + " " + m.name; }).join(", ") : "None (0)"),
      "- **False Positives (Excluded):** " + (report.falsePositives.length ? report.falsePositives.map(function (fp) { return fp.short + " (" + fp.label + ")"; }).join(", ") : "None (0)"),
      "- **Selected Assertions:** " + (report.selectedIds.length ? report.selectedIds.join(", ") : "Baseline smoke only"),
      ""
    ];
    if (state.customOmitted) lines.push("Check #9 used local data. This report includes its results. The link omits #9, so the score may differ.", "");
    if (url) lines.push("- **Permalink:** " + url, "");
    lines.push("| Mutant | Injected Defect | Baseline Smoke | Valid Suite Status | First Failing Check |");
    lines.push("|---|---|---|---|---|");
    for (var i = 0; i < report.mutants.length; i++) {
      var mr = report.mutants[i];
      lines.push(
        "| **" + mr.mutant.code + " " + mr.mutant.name + "** | " +
        mr.mutant.defect + " | " +
        (mr.smokePassed ? "SURVIVED (green)" : "KILLED") + " | " +
        (mr.killed ? "KILLED" : "SURVIVED") + " | " +
        (mr.firstFailure ? mr.firstFailure.short + ": " + mr.firstFailure.label : "— (escaped)") + " |"
      );
    }
    return lines.join("\n");
  }

  function buildCsvReport(report, customOmitted) {
    var headers = ["mutant_code", "mutant_name", "defect", "smoke_passed", "status", "killed_by", "excluded_triggers", "custom_input_omitted"];
    var rows = report.mutants.map(function (mr) {
      return [
        mr.mutant.code,
        mr.mutant.name,
        mr.mutant.defect,
        mr.smokePassed ? "true" : "false",
        mr.killed ? "KILLED" : "SURVIVED",
        mr.killedBy.join(";"),
        mr.excludedTriggeredBy.join(";"),
        customOmitted ? "true" : "false"
      ];
    });
    if (global.LabInstrument && typeof global.LabInstrument.toCsv === "function") {
      return global.LabInstrument.toCsv(headers, rows);
    }
    return [headers.join(",")].concat(rows.map(function (r) {
      return r.map(quoteMinimal).join(",");
    })).join("\r\n") + "\r\n";
  }

  // =========================================================================
  // 7. SVG Kill-Matrix Renderer
  // =========================================================================

  function svgEl(tag, attrs, text) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      var keys = Object.keys(attrs);
      for (var i = 0; i < keys.length; i++) {
        el.setAttribute(keys[i], String(attrs[keys[i]]));
      }
    }
    if (text != null) el.textContent = String(text);
    return el;
  }

  function renderMatrixSvg(svg, report, state, predictionHint) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    var cols = [{ id: "smoke", label: "SMK", title: "Baseline CI Smoke" }].concat(
      ASSERTIONS.map(function (a) {
        return { id: a.id, label: "#" + a.num, title: a.short + ": " + a.label };
      })
    );

    var rowsMeta = [
      { id: "refA", label: "Ref A (minimal)", kind: "ref" },
      { id: "refB", label: "Ref B (quote all)", kind: "ref" }
    ].concat(
      report.mutants.map(function (mr) {
        return {
          id: mr.mutant.id,
          label: mr.mutant.code + " " + mr.mutant.name,
          kind: "mutant",
          report: mr
        };
      })
    );

    var labelW = 148;
    var cellW = 44;
    var cellH = 34;
    var headerH = 32;
    var statusW = 76;
    var padX = 8;
    var padY = 8;
    var gapAfterRefs = 8;
    var checksX = padX + labelW + statusW + 8;

    var W = padX * 2 + labelW + cols.length * cellW + statusW + 8;
    var H = padY * 2 + headerH + rowsMeta.length * cellH + gapAfterRefs;

    svg.setAttribute("viewBox", "0 0 " + W + " " + H);

    var veiled = state.predictionMode && !state.revealed;
    var selSet = {};
    for (var si = 0; si < state.selected.length; si++) selSet[state.selected[si]] = true;

    // Column headers
    svg.appendChild(svgEl("text", {
      x: padX + 4,
      y: padY + 20,
      class: "mt-svg-head"
    }, "IMPLEMENTATION"));

    for (var c = 0; c < cols.length; c++) {
      var col = cols[c];
      var cx = checksX + c * cellW;
      var isColSel = col.id === "smoke" || Boolean(selSet[col.id]);
      var isExcluded = Boolean(report.excludedIds[col.id]);

      var colBg = svgEl("rect", {
        x: cx + 2,
        y: padY + 4,
        width: cellW - 4,
        height: 22,
        rx: 3,
        fill: isExcluded && !veiled
          ? "var(--mt-warn-bg)"
          : (isColSel ? "var(--mt-accent-bg)" : "transparent"),
        stroke: isExcluded && !veiled
          ? "var(--mt-warn)"
          : (isColSel ? "var(--mt-accent)" : "var(--mt-border)"),
        "stroke-width": isColSel ? 1.1 : 0.7
      });
      colBg.appendChild(svgEl("title", null, col.title));
      svg.appendChild(colBg);

      svg.appendChild(svgEl("text", {
        x: cx + cellW / 2,
        y: padY + 18.5,
        "text-anchor": "middle",
        class: "mt-svg-col" + (isColSel ? " mt-svg-col--on" : "")
      }, col.label));
    }

    svg.appendChild(svgEl("text", {
      x: padX + labelW + statusW / 2 + 4,
      y: padY + 20,
      "text-anchor": "middle",
      class: "mt-svg-head"
    }, "VERDICT"));

    // Separator between references and mutants
    var sepY = padY + headerH + 2 * cellH + gapAfterRefs / 2;
    svg.appendChild(svgEl("line", {
      x1: padX,
      y1: sepY,
      x2: W - padX,
      y2: sepY,
      stroke: "var(--mt-border)",
      "stroke-width": 1,
      "stroke-dasharray": "4 3"
    }));

    // Rows
    for (var r = 0; r < rowsMeta.length; r++) {
      var rm = rowsMeta[r];
      var ry = padY + headerH + r * cellH + (r >= 2 ? gapAfterRefs : 0);
      var isInspected = state.inspectedId === rm.id;

      // Row highlight clickable background
      var rowGroup = svgEl("g", {
        class: "mt-svg-row",
        "data-inspect": rm.id,
        role: "button",
        tabindex: "0"
      });

      rowGroup.appendChild(svgEl("rect", {
        x: padX,
        y: ry + 1,
        width: W - padX * 2,
        height: cellH - 2,
        rx: 3,
        fill: isInspected ? "var(--mt-accent-bg)" : "transparent",
        stroke: isInspected ? "var(--mt-accent)" : "transparent",
        "stroke-width": 1.2
      }));

      rowGroup.appendChild(svgEl("text", {
        x: padX + 6,
        y: ry + cellH / 2 + 4,
        class: "mt-svg-row-label" + (rm.kind === "ref" ? " mt-svg-row-label--ref" : "")
      }, rm.label));

      // Matrix cells
      for (var ci = 0; ci < cols.length; ci++) {
        var colDef = cols[ci];
        var cellX = checksX + ci * cellW + 3;
        var cellY = ry + 3;
        var bw = cellW - 6;
        var bh = cellH - 6;

        var active = colDef.id === "smoke" || Boolean(selSet[colDef.id]);
        var excluded = Boolean(report.excludedIds[colDef.id]);
        var res;
        if (rm.id === "refA") res = report.refA.results[colDef.id];
        else if (rm.id === "refB") res = report.refB.results[colDef.id];
        else res = rm.report.cells[colDef.id];

        var fill = "var(--mt-cell-off)";
        var stroke = "var(--mt-border)";
        var txt = "·";
        var txtFill = "var(--mt-muted)";

        if (veiled && rm.kind === "mutant" && colDef.id !== "smoke") {
          fill = active ? "var(--mt-surface)" : "var(--mt-cell-off)";
          txt = active ? "?" : "·";
          txtFill = active ? "var(--mt-accent)" : "var(--mt-muted)";
        } else if (!active) {
          fill = "var(--mt-cell-off)";
          txt = "·";
          txtFill = "var(--mt-muted)";
        } else if (res && res.invalidFixture) {
          txt = "EXCL";
          txtFill = "var(--mt-warn)";
        } else if (rm.kind === "ref") {
          if (res && res.passed) {
            fill = "var(--mt-good-bg)";
            stroke = "var(--mt-good)";
            txt = "OK";
            txtFill = "var(--mt-good)";
          } else {
            fill = "var(--mt-danger-bg)";
            stroke = "var(--mt-danger)";
            txt = "FP!";
            txtFill = "var(--mt-danger)";
          }
        } else {
          // Mutant row
          if (excluded) {
            fill = "var(--mt-warn-bg)";
            stroke = "var(--mt-warn)";
            txt = "EXCL";
            txtFill = "var(--mt-warn)";
          } else if (res && !res.passed) {
            fill = "var(--mt-good-bg)";
            stroke = "var(--mt-good)";
            txt = "KILL";
            txtFill = "var(--mt-good)";
          } else {
            fill = colDef.id === "smoke" ? "var(--mt-warn-bg)" : "var(--mt-danger-bg)";
            stroke = colDef.id === "smoke" ? "var(--mt-warn)" : "var(--mt-danger)";
            txt = "PASS";
            txtFill = colDef.id === "smoke" ? "var(--mt-warn)" : "var(--mt-danger)";
          }
        }

        var rect = svgEl("rect", {
          x: cellX,
          y: cellY,
          width: bw,
          height: bh,
          rx: 2.5,
          fill: fill,
          stroke: stroke,
          "stroke-width": active ? 1 : 0.6,
          "data-inspect": rm.id,
          "data-assertion": colDef.id
        });
        rect.appendChild(svgEl("title", null, rm.label + " × " + colDef.title + ": " + txt));
        rowGroup.appendChild(rect);

        rowGroup.appendChild(svgEl("text", {
          x: cellX + bw / 2,
          y: cellY + bh / 2 + 3.5,
          "text-anchor": "middle",
          "font-size": 12,
          "font-weight": 700,
          fill: txtFill,
          "pointer-events": "none"
        }, txt));
      }

      // Keep the verdict beside the label on narrow screens
      var vx = padX + labelW + 6;
      var vFill = "var(--mt-surface)";
      var vStroke = "var(--mt-border)";
      var vTxt = "—";
      var vTxtFill = "var(--mt-muted)";

      if (rm.id === "refA") {
        vFill = report.refA.allSelectedPassed ? "var(--mt-good-bg)" : "var(--mt-danger-bg)";
        vStroke = report.refA.allSelectedPassed ? "var(--mt-good)" : "var(--mt-danger)";
        vTxt = report.refA.allSelectedPassed ? "VALID" : "REJECTED";
        vTxtFill = vStroke;
      } else if (rm.id === "refB") {
        vFill = report.refB.allSelectedPassed ? "var(--mt-good-bg)" : "var(--mt-danger-bg)";
        vStroke = report.refB.allSelectedPassed ? "var(--mt-good)" : "var(--mt-danger)";
        vTxt = report.refB.allSelectedPassed ? "VALID" : "FALSE POS";
        vTxtFill = vStroke;
      } else if (veiled) {
        var predSurv = Boolean(state.predictions[rm.id]);
        vFill = predSurv ? "var(--mt-warn-bg)" : "var(--mt-accent-bg)";
        vStroke = predSurv ? "var(--mt-warn)" : "var(--mt-accent)";
        vTxt = predSurv ? "PRED: SURV" : "PRED: KILL";
        vTxtFill = vStroke;
      } else {
        var killed = rm.report.killed;
        vFill = killed ? "var(--mt-good-bg)" : "var(--mt-danger-bg)";
        vStroke = killed ? "var(--mt-good)" : "var(--mt-danger)";
        vTxt = killed ? "KILLED" : "SURVIVED";
        vTxtFill = vStroke;
      }

      rowGroup.appendChild(svgEl("rect", {
        x: vx,
        y: ry + 3,
        width: statusW - 4,
        height: cellH - 6,
        rx: 3,
        fill: vFill,
        stroke: vStroke,
        "stroke-width": 1
      }));
      rowGroup.appendChild(svgEl("text", {
        x: vx + (statusW - 4) / 2,
        y: ry + cellH / 2 + 3.5,
        "text-anchor": "middle",
        "font-size": 12,
        "font-weight": 700,
        fill: vTxtFill,
        "pointer-events": "none"
      }, vTxt));

      rowGroup.setAttribute("aria-label", "Inspect " + rm.label + ", " + vTxt);
      svg.appendChild(rowGroup);
    }

    svg.setAttribute(
      "aria-label",
      veiled
        ? predictionHint
        : "Mutation testing kill matrix: " + report.kills + " of 8 mutants killed, " +
          report.survivors.length + " surviving, " + report.falsePositives.length + " false positive assertions excluded."
    );
  }

  // =========================================================================
  // 8. Interactive UI Controller
  // =========================================================================

  function initMutationLab() {
    if (typeof document === "undefined") return;
    var root = document.getElementById("mt-app");
    if (!root || root.dataset.bound === "1") return;
    root.dataset.bound = "1";

    var lang = document.documentElement.lang;
    function t(en, nl, fr) {
      return lang === "nl" ? nl : lang === "fr" ? fr : en;
    }

    var state = {
      preset: "partial",
      selected: PRESETS.partial.selected.slice(),
      customCsv: DEFAULT_CUSTOM_CSV,
      predictionMode: false,
      revealed: true,
      predictions: {}, // mutantId -> true if user predicts SURVIVE
      inspectedId: "m3_newline_fold",
      inspectedAssertion: null
    };

    // Hydrate from #state=... if present (leaves normal heading anchors like #brittleness untouched)
    function hydrateFromHash() {
      var li = global.LabInstrument;
      if (!li || typeof li.loadHash !== "function") return;
      var restored = li.loadHash("mutation-lab");
      if (!restored) return;
      if (Array.isArray(restored.selected)) {
        state.selected = Array.from(new Set(restored.selected.filter(function (id) {
          return typeof id === "string" && Object.hasOwn(ASSERTION_MAP, id);
        })));
        state.preset = "";
      }
      // Keep old links usable locally, then replace the input-bearing fragment.
      var legacy = Object.hasOwn(restored, "customCsv");
      if (typeof restored.customCsv === "string") state.customCsv = restored.customCsv;
      if (typeof restored.predictionMode === "boolean") {
        state.predictionMode = restored.predictionMode;
        state.revealed = !restored.predictionMode;
      }
      if (["refA", "refB"].includes(restored.inspectedId) || MUTANTS.some(function (m) { return m.id === restored.inspectedId; })) {
        state.inspectedId = restored.inspectedId;
      }
      if (legacy) li.saveHash("mutation-lab", getShareableState(), { updateUrl: true });
      if (legacy || restored.customOmitted) {
        var notice = root.querySelector("#mt-restore");
        notice.hidden = false;
        notice.textContent = legacy
          ? t("This older link contained text. New links omit it.", "Deze oude link bevatte tekst. Nieuwe links laten die weg.", "Cet ancien lien contenait du texte. Les nouveaux liens l’omettent.")
          : t("The sender used local data for #9. This replay skips it, so the score may differ.", "De afzender gebruikte eigen gegevens voor #9. Die controle valt hier weg. De score kan dus verschillen.", "Le contrôle n° 9 utilisait des données locales. Il est omis ici, le score peut donc changer.");
      }
    }
    hydrateFromHash();

    var els = {
      presetCaption: root.querySelector("#mt-preset-caption"),
      toolbarStatus: root.querySelector("#mt-toolbar-status"),
      shareBtn: root.querySelector("#mt-share-btn"),
      resetBtn: root.querySelector("#mt-reset-btn"),
      exportMdBtn: root.querySelector("#mt-export-md"),
      exportJsonBtn: root.querySelector("#mt-export-json"),
      exportCsvBtn: root.querySelector("#mt-export-csv"),
      predToggle: root.querySelector("#mt-pred-toggle"),
      predPanel: root.querySelector("#mt-pred-panel"),
      predGrid: root.querySelector("#mt-pred-grid"),
      predRunBtn: root.querySelector("#mt-pred-run"),
      predScore: root.querySelector("#mt-pred-score"),
      kpiKillsCard: root.querySelector("#mt-kpi-kills"),
      kpiKillsVal: root.querySelector("#mt-kpi-kills-val"),
      kpiKillsSub: root.querySelector("#mt-kpi-kills-sub"),
      kpiSurvCard: root.querySelector("#mt-kpi-surv"),
      kpiSurvVal: root.querySelector("#mt-kpi-surv-val"),
      kpiSurvSub: root.querySelector("#mt-kpi-surv-sub"),
      kpiFpCard: root.querySelector("#mt-kpi-fp"),
      kpiFpVal: root.querySelector("#mt-kpi-fp-val"),
      kpiFpSub: root.querySelector("#mt-kpi-fp-sub"),
      kpiRefCard: root.querySelector("#mt-kpi-ref"),
      kpiRefVal: root.querySelector("#mt-kpi-ref-val"),
      kpiRefSub: root.querySelector("#mt-kpi-ref-sub"),
      banner: root.querySelector("#mt-banner"),
      assertList: root.querySelector("#mt-assert-list"),
      customWrap: root.querySelector("#mt-custom-wrap"),
      customArea: root.querySelector("#mt-custom-csv"),
      customFile: root.querySelector("#mt-custom-file"),
      customErr: root.querySelector("#mt-custom-err"),
      svg: root.querySelector("#mt-matrix-svg"),
      inspector: root.querySelector("#mt-inspector")
    };

    // Use the label on the actual grading button in every language.
    var gradeLabel = els.predRunBtn.textContent.trim();
    var predictionHint = t(
      'Select the faults you think your tests will miss. Then choose “' + gradeLabel + '”.',
      'Duid de fouten aan die je tests volgens jou zullen missen. Kies dan ‘' + gradeLabel + '’.',
      'Sélectionnez les erreurs qui devraient échapper aux tests, puis choisissez « ' + gradeLabel + ' ».'
    );

    // Keep translated controls separate from the stable assertion IDs used by saved links.
    var copy = {
      nl: {
        checks: [
          "Een komma blijft in dezelfde cel", "Alle aanhalingstekens blijven behouden",
          "Een regeleinde behoudt beide tekens", "Een leeg laatste veld blijft een aparte cel",
          "Het nummer 007 behoudt beide nullen", "Spaties voor en na de tekst blijven staan",
          "Beide rijen met hetzelfde nummer blijven in de juiste volgorde",
          "De letter e en het losse accent blijven apart", "Test je eigen CSV-bestand",
          "Vergelijk elke byte met voorbeeld A"
        ],
        naive: "De basistest telt de rijen in een bestand met maar één rij. Vink controle #7 aan om twee rijen met hetzelfde nummer te testen.",
        partial: "Drie controles vinden fouten met komma’s, aanhalingstekens en nullen vooraan. Kies Alleen de basistest om opnieuw te beginnen.",
        brittle: "Controle #10 keurt ook een geldig bestand af en telt daarom niet mee.",
        full: "Alle acht fouten gevonden. Beide geldige bestanden slagen voor de tests.",
        custom: "Zelf gekozen controles", found: "Gevonden", rejected: "Uitgesloten",
        active: "Actief", score: "van de fouten gevonden", missing: "Gemiste fouten",
        noExclusions: "Geen controles uitgesloten", accepted: "Beide geldige bestanden goedgekeurd", invalid: "Geldig bestand afgekeurd",
        duplicates: "Je hebt de ontbrekende rij gevonden. Zeven andere fouten blijven onopgemerkt.",
        hint: "Kies een rode rij in de tabel om een gemiste fout te bekijken.",
        prediction: predictionHint, reveal: "Kies ‘" + gradeLabel + "’ om je score te zien."
      },
      fr: {
        checks: [
          "La virgule reste dans la même cellule", "Tous les guillemets sont conservés",
          "Le saut de ligne conserve ses deux caractères", "Le dernier champ vide garde sa cellule",
          "Le numéro 007 conserve ses deux zéros", "Les espaces avant et après le texte restent en place",
          "Les deux lignes de même identifiant restent dans le bon ordre",
          "Le e et son accent restent séparés", "Tester votre propre fichier CSV",
          "Comparer chaque octet à l’exemple A"
        ],
        naive: "Le test de base compte les lignes dans un fichier qui en contient une seule. Cochez le contrôle n° 7 pour tester deux lignes de même identifiant.",
        partial: "Trois contrôles détectent les erreurs de virgules, de guillemets et de zéros initiaux. Choisissez Test de base seul pour repartir de zéro.",
        brittle: "Le contrôle n° 10 rejette un fichier valide et ne compte donc pas dans le résultat.",
        full: "Les huit erreurs ont été détectées. Les deux fichiers valides passent les tests.",
        custom: "Contrôles choisis", found: "Détectées", rejected: "Exclu",
        active: "Actif", score: "des erreurs détectées", missing: "Erreurs manquées",
        noExclusions: "Aucun contrôle exclu", accepted: "Les deux fichiers valides sont acceptés", invalid: "Fichier valide rejeté",
        duplicates: "Vous avez repéré la ligne manquante. Sept autres erreurs passent encore inaperçues.",
        hint: "Choisissez une ligne rouge du tableau pour examiner une erreur manquée.",
        prediction: predictionHint, reveal: "Pour afficher le score, choisissez « " + gradeLabel + " »."
      }
    }[document.documentElement.lang];

    var lastReport = null;

    function buildAssertionList() {
      els.assertList.innerHTML = "";
      for (var i = 0; i < ASSERTIONS.length; i++) {
        var a = ASSERTIONS[i];
        var label = document.createElement("label");
        label.className = "mt-assert-item" + (a.kind === "brittle" ? " mt-assert-item--brittle" : "");
        label.setAttribute("data-aid", a.id);

        var cb = document.createElement("input");
        cb.type = "checkbox";
        cb.className = "mt-assert-cb";
        cb.value = a.id;
        cb.checked = state.selected.indexOf(a.id) !== -1;

        var meta = document.createElement("span");
        meta.className = "mt-assert-meta";

        var title = document.createElement("span");
        title.className = "mt-assert-title";
        title.textContent = "#" + a.num + " · " + (copy ? copy.checks[a.num - 1] : a.label);

        var preview = document.createElement("span");
        preview.className = "mt-assert-preview";
        preview.textContent = a.num === 9 ? t("Paste CSV or choose a local file", "Plak tekst of kies een lokaal bestand", "Collez du texte ou choisissez un fichier local") : a.preview;

        meta.appendChild(title);
        meta.appendChild(preview);

        var badge = document.createElement("span");
        badge.className = "mt-assert-badge";
        badge.setAttribute("data-badge-for", a.id);

        label.appendChild(cb);
        label.appendChild(meta);
        label.appendChild(badge);
        els.assertList.appendChild(label);
      }
    }

    function renderPredictionChips(report) {
      els.predGrid.innerHTML = "";
      var matched = 0;
      var names = t(null,
        ["Komma", "Aanhalingstekens", "Regeleinde", "Leeg laatste veld", "Nullen vooraan", "Spaties", "Dubbel nummer", "Accent"],
        ["Virgule", "Guillemets", "Saut de ligne", "Dernier champ vide", "Zéros initiaux", "Espaces", "Identifiant répété", "Accent"]);
      var missed = t("Missed", "Gemist", "Non détectée");
      var caught = t("Caught", "Gevonden", "Détectée");
      for (var i = 0; i < MUTANTS.length; i++) {
        var m = MUTANTS[i];
        var mr = report.mutants[i];
        var predSurv = Boolean(state.predictions[m.id]);
        var actualSurv = !mr.killed;
        var correct = predSurv === actualSurv;
        if (correct) matched += 1;

        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mt-pred-chip";
        btn.setAttribute("data-pred-mutant", m.id);
        btn.setAttribute("aria-pressed", predSurv ? "true" : "false");
        if (state.revealed) {
          btn.setAttribute("data-grade", correct ? "hit" : "miss");
        }
        btn.innerHTML =
          "<strong>" + m.code + " " + (names ? names[i] : m.name) + "</strong>" +
          '<span class="mt-pred-grade">' + (state.revealed ? (correct ? "✓ " : "✗ ") : "") +
          t("Prediction · ", "Voorspelling · ", "Prévision · ") + (predSurv ? missed : caught) + "</span>" +
          (state.revealed ? "<span>Tests · " + (actualSurv ? missed : caught) + "</span>" : "");
        els.predGrid.appendChild(btn);
      }
      if (state.revealed) {
        els.predScore.textContent = t("Correct predictions · ", "Juiste voorspellingen · ", "Prévisions exactes · ") + matched + " / " + MUTANTS.length + " (" + Math.round((matched / MUTANTS.length) * 100) + "%)";
        // Report the selected checks independently of the learner's sample field.
        var m2 = report.mutants[1];
        var checks = m2.killedBy.map(function (id) { return "#" + ASSERTION_MAP[id].num; });
        var verdict = document.createElement("strong");
        verdict.className = "mt-m2-verdict";
        verdict.textContent = m2.killed
          ? t("Tests caught M2 with ", "De tests vonden M2 met ", "M2 détectée grâce à ") + checks.join(", ") + "."
          : t("Tests missed M2. Select #2 and run the tests again.",
              "De tests misten M2. Vink #2 aan en voer de tests opnieuw uit.",
              "M2 a échappé aux tests. Cochez le n° 2 et relancez les tests.");
        els.predScore.appendChild(verdict);
        if (!m2.killed) {
          var jump = document.createElement("button");
          jump.type = "button";
          jump.className = "mt-jump";
          jump.textContent = t("Go to check #2", "Ga naar controle #2", "Aller au contrôle n° 2");
          jump.addEventListener("click", function () {
            moveTo(els.assertList.querySelector('[value="a2_quotes"]'));
          });
          els.predScore.appendChild(jump);
        }
      } else {
        var countSurv = Object.keys(state.predictions).filter(function (k) { return state.predictions[k]; }).length;
        els.predScore.textContent = t("Predicted misses", "Verwachte missers", "Erreurs prévues comme non détectées") + " · " + countSurv + " / 8";
      }
    }

    function renderInspector(report) {
      var veiled = state.predictionMode && !state.revealed;
      if (veiled) {
        els.inspector.innerHTML =
          '<div class="mt-insp-head"><strong>' + t("Prediction mode", "Voorspellen", "Prévisions") +
          '</strong><span class="mt-pill mt-pill--accent">' + t("Results hidden", "Resultaten verborgen", "Résultats masqués") +
          '</span></div><p class="mt-insp-note"></p>';
        els.inspector.querySelector(".mt-insp-note").textContent = predictionHint + " " + t(
          "The table will show which tests caught each fault and which inputs failed.",
          "De tabel toont welke tests elke fout vonden en bij welke invoer het misliep.",
          "Le tableau indiquera les tests qui ont détecté chaque erreur et les données qui ont provoqué l’échec."
        );
        return;
      }

      if (state.inspectedId === "refA" || state.inspectedId === "refB") {
        var isA = state.inspectedId === "refA";
        var refObj = isA ? report.refA : report.refB;
        var fp = null;
        for (var fi = 0; fi < report.falsePositives.length; fi++) {
          if ((isA && report.falsePositives[fi].rejectedRefA) || (!isA && report.falsePositives[fi].rejectedRefB)) {
            fp = report.falsePositives[fi];
            break;
          }
        }
        var title = isA ? "Reference A — Minimal Quoting (Valid)" : "Reference B — Quote Every Field (Valid)";
        if (fp) {
          els.inspector.innerHTML =
            '<div class="mt-insp-head"><strong>' + title + '</strong><span class="mt-pill mt-pill--danger">FALSE POSITIVE CAUGHT</span></div>' +
            '<p class="mt-insp-note">Assertion <strong>' + fp.short + ' (' + fp.label + ')</strong> rejected this valid contract implementation and was <strong>excluded from mutation scoring</strong>.</p>' +
            '<div class="mt-insp-grid">' +
              '<div class="mt-insp-box"><span class="mt-insp-k">Expected by Brittle Test (Ref A bytes)</span><pre class="mt-insp-pre">' + escapeHtml(visualizeRaw(fp.detail.expectedRaw || "")) + '</pre></div>' +
              '<div class="mt-insp-box"><span class="mt-insp-k">Actual Valid Output (Ref B bytes)</span><pre class="mt-insp-pre">' + escapeHtml(visualizeRaw(fp.detail.rawOutput || "")) + '</pre></div>' +
            '</div>' +
            '<div class="mt-insp-box"><span class="mt-insp-k">Parsed Semantic Matrix (Identical!)</span><pre class="mt-insp-pre">' + escapeHtml(formatMatrixLines(fp.detail.actualMatrix)) + '</pre></div>';
        } else {
          var sampleRaw = (isA ? exportRefA : exportRefB)([{ id: "1", value: "alpha" }, { id: "2", value: "a,b" }]);
          els.inspector.innerHTML =
            '<div class="mt-insp-head"><strong>' + title + '</strong><span class="mt-pill mt-pill--good">ALL VALID CHECKS PASS</span></div>' +
            '<p class="mt-insp-note">' + (isA ? "Quotes fields only when they contain comma, quote, CR, or LF." : "Quotes every field unconditionally — 100% compliant with RFC-4180 and the exporter contract.") + '</p>' +
            '<div class="mt-insp-box"><span class="mt-insp-k">Sample RFC-4180 Output</span><pre class="mt-insp-pre">' + escapeHtml(visualizeRaw(sampleRaw)) + '</pre></div>';
        }
        return;
      }

      var mr = null;
      for (var i = 0; i < report.mutants.length; i++) {
        if (report.mutants[i].mutant.id === state.inspectedId) {
          mr = report.mutants[i];
          break;
        }
      }
      if (!mr) mr = report.mutants[0];

      var chosenFailure = mr.firstFailure;
      if (state.inspectedAssertion === "a9_custom" && report.customParseError) {
        els.inspector.textContent = els.customErr.textContent;
        return;
      }
      if (state.inspectedAssertion && mr.cells[state.inspectedAssertion]) {
        var pickedAsrt = ASSERTION_MAP[state.inspectedAssertion] || (state.inspectedAssertion === "smoke" ? BASELINE_SMOKE : null);
        if (pickedAsrt) {
          chosenFailure = {
            assertionId: pickedAsrt.id,
            num: pickedAsrt.num,
            short: pickedAsrt.short,
            label: pickedAsrt.label,
            result: mr.cells[state.inspectedAssertion]
          };
        }
      }

      if (!chosenFailure) {
        // Show the matching semantic assertion's counterfactual (what WOULD catch it)
        var matchA = ASSERTION_MAP[mr.mutant.matchingAssertion];
        var cfRes = mr.cells[matchA.id];
        els.inspector.innerHTML =
          '<div class="mt-insp-head"><strong>' + mr.mutant.code + ' · ' + mr.mutant.name + '</strong><span class="mt-pill mt-pill--danger">SURVIVED YOUR SUITE</span></div>' +
          '<p class="mt-insp-note"><strong>Injected defect:</strong> ' + escapeHtml(mr.mutant.defect) + ' Passed baseline smoke and every active valid check. Enable <strong>' + escapeHtml(matchA.short + ' (' + matchA.label + ')') + '</strong> to kill it:</p>' +
          '<div class="mt-insp-grid">' +
            '<div class="mt-insp-box"><span class="mt-insp-k">Unchecked Input &amp; Expected Cells</span><pre class="mt-insp-pre">' + escapeHtml(formatMatrixLines(cfRes.expectedMatrix)) + '</pre></div>' +
            '<div class="mt-insp-box"><span class="mt-insp-k">What This Mutant Actually Emits (Unnoticed!)</span><pre class="mt-insp-pre">' +
            escapeHtml(cfRes.parseError ? "PARSE ERROR: " + cfRes.parseError + "\n\nRaw bytes:\n" + visualizeRaw(cfRes.rawOutput) : formatMatrixLines(cfRes.actualMatrix) + "\n\nRaw bytes:\n" + visualizeRaw(cfRes.rawOutput)) +
            '</pre></div>' +
          '</div>';
        return;
      }

      var rObj = chosenFailure.result;
      var statusBadge = chosenFailure.assertionId !== "smoke" && !report.selectedIds.includes(chosenFailure.assertionId)
        ? '<span class="mt-pill mt-pill--warn">' + t("Not selected", "Niet gekozen", "Non sélectionné") + '</span>'
        : !rObj.passed
        ? (report.excludedIds[chosenFailure.assertionId]
            ? '<span class="mt-pill mt-pill--warn">FAILED EXCLUDED CHECK</span>'
            : '<span class="mt-pill mt-pill--good">KILLED BY ' + escapeHtml(chosenFailure.short.toUpperCase()) + '</span>')
        : '<span class="mt-pill mt-pill--danger">PASSED THIS CHECK</span>';

      var inputHeader = rObj.passed
        ? "Checked Input · Expected Cells"
        : "First Failing Input · Expected Cells";

      els.inspector.innerHTML =
        '<div class="mt-insp-head"><strong>' + mr.mutant.code + ' · ' + mr.mutant.name + '</strong>' + statusBadge + '</div>' +
        '<p class="mt-insp-note"><strong>Injected defect:</strong> ' + escapeHtml(mr.mutant.defect) + ' — <strong>Inspecting:</strong> ' + escapeHtml(chosenFailure.short + ' (' + chosenFailure.label + ')') + '. ' + escapeHtml(rObj.reason) + '</p>' +
        '<div class="mt-insp-grid">' +
          '<div class="mt-insp-box"><span class="mt-insp-k">' + inputHeader + '</span><pre class="mt-insp-pre">' + escapeHtml(formatMatrixLines(rObj.expectedMatrix)) + '</pre></div>' +
          '<div class="mt-insp-box"><span class="mt-insp-k">Actual Parsed Cells &amp; Raw Bytes</span><pre class="mt-insp-pre">' +
          escapeHtml((rObj.parseError ? "STRICT RFC-4180 ERROR: " + rObj.parseError + "\n" : formatMatrixLines(rObj.actualMatrix) + "\n") + "\nRaw bytes:\n" + visualizeRaw(rObj.rawOutput)) +
          '</pre></div>' +
        '</div>';
    }

    function escapeHtml(s) {
      return String(s == null ? "" : s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function render() {
      var widthError;
      var report = runSuite(state.selected, state.customCsv, function (row, count, width) {
        widthError = t(null,
          "Controle #9 telt niet mee. Rij " + row + " telt " + count + (count === 1 ? " cel" : " cellen") + ". De kopregel telt er " + width + ".",
          "Contrôle n° 9 ignoré. La ligne " + row + " contient " + count + (count === 1 ? " cellule" : " cellules") + ". L’en-tête en contient " + width + ".");
      });
      lastReport = report;
      var veiled = state.predictionMode && !state.revealed;

      // Preset buttons
      var pBtns = root.querySelectorAll(".mt-preset-btn[data-preset]");
      for (var pi = 0; pi < pBtns.length; pi++) {
        pBtns[pi].setAttribute("aria-pressed", pBtns[pi].getAttribute("data-preset") === state.preset ? "true" : "false");
      }
      if (state.preset && PRESETS[state.preset]) {
        els.presetCaption.textContent = copy ? copy[state.preset] : PRESETS[state.preset].caption;
      } else {
        els.presetCaption.textContent = copy ? copy.custom + " · " + state.selected.length :
          "Custom assertion set (" + state.selected.length + " selected" +
          (report.falsePositives.length ? ", " + report.falsePositives.length + " excluded as brittle false positive" : "") + ").";
      }

      root.querySelector("#mt-to-duplicate").hidden = state.preset !== "naive" || state.predictionMode;
      root.querySelector("#mt-back-to-run").hidden = !veiled;

      // Prediction toggle & panel
      els.predToggle.setAttribute("aria-checked", state.predictionMode ? "true" : "false");
      els.predPanel.hidden = !state.predictionMode;
      if (state.predictionMode) {
        renderPredictionChips(report);
      }

      // Sync checkboxes and per-assertion badges
      var cbs = els.assertList.querySelectorAll(".mt-assert-cb");
      for (var ci = 0; ci < cbs.length; ci++) {
        var aid = cbs[ci].value;
        var checked = state.selected.indexOf(aid) !== -1;
        cbs[ci].checked = checked;
        var badge = els.assertList.querySelector('[data-badge-for="' + aid + '"]');
        if (badge) {
          if (!checked) {
            badge.textContent = "";
            badge.className = "mt-assert-badge";
          } else if (aid === "a9_custom" && report.customParseError) {
            badge.textContent = t("Fix input", "Kijk invoer na", "À corriger");
            badge.className = "mt-assert-badge mt-assert-badge--danger";
          } else if (report.excludedIds[aid]) {
            badge.textContent = copy ? copy.rejected : "EXCLUDED · FP";
            badge.className = "mt-assert-badge mt-assert-badge--danger";
          } else if (veiled) {
            badge.textContent = copy ? copy.active : "ACTIVE";
            badge.className = "mt-assert-badge mt-assert-badge--accent";
          } else {
            var killsHere = 0;
            for (var km = 0; km < report.mutants.length; km++) {
              if (!report.mutants[km].cells[aid].passed) killsHere += 1;
            }
            badge.textContent = (copy ? copy.found + " " : "CATCHES ") + killsHere;
            badge.className = "mt-assert-badge " + (killsHere > 0 ? "mt-assert-badge--good" : "mt-assert-badge--muted");
          }
        }
      }

      root.querySelector("#mt-check-total").textContent = veiled
        ? t("Run the tests to score your checks.", "Voer de tests uit om je score te zien.", "Lancez les tests pour voir votre score.")
        : t("Faults caught", "Gevonden fouten", "Erreurs détectées") + " · " + report.kills + " / 8";

      // Custom CSV editor visibility
      els.customWrap.hidden = state.selected.indexOf("a9_custom") === -1;
      if (document.activeElement !== els.customArea) {
        els.customArea.value = state.customCsv;
      }
      var local = hasLocalInput();
      root.querySelector("#mt-privacy").textContent = local
        ? t("No input in links or reports. Reports include local results. Links skip #9, so scores may differ.",
            "Links en rapporten bevatten geen invoer. Rapporten tonen je resultaten. Links slaan #9 over, dus de score kan verschillen.",
            "Aucune saisie dans les liens ou rapports. Les rapports gardent les résultats. Les liens omettent le n° 9, le score peut donc changer.")
        : t("Share checks and results without input. Check #9 uses the built-in example when shared.",
            "Deel controles en resultaten zonder invoer. Een gedeelde controle #9 gebruikt het ingebouwde voorbeeld.",
            "Partagez contrôles et résultats sans vos données. Le contrôle n° 9 partagé utilise l’exemple intégré.");
      var result = root.querySelector("#mt-custom-result");
      result.textContent = "";
      if (report.customParseError) {
        els.customErr.textContent = widthError || t("Check #9 skipped. " + report.customParseError,
          "Controle #9 telt niet mee. Gebruik een kopregel en minstens één rij met evenveel kolommen (minstens twee). Kijk de aanhalingstekens na.",
          "Contrôle n° 9 ignoré. Ajoutez un en-tête et au moins une ligne de même largeur (deux colonnes minimum). Vérifiez les guillemets.");
        els.customErr.hidden = false;
      } else {
        els.customErr.hidden = true;
        if (!els.customWrap.hidden && !veiled) {
          var codes = report.mutants.filter(function (m) { return m.killedBy.includes("a9_custom"); })
            .map(function (m) { return m.mutant.code; });
          result.textContent = t("Caught by #9", "Gevonden met #9", "Détectées par le n° 9") + " · " +
            (codes.join(", ") || t("none", "geen", "aucune"));
        }
      }

      // Summary KPIs
      if (veiled) {
        els.kpiKillsVal.textContent = "? / 8";
        els.kpiKillsSub.textContent = "Choose “" + gradeLabel + "” to see the mutation score.";
        els.kpiKillsCard.setAttribute("data-tone", "accent");
        els.kpiSurvVal.textContent = "?";
        els.kpiSurvSub.textContent = "Mark predicted survivors above";
        els.kpiSurvCard.setAttribute("data-tone", "accent");
      } else {
        els.kpiKillsVal.textContent = report.kills + " / " + report.totalMutants;
        els.kpiKillsSub.textContent = report.scorePct + "% mutation score (" + report.validSelectedIds.length + " valid check" + (report.validSelectedIds.length === 1 ? "" : "s") + ")";
        els.kpiKillsCard.setAttribute("data-tone", report.kills === 8 ? "good" : (report.kills >= 4 ? "warn" : "danger"));

        els.kpiSurvVal.textContent = String(report.survivors.length);
        els.kpiSurvSub.textContent = report.survivors.length
          ? report.survivors.map(function (m) { return m.code; }).join(", ")
          : "All 8 defect classes caught";
        els.kpiSurvCard.setAttribute("data-tone", report.survivors.length === 0 ? "good" : "danger");
      }

      els.kpiFpVal.textContent = String(report.falsePositives.length);
      els.kpiFpSub.textContent = report.falsePositives.length
        ? report.falsePositives.map(function (fp) { return fp.short; }).join(", ") + " excluded from score"
        : "0 brittle assertions rejecting Ref A/B";
      els.kpiFpCard.setAttribute("data-tone", report.falsePositives.length > 0 ? "danger" : "good");

      var refsOk = report.refA.allSelectedPassed && report.refB.allSelectedPassed;
      els.kpiRefVal.textContent = refsOk ? "2 / 2 PASS" : (report.refA.allSelectedPassed ? "REF B FAIL" : "REF FAIL");
      els.kpiRefSub.textContent = refsOk ? "Both minimal & quote-all references accepted" : "Valid reference rejected — see Why Valid Implementations Fail Brittle Tests below";
      els.kpiRefCard.setAttribute("data-tone", refsOk ? "good" : "danger");

      // Diagnosis banner
      if (copy) {
        var excluded = report.falsePositives.length;
        var remaining = report.survivors.length;
        var onlyDuplicate = state.selected.length === 1 && state.selected[0] === "a7_dupes";
        els.kpiKillsSub.textContent = veiled ? copy.reveal : report.scorePct + "% " + copy.score;
        els.kpiSurvSub.textContent = veiled ? copy.prediction : report.survivors.map(function (m) {
          return m.code;
        }).join(", ");
        els.kpiFpSub.textContent = excluded ? copy.invalid : copy.noExclusions;
        els.kpiRefVal.textContent = Number(report.refA.allSelectedPassed) + Number(report.refB.allSelectedPassed) + " / 2";
        els.kpiRefSub.textContent = refsOk ? copy.accepted : copy.invalid;
        els.banner.setAttribute("data-tone", veiled ? "accent" : excluded ? "danger" : remaining ? "warn" : "good");
        els.banner.textContent = veiled ? copy.prediction : excluded ? copy.brittle :
          onlyDuplicate && report.kills === 1 ? copy.duplicates :
          remaining ? copy.missing + " · " + remaining + ". " + copy.hint : copy.full;
      } else if (report.falsePositives.length > 0) {
        els.banner.setAttribute("data-tone", "danger");
        els.banner.innerHTML =
          '<span class="mt-banner-tag">FALSE POSITIVE EXCLUDED</span>' +
          '<strong>' + escapeHtml(report.falsePositives[0].short + ' (' + report.falsePositives[0].label + ')') + '</strong> rejected valid <strong>Reference B</strong> (quote-all RFC-4180). It is excluded from mutation scoring so brittle byte-matching cannot inflate your score.';
      } else if (veiled) {
        els.banner.setAttribute("data-tone", "accent");
        els.banner.innerHTML =
          '<span class="mt-banner-tag">PREDICTION MODE</span>' +
          'Select the faults you expect your ' + state.selected.length + ' chosen check' + (state.selected.length === 1 ? '' : 's') +
          ' to miss. Then choose <strong>' + escapeHtml(gradeLabel) + '</strong>.';
      } else if (report.kills === 0) {
        els.banner.setAttribute("data-tone", "danger");
        els.banner.innerHTML =
          '<span class="mt-banner-tag">GREEN CI ILLUSION</span>' +
          'Baseline smoke passed on all 8 mutants (<strong>0 / 8 killed</strong>). Your CI badge is green even though commas, quotes, CRLF, empty tails, leading zeros, spaces, duplicate IDs, and NFD Unicode all break silently.';
      } else if (report.kills < 8) {
        els.banner.setAttribute("data-tone", "warn");
        els.banner.innerHTML =
          '<span class="mt-banner-tag">' + report.survivors.length + ' SURVIVING MUTANT' + (report.survivors.length === 1 ? '' : 'S') + '</span>' +
          'Valid checks killed <strong>' + report.kills + ' / 8</strong> mutants. Click any red <code>SURVIVED</code> row in the matrix below to inspect the exact defect that slipped past your suite.';
      } else {
        els.banner.setAttribute("data-tone", "good");
        els.banner.innerHTML =
          '<span class="mt-banner-tag">8 / 8 MUTANTS KILLED</span>' +
          'Both valid reference implementations pass cleanly while every single defect class is caught by semantic cell assertions—with zero brittle byte coupling.';
      }

      if (report.customParseError) {
        els.banner.textContent = els.customErr.textContent;
        els.banner.setAttribute("data-tone", "warn");
      } else if (!veiled && state.selected.length === 1 && state.selected[0] === "a7_dupes") {
        els.banner.textContent = t("M7 overwrote 7,a with 7,b. Check #7 caught the missing first order. Seven faults remain.",
          "M7 verving 7,a door 7,b. Controle #7 vond de ontbrekende eerste bestelling. Zeven fouten blijven onopgemerkt.",
          "M7 a remplacé 7,a par 7,b. Le contrôle n° 7 a repéré la première commande manquante. Sept erreurs subsistent.");
      }

      // SVG kill-matrix + First Failing Input Inspector
      renderMatrixSvg(els.svg, report, state, predictionHint);
      renderInspector(report);
      if (!veiled && state.inspectedId === "refB" && report.excludedIds.a10_exact_bytes) {
        var reminder = document.createElement("p");
        reminder.className = "mt-lesson";
        reminder.textContent = t(
          "Both files give the same cells. Check #10 rejects B only because it quotes every field. Would you require identical bytes for a signed original?",
          "Beide bestanden leveren dezelfde cellen op. Controle #10 keurt B af omdat elk veld tussen aanhalingstekens staat. Moeten alle bytes gelijk blijven bij een ondertekend origineel?",
          "Les deux fichiers donnent les mêmes cellules. Le contrôle n° 10 rejette B parce que chaque champ est entre guillemets. Faudrait-il conserver chaque octet d’un original signé ?");
        els.inspector.prepend(reminder);
      }
    }

    buildAssertionList();

    // Events
    var scroller = root.querySelector(".mt-svg-scroll");
    var matrixNav = root.querySelector(".mt-matrix-nav");
    function updateMatrixNav() {
      var end = scroller.scrollWidth - scroller.clientWidth;
      matrixNav.hidden = end <= 1;
      matrixNav.querySelector("[data-matrix-start]").disabled = scroller.scrollLeft < 1;
      matrixNav.querySelector('[data-matrix-shift="-1"]').disabled = scroller.scrollLeft < 1;
      matrixNav.querySelector('[data-matrix-shift="1"]').disabled = scroller.scrollLeft >= end - 1;
    }
    matrixNav.addEventListener("click", function (ev) {
      var button = ev.target.closest("button");
      if (!button) return;
      var direction = Number(button.dataset.matrixShift);
      if (direction) scroller.scrollLeft += direction * (scroller.clientWidth - 48);
      else scroller.scrollLeft = 0;
      updateMatrixNav();
    });
    scroller.addEventListener("scroll", updateMatrixNav);
    new ResizeObserver(updateMatrixNav).observe(scroller);

    root.addEventListener("click", function (ev) {
      var presetBtn = ev.target.closest(".mt-preset-btn[data-preset]");
      if (presetBtn) {
        var pk = presetBtn.getAttribute("data-preset");
        var p = PRESETS[pk];
        if (p) {
          state.preset = pk;
          state.selected = p.selected.slice();
          if (state.predictionMode) state.revealed = false;
          if (pk === "brittle") state.inspectedId = "refB";
          else if (pk === "naive") state.inspectedId = "m7_key_collision";
          else if (pk === "partial") state.inspectedId = "m3_newline_fold";
          state.inspectedAssertion = null;
          render();
        }
        return;
      }

      var predChip = ev.target.closest("[data-pred-mutant]");
      if (predChip) {
        var mid = predChip.getAttribute("data-pred-mutant");
        state.predictions[mid] = !state.predictions[mid];
        state.revealed = false;
        render();
        els.predGrid.querySelector('[data-pred-mutant="' + mid + '"]').focus({ preventScroll: true });
        return;
      }

      var inspTarget = ev.target.closest("[data-inspect]");
      if (inspTarget) {
        state.inspectedId = inspTarget.getAttribute("data-inspect");
        state.inspectedAssertion = inspTarget.getAttribute("data-assertion") || null;
        render();
      }
    });

    els.svg.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") {
        var row = ev.target.closest("[data-inspect]");
        if (row) {
          ev.preventDefault();
          state.inspectedId = row.getAttribute("data-inspect");
          state.inspectedAssertion = null;
          render();
          els.svg.querySelector('[data-inspect="' + state.inspectedId + '"]').focus({ preventScroll: true });
        }
      }
    });

    els.assertList.addEventListener("change", function (ev) {
      var cb = ev.target.closest(".mt-assert-cb");
      if (!cb) return;
      var aid = cb.value;
      var idx = state.selected.indexOf(aid);
      if (cb.checked && idx === -1) state.selected.push(aid);
      if (!cb.checked && idx !== -1) state.selected.splice(idx, 1);
      if (!cb.checked && state.inspectedAssertion === aid) state.inspectedAssertion = null;
      state.preset = "";
      if (state.predictionMode) state.revealed = false;
      if (aid === "a7_dupes" && cb.checked) {
        state.inspectedId = "m7_key_collision";
        state.inspectedAssertion = aid;
      }
      if (aid === "a10_exact_bytes" && cb.checked) {
        state.inspectedId = "refB";
        state.inspectedAssertion = "a10_exact_bytes";
      }
      render();
    });

    root.querySelector("#mt-example").addEventListener("click", function () {
      state.customCsv = DEFAULT_CUSTOM_CSV;
      els.customFile.value = "";
      root.querySelector("#mt-restore").hidden = true;
      render();
    });

    // Focus the existing control without replacing a shared state fragment.
    function moveTo(control) {
      control.focus({ preventScroll: true });
      control.scrollIntoView({ block: "center" });
    }
    root.querySelector("#mt-to-duplicate").addEventListener("click", function () {
      moveTo(els.assertList.querySelector('[value="a7_dupes"]'));
    });
    root.querySelector("#mt-back-to-run").addEventListener("click", function () {
      moveTo(els.predRunBtn);
    });

    var quoteField = root.querySelector("#mt-quote-field");
    quoteField.addEventListener("input", function () {
      // Feed the learner's literal cell through the real exporter and parser.
      var csv = exportRefA([["1", quoteField.value]], ["id", "value"]);
      var check = ASSERTION_MAP.a9_custom;
      var detected = check.run(exportRefA, csv).passed && check.run(exportRefB, csv).passed &&
        !check.run(MUTANTS[1].fn, csv).passed;
      root.querySelector("#mt-quote-result").textContent = !quoteField.value ? "" : detected
        ? t("Practice only · M2 caught. The second quote breaks the field. Both valid exporters preserve your text. Your suite is unchanged.",
            "Oefening · M2 gevonden. Het tweede aanhalingsteken breekt het veld af. Beide geldige versies bewaren je tekst. Je tests blijven ongewijzigd.",
            "Exercice · M2 détectée. Le deuxième guillemet coupe le champ. Les deux versions valides conservent votre texte. Vos tests restent inchangés.")
        : t('Practice only · M2 still passes. Try two straight double quotes (") in one field.',
            'Oefening · M2 blijft onopgemerkt. Typ twee rechte dubbele aanhalingstekens (") in één veld.',
            'Exercice · M2 passe encore. Essayez deux guillemets droits (") dans le même champ.');
    });

    els.customArea.addEventListener("input", function () {
      els.customFile.value = "";
      state.customCsv = els.customArea.value;
      render();
    });

    if (els.customFile) {
      els.customFile.addEventListener("change", function () {
        var file = els.customFile.files && els.customFile.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          if (els.customFile.files[0] !== file) return;
          state.customCsv = String(reader.result || "");
          els.customArea.value = state.customCsv;
          if (state.selected.indexOf("a9_custom") === -1) {
            state.selected.push("a9_custom");
          }
          render();
        };
        reader.readAsText(file);
      });
    }

    els.predToggle.addEventListener("click", function () {
      state.predictionMode = !state.predictionMode;
      state.revealed = !state.predictionMode;
      render();
    });

    els.predRunBtn.addEventListener("click", function () {
      state.revealed = true;
      var mistake = lastReport.mutants.find(function (m) {
        return Boolean(state.predictions[m.mutant.id]) === m.killed;
      });
      if (mistake) {
        state.inspectedId = mistake.mutant.id;
        state.inspectedAssertion = null;
      }
      render();
      if (mistake) {
        var inspect = document.createElement("a");
        inspect.href = "#mt-inspector";
        if (mistake.mutant.code === "M3" && !mistake.killed) {
          els.predScore.append(t(" M3 changed two characters (\\r\\n) to one (\\n). Try #3.",
            " M3 verving twee tekens (\\r\\n) door één (\\n). Probeer #3.",
            " M3 a remplacé deux caractères (\\r\\n) par un seul (\\n). Essayez le n° 3."));
        }
        inspect.textContent = t("Inspect", "Bekijk", "Examiner") + " " + mistake.mutant.code;
        els.predScore.append(" ", inspect);
      }
    });

    // LabInstrument toolbar wiring
    function hasLocalInput() {
      return state.selected.includes("a9_custom") && state.customCsv !== DEFAULT_CUSTOM_CSV;
    }

    function getShareableState() {
      var omit = hasLocalInput();
      return {
        selected: state.selected.filter(function (id) { return id !== "a9_custom" || !omit; }),
        predictionMode: state.predictionMode,
        inspectedId: state.inspectedId,
        customOmitted: omit
      };
    }

    if (els.shareBtn) {
      els.shareBtn.addEventListener("click", function () {
        var li = global.LabInstrument;
        if (li) {
          var url = li.saveHash("mutation-lab", getShareableState(), { updateUrl: true });
          li.copyText(url).then(function (ok) {
            els.toolbarStatus.textContent = ok
              ? t("Link copied without input.", "Link zonder invoer gekopieerd.", "Lien copié sans vos données.")
              : t("Copy the updated address.", "Kopieer het aangepaste adres.", "Copiez l’adresse mise à jour.");
          });
        }
      });
    }

    if (els.resetBtn) {
      els.resetBtn.addEventListener("click", function () {
        state.preset = "partial";
        state.selected = PRESETS.partial.selected.slice();
        state.customCsv = DEFAULT_CUSTOM_CSV;
        els.customFile.value = "";
        quoteField.value = "";
        root.querySelector("#mt-quote-result").textContent = "";
        root.querySelector("#mt-restore").hidden = true;
        state.predictionMode = false;
        state.revealed = true;
        state.predictions = {};
        state.inspectedId = "m3_newline_fold";
        state.inspectedAssertion = null;
        if (global.LabInstrument) {
          global.LabInstrument.clearStateHash();
          els.toolbarStatus.textContent = t("Partial suite restored.", "Drie controles hersteld.", "Trois contrôles rétablis.");
        }
        render();
      });
    }

    if (els.exportMdBtn) {
      els.exportMdBtn.addEventListener("click", function () {
        var li = global.LabInstrument;
        if (!li || !lastReport) return;
        var url = li.saveHash("mutation-lab", getShareableState(), { updateUrl: false });
        var md = buildMarkdownReport(lastReport, getShareableState(), url);
        li.copyText(md).then(function (ok) {
          els.toolbarStatus.textContent = ok ? t("Markdown copied without input.", "Markdown zonder invoer gekopieerd.", "Markdown copié sans vos données.")
            : t("Copy failed.", "Kopiëren mislukt.", "Échec de la copie.");
        });
      });
    }

    if (els.exportJsonBtn) {
      els.exportJsonBtn.addEventListener("click", function () {
        var li = global.LabInstrument;
        if (!li || !lastReport) return;
        var payload = {
          lab: "mutation-testing-lab",
          version: "1.0.0",
          contract: "UTF-8, comma delimiter, id,value header, CRLF record terminators, string preservation, duplicate IDs permitted",
          state: getShareableState(),
          evaluatedChecks: lastReport.selectedIds,
          summary: {
            kills: lastReport.kills,
            totalMutants: lastReport.totalMutants,
            scorePct: lastReport.scorePct,
            survivors: lastReport.survivors.map(function (m) { return m.id; }),
            falsePositives: lastReport.falsePositives.map(function (fp) { return fp.assertionId; })
          }
        };
        li.downloadText("mutation-testing-report.json", JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
        els.toolbarStatus.textContent = "JSON · " + t("Download without input", "Download zonder invoer", "Téléchargement sans vos données");
      });
    }

    if (els.exportCsvBtn) {
      els.exportCsvBtn.addEventListener("click", function () {
        var li = global.LabInstrument;
        if (!li || !lastReport) return;
        li.downloadText("mutation-testing-matrix.csv", buildCsvReport(lastReport, hasLocalInput()), "text/csv;charset=utf-8");
        els.toolbarStatus.textContent = "CSV · " + t("Download without input", "Download zonder invoer", "Téléchargement sans vos données");
      });
    }

    if (typeof window !== "undefined") {
      window.addEventListener("lab-instrument:ready", function () {
        hydrateFromHash();
        render();
      }, { once: true });
    }

    // A direct link to the editor or prediction controls must expose its panel.
    var anchor = document.getElementById(location.hash.slice(1));
    if (els.customWrap.contains(anchor)) {
      state.selected.push("a9_custom");
      state.preset = "";
    } else if (els.predPanel.contains(anchor)) {
      state.predictionMode = true;
      state.revealed = false;
    }
    render();
  }

  function bindLifecycle() {
    if (typeof document === "undefined") return;
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initMutationLab);
    } else {
      initMutationLab();
    }
    if (typeof window !== "undefined" && window.document$ && typeof window.document$.subscribe === "function") {
      if (!window.__mtLabDocSub) {
        window.__mtLabDocSub = true;
        window.document$.subscribe(initMutationLab);
      }
    }
  }
  bindLifecycle();

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      parseStrictCsv: parseStrictCsv,
      parseCustomMatrix: parseCustomMatrix,
      exportRefA: exportRefA,
      exportRefB: exportRefB,
      MUTANTS: MUTANTS,
      ASSERTIONS: ASSERTIONS,
      BASELINE_SMOKE: BASELINE_SMOKE,
      DEFAULT_CUSTOM_CSV: DEFAULT_CUSTOM_CSV,
      evaluateSuite: evaluateSuite
    };
  }
})(typeof globalThis !== "undefined" ? globalThis : this);

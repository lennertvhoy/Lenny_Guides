---
title: "Would your tests catch a missing order?"
description: "Use mutation testing to find a missing order while accepting both valid ways to quote fields in a file."
---

# Would your tests catch a missing order? { #interactive-lab-would-your-tests-catch-this }

An export must keep **all orders in their original sequence**. A test with one order can pass even if the program drops earlier orders from the same customer. What input would expose that mistake?

Mutation testing puts one deliberate fault in each copy of the program. The score counts faults caught by checks that accept both valid ways of quoting fields.

[Try the tests](#mt-app). Start from **Partial Suite (3/8)**. Select **Naive Green CI (0/8)**, the basic test in continuous integration (CI), then tick **#7**.

Runs in your browser with JavaScript. No account or installation needed.

??? info "How the basic test works and what a valid CSV file looks like"
    The generated code exports comma-separated values (CSV). The basic test counts rows, but its only input is `1,ok`. A row count on `(7,a), (7,b)` would catch the missing row in mutant M7. Check #7 also verifies that both values survive in order.

    The score counts how many of eight deliberate bugs your tests detect in an exporter for comma-separated values (CSV). Each faulty copy is a *mutant*. A test *kills* it by detecting the bug. A mutant *survives* if no valid test detects it.

    **Exporter contract:** UTF-8, comma delimiter, `id,value` header, CRLF (`\r\n`) record terminators, strict string preservation (including decomposed Unicode **NFD** forms such as `e` + combining accent `\u0301` for `é`), and duplicate IDs permitted in input order.

    - **Reference A** quotes minimally (only fields containing `,`, `"`, `\r`, or `\n`, doubling embedded `"`).
    - **Reference B** quotes every field unconditionally (also doubling embedded `"`).

    Every assertion runs against **both valid references first**. Any check that rejects either Reference A or Reference B is flagged as a **brittle false positive** and excluded from your mutation score.

<div class="mt-wrap" id="mt-app" role="region" aria-label="Would your tests catch a missing order?">

  <p class="mt-lesson" id="mt-restore" hidden></p>
  <div class="mt-presets-bar" role="group" aria-label="Test suite presets">
    <span class="mt-eyebrow">Choose a test suite</span>
    <button type="button" class="mt-preset-btn" data-preset="naive" aria-pressed="false">Naive Green CI (0/8)</button>
    <button type="button" class="mt-preset-btn" data-preset="partial" aria-pressed="true">Partial Suite (3/8)</button>
    <button type="button" class="mt-preset-btn" data-preset="brittle" aria-pressed="false">Brittle Byte-Matcher</button>
    <button type="button" class="mt-preset-btn" data-preset="full" aria-pressed="false">Full Semantic Suite (8/8)</button>
    <button type="button" class="mt-pred-switch" id="mt-pred-toggle" role="switch" aria-checked="false">
      <span class="mt-pred-dot" aria-hidden="true"></span>
      <span>Prediction Mode</span>
    </button>
    <p class="mt-preset-caption" id="mt-preset-caption" aria-live="polite"></p>
    <button type="button" class="mt-jump" id="mt-to-duplicate" hidden>Go to check #7</button>
  </div>

  <div class="mt-pred-panel" id="mt-pred-panel" hidden>
    <div class="mt-practice" role="group" aria-labelledby="mt-practice-title">
      <strong id="mt-practice-title" class="li-heading">Practice with M2</strong>
      <p class="mt-lesson">Before trying the full suite, write one field that exposes M2. It doubles only the first straight double quote. Type the value as you want to read it, without CSV formatting.</p>
      <p class="mt-lesson" id="mt-practice-rule">This field tests M2 separately. It changes neither your predictions nor your suite score. Select check #2 to test quotes in the suite.</p>
      <label class="mt-lesson" for="mt-quote-field">Your fictional field for M2</label>
      <input id="mt-quote-field" type="text" autocomplete="off" spellcheck="false" aria-describedby="mt-practice-rule mt-quote-result">
      <p class="mt-lesson" id="mt-quote-result" aria-live="polite"></p>
    </div>

    <span class="mt-pred-title">Which faults will your tests miss? Select those faults, then run the tests.</span>
    <p class="mt-lesson">Try the partial suite first. Could a line break lose one of its two characters? After grading, inspect a wrong prediction in the matrix.</p>
    <div class="mt-pred-grid" id="mt-pred-grid"></div>
    <div class="mt-pred-head">
      <button type="button" class="mt-pred-run-btn" id="mt-pred-run">Run tests and check predictions</button>
      <div class="mt-pred-score" id="mt-pred-score" aria-live="polite"></div>
    </div>
  </div>

  <strong class="li-heading">Test suite results</strong>
  <p class="mt-lesson">A fault counts once when a selected check catches it. The check must accept both valid exporters. Predictions and practice are separate.</p>

  <div class="mt-kpis" aria-live="polite">
    <div class="mt-kpi" id="mt-kpi-kills" data-tone="warn">
      <span class="mt-kpi-label">Faults caught</span>
      <span class="mt-kpi-val" id="mt-kpi-kills-val">—</span>
      <span class="mt-kpi-sub" id="mt-kpi-kills-sub">Valid semantic assertions only</span>
    </div>
    <div class="mt-kpi" id="mt-kpi-surv" data-tone="danger">
      <span class="mt-kpi-label">Faults missed</span>
      <span class="mt-kpi-val" id="mt-kpi-surv-val">—</span>
      <span class="mt-kpi-sub" id="mt-kpi-surv-sub">Defects passing CI unnoticed</span>
    </div>
    <div class="mt-kpi" id="mt-kpi-fp" data-tone="good">
      <span class="mt-kpi-label">False Positives</span>
      <span class="mt-kpi-val" id="mt-kpi-fp-val">0</span>
      <span class="mt-kpi-sub" id="mt-kpi-fp-sub">Excluded assertions rejecting Ref A/B</span>
    </div>
    <div class="mt-kpi" id="mt-kpi-ref" data-tone="good">
      <span class="mt-kpi-label">Valid References</span>
      <span class="mt-kpi-val" id="mt-kpi-ref-val">2 / 2 PASS</span>
      <span class="mt-kpi-sub" id="mt-kpi-ref-sub">Ref A (minimal) &amp; Ref B (quote-all)</span>
    </div>
  </div>

  <div class="mt-banner" id="mt-banner" data-tone="warn" aria-live="polite">
    <span class="mt-banner-tag">LOADING</span>
    Enable JavaScript to run the live browser mutation suite, or read the static mutant matrix below.
  </div>

  <div class="mt-workbench">
    <div class="mt-panel">
      <div class="mt-panel-head">
        <span class="mt-panel-title">Selectable Assertions (#1–#10)</span>
        <span class="mt-panel-sub">Baseline smoke always runs</span>
      </div>
      <p class="mt-lesson">Customer 7 places two orders. The file must keep <code>7,a</code> then <code>7,b</code>. Check #7 compares both rows in order. M7 keeps only the second order.</p>
      <div class="mt-assert-list" id="mt-assert-list"></div>
      <output class="li-result" id="mt-check-total"></output>
      <button type="button" class="mt-jump" id="mt-back-to-run" hidden>Return to your predictions</button>

      <div class="mt-custom-wrap" id="mt-custom-wrap" hidden>
        <div class="mt-custom-head">
          <label for="mt-custom-csv">#9 Local CSV · same number of columns on each row</label>
          <label class="mt-file-label">
            Load local .csv
            <input type="file" accept=".csv,text/csv" class="mt-file-input" id="mt-custom-file">
          </label>
        </div>
        <p class="mt-lesson">Use invented data. Links share the checks and open row. Reports include results. Neither includes your text or file name. If you edit or load data, the link skips #9 and the score may change. Load the fictional rows to share a repeatable example.</p>
        <button type="button" class="mt-preset-btn" id="mt-example">Load fictional rows</button>
        <textarea class="mt-custom-area" autocomplete="off" id="mt-custom-csv" spellcheck="false" aria-label="Custom rectangular CSV input"></textarea>
        <p class="mt-lesson" id="mt-custom-result" aria-live="polite"></p>
        <p class="mt-custom-err" id="mt-custom-err" hidden aria-live="polite"></p>
      </div>
    </div>

    <div class="mt-matrix-card">
      <div class="mt-panel-head">
        <span class="mt-panel-title">Results by check (select a row or cell)</span>
        <span class="mt-panel-sub">Independent strict RFC-4180 parser</span>
      </div>
      <div class="mt-matrix-nav">
        <button type="button" class="mt-preset-btn" data-matrix-start aria-controls="mt-matrix-svg">← Verdicts</button>
        <button type="button" class="mt-preset-btn" data-matrix-shift="-1" aria-controls="mt-matrix-svg">← Previous</button>
        <button type="button" class="mt-preset-btn" data-matrix-shift="1" aria-controls="mt-matrix-svg">Next →</button>
      </div>
      <div class="mt-svg-scroll" tabindex="0" role="region" aria-label="Scroll for checks 1 to 10">
        <svg id="mt-matrix-svg" class="mt-matrix-svg" role="group" aria-label="Results by check"></svg>
      </div>
      <div class="mt-matrix-legend" aria-hidden="true">
        <span><span class="mt-pill mt-pill--good">OK</span> Valid reference passed check</span>
        <span><span class="mt-pill mt-pill--good">KILL</span> Mutant caught by valid check</span>
        <span><span class="mt-pill mt-pill--danger">PASS</span> Mutant survived check</span>
        <span><span class="mt-pill mt-pill--warn">EXCL</span> Excluded brittle assertion</span>
        <span><span class="mt-pill mt-pill--danger">FP!</span> Valid Ref A/B rejected</span>
        <span><strong>SMK</strong> = baseline smoke test</span>
      </div>
    </div>
  </div>

  <div class="mt-inspector-card" id="mt-inspector" aria-live="polite"></div>

  <p class="mt-lesson" id="mt-privacy" aria-live="polite"></p>
  <div class="li-toolbar" role="toolbar" aria-label="Experiment sharing and evidence export" style="margin-top: 1rem;">
    <div class="li-toolbar-group">
      <span class="li-toolbar-label">Share &amp; Export</span>
      <button type="button" class="li-btn li-btn--primary" id="mt-share-btn">Copy Shareable Link</button>
      <button type="button" class="li-btn" id="mt-reset-btn">Reset Defaults</button>
    </div>
    <div class="li-toolbar-group">
      <button type="button" class="li-btn" id="mt-export-md">Copy Markdown</button>
      <button type="button" class="li-btn" id="mt-export-json">Export JSON</button>
      <button type="button" class="li-btn" id="mt-export-csv">Export CSV</button>
      <span class="li-status" id="mt-toolbar-status" aria-live="polite"></span>
    </div>
  </div>

</div>

With only check #7 added, **1/8** means you caught the missing order. Seven other faults slipped through.

<noscript markdown="1">
<div class="admonition info">
<p class="admonition-title">Static Reference Matrix (JavaScript Disabled)</p>
<p>Every mutant below passes a naive <code>id,value</code> header and row-count check while failing its targeted semantic assertion. Assertion #10 (Exact bytes) rejects valid Reference B and is excluded as a brittle false positive.</p>
</div>

| Code | Mutant | Injected Defect | Targeted Semantic Assertion | Naive Smoke |
| :--- | :--- | :--- | :--- | :--- |
| **M1** | Comma leak | Skips quoting comma-only triggers | #1 `a,b` stays in one cell | Survived |
| **M2** | First escape | Doubles only the first `"` instead of all | #2 `a"b"c` survives round-trip | Survived |
| **M3** | Newline fold | Normalizes embedded `\r\n` to `\n` | #3 `a\r\nb` preserves both bytes | Survived |
| **M4** | Tail drop | Omits trailing empty field | #4 `7,` keeps 2 cells (`"7"`, `""`) | Survived |
| **M5** | Numeric ID | Casts digit strings to integers (`"007"` → `"7"`) | #5 `007` stays string `"007"` | Survived |
| **M6** | Silent trim | Strips surrounding spaces (`" x "` → `"x"`) | #6 ` x ` preserves both spaces | Survived |
| **M7** | Key collision | Maps rows by `id`, dropping earlier duplicates | #7 `(7,a),(7,b)` survive in order | Survived |
| **M8** | Unicode drift | Applies NFC normalization to decomposed text | #8 `e\u0301` stays decomposed | Survived |
</noscript>


---

## When can different files both be correct? { #brittleness }

If the requirement is to preserve values and row order, a test that demands identical bytes can reject a valid file. Try **Brittle Byte-Matcher** or enable **#10 Exact bytes**. Which quoting style does the test assume?

- **Reference A** writes `id,value\r\n1,alpha\r\n2,"a,b"\r\n`.
- **Reference B** writes `"id","value"\r\n"1","alpha"\r\n"2","a,b"\r\n`.

Both outputs parse to the exact same `[["id","value"], ["1","alpha"], ["2","a,b"]]` matrix under strict RFC-4180. Yet an `Exact bytes` snapshot test fails Reference B immediately. In real repositories, and especially when AI agents write both the implementation and the tests in the same session, byte-locked snapshots create two opposite hazards:

1. **False positives on valid refactors:** Switching libraries, quoting policy, or JSON key ordering breaks CI even though behavior is identical.
2. **Correlated blind spots:** If the test only mirrors how the author happened to format one happy path, it can fail valid alternatives while still letting silent data corruption slip through.

For this exporter, use an independent parser to check cell counts, exact strings, encoding and order. Test both valid quoting styles.

**Would spaces matter?** A reader accepts both `[1,2]` and `[1, 2]` as the same list. Would you accept the second file as an exact copy of a signed original?

??? tip "Check your answer"
    Compare the parsed values for the list. For a signature covering the original bytes, preserve every byte, including spaces. Inside a CSV value, even a space can change the data. Try #6.

---

## Which faults can pass the basic test? { #survivors }

A test can only expose a fault if its input triggers it and the test checks the result. All eight faulty copies (`M1` through `M8`) pass the basic header and row count check on `1,ok`. Choose **Naive Green CI (0/8)** or switch on **Prediction Mode**. Add checks one at a time and see which errors would reach users.

- **Silent data loss (`M4`, `M7`):** Trailing empty fields vanish and duplicate keys overwrite earlier rows without throwing an exception.
- **Silent type or encoding drift (`M5`, `M6`, `M8`):** Leading zeros in postal codes or IDs (`"007"`), significant whitespace (`" x "`), and decomposed Unicode (`e\u0301`) mutate silently unless assertions check strict string identity.
- **Corrupted downstream consumers (`M1`, `M2`, `M3`):** Unquoted commas shift columns, partially escaped quotes break strict parsers, and folded CRLFs alter checksums inside multiline fields.

In both **classroom grading** and **AI-assisted engineering**, "all tests pass" is only meaningful when paired with the question: ***which concrete faults would have made this suite turn red?*** Counting surviving mutants turns vague confidence into a falsifiable score.

## Further Reading

Your test missed a row because its example had only one identifier. [See how two checks can share that blind spot](../prompts/correlated-verifier-problem.md).

- [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md): why correlated self-verification produces false greens.
- [Context-Burn & Quota Simulator](context-burn-simulator.md): measuring verification and consultation cost.

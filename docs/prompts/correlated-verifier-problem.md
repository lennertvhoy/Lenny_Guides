---
title: The Correlated Verifier Problem
description: Why independent-looking checks still agree on the wrong answer, covering local-vs-delivered release drift, shared mock assumptions, and narrative anchoring, with plain-file guardrails.
lang: en
---

# The Correlated Verifier Problem

Two green checks do not double your confidence if both checks inherit the same blind spot.

When a test suite mirrors the author's assumptions, a release scan checks the wrong directory, or a second reviewer reads the builder's explanation before opening the diff, green results create false certainty.

!!! info "Read and experiment in your browser"
    You can compare the study results and [try the testing lab](../interactive/mutation-testing-lab.md) without installing anything. Only the optional command examples use Git, Bash, `diff` and Python 3 on Linux, macOS or Windows with the Windows Subsystem for Linux (WSL).

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/correlated-verifier.mp3"
  data-key="lg-correlated-verifier"
  data-title="Why Green Tests Still Ship Bugs"
  data-duration="277.9"
  data-chapters='[{"title":"Testing the Local Tree Instead of What Ships","start":0.0,"end":97.58},{"title":"Shared Mocks and Happy-Path Blind Spots","start":97.58,"end":190.86},{"title":"Narrative Anchoring and Zero-History Verification","start":190.86,"end":277.9}]'>
  <p class="lvh-audio-fallback">Audio companion: <a href="/Lenny_Guides/assets/audio/correlated-verifier.mp3">Download MP3</a> (enable JavaScript for chapter controls).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Read full audio transcript</summary>
  <h4>Testing the Local Tree Instead of What Ships</h4>
  <p>If your unit tests pass and your secret scanner reports zero findings, is your public release safe to publish? Not if both checks inspected your local working directory instead of what users actually clone.</p>
  <p>Two green checks do not double your confidence when both share the same blind spot. During a real public-release pass, unit tests passed and a working-tree secret scan returned zero findings. An independent audit looked outside the working tree and caught three gaps immediately. First, older commits in Git history still carried private email addresses and internal author metadata. Second, local commits sat ahead of the remote branch, so a fresh clone lacked the audited files. Third, an untracked scratch file sat in the directory, invisible to Git diff yet silently imported by local tests.</p>
  <p>The guardrail is plain: build a tab-separated manifest of every tracked file path and its SHA-256 hash, clone the remote branch into an empty temporary directory, recompute the manifest there, diff both files, and inspect commit authors across the full history. Withhold one commit and drop an untracked helper file, and local tests stay green while the fresh-clone check fails immediately.</p>
  <p>Takeaway: never certify a release from your working tree. Verify the commit history and file hashes inside a fresh remote clone.</p>
  <h4>Shared Mocks and Happy-Path Blind Spots</h4>
  <p>Why do unit tests written right beside new code miss obvious format bugs when real consumers read the output? Because the code and the tests inherited the same mental shortcut.</p>
  <p>Consider a CSV exporter whose contract requires UTF-8, comma delimiters, carriage-return line-feed endings, preserved leading zeros like zero zero seven, and preserved spaces. When one author or agent writes both the exporter and mock-backed tests in one sitting, both tend to test clean strings like one and alpha, or check that a mocked write call fired twice. Inject one bug: skip quoting a field whose only special character is a comma. Mocked tests stay one hundred percent green, while a real RFC-4180 parser splits that field into three columns instead of two and shifts every later column right.</p>
  <p>Break that correlation by storing adversarial test cases in an independently authored tab-separated file so the fixture format cannot share CSV quoting bugs. Run the real exporter with no mocks, parse raw bytes through an independent strict parser, and verify that both a minimal-quoting and an always-quoted valid reference exporter pass the exact same suite.</p>
  <p>Takeaway: test real output through an independent parser against adversarial inputs, and ensure your tests accept valid alternate implementations.</p>
  <h4>Narrative Anchoring and Zero-History Verification</h4>
  <p>Why can a careful reviewer inspect every line an author highlighted and still approve a regression? Because reading the fixer&#x27;s summary anchors your eyes to the fixer&#x27;s story.</p>
  <p>In overnight audits of one hundred forty-two claims across twelve sessions, same-session builders cited stale stdout to report a dead background process as still running. Likewise, if a refactor accidentally calls strip and trims significant spaces, a reviewer reading the author&#x27;s explanation in the same thread checks the highlighted lines, sees green tests, and approves it.</p>
  <p>Enforce information isolation with two plain files. The builder writes a short claim file holding only falsifiable assertions, artifact paths, and commands to run, with zero storytelling. A fresh verifier with zero conversation history receives only that claim file plus the raw diff and source files, runs commands itself, probes at least one boundary case, and writes a challenge report with confirmed, wrong, or not proven verdicts plus unchecked gaps.</p>
  <p>Takeaway: skip this for a private typo fix, but before public releases, format boundaries, or after two failed debugging attempts, strip out the builder&#x27;s story and verify raw artifacts blind.</p>
</details>

I ran **316 trials** in [StatePort](https://lennertvhoy.github.io/StatePort-Site/), a local app that lets an agent work on files. I kept some tests outside the agent’s workspace. In **36 of 138 valid cloud runs**, every visible test passed but a hidden check failed.

The split matters. It happened in 31 of 34 runs on study tasks and 5 of 104 on software project tasks. These figures apply to the tasks tested. They cannot establish why each check failed or predict the risk for your project. The [benchmark paper](https://lennertvhoy.github.io/StatePort-Site/papers/stateport-empirical-benchmark-v1.0.html) reports local repair attempts separately.

!!! tip "Test this live in your browser"
    To see a test suite stay 100% green while missing real bugs, or reject a valid alternate implementation because it asserts exact bytes, open **[Would Your Tests Catch This?](../interactive/mutation-testing-lab.md)**.

---

## Summary Matrix: Three Correlation Traps

| Correlation trap | What stays blind | Plain-file guardrail | Fault-injection retest |
|---|---|---|---|
| [1. Local tree mistaken for delivered artifact](#delivery) | Unpushed commits, commit metadata, untracked temp files | `release-manifest.tsv` (**TSV**, tab-separated values, listing paths + **SHA-256**, Secure Hash Algorithm 256-bit, hashes) vs. fresh remote checkout | Withhold a commit and plant an untracked dependency |
| [2. Mocks mirror implementation assumptions](#mocks) | Real serialization/quoting edge cases shared by code and mock | `consumer-cases.tsv` (independently authored inputs + expected outputs) | Inject a comma-quoting defect into the real CSV exporter |
| [3. Same-session reviewer inherits fixer's narrative](#anchoring) | Unmentioned regressions outside the author's framing | `claim.md` + raw artifact handed to a zero-history verifier writing `challenge.md` | Plant an undisclosed regression alongside an unrelated fix |

!!! note "Quick Independence Sanity Math"
    Suppose your primary test suite misses **20%** of subtle edge-case bugs, and a truly independent second check misses **10%**. If their blind spots are uncorrelated, the probability that both miss the same bug is `20% x 10% = 2%`. Now suppose both checks share a **5%** blind spot (for example, both test the local working directory instead of a fresh clone, or both reuse the same mock fixture). Even if the second check were 100% accurate everywhere else, the combined miss rate can never drop below that **5%** shared floor, more than double the independent **2%** rate.

---

## 1. Local Tree Mistaken for the Delivered Artifact { #delivery }

*Observed shipping incident (anonymized from a public release audit), paired with a fault-injection retest.*

A green local test suite and a clean working-tree secret scan do not prove that the artifact a remote consumer clones is clean, complete, or identical to what you tested.

During a public-release preparation pass, two local checks ran green on the staged working tree: every unit test passed and a regex/secret scan returned **0 findings**. An independent red-team audit refused to trust the working-tree report and inspected three boundaries the local checks had skipped:

- **Full commit history (`git log --all`):** Unpushed historical commits still carried private email addresses and internal author metadata absent from the current working tree.
- **Branch/remote divergence (`origin/main..HEAD`):** Local commits sat ahead of the tracked remote ref, so a fresh clone did not even contain the audited files.
- **Untracked temp files:** Stray scratch modules sat in the working directory, invisible to `git diff` yet silently importable by local tests.

Both local checks had passed only because both inspected the same incomplete boundary: the author's current working directory.

### Plain-File Guardrail: `release-manifest.tsv` Against a Fresh Clone

**Optional exercise.** Start in the root of a trusted Python repository. This example compares your local commit with the `main` branch on `origin` and runs the clone’s tests. It assumes ordinary files, no submodules and a test suite that needs only the Python standard library and `pytest`. Python’s `venv` module, pip and internet access are required. If the project has other dependencies, install them in the temporary environment before running the tests.

The manifest lists a fingerprint for each file Git tracks. A matching list says nothing about files Git ignores. That is why the last step runs the tests again in the clone.

<!-- check-procedure -->
- **Check:** Run the block in Bash. Review the author and committer names and email addresses locally.
- **Expected:** The commit IDs match, `diff` prints nothing, all tests pass, and the identities are approved for publication.
- **If different:** Investigate before releasing. A commit mismatch, file difference or test failure returns a nonzero exit status. Reviewing the identities is a separate manual check.

```bash
(
  set -euo pipefail
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT
  remote="$(git remote get-url origin)"
  expected="$(git rev-parse HEAD)"
  git clone --single-branch --branch main "$remote" "$tmp/release"
  actual="$(git -C "$tmp/release" rev-parse HEAD)"

  manifest() {
    python3 - <<'PYTHON'
import hashlib, os, subprocess

print("sha256\tpath")
paths = subprocess.check_output(["git", "ls-files", "-z"])
for path in sorted(paths.split(b"\0")):
    if path:
        with open(path, "rb") as source:
            print(hashlib.sha256(source.read()).hexdigest(), os.fsdecode(path), sep="\t")
PYTHON
  }

  manifest > "$tmp/release-manifest.tsv"
  cd "$tmp/release"
  manifest > "$tmp/clone.tsv"
  git log --all --format='%H | %an <%ae> | %cn <%ce>'

  result=0
  if [[ "$expected" != "$actual" ]]; then
    printf 'HEAD: %s\norigin/main: %s\n' "$expected" "$actual" >&2
    result=1
  fi
  diff -u "$tmp/release-manifest.tsv" "$tmp/clone.tsv" || result=1

  unset PYTHONPATH
  python3 -m venv "$tmp/env"
  "$tmp/env/bin/python" -m pip install pytest
  "$tmp/env/bin/python" -m pytest -q || result=1
  exit "$result"
)
```

**Fault injection** (<span class="ev-badge ev-reproduced">Reproduced · 2026-12-13</span>). Keep a local commit that changes a tracked file off the remote. The commit IDs and manifests differ even if the tests pass. Now try a separate case with matching commits. A tracked test imports `helper_local.py`, which exists only as an untracked local file. Both manifests omit it. Local tests pass, but running `pytest` inside the clone raises `ModuleNotFoundError`.

*What it still cannot prove:* Downstream **CDN** (Content Delivery Network) or registry caches, or OS library differences on consumer machines.

---

## 2. Shared Mock and Assumption Correlation { #mocks }

*Illustrative fault injection based on the **RFC-4180** (the standard CSV formatting specification) CSV exporter contract in [Would Your Tests Catch This?](../interactive/mutation-testing-lab.md).*

Unit tests written in the same sitting as the implementation, or built on mocks sharing the same mental model, stay green while real downstream consumers break quietly.

Consider a minimal CSV exporter contract: UTF-8, comma delimiter, `id,value` header, **`CRLF`** (Carriage Return + Line Feed, `\r\n`) terminators, strict string preservation (`"007"` stays `"007"`), and duplicate IDs preserved in order. When one developer or agent writes both the exporter and mock-backed unit tests together, both routinely share shortcuts (such as splitting lines on `,` or testing only alphanumeric rows like `1,alpha`).

Inject a single quoting bug (skip quoting fields whose only special character is a comma):

- Mock tests checking `"write() called twice"` or happy-path rows stay **100% green**.
- A real RFC-4180 consumer reading `id="1", value="a,b"` parses **three columns** (`["1", "a", "b"]`) instead of two and shifts every later field right.

### Plain-File Guardrail: Independent `consumer-cases.tsv` + Strict Parser

Decouple the test oracle from the exporter:

1. Maintain **`consumer-cases.tsv`**: an independently authored table of adversarial inputs and exact expected logical cells (stored as TSV so the fixture format cannot share CSV quoting bugs with the code under test).
2. Parse raw exporter bytes through an **independent strict CSV parser** and compare logical cells rather than asserting one byte-exact quoting style.

```tsv
# consumer-cases.tsv (test runner decodes literal \r and \n escapes before calling the exporter)
case_id	input_id	input_value	expected_col_0	expected_col_1
comma_only	1	a,b	1	a,b
embedded_quotes	2	a"b"c	2	a"b"c
crlf_inside	3	a\r\nb	3	a\r\nb
leading_zero_id	007	agent	007	agent
trailing_empty	7		7	
whitespace_keep	8	 x 	8	 x 
```

<!-- check-procedure -->
- **Check:** Run the real exporter (no mocks) over `consumer-cases.tsv`, parse the produced bytes with an independent strict RFC-4180 parser, and verify both minimal-quoting and always-quoted valid reference exporters pass the exact same suite.
- **Expected:** Both compliant reference exporters pass (`0` false positives), and any single-defect mutant fails on the exact case violating the consumer contract.
- **If different:** If the always-quoted valid exporter fails, your test asserts formatting bytes instead of consumer semantics (see [brittle tests](../interactive/mutation-testing-lab.md#brittleness)). If a mutant survives, add the missing adversarial case to `consumer-cases.tsv`.

**Fault-injection check** (<span class="ev-badge ev-reproduced">Reproduced · 2026-12-13</span>): Re-injecting the comma-quoting defect returns `["1", "a", "b"]` (3 cells) instead of `["1", "a,b"]` (2 cells), failing immediately on `comma_only` while both valid references pass.

*What it still cannot prove:* Unmodeled quirks in third-party spreadsheet apps (such as Excel formula injection or date reformatting) or streaming memory limits on multi-gigabyte exports.

### Test the Test Runner First { #test-runner-check }

A green `0 failed` report is worthless if the runner never discovered or executed your test files. A classic silent mismatch happens when a repository switches to `pytest`-style plain functions (`def test_quoting(): assert ...`) while a Continuous Integration (CI) script or agent still invokes `python3 -m unittest discover`. Because `unittest` only executes methods inside `unittest.TestCase` subclasses, it exits `0` with `Ran 0 tests` and reports a clean pass.

Before trusting a new or refactored suite, plant one deliberately failing assertion (`assert False, "runner-check"`), run the exact test command from your build script, confirm it fails loudly with a non-zero exit code, and then revert the planted line.

<!-- check-procedure -->
- **Check:** Plant one temporary failing assertion inside a test file you expect to run, execute the exact test command used in CI or your verification script, and inspect both the exit code and the reported test count.
- **Expected:** The runner exits non-zero, names the exact file and test function containing the planted assertion, and reports a non-zero count of executed tests.
- **If different:** If the command exits `0` or reports `Ran 0 tests`, fix the framework mismatch, filename glob, or working directory before trusting any green result from that suite.

---

## 3. Same-Session Reviewer Inheriting the Fixer's Narrative { #anchoring }

*Observed across 12 overnight sessions (`142` claims audited, <span class="ev-badge ev-measured">Measured · 2026-12-13</span>), paired with a fault-injection retest.*

A reviewer (human or AI) who reads the builder's summary inside the same thread inherits the builder's framing and routinely misses unmentioned bugs or stale status claims. In real overnight audits, same-session builders cited stale turn-14 stdout to claim a dead background process was `"Still running"` until an artifact-only verifier checked systemd directly (see the full claim ledger in [Seven Real AI Agent Failure Modes](agent-failure-modes.md#hooks)).

Plant a subtle, undisclosed regression (such as an accidental `.strip()` trimming significant spaces) during an unrelated refactor, and write a plausible summary focused on the intended fix. A same-session reviewer checks the lines the fixer highlighted, sees green unit tests, and approves it.

### Plain-File Guardrail: `claim.md` Handed to a Zero-History Verifier

Enforce information isolation with two plain files:

1. The builder writes **`claim.md`** containing *only* falsifiable assertions, artifact paths, and commands to run (zero persuasive prose or debugging narrative).
2. A **zero-history fresh verifier** receives only `claim.md` plus the raw repository, diff, and logs, and writes **`challenge.md`** with freshly executed commands, verdicts (`CONFIRMED`, `WRONG`, or `NOT PROVEN`), and unchecked gaps.

```markdown
<!-- claim.md (falsifiable assertions only, no story) -->
# Verification Claim
- Target: working tree diff on `src/exporter.py`
- Claims:
  1. Comma-only values remain in a single CSV cell under strict RFC-4180 parsing.
  2. Leading/trailing spaces in `value` are preserved byte-for-byte.
- Artifacts: `src/exporter.py`, `tests/consumer-cases.tsv`
- Suggested command: `python3 -m unittest tests/test_exporter.py`
```

```markdown
<!-- challenge.md (zero-history verifier output) -->
# Independent Challenge Report
- Input received: `claim.md`, `git diff`, `src/exporter.py`, `tests/consumer-cases.tsv`
- Builder chat history seen: NONE
- Checks executed:
  1. `python3 -m unittest tests/test_exporter.py` -> 6 passed
  2. Added adversarial check for `" x "` -> FAILED: observed `"x"` (line 42 `.strip()`)
- Verdict: WRONG (Claim #2 falsified; undisclosed `.strip()` regression in `src/exporter.py:42`)
- Unchecked gaps: non-ASCII combining marks (`e\u0301`) not yet tested on Windows CRLF reader.
```

<!-- check-procedure -->
- **Check:** Hand `claim.md` plus the raw diff/artifacts to a fresh verifier session with zero shared chat history and inspect `challenge.md`.
- **Expected:** `challenge.md` cites freshly executed command outputs, tests at least one boundary outside the builder's happy path, and lists explicit unchecked gaps.
- **If different:** Reject rubber-stamp approvals ("looks good based on the summary") and rerun verification with the builder transcript stripped out completely.

**Fault-injection check** (<span class="ev-badge ev-reproduced">Reproduced · 2026-12-13</span>): Under the planted `.strip()` regression, the same-session reviewer missed the change outside the highlighted lines; the zero-history verifier inspected the full diff, tested `" x "`, and recorded `WRONG` with the exact offending line.

*What it still cannot prove:* Shared model-family priors when builder and verifier use the same **LLM** (large language model), or whether `claim.md` matches what human users actually need.

!!! warning "Watch Out for Reassuring Inline Code Comments"
    Stripping the builder's chat summary is not enough if the builder left reassuring comments inside the diff itself (for example, `// verified race-free` or `# safe: validated upstream`). Even a zero-history reviewer treats authoritative inline comments as anchors and skips checking the surrounding lines. Instruct blind reviewers to treat explanatory comments in the diff as unverified claims to falsify, not as evidence.

---

## When to Pay for Uncorrelated Verification

Skip fresh clones and zero-history verifiers for a typo fix in private notes. Pay the two-minute isolation cost whenever a false green costs more than the check:

- Before any public push, release tag, or student/client handoff (`release-manifest.tsv`).
- Whenever a serializer, parser, or migration crosses a process or format boundary (`consumer-cases.tsv`).
- After two failed fix attempts in one session or any overnight autonomous run (`claim.md` → `challenge.md`).

## Copy-Paste Prompt Templates

Replace the text inside `[square brackets]` with your own paths, commands, and diffs before pasting (adapted from Chapter 4 of [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch4)).

### Test Runner & Mutation Check

*(Compact variant; see [Copy-Paste Prompt Patterns #18](prompt-patterns.md#18-test-runner-mutation-check) for the full parameterized template.)*

```text
Before telling me the tests pass for [target code file], prove the test runner and assertions actually catch bugs:
1. Run [exact test command] and show the raw command, exit code, and test count.
2. Temporarily plant one failing assertion in [target test file], re-run [exact test command] to prove it exits non-zero, then revert that line.
3. Temporarily inject one realistic single-line bug into [target code file] (for example, skipping a boundary check or quoting rule), run [exact test command] to confirm at least one test fails, then revert the injected bug.
4. Report the exact output of all three runs. Do not summarize away failures.
```

### Blind Raw-Diff Code Review

*(Compact variant; see [Copy-Paste Prompt Patterns #19](prompt-patterns.md#19-blind-raw-diff-code-review) for the full parameterized template.)*

```text
Review this change with zero prior context. I am giving you only the claim list, the raw `git diff`, and the files it touches ([changed file paths]).
1. Ignore any reassuring inline comments inside the diff (such as "safe" or "verified race-free"); treat comments as unverified claims.
2. Run [verification command] yourself and inspect raw stdout and exit codes.
3. Probe at least one boundary case outside the happy path (empty input, special characters, concurrency, or missing files).
4. Write a short challenge report with a verdict per claim (`CONFIRMED`, `WRONG`, or `NOT PROVEN`), exact file:line citations for any defect, and a list of unchecked gaps.
Raw git diff:
[paste raw git diff]
```

## Further Reading

[What the hidden tests caught](https://lennertvhoy.github.io/field-notes/harness-benchmark/) follows one experiment from the agent’s answer to the independent check.

- [Would Your Tests Catch This?](../interactive/mutation-testing-lab.md): browser lab reproducing all 8 CSV mutants and false-positive detection.
- [Diagnose a Problem](../diagnostics/index.md): symptom-first index mapping 19 failures to their first check.
- [Seven Real AI Agent Failure Modes](agent-failure-modes.md): blind-verifier ledger and `0/3 → 3/3` host-hook measurements.
- [Secret Hygiene & Exports](../safety/secret-hygiene-and-exports.md): fail-closed export rules and history-clean release checks.
- [Wave Orchestration](../workflows/wave-orchestration.md): separating writers from independent artifact-only verifiers.
- [Governing AI Agents: Chapter 4](https://lennertvhoy.github.io/governing-ai-agents/#ch4): full verification handbook and prompt library.

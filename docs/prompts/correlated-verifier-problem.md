---
title: The Correlated Verifier Problem
description: Why independent-looking checks still agree on the wrong answer, covering local-vs-delivered release drift, shared mock assumptions, and narrative anchoring, with plain-file guardrails.
lang: en
---

# The Correlated Verifier Problem

Two green checks do not double your confidence if both checks inherit the same blind spot.

When a test suite mirrors the author's assumptions, a release scan checks the wrong directory, or a second reviewer reads the builder's explanation before opening the diff, green results create false certainty.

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

Below are three recurring ways green checks mislead you: one **artifact-boundary mismatch** (from a real public release audit) and two **correlated-verification traps** (shared mock assumptions and same-session narrative anchoring), each paired with a plain-file guardrail. Observed incidents and fault-injection retests are labeled separately.

!!! tip "Test this live in your browser"
    To see a test suite stay 100% green while missing real bugs, or reject a valid alternate implementation because it asserts exact bytes, open **[Would Your Tests Catch This?](../interactive/mutation-testing-lab.md)**.

---

## Summary Matrix: Three Correlation Traps

| Correlation trap | What stays blind | Plain-file guardrail | Fault-injection retest |
|---|---|---|---|
| [1. Local tree mistaken for delivered artifact](#delivery) | Unpushed commits, commit metadata, untracked temp files | `release-manifest.tsv` (paths + SHA-256) vs. fresh remote checkout | Withhold a commit and plant an untracked dependency |
| [2. Mocks mirror implementation assumptions](#mocks) | Real serialization/quoting edge cases shared by code and mock | `consumer-cases.tsv` (independently authored inputs + expected outputs) | Inject a comma-quoting defect into the real CSV exporter |
| [3. Same-session reviewer inherits fixer's narrative](#anchoring) | Unmentioned regressions outside the author's framing | `claim.md` + raw artifact handed to a zero-history verifier writing `challenge.md` | Plant an undisclosed regression alongside an unrelated fix |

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

Compare a deterministic SHA-256 manifest (`release-manifest.tsv`) against a **fresh clone of the remote ref**:

```tsv
# release-manifest.tsv (sha256 and path; drop bytes or compute consistently with sha256sum)
sha256	path
8e41c7b902f4d1a0b7e63c21f5a8d4e9c01b23a4f5e6d7c8b9a0f1e2d3c4b5a6	README.md
4b92a1e0c8d7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1	LICENSE
1f0e2d3c4b5a69788796a5b4c3d2e1f00f1e2d3c4b5a69788796a5b4c3d2e1f0	src/exporter.py
```

<!-- check-procedure -->
- **Check:** Clone the target remote ref into an empty temp directory (`git clone --single-branch --branch main <remote-url> "$TMP_CLONE"`), verify `git rev-parse HEAD` matches the expected release SHA, inspect `git log --all --format='%an <%ae> | %cn <%ce>'`, and diff the expected manifest against the fresh clone.
- **Expected:** Zero `origin/main..HEAD` drift, zero untracked runtime dependencies, only approved public commit identities across `git log --all`, and an exact match on the manifest.
- **If different:** Block the release immediately, export cleanly into a clean history or branch, push the audited tree, and rerun the fresh-clone check.

```bash
# Direct sha256sum output preserves filenames with spaces safely (unlike awk column splitting)
git ls-files -z | sort -z | xargs -0 sha256sum > /tmp/expected-manifest.sha256

TMP_CLONE="$(mktemp -d)"
trap 'rm -rf "$TMP_CLONE"' EXIT
git clone --single-branch --branch main "$REMOTE_URL" "$TMP_CLONE"
(cd "$TMP_CLONE" && git ls-files -z | sort -z | xargs -0 sha256sum) > /tmp/remote-manifest.sha256

diff -u /tmp/expected-manifest.sha256 /tmp/remote-manifest.sha256
git -C "$TMP_CLONE" log --all --format='%H | %an <%ae> | %cn <%ce>'
```

**Fault-injection check** (<span class="ev-badge ev-reproduced">Reproduced · 2026-12-13</span>): Withholding one local commit and dropping an untracked `helper_local.py` imported by tests leaves local `pytest` green, while the fresh-clone check fails immediately on both the missing file hash and `ModuleNotFoundError`.

*What it still cannot prove:* Downstream CDN or registry caches, or OS library differences on consumer machines.

---

## 2. Shared Mock and Assumption Correlation { #mocks }

*Illustrative fault injection based on the RFC-4180 CSV exporter contract in [Would Your Tests Catch This?](../interactive/mutation-testing-lab.md).*

Unit tests written in the same sitting as the implementation, or built on mocks sharing the same mental model, stay green while real downstream consumers break quietly.

Consider a minimal CSV exporter contract: UTF-8, comma delimiter, `id,value` header, `CRLF` terminators, strict string preservation (`"007"` stays `"007"`), and duplicate IDs preserved in order. When one developer or agent writes both the exporter and mock-backed unit tests together, both routinely share shortcuts (such as splitting lines on `,` or testing only alphanumeric rows like `1,alpha`).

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

*What it still cannot prove:* Shared model-family priors when builder and verifier use the same LLM, or whether `claim.md` matches what human users actually need.

---

## When to Pay for Uncorrelated Verification

Skip fresh clones and zero-history verifiers for a typo fix in private notes. Pay the two-minute isolation cost whenever a false green costs more than the check:

- Before any public push, release tag, or student/client handoff (`release-manifest.tsv`).
- Whenever a serializer, parser, or migration crosses a process or format boundary (`consumer-cases.tsv`).
- After two failed fix attempts in one session or any overnight autonomous run (`claim.md` → `challenge.md`).

## Further Reading

- [Would Your Tests Catch This?](../interactive/mutation-testing-lab.md): browser lab reproducing all 8 CSV mutants and false-positive detection.
- [Diagnose a Problem](../diagnostics/index.md): symptom-first index mapping 11 failures to their first check.
- [Seven Real AI Agent Failure Modes](agent-failure-modes.md): blind-verifier ledger and `0/3 → 3/3` host-hook measurements.
- [Secret Hygiene & Exports](../safety/secret-hygiene-and-exports.md): fail-closed export rules and history-clean release checks.
- [Wave Orchestration](../workflows/wave-orchestration.md): separating writers from independent artifact-only verifiers.

---
title: The Correlated Verifier Problem
description: Field postmortem on why independent-looking checks still agree on the wrong answer—covering local-vs-delivered release drift, shared mock assumptions, and narrative anchoring, with plain-file guardrails.
lang: en
translation_key: correlated-verifier-problem
---

# The Correlated Verifier Problem

Two green checks do not double your confidence if both checks inherit the same blind spot.

When a test suite mirrors the author's assumptions, a release scan reads only the working tree, or a second reviewer reads the builder's explanation before opening the diff, you do not have independent verification—you have **correlated verification**. Both checks fail in the exact same places and pass together with false certainty.

This postmortem leads with a real anonymized release-shipping incident and then walks through three distinct correlation failure modes using one strict evidence-first structure: **Claim → Evidence → Counterexample → Intervention → Retest → Remaining uncertainty**. Observed incidents and illustrative fault injections are labeled separately throughout, and every claim carries its own ISO-dated evidence badge rather than borrowing authority from a page-wide label.

!!! tip "Test this live in your browser"
    Want to see how a test suite passes 100% while missing real defects—or rejects a valid alternate implementation because it asserts exact bytes? Open **[Would Your Tests Catch This?](../interactive/mutation-testing-lab.md)** and run your own assertions against 8 injected CSV exporter mutants.

---

## How to Read the Evidence Badges on This Page

Badges stay attached to individual claims so one measured run never lends false certainty to an untested rule of thumb:

- `Measured · YYYY-MM-DD` — backed by a recorded method and raw counts from real runs.
- `Reproduced · YYYY-MM-DD` — verified by an explicit rerun or deterministic fault injection.
- `Heuristic · YYYY-MM-DD` — practical engineering rule with an explicit boundary of where it applies.

---

## Summary Matrix: Three Correlation Traps & Their Plain-File Guardrails

| Correlation trap | What stays blind | Plain-file guardrail | Fault-injection retest |
|---|---|---|---|
| [1. Local history mistaken for delivered artifact](#delivery) | Unpushed commits, commit metadata, untracked temp files | `release-manifest.tsv` (paths + SHA-256) vs. fresh remote checkout & unpacked archive | Withhold a commit and plant an untracked dependency |
| [2. Mocks mirror implementation assumptions](#mocks) | Real serialization/quoting edge cases shared by code and mock | `consumer-cases.tsv` (independently authored inputs + expected outputs) | Inject a comma-quoting defect into the real CSV exporter |
| [3. Same-session reviewer inherits fixer's narrative](#anchoring) | Unmentioned regressions outside the author's framing | `claim.md` + raw artifact handed to a zero-history verifier writing `challenge.md` | Plant an undisclosed regression alongside an unrelated fix |

---

## 1. Local History and Working Tree Mistaken for the Delivered Artifact { #delivery }

**Status:** *Observed shipping incident* (anonymized from a multi-repository public release audit) paired with an *illustrative fault-injection retest*.

### Claim

<span class="ev-badge ev-reproduced">Reproduced · 2026-12-13</span> — A green local test suite and a clean working-tree scanner do not prove that the artifact a remote consumer receives is clean, complete, or identical to what you tested.

### Evidence

During an anonymized public-release preparation pass, two local checks ran green on the staged working tree:

1. Every unit test passed against the local directory.
2. A working-tree regex and secret scan returned **0 findings** across tracked source files.

Because both checks inspected the same local working tree rather than the full Git object graph and clean distribution boundary, the staged repository appeared ready to publish.

### Counterexample (Observed Shipping Incident)

An independent red-team audit refused to trust the working-tree report and instead inspected three boundaries the local checks had skipped:

- **Full commit history (`git log --all`):** Unpushed historical commits carried private email addresses and internal agent author metadata (`dev@example.org`-style non-public identities) that no longer appeared anywhere in the current working tree.
- **Branch/remote divergence (`origin/main..HEAD`):** Local commits existed ahead of the tracked remote ref, meaning a fresh clone from the remote did not even contain the audited tree.
- **Untracked and ignored temporary files:** Stray build artifacts and scratch metadata sat inside the working directory, invisible to `git diff` yet silently available to local test imports.

Both local checks had passed solely because they shared the same incomplete scope: *the current working directory on the author's machine*.

### Intervention

Replace "green on my machine" with a plain-file **`release-manifest.tsv`** compared against a **fresh clone of the remote ref** and the **unpacked release artifact**:

```tsv
# release-manifest.tsv (generated from intended clean export; tab-separated)
path	sha256	bytes
README.md	8e41c7b902f4d1a0b7e63c21f5a8d4e9c01b23a4f5e6d7c8b9a0f1e2d3c4b5a6	3412
LICENSE	4b92a1e0c8d7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1	1074
src/exporter.py	1f0e2d3c4b5a69788796a5b4c3d2e1f00f1e2d3c4b5a69788796a5b4c3d2e1f0	4820
```

<!-- check-procedure -->
- **Check:** Clone the target remote ref into an empty temp directory (`git clone --single-branch --branch main <remote-url> "$TMP_CLONE"`), verify `git rev-parse HEAD` matches the expected release SHA, verify `git log --all --format='%an <%ae> | %cn <%ce>'` contains only approved public identities, and diff the generated `release-manifest.tsv` against the fresh clone and unpacked distribution tarball.
- **Expected:** Zero `origin/main..HEAD` drift, zero untracked runtime dependencies, zero unapproved commit identities across `git log --all`, and an exact byte-for-byte match on `release-manifest.tsv`.
- **If different:** Block the release immediately. Squash or export cleanly into an orphan release branch/directory, push the exact audited tree, and rerun the fresh-clone manifest check before announcing or tagging.

```bash
# Build manifest from intended release tree (sorted deterministically)
git ls-files -z | sort -z | xargs -0 sha256sum | awk '{print $2 "\t" $1}' > /tmp/expected-manifest.tsv

# Verify against a fresh clone of the actual remote ref
TMP_CLONE="$(mktemp -d)"
trap 'rm -rf "$TMP_CLONE"' EXIT
git clone --single-branch --branch main "$REMOTE_URL" "$TMP_CLONE"
(cd "$TMP_CLONE" && git ls-files -z | sort -z | xargs -0 sha256sum | awk '{print $2 "\t" $1}') > /tmp/remote-manifest.tsv

diff -u /tmp/expected-manifest.tsv /tmp/remote-manifest.tsv
git -C "$TMP_CLONE" log --all --format='%H | %an <%ae> | %cn <%ce>'
```

### Retest (Illustrative Fault Injection)

<span class="ev-badge ev-reproduced">Reproduced · 2026-12-13</span> — To verify the guardrail fails closed, inject two faults into a staging clone:

1. **Withhold one commit locally** (leave `HEAD` one commit ahead of `origin/main`).
2. **Drop an untracked helper file** (`helper_local.py`) into the working directory that a test imports implicitly.

Result: local `pytest` stays green because Python resolves `helper_local.py` from the working tree, while the fresh-clone check against `release-manifest.tsv` fails immediately on both the missing file hash and the `ModuleNotFoundError` in the clean checkout.

### Remaining Uncertainty

Matching `release-manifest.tsv` against a fresh clone proves **artifact identity** (what you tested is what consumers download) and **history hygiene**. It still cannot prove that:

- Downstream package registries, CDN caches, or CI deployment pipelines published the newest tag without stale caching.
- Runtime environments on consumer machines share the same OS libraries, locale settings, or file-permission defaults.

---

## 2. Shared Mock and Assumption Correlation { #mocks }

**Status:** *Illustrative fault injection* built on the exact RFC 4180 CSV exporter contract used in the [Mutation Testing Lab](../interactive/mutation-testing-lab.md).

### Claim

<span class="ev-badge ev-reproduced">Reproduced · 2026-12-13</span> — Unit tests written alongside an implementation—or built on mocks derived from the same mental model—pass cleanly while real downstream consumers silently break on malformed data.

### Evidence

Consider a minimal CSV exporter contract: UTF-8 encoding, comma delimiter, `id,value` header, `CRLF` record terminators, string preservation (`007` stays `"007"`), and duplicate IDs allowed.

When the same developer (or coding agent) writes both the exporter and a mock-backed unit test suite in one sitting, both routinely share the same shortcut—for example, splitting lines on `,` in tests or mocking the serializer output format as `"id,value\r\n"` without exercising embedded commas, quotes, or `CRLF` inside fields.

### Counterexample (Illustrative Fault Injection)

Inject a single quoting defect into the real exporter: **skip quoting fields whose only special character is a comma** (the *Comma leak* mutant in the lab).

- A mock-based test that checks `"exporter called write() with 2 rows"` or only tests alphanumeric fixtures (`id=1, value=alpha`) stays **100% green**.
- A real downstream CSV consumer reading `id="1", value="a,b"` parses **three columns** (`["1", "a", "b"]`) instead of two (`["1", "a,b"]`) and shifts every subsequent field right.

### Intervention

Decouple the test oracle from the exporter implementation with two plain-file rules:

1. Maintain **`consumer-cases.tsv`** — an independently authored table of adversarial inputs and exact expected logical cells (stored as tab-separated values with explicit escapes so the fixture format never shares CSV quoting bugs with the code under test).
2. Parse the exporter's raw byte output through an **independent strict CSV parser** and compare decoded matrices—never assert exact raw bytes of one quoting style unless the wire contract literally forbids RFC-valid alternatives (such as quoting every field).

```tsv
# consumer-cases.tsv (independently authored consumer expectations)
case_id	input_id	input_value	expected_col_0	expected_col_1
comma_only	1	a,b	1	a,b
embedded_quotes	2	a"b"c	2	a"b"c
crlf_inside	3	a\r\nb	3	a\r\nb
leading_zero_id	007	agent	007	agent
trailing_empty	7		7	
whitespace_keep	8	 x 	8	 x 
```

<!-- check-procedure -->
- **Check:** Run the real exporter (no mocks) over `consumer-cases.tsv`, parse the produced bytes with an independent strict RFC 4180 parser, and verify both Reference A (minimal quoting) and Reference B (always quote every field) pass the exact same suite.
- **Expected:** Both valid reference implementations pass all cases (`0` false positives), and any single-defect mutant fails on the exact case that violates the consumer contract.
- **If different:** If Reference B fails, your test is asserting literal formatting bytes instead of consumer semantics (see [why valid CSV fails brittle tests](../interactive/mutation-testing-lab.md#brittleness)). If a mutant survives, add the missing adversarial row to `consumer-cases.tsv`.

### Retest (Illustrative Fault Injection)

<span class="ev-badge ev-reproduced">Reproduced · 2026-12-13</span> — Re-inject the *Comma leak* defect against the real exporter while running `consumer-cases.tsv` through the independent parser:

- Expected row for `comma_only`: `["1", "a,b"]` (2 cells).
- Actual parsed row from mutated exporter: `["1", "a", "b"]` (3 cells).
- Result: caught immediately on case `comma_only`, while both clean references still pass.

*(Try killing all 8 CSV mutants yourself in [Would Your Tests Catch This?](../interactive/mutation-testing-lab.md#survivors).)*

### Remaining Uncertainty

An independent `consumer-cases.tsv` plus strict parser catches every modeled serialization defect, yet it still cannot establish:

- Unmodeled downstream quirks in third-party spreadsheets (for example, Excel formula injection on leading `=`, `+`, `-`, `@`, or auto-reformatting dates on import).
- Throughput, memory ceilings, or streaming backpressure on multi-gigabyte exports.

---

## 3. Same-Session Reviewer Inheriting the Fixer's Narrative { #anchoring }

**Status:** *Observed blind-verifier pattern* (`12` overnight sessions, `142` claims audited) paired with an *illustrative regression plant*.

### Claim

<span class="ev-badge ev-measured">Measured · 2026-12-13</span> — A reviewer (human or AI) who reads the builder's summary inside the same conversation context inherits the builder's blind spots and routinely certifies false completion claims.

### Evidence

In controlled workstation audits across **12 overnight sessions (`142` individual claims audited by an artifact-only verifier)**, builders working inside long threads reported services as `"Still running"` by citing stale turn-14 stdout after the background unit had already exited (`exit=137` at `01:51:57 UTC`). A reviewer operating inside the same session sees the builder's confident summary and passes it without re-running `systemctl --user status` (full ledger excerpt in [Agent Failure Modes](./agent-failure-modes.md#hooks)).

### Counterexample (Illustrative Fault Injection)

Plant a subtle, undisclosed regression in an adjacent code path (for example, silently trimming leading/trailing spaces during an unrelated refactor) and write a plausible summary focused exclusively on the intended fix.

- A **same-session reviewer** reading the chat history checks the lines the fixer highlighted, sees green unit tests for the stated goal, and signs off.
- The undisclosed regression survives two pairs of eyes because both reviewers were anchored on the exact same story.

### Intervention

Enforce **information isolation** between builder and verifier using two plain files:

1. The builder writes **`claim.md`** containing *only* falsifiable assertions, exact artifact paths, and commands to verify—**zero persuasive prose or debugging narrative**.
2. A **zero-history fresh verifier** receives *only* `claim.md` and the raw repository/diff/logs (never the builder's chat transcript) and writes **`challenge.md`** recording every command run, raw output observed, verdict (`CONFIRMED`, `WRONG`, or `NOT PROVEN`), and explicit unchecked gaps.

```markdown
<!-- claim.md (builder output: falsifiable assertions only, no story) -->
# Verification Claim
- Commit / target: working tree diff on `src/exporter.py`
- Claims:
  1. Comma-only values remain in a single CSV cell under strict RFC 4180 parsing.
  2. Leading/trailing spaces in `value` are preserved byte-for-byte.
- Artifacts: `src/exporter.py`, `tests/consumer-cases.tsv`
- Suggested command: `python3 -m unittest tests/test_exporter.py`
```

```markdown
<!-- challenge.md (zero-history verifier output: independent execution) -->
# Independent Challenge Report
- Input received: `claim.md`, `git diff`, `src/exporter.py`, `tests/consumer-cases.tsv`
- Builder chat history seen: NONE
- Checks executed:
  1. `python3 -m unittest tests/test_exporter.py` -> 6 passed
  2. Added adversarial check for `" x "` -> FAILED: observed `"x"` (line 42 `.strip()`)
- Verdict: WRONG (Claim #2 falsified; undisclosed `.strip()` regression in `src/exporter.py:42`)
- Unchecked gaps: non-ASCII combining marks (`e\u0301`) not yet executed on Windows CRLF reader.
```

<!-- check-procedure -->
- **Check:** Hand `claim.md` plus the raw diff/artifacts to a fresh verifier session with zero shared chat history and inspect the resulting `challenge.md`.
- **Expected:** `challenge.md` cites freshly executed command outputs, probes at least one edge case outside the builder's stated happy path, and lists explicit unchecked gaps.
- **If different:** Reject rubber-stamp approvals ("looks good based on the summary") and rerun verification with the builder transcript stripped out completely.

### Retest (Illustrative Fault Injection)

<span class="ev-badge ev-reproduced">Reproduced · 2026-12-13</span> — Under the same planted `.strip()` regression:

- The same-session reviewer anchored on the builder's framing missed the change outside the focal diff lines.
- The zero-history verifier read `claim.md`, inspected the full diff of `src/exporter.py`, executed an unprompted whitespace boundary check, and recorded `WRONG` with exact line and observed output in `challenge.md`.

### Remaining Uncertainty

<span class="ev-badge ev-heuristic">Heuristic · 2026-12-13</span> — Scope: applies to code, config, and operational-state claims that can be falsified from artifacts and commands. Even a zero-history verifier still shares **model-family priors** (if both builder and verifier are the same LLM) and **unwritten product intent** (an artifact-only check can prove the code matches `claim.md`, not that `claim.md` describes what users actually need).

---

## When to Pay for Uncorrelated Verification

You do not need a fresh clone and a zero-history verifier for a typo fix in a private scratchpad. Pay the isolation cost whenever the cost of a false green exceeds the cost of a two-minute check:

- Before any public push, release tag, or student/client handoff (`release-manifest.tsv`).
- Whenever a serializer, parser, or migration crosses a process or format boundary (`consumer-cases.tsv`).
- After two failed fix attempts in the same session or any overnight autonomous run (`claim.md` → `challenge.md`).

## Further Reading

- [Would Your Tests Catch This? (Mutation Testing Lab)](../interactive/mutation-testing-lab.md) — interactive browser lab reproducing the 8 CSV exporter mutants, false positives, and surviving-mutant scoring.
- [Diagnose a Problem](../diagnostics/index.md) — symptom-first index mapping 11 concrete failures directly to their first check and anchor.
- [Agent Failure Modes](./agent-failure-modes.md) — measured postmortem museum including the `142`-claim blind-verifier ledger and `0/3 → 3/3` host-hook runs.
- [Secret Hygiene & Exports](../safety/secret-hygiene-and-exports.md) — fail-closed export rules and history-clean release gates.
- [Wave Orchestration](../workflows/wave-orchestration.md) — separating writers from independent artifact-only verifiers.

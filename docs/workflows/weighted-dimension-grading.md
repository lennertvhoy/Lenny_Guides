---
title: Weighted Dimension Grading & Alignment Optimization
description: Define measurable quality dimensions, derive 0.00-1.00 importance weights from real project context, measure weight-grade alignment, and optimize only high-leverage gaps.
---

# Weighted Dimension Grading & Alignment Optimization

You have an hour. Should you trim ten kilobytes from a fast page or fix an example that fails when a reader pastes it? I needed a way to make that choice across fifty criteria.

Give each criterion a weight before you score the site. The Python script below ranks the gaps, so you can see which fixes matter most to your readers.

!!! info "Prerequisites & Scope"
    Requires Python 3.10+ (standard library only, zero external packages) on Linux, macOS, or Windows. Built for solo developers, teams, and technical writers prioritizing improvements across multi-page websites, slide decks, or repositories.

## Problem

Ordinary site and repository audits fail in three predictable ways:

- **Flat checklists treat every flaw as equal.** A missing `prefers-reduced-motion` rule (a CSS media query that respects a visitor's OS setting to turn off animations) gets the same visual urgency as an accidental third-party font tracker on a site that promises zero tracking.
- **Generic rubrics ignore the author's real goals.** A standard web-agency rubric penalizes inline fonts for adding 300 KiB even when offline single-file portability is a deliberate requirement.
- **Unweighted averages hide misallocated effort.** A project can score 81/100 overall while over-investing in low-importance polish and under-delivering on core user journeys.

## The 5-step workflow

```mermaid
flowchart LR
    s1["1. Map full surface<br/>(repos, build paths, live URLs)"] --> s2["2. Define N measurable<br/>dimensions"]
    s2 --> s3["3. Scan safe local context<br/>-> weights 0.00..1.00"]
    s3 --> s4["4. Run objective probes<br/>-> grades 0.0..10.0"]
    s4 --> s5["5. Compute alignment r<br/>& deficit = w * (1 - g/10)"]
    s5 --> q1["Optimize Now<br/>(high w, low g)"]
    s5 --> q3["Freeze Polishing<br/>(low w, high g)"]
```

### Step 1: Map the whole project before judging it

Find every repository, generator script, and published endpoint that forms the public surface. On a multi-repo static site (like a GitHub Pages origin served from seven separate repositories), auditing only the homepage misses drift in sub-sites, build scripts, and cross-origin assets.

### Step 2: Name concrete, quantifiable dimensions

List every dimension that matters for the project (for a public technical site, 50 dimensions across 5 groups: editorial craft, navigation and findability, **UX** [user experience] and accessibility, performance/privacy/security, and pedagogical/technical utility). Every dimension needs a concrete check or metric. If you cannot explain how a script or human tester would score it from 0 to 10, rewrite the dimension until you can.

### Step 3: Derive independent weights (`0.00` to `1.00`) from real context

Assign each dimension a raw importance weight `w_i` from `0.00` to `1.00` (accurate to two decimal places) by reading your own project docs, rules, design notes, and audience constraints, not generic best-practice checklists.

**Why independent weights beat forcing a sum of 1.00:**

- With 50 dimensions, forcing `sum(w_i) = 1.00` shrinks every weight to tiny numbers (`0.005` to `0.032`) that are hard for humans to judge.
- Changing one weight forces you to rescale all 49 others.
- Keeping raw weights on an intuitive `0.00` to `1.00` importance scale (`0.90+` critical priority, `0.70-0.89` high-leverage craft, `0.50-0.69` solid supporting hygiene, `< 0.50` consciously bounded) lets you edit one row cleanly while normalizing automatically by `W = sum(w_i)` at scoring time.

**Safety rule for local context scans:** When scanning a home folder or workspace to ground weights in your real priorities, exclude secrets, credentials, `.ssh`, `.gnupg`, `.env` files, browser profiles, caches, and any confidential employer or client folders before reading a single line. Read only your own public-safe project docs, writing standards, and structural maps.

### Step 4: Grade from real probes, not impressions

Measure as many dimensions as possible directly against the live site and repository artifacts before assigning a single `0.0` to `10.0` score:

- HTTP status, latency, and payload bytes per endpoint
- Third-party network requests (`fonts.googleapis.com`, analytics beacons, external CDNs)
- Shared navigation consistency, link integrity, and inbound-link orphan checks
- Content Security Policy (`CSP`), `skip-to-content`, `prefers-reduced-motion`, and `@media print` checks
- Same-origin theme persistence across sub-sites (`localStorage` key coverage)
- Automated prose hygiene checks (jargon leaks, em-dash density, and translation calques, meaning literal word-for-word translations that sound unnatural in the target language)

### Step 5: Compute alignment and work the 4-quadrant matrix

Given weights `w_i` in `[0.00, 1.00]` and grades `g_i` in `[0.0, 10.0]`:

- **Normalized share:** `p_i = w_i / sum(w)`
- **Weighted composite (0 to 100):** `S = 10 * sum(p_i * g_i)`
- Pearson `r` measures linear association between grades and weights. Spearman `rho` compares their ranks. Neither measures hours spent. Grades reflect editorial judgments informed by checks.
- **Optimization leverage (weighted deficit):**

```text
deficit_i = w_i * (1 - g_i / 10)
gain_to_9.5_i = p_i * max(0, 9.5 - g_i) * 10   # points gained on 0-100 composite (9.5/10 = realistic high-craft ceiling)
```

Using `9.5/10` as the target ceiling avoids chasing diminishing returns from 9.5 to 10.0 on already-strong dimensions. Sort descending by `deficit_i` and classify every dimension into four action quadrants (using thresholds `w >= 0.70` and `g >= 8.0`):

| Quadrant | Rule | Action |
| :--- | :--- | :--- |
| **Q1: Optimize Now** | `w >= 0.70` and `g < 8.0` | Investigate first. Estimate effort separately. |
| **Q2: Protect** | `w >= 0.70` and `g >= 8.0` | Core strengths. Lock in with CI checks so they never regress. |
| **Q3: Freeze** | `w < 0.70` and `g >= 8.0` | Already above target. Stop spending cycles polishing these. |
| **Q4: Defer** | `w < 0.70` and `g < 8.0` | Consciously defer until Q1 (and top borderline deficits) are cleared. |

## Case study: grading `lennertvhoy.github.io` (2026-12-13 snapshot)

*Note: This section records a point-in-time baseline and first optimization pass from 2026-12-13. Later that same day, the remaining audio gap was closed when eight chaptered English audio companions shipped across `Lenny_Guides` (this guide site).*

Applying this five-step workflow across all seven repositories serving `https://lennertvhoy.github.io/` produced the following initial baseline:

- **Dimensions graded:** `50` (raw weight sum `33.86`, mean weight `0.677`)
- **Unweighted mean:** `80.7 / 100` (`80.68` unrounded)
- **Weighted composite:** `82.1 / 100` (`+1.4` points above unweighted, showing past work already favored core priorities)
- **Weight-grade alignment:** Pearson `r = +0.348`, Spearman `rho = +0.489` (moderate positive alignment, held back by six specific gaps)
- **Quadrant split:** `1` in Q1 (Optimize Now), `24` in Q2 (Protect), `13` in Q3 (Freeze), `12` in Q4 (Defer)

### Top 6 optimization targets surfaced by the baseline math

| Rank | Dimension | Weight | Grade | Deficit | Gain to 9.5 | Concrete finding at baseline |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | **Audio Reliability** | `0.67` | `2.0` | `0.536` | `+1.48 pts` | `0/10` live pages served audio while new multi-site MP3 companions were still rendering locally. |
| 2 | **Theme Persistence** | `0.68` | `4.5` | `0.374` | `+1.00 pts` | Only `3/7` sub-sites synced a shared `localStorage` theme key; switching themes on the homepage reset when entering `Lenny_Guides` or the tool directory sub-site. |
| 3 | **Zero-Tracking Purity** | `0.80` | `6.2` | `0.304` | `+0.78 pts` | **#1 Q1 bottleneck.** `6/7` sub-sites made 0 third-party calls, but `Lenny_Guides` fetched Google Fonts on all 41 pages. |
| 4 | **Security Posture** | `0.52` | `4.8` | `0.270` | `+0.72 pts` | Only `1/7` sub-sites shipped a `Content-Security-Policy` meta header. |
| 5 | **Search Reach** | `0.60` | `5.8` | `0.252` | `+0.66 pts` | Search was split across three separate indexes (homepage JSON, MkDocs search, and a separate tool filter). |
| 6 | **Orphan Rate** | `0.55` | `6.0` | `0.220` | `+0.57 pts` | One standalone interactive sub-site had zero inbound links from the homepage or navigation. |

**Projection.** Give only these six rows a grade of 9.5 and keep all 50 weights fixed. The calculated gain is 5.21 points and Pearson `r` becomes +0.526. The earlier forecast above +0.60 overstated the effect. The next table reports a different set of changes that actually shipped.

### Measured delta after the first optimization pass (2026-12-13)

After running a parallel first optimization pass across six repositories (guided by an isolated architecture review and verified in headless Chromium across all seven live sub-sites), five of the top six gaps plus four quick wins shipped live (publishing this grading guide itself brought `Lenny_Guides` from 41 to 42 pages):

| Metric | Baseline | After first pass | Delta |
| :--- | :---: | :---: | :--- |
| **Weighted composite** | `82.1 / 100` | **`86.4 / 100`** | **`+4.3 pts`** |
| **Unweighted mean** | `80.7 / 100` | **`85.7 / 100`** | +5.0 points using displayed means |
| **Q1 (Optimize Now: `w >= 0.70, g < 8.0`)** | `1` | **`0`** | **Cleared (`25/25` high-weight dims >= 8.2)** |
| **Zero-Tracking Purity (`w = 0.80`)** | `6.2` | **`9.6`** | `7/7` sub-sites made 0 third-party requests (Google Fonts removed, Mermaid vendored locally) |
| **Theme Persistence (`w = 0.68`)** | `4.5` | **`8.8`** | `5/5` themeable sub-sites synced a shared `localStorage` theme key pre-paint and across tabs |
| **Security Posture (`w = 0.52`)** | `4.8` | **`9.2`** | `7/7` sub-sites shipped `<meta>` CSP with **SHA-256** (Secure Hash Algorithm 256-bit) script hashes (0 `unsafe-inline` scripts) |
| **Search Reach (`w = 0.60`)** | `5.8` | **`8.6`** | Homepage `⌘K` search lazily federated all 42 `Lenny_Guides` pages (197 indexed entries, one cached fetch per browser session) |
| **Orphan Rate (`w = 0.55`)** | `6.0` | **`9.0`** | `0/7` orphaned sub-sites (the standalone sub-site was linked from the homepage footer, `⌘K` search, **`llms.txt`** [a plain-text site index formatted for AI readers], and structured **`JSON-LD`** [JavaScript Object Notation for Linked Data, machine-readable metadata]) |
| **Keyboard Usability (`w = 0.54`)** | `7.0` | **`8.8`** | `7/7` sub-sites shipped accessible first-focusable skip-to-content links |

The recorded first pass raised the weighted score from 82.1 to 86.4 while Pearson `r` fell from +0.348 to +0.205. Several lower-weight rows caught up with the strongest ones. With 49 grades between 7.2 and 9.6, the remaining audio grade of 2.0 had more influence on the spread. Track the largest remaining gap too. This page lists all baseline rows and only selected follow-up grades.

### What the math told us to stop polishing (Q3 Freeze)

Several dimensions were already scoring `8.5` to `9.6` despite moderate weights (`0.42` to `0.66`): **Punctuation Discipline** (`w=0.57, g=9.6`), **Machine Readability** (`w=0.58, g=9.2`), **Runtime Hygiene** (`w=0.66, g=9.1`), **Click Depth** (`w=0.56, g=9.0`), **Typographic Hierarchy** (`w=0.65, g=8.8`), **SEO** (Search Engine Optimization) **Metadata** (`w=0.62, g=8.8`), and **Layout Stability** (`w=0.42, g=8.6`). Naming them explicitly as frozen prevents wasted perfectionism.

<details markdown="1">
<summary>Full 50-dimension baseline table (weights, live grades, deficits, and quadrants; IA = Information Architecture, A11y = Accessibility)</summary>

| # | Category | Dimension | Weight | Share | Grade | Deficit | Quadrant |
| :-: | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | Editorial | Comprehensibility | 0.98 | 2.89% | 8.6 | 0.137 | Q2 Protect |
| 2 | Editorial | Readability | 0.75 | 2.22% | 8.4 | 0.120 | Q2 Protect |
| 3 | Editorial | Jargon Hygiene | 0.90 | 2.66% | 9.2 | 0.072 | Q2 Protect |
| 4 | Editorial | Prose Restraint | 0.92 | 2.72% | 9.3 | 0.064 | Q2 Protect |
| 5 | Editorial | Punctuation Discipline | 0.57 | 1.68% | 9.6 | 0.023 | Q3 Freeze |
| 6 | Editorial | Dutch Naturalness | 0.70 | 2.07% | 8.8 | 0.084 | Q2 Protect |
| 7 | Editorial | Scannability | 0.82 | 2.42% | 8.5 | 0.123 | Q2 Protect |
| 8 | Editorial | Signal Density | 0.91 | 2.69% | 8.8 | 0.109 | Q2 Protect |
| 9 | Editorial | Terminology Consistency | 0.74 | 2.19% | 8.7 | 0.096 | Q2 Protect |
| 10 | Editorial | Factual Freshness | 0.83 | 2.45% | 8.2 | 0.149 | Q2 Protect |
| 11 | IA & Nav | First-Click Clarity | 0.94 | 2.78% | 8.9 | 0.103 | Q2 Protect |
| 12 | IA & Nav | Navigation Consistency | 0.84 | 2.48% | 8.8 | 0.101 | Q2 Protect |
| 13 | IA & Nav | Click Depth | 0.56 | 1.65% | 9.0 | 0.056 | Q3 Freeze |
| 14 | IA & Nav | Orphan Rate | 0.55 | 1.62% | 6.0 | 0.220 | Q4 Defer |
| 15 | IA & Nav | Link Integrity | 0.81 | 2.39% | 9.4 | 0.049 | Q2 Protect |
| 16 | IA & Nav | Search Recall | 0.71 | 2.10% | 8.3 | 0.121 | Q2 Protect |
| 17 | IA & Nav | Search Reach | 0.60 | 1.77% | 5.8 | 0.252 | Q4 Defer |
| 18 | IA & Nav | Bilingual Parity | 0.45 | 1.33% | 7.2 | 0.126 | Q4 Defer |
| 19 | IA & Nav | Cross-Link Cohesion | 0.78 | 2.30% | 8.6 | 0.109 | Q2 Protect |
| 20 | IA & Nav | URL Ergonomics | 0.28 | 0.83% | 7.4 | 0.073 | Q4 Defer |
| 21 | UX & A11y | Contrast Compliance | 0.76 | 2.24% | 9.1 | 0.068 | Q2 Protect |
| 22 | UX & A11y | Palette Cohesion | 0.73 | 2.16% | 9.2 | 0.058 | Q2 Protect |
| 23 | UX & A11y | Theme Persistence | 0.68 | 2.01% | 4.5 | 0.374 | Q4 Defer |
| 24 | UX & A11y | Keyboard Usability | 0.54 | 1.59% | 7.0 | 0.162 | Q4 Defer |
| 25 | UX & A11y | Screen-Reader Semantics | 0.50 | 1.48% | 7.6 | 0.120 | Q4 Defer |
| 26 | UX & A11y | Mobile Ergonomics | 0.69 | 2.04% | 8.4 | 0.110 | Q3 Freeze |
| 27 | UX & A11y | Typographic Hierarchy | 0.65 | 1.92% | 8.8 | 0.078 | Q3 Freeze |
| 28 | UX & A11y | Visual Polish | 0.72 | 2.13% | 8.7 | 0.094 | Q2 Protect |
| 29 | UX & A11y | Print Readiness | 0.38 | 1.12% | 8.0 | 0.076 | Q3 Freeze |
| 30 | UX & A11y | Motion Respect | 0.24 | 0.71% | 6.0 | 0.096 | Q4 Defer |
| 31 | Tech & Sec | Load Speed | 0.48 | 1.42% | 8.2 | 0.086 | Q3 Freeze |
| 32 | Tech & Sec | Payload Efficiency | 0.35 | 1.03% | 7.8 | 0.077 | Q4 Defer |
| 33 | Tech & Sec | Layout Stability | 0.42 | 1.24% | 8.6 | 0.059 | Q3 Freeze |
| 34 | Tech & Sec | Zero-Tracking Purity | 0.80 | 2.36% | 6.2 | 0.304 | Q1 Optimize |
| 35 | Tech & Sec | Security Posture | 0.52 | 1.54% | 4.8 | 0.270 | Q4 Defer |
| 36 | Tech & Sec | Progressive Enhancement | 0.46 | 1.36% | 8.5 | 0.069 | Q3 Freeze |
| 37 | Tech & Sec | Runtime Hygiene | 0.66 | 1.95% | 9.1 | 0.059 | Q3 Freeze |
| 38 | Tech & Sec | Offline Portability | 0.32 | 0.95% | 7.4 | 0.083 | Q4 Defer |
| 39 | Tech & Sec | Audio Reliability | 0.67 | 1.98% | 2.0 | 0.536 | Q4 Defer |
| 40 | Tech & Sec | Uptime & Deploy Health | 0.64 | 1.89% | 8.3 | 0.109 | Q3 Freeze |
| 41 | Pedagogy | Lab Fidelity | 0.86 | 2.54% | 9.0 | 0.086 | Q2 Protect |
| 42 | Pedagogy | Interactive Responsiveness | 0.63 | 1.86% | 8.7 | 0.082 | Q3 Freeze |
| 43 | Pedagogy | Reproducibility | 0.89 | 2.63% | 8.5 | 0.134 | Q2 Protect |
| 44 | Pedagogy | Evidence Rigor | 0.96 | 2.84% | 9.1 | 0.086 | Q2 Protect |
| 45 | Pedagogy | Classroom Readiness | 0.79 | 2.33% | 8.5 | 0.118 | Q2 Protect |
| 46 | Pedagogy | Actionability | 0.95 | 2.81% | 8.8 | 0.114 | Q2 Protect |
| 47 | Pedagogy | Audience Fit | 0.85 | 2.51% | 8.7 | 0.111 | Q2 Protect |
| 48 | Pedagogy | SEO & Social Metadata | 0.62 | 1.83% | 8.8 | 0.074 | Q3 Freeze |
| 49 | Pedagogy | Machine Readability | 0.58 | 1.71% | 9.2 | 0.046 | Q3 Freeze |
| 50 | Pedagogy | Trust & Transparency | 0.88 | 2.60% | 8.4 | 0.141 | Q2 Protect |

</details>

### Choose a fix for an offline class

Compare rows 28 and 38. Visual polish scores 8.7 and offline portability scores 7.4. At their original weights (0.72 and 0.32) the gaps are 0.0936 and 0.0832. Without a reliable connection, which fix comes first? Save these two rows as `dimensions.json` and run the scorer below.

```json
[
  {"name": "Visual polish", "weight": 0.30, "grade": 8.7},
  {"name": "Offline portability", "weight": 0.95, "grade": 7.4}
]
```

Offline use now leads, 0.247 against 0.039. Only the audience changed. To earn a new grade, disconnect the network and have a learner open the materials and finish [the importer exercise](templates-and-checklists.md#first-repair).

## Copy-pasteable scorer (Python standard library only)

Save your dimensions in `dimensions.json` as a list of `{"name": "...", "weight": 0.80, "grade": 6.2}` entries. Save this script as `score_dimensions.py` and run `python3 score_dimensions.py dimensions.json` to compute the weighted score, Pearson `r` and Spearman `rho` alignment, and top leverage queue:

```python
#!/usr/bin/env python3
import json, math, sys
from pathlib import Path

def rank_avg(values: list[float]) -> list[float]:
    order = sorted(range(len(values)), key=lambda i: values[i])
    ranks = [0.0] * len(values)
    i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and values[order[j + 1]] == values[order[i]]:
            j += 1
        avg_rank = (i + j) / 2.0 + 1.0
        for k in range(i, j + 1):
            ranks[order[k]] = avg_rank
        i = j + 1
    return ranks

def pearson(xs: list[float], ys: list[float]) -> float:
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    cov = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    denom = math.sqrt(sum((x - mx) ** 2 for x in xs) * sum((y - my) ** 2 for y in ys))
    return cov / denom if denom else math.nan

rows = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
w_sum = sum(r["weight"] for r in rows)
if not rows or any(not 0 <= r["weight"] <= 1 or not 0 <= r["grade"] <= 10 for r in rows):
    raise SystemExit("Check weights (0..1) and grades (0..10)")
if not any(r["weight"] for r in rows):
    raise SystemExit("At least one weight must be positive")
weights = [r["weight"] for r in rows]
grades = [r["grade"] for r in rows]

weighted_100 = 10.0 * sum(r["weight"] * r["grade"] for r in rows) / w_sum
unweighted_100 = 10.0 * sum(grades) / len(grades)
pearson_r = pearson(weights, grades)
spearman_rho = pearson(rank_avg(weights), rank_avg(grades))

print(
    f"Unweighted: {unweighted_100:.1f}/100 | Weighted: {weighted_100:.1f}/100 | "
    f"Pearson r: {pearson_r:+.3f} | Spearman rho: {spearman_rho:+.3f}"
)
print("\nTop optimization targets (deficit = weight * (1 - grade/10)):")
ranked = sorted(rows, key=lambda r: -(r["weight"] * (1.0 - r["grade"] / 10.0)))
for r in ranked[:10]:
    deficit = r["weight"] * (1.0 - r["grade"] / 10.0)
    gain = (r["weight"] / w_sum) * max(0.0, 9.5 - r["grade"]) * 10.0
    print(f"  {r['name']:<28} w={r['weight']:.2f}  g={r['grade']:4.1f}  deficit={deficit:.3f}  projected_pts={gain:+.2f}")
```

## Troubleshooting

| Symptom | Likely cause | Fix |
| :--- | :--- | :--- |
| `Pearson r` drops even after fixing the top Q1 gaps | Range restriction: once nearly all dimensions cluster near 8.5 to 9.5, one leftover low score dominates variance | Once Q1 reaches zero, track `max(deficit_i)` and the weighted composite alongside `r`. |
| `nan` | Identical weights or grades | Correlation is undefined. Keep the actual grades and compare gaps. |
| Scores look high on paper while real users still hit broken flows | Too many easy-to-automate lint checks weighted higher than end-to-end user journeys | Keep core comprehensibility and user-journey dimensions weighted `>= 0.85` and grade them with cold-reader probes. |

## Failure modes and honest limits

- **Gaming easy proxies:** A dimension like punctuation discipline is trivial to automate to 10/10, while comprehensibility requires a cold human reader. Never let a clean linter score stand in for reading a page aloud.
- **Self-grading bias:** If the same agent or author who built a feature also grades it from memory, grades cluster around 8.5 to 9.5. Pair automated probes with an independent reviewer who sees only the live site and diffs (see [The Correlated Verifier Problem](../prompts/correlated-verifier-problem.md)).
- **Weight drift over time:** Weights reflect today's goals. Re-weight whenever a project changes phase (for example, moving from initial build to classroom distribution or open-source maintenance).
- **Borderline thresholds:** Splitting quadrants at `w = 0.70` is a visual aid, not a hard wall. Always rank work by continuous `deficit = w * (1 - g/10)` so a `w = 0.68, g = 4.5` gap is not hidden behind an arbitrary cutoff.

## Copy-paste prompt templates

Replace the text inside `[square brackets]` with your own surface, dimension count, and safe context files. These prompts work in any coding CLI or chat session without custom tooling, and pair naturally with the **Blueprint Forge &rarr; Expensive Render** pattern (score a plain-text spec or blueprint cheaply before paying for an expensive build or presentation render).

### 1. Run a weighted-dimension quality audit

*(Matches [Copy-Paste Prompt Patterns #28](../prompts/prompt-patterns.md#28-run-a-weighted-dimension-quality-audit).)*

```text
Audit [project surface or blueprint] using a five-step weighted-dimension pass. (1) Map every file, page, or artifact in scope. (2) Define [number of dimensions, e.g., 20 or 50] concrete, measurable quality dimensions grouped by theme, each scorable from 0.0 to 10.0 by a probe or cold-reader check. (3) Read ONLY safe project context from [safe local docs to read] (exclude secrets, credentials, and private/employer folders) to assign independent 0.00-1.00 importance weights per dimension without forcing them to sum to 1.00. (4) Grade each dimension from real checks and probes, not impressions. (5) Compute weighted deficit = weight * (1 - grade/10) with a realistic 9.5/10 ceiling, and sort every dimension into four quadrants: Q1 Optimize Now (weight >= 0.70, grade < 8.0), Q2 Protect (weight >= 0.70, grade >= 8.0), Q3 Freeze Polishing (weight < 0.70, grade >= 8.0), and Q4 Defer. Print the top 10 deficits to fix first and the explicit Q3 Freeze list to stop touching.
```

### 2. Fix top Q1 deficits only and freeze Q3 polishing

```text
Using [dimensions.json or audit table], plan one focused optimization pass that targets ONLY the top [3 to 5] dimensions ranked by weighted deficit = weight * (1 - grade/10), starting with Q1 (weight >= 0.70, grade < 8.0). Do NOT touch any dimension in Q3 Freeze Polishing (weight < 0.70, grade >= 8.0). For each targeted fix: state the objective probe that currently fails or scores low, apply the smallest change, re-run the probe, and verify zero regressions on Q2 Protect dimensions. Report the before/after scores, weighted composite delta, and remaining maximum deficit.
```

## Further reading

- [Governing AI Agents, Chapter 3: Everyday Steering & Multi-Agent Patterns](https://lennertvhoy.github.io/governing-ai-agents/#ch3): how weighted-dimension scoring fits with the 20-question 0–10 interview and the Blueprint Forge pattern.
- [ProjectState v6](projectstate.md): keeping project state and verification receipts in plain files.
- [Wave Orchestration & Compute Routing](wave-orchestration.md): pairing deterministic scripts with independent verification.
- [The Correlated Verifier Problem](../prompts/correlated-verifier-problem.md): why self-reported grades miss real bugs.
- [Secret Hygiene & Clean Repo Exports](../safety/secret-hygiene-and-exports.md): excluding private data before scanning or publishing.

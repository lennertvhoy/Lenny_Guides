#!/usr/bin/env python3
"""Deterministic editorial linter for Lenny Guides (runs before `mkdocs build --strict`).

Checks enforced:
1. Diagnostic index parity: docs/diagnostics/diagnostics.yml -> index.md, index.nl.md & index.fr.md
   have zero drift, valid evidence levels/ISO dates, and every target file + #anchor
   (including localized .nl.md and .fr.md destinations when present) exists.
2. Evidence badges: every evidence badge (`Measured · YYYY-MM-DD`, `Reproduced · YYYY-MM-DD`,
   `Heuristic · YYYY-MM-DD`, `Hypothesis · YYYY-MM-DD`, or `<span class="ev-badge ...">...</span>`)
   carries a valid calendar ISO date (YYYY-MM-DD).
3. Unresolved template placeholders: zero `TODO:`, `FIXME`, `TBD`, or `LOREM IPSUM` /
   `Lorem ipsum dolor sit amet` placeholders in Markdown prose across docs/.
4. Trilingual parity (EN/NL/FR): every canonical English `*.md` has matching `*.nl.md` and
   `*.fr.md` counterparts, every `*.nl.md` / `*.fr.md` has a matching English `*.md` base file,
   and `translation_key` frontmatter matches when declared.
5. Marked observable-success procedures: blocks marked with `<!-- check-procedure -->`
   must contain non-empty Check / Expected / If different (EN), Controle / Verwacht / Indien anders (NL),
   or Vérification / Attendu / Si différent (FR).
6. English link tags in NL/FR pages: links to `github.com/lennertvhoy/` in `*.nl.md` and
   `*.fr.md` prose must carry `[EN]` within the link label or right after the link.
"""

from __future__ import annotations

import datetime
import re
import sys
import unicodedata
from pathlib import Path

import yaml

# Allow importing gen_diagnostics from scripts/
SCRIPTS_DIR = Path(__file__).resolve().parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import gen_diagnostics  # noqa: E402

REPO_ROOT = SCRIPTS_DIR.parent
DOCS_DIR = REPO_ROOT / "docs"

VALID_EVIDENCE_LEVELS = {
    "Measured", "Reproduced", "Heuristic", "Hypothesis",
    "Gemeten", "Gereproduceerd", "Vuistregel", "Hypothese",
    "Mesuré", "Reproduit", "Heuristique", "Règle pratique", "Hypothèse",
}
DATED_EVIDENCE_LEVELS = {
    "Measured", "Reproduced",
    "Gemeten", "Gereproduceerd",
    "Mesuré", "Reproduit",
}

# Patterns for stripping fenced code blocks and inline code when checking prose
FENCE_RE = re.compile(r"^[ \t]*(`{3,}|~{3,})")
INLINE_CODE_RE = re.compile(r"`[^`\n]+`")

# Heading extraction & explicit attr_list `{ #id }`
HEADING_RE = re.compile(r"^(#{1,6})\s+(.+?)\s*$")
EXPLICIT_ID_RE = re.compile(r"\{[^}]*#([A-Za-z0-9_-]+)[^}]*\}\s*$")
HTML_ID_RE = re.compile(r"""\bid\s*=\s*["']([A-Za-z0-9_-]+)["']""")

# Evidence badge patterns:
# 1) HTML span badges: <span class="ev-badge ...">Measured · 2026-12-13</span>
HTML_BADGE_RE = re.compile(
    r"""<span\b[^>]*\bclass\s*=\s*["'][^"']*\bev-badge\b[^"']*["'][^>]*>(.*?)</span>""",
    re.IGNORECASE | re.DOTALL,
)
# 2) Markdown inline-code badges: `Measured · 2026-12-13` or `Evidence: Measured · 2026-12-13`
MD_BADGE_RE = re.compile(
    r"`(?:Evidence:\s*)?(Measured|Reproduced|Heuristic|Hypothesis)\s*([·|•:\-]\s*[^`]+)`"
)
# 3) Undated explicit badge attempt like `Evidence: Measured` or `[Measured]`
UNDATED_BADGE_RE = re.compile(
    r"`Evidence:\s*(Measured|Reproduced|Heuristic|Hypothesis)\s*`"
)
ISO_DATE_RE = re.compile(r"\b(\d{4}-\d{2}-\d{2})\b")

# Unresolved placeholder patterns (applied to prose outside fenced & inline code)
PLACEHOLDER_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("TODO:", re.compile(r"\bTODO\s*:")),
    ("FIXME", re.compile(r"\bFIXME\b:?")),
    ("TBD", re.compile(r"\bTBD\b")),
    ("LOREM IPSUM", re.compile(r"\bLOREM IPSUM\b|Lorem ipsum dolor sit amet")),
]


def is_valid_iso_date(date_str: str) -> bool:
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", date_str):
        return False
    try:
        datetime.date.fromisoformat(date_str)
    except ValueError:
        return False
    return True


def strip_fenced_code_lines(text: str) -> list[tuple[int, str]]:
    """Return list of (1-based line_no, line) outside fenced code blocks."""
    result: list[tuple[int, str]] = []
    in_fence = False
    fence_char = ""
    fence_len = 0
    for idx, line in enumerate(text.splitlines(), start=1):
        m = FENCE_RE.match(line)
        if m:
            marker = m.group(1)
            if not in_fence:
                in_fence = True
                fence_char = marker[0]
                fence_len = len(marker)
                continue
            if marker[0] == fence_char and len(marker) >= fence_len and line.strip() == marker:
                in_fence = False
                continue
        if not in_fence:
            result.append((idx, line))
    return result


def parse_frontmatter(text: str) -> dict:
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        return {}
    end_idx = None
    for idx in range(1, len(lines)):
        if lines[idx].strip() == "---":
            end_idx = idx
            break
    if end_idx is None:
        return {}
    raw = "\n".join(lines[1:end_idx])
    parsed = yaml.safe_load(raw)
    return parsed if isinstance(parsed, dict) else {}


def slugify_heading(title: str) -> str:
    """Approximate Python-Markdown toc slugify for fallback heading matching."""
    cleaned = re.sub(r"`([^`]+)`", r"\1", title)
    cleaned = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", cleaned)
    cleaned = unicodedata.normalize("NFKD", cleaned).encode("ascii", "ignore").decode("ascii")
    cleaned = re.sub(r"[^\w\s-]", "", cleaned).strip().lower()
    return re.sub(r"[-\s]+", "-", cleaned)


def extract_anchors(path: Path) -> set[str]:
    anchors: set[str] = set()
    text = path.read_text(encoding="utf-8")
    for _, line in strip_fenced_code_lines(text):
        for html_id in HTML_ID_RE.findall(line):
            anchors.add(html_id)
        hm = HEADING_RE.match(line)
        if hm:
            heading_text = hm.group(2)
            em = EXPLICIT_ID_RE.search(heading_text)
            if em:
                anchors.add(em.group(1))
            else:
                anchors.add(slugify_heading(heading_text))
    return anchors


def check_diagnostics(errors: list[str]) -> None:
    try:
        entries = gen_diagnostics.load_diagnostics()
    except Exception as exc:
        errors.append(f"[diagnostics] failed to load diagnostics.yml: {exc}")
        return

    # 1a. Verify zero drift between diagnostics.yml and generated EN/NL/FR pages
    for lang, out_path in (
        ("en", gen_diagnostics.OUT_EN),
        ("nl", gen_diagnostics.OUT_NL),
        ("fr", gen_diagnostics.OUT_FR),
    ):
        expected = gen_diagnostics.render_markdown(entries, lang)
        rel = out_path.relative_to(REPO_ROOT)
        if not out_path.exists():
            errors.append(f"[diagnostics] missing generated file: {rel} (run scripts/gen_diagnostics.py)")
        elif out_path.read_text(encoding="utf-8") != expected:
            errors.append(f"[diagnostics] drift detected in {rel} (run scripts/gen_diagnostics.py)")

    # 1b. Validate each entry's evidence metadata and destination target + anchor
    anchor_cache: dict[Path, set[str]] = {}
    for item in entries:
        entry_id = str(item["id"]).strip()
        ev_level = str(item["evidence_level"]).strip()
        ev_date = str(item.get("evidence_date", "") or "").strip()
        if ev_level not in VALID_EVIDENCE_LEVELS:
            errors.append(
                f"[diagnostics:{entry_id}] invalid evidence_level '{ev_level}' "
                f"(allowed: {sorted(VALID_EVIDENCE_LEVELS)})"
            )
        if ev_level in {"Measured", "Reproduced"}:
            if not is_valid_iso_date(ev_date):
                errors.append(f"[diagnostics:{entry_id}] invalid ISO evidence_date '{ev_date}'")
        elif ev_date:
            errors.append(
                f"[diagnostics:{entry_id}] {ev_level} entry must not carry a synthetic evidence_date ('{ev_date}')"
            )

        target = str(item["target"]).strip().lstrip("/")
        anchor = str(item["anchor"]).strip().lstrip("#")
        target_path = DOCS_DIR / target
        if not target_path.exists():
            errors.append(f"[diagnostics:{entry_id}] target file does not exist: docs/{target}")
            continue

        if target_path not in anchor_cache:
            anchor_cache[target_path] = extract_anchors(target_path)
        if anchor not in anchor_cache[target_path]:
            errors.append(
                f"[diagnostics:{entry_id}] missing anchor '#{anchor}' in docs/{target}"
            )

        # If localized Dutch or French versions exist, verify they also define `#anchor`
        if target.endswith(".md") and not target.endswith((".nl.md", ".fr.md")):
            for loc_suffix in (".nl.md", ".fr.md"):
                loc_target = target[:-3] + loc_suffix
                loc_path = DOCS_DIR / loc_target
                if loc_path.exists():
                    if loc_path not in anchor_cache:
                        anchor_cache[loc_path] = extract_anchors(loc_path)
                    if anchor not in anchor_cache[loc_path]:
                        errors.append(
                            f"[diagnostics:{entry_id}] localized file docs/{loc_target} missing anchor '#{anchor}'"
                        )


def check_evidence_badges(md_files: list[Path], errors: list[str]) -> None:
    for path in md_files:
        rel = path.relative_to(REPO_ROOT)
        text = path.read_text(encoding="utf-8")
        for line_no, line in strip_fenced_code_lines(text):
            # Check HTML span badges
            for match in HTML_BADGE_RE.finditer(line):
                inner = re.sub(r"\s+", " ", match.group(1)).strip()
                matched_levels = [lvl for lvl in VALID_EVIDENCE_LEVELS if re.search(rf"\b{lvl}\b", inner)]
                date_match = ISO_DATE_RE.search(inner)
                if not matched_levels:
                    errors.append(f"[badge] {rel}:{line_no}: ev-badge missing valid level: '{inner}'")
                elif any(lvl in DATED_EVIDENCE_LEVELS for lvl in matched_levels):
                    if not date_match or not is_valid_iso_date(date_match.group(1)):
                        errors.append(
                            f"[badge] {rel}:{line_no}: ev-badge missing valid ISO date (YYYY-MM-DD): '{inner}'"
                        )

            # Check Markdown inline-code badges (skip schema docs explaining YYYY-MM-DD literal)
            for match in MD_BADGE_RE.finditer(line):
                full_badge = match.group(0)
                tail = match.group(2)
                if "YYYY-MM-DD" in tail:
                    continue
                date_match = ISO_DATE_RE.search(tail)
                if not date_match or not is_valid_iso_date(date_match.group(1)):
                    errors.append(
                        f"[badge] {rel}:{line_no}: evidence badge missing valid ISO date: {full_badge}"
                    )

            for match in UNDATED_BADGE_RE.finditer(line):
                errors.append(
                    f"[badge] {rel}:{line_no}: undated evidence badge: {match.group(0)}"
                )


def check_placeholders(md_files: list[Path], errors: list[str]) -> None:
    for path in md_files:
        rel = path.relative_to(REPO_ROOT)
        text = path.read_text(encoding="utf-8")
        for line_no, line in strip_fenced_code_lines(text):
            prose = INLINE_CODE_RE.sub("", line)
            for label, pat in PLACEHOLDER_PATTERNS:
                if pat.search(prose):
                    errors.append(f"[placeholder] {rel}:{line_no}: unresolved '{label}' marker")


def check_i18n_parity(md_files: list[Path], errors: list[str]) -> None:
    fm_cache: dict[Path, dict] = {}

    def _get_fm(p: Path) -> dict:
        if p not in fm_cache:
            fm_cache[p] = parse_frontmatter(p.read_text(encoding="utf-8"))
        return fm_cache[p]

    for path in md_files:
        rel = path.relative_to(REPO_ROOT)
        if path.name.endswith((".nl.md", ".fr.md")):
            suffix = ".nl.md" if path.name.endswith(".nl.md") else ".fr.md"
            en_path = path.with_name(path.name[: -len(suffix)] + ".md")
            if not en_path.exists():
                errors.append(
                    f"[i18n] {rel}: missing matching English base file {en_path.relative_to(REPO_ROOT)}"
                )
                continue
            loc_key = _get_fm(path).get("translation_key")
            en_key = _get_fm(en_path).get("translation_key")
            if (loc_key or en_key) and loc_key != en_key:
                errors.append(
                    f"[i18n] translation_key mismatch between {en_path.relative_to(REPO_ROOT)} "
                    f"({en_key!r}) and {rel} ({loc_key!r})"
                )
        else:
            stem = path.name[: -len(".md")]
            for suffix in (".nl.md", ".fr.md"):
                loc_path = path.with_name(stem + suffix)
                if not loc_path.exists():
                    errors.append(
                        f"[i18n] {rel}: missing localized counterpart {loc_path.relative_to(REPO_ROOT)}"
                    )


def check_marked_procedures(md_files: list[Path], errors: list[str]) -> None:
    en_markers = (
        ("**Check:**", re.compile(r"\*\*Check:\*\*")),
        ("**Expected:**", re.compile(r"\*\*Expected:\*\*")),
        ("**If different:**", re.compile(r"\*\*If different:\*\*")),
    )
    nl_markers = (
        ("**Controle:**", re.compile(r"\*\*Controle:\*\*")),
        ("**Verwacht:**", re.compile(r"\*\*Verwacht:\*\*")),
        ("**Indien anders:**", re.compile(r"\*\*Indien anders:\*\*")),
    )
    fr_markers = (
        ("**Vérification:**", re.compile(r"(?:\*\*Vérification[\s\u00a0\u202f]*:\*\*|\*\*Vérification\*\*[\s\u00a0\u202f]*:)")),
        ("**Attendu:**", re.compile(r"(?:\*\*Attendu[\s\u00a0\u202f]*:\*\*|\*\*Attendu\*\*[\s\u00a0\u202f]*:)")),
        ("**Si différent:**", re.compile(r"(?:\*\*Si différent[\s\u00a0\u202f]*:\*\*|\*\*Si différent\*\*[\s\u00a0\u202f]*:)")),
    )
    for path in md_files:
        rel = path.relative_to(REPO_ROOT)
        lines = path.read_text(encoding="utf-8").splitlines()
        for idx, line in enumerate(lines):
            if "<!-- check-procedure -->" not in line:
                continue
            # Inspect the contiguous block following the marker until blank line or heading
            block_lines: list[str] = []
            for next_line in lines[idx + 1 :]:
                stripped = next_line.strip()
                if not stripped:
                    if block_lines:
                        break
                    continue
                if stripped.startswith("#"):
                    break
                block_lines.append(stripped)
            block = "\n".join(block_lines)
            if path.name.endswith(".nl.md"):
                markers = nl_markers
            elif path.name.endswith(".fr.md"):
                markers = fr_markers
            else:
                markers = en_markers
            for label, rx in markers:
                match = rx.search(block)
                if not match:
                    errors.append(
                        f"[procedure] {rel}:{idx + 1}: marked procedure missing '{label}'"
                    )
                else:
                    # Ensure marker line is not empty after the label
                    after = block[match.end() :].splitlines()[0].strip() if block[match.end() :] else ""
                    if not after:
                        errors.append(
                            f"[procedure] {rel}:{idx + 1}: empty body after '{label}'"
                        )


def check_book_integrity(errors: list[str]) -> None:
    """Validate The Last Light book headings, duplicate anchors, and internal relative links."""
    book_dir = DOCS_DIR / "book"
    if not book_dir.is_dir():
        return
    book_files = sorted(book_dir.glob("*.md"))
    anchor_cache: dict[Path, set[str]] = {}
    md_link_re = re.compile(r"\[[^\]]+\]\(([^)\s]+)\)")
    html_href_re = re.compile(r"""href\s*=\s*["']([^"']+)["']""")

    for path in book_files:
        rel = path.relative_to(REPO_ROOT)
        text = path.read_text(encoding="utf-8")
        seen_ids: set[str] = set()
        for line_no, line in strip_fenced_code_lines(text):
            hm = HEADING_RE.match(line)
            if hm:
                heading_text = hm.group(2)
                if re.match(r"^(Chapter\s+\d+|Interlude\s+[IVX]+|Appendix\s+[A-G]):", heading_text):
                    errors.append(
                        f"[book] {rel}:{line_no}: inconsistent colon heading punctuation (use '—'): {heading_text}"
                    )
                em = EXPLICIT_ID_RE.search(heading_text)
                hid = em.group(1) if em else slugify_heading(heading_text)
                # H1/H2 chapter and section anchors must be unique per page;
                # H3 template subheadings (e.g. role cards in Appendix E) legitimately repeat.
                if len(hm.group(1)) <= 2:
                    if hid in seen_ids:
                        errors.append(f"[book] {rel}:{line_no}: duplicate H1/H2 heading anchor '#{hid}'")
                    seen_ids.add(hid)

            # Check internal relative Markdown links (with optional #anchor)
            for match in md_link_re.finditer(line):
                href = match.group(1)
                if href.startswith(("http://", "https://", "mailto:", "#")):
                    continue
                target_str, _, frag = href.partition("#")
                target_path = (path.parent / target_str).resolve()
                if not target_path.exists():
                    errors.append(f"[book] {rel}:{line_no}: broken relative link '{href}'")
                    continue
                if frag and target_path.suffix == ".md":
                    if target_path not in anchor_cache:
                        anchor_cache[target_path] = extract_anchors(target_path)
                    if frag not in anchor_cache[target_path]:
                        errors.append(
                            f"[book] {rel}:{line_no}: missing target anchor '#{frag}' in {target_path.relative_to(REPO_ROOT)}"
                        )

            # Check relative HTML hrefs inside book/index*.md cards
            if path.name in {"index.md", "index.nl.md"}:
                for match in html_href_re.finditer(line):
                    href = match.group(1)
                    if href.startswith(("http://", "https://", "mailto:", "#")):
                        continue
                    target_str, _, frag = href.partition("#")
                    clean = target_str.rstrip("/")
                    if not clean:
                        continue
                    # Resolve directory-style MkDocs URLs relative to docs/book/
                    if clean.startswith("../../book"):
                        continue
                    cand_dir = (path.parent / clean / "index.md").resolve()
                    cand_md = (path.parent / (clean + ".md")).resolve()
                    cand_nl = (path.parent / (clean + ".nl.md")).resolve()
                    cand_file = (path.parent / clean).resolve()
                    cand_nl_asset = (
                        (DOCS_DIR / clean[len("../../") :]).resolve()
                        if path.name.endswith(".nl.md") and clean.startswith("../../assets/")
                        else None
                    )
                    if clean == "../nl/book":
                        target_path = (DOCS_DIR / "book" / "index.nl.md").resolve()
                    elif clean == "..":
                        target_path = (DOCS_DIR / ("index.nl.md" if path.name.endswith(".nl.md") else "index.md")).resolve()
                    elif cand_dir.exists():
                        target_path = cand_dir
                    elif cand_md.exists():
                        target_path = cand_md
                    elif cand_nl.exists():
                        target_path = cand_nl
                    elif cand_file.is_file():
                        target_path = cand_file
                    elif cand_nl_asset is not None and cand_nl_asset.is_file():
                        target_path = cand_nl_asset
                    else:
                        errors.append(f"[book] {rel}:{line_no}: broken HTML href '{href}'")
                        continue
                    if frag and target_path.suffix == ".md":
                        if target_path not in anchor_cache:
                            anchor_cache[target_path] = extract_anchors(target_path)
                        if frag not in anchor_cache[target_path]:
                            errors.append(
                                f"[book] {rel}:{line_no}: missing HTML target anchor '#{frag}' in {target_path.relative_to(REPO_ROOT)}"
                            )


HUMAN_PROSE_BANNED: list[tuple[str, re.Pattern[str]]] = [
    ("self-inflation", re.compile(
        r"\b(?:Masterclass|Four-Year Empirical Distillate|engineering distillate|"
        r"Foundational Tenet|Constitutional Rule|Flagship Proof|Measured Field Evidence|"
        r"Closing Operator Mantra|Three huge superpowers|Patterns worth stealing)\b",
        re.IGNORECASE,
    )),
    ("internal-backlog-id", re.compile(r"\bBL-\d{2,4}\b")),
    ("dutch-calque", re.compile(
        r"\b(?:afhankelijkheidsvrij\w*|gebruikersreis-ontvangstbewij\w*|quotasmelting\w*|"
        r"beheersingspoort\w*|geheimhygi[eë]ne|golf-orkestratie|afnemerssemantiek|"
        r"blije\s+pad|overredende\s+proza|stempelgoedkeuring\w*|propere\s+werkmap|"
        r"hostnamen\s+(?:konden\s+)?oplossen|eens\s+over\s+de\s+poort|"
        r"zouden\s+je\s+tests\s+dit\s+vangen|verificatie-Kaart)\b",
        re.IGNORECASE,
    )),
]


def check_human_prose_hygiene(md_files: list[Path], errors: list[str]) -> None:
    """Enforce owner's 2026-12-13 human-readable writing standard on non-book guides."""
    for path in md_files:
        rel = path.relative_to(REPO_ROOT)
        if "book" in rel.parts:
            continue
        text = path.read_text(encoding="utf-8")
        for line_no, line in strip_fenced_code_lines(text):
            cleaned = INLINE_CODE_RE.sub("", line)
            for rule_name, rx in HUMAN_PROSE_BANNED:
                m = rx.search(cleaned)
                if m:
                    errors.append(
                        f"[human-prose] {rel}:{line_no}: banned {rule_name} phrase '{m.group(0)}'"
                    )


def check_en_link_tags(md_files: list[Path], errors: list[str]) -> None:
    """Verify links to github.com/lennertvhoy/ in NL/FR prose include `[EN]`."""
    md_link_rx = re.compile(r"\[([^\]]+)\]\((https?://github\.com/lennertvhoy/[^)\s]+)\)")
    html_link_rx = re.compile(
        r"""<a\b[^>]*href\s*=\s*["'](https?://github\.com/lennertvhoy/[^"']+)["'][^>]*>(.*?)</a>""",
        re.IGNORECASE | re.DOTALL,
    )
    after_tag_rx = re.compile(r"^\s*(?:`\[EN\]`|<code>\[EN\]</code>|\[EN\])")

    for path in md_files:
        if not path.name.endswith((".nl.md", ".fr.md")):
            continue
        rel = path.relative_to(REPO_ROOT)
        text = path.read_text(encoding="utf-8")
        for line_no, line in strip_fenced_code_lines(text):
            for match in md_link_rx.finditer(line):
                label = match.group(1)
                after = line[match.end() :]
                if "[EN]" not in label and not after_tag_rx.match(after):
                    errors.append(
                        f"[i18n-link] {rel}:{line_no}: missing '[EN]' tag on English GitHub link '{match.group(2)}'"
                    )
            for match in html_link_rx.finditer(line):
                label = match.group(2)
                after = line[match.end() :]
                if "[EN]" not in label and not after_tag_rx.match(after):
                    errors.append(
                        f"[i18n-link] {rel}:{line_no}: missing '[EN]' tag on English GitHub HTML link '{match.group(1)}'"
                    )


def main() -> int:
    md_files = sorted(DOCS_DIR.rglob("*.md"))
    errors: list[str] = []

    check_diagnostics(errors)
    check_evidence_badges(md_files, errors)
    check_placeholders(md_files, errors)
    check_i18n_parity(md_files, errors)
    check_en_link_tags(md_files, errors)
    check_marked_procedures(md_files, errors)
    check_book_integrity(errors)
    check_human_prose_hygiene(md_files, errors)

    if errors:
        print(f"Almanac editorial lint FAILED with {len(errors)} error(s):", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(f"OK: Almanac editorial lint passed ({len(md_files)} Markdown files checked).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

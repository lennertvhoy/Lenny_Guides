"""After a private MkDocs build, run with Python Playwright and Chromium on PATH."""
import json
from pathlib import Path
from shutil import which
from urllib.parse import unquote_plus, urlencode, urlsplit

from playwright.sync_api import expect, sync_playwright


SITE = Path(__file__).resolve().parents[1] / "site"
MARKER = "fictional-ZX73 / +&="


def serve(route):
    # Intercept all requests. Never fetch remote assets or use a system clipboard.
    url = urlsplit(route.request.url)
    path = (SITE / url.path.lstrip("/")).resolve()
    if path.is_dir():
        path /= "index.html"
    if url.hostname == "labs.test" and path.is_relative_to(SITE) and path.is_file():
        route.fulfill(path=path)
    else:
        route.abort()


def copied(page, selector):
    page.evaluate("window.copied = null")
    page.click(selector)
    page.wait_for_function("window.copied !== null")
    return page.evaluate("window.copied")


def download(page, selector):
    with page.expect_download() as info:
        page.click(selector)
    return info.value.path().read_text()


def fits(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.url


def check_mutation(page, base, lang):
    url = base + "mutation-testing-lab/"
    page.goto(url + "#brittleness")
    assert page.url.endswith("#brittleness")
    assert page.locator("#brittleness").count() == 1
    expect(page.locator("#mt-kpi-kills-val")).to_have_text("3 / 8")
    page.click("#mt-pred-toggle")
    page.fill("#mt-quote-field", 'a"b')
    # The button is translated. Every hint must point to the control people actually see.
    grade = page.locator("#mt-pred-run")
    expect(grade).to_be_visible()
    label = grade.inner_text().strip()
    assert label
    for target in ("#mt-banner", "#mt-inspector", "#mt-kpi-kills-sub"):
        hint = page.locator(target)
        expect(hint).to_be_visible()
        expect(hint).to_contain_text(label)
    assert label in page.get_attribute("#mt-matrix-svg", "aria-label")
    fits(page)
    feedback = page.inner_text("#mt-quote-result")
    page.fill("#mt-quote-field", 'a"b"c')
    assert feedback != page.inner_text("#mt-quote-result")
    assert ["caught", "gevonden", "détectée"][lang] in page.inner_text("#mt-quote-result")
    page.press("[data-pred-mutant=m8_unicode_drift]", "Space")
    page.click("#mt-pred-run")
    assert "4 / 8" in page.inner_text("#mt-pred-score")
    assert "M3" in page.inner_text("#mt-inspector")
    assert r"\r\n" in page.inner_text("#mt-pred-score")
    page.click("#mt-pred-toggle")
    page.click("[data-preset=naive]")
    assert page.inner_text("#mt-kpi-kills-val") == "0 / 8"
    page.press("g[data-inspect=m7_key_collision]", "Enter")
    assert "M7" in page.inner_text("#mt-inspector")
    page.check("[value=a7_dupes]")
    assert page.inner_text("#mt-kpi-kills-val") == "1 / 8"
    assert page.locator(".mt-assert-title").evaluate_all(
        "labels => labels.every(el => el.scrollWidth <= el.clientWidth + 1)"
    )
    assert "M7" in page.inner_text("#mt-inspector")
    page.click("[data-preset=brittle]")
    assert page.inner_text("#mt-kpi-kills-val") == "1 / 8"
    assert page.inner_text("#mt-kpi-fp-val") == "1"
    assert page.locator("#mt-inspector pre").count() == 3
    page.click("[data-preset=full]")
    assert page.inner_text("#mt-kpi-kills-val") == "8 / 8"
    page.click("[data-preset=naive]")
    page.check("[value=a9_custom]")
    page.fill("#mt-custom-csv", "id,value\n7")
    expect(page.locator("#mt-custom-err")).to_be_visible()
    assert page.inner_text("#mt-kpi-fp-val") == "0"
    csv = "id,value\n7," + MARKER + "\n7,b"
    for upload in (False, True):
        if upload:
            page.fill("#mt-custom-csv", "id,value\n1,test")
            page.set_input_files("#mt-custom-file", {
                "name": "local-only-ZX73.csv", "mimeType": "text/csv", "buffer": csv.encode()
            })
        else:
            page.fill("#mt-custom-csv", csv)
        expect(page.locator("#mt-custom-result")).to_contain_text("M7")
        link = copied(page, "#mt-share-btn")
        md = copied(page, "#mt-export-md")
        data = download(page, "#mt-export-json")
        matrix = download(page, "#mt-export-csv")
        for text in [link, page.url, md, data, matrix]:
            assert "ZX73" not in unquote_plus(unquote_plus(text))
            assert "customCsv" not in unquote_plus(text)
        assert link in md and "a9_custom" not in link
        assert json.loads(data)["summary"]["kills"] == 1
        assert json.loads(data)["state"]["customOmitted"]
        assert "a9_custom" in matrix
    fits(page)
    other = page.context.new_page()
    other.goto(link)
    expect(other.locator("#mt-restore")).to_be_visible()
    assert not other.is_checked("[value=a9_custom]")
    other.close()
    page.click("#mt-example")
    count = page.inner_text("#mt-kpi-kills-val")
    sample = copied(page, "#mt-share-btn")
    assert "a9_custom" in sample and "customCsv" not in sample
    page.reload()
    assert count == page.inner_text("#mt-kpi-kills-val")
    legacy = urlencode({"lab": "mutation-lab", "j_selected": '["a9_custom"]', "p_customCsv": csv})
    other = page.context.new_page()
    other.goto(url + "#state=" + legacy)
    expect(other.locator("#mt-custom-csv")).to_have_value(csv)
    assert "ZX73" not in other.url
    assert "ZX73" not in copied(other, "#mt-export-md")
    other.close()
    page.click("#mt-reset-btn")
    assert page.inner_text("#mt-kpi-kills-val") == "3 / 8"


def check_fsrs(page, base, lang):
    url = base + "fsrs-readiness-visualizer/"
    page.goto(url + "#fs-app")
    if lang == 0:
        assert page.locator("#under-the-hood-fsrs-5-math-studystates-gate").count() == 1
    assert page.is_visible("#fs-single-panel")
    for number in ("100/100", "55/100", "83.1%"):
        assert number in page.inner_text("#fs-preset-caption")
    page.click("[data-followup=repeat]")
    assert "48" not in page.inner_text("#fs-followup-result")
    page.click("[data-followup=explain]")
    assert "48" in page.inner_text("#fs-followup-result")
    page.click("#fs-gate-switch")
    assert "100/100" in page.inner_text("#fs-kpi-verdict")
    page.click("#fs-gate-switch")
    page.click("[data-preset=mastery]")
    for day in ("120", "502"):
        assert day in page.text_content("#fs-chart-svg")
        assert day in page.inner_text("#fs-review-dates")
    page.click("[data-jump=due]")
    page.press("#fs-clock-slider", "ArrowRight")
    page.press("#fs-clock-slider", "ArrowRight")
    assert "58/100" in page.inner_text("#fs-kpi-verdict")
    page.click("#fs-skip-btn")
    assert "35/100" in page.inner_text("#fs-kpi-verdict")
    reason = page.inner_text("#fs-gate-reason")
    assert ["skipped", "sloeg", "sauté"][lang] in reason
    link = copied(page, "#fs-share-btn")
    assert "p_overrideCount=1" in link
    assert link in copied(page, "#fs-export-md")
    assert json.loads(download(page, "#fs-export-json"))["state"]["overrideCount"] == 1
    for old in (False, True):
        other = page.context.new_page()
        other.goto(link.replace("&p_overrideCount=1", "") if old else link)
        assert "122" in other.inner_text("#fs-clock-val")
        assert ("58/100" if old else "35/100") in other.inner_text("#fs-kpi-verdict")
        assert other.inner_text("#fs-skips").endswith("0" if old else "1")
        if not old:
            assert other.inner_text("#fs-gate-reason") == reason
        other.close()
    fits(page)
    page.press("[data-mode=single]", "ArrowRight")
    assert page.is_visible("#fs-duel-panel")
    for value in ("74.3%", "99.1%", "99.7%"):
        assert value in page.inner_text("#fs-duel-exam-r")
    assert "42 · 42.5 · 43 · 43.5 · 44" in page.inner_text("#fs-duel-dates")
    assert page.locator(".fs-svg-duel-late").count() == 5
    page.select_option("#fs-duel-tasks", "single")
    assert "99.7%" in page.inner_text("#fs-duel-exam-r")
    assert "98" not in page.inner_text("#fs-duel-work")
    page.press("#fs-duel-count", "End")
    page.press("#fs-duel-exam", "Home")
    page.press("#fs-duel-ret", "End")
    page.select_option("#fs-duel-profile", "mixed")
    page.select_option("#fs-duel-tasks", "single")
    data = json.loads(download(page, "#fs-export-json"))["scheduleDuel"]
    assert data["examDay"] == 14 and data["reviewCount"] == 8
    for key in ("early", "lastMinute", "spaced"):
        reviews = data[key]["reviews"]
        assert len(reviews) == 8 and reviews[-1]["day"] < 14
        assert [r["rating"] for r in reviews] == [3, 3, 4, 3, 4, 3, 4, 3]
        assert all(r["mode"] == "recall" for r in reviews)
    fits(page)
    copied(page, "#fs-share-btn")
    page.reload()
    assert page.input_value("#fs-duel-tasks") == "single"
    assert page.input_value("#fs-duel-ret") == "95"
    page.click("#fs-toolbar-reset")
    assert page.inner_text("#fs-skips").endswith("0")
    page.click("[data-preset=mastery]")
    page.click("#fs-skip-btn")
    assert "122" in page.inner_text("#fs-skip-feedback")
    page.click("#fs-skip-btn")
    assert "p_overrideCount=2" in copied(page, "#fs-share-btn")
    page.reload()
    assert page.inner_text("#fs-skips").endswith("2")
    page.click("#fs-reset-btn")
    assert page.is_disabled("#fs-skip-btn")
    page.click("[data-rating='3']")
    page.fill("#fs-custom-gap", "3")
    page.click("[data-rating='1']")
    assert page.locator(".fs-chip").count() == 2
    page.click("#fs-undo-btn")
    assert page.locator(".fs-chip").count() == 1
    page.goto(url + "#fs-duel-exam")
    expect(page.locator("#fs-duel-exam")).to_be_visible()
    page.goto(url + "#fs-clock-slider")
    expect(page.locator("#fs-clock-slider")).to_be_visible()


def test_fsrs_mutation_labs():
    assert (SITE / "index.html").is_file(), "Build the private copy first"
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium"))
        try:
            for width in (390, 1366):
                context = browser.new_context(viewport={"width": width, "height": 844},
                                              color_scheme="dark" if width == 390 else "light")
                context.route("**/*", serve)
                context.add_init_script("""Object.defineProperty(navigator, "clipboard",
                  { value: {writeText: async text => { window.copied = text; }} });""")
                context.set_default_timeout(5000)
                errors = []
                context.on("weberror", lambda error: errors.append(str(error.error)))
                for lang, prefix in enumerate(("", "nl/", "fr/")):
                    page = context.new_page()
                    base = "https://labs.test/" + prefix + "interactive/"
                    check_mutation(page, base, lang)
                    check_fsrs(page, base, lang)
                    assert not errors, errors
                    page.close()
                context.close()
        finally:
            browser.close()


if __name__ == "__main__":
    test_fsrs_mutation_labs()

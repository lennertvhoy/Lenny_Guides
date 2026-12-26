"""Build the site first, then run with Python Playwright and Chromium on PATH."""
import csv
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def exercise(page, url):
    def content(name):
        return page.locator("#cb-" + name).inner_text()

    def slider(name, value):
        control = page.locator("#cb-in-" + name)
        control.fill(str(value))
        assert control.input_value() == str(value)

    def download(fmt):
        with page.expect_download() as saved:
            page.locator("#cb-export-" + fmt).click()
        return saved.value.path().read_text(encoding="utf-8-sig")

    def results():
        return json.loads(download("json"))["results"]

    def copy(button):
        page.locator("#cb-" + button).click()
        page.wait_for_function("() => window.copiedText")
        return page.evaluate("() => { const t = window.copiedText; window.copiedText = ''; return t; }")

    page.goto(url)
    assert "153,071,100" in content("kpi-tokens-sub")
    assert "38,211,600" in content("diagnosis")
    assert "max_turns: null" in content("config-pre")
    page.locator('[data-cp="turns120"]').click()
    assert "43,365,600" in content("kpi-tokens-sub")
    page.locator('[data-cp="both"]').click()
    assert "38,211,600" in content("kpi-tokens-sub")
    assert "cheap_lane_offload_pct: 0" in content("config-pre")
    slider("offload", 20)
    policy = copy("copy-btn")
    assert "cheap_lane_offload_pct: 20" in policy and "31,486,358" in policy, policy
    page.locator('[data-preset="split"]').click()
    row = list(csv.DictReader(download("csv").splitlines()))[-1]
    assert row["active_fresh_tokens"] == "31832800"
    assert row["active_weighted_units"] == "10823152"
    assert "31,832,800 fresh" in copy("export-md")
    split = results()
    slider("offload", 0)
    full_price = results()
    assert split["activeFreshTokens"] == full_price["activeFreshTokens"] == 31832800
    assert split["ioRatio"] == full_price["ioRatio"]
    assert split["activeWeightedUnits"] == 10823152 < full_price["activeWeightedUnits"]
    page.locator('[data-preset="lag9"]').click()
    delayed = results()["fiveH"]
    assert delayed["holdCrossMin"] == 19 and delayed["holdCrossLaggedVal"] == 25.40625
    assert "25.4%" in content("diagnosis")
    chart = page.locator("#cb-svg")
    chart.press("End")
    chart.press("ArrowLeft")
    assert "Minute 19" in content("tooltip") and "25.4%" in content("tooltip")
    chart.press("Escape")
    assert page.locator("#cb-tooltip").get_attribute("data-visible") == "false"
    slider("lag-inline", 0)
    live = results()["fiveH"]
    assert live["holdCrossMin"] == 19 and live["laggedSeries"] == delayed["activeSeries"]
    page.locator('[data-preset="forks11"]').click()
    burst = results()["fiveH"]
    assert round(burst["endFiveH"], 1) == 89.0
    assert burst["comparison"]["completedTurns"] == 506
    assert burst["comparison"]["completionMin"] == 70
    page.locator('[data-preset="monolith"]').click()
    slider("forks", 3)
    page.locator('[data-view="fiveh"]').click()
    fh = results()["fiveH"]
    c = fh["comparison"]
    assert c["demandWeighted"] == 33480072 == c["allowedWeighted"] + c["deferredWeighted"]
    assert c["allowedWeighted"] == 18933444 < c["budgetWeighted"] == 18960000
    assert c["completedTurns"] == 1059 and c["deferredTurns"] == 810
    assert c["unfinishedJobs"] == 3 and c["completionMin"] is None and c["pauseMin"] == 40
    assert round(fh["endSafeFiveH"], 1) == 89.9
    assert "14,546,628" in content("comparison")
    assert not page.evaluate("document.documentElement.scrollWidth > innerWidth")
    page.locator('[data-preset="consultant"]').click()
    page.locator("#cb-pin-a").click()
    pinned = content("h2h-a")
    assert "13,384,000" in pinned and "433,957" in content("h2h-b")
    slider("consult-calls", 3)
    assert "443,957" in content("h2h-b")
    slider("turns", 100)
    assert content("h2h-a") == pinned
    link = copy("share-btn")
    page.goto("about:blank")
    page.goto(link)
    assert content("h2h-a") == pinned and page.locator("#cb-in-turns").input_value() == "100"
    assert not page.evaluate("document.documentElement.scrollWidth > innerWidth")
    page.locator("#cb-toolbar-reset").click()
    assert "153,071,100" in content("kpi-tokens-sub")
    page.goto("about:blank")
    page.goto(url + "#state=lab=context-burn&p_windowMin=20&p_startFiveH=12&p_turns=50&p_view=fiveh")
    assert page.locator("#cb-in-turns").input_value() == "50"
    assert results()["fiveH"]["startQ"] == 12
    page.locator("#cb-toolbar-reset").click()
    assert "153,071,100" in content("kpi-tokens-sub")


def test_context_burn():
    site = Path(__file__).resolve().parents[1] / "site"
    assert (site / "index.html").exists()
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=site)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=which("chromium"))
                for width in (390, 1366):
                    for lang in ("", "nl/", "fr/"):
                        page = browser.new_page(viewport={"width": width, "height": 850})
                        page.set_default_timeout(4000)
                        errors = []
                        page.on("pageerror", lambda error: errors.append(str(error)))
                        # Capture copies inside this page without accessing the system clipboard.
                        page.add_init_script("""Object.defineProperty(navigator, "clipboard",
                            {value: {writeText: async t => {window.copiedText = t;}}});""")
                        exercise(page, f"http://127.0.0.1:{server.server_port}/{lang}interactive/context-burn-simulator/")
                        assert not errors, errors
                        page.close()
                        print(width, lang or "en/", "OK")
                browser.close()
        finally:
            server.shutdown()


if __name__ == "__main__":
    test_context_burn()

"""After mkdocs build, run with Python Playwright and Chromium on PATH."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def test_back_to_top():
    site = Path(__file__).resolve().parents[1] / "site"
    assert (site / "index.html").is_file(), "Build the site first"
    with TemporaryDirectory() as root, sync_playwright() as pw:
        (Path(root) / "Lenny_Guides").symlink_to(site, target_is_directory=True)
        handler = partial(QuietHandler, directory=root)
        with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
            Thread(target=server.serve_forever, daemon=True).start()
            browser = pw.chromium.launch(executable_path=which("chromium"))
            try:
                base = f"http://127.0.0.1:{server.server_port}/Lenny_Guides/"
                for width in (390, 1366):
                    page = browser.new_page(viewport={"width": width, "height": 844})
                    for route in ("", "nl/essays/conscious-delegation/", "fr/interactive/"):
                        page.goto(base + route)
                        link = page.locator('footer a[href="#guide-top"]')
                        title = page.locator("article h1")
                        link.scroll_into_view_if_needed()
                        assert page.evaluate("window.scrollY > window.innerHeight")
                        link.click()
                        expect(title).to_be_in_viewport(timeout=2500)
                        assert page.evaluate("window.scrollY") < 2, (width, route)
                    page.close()
            finally:
                browser.close()
                server.shutdown()


if __name__ == "__main__":
    test_back_to_top()

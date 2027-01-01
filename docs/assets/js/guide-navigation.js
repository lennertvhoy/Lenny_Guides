(function () {
  "use strict";

  const language = document.querySelector(".guide-language");
  if (language) {
    // Keep a deep link only when we know its equivalent in all three editions.
    const fragments = [
      { en: "start-with-a-question", nl: "kies-je-vraag", fr: "choisissez-votre-question" },
      { en: "six-criterion-assessment-rubric", nl: "beoordelingsrubric-met-zes-criteria", fr: "grille-devaluation-a-six-criteres" },
      { en: "listen", nl: "listen", fr: "listen" }
    ];
    language.addEventListener("toggle", () => {
      if (!language.open) return;
      const match = fragments.find(item => item[document.documentElement.lang] === location.hash.slice(1));
      for (const link of language.querySelectorAll("a[hreflang]")) {
        link.hash = match ? match[link.hreflang] : "";
      }
    });
    document.addEventListener("click", event => {
      if (!language.contains(event.target)) language.open = false;
    });
    document.addEventListener("keydown", event => {
      if (language.open && event.key === "Escape") {
        language.open = false;
        language.querySelector("summary").focus();
      }
    });
    language.addEventListener("focusout", event => {
      if (event.relatedTarget && !language.contains(event.relatedTarget)) language.open = false;
    });
  }

  // Material uses checkbox labels for its small-screen menu and search buttons.
  const drawer = document.getElementById("__drawer");
  const opener = document.querySelector('.md-header__button[for="__drawer"]');
  const sidebar = document.querySelector(".md-sidebar--primary");
  const mobile = matchMedia("(max-width: 76.234375em)");
  const buttons = document.querySelectorAll(
    ".md-header__button[for], .md-sidebar--primary .md-nav__title[for], .md-nav__link[for=__toc]"
  );
  for (const button of buttons) {
    if (button.closest("[data-md-component=palette]")) continue;
    function updateButton() {
      if (mobile.matches || !button.closest(".md-sidebar")) {
        button.tabIndex = 0;
        button.setAttribute("role", "button");
      } else {
        button.removeAttribute("tabindex");
        button.removeAttribute("role");
      }
    }
    updateButton();
    mobile.addEventListener("change", updateButton);
    button.addEventListener("keydown", event => {
      // Material handles Enter on labels. Also support Space.
      if (event.target !== button || event.key !== " ") return;
      event.preventDefault();
      button.click();
    });
  }
  if (drawer && opener && sidebar) {
    function focusMenu() {
      if (!mobile.matches) return;
      if (!drawer.checked) {
        opener.focus({ preventScroll: true });
        return;
      }
      const titles = sidebar.querySelectorAll(".md-nav__title");
      const current = Array.from(titles).findLast(title => title.control && title.control.checked);
      if (current) current.focus({ preventScroll: true });
    }
    drawer.addEventListener("change", focusMenu);
    sidebar.addEventListener("change", focusMenu);
    sidebar.addEventListener("keydown", event => {
      if (event.key === "Escape" && drawer.checked) drawer.click();
    });
  }

  const search = document.getElementById("__search");
  const input = document.querySelector(".md-search__input");
  if (search && input) {
    const compact = matchMedia("(max-width: 59.984375em)");
    function updateSearch() {
      input.tabIndex = compact.matches && !search.checked ? -1 : 0;
      if (search.checked) input.focus({ preventScroll: true });
    }
    search.addEventListener("change", updateSearch);
    compact.addEventListener("change", updateSearch);
    updateSearch();
  }

  const contents = document.querySelector(".lesson-contents");
  if (contents) {
    contents.addEventListener("click", event => {
      if (event.target.closest("a")) contents.open = false;
    });
  }

  // The right-hand contents panel is independent of the left chapter selector.
  // Material measures from the top of the browser. Account for the fixed header
  // and the gap above a heading, including after a font or disclosure changes.
  const panel = document.querySelector(".md-sidebar--secondary");
  const article = document.querySelector("article.md-content__inner");
  const masthead = document.querySelector(".md-header");
  if (panel && article) {
    const links = Array.from(panel.querySelectorAll('a[href^="#"]'), link => ({
      link,
      heading: document.getElementById(decodeURIComponent(link.hash.slice(1)))
    })).filter(entry => entry.heading && article.contains(entry.heading));
    let frame = 0;
    let current = null;
    function updateReadingPosition() {
      frame = 0;
      if (!panel.getClientRects().length) return;
      const start = Math.max(0, masthead?.getBoundingClientRect().bottom || 0);
      const nearTop = start + Math.min(115, window.innerHeight * .15);
      let active = null;
      let firstVisible = null;
      for (const {link, heading} of links) {
        const rect = heading.getBoundingClientRect();
        if (!rect.height) continue;
        if (rect.bottom <= start) {
          active = link;
          continue;
        }
        if (rect.top <= nearTop) firstVisible = link;
        break;
      }
      active = firstVisible || active;
      if (current === active) return;
      current?.removeAttribute("aria-current");
      current = active;
      current?.setAttribute("aria-current", "location");
      // Scroll only the contents column. Leave keyboard focus and the page alone.
      const pane = panel.querySelector(".md-sidebar__scrollwrap");
      if (current && pane && !panel.matches(":hover, :focus-within")) {
        const box = current.getBoundingClientRect();
        const bounds = pane.getBoundingClientRect();
        if (box.bottom > bounds.bottom - 8) pane.scrollTop += box.bottom - bounds.bottom + 16;
        else if (box.top < bounds.top + 32) pane.scrollTop -= bounds.top + 48 - box.top;
      }
    }
    function queuePosition() {
      if (!frame) frame = requestAnimationFrame(updateReadingPosition);
    }
    if (links.length) {
      panel.dataset.position = "reading";
      window.addEventListener("scroll", queuePosition, {passive: true});
      window.addEventListener("resize", queuePosition);
      window.addEventListener("pageshow", queuePosition);
      window.addEventListener("hashchange", queuePosition);
      if (window.ResizeObserver) new ResizeObserver(queuePosition).observe(article);
      document.fonts?.ready.then(queuePosition);
      queuePosition();
    }
  }

  // Keep the source table and use its translated headings when rows stack.
  for (const table of document.querySelectorAll("article:has(.lesson-index):not(:has(#coding-agents)) table:not([class])")) {
    if (!table.tHead || !table.tBodies.length) continue;
    const columns = Array.from(table.tHead.rows[0].cells, cell => cell.textContent.trim());
    const rows = Array.from(table.tBodies[0].rows);
    if (rows.some(row => row.cells.length !== columns.length)) continue;
    table.dataset.columns = columns.length;
    for (const row of rows) {
      Array.from(row.cells).forEach((cell, index) => {
        cell.dataset.column = columns[index];
      });
    }
  }
})();

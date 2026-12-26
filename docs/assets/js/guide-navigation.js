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

(function () {
  "use strict";

  var THEME_KEY = "lvh-theme";
  var syncingFromStorage = false;

  function getSystemTheme() {
    try {
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark";
    } catch (e) {
      return "dark";
    }
  }

  function readStoredTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    } catch (e) {}
    return null;
  }

  function resolveTheme() {
    return readStoredTheme() || getSystemTheme();
  }

  function schemeForTheme(theme) {
    return theme === "light" ? "default" : "slate";
  }

  function themeForScheme(scheme) {
    return scheme === "default" ? "light" : "dark";
  }

  function applyPaletteToMaterial(theme) {
    var targetScheme = schemeForTheme(theme);
    document.documentElement.setAttribute("data-theme", theme);

    var input = document.querySelector(
      'input[name="__palette"][data-md-color-scheme="' + targetScheme + '"]'
    );
    if (input && document.body) {
      var currentScheme = document.body.getAttribute("data-md-color-scheme");
      if (!input.checked || currentScheme !== targetScheme) {
        syncingFromStorage = true;
        try {
          input.checked = true;
          input.dispatchEvent(new Event("change", { bubbles: false }));
        } finally {
          syncingFromStorage = false;
        }
      }
    } else if (document.body) {
      document.body.setAttribute("data-md-color-scheme", targetScheme);
    }
  }

  applyPaletteToMaterial(resolveTheme());

  var inputs = document.querySelectorAll('input[name="__palette"]');
  for (var i = 0; i < inputs.length; i++) {
    inputs[i].addEventListener("change", function (ev) {
      if (syncingFromStorage) {
        return;
      }
      var target = ev.currentTarget;
      if (!target || !target.checked) {
        return;
      }
      var scheme = target.getAttribute("data-md-color-scheme");
      var nextTheme = themeForScheme(scheme);
      document.documentElement.setAttribute("data-theme", nextTheme);
      try {
        if (localStorage.getItem(THEME_KEY) !== nextTheme) {
          localStorage.setItem(THEME_KEY, nextTheme);
        }
      } catch (e) {}
    });
  }

  window.addEventListener("storage", function (ev) {
    if (ev.storageArea !== localStorage) {
      return;
    }
    if (ev.key !== THEME_KEY && ev.key !== null) {
      return;
    }
    var nextTheme =
      ev.newValue === "light" || ev.newValue === "dark"
        ? ev.newValue
        : resolveTheme();
    applyPaletteToMaterial(nextTheme);
  });
})();

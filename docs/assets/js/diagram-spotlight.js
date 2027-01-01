(function () {
  "use strict";

  var sourceByFrame = new WeakMap();
  var french = /^fr(?:-|$)/i.test(document.documentElement.lang);
  var dialogEl = null;
  var titleEl = null;
  var stageEl = null;
  var closeBtnEl = null;
  var lastTriggerEl = null;
  var renderCounter = 0;
  var openToken = 0;

  var ZOOM_ICON_SVG =
    '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true" focusable="false">' +
    '<circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
    '<path d="M12.8 12.8L17 17M8.5 6v5M6 8.5h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
    "</svg>";

  var CLOSE_ICON_SVG =
    '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false">' +
    '<path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
    "</svg>";

  function isDutch() {
    var htmlLang = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    if (htmlLang === "nl" || htmlLang.indexOf("nl-") === 0) {
      return true;
    }
    return /^\/(?:Lenny_Guides\/)?nl(?:\/|$)/.test(window.location.pathname || "");
  }

  function isLightTheme() {
    var bodyScheme = document.body && document.body.getAttribute("data-md-color-scheme");
    if (bodyScheme === "default") {
      return true;
    }
    if (bodyScheme === "slate") {
      return false;
    }
    return document.documentElement.getAttribute("data-theme") === "light";
  }

  function getMermaidConfig(light) {
    var fontStack =
      'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    if (light) {
      return {
        startOnLoad: false,
        theme: "default",
        themeCSS: "",
        flowchart: { useMaxWidth: false, htmlLabels: true },
        sequence: {
          useMaxWidth: false,
          actorFontSize: "16px",
          messageFontSize: "16px",
          noteFontSize: "16px",
        },
        themeVariables: {
          darkMode: false,
          background: "#fffdf8",
          primaryColor: "#f3ece3",
          primaryTextColor: "#252433",
          primaryBorderColor: "#762f44",
          secondaryColor: "#eee8df",
          secondaryTextColor: "#252433",
          secondaryBorderColor: "#244574",
          tertiaryColor: "#faf6ef",
          tertiaryTextColor: "#45475a",
          lineColor: "#45475a",
          textColor: "#252433",
          mainBkg: "#f3ece3",
          nodeBorder: "#762f44",
          clusterBkg: "#faf6ef",
          clusterBorder: "#b8aea2",
          edgeLabelBackground: "#fffdf8",
          fontFamily: fontStack,
          fontSize: "16px",
        },
      };
    }

    return {
      startOnLoad: false,
      theme: "dark",
      themeCSS: "",
      flowchart: { useMaxWidth: false, htmlLabels: true },
      sequence: {
        useMaxWidth: false,
        actorFontSize: "16px",
        messageFontSize: "16px",
        noteFontSize: "16px",
      },
      themeVariables: {
        darkMode: true,
        background: "#1e1e2e",
        primaryColor: "#2b2b40",
        primaryTextColor: "#cdd6f4",
        primaryBorderColor: "#eba0ac",
        secondaryColor: "#242436",
        secondaryTextColor: "#cdd6f4",
        secondaryBorderColor: "#89b4fa",
        tertiaryColor: "#181825",
        tertiaryTextColor: "#bac2de",
        lineColor: "#bac2de",
        textColor: "#cdd6f4",
        mainBkg: "#2b2b40",
        nodeBorder: "#eba0ac",
        clusterBkg: "#181825",
        clusterBorder: "#585b70",
        edgeLabelBackground: "#1e1e2e",
        fontFamily: fontStack,
        fontSize: "16px",
      },
    };
  }

  function findHeadingLabel(el, fallback) {
    var cursor = el;
    while (cursor && cursor !== document.body) {
      var prev = cursor.previousElementSibling;
      while (prev) {
        if (/^H[1-6]$/.test(prev.tagName)) {
          var clone = prev.cloneNode(true);
          var links = clone.querySelectorAll(".headerlink");
          for (var i = 0; i < links.length; i++) {
            links[i].remove();
          }
          var text = (clone.textContent || "").trim();
          if (text) {
            return text;
          }
        }
        prev = prev.previousElementSibling;
      }
      cursor = cursor.parentElement;
    }
    return fallback;
  }

  function ensureDialog() {
    if (dialogEl && dialogEl.isConnected) {
      return dialogEl;
    }

    var nl = isDutch();
    var dialog = document.createElement("dialog");
    dialog.className = "lvh-diagram-spotlight";
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "lvh-spotlight-title");

    var shell = document.createElement("div");
    shell.className = "lvh-spotlight-shell";

    var bar = document.createElement("header");
    bar.className = "lvh-spotlight-bar";

    var title = document.createElement("span");
    title.className = "lvh-spotlight-title";
    title.id = "lvh-spotlight-title";
    title.textContent = "Diagram";

    var actions = document.createElement("div");
    actions.className = "lvh-spotlight-actions";

    var hint = document.createElement("span");
    hint.className = "lvh-spotlight-hint";
    hint.textContent = "Esc";

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "lvh-spotlight-close";
    closeBtn.setAttribute("aria-label", nl ? "Sluiten" : french ? "Fermer le schéma" : "Close expanded view");
    closeBtn.innerHTML = CLOSE_ICON_SVG;

    actions.appendChild(hint);
    actions.appendChild(closeBtn);
    bar.appendChild(title);
    bar.appendChild(actions);

    var instruction = document.createElement("p");
    instruction.id = "lvh-zoom-instruction";
    instruction.className = "lvh-zoom-instruction";
    instruction.hidden = true;
    instruction.textContent = nl
      ? "Veeg of gebruik de pijltjestoetsen om de rest te zien."
      : french
        ? "Faites défiler le schéma avec le doigt ou les flèches du clavier."
        : "Scroll or use the arrow keys to see the rest.";
    var stage = document.createElement("div");
    stage.className = "lvh-spotlight-stage";
    stage.setAttribute("tabindex", "0");
    stage.setAttribute("role", "region");
    stage.setAttribute("aria-label", nl ? "Vergrote weergave" : french ? "Vue agrandie" : "Enlarged view");

    shell.appendChild(bar);
    shell.appendChild(instruction);
    shell.appendChild(stage);
    dialog.appendChild(shell);
    document.body.appendChild(dialog);

    closeBtn.addEventListener("click", function () {
      closeSpotlight();
    });

    dialog.addEventListener("click", function (ev) {
      if (ev.target === dialog) {
        closeSpotlight();
      }
    });

    dialog.addEventListener("close", function () {
      openToken++;
      document.documentElement.classList.remove("lvh-spotlight-open");
      if (stageEl) {
        stageEl.innerHTML = "";
      }
      var restoreTarget = lastTriggerEl;
      lastTriggerEl = null;
      if (restoreTarget && restoreTarget.isConnected && typeof restoreTarget.focus === "function") {
        try {
          restoreTarget.focus({ preventScroll: true });
        } catch (e) {
          restoreTarget.focus();
        }
      }
    });

    dialogEl = dialog;
    titleEl = title;
    stageEl = stage;
    closeBtnEl = closeBtn;
    return dialog;
  }

  function closeSpotlight() {
    if (dialogEl && dialogEl.open) {
      dialogEl.close();
    }
  }

  function showModalDialog(triggerEl, headingText) {
    var dialog = ensureDialog();
    lastTriggerEl = triggerEl || document.activeElement;
    titleEl.textContent = headingText;
    dialog.querySelector(".lvh-zoom-instruction").hidden = true;
    stageEl.removeAttribute("aria-describedby");
    stageEl.innerHTML = "";
    stageEl.scrollTop = 0;
    stageEl.scrollLeft = 0;
    document.documentElement.classList.add("lvh-spotlight-open");

    if (!dialog.open) {
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    }

    if (closeBtnEl && typeof closeBtnEl.focus === "function") {
      try {
        closeBtnEl.focus({ preventScroll: true });
      } catch (e) {
        closeBtnEl.focus();
      }
    }
  }

  function sizeRenderedSvg(svg, stage) {
    svg.style.maxWidth = "none";
    svg.removeAttribute("height");

    var rawViewBox = svg.getAttribute("viewBox") || "";
    var parts = rawViewBox.trim().split(/[\s,]+/);
    var vbW = parts.length === 4 ? parseFloat(parts[2]) : 0;
    var vbH = parts.length === 4 ? parseFloat(parts[3]) : 0;

    if (vbW > 0 && vbH > 0) {
      var availW = Math.max(320, (stage.clientWidth || 1100) - 48);
      var availH = Math.max(240, (stage.clientHeight || 680) - 48);
      var aspect = vbW / vbH;
      var targetW;

      if (aspect >= 0.8) {
        if (vbW < availW * 0.85) {
          targetW = Math.min(availW, Math.round(vbW * 1.45));
        } else {
          targetW = Math.max(Math.round(vbW), availW);
        }
      } else {
        var maxWForHeight = Math.round(availH * 1.25 * aspect);
        targetW = Math.max(
          Math.round(vbW),
          Math.min(availW, Math.max(Math.round(vbW * 1.35), maxWForHeight))
        );
      }

      svg.setAttribute("width", String(targetW));
      svg.style.width = targetW + "px";
      svg.style.height = "auto";
    } else {
      svg.style.width = "100%";
      svg.style.height = "auto";
    }
  }

  function renderSourceFallback(source) {
    var pre = document.createElement("pre");
    pre.className = "lvh-spotlight-fallback";
    var code = document.createElement("code");
    code.textContent = source;
    pre.appendChild(code);
    stageEl.innerHTML = "";
    stageEl.appendChild(pre);
  }

  function openMermaidSpotlight(frame, triggerEl) {
    var source = sourceByFrame.get(frame);
    if (!source) {
      return;
    }

    var nl = isDutch();
    var heading = findHeadingLabel(frame, french ? "Schéma" : "Diagram");
    var token = ++openToken;
    showModalDialog(triggerEl, heading);

    var status = document.createElement("p");
    status.className = "lvh-spotlight-status";
    status.textContent = nl ? "Diagram laden..." : french ? "Affichage du schéma…" : "Rendering diagram…";
    stageEl.appendChild(status);

    var api = window.mermaid;
    if (!api || typeof api.render !== "function") {
      renderSourceFallback(source);
      return;
    }

    try {
      if (typeof api.initialize === "function") {
        api.initialize(getMermaidConfig(isLightTheme()));
      }
      var id = "lvh-spotlight-mermaid-" + ++renderCounter;
      Promise.resolve(api.render(id, source))
        .then(function (result) {
          if (token !== openToken || !dialogEl || !dialogEl.open) {
            return;
          }
          var svgMarkup = typeof result === "string" ? result : result && result.svg;
          if (!svgMarkup) {
            renderSourceFallback(source);
            return;
          }
          stageEl.innerHTML = svgMarkup;
          var svg = stageEl.querySelector("svg");
          if (svg) {
            sizeRenderedSvg(svg, stageEl);
            if (stageEl.scrollWidth > stageEl.clientWidth + 4 || stageEl.scrollHeight > stageEl.clientHeight + 4) {
              const hint = dialogEl.querySelector(".lvh-zoom-instruction");
              hint.hidden = false;
              stageEl.setAttribute("aria-describedby", hint.id);
            }
            stageEl.scrollTop = 0;
            // Keep the entry point of a wide decision tree on the phone screen.
            const starts = Array.from(svg.querySelectorAll("g.node")).map(node => {
              const label = node.querySelector("foreignObject, text") || node;
              return label.getBoundingClientRect();
            }).filter(box => box.width && box.height).sort((a,b) => a.top-b.top || a.left-b.left);
            const view = stageEl.getBoundingClientRect();
            if (starts.length && starts[0].width < view.width) {
              const center = starts[0].left + starts[0].width / 2;
              stageEl.scrollLeft = Math.max(0, center - view.left - view.width / 2 + stageEl.scrollLeft);
            }
          }
          if (result && typeof result.bindFunctions === "function") {
            result.bindFunctions(stageEl);
          }
        })
        .catch(function () {
          if (token === openToken && dialogEl && dialogEl.open) {
            renderSourceFallback(source);
          }
        });
    } catch (e) {
      renderSourceFallback(source);
    }
  }

  function openImageSpotlight(img, triggerEl) {
    var src = img.currentSrc || img.getAttribute("src");
    if (!src) {
      return;
    }

    var nl = isDutch();
    var alt = (img.getAttribute("alt") || "").trim();
    var heading = alt || findHeadingLabel(img, nl ? "Afbeelding" : "Image");
    showModalDialog(triggerEl, heading);

    var figure = document.createElement("figure");
    figure.className = "lvh-spotlight-figure";

    var zoomImg = document.createElement("img");
    zoomImg.className = "lvh-spotlight-img";
    zoomImg.src = src;
    zoomImg.alt = alt;
    figure.appendChild(zoomImg);

    if (alt) {
      var cap = document.createElement("figcaption");
      cap.className = "lvh-spotlight-caption";
      cap.textContent = alt;
      figure.appendChild(cap);
    }

    stageEl.appendChild(figure);
  }

  function makeZoomButton(isImage) {
    var nl = isDutch();
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lvh-diagram-zoom-btn";
    btn.setAttribute(
      "aria-label",
      isImage
        ? nl
          ? "Afbeelding vergroten"
          : french ? "Agrandir l’image" : "Expand image"
        : nl
          ? "Diagram vergroten"
          : french ? "Agrandir le schéma" : "Expand diagram"
    );
    btn.innerHTML = ZOOM_ICON_SVG + "<span>Zoom</span>";
    return btn;
  }

  function hasActiveSelection() {
    if (!window.getSelection) {
      return false;
    }
    var sel = window.getSelection();
    return Boolean(sel && String(sel).trim().length > 0);
  }

  function capturePreMermaid(root) {
    var scope = root && typeof root.querySelectorAll === "function" ? root : document;
    var pres = [];

    if (root && root.nodeType === 1 && root.matches && root.matches("pre.mermaid")) {
      pres.push(root);
    }
    var found = scope.querySelectorAll("pre.mermaid");
    for (var i = 0; i < found.length; i++) {
      pres.push(found[i]);
    }

    for (var j = 0; j < pres.length; j++) {
      var pre = pres[j];
      if (!pre.parentNode || pre.closest(".lvh-diagram-frame")) {
        continue;
      }

      var codeEl = pre.querySelector("code");
      var rawSource = ((codeEl ? codeEl.textContent : pre.textContent) || "").trim();
      if (!rawSource) {
        continue;
      }

      var frame = document.createElement("div");
      frame.className = "lvh-diagram-frame";
      frame.setAttribute("data-lvh-diagram", "mermaid");

      var zoomBtn = makeZoomButton(false);
      pre.parentNode.insertBefore(frame, pre);
      frame.appendChild(pre);
      frame.appendChild(zoomBtn);

      sourceByFrame.set(frame, rawSource);

      (function (boundFrame, boundBtn) {
        boundFrame.addEventListener("click", function (ev) {
          if (hasActiveSelection()) {
            return;
          }
          var interactive = ev.target && ev.target.closest ? ev.target.closest("a, button") : null;
          if (interactive && interactive !== boundBtn) {
            return;
          }
          ev.preventDefault();
          openMermaidSpotlight(boundFrame, boundBtn);
        });
      })(frame, zoomBtn);
    }
  }

  function enhanceImages(root) {
    var scope = root && typeof root.querySelectorAll === "function" ? root : document;
    var imgs = [];

    if (
      root &&
      root.nodeType === 1 &&
      root.matches &&
      root.matches(".md-typeset img:not(.twemoji)")
    ) {
      imgs.push(root);
    }
    var found = scope.querySelectorAll(".md-typeset img:not(.twemoji)");
    for (var i = 0; i < found.length; i++) {
      imgs.push(found[i]);
    }

    for (var j = 0; j < imgs.length; j++) {
      var img = imgs[j];
      if (
        !img.parentNode ||
        img.hasAttribute("data-no-zoom") ||
        img.closest(".lvh-diagram-frame, .lvh-diagram-spotlight, .lvh-audio-guide, a, button")
      ) {
        continue;
      }

      var inParagraph = Boolean(img.closest("p"));
      var frame = document.createElement(inParagraph ? "span" : "div");
      frame.className = "lvh-diagram-frame lvh-diagram-frame--image";
      frame.setAttribute("data-lvh-diagram", "image");

      var zoomBtn = makeZoomButton(true);
      img.parentNode.insertBefore(frame, img);
      frame.appendChild(img);
      frame.appendChild(zoomBtn);

      (function (boundImg, boundFrame, boundBtn) {
        boundFrame.addEventListener("click", function (ev) {
          if (hasActiveSelection()) {
            return;
          }
          var interactive = ev.target && ev.target.closest ? ev.target.closest("a, button") : null;
          if (interactive && interactive !== boundBtn) {
            return;
          }
          ev.preventDefault();
          openImageSpotlight(boundImg, boundBtn);
        });
      })(img, frame, zoomBtn);
    }
  }

  function scan(root) {
    capturePreMermaid(root);
    enhanceImages(root);
  }

  function startObserver() {
    if (typeof MutationObserver !== "function" || !document.body) {
      return;
    }
    var observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var added = mutations[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var node = added[j];
          if (node.nodeType !== 1) {
            continue;
          }
          if (node.classList && node.classList.contains("mermaid") && node.tagName === "DIV") {
            var parentFrame = node.closest(".lvh-diagram-frame");
            if (parentFrame) {
              parentFrame.classList.add("is-rendered");
            }
          }
          if (
            (node.matches &&
              (node.matches("pre.mermaid") || node.matches(".md-typeset img:not(.twemoji)"))) ||
            (node.querySelector &&
              node.querySelector("pre.mermaid, .md-typeset img:not(.twemoji)"))
          ) {
            scan(node);
          }
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // Capture synchronously right now, before Material's DOMContentLoaded handler
  // replaces pre.mermaid into closed ShadowRoots.
  scan(document);
  startObserver();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      scan(document);
    });
  }

  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(function () {
      scan(document);
    });
  }
})();

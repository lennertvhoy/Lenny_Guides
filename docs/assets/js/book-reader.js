(function () {
  "use strict";

  var root = document.documentElement;
  if (root.getAttribute("data-book-page") !== "true") {
    return;
  }

  var PREF_FONT_KEY = "lvh-book-font";
  var PREF_SIZE_KEY = "lvh-book-size";
  var PREF_MEASURE_KEY = "lvh-book-measure";
  var POS_KEY = "lvh-book-last-position-v1";
  var TRACK_KEY = "lvh-book-tracks-v1";
  var AUDIO_KEY = "lvh-book-audio-v1";
  var AUDIO_SPEEDS = [0.8, 1, 1.25, 1.5, 1.75, 2];

  var pageMeta = document.querySelector('meta[name="lvh-book-page"]');
  var localeMeta = document.querySelector('meta[name="lvh-book-locale"]');
  var audioBaseMeta = document.querySelector('meta[name="lvh-book-audio-base"]');
  var pageSlug = pageMeta ? pageMeta.getAttribute("content") || "" : "";
  var locale = localeMeta ? localeMeta.getAttribute("content") || "en" : "en";
  var isNL = locale === "nl";
  var isBookIndex = pageSlug === "book/" || pageSlug === "book/index.html" || pageSlug === "book";
  var audioBase = audioBaseMeta ? audioBaseMeta.getAttribute("content") || "../assets/audio/" : "../assets/audio/";
  var audioController = null;
  var currentSectionId = "";

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function storageSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch (e) {
      // Gracefully ignore storage errors in private/restricted browsing modes.
    }
  }

  function storageRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (e) {
      // Ignore storage errors.
    }
  }

  function readJson(key, fallback) {
    var raw = storageGet(key);
    if (!raw) {
      return fallback;
    }
    try {
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function getArticle() {
    return document.querySelector(".md-content__inner.md-typeset") || document.querySelector(".md-typeset");
  }

  function cleanHeadingText(el) {
    if (!el) {
      return "";
    }
    var clone = el.cloneNode(true);
    var links = clone.querySelectorAll(".headerlink");
    for (var i = 0; i < links.length; i += 1) {
      links[i].remove();
    }
    return (clone.textContent || "").replace(/\s+/g, " ").trim();
  }

  function estimateMinutes(words) {
    return Math.max(1, Math.round(words / 225));
  }

  /* =========================================================================
   * 1. Book Index: Resume Banner + Interactive Curated Reading Track Progress
   * ========================================================================= */
  function initBookIndex() {
    var resumeHost = document.getElementById("book-resume-slot");
    if (resumeHost) {
      var saved = readJson(POS_KEY, null);
      if (saved && saved.href && saved.chapterTitle) {
        var pct = typeof saved.chapterPct === "number" ? Math.max(0, Math.min(100, Math.round(saved.chapterPct))) : null;
        var banner = document.createElement("div");
        banner.className = "book-resume-banner";
        banner.setAttribute("role", "region");
        banner.setAttribute("aria-label", isNL ? "Verder lezen" : "Continue reading");

        var textWrap = document.createElement("div");
        textWrap.className = "book-resume-text";

        var kicker = document.createElement("span");
        kicker.className = "book-resume-kicker";
        kicker.textContent = isNL ? "Verder lezen waar je gebleven was" : "Continue where you left off";

        var title = document.createElement("span");
        title.className = "book-resume-title";
        title.textContent = saved.chapterTitle + (pct !== null ? " (" + pct + "%)" : "");

        textWrap.appendChild(kicker);
        textWrap.appendChild(title);

        var actions = document.createElement("div");
        actions.className = "book-resume-actions";

        var goLink = document.createElement("a");
        goLink.className = "md-button md-button--primary";
        goLink.href = saved.href;
        goLink.textContent = isNL ? "Hervatten →" : "Resume →";

        var clearBtn = document.createElement("button");
        clearBtn.type = "button";
        clearBtn.className = "book-reader-btn";
        clearBtn.textContent = isNL ? "Wissen" : "Clear";
        clearBtn.addEventListener("click", function () {
          storageRemove(POS_KEY);
          banner.hidden = true;
        });

        actions.appendChild(goLink);
        actions.appendChild(clearBtn);
        banner.appendChild(textWrap);
        banner.appendChild(actions);
        resumeHost.appendChild(banner);
      }
    }

    var trackCards = Array.prototype.slice.call(document.querySelectorAll(".book-track-card[data-track-id]"));
    if (trackCards.length === 0) {
      return;
    }

    var state = readJson(TRACK_KEY, {});

    function updateTrackSummary() {
      trackCards.forEach(function (card) {
        var checks = Array.prototype.slice.call(card.querySelectorAll(".book-track-check"));
        var done = 0;
        checks.forEach(function (cb) {
          var li = cb.closest("li");
          if (cb.checked) {
            done += 1;
          }
          if (li) {
            li.classList.toggle("is-done", cb.checked);
          }
        });
        var status = card.querySelector(".book-track-status");
        if (status) {
          status.textContent = done + " / " + checks.length + (isNL ? " gelezen" : " read");
        }
      });
    }

    trackCards.forEach(function (card) {
      var trackId = card.getAttribute("data-track-id") || "track";
      var items = Array.prototype.slice.call(card.querySelectorAll(".book-track-stops li"));
      items.forEach(function (li, idx) {
        var stopKey = trackId + ":" + idx;
        var cb = document.createElement("input");
        cb.type = "checkbox";
        cb.className = "book-track-check";
        cb.checked = Boolean(state[stopKey]);
        cb.setAttribute("aria-label", (isNL ? "Markeer als gelezen: " : "Mark as read: ") + (li.textContent || "").trim());
        cb.addEventListener("change", function () {
          if (cb.checked) {
            state[stopKey] = true;
          } else {
            delete state[stopKey];
          }
          storageSet(TRACK_KEY, JSON.stringify(state));
          updateTrackSummary();
        });
        li.insertBefore(cb, li.firstChild);
      });
    });

    var resetBtn = document.getElementById("book-tracks-reset");
    if (resetBtn) {
      resetBtn.hidden = false;
      resetBtn.addEventListener("click", function () {
        state = {};
        storageRemove(TRACK_KEY);
        document.querySelectorAll(".book-track-check").forEach(function (cb) {
          cb.checked = false;
        });
        updateTrackSummary();
      });
    }

    updateTrackSummary();
  }

  /* =========================================================================
   * 2. Book Content Pages: Sticky Chapter Bar, Chapter Progress, Typography,
   *    Focus Mode & Non-Intrusive Local Resume
   * ========================================================================= */
  function initChapterReader() {
    var article = getArticle();
    if (!article) {
      return;
    }

    var h1 = article.querySelector("h1");
    var sections = Array.prototype.slice.call(article.querySelectorAll("h2[id]"));
    var hasMultiSections = sections.length >= 2;

    // Build section metadata (word count per h2 section for chapter-relative reading time)
    var sectionMeta = sections.map(function (heading, idx) {
      var nextHeading = sections[idx + 1] || null;
      var words = 0;
      var node = heading.nextElementSibling;
      while (node && node !== nextHeading) {
        words += ((node.textContent || "").trim().split(/\s+/).filter(Boolean)).length;
        node = node.nextElementSibling;
      }
      return {
        el: heading,
        id: heading.id,
        title: cleanHeadingText(heading),
        minutes: estimateMinutes(words)
      };
    });

    var bar = document.createElement("div");
    bar.className = "book-reader-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Book reader controls");

    var navWrap = document.createElement("div");
    navWrap.className = "book-reader-nav";

    var prevBtn = null;
    var nextBtn = null;
    var selectEl = null;
    var metaSpan = document.createElement("span");
    metaSpan.className = "book-reader-meta";

    if (hasMultiSections) {
      prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "book-reader-btn";
      prevBtn.textContent = "←";
      prevBtn.title = "Previous chapter or section";
      prevBtn.setAttribute("aria-label", "Previous chapter or section");

      selectEl = document.createElement("select");
      selectEl.className = "book-reader-select";
      selectEl.setAttribute("aria-label", "Jump to chapter or section");
      sectionMeta.forEach(function (sec, idx) {
        var opt = document.createElement("option");
        opt.value = String(idx);
        opt.textContent = sec.title + " (~" + sec.minutes + " min)";
        selectEl.appendChild(opt);
      });

      nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "book-reader-btn";
      nextBtn.textContent = "→";
      nextBtn.title = "Next chapter or section";
      nextBtn.setAttribute("aria-label", "Next chapter or section");

      navWrap.appendChild(prevBtn);
      navWrap.appendChild(selectEl);
      navWrap.appendChild(nextBtn);
    } else {
      var titlePill = document.createElement("span");
      titlePill.style.fontWeight = "700";
      titlePill.textContent = h1 ? cleanHeadingText(h1) : "The Last Light";
      navWrap.appendChild(titlePill);
    }

    var controlsWrap = document.createElement("div");
    controlsWrap.className = "book-reader-controls";
    controlsWrap.appendChild(metaSpan);

    var listenBtn = document.createElement("button");
    listenBtn.type = "button";
    listenBtn.className = "book-reader-btn book-reader-listen";
    listenBtn.innerHTML = "&#9654; " + (isNL ? "Luister" : "Listen");
    listenBtn.setAttribute("aria-label", isNL ? "Beluister dit hoofdstuk (Engels)" : "Listen to audio chapter for this page");

    var typoBtn = document.createElement("button");
    typoBtn.type = "button";
    typoBtn.className = "book-reader-btn";
    typoBtn.textContent = "Aa";
    typoBtn.setAttribute("aria-expanded", "false");
    typoBtn.setAttribute("aria-label", "Reading typography settings");

    var focusBtn = document.createElement("button");
    focusBtn.type = "button";
    focusBtn.className = "book-reader-btn";
    focusBtn.textContent = "Focus";
    focusBtn.setAttribute("aria-pressed", "false");
    focusBtn.setAttribute("aria-label", "Toggle distraction-free focus mode");

    controlsWrap.appendChild(listenBtn);
    controlsWrap.appendChild(typoBtn);
    controlsWrap.appendChild(focusBtn);

    // Typography drawer inside sticky bar
    var typoPanel = document.createElement("div");
    typoPanel.className = "book-typo-panel";
    typoPanel.hidden = true;

    function makePrefGroup(labelText, attrName, storageKey, defaultVal, choices) {
      var group = document.createElement("div");
      group.className = "book-typo-group";
      var label = document.createElement("span");
      label.className = "book-typo-label";
      label.textContent = labelText;
      group.appendChild(label);

      var btns = [];
      function sync() {
        var cur = root.getAttribute(attrName) || defaultVal;
        btns.forEach(function (b) {
          b.setAttribute("aria-pressed", String(b.getAttribute("data-val") === cur));
        });
      }

      choices.forEach(function (ch) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "book-reader-btn";
        b.textContent = ch.label;
        b.setAttribute("data-val", ch.val);
        b.addEventListener("click", function () {
          root.setAttribute(attrName, ch.val);
          storageSet(storageKey, ch.val);
          sync();
        });
        btns.push(b);
        group.appendChild(b);
      });
      sync();
      return group;
    }

    typoPanel.appendChild(makePrefGroup("Font", "data-book-font", PREF_FONT_KEY, "serif", [
      { label: "Serif", val: "serif" },
      { label: "Sans", val: "sans" }
    ]));
    typoPanel.appendChild(makePrefGroup("Size", "data-book-size", PREF_SIZE_KEY, "md", [
      { label: "S", val: "sm" },
      { label: "M", val: "md" },
      { label: "L", val: "lg" }
    ]));
    typoPanel.appendChild(makePrefGroup("Width", "data-book-measure", PREF_MEASURE_KEY, "book", [
      { label: "58ch", val: "narrow" },
      { label: "66ch", val: "book" },
      { label: "76ch", val: "wide" }
    ]));

    typoBtn.addEventListener("click", function () {
      var open = typoPanel.hidden;
      typoPanel.hidden = !open;
      typoBtn.setAttribute("aria-expanded", String(open));
      typoBtn.classList.toggle("is-active", open);
    });

    function setFocusMode(enabled) {
      if (enabled) {
        root.setAttribute("data-book-focus", "true");
        focusBtn.textContent = "Exit Focus (Esc)";
        focusBtn.setAttribute("aria-pressed", "true");
      } else {
        root.removeAttribute("data-book-focus");
        focusBtn.textContent = "Focus";
        focusBtn.setAttribute("aria-pressed", "false");
      }
    }

    focusBtn.addEventListener("click", function () {
      setFocusMode(root.getAttribute("data-book-focus") !== "true");
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && root.getAttribute("data-book-focus") === "true") {
        setFocusMode(false);
        focusBtn.focus();
      }
    });

    bar.appendChild(navWrap);
    bar.appendChild(controlsWrap);
    bar.appendChild(typoPanel);

    if (h1 && h1.parentNode) {
      h1.parentNode.insertBefore(bar, h1.nextSibling);
    } else {
      article.insertBefore(bar, article.firstChild);
    }

    // Optional non-intrusive resume chip on same page ONLY when no incoming #fragment exists
    if (!window.location.hash) {
      var savedHere = readJson(POS_KEY, null);
      if (savedHere && savedHere.pageSlug === pageSlug && savedHere.chapterId && savedHere.chapterPct > 8) {
        var targetEl = document.getElementById(savedHere.chapterId);
        if (targetEl) {
          var chip = document.createElement("div");
          chip.className = "book-resume-banner";
          chip.innerHTML =
            '<div class="book-resume-text">' +
              '<span class="book-resume-kicker">Saved reading position</span>' +
              '<span class="book-resume-title"></span>' +
            '</div>' +
            '<div class="book-resume-actions"></div>';
          chip.querySelector(".book-resume-title").textContent =
            savedHere.chapterTitle + " (~" + Math.round(savedHere.chapterPct) + "%)";
          var acts = chip.querySelector(".book-resume-actions");
          var jumpBtn = document.createElement("button");
          jumpBtn.type = "button";
          jumpBtn.className = "md-button md-button--primary";
          jumpBtn.textContent = "Jump to chapter ↓";
          jumpBtn.addEventListener("click", function () {
            targetEl.scrollIntoView({ behavior: "auto", block: "start" });
            chip.hidden = true;
          });
          var dismissBtn = document.createElement("button");
          dismissBtn.type = "button";
          dismissBtn.className = "book-reader-btn";
          dismissBtn.textContent = "Dismiss";
          dismissBtn.addEventListener("click", function () {
            chip.hidden = true;
          });
          acts.appendChild(jumpBtn);
          acts.appendChild(dismissBtn);
          bar.parentNode.insertBefore(chip, bar.nextSibling);
        }
      }
    }

    var activeIdx = 0;
    var userScrolled = false;
    var saveTimer = null;

    function jumpToSection(idx) {
      if (idx < 0 || idx >= sectionMeta.length) {
        return;
      }
      var target = sectionMeta[idx];
      if (target && target.el) {
        if (window.history && window.history.replaceState) {
          try {
            window.history.replaceState(null, "", "#" + target.id);
          } catch (e) {
            // Ignore restricted history state updates.
          }
        }
        target.el.scrollIntoView({ behavior: "auto", block: "start" });
        updateProgress();
      }
    }

    if (selectEl) {
      selectEl.addEventListener("change", function () {
        jumpToSection(parseInt(selectEl.value, 10));
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        jumpToSection(activeIdx - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        jumpToSection(activeIdx + 1);
      });
    }

    function computeCurrentProgress() {
      var scrollY = window.scrollY || window.pageYOffset || 0;
      var offset = 135;

      if (!hasMultiSections) {
        var docH = Math.max(1, article.offsetHeight - window.innerHeight);
        var relTop = Math.max(0, scrollY - article.offsetTop);
        var pct = Math.max(0, Math.min(100, (relTop / docH) * 100));
        return {
          idx: 0,
          pct: pct,
          title: h1 ? cleanHeadingText(h1) : "The Last Light",
          id: ""
        };
      }

      var curIdx = 0;
      for (var i = 0; i < sectionMeta.length; i += 1) {
        var top = sectionMeta[i].el.getBoundingClientRect().top + scrollY;
        if (top <= scrollY + offset) {
          curIdx = i;
        } else {
          break;
        }
      }

      var startY = sectionMeta[curIdx].el.getBoundingClientRect().top + scrollY;
      var endY = curIdx + 1 < sectionMeta.length
        ? sectionMeta[curIdx + 1].el.getBoundingClientRect().top + scrollY
        : article.getBoundingClientRect().bottom + scrollY;
      var span = Math.max(1, endY - startY - window.innerHeight * 0.45);
      var chPct = Math.max(0, Math.min(100, ((scrollY + offset - startY) / span) * 100));

      return {
        idx: curIdx,
        pct: chPct,
        title: sectionMeta[curIdx].title,
        id: sectionMeta[curIdx].id
      };
    }

    function updateProgress() {
      var info = computeCurrentProgress();
      activeIdx = info.idx;
      currentSectionId = info.id || "";
      bar.style.setProperty("--book-chapter-pct", info.pct.toFixed(1) + "%");
      metaSpan.textContent = Math.round(info.pct) + "%";
      if (audioController && typeof audioController.syncPageListenButton === "function") {
        audioController.syncPageListenButton(listenBtn, currentSectionId);
      }

      if (selectEl && selectEl.value !== String(activeIdx)) {
        selectEl.value = String(activeIdx);
      }
      if (prevBtn) {
        prevBtn.disabled = activeIdx <= 0;
      }
      if (nextBtn) {
        nextBtn.disabled = activeIdx >= sectionMeta.length - 1;
      }

      if (userScrolled && !isBookIndex) {
        if (saveTimer) {
          window.clearTimeout(saveTimer);
        }
        saveTimer = window.setTimeout(function () {
          var cleanUrl = window.location.pathname + (info.id ? "#" + info.id : "");
          storageSet(POS_KEY, JSON.stringify({
            pageSlug: pageSlug,
            href: cleanUrl,
            chapterId: info.id,
            chapterTitle: info.title,
            chapterPct: Math.round(info.pct),
            updatedAt: new Date().toISOString()
          }));
        }, 450);
      }
    }

    var ticking = false;
    window.addEventListener("scroll", function () {
      userScrolled = true;
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(function () {
          ticking = false;
          updateProgress();
        });
      }
    }, { passive: true });

    window.addEventListener("resize", updateProgress, { passive: true });
    listenBtn.addEventListener("click", function () {
      if (audioController && typeof audioController.playForPage === "function") {
        audioController.playForPage(currentSectionId);
      }
    });
    if (audioController && typeof audioController.registerPageListenButton === "function") {
      audioController.registerPageListenButton(listenBtn);
    }
    updateProgress();
  }

  /* =========================================================================
   * 3. Progressive-Enhancement Interactive Worksheets (Appendices A, B, C, D, F)
   *    Zero free-text persistence; transparent rubrics matching the prose.
   * ========================================================================= */

  function makeScorePills(min, max, onChange) {
    var wrap = document.createElement("div");
    wrap.className = "book-ws-pills";
    wrap.setAttribute("role", "group");
    var btns = [];
    var current = null;

    function setValue(val) {
      current = val;
      btns.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === String(val)));
      });
    }

    for (var v = min; v <= max; v += 1) {
      (function (val) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "book-ws-pill";
        b.textContent = String(val);
        b.setAttribute("data-v", String(val));
        b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () {
          setValue(val);
          onChange(val);
        });
        btns.push(b);
        wrap.appendChild(b);
      })(v);
    }

    return {
      el: wrap,
      reset: function () {
        setValue(null);
      },
      getValue: function () {
        return current;
      }
    };
  }

  function makeWsSummaryBar(initialScore, initialBand, initialDetail, onReset) {
    var bar = document.createElement("div");
    bar.className = "book-ws-bar";
    bar.setAttribute("aria-live", "polite");

    var sum = document.createElement("div");
    sum.className = "book-ws-summary";

    var scoreEl = document.createElement("span");
    scoreEl.className = "book-ws-score";
    scoreEl.textContent = initialScore;

    var bandEl = document.createElement("span");
    bandEl.className = "book-ws-band";
    bandEl.textContent = initialBand;

    var detailEl = document.createElement("span");
    detailEl.className = "book-ws-detail";
    detailEl.textContent = initialDetail;

    sum.appendChild(scoreEl);
    sum.appendChild(bandEl);
    sum.appendChild(detailEl);

    var acts = document.createElement("div");
    acts.className = "book-ws-actions";

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "book-reader-btn";
    resetBtn.textContent = "Reset";
    resetBtn.addEventListener("click", onReset);

    var printBtn = document.createElement("button");
    printBtn.type = "button";
    printBtn.className = "book-reader-btn";
    printBtn.textContent = "Print worksheet";
    printBtn.addEventListener("click", function () {
      window.print();
    });

    acts.appendChild(resetBtn);
    acts.appendChild(printBtn);
    bar.appendChild(sum);
    bar.appendChild(acts);

    return {
      el: bar,
      set: function (scoreText, bandText, detailText) {
        scoreEl.textContent = scoreText;
        bandEl.textContent = bandText;
        detailEl.textContent = detailText;
      }
    };
  }

  function enhanceChecklistHeading(headingId, labelSingular) {
    var heading = document.getElementById(headingId);
    if (!heading) {
      return;
    }
    var ul = heading.nextElementSibling;
    while (ul && ul.tagName !== "UL" && !/^H[1-3]$/.test(ul.tagName)) {
      ul = ul.nextElementSibling;
    }
    if (!ul || ul.tagName !== "UL") {
      return;
    }
    var items = Array.prototype.slice.call(ul.querySelectorAll("li"));
    var checkboxes = [];

    items.forEach(function (li) {
      var raw = li.textContent || "";
      if (!/^\s*\[\s?\]/.test(raw)) {
        return;
      }
      var text = raw.replace(/^\s*\[\s?\]\s*/, "");
      li.className = "book-ws-check-item";
      li.textContent = "";
      var lbl = document.createElement("label");
      lbl.className = "book-ws-check-label";
      var cb = document.createElement("input");
      cb.type = "checkbox";
      var sp = document.createElement("span");
      sp.textContent = text;
      lbl.appendChild(cb);
      lbl.appendChild(sp);
      li.appendChild(lbl);
      checkboxes.push(cb);
    });

    if (checkboxes.length === 0) {
      return;
    }

    var summary = makeWsSummaryBar(
      "0 / " + checkboxes.length + " checked",
      labelSingular + " readiness",
      "Check items as you prepare; nothing is sent off-device.",
      function () {
        checkboxes.forEach(function (cb) {
          cb.checked = false;
        });
        recalc();
      }
    );

    function recalc() {
      var done = checkboxes.filter(function (cb) {
        return cb.checked;
      }).length;
      var band = done === checkboxes.length
        ? "All items ready."
        : (done === 0 ? labelSingular + " readiness" : "In progress — " + (checkboxes.length - done) + " remaining.");
      summary.set(
        done + " / " + checkboxes.length + " checked",
        band,
        "Click Print worksheet for a clean paper copy."
      );
    }

    checkboxes.forEach(function (cb) {
      cb.addEventListener("change", recalc);
    });

    ul.parentNode.insertBefore(summary.el, ul);
  }

  /* Appendix A: Quick 5-Question Delegation Triage */
  function initAppendixA() {
    var anchor = document.getElementById("a6-task-classification-worksheet");
    if (!anchor) {
      return;
    }
    var card = document.createElement("div");
    card.className = "book-triage-card";
    card.innerHTML =
      '<strong>Interactive Quick Triage (Appendix A Decision Tree)</strong>' +
      '<div class="book-triage-grid">' +
        '<div class="book-triage-field">' +
          '<label for="triage-redzone">1. Red-Zone task? (Identity, high-stakes judgment, or ethical sign-off)</label>' +
          '<select id="triage-redzone"><option value="no">No — not Red-Zone</option><option value="yes">Yes — Red-Zone</option></select>' +
        '</div>' +
        '<div class="book-triage-field">' +
          '<label for="triage-map">2. Do you have the Map to catch subtle errors?</label>' +
          '<select id="triage-map"><option value="yes">Yes — I can verify independently</option><option value="no">No — still building the Map</option></select>' +
        '</div>' +
        '<div class="book-triage-field">' +
          '<label for="triage-tier">3. Skill tier for your role</label>' +
          '<select id="triage-tier">' +
            '<option value="core">Core (defines your craft)</option>' +
            '<option value="supervisory">Supervisory (must judge, not hand-craft)</option>' +
            '<option value="disposable">Disposable (mechanical toil)</option>' +
          '</select>' +
        '</div>' +
        '<div class="book-triage-field">' +
          '<label for="triage-rev">4. Blast radius / reversibility</label>' +
          '<select id="triage-rev"><option value="reversible">Reversible / local</option><option value="irreversible">Irreversible / external</option></select>' +
        '</div>' +
      '</div>' +
      '<div class="book-triage-result" aria-live="polite"></div>';

    var selRed = card.querySelector("#triage-redzone");
    var selMap = card.querySelector("#triage-map");
    var selTier = card.querySelector("#triage-tier");
    var selRev = card.querySelector("#triage-rev");
    var res = card.querySelector(".book-triage-result");

    function update() {
      var mode = "";
      var why = "";
      if (selRed.value === "yes") {
        mode = "Mode 1 — Conscious Refusal (Human-Only / Stage 6)";
        why = "Red-Zone tasks stay human-authored. Use AI at most as an external critic after you draft.";
      } else if (selMap.value === "no" && selTier.value === "core") {
        mode = "Mode 1 / Mode 2 — Build the Map First (Assisted Learning)";
        why = "Delegating a Core skill without a Map creates Cognitive Debt. Do a manual pass first, or use AI strictly as Socratic tutor.";
      } else if (selRev.value === "irreversible") {
        mode = "Mode 3 — Supervised Draft with Mandatory Independent Verification";
        why = "AI may prepare drafts or diffs, but a human sign-off and deterministic verification gate must precede execution.";
      } else if (selTier.value === "disposable") {
        mode = "Mode 4 / Mode 5 — Deterministic Script or Full Delegation with Spot Audit";
        why = "Low-risk mechanical toil belongs in a repeatable script or cheap worker lane with an observable output check.";
      } else if (selTier.value === "supervisory") {
        mode = "Mode 3 / Mode 4 — Directed Delegation + Verification Checklist";
        why = "Specify exact acceptance invariants up front and verify boundary behavior rather than line-by-line generation.";
      } else {
        mode = "Mode 2 / Mode 3 — Collaborative Co-Authoring (Preserve Judgment)";
        why = "You hold the Map on a Core task: delegate boilerplate, keep architectural trade-offs and final review human.";
      }
      res.innerHTML = "";
      var strong = document.createElement("strong");
      strong.style.color = "var(--md-accent-fg-color)";
      strong.textContent = mode;
      var p = document.createElement("div");
      p.style.marginTop = "0.25rem";
      p.textContent = why;
      res.appendChild(strong);
      res.appendChild(p);
    }

    [selRed, selMap, selTier, selRev].forEach(function (s) {
      s.addEventListener("change", update);
    });
    update();
    anchor.parentNode.insertBefore(card, anchor.nextSibling);
  }

  /* Appendix B: B.5 Part C (8 diagnostic questions, 0-4, /32) + Part D Fluency Check */
  function initAppendixB() {
    var partC = document.getElementById("part-c-diagnostic-questions");
    if (partC) {
      var wrap = partC.nextElementSibling;
      while (wrap && !wrap.querySelector("table") && wrap.tagName !== "TABLE") {
        wrap = wrap.nextElementSibling;
      }
      var table = wrap ? (wrap.tagName === "TABLE" ? wrap : wrap.querySelector("table")) : null;
      if (table) {
        var rows = Array.prototype.slice.call(table.querySelectorAll("tbody tr"));
        var controllers = [];

        function recalc() {
          var answered = 0;
          var total = 0;
          controllers.forEach(function (c) {
            var v = c.getValue();
            if (v !== null) {
              answered += 1;
              total += v;
            }
          });
          var band = "Select 0–4 for each question to compute your score.";
          var action = "0 = Never · 1 = Rarely · 2 = Sometimes · 3 = Often · 4 = Constantly";
          if (answered > 0) {
            if (total <= 4) {
              band = "0–4 · Healthy — Good Map maintenance";
              action = "Continue current practices. Re-assess quarterly.";
            } else if (total <= 12) {
              band = "5–12 · Specific gaps — Premature migration likely";
              action = "Return one task to a lower stage and rebuild verification depth.";
            } else if (total <= 24) {
              band = "13–24 · Systemic concern — Understanding eroding";
              action = "Run an immediate audit (Appendix C) and institute Stage 6 on one Core task.";
            } else {
              band = "25–32 · Critical — Professional formation at risk";
              action = "Halt delegation on Core tasks immediately; schedule a manual rebuild.";
            }
          }
          summary.set(total + " / 32 (" + answered + "/8 answered)", band, action);
        }

        var summary = makeWsSummaryBar(
          "0 / 32 (0/8 answered)",
          "Personal Maturity Diagnostic (Part C)",
          "0 = Never · 1 = Rarely · 2 = Sometimes · 3 = Often · 4 = Constantly",
          function () {
            controllers.forEach(function (c) {
              c.reset();
            });
            recalc();
          }
        );

        rows.forEach(function (tr) {
          var cells = tr.querySelectorAll("td");
          if (cells.length >= 3) {
            var ctrl = makeScorePills(0, 4, recalc);
            cells[2].textContent = "";
            cells[2].appendChild(ctrl.el);
            controllers.push(ctrl);
          }
        });

        wrap.parentNode.insertBefore(summary.el, wrap);
      }
    }

    enhanceChecklistHeading("part-d-stage-fluency-check", "Stage fluency");
  }

  /* Appendix C: C.2 Cognitive Debt Worksheet (15 questions across Sections A/B/C, /60) */
  function initAppendixC() {
    var secIds = [
      { id: "section-a-production-understanding-gap", name: "Production-Understanding Gap", method: "EXPLAIN / TEACH" },
      { id: "section-b-map-degradation", name: "Map Degradation", method: "RECONSTRUCT / TRANSFER" },
      { id: "section-c-verification-decay", name: "Verification Decay", method: "TEST" }
    ];
    var anchor = document.getElementById("c2-cognitive-debt-identification-worksheet");
    if (!anchor) {
      return;
    }

    var allCtrls = [];
    var sectionGroups = [];

    function recalc() {
      var total = 0;
      var answered = 0;
      var secScores = sectionGroups.map(function (g) {
        var s = 0;
        g.ctrls.forEach(function (item) {
          var v = item.ctrl.getValue();
          if (v !== null) {
            s += v;
            total += v;
            answered += 1;
          }
        });
        return { name: g.name, method: g.method, score: s };
      });

      var band = "Score all 15 questions (0–4) across Sections A, B, and C.";
      var detail = "Subtotals: A 0/20 · B 0/20 · C 0/20";
      if (answered > 0) {
        if (total <= 5) {
          band = "0–5 · Low debt — Normal AI-assisted work";
        } else if (total <= 15) {
          band = "6–15 · Moderate debt — Targeted repayment recommended";
        } else if (total <= 30) {
          band = "16–30 · Significant debt — Understanding erosion underway";
        } else {
          band = "31–60 · Severe debt — Halt affected delegation & rebuild manually";
        }
        var sorted = secScores.slice().sort(function (a, b) {
          return b.score - a.score;
        });
        var top = sorted[0];
        detail =
          "A: " + secScores[0].score + "/20 · B: " + secScores[1].score + "/20 · C: " + secScores[2].score + "/20" +
          (top.score > 0 ? " · Highest debt: " + top.name + " -> Start with " + top.method : "");
      }
      summary.set(total + " / 60 (" + answered + "/15 answered)", band, detail);
    }

    var summary = makeWsSummaryBar(
      "0 / 60 (0/15 answered)",
      "Cognitive Debt Interactive Scorer (C.2)",
      "Answers stay in memory only and reset on reload for privacy.",
      function () {
        allCtrls.forEach(function (c) {
          c.reset();
        });
        recalc();
      }
    );

    secIds.forEach(function (sec) {
      var h = document.getElementById(sec.id);
      if (!h) {
        return;
      }
      var cur = h.nextElementSibling;
      while (cur && !cur.querySelector("table") && cur.tagName !== "TABLE" && !/^H[1-3]$/.test(cur.tagName)) {
        cur = cur.nextElementSibling;
      }
      var tbl = cur ? (cur.tagName === "TABLE" ? cur : cur.querySelector("table")) : null;
      if (!tbl) {
        return;
      }
      var grp = { name: sec.name, method: sec.method, ctrls: [] };
      Array.prototype.slice.call(tbl.querySelectorAll("tbody tr")).forEach(function (tr) {
        var cells = tr.querySelectorAll("td");
        if (cells.length >= 3) {
          var ctrl = makeScorePills(0, 4, recalc);
          cells[2].textContent = "";
          cells[2].appendChild(ctrl.el);
          allCtrls.push(ctrl);
          grp.ctrls.push({ ctrl: ctrl });
        }
      });
      sectionGroups.push(grp);
    });

    if (allCtrls.length > 0) {
      var scoreHeading = document.getElementById("scoring-interpretation");
      if (scoreHeading && scoreHeading.parentNode) {
        scoreHeading.parentNode.insertBefore(summary.el, scoreHeading);
      } else {
        anchor.parentNode.insertBefore(summary.el, anchor.nextSibling);
      }
    }
  }

  /* Appendix D: Pre-Term Classroom Checklist */
  function initAppendixD() {
    enhanceChecklistHeading("pre-term-checklist", "Pre-term classroom");
  }

  /* Appendix F: F.7 Governance Self-Assessment (6 dimensions x 5 statements, 1-5, /150) */
  function initAppendixF() {
    var f7 = document.getElementById("f7-governance-self-assessment");
    if (!f7) {
      return;
    }
    var dims = [
      { id: "dimension-1-policy-and-governance-1-5", name: "Policy & Governance" },
      { id: "dimension-2-risk-management-1-5", name: "Risk Management" },
      { id: "dimension-3-ai-literacy-and-training-1-5", name: "AI Literacy & Training" },
      { id: "dimension-4-human-oversight-and-verification-1-5", name: "Human Oversight & Verification" },
      { id: "dimension-5-transparency-and-disclosure-1-5", name: "Transparency & Disclosure" },
      { id: "dimension-6-data-protection-and-tool-governance-1-5", name: "Data Protection & Tool Governance" }
    ];

    var allCtrls = [];
    var dimGroups = [];

    function recalc() {
      var total = 0;
      var answered = 0;
      var scores = dimGroups.map(function (g) {
        var sum = 0;
        var count = 0;
        g.ctrls.forEach(function (c) {
          var v = c.getValue();
          if (v !== null) {
            sum += v;
            total += v;
            count += 1;
            answered += 1;
          }
        });
        return { name: g.name, sum: sum, count: count };
      });

      var level = "Rate statements 1–5 across all 6 dimensions to calculate organizational maturity.";
      var detail = "1 = Absent · 2 = Emerging · 3 = Developing · 4 = Operational · 5 = Optimized";
      if (answered > 0) {
        if (total <= 30) {
          level = "6–30 · Nascent — Establish owner, adopt policy, launch Phase 1 training";
        } else if (total <= 60) {
          level = "31–60 · Emerging — Classify risks, implement Six Rules, deploy disclosure templates";
        } else if (total <= 90) {
          level = "61–90 · Developing — Standardize controls, expand to Phase 2, audit disclosure";
        } else if (total <= 120) {
          level = "91–120 · Operational — Optimize quality, launch community, align EU AI Act deadlines";
        } else {
          level = "121–150 · Advanced — Continuous improvement, benchmark, mentor others";
        }
        var rated = scores.filter(function (s) {
          return s.count > 0;
        });
        rated.sort(function (a, b) {
          return a.sum - b.sum;
        });
        detail = scores.map(function (s, idx) {
          return "D" + (idx + 1) + ": " + s.sum + "/25";
        }).join(" · ") + (rated.length ? " | Lowest priority: " + rated[0].name : "");
      }
      summary.set(total + " / 150 (" + answered + "/30 rated)", level, detail);
    }

    var summary = makeWsSummaryBar(
      "0 / 150 (0/30 rated)",
      "Governance Maturity Self-Assessment (F.7)",
      "1 = Absent · 2 = Emerging · 3 = Developing · 4 = Operational · 5 = Optimized",
      function () {
        allCtrls.forEach(function (c) {
          c.reset();
        });
        recalc();
      }
    );

    dims.forEach(function (d) {
      var h = document.getElementById(d.id);
      if (!h) {
        return;
      }
      var cur = h.nextElementSibling;
      while (cur && !cur.querySelector("table") && cur.tagName !== "TABLE" && !/^H[1-3]$/.test(cur.tagName)) {
        cur = cur.nextElementSibling;
      }
      var tbl = cur ? (cur.tagName === "TABLE" ? cur : cur.querySelector("table")) : null;
      if (!tbl) {
        return;
      }
      var grp = { name: d.name, ctrls: [] };
      Array.prototype.slice.call(tbl.querySelectorAll("tbody tr")).forEach(function (tr) {
        var cells = tr.querySelectorAll("td");
        if (cells.length >= 3) {
          var ctrl = makeScorePills(1, 5, recalc);
          cells[2].textContent = "";
          cells[2].appendChild(ctrl.el);
          allCtrls.push(ctrl);
          grp.ctrls.push(ctrl);
        }
      });
      dimGroups.push(grp);
    });

    if (allCtrls.length > 0) {
      var sumHeading = document.getElementById("scoring-summary");
      if (sumHeading && sumHeading.parentNode) {
        sumHeading.parentNode.insertBefore(summary.el, sumHeading);
      } else {
        f7.parentNode.insertBefore(summary.el, f7.nextSibling);
      }
    }
  }

  /* =========================================================================
   * 4. Unified Spoken Audio Companion + Sticky Bottom Mini-Player
   *    Lazy preload="none" (0 MP3 bytes until user plays), localStorage resume
   *    (lvh-book-audio-v1), 8 chapters, page-aware Listen button.
   * ========================================================================= */
  var DEFAULT_AUDIO_DATA = {
    duration: 2239.9,
    chapters: [
      { num: 1, start: 0.0, end: 235.77, short: "Prologue & Introduction", title: "1. Prologue & Introduction — The Question Is Not Replacement", href: "front-matter/" },
      { num: 2, start: 235.77, end: 502.71, short: "Part I · Diagnosis", title: "2. Part I — The Mirror, The Delegate, Cognitive Debt & The Procedure", href: "part-1-diagnosis/" },
      { num: 3, start: 502.71, end: 802.76, short: "Part II · Inside the Mind", title: "3. Part II — Upward Migration, The New Bottleneck, Deep Work & State", href: "part-2-the-mind/" },
      { num: 4, start: 802.76, end: 1104.9, short: "Part III (A) · Delegation & Map", title: "4. Part III (A) — Conscious Delegation, Cost of Refusal, The Map & Homesteading", href: "part-3-practical-core/#chapter-9-conscious-delegation" },
      { num: 5, start: 1104.9, end: 1402.46, short: "Part III (B) · Verify, SDD & Teaching", title: "5. Part III (B) — Verification, State Driven Development & Insight-Proof Teaching", href: "part-3-practical-core/#chapter-13-verification" },
      { num: 6, start: 1402.46, end: 1722.56, short: "Part IV · Civilizational Horizon", title: "6. Part IV — The Successor Environment, Governance, After Work & Worthy Ancestors", href: "part-4-civilizational-horizon/" },
      { num: 7, start: 1722.56, end: 1980.48, short: "Part V · Last Light & Ancestry", title: "7. Part V — Last Light Practices, The Edge & Ancestry", href: "part-5-culmination/" },
      { num: 8, start: 1980.48, end: 2239.88, short: "Appendices A–G · Toolkits", title: "8. Operational Toolkits — Walking Through Appendices A through G", href: "appendix-a-decision-tree/" }
    ]
  };

  function formatMmSs(sec) {
    var s = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  function formatAriaTime(sec) {
    var s = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + " minutes " + r + " seconds";
  }

  function resolveChapterForPage(slug, secId) {
    if (slug.indexOf("front-matter") !== -1) {
      return 1;
    }
    if (slug.indexOf("part-1") !== -1) {
      return 2;
    }
    if (slug.indexOf("part-2") !== -1) {
      return 3;
    }
    if (slug.indexOf("part-3") !== -1) {
      var id = (secId || (window.location.hash ? window.location.hash.slice(1) : "") || "").toLowerCase();
      if (
        id.indexOf("chapter-13") === 0 ||
        id.indexOf("chapter-14") === 0 ||
        id.indexOf("chapter-15") === 0
      ) {
        return 5;
      }
      return 4;
    }
    if (slug.indexOf("part-4") !== -1) {
      return 6;
    }
    if (slug.indexOf("part-5") !== -1) {
      return 7;
    }
    if (slug.indexOf("appendix-") !== -1) {
      return 8;
    }
    return 1;
  }

  function initBookAudio() {
    var chapters = DEFAULT_AUDIO_DATA.chapters.slice();
    var fallbackDuration = DEFAULT_AUDIO_DATA.duration;
    var mp3Url = audioBase + "the-last-light-audio-guide.mp3";
    var manifestUrl = audioBase + "the-last-light-chapters.json";

    var deck = document.getElementById("audio-guide");
    var audio = document.getElementById("book-audio-el");
    if (!audio) {
      audio = document.createElement("audio");
      audio.id = "book-audio-el";
      audio.preload = "none";
      audio.setAttribute("data-src", mp3Url);
      document.body.appendChild(audio);
    } else if (!audio.getAttribute("data-src")) {
      audio.setAttribute("data-src", mp3Url);
    }

    var playBtn = document.getElementById("book-audio-play");
    var backBtn = document.getElementById("book-audio-back");
    var fwdBtn = document.getElementById("book-audio-fwd");
    var scrub = document.getElementById("book-audio-scrub");
    var curEl = document.getElementById("book-audio-cur");
    var durEl = document.getElementById("book-audio-dur");
    var titleEl = document.getElementById("book-audio-now-title");
    var speedBtn = document.getElementById("book-audio-speed");
    var resumeBanner = document.getElementById("book-audio-resume");
    var resumeText = document.getElementById("book-audio-resume-text");
    var resumeYes = document.getElementById("book-audio-resume-yes");
    var resumeReset = document.getElementById("book-audio-resume-reset");

    // Build Sticky Bottom Mini-Player (available on every /book/ page)
    var mini = document.getElementById("book-mini-player");
    if (!mini) {
      mini = document.createElement("aside");
      mini.id = "book-mini-player";
      mini.className = "book-mini-player";
      mini.setAttribute("role", "region");
      mini.setAttribute("aria-label", isNL ? "Audiobegeleiding minispeler" : "Audio companion mini-player");
      mini.innerHTML =
        '<div class="book-mini-track" id="book-mini-track" title="Seek audio">' +
          '<div class="book-mini-fill" id="book-mini-fill"></div>' +
        '</div>' +
        '<div class="book-mini-inner">' +
          '<button type="button" id="book-mini-play" class="book-mini-btn is-primary" aria-label="Play or pause audio">&#9654;</button>' +
          '<button type="button" id="book-mini-back" class="book-mini-btn book-mini-skip" aria-label="Skip back 15 seconds">&minus;15s</button>' +
          '<button type="button" id="book-mini-fwd" class="book-mini-btn book-mini-skip" aria-label="Skip forward 30 seconds">+30s</button>' +
          '<div id="book-mini-title" class="book-mini-title"></div>' +
          '<span id="book-mini-time" class="book-mini-time">0:00 / 0:00</span>' +
          '<button type="button" id="book-mini-speed" class="book-mini-btn" aria-label="Change playback speed">1&times;</button>' +
          '<button type="button" id="book-mini-close" class="book-mini-btn" aria-label="Close audio player">&#10005;</button>' +
        '</div>';
      document.body.appendChild(mini);
    }

    var miniTrack = document.getElementById("book-mini-track");
    var miniFill = document.getElementById("book-mini-fill");
    var miniPlay = document.getElementById("book-mini-play");
    var miniBack = document.getElementById("book-mini-back");
    var miniFwd = document.getElementById("book-mini-fwd");
    var miniTitle = document.getElementById("book-mini-title");
    var miniTime = document.getElementById("book-mini-time");
    var miniSpeed = document.getElementById("book-mini-speed");
    var miniClose = document.getElementById("book-mini-close");

    var savedState = readJson(AUDIO_KEY, {});
    var speedIdx = 1;
    if (typeof savedState.speed === "number") {
      var foundSpeedIdx = AUDIO_SPEEDS.indexOf(savedState.speed);
      if (foundSpeedIdx !== -1) {
        speedIdx = foundSpeedIdx;
      }
    }

    var hasStarted = false;
    var srcAttached = false;
    var miniDismissed = false;
    var lastSavedMs = 0;
    var pageListenBtn = null;

    function getDuration() {
      return audio && audio.duration && isFinite(audio.duration) ? audio.duration : fallbackDuration;
    }

    function activeChapterFor(t) {
      var cur = chapters[0];
      for (var i = 0; i < chapters.length; i += 1) {
        if (t + 0.25 >= chapters[i].start) {
          cur = chapters[i];
        }
      }
      return cur;
    }

    function getChapterByNum(num) {
      for (var i = 0; i < chapters.length; i += 1) {
        if (chapters[i].num === Number(num)) {
          return chapters[i];
        }
      }
      return chapters[0];
    }

    function persistAudioState(timeSec) {
      var dur = getDuration();
      var payload = {
        speed: AUDIO_SPEEDS[speedIdx],
        updatedAt: new Date().toISOString()
      };
      if (isFinite(timeSec) && timeSec > 5 && timeSec < dur - 15) {
        payload.time = Math.floor(timeSec);
      } else {
        payload.time = 0;
      }
      storageSet(AUDIO_KEY, JSON.stringify(payload));
    }

    function ensureSrc() {
      if (srcAttached) {
        return;
      }
      var s = audio.getAttribute("data-src") || mp3Url;
      audio.src = s;
      srcAttached = true;
    }

    function hideResume() {
      if (resumeBanner) {
        resumeBanner.classList.remove("is-visible");
      }
    }

    function syncSpeedLabels() {
      var txt = AUDIO_SPEEDS[speedIdx] + "\u00d7";
      if (speedBtn) {
        speedBtn.textContent = txt;
      }
      if (miniSpeed) {
        miniSpeed.textContent = txt;
      }
    }

    function updateMiniVisibility() {
      if (!mini) {
        return;
      }
      var open = false;
      if (hasStarted && !miniDismissed) {
        if (deck) {
          var rect = deck.getBoundingClientRect();
          open = rect.bottom < 32;
        } else {
          open = true;
        }
      }
      mini.classList.toggle("is-open", open);
      root.classList.toggle("has-book-mini-player", open);
    }

    function syncPageListenButton(btn, secId) {
      if (!btn) {
        return;
      }
      var targetNum = resolveChapterForPage(pageSlug, secId);
      var targetCh = getChapterByNum(targetNum);
      var playing = Boolean(audio && !audio.paused && !audio.ended);
      var curCh = activeChapterFor(audio ? audio.currentTime || 0 : 0);
      var isThisPlaying = playing && curCh && curCh.num === targetNum;
      btn.classList.toggle("is-playing", isThisPlaying);
      btn.setAttribute("aria-pressed", String(isThisPlaying));
      if (isThisPlaying) {
        btn.innerHTML = "&#10074;&#10074; " + (isNL ? "Pauze" : "Pause");
      } else {
        btn.innerHTML = "&#9654; " + (isNL ? "Luister" : "Listen");
      }
      btn.title = (isNL ? "Beluister hoofdstuk " : "Listen to Ch. ") + targetCh.num + ": " + targetCh.short + " (" + formatMmSs(targetCh.start) + ")";
    }

    function syncUI() {
      var dur = getDuration();
      var t = audio ? audio.currentTime || 0 : 0;
      if (scrub) {
        scrub.max = dur.toFixed(2);
        scrub.value = t.toFixed(2);
        scrub.setAttribute("aria-valuetext", formatAriaTime(t) + " of " + formatAriaTime(dur));
      }
      if (curEl) {
        curEl.textContent = formatMmSs(t);
      }
      if (durEl) {
        durEl.textContent = formatMmSs(Math.round(dur));
      }
      if (miniTime) {
        miniTime.textContent = formatMmSs(t) + " / " + formatMmSs(Math.round(dur));
      }
      if (miniFill) {
        miniFill.style.width = (dur > 0 ? Math.min(100, (t / dur) * 100) : 0).toFixed(2) + "%";
      }

      var ch = activeChapterFor(t);
      if (ch) {
        if (titleEl) {
          titleEl.textContent = ch.title;
        }
        if (miniTitle) {
          miniTitle.textContent = ch.title;
        }
        document.querySelectorAll("[data-audio-ch-card]").forEach(function (card) {
          card.classList.toggle("is-active", Number(card.getAttribute("data-audio-ch-card")) === ch.num);
        });
      }

      var playing = Boolean(audio && !audio.paused && !audio.ended);
      if (playBtn) {
        playBtn.innerHTML = playing ? "&#10074;&#10074; " + (isNL ? "Pauze" : "Pause") : "&#9654; " + (isNL ? "Afspelen" : "Play");
      }
      if (miniPlay) {
        miniPlay.innerHTML = playing ? "&#10074;&#10074;" : "&#9654;";
      }
      if (pageListenBtn) {
        syncPageListenButton(pageListenBtn, currentSectionId);
      }
      updateMiniVisibility();
    }

    function seekAndPlay(seconds) {
      hasStarted = true;
      miniDismissed = false;
      hideResume();
      ensureSrc();
      function go() {
        audio.currentTime = Math.max(0, seconds);
        audio.playbackRate = AUDIO_SPEEDS[speedIdx];
        var p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch(function () {});
        }
        syncUI();
      }
      if (audio.readyState >= 1) {
        go();
      } else {
        audio.addEventListener("loadedmetadata", function onMeta() {
          audio.removeEventListener("loadedmetadata", onMeta);
          go();
        });
        audio.load();
      }
    }

    function togglePlay() {
      hasStarted = true;
      miniDismissed = false;
      hideResume();
      ensureSrc();
      if (audio.paused) {
        audio.playbackRate = AUDIO_SPEEDS[speedIdx];
        var p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch(function () {});
        }
      } else {
        audio.pause();
      }
      syncUI();
    }

    function jumpSeconds(delta) {
      ensureSrc();
      var dur = getDuration();
      var target = Math.min(dur, Math.max(0, (audio.currentTime || 0) + delta));
      if (audio.readyState >= 1) {
        audio.currentTime = target;
        syncUI();
      } else {
        seekAndPlay(target);
      }
    }

    function jumpChapter(num) {
      var ch = getChapterByNum(num);
      if (!ch) {
        return;
      }
      seekAndPlay(ch.start);
    }

    function cycleSpeed() {
      speedIdx = (speedIdx + 1) % AUDIO_SPEEDS.length;
      var r = AUDIO_SPEEDS[speedIdx];
      audio.playbackRate = r;
      syncSpeedLabels();
      persistAudioState(hasStarted ? audio.currentTime : (savedState.time || 0));
    }

    function playForPage(secId) {
      var targetNum = resolveChapterForPage(pageSlug, secId);
      var playing = Boolean(audio && !audio.paused && !audio.ended);
      var curCh = activeChapterFor(audio.currentTime || 0);
      if (playing && curCh && curCh.num === targetNum) {
        audio.pause();
        syncUI();
        return;
      }
      if (hasStarted && audio.paused && curCh && curCh.num === targetNum && !miniDismissed) {
        togglePlay();
        return;
      }
      jumpChapter(targetNum);
    }

    // Resume banner on book index when saved position exists
    var savedTime = typeof savedState.time === "number" ? savedState.time : 0;
    if (savedTime > 15 && savedTime < fallbackDuration - 20 && resumeBanner && resumeText) {
      var savedCh = activeChapterFor(savedTime);
      resumeText.textContent = isNL
        ? "Verder luisteren op " + formatMmSs(savedTime) + " (" + savedCh.short + ")?"
        : "Resume audio at " + formatMmSs(savedTime) + " (" + savedCh.short + ")?";
      resumeBanner.classList.add("is-visible");
      if (resumeYes) {
        resumeYes.addEventListener("click", function () {
          seekAndPlay(savedTime);
        });
      }
      if (resumeReset) {
        resumeReset.addEventListener("click", function () {
          persistAudioState(0);
          hideResume();
          seekAndPlay(0);
        });
      }
    }

    if (playBtn) {
      playBtn.addEventListener("click", togglePlay);
    }
    if (backBtn) {
      backBtn.addEventListener("click", function () { jumpSeconds(-15); });
    }
    if (fwdBtn) {
      fwdBtn.addEventListener("click", function () { jumpSeconds(30); });
    }
    if (speedBtn) {
      speedBtn.addEventListener("click", cycleSpeed);
    }
    if (scrub) {
      scrub.addEventListener("input", function () {
        hasStarted = true;
        miniDismissed = false;
        hideResume();
        ensureSrc();
        var target = Number(scrub.value);
        if (audio.readyState >= 1) {
          audio.currentTime = target;
          syncUI();
        } else {
          seekAndPlay(target);
        }
      });
    }

    if (miniPlay) {
      miniPlay.addEventListener("click", togglePlay);
    }
    if (miniBack) {
      miniBack.addEventListener("click", function () { jumpSeconds(-15); });
    }
    if (miniFwd) {
      miniFwd.addEventListener("click", function () { jumpSeconds(30); });
    }
    if (miniSpeed) {
      miniSpeed.addEventListener("click", cycleSpeed);
    }
    if (miniClose) {
      miniClose.addEventListener("click", function () {
        audio.pause();
        miniDismissed = true;
        updateMiniVisibility();
        if (pageListenBtn) {
          syncPageListenButton(pageListenBtn, currentSectionId);
        }
      });
    }
    if (miniTrack) {
      miniTrack.addEventListener("click", function (ev) {
        var rect = miniTrack.getBoundingClientRect();
        if (!rect.width) {
          return;
        }
        var ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
        var target = ratio * getDuration();
        if (audio.readyState >= 1) {
          audio.currentTime = target;
          syncUI();
        } else {
          seekAndPlay(target);
        }
      });
    }

    document.querySelectorAll("[data-audio-ch]").forEach(function (el) {
      el.addEventListener("click", function () {
        jumpChapter(el.getAttribute("data-audio-ch"));
      });
    });

    audio.addEventListener("timeupdate", function () {
      syncUI();
      var now = Date.now();
      if (now - lastSavedMs > 8000) {
        lastSavedMs = now;
        persistAudioState(audio.currentTime);
      }
    });
    audio.addEventListener("pause", function () {
      persistAudioState(audio.currentTime);
      syncUI();
    });
    audio.addEventListener("play", syncUI);
    audio.addEventListener("loadedmetadata", syncUI);
    audio.addEventListener("ended", function () {
      persistAudioState(0);
      syncUI();
    });

    window.addEventListener("pagehide", function () {
      if (hasStarted) {
        persistAudioState(audio.currentTime);
      }
    });
    window.addEventListener("scroll", updateMiniVisibility, { passive: true });

    // Hydrate exact ffprobe timestamps from the-last-light-chapters.json when served over HTTP(S)
    if (window.fetch && window.location.protocol !== "file:") {
      window.fetch(manifestUrl).then(function (r) {
        return r.ok ? r.json() : null;
      }).then(function (data) {
        if (!data || !Array.isArray(data.chapters) || data.chapters.length === 0) {
          return;
        }
        chapters = data.chapters;
        if (typeof data.duration === "number" && isFinite(data.duration)) {
          fallbackDuration = data.duration;
        }
        document.querySelectorAll("[data-audio-ch]").forEach(function (pill) {
          var ch = getChapterByNum(pill.getAttribute("data-audio-ch"));
          if (ch) {
            pill.innerHTML = "&#9654;&nbsp;" + formatMmSs(ch.start);
          }
        });
        syncUI();
      }).catch(function () {
        // Fallback timestamps remain active.
      });
    }

    syncSpeedLabels();
    syncUI();

    return {
      playForPage: playForPage,
      jumpChapter: jumpChapter,
      syncPageListenButton: syncPageListenButton,
      registerPageListenButton: function (btn) {
        pageListenBtn = btn;
        syncPageListenButton(btn, currentSectionId);
      }
    };
  }

  function init() {
    audioController = initBookAudio();
    if (isBookIndex) {
      initBookIndex();
    } else {
      initChapterReader();
    }

    if (pageSlug.indexOf("appendix-a") !== -1) {
      initAppendixA();
    } else if (pageSlug.indexOf("appendix-b") !== -1) {
      initAppendixB();
    } else if (pageSlug.indexOf("appendix-c") !== -1) {
      initAppendixC();
    } else if (pageSlug.indexOf("appendix-d") !== -1) {
      initAppendixD();
    } else if (pageSlug.indexOf("appendix-f") !== -1) {
      initAppendixF();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

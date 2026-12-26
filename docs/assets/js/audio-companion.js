/* Lenny Guides — Shared Chaptered Audio Companion
 * Auto-mounts on <section class="lvh-audio-guide" data-src="..." data-chapters='...' data-key="...">
 * Zero external dependencies, preload="none", localStorage resume, MkDocs Material instant-nav safe.
 */
(function () {
  "use strict";

  var SPEEDS = [1, 1.25, 1.5, 2];
  var RATE_KEY = "lvh_audio_rate_v1";
  var POS_PREFIX = "lvh_audio_pos_v1:";
  var activeAudio = null;

  var translations = {
    en: {
      guide: "Audio Companion", chapter: "chapter", chapters: "chapters", download: "Download MP3 audio",
      play: "Play", pause: "Pause", back: "Rewind 15 seconds", forward: "Skip forward 30 seconds",
      speed: "Playback speed", seek: "Seek audio position", list: "Audio chapters",
      resume: "Resume at ", error: "Playback unavailable. Open the MP3 link.",
      done: "Finished. Press Play or choose a chapter to listen again."
    },
    nl: {
      guide: "Audiogids [EN]", chapter: "hoofdstuk", chapters: "hoofdstukken", download: "MP3 downloaden [EN]",
      play: "Speel af", pause: "Pauze", back: "15 seconden terug", forward: "30 seconden vooruit",
      speed: "Afspeelsnelheid", seek: "Afspeelpositie", list: "Hoofdstukken",
      resume: "Verder luisteren vanaf ", error: "Afspelen lukt niet. Open de MP3-link.",
      done: "Afgelopen. Kies een hoofdstuk of speel de opname opnieuw af."
    },
    fr: {
      guide: "Guide audio [EN]", chapter: "chapitre", chapters: "chapitres", download: "Télécharger le MP3 [EN]",
      play: "Écouter", pause: "Pause", back: "Reculer de 15 secondes", forward: "Avancer de 30 secondes",
      speed: "Vitesse de lecture", seek: "Position de lecture", list: "Chapitres",
      resume: "Reprendre à ", error: "Lecture impossible. Ouvrez le lien MP3.",
      done: "Lecture terminée. Choisissez un chapitre ou relancez la lecture."
    }
  };
  var labels = translations[document.documentElement.lang] || translations.en;

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) sec = 0;
    var s = Math.floor(sec);
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_err) {
      return null;
    }
  }

  function safeStorageSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch (_err) {
      /* ignore quota or privacy mode errors */
    }
  }

  function safeStorageRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (_err) {
      /* ignore */
    }
  }

  function parseChapters(raw) {
    if (!raw) return [];
    try {
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (c) {
          return c && typeof c.title === "string" && Number.isFinite(Number(c.start));
        })
        .map(function (c) {
          return {
            title: c.title,
            start: Number(c.start),
            end: Number.isFinite(Number(c.end)) ? Number(c.end) : null
          };
        });
    } catch (_err) {
      return [];
    }
  }

  function formatSpeed(rate) {
    return rate + "\u00d7";
  }

  function mountPlayer(section) {
    if (!section || section.dataset.lvhAudioMounted === "1") return;
    var src = section.getAttribute("data-src");
    if (!src) return;

    section.dataset.lvhAudioMounted = "1";
    var key = section.getAttribute("data-key") || src;
    var title = section.getAttribute("data-title") || "Audio Companion";
    var chapters = parseChapters(section.getAttribute("data-chapters"));
    var dataDur = Number(section.getAttribute("data-duration"));
    var inferredDur =
      Number.isFinite(dataDur) && dataDur > 0
        ? dataDur
        : chapters.length && chapters[chapters.length - 1].end
        ? chapters[chapters.length - 1].end
        : 0;

    var savedRate = Number(safeStorageGet(RATE_KEY));
    var rateIndex = SPEEDS.indexOf(savedRate);
    if (rateIndex === -1) rateIndex = 0;

    var savedPosRaw = Number(safeStorageGet(POS_PREFIX + key));
    var savedPos =
      Number.isFinite(savedPosRaw) &&
      savedPosRaw >= 2 &&
      (!inferredDur || savedPosRaw < inferredDur - 4)
        ? savedPosRaw
        : 0;

    var pendingSeek = savedPos > 0 ? savedPos : null;
    var duration = inferredDur;
    var lastSaveTs = 0;
    var isScrubbing = false;

    section.setAttribute("tabindex", "0");
    if (!section.getAttribute("aria-label")) {
      section.setAttribute("aria-label", labels.guide + " · " + title);
    }

    var audio = document.createElement("audio");
    audio.preload = "none";
    audio.src = src;
    audio.playbackRate = SPEEDS[rateIndex];

    // Header
    var head = document.createElement("div");
    head.className = "lvh-audio-head";

    var titleWrap = document.createElement("div");
    titleWrap.className = "lvh-audio-title-wrap";

    var kicker = document.createElement("span");
    kicker.className = "lvh-audio-kicker";
    kicker.textContent = labels.guide;

    var titleEl = document.createElement("span");
    titleEl.className = "lvh-audio-title";
    titleEl.textContent = title;

    titleWrap.appendChild(kicker);
    titleWrap.appendChild(titleEl);

    var meta = document.createElement("div");
    meta.className = "lvh-audio-meta";

    var chapCountEl = document.createElement("span");
    var metaParts = [];
    if (duration > 0) metaParts.push(formatTime(duration));
    if (chapters.length > 0) {
      metaParts.push(chapters.length + " " + (chapters.length === 1 ? labels.chapter : labels.chapters));
    }
    chapCountEl.textContent = metaParts.join(" \u00b7 ");

    var dlLink = document.createElement("a");
    dlLink.className = "lvh-audio-download";
    dlLink.href = src;
    dlLink.setAttribute("download", "");
    dlLink.textContent = "MP3";
    dlLink.title = labels.download;
    dlLink.setAttribute("aria-label", labels.download);

    meta.appendChild(chapCountEl);
    meta.appendChild(dlLink);

    head.appendChild(titleWrap);
    head.appendChild(meta);

    // Controls row
    var controls = document.createElement("div");
    controls.className = "lvh-audio-controls";

    var playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "lvh-audio-btn lvh-audio-btn--play";
    playBtn.setAttribute("aria-label", labels.play);
    playBtn.textContent = "\u25b6 " + labels.play;

    var backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "lvh-audio-btn";
    backBtn.setAttribute("aria-label", labels.back);
    backBtn.textContent = "-15s";

    var fwdBtn = document.createElement("button");
    fwdBtn.type = "button";
    fwdBtn.className = "lvh-audio-btn";
    fwdBtn.setAttribute("aria-label", labels.forward);
    fwdBtn.textContent = "+30s";

    var speedBtn = document.createElement("button");
    speedBtn.type = "button";
    speedBtn.className = "lvh-audio-btn lvh-audio-btn--speed";
    speedBtn.textContent = formatSpeed(SPEEDS[rateIndex]);
    speedBtn.setAttribute("aria-label", labels.speed + " " + speedBtn.textContent);

    var scrubWrap = document.createElement("div");
    scrubWrap.className = "lvh-audio-scrub-wrap";

    var range = document.createElement("input");
    range.type = "range";
    range.className = "lvh-audio-range";
    range.min = "0";
    range.max = "1000";
    range.step = "1";
    range.value = "0";
    range.setAttribute("aria-label", labels.seek);

    var timeEl = document.createElement("span");
    timeEl.className = "lvh-audio-time";
    timeEl.textContent = formatTime(savedPos) + " / " + formatTime(duration);

    scrubWrap.appendChild(range);
    scrubWrap.appendChild(timeEl);

    controls.appendChild(playBtn);
    controls.appendChild(backBtn);
    controls.appendChild(fwdBtn);
    controls.appendChild(scrubWrap);
    controls.appendChild(speedBtn);

    // Chapters bar
    var chapBar = document.createElement("div");
    chapBar.className = "lvh-audio-chapters";
    chapBar.setAttribute("role", "group");
    chapBar.setAttribute("aria-label", labels.list);

    var pillButtons = chapters.map(function (ch, idx) {
      var pill = document.createElement("button");
      pill.type = "button";
      pill.className = "lvh-audio-pill";
      pill.dataset.index = String(idx);

      var ts = document.createElement("span");
      ts.className = "lvh-audio-pill-ts";
      ts.textContent = formatTime(ch.start);

      var lbl = document.createElement("span");
      lbl.textContent = ch.title;

      pill.appendChild(ts);
      pill.appendChild(lbl);
      chapBar.appendChild(pill);
      return pill;
    });

    var statusEl = document.createElement("div");
    statusEl.className = "lvh-audio-status";
    statusEl.setAttribute("aria-live", "polite");
    if (savedPos > 0) {
      statusEl.textContent = labels.resume + formatTime(savedPos);
    }

    section.innerHTML = "";
    section.appendChild(audio);
    section.appendChild(head);
    section.appendChild(controls);
    if (chapters.length > 0) {
      section.appendChild(chapBar);
    }
    section.appendChild(statusEl);

    function currentDisplayTime() {
      if (pendingSeek !== null && audio.readyState < 1) {
        return pendingSeek;
      }
      return Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    }

    function activeChapterIndex(t) {
      var active = -1;
      for (var i = 0; i < chapters.length; i++) {
        if (t + 0.35 >= chapters[i].start) {
          active = i;
        }
      }
      return active;
    }

    function updateUI(t) {
      var cur = Number.isFinite(t) ? t : currentDisplayTime();
      var total = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : duration;
      if (total > 0) duration = total;

      var pct = total > 0 ? Math.max(0, Math.min(100, (cur / total) * 100)) : 0;
      if (!isScrubbing) {
        range.value = String(Math.round(pct * 10));
      }
      range.style.setProperty("--lvh-progress", pct.toFixed(2) + "%");
      timeEl.textContent = formatTime(cur) + " / " + formatTime(total);

      range.setAttribute("aria-valuetext", timeEl.textContent);
      var activeIdx = activeChapterIndex(cur);
      for (var i = 0; i < pillButtons.length; i++) {
        var isNow = i === activeIdx;
        pillButtons[i].classList.toggle("is-active", isNow);
        pillButtons[i].setAttribute("aria-pressed", isNow ? "true" : "false");
      }
    }

    function persistPosition(force) {
      var now = Date.now();
      if (!force && now - lastSaveTs < 1500) return;
      lastSaveTs = now;
      var t = currentDisplayTime();
      if (duration > 0 && t >= duration - 4) {
        safeStorageRemove(POS_PREFIX + key);
      } else if (t >= 2) {
        safeStorageSet(POS_PREFIX + key, String(Math.floor(t)));
      } else {
        safeStorageRemove(POS_PREFIX + key);
      }
    }

    function setPlayButtonState(playing) {
      if (playing) {
        playBtn.textContent = "\u23f8 " + labels.pause;
        playBtn.setAttribute("aria-label", labels.pause);
      } else {
        playBtn.textContent = "\u25b6 " + labels.play;
        playBtn.setAttribute("aria-label", labels.play);
      }
    }

    function applyPendingSeekIfReady() {
      if (pendingSeek !== null && audio.readyState >= 1) {
        var target = pendingSeek;
        pendingSeek = null;
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          target = Math.max(0, Math.min(audio.duration - 0.5, target));
        }
        try {
          audio.currentTime = target;
        } catch (_err) {
          /* ignore */
        }
      }
    }

    function startPlayback() {
      if (activeAudio && activeAudio !== audio && !activeAudio.paused) {
        activeAudio.pause();
      }
      activeAudio = audio;
      audio.playbackRate = SPEEDS[rateIndex];
      statusEl.textContent = "";
      applyPendingSeekIfReady();
      var promise = audio.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(function () {
          statusEl.textContent = labels.error;
          setPlayButtonState(false);
        });
      }
    }

    function seekTo(targetSeconds, autoPlay) {
      var maxT = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : duration;
      var clamped = Math.max(0, maxT > 0 ? Math.min(maxT - 0.25, targetSeconds) : targetSeconds);
      if (audio.readyState >= 1) {
        pendingSeek = null;
        audio.currentTime = clamped;
        updateUI(clamped);
        persistPosition(true);
      } else {
        pendingSeek = clamped;
        updateUI(clamped);
      }
      if (autoPlay) {
        startPlayback();
      }
    }

    playBtn.addEventListener("click", function () {
      if (audio.paused) {
        startPlayback();
      } else {
        audio.pause();
      }
    });

    backBtn.addEventListener("click", function () {
      seekTo(currentDisplayTime() - 15, false);
    });

    fwdBtn.addEventListener("click", function () {
      seekTo(currentDisplayTime() + 30, false);
    });

    speedBtn.addEventListener("click", function () {
      rateIndex = (rateIndex + 1) % SPEEDS.length;
      var nextRate = SPEEDS[rateIndex];
      audio.playbackRate = nextRate;
      speedBtn.textContent = formatSpeed(nextRate);
      speedBtn.setAttribute("aria-label", labels.speed + " " + speedBtn.textContent);
      safeStorageSet(RATE_KEY, String(nextRate));
    });

    range.addEventListener("input", function () {
      isScrubbing = true;
      var total = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : duration;
      var preview = total > 0 ? (Number(range.value) / 1000) * total : 0;
      updateUI(preview);
    });

    range.addEventListener("change", function () {
      isScrubbing = false;
      var total = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : duration;
      var target = total > 0 ? (Number(range.value) / 1000) * total : 0;
      seekTo(target, false);
    });

    pillButtons.forEach(function (pill, idx) {
      pill.addEventListener("click", function () {
        seekTo(chapters[idx].start, true);
      });
    });

    section.addEventListener("keydown", function (ev) {
      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : "";
      if (tag === "textarea" || (tag === "input" && ev.target !== range)) return;

      if (ev.key === "k" || ev.key === "K") {
        ev.preventDefault();
        if (audio.paused) startPlayback();
        else audio.pause();
      } else if (ev.key === " " && ev.target === section) {
        ev.preventDefault();
        if (audio.paused) startPlayback();
        else audio.pause();
      } else if (ev.key === "ArrowLeft" && ev.target !== range) {
        ev.preventDefault();
        seekTo(currentDisplayTime() - 15, false);
      } else if (ev.key === "ArrowRight" && ev.target !== range) {
        ev.preventDefault();
        seekTo(currentDisplayTime() + 30, false);
      } else if (ev.key === "[" && chapters.length > 0) {
        ev.preventDefault();
        var prevIdx = Math.max(0, activeChapterIndex(currentDisplayTime()) - 1);
        seekTo(chapters[prevIdx].start, !audio.paused);
      } else if (ev.key === "]" && chapters.length > 0) {
        ev.preventDefault();
        var nextIdx = Math.min(chapters.length - 1, activeChapterIndex(currentDisplayTime()) + 1);
        seekTo(chapters[nextIdx].start, !audio.paused);
      }
    });

    audio.addEventListener("loadedmetadata", function () {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        duration = audio.duration;
      }
      applyPendingSeekIfReady();
      audio.playbackRate = SPEEDS[rateIndex];
      updateUI();
    });

    audio.addEventListener("play", function () {
      setPlayButtonState(true);
    });

    audio.addEventListener("pause", function () {
      setPlayButtonState(false);
      persistPosition(true);
    });

    audio.addEventListener("timeupdate", function () {
      if (!isScrubbing) {
        updateUI();
      }
      persistPosition(false);
    });

    audio.addEventListener("seeked", function () {
      updateUI();
      persistPosition(true);
    });

    audio.addEventListener("ended", function () {
      setPlayButtonState(false);
      safeStorageRemove(POS_PREFIX + key);
      statusEl.textContent = labels.done;
    });

    audio.addEventListener("error", function () {
      setPlayButtonState(false);
      statusEl.textContent = labels.error;
    });

    // Initial paint (zero network fetch until Play or chapter click)
    updateUI(savedPos);
  }

  function initAll() {
    if (activeAudio && !activeAudio.isConnected) {
      try {
        activeAudio.pause();
      } catch (_err) {
        /* ignore */
      }
      activeAudio = null;
    }
    var sections = document.querySelectorAll("section.lvh-audio-guide");
    for (var i = 0; i < sections.length; i++) {
      mountPlayer(sections[i]);
    }
  }

  if (typeof window.document$ !== "undefined" && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(initAll);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();

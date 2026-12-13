/* Shared Engineering-Instrument Helper for Interactive Labs
 * Zero external dependencies. Vanilla JS IIFE exposing window.LabInstrument.
 *
 * Capabilities:
 *   - Versioned URL-fragment state sharing using `#state=...` so normal
 *     MkDocs heading anchors (e.g. #brittleness, #survivors) are NEVER broken.
 *   - Copy Shareable Link & Reset Defaults helpers with aria-live feedback.
 *   - Evidence export helpers: Markdown PR summary, JSON state, RFC-4180 CSV.
 */
(function (global) {
  "use strict";

  if (global && global.LabInstrument && global.LabInstrument.__version === "1.0.0") {
    return;
  }

  var STATE_HASH_PREFIX = "#state=";

  function isPlainObject(val) {
    return val !== null && typeof val === "object" && !Array.isArray(val);
  }

  /**
   * Encode state into a versioned `#state=...` fragment using URLSearchParams.
   * Preserves normal MkDocs heading anchors unless updateUrl is explicitly true.
   */
  function encodeState(prefix, obj, version) {
    var params = new URLSearchParams();
    params.set("v", String(version || 1));
    params.set("lab", String(prefix || "lab"));
    if (isPlainObject(obj)) {
      var keys = Object.keys(obj);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var v = obj[k];
        if (v === undefined || v === null) continue;
        if (typeof v === "boolean" || typeof v === "number" || typeof v === "string") {
          params.set("p_" + k, String(v));
        } else {
          try {
            params.set("j_" + k, JSON.stringify(v));
          } catch (_e) {
            // Skip non-serializable values
          }
        }
      }
    }
    return STATE_HASH_PREFIX + params.toString();
  }

  function saveHash(prefix, obj, opts) {
    var options = isPlainObject(opts) ? opts : {};
    var version = options.version || 1;
    var hash = encodeState(prefix, obj, version);
    var fullUrl = hash;
    if (typeof window !== "undefined" && window.location) {
      var base = window.location.origin + window.location.pathname + window.location.search;
      fullUrl = base + hash;
      if (options.updateUrl && window.history && typeof window.history.replaceState === "function") {
        try {
          window.history.replaceState(null, "", hash);
        } catch (_e) {
          // Ignore security errors on file:// origins
        }
      }
    }
    return fullUrl;
  }

  /**
   * Restore state from `#state=...`. Returns null immediately if the hash is
   * empty or is a normal MkDocs heading anchor (e.g. #brittleness, #survivors).
   */
  function loadHash(prefix, rawHash) {
    var hash = typeof rawHash === "string"
      ? rawHash
      : (typeof window !== "undefined" && window.location ? window.location.hash : "");
    if (!hash || hash.indexOf(STATE_HASH_PREFIX) !== 0) {
      return null;
    }
    var query = hash.slice(STATE_HASH_PREFIX.length);
    var params;
    try {
      params = new URLSearchParams(query);
    } catch (_e) {
      return null;
    }
    if (prefix && params.get("lab") !== String(prefix)) {
      return null;
    }
    var out = {};
    var hasKeys = false;
    params.forEach(function (val, key) {
      if (key.indexOf("p_") === 0) {
        var name = key.slice(2);
        if (val === "true") out[name] = true;
        else if (val === "false") out[name] = false;
        else if (val !== "" && !isNaN(Number(val)) && String(Number(val)) === val.trim()) out[name] = Number(val);
        else out[name] = val;
        hasKeys = true;
      } else if (key.indexOf("j_") === 0) {
        var jName = key.slice(2);
        try {
          out[jName] = JSON.parse(val);
          hasKeys = true;
        } catch (_e) {
          // Ignore malformed JSON field
        }
      }
    });
    if (!hasKeys) return null;
    out.__version = Number(params.get("v") || 1);
    return out;
  }

  function clearStateHash() {
    if (typeof window !== "undefined" && window.location && window.location.hash.indexOf(STATE_HASH_PREFIX) === 0) {
      if (window.history && typeof window.history.replaceState === "function") {
        try {
          window.history.replaceState(null, "", window.location.pathname + window.location.search);
        } catch (_e) {}
      }
    }
  }

  function copyText(text) {
    var str = String(text == null ? "" : text);
    if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(str).then(function () {
        return true;
      }, function () {
        return fallbackCopy(str);
      });
    }
    return Promise.resolve(fallbackCopy(str));
  }

  function fallbackCopy(str) {
    if (typeof document === "undefined" || !document.body) return false;
    var ta = document.createElement("textarea");
    ta.value = str;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function flashFeedback(btn, statusEl, btnTempText, statusText) {
    if (statusEl && statusText) {
      statusEl.textContent = statusText;
    }
    if (btn && btnTempText) {
      if (!btn.dataset.liOrigText) {
        btn.dataset.liOrigText = btn.textContent;
      }
      btn.textContent = btnTempText;
      if (btn.__liTimer) clearTimeout(btn.__liTimer);
      btn.__liTimer = setTimeout(function () {
        btn.textContent = btn.dataset.liOrigText;
      }, 1700);
    }
  }

  function copyShareLink(prefix, obj, btn, statusEl, opts) {
    var options = Object.assign({ updateUrl: true }, opts || {});
    var url = saveHash(prefix, obj, options);
    return copyText(url).then(function (ok) {
      flashFeedback(
        btn,
        statusEl,
        ok ? "Link Copied" : "Link Updated",
        ok ? "Shareable experiment link copied to clipboard." : "URL updated in address bar."
      );
      return url;
    });
  }

  function copyMarkdown(md, btn, statusEl) {
    return copyText(md).then(function (ok) {
      flashFeedback(
        btn,
        statusEl,
        ok ? "Copied Markdown" : "Copy Failed",
        ok ? "Markdown summary copied to clipboard." : "Clipboard unavailable; use download instead."
      );
      return ok;
    });
  }

  function downloadText(filename, content, mime) {
    if (typeof document === "undefined" || typeof Blob === "undefined") return false;
    var blob = new Blob([String(content == null ? "" : content)], { type: mime || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename || "export.txt";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
    return true;
  }

  function escapeCsvCell(val) {
    var s = String(val == null ? "" : val);
    if (/[,"\r\n]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function toCsv(headers, rows) {
    var lines = [];
    if (Array.isArray(headers) && headers.length) {
      lines.push(headers.map(escapeCsvCell).join(","));
    }
    if (Array.isArray(rows)) {
      for (var i = 0; i < rows.length; i++) {
        lines.push(rows[i].map(escapeCsvCell).join(","));
      }
    }
    return lines.join("\r\n") + "\r\n";
  }

  var api = {
    __version: "1.0.0",
    STATE_HASH_PREFIX: STATE_HASH_PREFIX,
    encodeState: encodeState,
    saveHash: saveHash,
    loadHash: loadHash,
    clearStateHash: clearStateHash,
    copyText: copyText,
    copyShareLink: copyShareLink,
    copyMarkdown: copyMarkdown,
    downloadText: downloadText,
    toCsv: toCsv,
    flashFeedback: flashFeedback
  };

  if (global) {
    global.LabInstrument = api;
  }

  if (typeof window !== "undefined" && typeof CustomEvent === "function") {
    try {
      window.dispatchEvent(new CustomEvent("lab-instrument:ready", { detail: api }));
    } catch (_e) {}
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);

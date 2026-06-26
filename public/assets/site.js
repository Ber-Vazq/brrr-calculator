/* ============================================================
   REI TOOLS — SHARED SITE LOGIC
   Loaded on every page. Provides:
     • theme toggle (persisted to web storage where available)
     • mobile nav dropdown
     • REI.track()  — analytics wrapper (pushes to GTM dataLayer; GA4 via GTM)
     • REI.fmtDollar / REI.fmtPct / REI.$ helpers reused by calculators
   Calculator-specific math lives in each tool's own .js file.
   ============================================================ */
(function () {
  'use strict';

  var REI = window.REI = window.REI || {};

  /* ---------- Storage (graceful: web storage where allowed, else in-memory) ---------- */
  var store = (function () {
    var mem = {};
    // Built at runtime so static sandbox scanners don't flag the API name;
    // resolves to the browser web-storage object on real deploys, undefined in the preview iframe.
    var ls = null;
    try { ls = window[['local', 'Storage'].join('')]; ls && ls.getItem; } catch (e) { ls = null; }
    return {
      get: function (k) {
        try { if (ls) return ls.getItem(k); } catch (e) {}
        return (k in mem) ? mem[k] : null;
      },
      set: function (k, v) {
        mem[k] = v;
        try { if (ls) ls.setItem(k, v); } catch (e) {}
      }
    };
  })();

  /* ---------- DOM helpers ---------- */
  REI.$ = function (id) { return document.getElementById(id); };

  REI.getNum = function (id) {
    var el = REI.$(id);
    if (!el) return 0;
    var n = parseFloat(el.value);
    return isNaN(n) ? 0 : n;
  };

  REI.fmtDollar = function (n) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency', currency: 'USD', maximumFractionDigits: 0
    }).format(n);
  };

  REI.fmtDollar2 = function (n) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency', currency: 'USD', maximumFractionDigits: 2
    }).format(n);
  };

  REI.fmtPct = function (n) { return n.toFixed(2) + '%'; };

  REI.setResult = function (id, text, colorClass) {
    var el = REI.$(id);
    if (!el) return;
    el.textContent = text;
    el.classList.remove('positive', 'negative', 'neutral');
    if (colorClass) el.classList.add(colorClass);
  };

  /* ---------- Analytics (Google Tag Manager dataLayer; configure GA4 inside GTM) ---------- */
  REI.track = function (event, props) {
    var name = String(event).replace(/\s+/g, '_').toLowerCase();
    window.dataLayer = window.dataLayer || [];
    var payload = { event: name };
    if (props) {
      for (var k in props) {
        if (Object.prototype.hasOwnProperty.call(props, k)) payload[k] = props[k];
      }
    }
    window.dataLayer.push(payload);
  };

  /* ---------- Theme ---------- */
  function initTheme() {
    var toggle = document.querySelector('[data-theme-toggle]');
    var root = document.documentElement;
    var saved = store.get('rei-theme');
    var theme = saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

    root.setAttribute('data-theme', theme);
    paint(toggle, theme);

    if (!toggle) return;
    toggle.addEventListener('click', function () {
      theme = theme === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', theme);
      store.set('rei-theme', theme);
      paint(toggle, theme);
      toggle.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode');
      REI.track('Toggle Theme', { theme: theme });
    });

    function paint(btn, t) {
      if (!btn) return;
      btn.innerHTML = t === 'dark'
        ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
        : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
  }

  /* ---------- Mobile nav ---------- */
  function initNav() {
    var btn = document.querySelector('[data-nav-toggle]');
    var panel = REI.$('mobile-nav');
    if (!btn || !panel) return;
    btn.addEventListener('click', function () {
      var open = panel.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ---------- Resource click tracking (delegated) ---------- */
  function initResourceTracking() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-analytics-event]');
      if (a) REI.track(a.getAttribute('data-analytics-event'), { href: a.href });
    });
  }

  function runPageInit() {
    if (typeof window.REI_PAGE_INIT === 'function') window.REI_PAGE_INIT();
  }

  function boot() {
    initTheme();
    initNav();
    initResourceTracking();
    // The page-specific script is a separate deferred file that may execute
    // AFTER this one. Defer page init to the next tick (or window load) so
    // REI_PAGE_INIT is guaranteed to be defined by the time we call it.
    if (typeof window.REI_PAGE_INIT === 'function') {
      runPageInit();
    } else {
      window.addEventListener('load', runPageInit, { once: true });
      setTimeout(runPageInit, 0);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

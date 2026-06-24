/* ============================================================
   BRRR CALCULATOR — LOGIC
   Architecture:
     readInputs()          -> reads + validates the form, returns inputs|null
     calculateDeal(inputs) -> pure math, returns a results object
     renderResults(results)-> writes results to the DOM
     onCalculate()          -> orchestrates the three above
   Event listeners wire the Calculate/Reset buttons + live input.
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     CONFIG: input fields, defaults, and validation rules
     ---------------------------------------------------------- */
  // id -> default value (used for Reset and to know which fields to read)
  var FIELDS = {
    'purchase-price':    150000,
    'closing-costs':     5000,
    'rehab-budget':      30000,
    'holding-costs':     4000,
    'monthly-rent':      1800,
    'vacancy-rate':      5,
    'mgmt-cost':         180,
    'monthly-taxes':     150,
    'monthly-insurance': 100,
    'maintenance':       100,
    'arv':               240000,
    'refi-ltv':          75,
    'refi-closing':      4000,
    'interest-rate':     7.5,
    'loan-term':         30
  };

  // id -> [errorElementId, testFn] for required/bounded fields
  var VALIDATION = {
    'purchase-price': ['purchase-price-error', function (v) { return v > 0; }],
    'closing-costs':  ['closing-costs-error',  function (v) { return v >= 0; }],
    'rehab-budget':   ['rehab-budget-error',   function (v) { return v >= 0; }],
    'holding-costs':  ['holding-costs-error',  function (v) { return v >= 0; }],
    'monthly-rent':   ['monthly-rent-error',   function (v) { return v > 0; }],
    'vacancy-rate':   ['vacancy-rate-error',   function (v) { return v >= 0 && v <= 100; }],
    'arv':            ['arv-error',            function (v) { return v > 0; }],
    'refi-ltv':       ['refi-ltv-error',       function (v) { return v > 0 && v <= 100; }],
    'interest-rate':  ['interest-rate-error',  function (v) { return v > 0; }],
    'loan-term':      ['loan-term-error',      function (v) { return v >= 1; }]
  };

  /* ----------------------------------------------------------
     SMALL HELPERS
     ---------------------------------------------------------- */
  function $(id) { return document.getElementById(id); }

  function getNum(id) {
    var el = $(id);
    if (!el) return 0;
    var n = parseFloat(el.value);
    return isNaN(n) ? 0 : n;
  }

  function fmtDollar(n) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(n);
  }

  function fmtPct(n) { return n.toFixed(2) + '%'; }

  function setResult(id, text, colorClass) {
    var el = $(id);
    if (!el) return;
    el.textContent = text;
    el.classList.remove('positive', 'negative', 'neutral');
    if (colorClass) el.classList.add(colorClass);
  }

  // Lightweight analytics wrapper — no-op safe if Plausible is blocked.
  function track(event, props) {
    if (typeof window.plausible === 'function') {
      window.plausible(event, props ? { props: props } : undefined);
    }
  }

  /* ----------------------------------------------------------
     readInputs()
     Validates every field, toggles error UI, and returns a
     plain object of numbers. Returns null if anything is invalid.
     ---------------------------------------------------------- */
  function readInputs() {
    var valid = true;

    Object.keys(VALIDATION).forEach(function (id) {
      var rule    = VALIDATION[id];
      var errorId = rule[0];
      var testFn  = rule[1];
      var val     = getNum(id);
      var input   = $(id);
      var errorEl = $(errorId);

      var ok = testFn(val);
      if (input)   input.classList.toggle('invalid', !ok);
      if (errorEl) errorEl.style.display = ok ? 'none' : 'block';
      if (!ok) valid = false;
    });

    if (!valid) return null;

    return {
      purchasePrice:    getNum('purchase-price'),
      closingCosts:     getNum('closing-costs'),
      rehabBudget:      getNum('rehab-budget'),
      holdingCosts:     getNum('holding-costs'),
      monthlyRent:      getNum('monthly-rent'),
      vacancyRate:      getNum('vacancy-rate'),
      mgmtCost:         getNum('mgmt-cost'),
      monthlyTaxes:     getNum('monthly-taxes'),
      monthlyInsurance: getNum('monthly-insurance'),
      maintenance:      getNum('maintenance'),
      arv:              getNum('arv'),
      refiLtv:          getNum('refi-ltv'),
      refiClosing:      getNum('refi-closing'),
      annualRate:       getNum('interest-rate'),
      loanTermYears:    getNum('loan-term')
    };
  }

  /* ----------------------------------------------------------
     calculateDeal(inputs)
     Pure function — no DOM access. Runs the 10 BRRR formulas
     and returns a results object.
     ---------------------------------------------------------- */
  function calculateDeal(i) {
    // ① Total initial cash
    var totalInitialCash = i.purchasePrice + i.closingCosts + i.rehabBudget + i.holdingCosts;

    // ② Vacancy loss  ③ Effective rent
    var vacancyLoss   = i.monthlyRent * (i.vacancyRate / 100);
    var effectiveRent = i.monthlyRent - vacancyLoss;

    // ④ Operating expenses
    var operatingExpenses = i.mgmtCost + i.monthlyTaxes + i.monthlyInsurance + i.maintenance;

    // ⑤ Refi loan amount  ⑥ Net proceeds  ⑦ Cash left in deal
    var refiLoanAmount  = i.arv * (i.refiLtv / 100);
    var netRefiProceeds = refiLoanAmount - i.refiClosing;
    var cashLeftInDeal  = totalInitialCash - netRefiProceeds;

    // ⑧ Monthly mortgage (amortization)
    var r = (i.annualRate / 100) / 12;
    var n = i.loanTermYears * 12;
    var mortgage;
    if (r === 0) {
      mortgage = n > 0 ? refiLoanAmount / n : 0;
    } else {
      var pow = Math.pow(1 + r, n);
      mortgage = refiLoanAmount * (r * pow) / (pow - 1);
    }

    // ⑨ Cash flow
    var monthlyCashFlow = effectiveRent - operatingExpenses - mortgage;
    var annualCashFlow  = monthlyCashFlow * 12;

    // ⑩ Cash-on-cash return (undefined when no cash left in deal)
    var cocReturn = cashLeftInDeal > 0 ? (annualCashFlow / cashLeftInDeal) * 100 : null;

    return {
      totalInitialCash: totalInitialCash,
      vacancyLoss: vacancyLoss,
      effectiveRent: effectiveRent,
      operatingExpenses: operatingExpenses,
      refiLoanAmount: refiLoanAmount,
      netRefiProceeds: netRefiProceeds,
      cashLeftInDeal: cashLeftInDeal,
      mortgage: mortgage,
      monthlyCashFlow: monthlyCashFlow,
      annualCashFlow: annualCashFlow,
      cocReturn: cocReturn
    };
  }

  /* ----------------------------------------------------------
     renderResults(results)
     Writes the results object to the DOM.
     ---------------------------------------------------------- */
  function renderResults(res) {
    setResult('r-total-cash',    fmtDollar(res.totalInitialCash));
    setResult('r-refi-loan',     fmtDollar(res.refiLoanAmount));
    setResult('r-refi-proceeds', fmtDollar(res.netRefiProceeds));
    setResult('r-eff-rent',      fmtDollar(res.effectiveRent));
    setResult('r-op-expenses',   fmtDollar(res.operatingExpenses));
    setResult('r-mortgage',      fmtDollar(res.mortgage));
    setResult('r-monthly-cf',    fmtDollar(res.monthlyCashFlow), res.monthlyCashFlow >= 0 ? 'positive' : 'negative');
    setResult('r-annual-cf',     fmtDollar(res.annualCashFlow),  res.annualCashFlow  >= 0 ? 'positive' : 'negative');

    // Cash-on-cash return
    if (res.cocReturn === null) {
      setResult('r-coc', '∞ / N/A', 'neutral');
    } else {
      setResult('r-coc', fmtPct(res.cocReturn), res.cocReturn >= 0 ? 'positive' : 'negative');
    }

    // Hero: cash left in deal
    var heroColor = res.cashLeftInDeal <= 0
      ? 'positive'
      : (res.cashLeftInDeal < res.totalInitialCash * 0.2 ? 'neutral' : null);
    setResult('r-cash-left', fmtDollar(res.cashLeftInDeal), heroColor);

    // Badge
    var badge = $('r-pull-badge');
    if (badge) {
      if (res.cashLeftInDeal <= 0) {
        badge.textContent = '✓ Fully pulled out';
        badge.className   = 'result-hero-badge badge-success';
      } else {
        badge.textContent = '⚠ ' + fmtDollar(res.cashLeftInDeal) + ' still in deal';
        badge.className   = 'result-hero-badge badge-warning';
      }
    }
  }

  /* ----------------------------------------------------------
     onCalculate()
     Orchestrator: read -> calculate -> render -> track.
     ---------------------------------------------------------- */
  function onCalculate(fromUser) {
    var inputs = readInputs();
    if (!inputs) {
      if (fromUser) track('Calculate Invalid');
      return false;
    }

    var results = calculateDeal(inputs);
    renderResults(results);

    if (fromUser) {
      track('Calculate Deal', {
        fully_pulled_out: results.cashLeftInDeal <= 0 ? 'yes' : 'no',
        cash_flow_positive: results.monthlyCashFlow >= 0 ? 'yes' : 'no'
      });
    }
    return true;
  }

  /* ----------------------------------------------------------
     onReset()
     Restores defaults, clears errors, recomputes.
     ---------------------------------------------------------- */
  function onReset() {
    Object.keys(FIELDS).forEach(function (id) {
      var el = $(id);
      if (el) {
        el.value = FIELDS[id];
        el.classList.remove('invalid');
      }
    });

    var errors = document.querySelectorAll('.field-error');
    for (var k = 0; k < errors.length; k++) errors[k].style.display = 'none';

    onCalculate(false);
    track('Reset Form');
  }

  /* ----------------------------------------------------------
     THEME TOGGLE
     ---------------------------------------------------------- */
  function initTheme() {
    var toggle = document.querySelector('[data-theme-toggle]');
    var root   = document.documentElement;
    var theme  = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

    root.setAttribute('data-theme', theme);
    updateToggleIcon(toggle, theme);

    if (!toggle) return;
    toggle.addEventListener('click', function () {
      theme = theme === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', theme);
      updateToggleIcon(toggle, theme);
      toggle.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode');
      track('Toggle Theme', { theme: theme });
    });

    function updateToggleIcon(btn, t) {
      if (!btn) return;
      btn.innerHTML = t === 'dark'
        ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
        : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
  }

  /* ----------------------------------------------------------
     EVENT WIRING
     ---------------------------------------------------------- */
  function init() {
    initTheme();

    var form        = $('brrr-form');
    var btnReset    = $('btn-reset');

    // Submit (covers the Calculate button + Enter key in inputs)
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        onCalculate(true);
      });
    }

    // Reset
    if (btnReset) {
      btnReset.addEventListener('click', onReset);
    }

    // Live recompute as the user edits any input (debounced).
    var debounceTimer;
    Object.keys(FIELDS).forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', function () {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(function () { onCalculate(false); }, 250);
      });
    });

    // Initial render so the panel shows numbers immediately.
    onCalculate(false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

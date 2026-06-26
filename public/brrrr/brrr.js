/* ============================================================
   BRRRR CALCULATOR — LOGIC (uses shared window.REI helpers)
   ============================================================ */
(function () {
  'use strict';
  var R = window.REI;

  var FIELDS = {
    'purchase-price': 150000, 'closing-costs': 5000, 'rehab-budget': 30000,
    'holding-costs': 4000, 'monthly-rent': 1800, 'vacancy-rate': 5,
    'mgmt-cost': 180, 'monthly-taxes': 150, 'monthly-insurance': 100,
    'maintenance': 100, 'arv': 240000, 'refi-ltv': 75, 'refi-closing': 4000,
    'interest-rate': 7.5, 'loan-term': 30
  };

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

  function readInputs() {
    var valid = true;
    Object.keys(VALIDATION).forEach(function (id) {
      var rule = VALIDATION[id], val = R.getNum(id);
      var input = R.$(id), errorEl = R.$(rule[0]);
      var ok = rule[1](val);
      if (input) input.classList.toggle('invalid', !ok);
      if (errorEl) errorEl.style.display = ok ? 'none' : 'block';
      if (!ok) valid = false;
    });
    if (!valid) return null;
    return {
      purchasePrice: R.getNum('purchase-price'), closingCosts: R.getNum('closing-costs'),
      rehabBudget: R.getNum('rehab-budget'), holdingCosts: R.getNum('holding-costs'),
      monthlyRent: R.getNum('monthly-rent'), vacancyRate: R.getNum('vacancy-rate'),
      mgmtCost: R.getNum('mgmt-cost'), monthlyTaxes: R.getNum('monthly-taxes'),
      monthlyInsurance: R.getNum('monthly-insurance'), maintenance: R.getNum('maintenance'),
      arv: R.getNum('arv'), refiLtv: R.getNum('refi-ltv'), refiClosing: R.getNum('refi-closing'),
      annualRate: R.getNum('interest-rate'), loanTermYears: R.getNum('loan-term')
    };
  }

  function calculateDeal(i) {
    var totalInitialCash = i.purchasePrice + i.closingCosts + i.rehabBudget + i.holdingCosts;
    var vacancyLoss = i.monthlyRent * (i.vacancyRate / 100);
    var effectiveRent = i.monthlyRent - vacancyLoss;
    var operatingExpenses = i.mgmtCost + i.monthlyTaxes + i.monthlyInsurance + i.maintenance;
    var refiLoanAmount = i.arv * (i.refiLtv / 100);
    var netRefiProceeds = refiLoanAmount - i.refiClosing;
    var cashLeftInDeal = totalInitialCash - netRefiProceeds;
    var r = (i.annualRate / 100) / 12, n = i.loanTermYears * 12, mortgage;
    if (r === 0) { mortgage = n > 0 ? refiLoanAmount / n : 0; }
    else { var pow = Math.pow(1 + r, n); mortgage = refiLoanAmount * (r * pow) / (pow - 1); }
    var monthlyCashFlow = effectiveRent - operatingExpenses - mortgage;
    var annualCashFlow = monthlyCashFlow * 12;
    var cocReturn = cashLeftInDeal > 0 ? (annualCashFlow / cashLeftInDeal) * 100 : null;
    return {
      totalInitialCash: totalInitialCash, effectiveRent: effectiveRent,
      operatingExpenses: operatingExpenses, refiLoanAmount: refiLoanAmount,
      netRefiProceeds: netRefiProceeds, cashLeftInDeal: cashLeftInDeal,
      mortgage: mortgage, monthlyCashFlow: monthlyCashFlow,
      annualCashFlow: annualCashFlow, cocReturn: cocReturn
    };
  }

  function renderResults(res) {
    R.setResult('r-total-cash', R.fmtDollar(res.totalInitialCash));
    R.setResult('r-refi-loan', R.fmtDollar(res.refiLoanAmount));
    R.setResult('r-refi-proceeds', R.fmtDollar(res.netRefiProceeds));
    R.setResult('r-eff-rent', R.fmtDollar(res.effectiveRent));
    R.setResult('r-op-expenses', R.fmtDollar(res.operatingExpenses));
    R.setResult('r-mortgage', R.fmtDollar(res.mortgage));
    R.setResult('r-monthly-cf', R.fmtDollar(res.monthlyCashFlow), res.monthlyCashFlow >= 0 ? 'positive' : 'negative');
    R.setResult('r-annual-cf', R.fmtDollar(res.annualCashFlow), res.annualCashFlow >= 0 ? 'positive' : 'negative');
    if (res.cocReturn === null) { R.setResult('r-coc', '∞ / N/A', 'neutral'); }
    else { R.setResult('r-coc', R.fmtPct(res.cocReturn), res.cocReturn >= 0 ? 'positive' : 'negative'); }
    var heroColor = res.cashLeftInDeal <= 0 ? 'positive' : (res.cashLeftInDeal < res.totalInitialCash * 0.2 ? 'neutral' : null);
    R.setResult('r-cash-left', R.fmtDollar(res.cashLeftInDeal), heroColor);
    var badge = R.$('r-pull-badge');
    if (badge) {
      if (res.cashLeftInDeal <= 0) { badge.textContent = '✓ Fully pulled out'; badge.className = 'result-hero-badge badge-success'; }
      else { badge.textContent = '⚠ ' + R.fmtDollar(res.cashLeftInDeal) + ' still in deal'; badge.className = 'result-hero-badge badge-warning'; }
    }
  }

  function onCalculate(fromUser) {
    var inputs = readInputs();
    if (!inputs) { if (fromUser) R.track('Calculate Invalid'); return false; }
    var results = calculateDeal(inputs);
    renderResults(results);
    if (fromUser) R.track('Calculate Deal', {
      fully_pulled_out: results.cashLeftInDeal <= 0 ? 'yes' : 'no',
      cash_flow_positive: results.monthlyCashFlow >= 0 ? 'yes' : 'no'
    });
    return true;
  }

  function onReset() {
    Object.keys(FIELDS).forEach(function (id) {
      var el = R.$(id); if (el) { el.value = FIELDS[id]; el.classList.remove('invalid'); }
    });
    var errors = document.querySelectorAll('.field-error');
    for (var k = 0; k < errors.length; k++) errors[k].style.display = 'none';
    onCalculate(false); R.track('Reset Form');
  }

  window.REI_PAGE_INIT = function () {
    var form = R.$('brrr-form'), btnReset = R.$('btn-reset');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); onCalculate(true); });
    if (btnReset) btnReset.addEventListener('click', onReset);
    var t; Object.keys(FIELDS).forEach(function (id) {
      var el = R.$(id); if (!el) return;
      el.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { onCalculate(false); }, 250); });
    });
    onCalculate(false);
  };
})();

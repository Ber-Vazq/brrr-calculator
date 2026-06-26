/* Rental Cash Flow Calculator — uses shared window.REI helpers */
(function () {
  'use strict';
  var R = window.REI;
  var FIELDS = {
    'rc-price': 220000, 'rc-down': 20, 'rc-closing': 6000, 'rc-rate': 7.0, 'rc-term': 30,
    'rc-rent': 2000, 'rc-vacancy': 5, 'rc-other': 0,
    'rc-taxes': 250, 'rc-insurance': 110, 'rc-mgmt': 160, 'rc-maint': 120, 'rc-hoa': 0
  };
  var VALIDATION = {
    'rc-price':   ['rc-price-error',   function (v) { return v > 0; }],
    'rc-down':    ['rc-down-error',    function (v) { return v >= 0 && v <= 100; }],
    'rc-rate':    ['rc-rate-error',    function (v) { return v > 0; }],
    'rc-term':    ['rc-term-error',    function (v) { return v >= 1; }],
    'rc-rent':    ['rc-rent-error',    function (v) { return v > 0; }],
    'rc-vacancy': ['rc-vacancy-error', function (v) { return v >= 0 && v <= 100; }]
  };

  function readInputs() {
    var valid = true;
    Object.keys(VALIDATION).forEach(function (id) {
      var rule = VALIDATION[id], val = R.getNum(id), input = R.$(id), e = R.$(rule[0]);
      var ok = rule[1](val);
      if (input) input.classList.toggle('invalid', !ok);
      if (e) e.style.display = ok ? 'none' : 'block';
      if (!ok) valid = false;
    });
    if (!valid) return null;
    var o = {}; Object.keys(FIELDS).forEach(function (id) { o[id] = R.getNum(id); });
    return o;
  }

  function calc(i) {
    var loan = i['rc-price'] * (1 - i['rc-down'] / 100);
    var cashIn = i['rc-price'] * (i['rc-down'] / 100) + i['rc-closing'];
    var egi = (i['rc-rent'] + i['rc-other']) * (1 - i['rc-vacancy'] / 100);
    var opex = i['rc-taxes'] + i['rc-insurance'] + i['rc-mgmt'] + i['rc-maint'] + i['rc-hoa'];
    var noi = egi - opex;
    var r = (i['rc-rate'] / 100) / 12, n = i['rc-term'] * 12, mortgage;
    if (r === 0) { mortgage = n > 0 ? loan / n : 0; }
    else { var pow = Math.pow(1 + r, n); mortgage = loan * (r * pow) / (pow - 1); }
    var cashFlow = noi - mortgage;
    var annual = cashFlow * 12;
    var cap = i['rc-price'] > 0 ? (noi * 12) / i['rc-price'] * 100 : 0;
    var coc = cashIn > 0 ? annual / cashIn * 100 : null;
    return { loan: loan, cashIn: cashIn, egi: egi, opex: opex, noi: noi,
             mortgage: mortgage, cashFlow: cashFlow, annual: annual, cap: cap, coc: coc };
  }

  function render(res) {
    R.setResult('rc-r-cash-in', R.fmtDollar(res.cashIn));
    R.setResult('rc-r-loan', R.fmtDollar(res.loan));
    R.setResult('rc-r-mortgage', R.fmtDollar(res.mortgage));
    R.setResult('rc-r-egi', R.fmtDollar(res.egi));
    R.setResult('rc-r-opex', R.fmtDollar(res.opex));
    R.setResult('rc-r-noi', R.fmtDollar(res.noi), res.noi >= 0 ? 'positive' : 'negative');
    R.setResult('rc-r-annual', R.fmtDollar(res.annual), res.annual >= 0 ? 'positive' : 'negative');
    R.setResult('rc-r-cap', R.fmtPct(res.cap), res.cap >= 0 ? 'positive' : 'negative');
    if (res.coc === null) R.setResult('rc-r-coc', '∞ / N/A', 'neutral');
    else R.setResult('rc-r-coc', R.fmtPct(res.coc), res.coc >= 0 ? 'positive' : 'negative');
    R.setResult('rc-r-cf', R.fmtDollar(res.cashFlow), res.cashFlow >= 0 ? 'positive' : 'negative');
    var b = R.$('rc-r-badge');
    if (b) {
      if (res.cashFlow >= 0) { b.textContent = '✓ Cash-flow positive'; b.className = 'result-hero-badge badge-success'; }
      else { b.textContent = '⚠ Negative cash flow'; b.className = 'result-hero-badge badge-warning'; }
    }
  }

  function onCalc(fromUser) {
    var i = readInputs();
    if (!i) { if (fromUser) R.track('Calculate Invalid'); return; }
    var res = calc(i); render(res);
    if (fromUser) R.track('Calculate Deal', { tool: 'rental', positive: res.cashFlow >= 0 ? 'yes' : 'no' });
  }
  function onReset() {
    Object.keys(FIELDS).forEach(function (id) { var el = R.$(id); if (el) { el.value = FIELDS[id]; el.classList.remove('invalid'); } });
    var errs = document.querySelectorAll('.field-error'); for (var k = 0; k < errs.length; k++) errs[k].style.display = 'none';
    onCalc(false); R.track('Reset Form', { tool: 'rental' });
  }

  window.REI_PAGE_INIT = function () {
    var form = R.$('calc-form'), btn = R.$('btn-reset');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); onCalc(true); });
    if (btn) btn.addEventListener('click', onReset);
    var t; Object.keys(FIELDS).forEach(function (id) {
      var el = R.$(id); if (!el) return;
      el.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { onCalc(false); }, 250); });
    });
    onCalc(false);
  };
})();

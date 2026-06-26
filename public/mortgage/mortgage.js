/* Mortgage & Refi Calculator — uses shared window.REI helpers */
(function () {
  'use strict';
  var R = window.REI;
  var FIELDS = {
    'mt-amount': 250000, 'mt-rate': 6.75, 'mt-term': 30, 'mt-extra': 0,
    'mt-newrate': 5.75, 'mt-refcost': 4500
  };
  var VALIDATION = {
    'mt-amount': ['mt-amount-error', function (v) { return v > 0; }],
    'mt-rate':   ['mt-rate-error',   function (v) { return v > 0; }],
    'mt-term':   ['mt-term-error',   function (v) { return v >= 1; }]
  };

  function payment(principal, annualRate, months) {
    var r = (annualRate / 100) / 12;
    if (r === 0) return months > 0 ? principal / months : 0;
    var pow = Math.pow(1 + r, months);
    return principal * (r * pow) / (pow - 1);
  }

  // Amortize and return {months, totalInterest} given a fixed payment + optional extra.
  function amortize(principal, annualRate, basePayment, extra) {
    var r = (annualRate / 100) / 12;
    var bal = principal, totalInterest = 0, months = 0, pay = basePayment + extra;
    if (pay <= bal * r) return { months: Infinity, totalInterest: Infinity }; // never pays off
    while (bal > 0.005 && months < 100000) {
      var interest = bal * r;
      var principalPaid = pay - interest;
      if (principalPaid > bal) { principalPaid = bal; }
      bal -= principalPaid;
      totalInterest += interest;
      months++;
    }
    return { months: months, totalInterest: totalInterest };
  }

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
    var n = i['mt-term'] * 12;
    var basePayment = payment(i['mt-amount'], i['mt-rate'], n);
    var totalPaid = basePayment * n;
    var totalInterest = totalPaid - i['mt-amount'];

    // Extra-payment scenario
    var withExtra = amortize(i['mt-amount'], i['mt-rate'], basePayment, i['mt-extra']);
    var interestSaved = isFinite(withExtra.totalInterest) ? (totalInterest - withExtra.totalInterest) : 0;

    // Refi scenario (same remaining term assumed = original term)
    var newPayment = payment(i['mt-amount'], i['mt-newrate'], n);
    var monthlySave = basePayment - newPayment;
    var breakeven = monthlySave > 0 ? i['mt-refcost'] / monthlySave : null;

    return {
      basePayment: basePayment, totalPaid: totalPaid, totalInterest: totalInterest,
      payoffMonths: withExtra.months, interestSaved: interestSaved,
      newPayment: newPayment, monthlySave: monthlySave, breakeven: breakeven,
      hasExtra: i['mt-extra'] > 0
    };
  }

  function fmtMonths(m) {
    if (!isFinite(m)) return 'N/A';
    var y = Math.floor(m / 12), mo = m % 12;
    return y + 'y ' + mo + 'm';
  }

  function render(res) {
    R.setResult('mt-r-payment', R.fmtDollar2(res.basePayment));
    R.setResult('mt-r-total', R.fmtDollar(res.totalPaid));
    R.setResult('mt-r-interest', R.fmtDollar(res.totalInterest), 'negative');
    if (res.hasExtra) {
      R.setResult('mt-r-payoff', fmtMonths(res.payoffMonths), 'positive');
      R.setResult('mt-r-saved', R.fmtDollar(res.interestSaved), 'positive');
    } else {
      R.setResult('mt-r-payoff', '—');
      R.setResult('mt-r-saved', '—');
    }
    R.setResult('mt-r-newpayment', R.fmtDollar2(res.newPayment));
    R.setResult('mt-r-monthsave', R.fmtDollar2(res.monthlySave), res.monthlySave >= 0 ? 'positive' : 'negative');
    if (res.breakeven === null) R.setResult('mt-r-breakeven', 'No savings', 'neutral');
    else R.setResult('mt-r-breakeven', fmtMonths(Math.ceil(res.breakeven)), 'positive');
  }

  function onCalc(fromUser) {
    var i = readInputs();
    if (!i) { if (fromUser) R.track('Calculate Invalid'); return; }
    render(calc(i));
    if (fromUser) R.track('Calculate Deal', { tool: 'mortgage' });
  }
  function onReset() {
    Object.keys(FIELDS).forEach(function (id) { var el = R.$(id); if (el) { el.value = FIELDS[id]; el.classList.remove('invalid'); } });
    var errs = document.querySelectorAll('.field-error'); for (var k = 0; k < errs.length; k++) errs[k].style.display = 'none';
    onCalc(false); R.track('Reset Form', { tool: 'mortgage' });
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

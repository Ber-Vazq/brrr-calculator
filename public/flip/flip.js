/* Fix & Flip Calculator — uses shared window.REI helpers */
(function () {
  'use strict';
  var R = window.REI;
  var FIELDS = {
    'ff-arv': 300000, 'ff-purchase': 180000, 'ff-buyclosing': 4000,
    'ff-rehab': 45000, 'ff-months': 5,
    'ff-loan': 160000, 'ff-rate': 11, 'ff-points': 2, 'ff-holding': 700,
    'ff-commission': 6, 'ff-sellclosing': 3000
  };
  var VALIDATION = {
    'ff-arv':      ['ff-arv-error',      function (v) { return v > 0; }],
    'ff-purchase': ['ff-purchase-error', function (v) { return v > 0; }],
    'ff-rehab':    ['ff-rehab-error',    function (v) { return v >= 0; }],
    'ff-months':   ['ff-months-error',   function (v) { return v >= 1; }]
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
    var maxOffer = i['ff-arv'] * 0.70 - i['ff-rehab'];
    var offerDelta = maxOffer - i['ff-purchase'];           // positive = under the 70% ceiling
    var acq = i['ff-purchase'] + i['ff-buyclosing'];
    var points = i['ff-loan'] * (i['ff-points'] / 100);
    var interest = (i['ff-rate'] / 100 / 12) * i['ff-loan'] * i['ff-months'];
    var financing = points + interest;
    var holding = i['ff-holding'] * i['ff-months'];
    var selling = i['ff-arv'] * (i['ff-commission'] / 100) + i['ff-sellclosing'];
    var totalCost = acq + i['ff-rehab'] + financing + holding + selling;
    var profit = i['ff-arv'] - totalCost;
    var cashInvested = totalCost - i['ff-loan'];            // approx out-of-pocket
    var roi = cashInvested > 0 ? profit / cashInvested * 100 : null;
    var aroi = (roi !== null && i['ff-months'] > 0) ? roi * (12 / i['ff-months']) : null;
    return { maxOffer: maxOffer, offerDelta: offerDelta, acq: acq, rehab: i['ff-rehab'],
             financing: financing, holding: holding, selling: selling, totalCost: totalCost,
             profit: profit, roi: roi, aroi: aroi };
  }

  function render(res) {
    R.setResult('ff-r-maxoffer', R.fmtDollar(res.maxOffer));
    R.setResult('ff-r-offerdelta',
      (res.offerDelta >= 0 ? R.fmtDollar(res.offerDelta) + ' under' : R.fmtDollar(-res.offerDelta) + ' over'),
      res.offerDelta >= 0 ? 'positive' : 'negative');
    R.setResult('ff-r-totalcost', R.fmtDollar(res.totalCost));
    R.setResult('ff-r-acq', R.fmtDollar(res.acq));
    R.setResult('ff-r-rehabc', R.fmtDollar(res.rehab));
    R.setResult('ff-r-finance', R.fmtDollar(res.financing));
    R.setResult('ff-r-hold', R.fmtDollar(res.holding));
    R.setResult('ff-r-selling', R.fmtDollar(res.selling));
    if (res.roi === null) R.setResult('ff-r-roi', 'N/A', 'neutral');
    else R.setResult('ff-r-roi', R.fmtPct(res.roi), res.roi >= 0 ? 'positive' : 'negative');
    if (res.aroi === null) R.setResult('ff-r-aroi', 'N/A', 'neutral');
    else R.setResult('ff-r-aroi', R.fmtPct(res.aroi), res.aroi >= 0 ? 'positive' : 'negative');
    R.setResult('ff-r-profit', R.fmtDollar(res.profit), res.profit >= 0 ? 'positive' : 'negative');
    var b = R.$('ff-r-badge');
    if (b) {
      if (res.profit >= 0) { b.textContent = '✓ Profitable'; b.className = 'result-hero-badge badge-success'; }
      else { b.textContent = '⚠ Loss on this deal'; b.className = 'result-hero-badge badge-warning'; }
    }
  }

  function onCalc(fromUser) {
    var i = readInputs();
    if (!i) { if (fromUser) R.track('Calculate Invalid'); return; }
    var res = calc(i); render(res);
    if (fromUser) R.track('Calculate Deal', { tool: 'flip', profitable: res.profit >= 0 ? 'yes' : 'no' });
  }
  function onReset() {
    Object.keys(FIELDS).forEach(function (id) { var el = R.$(id); if (el) { el.value = FIELDS[id]; el.classList.remove('invalid'); } });
    var errs = document.querySelectorAll('.field-error'); for (var k = 0; k < errs.length; k++) errs[k].style.display = 'none';
    onCalc(false); R.track('Reset Form', { tool: 'flip' });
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

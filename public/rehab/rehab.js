/* Rehab Cost Estimator — uses shared window.REI helpers */
(function () {
  'use strict';
  var R = window.REI;

  // Groups mirror the HTML cards, in order, for per-group subtotals.
  var GROUPS = [
    { rid: 'rh-r-g0', ids: ['rh-roof', 'rh-siding', 'rh-windows', 'rh-landscape'] },
    { rid: 'rh-r-g1', ids: ['rh-kitchen', 'rh-bath', 'rh-appliances'] },
    { rid: 'rh-r-g2', ids: ['rh-hvac', 'rh-electrical', 'rh-plumbing', 'rh-water'] },
    { rid: 'rh-r-g3', ids: ['rh-flooring', 'rh-paint', 'rh-drywall', 'rh-misc'] }
  ];
  var ALL_ITEM_IDS = GROUPS.reduce(function (a, g) { return a.concat(g.ids); }, []);

  var DEFAULTS = {
    'rh-roof': 6000, 'rh-siding': 4000, 'rh-windows': 3500, 'rh-landscape': 1500,
    'rh-kitchen': 12000, 'rh-bath': 7000, 'rh-appliances': 2500,
    'rh-hvac': 5000, 'rh-electrical': 3000, 'rh-plumbing': 3000, 'rh-water': 1200,
    'rh-flooring': 5000, 'rh-paint': 2500, 'rh-drywall': 2000, 'rh-misc': 1500,
    'rh-contingency': 15, 'rh-sqft': 1500
  };

  function calc() {
    var subtotal = 0, groupTotals = [];
    GROUPS.forEach(function (g) {
      var sum = 0;
      g.ids.forEach(function (id) { sum += R.getNum(id); });
      groupTotals.push(sum);
      subtotal += sum;
    });
    var contPct = R.getNum('rh-contingency');
    var buffer = subtotal * (contPct / 100);
    var total = subtotal + buffer;
    var sqft = R.getNum('rh-sqft');
    var perSqft = sqft > 0 ? total / sqft : null;
    return { subtotal: subtotal, buffer: buffer, total: total, groupTotals: groupTotals, perSqft: perSqft };
  }

  function render(res) {
    R.setResult('rh-r-total', R.fmtDollar(res.total));
    R.setResult('rh-r-subtotal', R.fmtDollar(res.subtotal));
    R.setResult('rh-r-buffer', R.fmtDollar(res.buffer));
    GROUPS.forEach(function (g, idx) { R.setResult(g.rid, R.fmtDollar(res.groupTotals[idx])); });
    if (res.perSqft === null) R.setResult('rh-r-persqft', '—');
    else R.setResult('rh-r-persqft', R.fmtDollar2(res.perSqft) + ' / sq ft');
  }

  function onCalc(fromUser) {
    render(calc());
    if (fromUser) R.track('Calculate Deal', { tool: 'rehab' });
  }
  function onReset() {
    Object.keys(DEFAULTS).forEach(function (id) { var el = R.$(id); if (el) el.value = DEFAULTS[id]; });
    onCalc(false); R.track('Reset Form', { tool: 'rehab' });
  }

  window.REI_PAGE_INIT = function () {
    var form = R.$('calc-form'), btn = R.$('btn-reset');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); onCalc(true); });
    if (btn) btn.addEventListener('click', onReset);
    var t;
    var watch = ALL_ITEM_IDS.concat(['rh-contingency', 'rh-sqft']);
    watch.forEach(function (id) {
      var el = R.$(id); if (!el) return;
      el.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { onCalc(false); }, 200); });
    });
    onCalc(false);
  };
})();

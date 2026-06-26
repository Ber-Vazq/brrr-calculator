#!/usr/bin/env python3
"""Builds all 6 HTML pages using build_site helpers. Relative paths throughout."""
import os
from build_site import (
    OUT, TOOLS, ICONS, TOOL_ICON, head, header, mobile_nav, more_tools,
    footer, scripts, field, rrow, resources_box, hero, formula_section,
    ad_leaderboard, ad_rectangle, ad_inline,
)

ROOT_TOOL = "../"   # tool pages live one dir deep
ROOT_HUB = ""       # hub at site root


def write(path, html):
    full = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w") as f:
        f.write(html)
    print("wrote", path, len(html), "bytes")


def calc_shell(active, subtitle, body, page_js, root=ROOT_TOOL):
    title_full = next(full for k, _, full, _ in TOOLS if k == active)
    return "\n".join([
        head(f"{title_full} \u2014 REI Toolkit", DESC[active], root),
        header(active, subtitle, root),
        mobile_nav(active, root),
        body,
        more_tools(active, root),
        footer(root),
        scripts(root, page_js),
    ])


DESC = {
    "brrrr": "Free BRRRR calculator: total cash invested, refinance proceeds, cash left in deal, mortgage, and cash-on-cash return. Instant results.",
    "rental": "Free rental property cash flow calculator: monthly cash flow, NOI, cap rate, and cash-on-cash return for buy-and-hold deals.",
    "flip": "Free fix & flip calculator: 70% rule max offer, all-in costs, net profit, ROI, and annualized ROI.",
    "mortgage": "Free mortgage & refinance calculator: monthly payment, total interest, extra-payment payoff, and refi break-even.",
    "rehab": "Free rehab cost estimator: room-by-room renovation budget with contingency buffer and cost per square foot.",
}


def section_open():
    return '  <section class="section"><div class="content-wrapper"><div class="calc-layout">'


def section_close():
    return '  </div></div></section>'


# ============================================================
# BRRRR
# ============================================================
def build_brrrr():
    inputs = f'''    <form id="brrr-form" class="card calc-input-col" novalidate>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["tag"]}</span>Purchase &amp; rehab</div><span class="panel-step">Step 1 of 3</span></div>
        <div class="field-grid">
{field("purchase-price", "Purchase price", "What you pay to buy it.", 150000)}
{field("closing-costs", "Buy-side closing", "Closing costs when buying.", 5000)}
{field("rehab-budget", "Rehab budget", "Total renovation cost.", 30000)}
{field("holding-costs", "Holding costs", "Taxes, utilities, interest while rehabbing.", 4000)}
        </div>
      </div>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["chart"]}</span>Rent &amp; operating</div><span class="panel-step">Step 2 of 3</span></div>
        <div class="field-grid">
{field("monthly-rent", "Monthly rent", "Gross market rent.", 1800)}
{field("vacancy-rate", "Vacancy rate", "Expected vacancy.", 5, prefix=None, suffix="%")}
{field("mgmt-cost", "Property mgmt", "Monthly management fee.", 180)}
{field("monthly-taxes", "Taxes / mo", "Monthly property taxes.", 150)}
{field("monthly-insurance", "Insurance / mo", "Monthly insurance.", 100)}
{field("maintenance", "Maintenance / mo", "Repairs reserve.", 100)}
        </div>
      </div>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["refresh"]}</span>Refinance</div><span class="panel-step">Step 3 of 3</span></div>
        <div class="field-grid">
{field("arv", "After-repair value (ARV)", "Appraised value once renovated.", 240000)}
{field("refi-ltv", "Refi LTV", "Loan-to-value on cash-out refi.", 75, prefix=None, suffix="%")}
{field("refi-closing", "Refi closing costs", "Cost of the refinance.", 4000)}
{field("interest-rate", "Interest rate", "Refi loan APR.", 7.5, prefix=None, suffix="%", step="0.01")}
{field("loan-term", "Loan term", "Years on the new loan.", 30, prefix=None, suffix="yrs")}
        </div>
      </div>
      <div class="calc-actions">
        <button type="submit" class="btn btn-primary btn-block">Recalculate</button>
        <button type="button" class="btn btn-ghost" id="btn-reset">Reset</button>
      </div>
    </form>'''

    summary = f'''    <div class="calc-summary-col">
      <div class="card summary">
        <div class="summary-title">{ICONS["chart"]} Deal summary</div>
        <div class="result-hero">
          <div class="result-hero-label">Cash left in deal</div>
          <div class="result-hero-value" id="r-cash-left">\u2014</div>
          <span class="result-hero-badge" id="r-pull-badge"></span>
        </div>
        <div class="result-rows">
{rrow("Total cash invested", "r-total-cash")}
{rrow("Refi loan amount", "r-refi-loan")}
{rrow("Net refi proceeds", "r-refi-proceeds")}
          <div class="result-row subhead"><span class="result-label">Monthly performance</span><span></span></div>
{rrow("Effective rent", "r-eff-rent")}
{rrow("Operating expenses", "r-op-expenses")}
{rrow("Mortgage payment", "r-mortgage")}
{rrow("Monthly cash flow", "r-monthly-cf")}
{rrow("Annual cash flow", "r-annual-cf")}
{rrow("Cash-on-cash return", "r-coc")}
        </div>
      </div>
{resources_box("Fund and refinance your BRRRR.", [("Compare cash-out refi lenders (partner)", "#", "sponsored noopener", "Affiliate Click"), ("BiggerPockets \u2014 BRRRR strategy guide", "https://www.biggerpockets.com/blog/brrrr-strategy", "noopener", "Resource Click"), ("Run the rehab numbers \u2192 Rehab Estimator", "../rehab/", "noopener", "Cross Tool Click")], ROOT_TOOL)}
{ad_rectangle()}
    </div>'''

    formulas = formula_section([
        ("\u2460 Total cash invested", "Purchase + Closing + Rehab + Holding", "Everything out of pocket before refinancing."),
        ("\u2461 Refi loan", "ARV \u00d7 LTV%", "How much the new lender will loan you."),
        ("\u2462 Cash left in deal", "Total cash \u2212 (Refi loan \u2212 Refi closing)", "What stays trapped after the cash-out refi."),
        ("\u2463 Mortgage", "P\u00b7r(1+r)\u207f / ((1+r)\u207f\u22121)", "Monthly principal & interest on the refi loan."),
        ("\u2464 Monthly cash flow", "Effective rent \u2212 OpEx \u2212 Mortgage", "What lands in your pocket each month."),
        ("\u2465 Cash-on-cash", "Annual cash flow / Cash left in deal", "Return on the money still in the deal."),
    ])

    body = "\n".join([
        hero("BRRRR analyzer",
             "Can you pull all<br>your cash back out?",
             "Enter the buy, rehab, rent, and refinance numbers to see your <strong>cash left in deal</strong>, <strong>cash flow</strong>, and <strong>cash-on-cash return</strong> \u2014 recalculated as you type.",
             [("3 steps", "Buy \u00b7 Rent \u00b7 Refi"), ("10 metrics", "Computed live"), ("Instant", "No signup")]),
        section_open(), inputs, summary, section_close(),
        formulas,
        ad_inline(),
    ])
    write("brrrr/index.html", calc_shell("brrrr", "BRRRR Calculator", body, "brrr.js"))


# ============================================================
# RENTAL
# ============================================================
def build_rental():
    inputs = f'''    <form id="calc-form" class="card calc-input-col" novalidate>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["tag"]}</span>Property &amp; financing</div><span class="panel-step">Step 1 of 3</span></div>
        <div class="field-grid">
{field("rc-price", "Purchase price", "Total acquisition price.", 220000)}
{field("rc-down", "Down payment", "Percent down.", 20, prefix=None, suffix="%")}
{field("rc-closing", "Closing costs", "One-time buying costs.", 6000)}
{field("rc-rate", "Interest rate", "Loan APR.", 7.0, prefix=None, suffix="%", step="0.01")}
{field("rc-term", "Loan term", "Years on the mortgage.", 30, prefix=None, suffix="yrs")}
        </div>
      </div>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["chart"]}</span>Income</div><span class="panel-step">Step 2 of 3</span></div>
        <div class="field-grid">
{field("rc-rent", "Monthly rent", "Gross market rent.", 2000)}
{field("rc-vacancy", "Vacancy rate", "Expected vacancy.", 5, prefix=None, suffix="%")}
{field("rc-other", "Other income / mo", "Laundry, parking, fees.", 0)}
        </div>
      </div>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["money"]}</span>Operating expenses</div><span class="panel-step">Step 3 of 3</span></div>
        <div class="field-grid">
{field("rc-taxes", "Taxes / mo", "Monthly property taxes.", 250)}
{field("rc-insurance", "Insurance / mo", "Monthly insurance.", 110)}
{field("rc-mgmt", "Management / mo", "Property management fee.", 160)}
{field("rc-maint", "Maintenance / mo", "Repairs reserve.", 120)}
{field("rc-hoa", "HOA / mo", "Association dues.", 0)}
        </div>
      </div>
      <div class="calc-actions">
        <button type="submit" class="btn btn-primary btn-block">Recalculate</button>
        <button type="button" class="btn btn-ghost" id="btn-reset">Reset</button>
      </div>
    </form>'''

    summary = f'''    <div class="calc-summary-col">
      <div class="card summary">
        <div class="summary-title">{ICONS["chart"]} Cash flow summary</div>
        <div class="result-hero">
          <div class="result-hero-label">Monthly cash flow</div>
          <div class="result-hero-value" id="rc-r-cf">\u2014</div>
          <span class="result-hero-badge" id="rc-r-badge"></span>
        </div>
        <div class="result-rows">
{rrow("Cash to close", "rc-r-cash-in")}
{rrow("Loan amount", "rc-r-loan")}
{rrow("Mortgage payment", "rc-r-mortgage")}
          <div class="result-row subhead"><span class="result-label">Operations</span><span></span></div>
{rrow("Effective gross income", "rc-r-egi")}
{rrow("Operating expenses", "rc-r-opex")}
{rrow("Net operating income", "rc-r-noi")}
          <div class="result-row subhead"><span class="result-label">Returns</span><span></span></div>
{rrow("Annual cash flow", "rc-r-annual")}
{rrow("Cap rate", "rc-r-cap")}
{rrow("Cash-on-cash return", "rc-r-coc")}
        </div>
      </div>
{resources_box("Finance and protect your rental.", [("Compare investment property loans (partner)", "#", "sponsored noopener", "Affiliate Click"), ("Investopedia \u2014 cap rate explained", "https://www.investopedia.com/terms/c/capitalizationrate.asp", "noopener", "Resource Click"), ("Refinancing later? \u2192 Mortgage calculator", "../mortgage/", "noopener", "Cross Tool Click")], ROOT_TOOL)}
{ad_rectangle()}
    </div>'''

    formulas = formula_section([
        ("\u2460 Loan amount", "Price \u00d7 (1 \u2212 Down%)", "What you borrow after the down payment."),
        ("\u2461 Effective gross income", "(Rent + Other) \u00d7 (1 \u2212 Vacancy%)", "Collected income after vacancy."),
        ("\u2462 NOI", "EGI \u2212 Operating expenses", "Income before debt service."),
        ("\u2463 Cap rate", "Annual NOI / Price", "Unlevered yield \u2014 compare deals apples-to-apples."),
        ("\u2464 Cash flow", "NOI \u2212 Mortgage", "Monthly profit after the loan payment."),
        ("\u2465 Cash-on-cash", "Annual cash flow / Cash to close", "Return on your actual cash invested."),
    ])

    body = "\n".join([
        hero("Buy-and-hold analyzer",
             "Does this rental<br>actually cash flow?",
             "Enter the purchase, financing, income, and expenses to instantly see <strong>monthly cash flow</strong>, <strong>cap rate</strong>, and <strong>cash-on-cash return</strong>.",
             [("3 steps", "Property \u00b7 Income \u00b7 OpEx"), ("9 metrics", "Computed live"), ("Instant", "No signup")]),
        section_open(), inputs, summary, section_close(),
        formulas,
        ad_inline(),
    ])
    write("rental/index.html", calc_shell("rental", "Rental Cash Flow", body, "rental.js"))


# ============================================================
# FLIP
# ============================================================
def build_flip():
    inputs = f'''    <form id="calc-form" class="card calc-input-col" novalidate>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["tag"]}</span>Purchase</div><span class="panel-step">Step 1 of 4</span></div>
        <div class="field-grid">
{field("ff-arv", "After-repair value (ARV)", "What it sells for, fully renovated.", 300000)}
{field("ff-purchase", "Purchase price", "What you pay to buy it.", 180000)}
{field("ff-buyclosing", "Buy-side closing", "Closing costs when buying.", 4000, full=True)}
        </div>
      </div>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["wrench"]}</span>Rehab &amp; timeline</div><span class="panel-step">Step 2 of 4</span></div>
        <div class="field-grid">
{field("ff-rehab", "Rehab budget", "Total renovation cost.", 45000)}
{field("ff-months", "Hold time", "Months from buy to sale.", 5, prefix=None, suffix="mo")}
        </div>
      </div>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["money"]}</span>Financing</div><span class="panel-step">Step 3 of 4</span></div>
        <div class="field-grid">
{field("ff-loan", "Loan amount", "Hard-money / acquisition loan.", 160000)}
{field("ff-rate", "Interest rate", "Annual loan rate.", 11, prefix=None, suffix="%", step="0.01")}
{field("ff-points", "Loan points", "Origination points.", 2, prefix=None, suffix="%")}
{field("ff-holding", "Holding / mo", "Utilities, insurance, taxes.", 700)}
        </div>
      </div>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["chart"]}</span>Sale</div><span class="panel-step">Step 4 of 4</span></div>
        <div class="field-grid">
{field("ff-commission", "Agent commission", "Percent of sale price.", 6, prefix=None, suffix="%")}
{field("ff-sellclosing", "Sell-side closing", "Closing costs when selling.", 3000)}
        </div>
      </div>
      <div class="calc-actions">
        <button type="submit" class="btn btn-primary btn-block">Recalculate</button>
        <button type="button" class="btn btn-ghost" id="btn-reset">Reset</button>
      </div>
    </form>'''

    summary = f'''    <div class="calc-summary-col">
      <div class="card summary">
        <div class="summary-title">{ICONS["money"]} Flip summary</div>
        <div class="result-hero">
          <div class="result-hero-label">Net profit</div>
          <div class="result-hero-value" id="ff-r-profit">\u2014</div>
          <span class="result-hero-badge" id="ff-r-badge"></span>
        </div>
        <div class="result-rows">
{rrow("70% rule max offer", "ff-r-maxoffer")}
{rrow("Your offer vs. max", "ff-r-offerdelta")}
          <div class="result-row subhead"><span class="result-label">All-in costs</span><span></span></div>
{rrow("Acquisition", "ff-r-acq")}
{rrow("Rehab", "ff-r-rehabc")}
{rrow("Financing", "ff-r-finance")}
{rrow("Holding", "ff-r-hold")}
{rrow("Selling", "ff-r-selling")}
{rrow("Total project cost", "ff-r-totalcost")}
          <div class="result-row subhead"><span class="result-label">Returns</span><span></span></div>
{rrow("ROI", "ff-r-roi")}
{rrow("Annualized ROI", "ff-r-aroi")}
        </div>
      </div>
{resources_box("Fund your next flip faster.", [("Compare hard-money lenders (partner)", "#", "sponsored noopener", "Affiliate Click"), ("BiggerPockets \u2014 the 70% rule", "https://www.biggerpockets.com/blog/70-percent-rule", "noopener", "Resource Click"), ("Detailed rehab budget \u2192 Rehab Estimator", "../rehab/", "noopener", "Cross Tool Click")], ROOT_TOOL)}
{ad_rectangle()}
    </div>'''

    formulas = formula_section([
        ("\u2460 70% rule max offer", "ARV \u00d7 0.70 \u2212 Rehab", "The classic ceiling on what to pay."),
        ("\u2461 Financing cost", "Points + (Rate/12 \u00d7 Loan \u00d7 Months)", "Cost of the money during the hold."),
        ("\u2462 Selling cost", "ARV \u00d7 Commission% + Sell closing", "What it costs to sell at the end."),
        ("\u2463 Total cost", "Acq + Rehab + Financing + Holding + Selling", "Every dollar in before the sale."),
        ("\u2464 Net profit", "ARV \u2212 Total cost", "Your take-home on the flip."),
        ("\u2465 Annualized ROI", "ROI \u00d7 (12 / Months)", "Return scaled to a full year."),
    ])

    body = "\n".join([
        hero("Flip deal analyzer",
             "Will this flip<br>actually make money?",
             "Enter the ARV, purchase, rehab, financing, and sale numbers to see your <strong>70% rule max offer</strong>, <strong>net profit</strong>, and <strong>ROI</strong> after every cost.",
             [("4 steps", "Buy \u00b7 Rehab \u00b7 Hold \u00b7 Sell"), ("70% rule", "Built in"), ("Instant", "No signup")]),
        section_open(), inputs, summary, section_close(),
        formulas,
        ad_inline(),
    ])
    write("flip/index.html", calc_shell("flip", "Fix & Flip Calculator", body, "flip.js"))


# ============================================================
# MORTGAGE
# ============================================================
def build_mortgage():
    inputs = f'''    <form id="calc-form" class="card calc-input-col" novalidate>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["home"]}</span>Loan</div><span class="panel-step">Step 1 of 2</span></div>
        <div class="field-grid">
{field("mt-amount", "Loan amount", "Principal you're borrowing.", 250000)}
{field("mt-rate", "Interest rate", "Annual rate (APR).", 6.75, prefix=None, suffix="%", step="0.01")}
{field("mt-term", "Loan term", "Length of the loan in years.", 30, prefix=None, suffix="yrs")}
{field("mt-extra", "Extra payment / mo", "Optional extra toward principal.", 0)}
        </div>
      </div>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["refresh"]}</span>Refinance check</div><span class="panel-step">Optional</span></div>
        <div class="field-grid">
{field("mt-newrate", "New refi rate", "Rate you'd refinance into.", 5.75, prefix=None, suffix="%", step="0.01")}
{field("mt-refcost", "Refi closing costs", "Cost to do the refinance.", 4500)}
        </div>
      </div>
      <div class="calc-actions">
        <button type="submit" class="btn btn-primary btn-block">Recalculate</button>
        <button type="button" class="btn btn-ghost" id="btn-reset">Reset</button>
      </div>
    </form>'''

    summary = f'''    <div class="calc-summary-col">
      <div class="card summary">
        <div class="summary-title">{ICONS["tag"]} Loan summary</div>
        <div class="result-hero">
          <div class="result-hero-label">Monthly payment (P&amp;I)</div>
          <div class="result-hero-value" id="mt-r-payment">\u2014</div>
          <span class="result-hero-badge badge-success">Principal &amp; interest</span>
        </div>
        <div class="result-rows">
{rrow("Total of all payments", "mt-r-total")}
{rrow("Total interest paid", "mt-r-interest")}
          <div class="result-row subhead"><span class="result-label">Extra payments</span><span></span></div>
{rrow("Payoff with extra", "mt-r-payoff")}
{rrow("Interest saved", "mt-r-saved")}
          <div class="result-row subhead"><span class="result-label">Refinance check</span><span></span></div>
{rrow("New monthly payment", "mt-r-newpayment")}
{rrow("Monthly savings", "mt-r-monthsave")}
{rrow("Months to break even", "mt-r-breakeven")}
        </div>
      </div>
{resources_box("Lock the right rate.", [("Compare mortgage &amp; refi rates (partner)", "#", "sponsored noopener", "Affiliate Click"), ("CFPB \u2014 owning a home guide", "https://www.consumerfinance.gov/owning-a-home/", "noopener", "Resource Click"), ("Will the property cash flow? \u2192 Rental calculator", "../rental/", "noopener", "Cross Tool Click")], ROOT_TOOL)}
{ad_rectangle()}
    </div>'''

    formulas = formula_section([
        ("\u2460 Monthly payment", "P\u00b7r(1+r)\u207f / ((1+r)\u207f\u22121)", "Standard amortized P&I payment."),
        ("\u2461 Total interest", "(Payment \u00d7 n) \u2212 Principal", "Lifetime cost of borrowing."),
        ("\u2462 Payoff with extra", "Amortize with extra principal", "Months to zero with extra payments."),
        ("\u2463 Interest saved", "Baseline interest \u2212 extra-pay interest", "What the extra payments save you."),
        ("\u2464 Refi savings", "Old payment \u2212 New payment", "Monthly reduction from refinancing."),
        ("\u2465 Break-even", "Refi cost / Monthly savings", "Months to recoup the closing cost."),
    ])

    body = "\n".join([
        hero("Loan &amp; refinance analyzer",
             "What's the real<br>cost of this loan?",
             "Get your <strong>monthly payment</strong>, <strong>total interest</strong>, and the impact of extra payments \u2014 plus a <strong>refinance break-even</strong> check to see if a refi is worth it.",
             [("P&I + extra", "Amortization built in"), ("Refi check", "Break-even months"), ("Instant", "No signup")]),
        section_open(), inputs, summary, section_close(),
        formulas,
        ad_inline(),
    ])
    write("mortgage/index.html", calc_shell("mortgage", "Mortgage & Refi", body, "mortgage.js"))


# ============================================================
# REHAB
# ============================================================
def build_rehab():
    inputs = f'''    <form id="calc-form" class="card calc-input-col" novalidate>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["home"]}</span>Exterior</div><span class="result-value" id="rh-r-g0">\u2014</span></div>
        <div class="field-grid">
{field("rh-roof", "Roof", None, 6000, err=False)}
{field("rh-siding", "Siding / paint", None, 4000, err=False)}
{field("rh-windows", "Windows &amp; doors", None, 3500, err=False)}
{field("rh-landscape", "Landscaping", None, 1500, err=False)}
        </div>
      </div>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["wrench"]}</span>Kitchen &amp; baths</div><span class="result-value" id="rh-r-g1">\u2014</span></div>
        <div class="field-grid">
{field("rh-kitchen", "Kitchen remodel", None, 12000, err=False)}
{field("rh-bath", "Bathroom(s)", None, 7000, err=False)}
{field("rh-appliances", "Appliances", None, 2500, err=False, full=True)}
        </div>
      </div>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["tag"]}</span>Systems</div><span class="result-value" id="rh-r-g2">\u2014</span></div>
        <div class="field-grid">
{field("rh-hvac", "HVAC", None, 5000, err=False)}
{field("rh-electrical", "Electrical", None, 3000, err=False)}
{field("rh-plumbing", "Plumbing", None, 3000, err=False)}
{field("rh-water", "Water heater", None, 1200, err=False)}
        </div>
      </div>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["chart"]}</span>Interior</div><span class="result-value" id="rh-r-g3">\u2014</span></div>
        <div class="field-grid">
{field("rh-flooring", "Flooring", None, 5000, err=False)}
{field("rh-paint", "Interior paint", None, 2500, err=False)}
{field("rh-drywall", "Drywall / trim", None, 2000, err=False)}
{field("rh-misc", "Misc / punch list", None, 1500, err=False)}
        </div>
      </div>
      <div class="field-card">
        <div class="panel-head"><div class="panel-title"><span class="panel-icon">{ICONS["money"]}</span>Adjustments</div></div>
        <div class="field-grid">
{field("rh-contingency", "Contingency buffer", "Padding for surprises (10\u201320% typical).", 15, prefix=None, suffix="%", err=False)}
{field("rh-sqft", "Property size", "Used to show cost per sq ft.", 1500, prefix=None, suffix="sqft", err=False)}
        </div>
      </div>
      <div class="calc-actions">
        <button type="submit" class="btn btn-primary btn-block">Recalculate</button>
        <button type="button" class="btn btn-ghost" id="btn-reset">Reset</button>
      </div>
    </form>'''

    summary = f'''    <div class="calc-summary-col">
      <div class="card summary">
        <div class="summary-title">{ICONS["wrench"]} Rehab summary</div>
        <div class="result-hero">
          <div class="result-hero-label">Total rehab budget</div>
          <div class="result-hero-value" id="rh-r-total">\u2014</div>
          <span class="result-hero-badge badge-success">Incl. contingency</span>
        </div>
        <div class="result-rows">
{rrow("Line-item subtotal", "rh-r-subtotal")}
{rrow("Contingency buffer", "rh-r-buffer")}
{rrow("Cost per sq ft", "rh-r-persqft")}
        </div>
        <p class="result-note">Drop the total straight into the <strong>Rehab budget</strong> field on the <a href="../brrrr/" style="color:var(--accent-strong);font-weight:600;">BRRRR</a> or <a href="../flip/" style="color:var(--accent-strong);font-weight:600;">Fix &amp; Flip</a> calculator.</p>
      </div>
{resources_box("Price materials and find pros.", [("Find vetted contractors (partner)", "#", "sponsored noopener", "Affiliate Click"), ("HomeAdvisor \u2014 true renovation costs", "https://www.homeadvisor.com/cost/", "noopener", "Resource Click"), ("Run the flip numbers \u2192 Fix & Flip", "../flip/", "noopener", "Cross Tool Click")], ROOT_TOOL)}
{ad_rectangle()}
    </div>'''

    formulas = formula_section([
        ("\u2460 Line-item subtotal", "Sum of every cost field", "Your raw estimate across all areas."),
        ("\u2461 Contingency buffer", "Subtotal \u00d7 (Contingency% / 100)", "Padding for the surprises every rehab has."),
        ("\u2462 Total rehab budget", "Subtotal + Contingency", "The number to use in your deal analysis."),
        ("\u2463 Cost per sq ft", "Total / Property size", "Sanity-check against comparable rehabs."),
    ])

    body = "\n".join([
        hero("Renovation budget builder",
             "How much will this<br>rehab really cost?",
             "Enter your costs by area below. We total them, add a <strong>contingency buffer</strong>, and show your <strong>cost per square foot</strong> \u2014 a number you can drop straight into your deal analysis.",
             [("4 areas", "Exterior \u2192 Interior"), ("Contingency", "Buffer built in"), ("Instant", "Totals as you type")]),
        section_open(), inputs, summary, section_close(),
        formulas,
        ad_inline(),
    ])
    write("rehab/index.html", calc_shell("rehab", "Rehab Cost Estimator", body, "rehab.js"))


# ============================================================
# HUB
# ============================================================
def build_hub():
    cards = []
    for k, _, full, tag in TOOLS:
        ic = ICONS[TOOL_ICON[k]]
        cards.append(
            f'''        <a class="tool-card" href="{k}/" data-analytics-event="Hub Tool Click">
          <span class="tool-card-icon">{ic}</span>
          <div class="tool-card-title">{full}</div>
          <p class="tool-card-desc">{tag}</p>
          <span class="tool-card-cta">Open tool</span>
        </a>''')
    cards_html = "\n".join(cards)

    hub_hero = f'''  <section class="hero">
    <div class="content-wrapper">
      <div class="hero-card">
        <div class="hero-inner">
          <span class="section-eyebrow">Free real estate calculators</span>
          <h1>Run the numbers on<br>any deal in seconds.</h1>
          <p class="hero-lede">Five fast, no-signup calculators for real estate investors \u2014 <strong>BRRRR</strong>, rental cash flow, fix &amp; flip, mortgage &amp; refi, and rehab budgeting. Built to work together so you can move from estimate to decision without a spreadsheet.</p>
          <div class="hero-cta-row">
            <a class="btn btn-primary" href="brrrr/" data-analytics-event="Hub CTA">Start with BRRRR</a>
            <a class="btn btn-ghost" href="rental/" data-analytics-event="Hub CTA Secondary">Analyze a rental</a>
          </div>
        </div>
      </div>
    </div>
  </section>'''

    tools_section = f'''  <section class="section-tight">
    <div class="content-wrapper">
      <span class="section-eyebrow">The toolkit</span>
      <h2 class="section-lead-title">Pick your deal type</h2>
      <div class="tool-grid mt-6">
{cards_html}
      </div>

      <div class="promo-slot">
        <span class="section-eyebrow">Featured course</span>
        <h3>Your real estate course or coaching goes here</h3>
        <p>This slot is wired and ready for an affiliate course, coaching offer, or lead magnet \u2014 add your link and it starts tracking clicks automatically.</p>
        <a class="btn btn-ghost" href="#" rel="sponsored noopener" data-analytics-event="Course Promo Click">Learn more</a>
      </div>
    </div>
  </section>'''

    how = f'''  <section class="section-tight">
    <div class="content-wrapper">
      <span class="section-eyebrow">Why investors use it</span>
      <h2 class="section-lead-title">One workflow, five tools</h2>
      <div class="tool-grid mt-6">
        <div class="formula-card"><div class="formula-step">Estimate the rehab</div><p class="formula-desc">Build a room-by-room budget with a contingency buffer, then carry the total into your deal analysis.</p></div>
        <div class="formula-card"><div class="formula-step">Analyze the deal</div><p class="formula-desc">BRRRR, rental, or flip \u2014 see cash flow, returns, and whether the numbers actually work.</p></div>
        <div class="formula-card"><div class="formula-step">Check the financing</div><p class="formula-desc">Compare payments, model extra payments, and run a refinance break-even before you commit.</p></div>
      </div>
    </div>
  </section>'''

    body = "\n".join([hub_hero, tools_section, ad_leaderboard(), how, ad_inline()])
    html = "\n".join([
        head("Run the numbers on any deal in seconds \u2014 REI Toolkit",
             "Free, fast calculators for real estate investors: BRRRR, rental cash flow, fix & flip, mortgage & refinance, and rehab cost estimating. No signup, instant results.",
             ROOT_HUB),
        header(None, "Real estate investor tools", ROOT_HUB),
        mobile_nav(None, ROOT_HUB),
        body,
        footer(ROOT_HUB),
        f'  <script src="{ROOT_HUB}assets/site.js" defer></script>\n</body>\n</html>',
    ])
    write("index.html", html)


if __name__ == "__main__":
    build_hub()
    build_brrrr()
    build_rental()
    build_flip()
    build_mortgage()
    build_rehab()
    print("\nAll pages built.")

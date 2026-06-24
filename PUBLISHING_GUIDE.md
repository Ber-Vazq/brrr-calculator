# BRRR Calculator — Publishing, Analytics, Protection & Monetization Guide

A complete, copy-paste runbook for taking this static site live, measuring it, protecting it from cost-spiking abuse, and making money from it.

**Repo:** https://github.com/Ber-Vazq/brrr-calculator

---

## 0. First: finish the local clone on your Mac

The repo is already on GitHub. A tarball was also copied to your Mac. To get a working local clone, open Terminal and run:

```bash
cd ~/Github
# If you have the pushed tarball:
mkdir -p brrr-calculator && tar -xzf brrr-mac.tar.gz -C brrr-calculator && rm brrr-mac.tar.gz

# OR, simplest — just clone fresh from GitHub:
rm -rf brrr-calculator
git clone https://github.com/Ber-Vazq/brrr-calculator.git
cd brrr-calculator
git remote -v   # should show github.com (not the agent proxy)
```

Everyday workflow from here:

```bash
git add -A
git commit -m "your message"
git push
```

---

## 1. Publish to a live URL

This is a **static site** (no server, no build). The three best free hosts all deploy straight from your GitHub repo and auto-redeploy on every `git push`. Pick one.

### Option A — Cloudflare Pages (recommended: best built-in bot protection + free CDN)

1. Go to https://dash.cloudflare.com → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Authorize GitHub and select `Ber-Vazq/brrr-calculator`.
3. Build settings:
   - **Framework preset:** None
   - **Build command:** *(leave empty)*
   - **Build output directory:** `public`
4. Click **Save and Deploy**. You get a live URL like `https://brrr-calculator.pages.dev` in ~30 seconds.
5. (Optional) Add a custom domain under the project's **Custom domains** tab.

Every `git push` to `main` redeploys automatically.

### Option B — Netlify

1. https://app.netlify.com → **Add new site** → **Import an existing project** → **GitHub**.
2. Authorize and pick `brrr-calculator`.
3. Settings (the included `netlify.toml` already sets these):
   - **Publish directory:** `public`
   - **Build command:** *(empty)*
4. **Deploy site** → live at `https://<random-name>.netlify.app`. Rename under **Site settings → Change site name**.

### Option C — GitHub Pages (zero new accounts)

Because the site lives in `/public`, the cleanest way is a tiny GitHub Action.

1. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: public
      - id: deployment
        uses: actions/deploy-pages@v4
```

3. Commit + push. Live at `https://ber-vazq.github.io/brrr-calculator/`.

> **Cost note:** All three options are free for a static site like this and will *never* surprise-bill you — there's no server compute. Cost spikes only become possible once you add a backend, paid API, or serverless functions (covered in §3).

---

## 2. Add Google Analytics 4

The site currently ships with a **Plausible** tag. You can keep it, replace it with GA4, or run both. Here's GA4.

### 2.1 Create the property

1. https://analytics.google.com → **Admin** (gear) → **Create → Property**.
2. Name it "BRRR Calculator", set timezone/currency → **Next** → fill business details → **Create**.
3. Under the property: **Data Streams → Add stream → Web**. Enter your live URL (the Pages/Netlify domain) → **Create stream**.
4. Copy the **Measurement ID** — it looks like `G-XXXXXXXXXX`.

### 2.2 Add the snippet

In `public/index.html`, paste this in the `<head>` (replace `G-XXXXXXXXXX`):

```html
<!-- Google Analytics 4 -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

### 2.3 Track the "Calculate" event (recommended)

You already fire analytics from `brrr.js` through a `track()` helper that calls Plausible. Make it dual-fire to GA4 too. In `public/brrr.js`, find the `track` function and replace it with:

```js
function track(event, props) {
  // Plausible
  if (typeof window.plausible === 'function') {
    window.plausible(event, props ? { props: props } : undefined);
  }
  // Google Analytics 4
  if (typeof window.gtag === 'function') {
    window.gtag('event', event.replace(/\s+/g, '_').toLowerCase(), props || {});
  }
}
```

Now "Calculate Deal", "Reset Form", resource clicks, and theme toggles all flow into GA4 as events. Check **Reports → Realtime** to confirm within a minute.

> **Cookie consent:** GA4 sets cookies. If you have EU/UK/California visitors, add a consent banner (e.g. [CookieYes](https://www.cookieyes.com) free tier) or just stick with **Plausible**, which is cookieless and needs no banner.

---

## 3. Stop bot swarms that could spike costs

**Key reality check:** as a pure static site, **bots cannot run up a bill** — there's no metered compute. The risks appear only when you add a backend or paid API later. This section covers both today and tomorrow.

### 3.1 Today (static site) — protect data quality & bandwidth

1. **Cloudflare Bot Fight Mode** (free, one click):
   - Put the site behind Cloudflare (automatic if you used Cloudflare Pages, or point your domain's nameservers to Cloudflare).
   - Dashboard → your domain → **Security → Bots → Bot Fight Mode: ON**. This challenges automated traffic network-wide.
2. **Filter bots out of analytics:**
   - GA4: **Admin → Data Settings → Data Filters** — internal traffic + known-bot exclusion is on by default; verify it's active.
   - Plausible excludes known bots automatically.
3. **`robots.txt`** — create `public/robots.txt` to steer crawlers:

```
User-agent: *
Allow: /
# Block aggressive AI scrapers if you want:
User-agent: GPTBot
Disallow: /
```

4. **Rate-limit at the edge (free Cloudflare rule):** Security → WAF → Rate limiting rules → e.g. "more than 100 requests/min from one IP → Managed Challenge". Protects bandwidth on free tiers.

### 3.2 Tomorrow (if you add a backend / paid API) — the real cost defense

The moment you add a serverless function, database, LLM call, or any paid third-party API, do **all** of these:

1. **Hard billing caps / alerts** on every paid service:
   - Cloud provider budget alerts (e.g. Google Cloud / AWS budgets at $5, $20, $50).
   - Set spend limits on any AI/API key (OpenAI, etc. let you cap monthly usage).
2. **Never put secret API keys in client-side JS.** Proxy through a serverless function so the key stays server-side. A key in `brrr.js` = anyone can drain your account.
3. **Add a server-side rate limit** per IP / per session on the function (e.g. Cloudflare Workers + KV, or Upstash Redis free tier).
4. **Require a lightweight human check** on expensive endpoints — **Cloudflare Turnstile** (free, privacy-friendly CAPTCHA alternative) before any costly call.
5. **Cache aggressively** so repeat/bot requests hit cache, not your paid backend.
6. **Set a global circuit breaker:** a daily request counter that returns a friendly "try again tomorrow" once a threshold is hit, so a swarm can't exhaust your quota in one night.

> Rule of thumb: **a static page is free and safe; a single unprotected paid-API endpoint is where bills explode.** Keep the calculator client-side as long as possible.

---

## 4. Monetize

This is a high-intent audience (people analyzing real estate deals = buyers of tools, courses, loans, software). Options, roughly easiest → most lucrative:

### 4.1 Display ads (passive, low effort)
- **Google AdSense** — paste one script tag, get paid per impression/click. Low RPM for a niche tool but zero ongoing work.
- **Ezoic / Mediavine** — higher RPM but need traffic minimums (Mediavine ~50k sessions/mo).
- Best fit: a sidebar or below-the-fold banner so it doesn't hurt the tool UX.

### 4.2 Affiliate offers (best $/visitor for this niche)
Your users need money and services — match them:
- **Lending / refinance** affiliate programs (the literal "R" in BRRR). Mortgage and HELOC lead-gen pays well.
- **Real estate software** (PropStream, DealMachine, REI tools) — recurring SaaS affiliate commissions.
- **Books/courses** (BiggerPockets, Amazon Associates on the real estate books in your Resources box).
- Implementation: turn the **Resources box links into affiliate links** and add a clearly-labeled "Recommended tools" section. Disclose affiliate relationships (FTC requirement).

### 4.3 Premium / "Pro" features (highest ceiling)
- Free calculator stays free for SEO + lead capture; charge for:
  - **Save & compare multiple deals**, PDF export, shareable deal reports.
  - **Portfolio dashboard** across many properties.
  - **Email a deal report** / printable lender-ready summary.
- Sell via **Stripe Payment Links** or **Stripe Checkout** (no backend needed for simple one-time/subscription). Gate Pro features behind a license key checked client-side (good enough for low-friction products) or a tiny serverless validator.
- Pricing idea: free tool → $5–9/mo Pro, or a one-time $29 "lifetime."

### 4.4 Lead capture (compounding value)
- Add an email field: "Email me this deal analysis" → builds a list you can later pitch tools, courses, or affiliate offers to. Use a free **ConvertKit / MailerLite** form.

> **Fastest realistic path:** ship affiliate links in Resources now (today), add AdSense once you have steady traffic, then build a Stripe-gated "Pro export" once you see which features users ask for.

---

## 5. Monitor

Know what's happening without babysitting it.

### 5.1 Traffic & behavior
- **GA4 / Plausible** (already wired): sessions, top pages, the **Calculate** event count, traffic sources, geography. Watch the calculate-to-visit ratio as your core engagement metric.
- **Google Search Console** (free): verify the domain, submit a sitemap, watch which search queries bring people in. Critical for SEO-driven growth.

### 5.2 Uptime & performance
- **UptimeRobot** (free): pings your URL every 5 min, emails/texts you if it's down.
- **PageSpeed Insights / Lighthouse**: run periodically; a fast static site should score 95–100. Keep it that way.
- **Cloudflare Analytics** (if behind Cloudflare): requests, bandwidth, bot vs. human split, threats blocked — all free.

### 5.3 Cost monitoring (once you add anything paid)
- Billing alerts on every provider (see §3.2).
- A simple **weekly check**: hosting usage %, API call count, ad/affiliate revenue. If you want, this can be automated into a scheduled digest.

### 5.4 Revenue
- **Stripe Dashboard** for subscriptions/payments.
- Affiliate network dashboards for clicks/conversions.
- AdSense dashboard for impressions/RPM.

---

## Quick-start checklist

- [ ] Clone repo locally (§0)
- [ ] Deploy via Cloudflare Pages (§1A) → get live URL
- [ ] Swap Plausible `data-domain` to your real domain (or add GA4, §2)
- [ ] Turn on Cloudflare Bot Fight Mode + add `robots.txt` (§3.1)
- [ ] Convert Resources links to affiliate links + add disclosure (§4.2)
- [ ] Set up Google Search Console + UptimeRobot (§5)
- [ ] (Later) Build a Stripe-gated "Pro export" feature (§4.3)

---

*Estimates only — not financial advice. This guide is general information, not legal/tax/financial counsel.*

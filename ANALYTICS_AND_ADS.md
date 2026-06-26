# Analytics & Ads Setup Guide

This guide covers the two money-and-measurement layers of the REI Toolkit:

1. **Traffic analytics** — knowing how many people visit, where they come from, and what
   they click. The site ships with **Google Tag Manager** (GTM) already wired in; you
   configure **Google Analytics 4** (and any future tags) inside the GTM container — no
   more code changes needed.
2. **Display ads** — earning revenue from the ad slots, primarily via **Google AdSense**
   (with notes on alternatives).

Plus a short section on **affiliate tracking & FTC compliance**, which is already built
into the site.

> **Where the code lives:** the analytics snippet and all `<head>` markup are emitted by
> the `head()` function in `build_site.py`. After editing it, run
> `python3 build_pages.py` to regenerate all 6 pages, then commit and deploy.

---

## Part 1 — Traffic analytics

The site ships with **Google Tag Manager (GTM)** already installed, using your container
ID **`GTM-P9RGF3Z9`**. GTM is a free "tag container": you load it once on the site (done),
and then add/manage every measurement tag (GA4, AdSense conversions, Meta Pixel, etc.)
from the GTM web dashboard — **without ever touching the code again.**

### What's already wired in the code

- The **GTM loader snippet** sits as high as possible in `<head>` (emitted by `head()` in
  `build_site.py`).
- The **`<noscript>` fallback iframe** sits immediately after `<body>`.
- `REI.track(eventName, props)` in `public/assets/site.js` pushes a normalized event onto
  `window.dataLayer`, e.g. `{ event: "affiliate_click", tool: "brrrr" }`. The site already
  tags interactive elements with `data-analytics-event="…"` (hub clicks, affiliate clicks,
  cross-tool clicks), and those flow into the dataLayer for you to pick up as triggers.

You do **not** need to edit code to turn analytics on. Everything below happens in the
Google dashboards.

### Step 1 — Create a GA4 property

1. Go to <https://analytics.google.com> → **Admin** → **Create Property**.
2. Add a **Web** data stream for your domain (`reitoolkit.net`). Google gives you a
   **Measurement ID** that looks like `G-XXXXXXXXXX`. Copy it.

### Step 2 — Add GA4 to your GTM container

1. Go to <https://tagmanager.google.com> and open container **`GTM-P9RGF3Z9`**.
2. **Tags → New → Tag Configuration → Google Analytics: GA4 Configuration.**
3. Paste your **Measurement ID** (`G-XXXXXXXXXX`).
4. **Triggering → All Pages.** Save.
5. Click **Submit** (top right) to publish the container. GA4 pageviews now flow in.

### Step 3 — (Optional) capture custom click events in GA4

The site already pushes events like `affiliate_click`, `hub_click`, and `cross_tool_click`
to the dataLayer. To send them to GA4:

1. In GTM, create a **Custom Event** trigger whose event name matches (e.g.
   `affiliate_click`).
2. Create a **GA4 Event** tag, give it an event name, attach the trigger, and (optionally)
   map dataLayer values like `tool` to event parameters using **Data Layer Variables**.
3. **Submit** to publish.

Fire your own events anywhere in JS with `REI.track('My Event', { tool: 'flip' })`.

### Step 4 — Verify

Use GTM **Preview** mode (it opens your live site and shows every tag/event firing), then
check GA4 → **Reports → Realtime**. Your visit should appear within a minute.

> **Why GTM instead of hard-coding GA4?** With GTM you manage all future tags from a web
> UI — no rebuilds, no code edits, no redeploys. Add Meta Pixel, conversion tracking, or a
> new analytics tool later in minutes, all from one container.
---

## Part 2 — Display ads (Google AdSense)

The site has **three placeholder ad slots** ready to fill (see DEVELOPMENT.md §10):

| Slot | Where | Typical size |
|------|-------|--------------|
| `ad-leaderboard` | Hub, full-width banner | 728×90 / responsive |
| `ad-rectangle` | Each calculator sidebar | 300×250 |
| `ad-inline` | In-content, between sections | responsive |

Until you add ad code, each slot shows an "Advertisement / Ad space — placeholder" box.
The CSS auto-hides the placeholder the instant a real `<ins>`, `<iframe>`, or `<img>` is
dropped in.

### Step 1 — Apply to AdSense

1. Go to <https://adsense.google.com> and sign up with your Google account.
2. Add your site's URL (you must have it **live on a real domain** first — deploy to
   Vercel and set a custom domain before applying; AdSense won't approve a
   `*.vercel.app` preview reliably).
3. AdSense gives you a **verification snippet** to put in your site's `<head>`.

### Step 2 — Add the AdSense verification snippet

In `build_site.py` `head()`, add this line (use **your** publisher ID, `ca-pub-…`):

```html
<script async src="https://pagead2.googleusercontent.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX" crossorigin="anonymous"></script>
```

> The real AdSense host is `pagead2.googlesyndication.com` — copy the exact snippet
> AdSense shows you; hosts and paths change over time.

Rebuild and deploy so the snippet is live on every page, then click **Verify** in
AdSense.

### Step 3 — Wait for approval

AdSense reviews the site (a few days to ~2 weeks). It generally requires:

- A live site on your **own domain** with real, original content (the calculators +
  formula explanations qualify as useful content).
- A few standard pages — consider adding **Privacy Policy**, **Terms**, and **About**
  pages (you can generate them the same way as the calculators, or add simple static
  HTML under `public/`). A privacy policy is effectively required because ads use cookies.
- Reasonable traffic isn't strictly required but helps.

### Step 4 — Create ad units and drop them in

Once approved:

1. In AdSense → **Ads → By ad unit**, create a **Display ad** unit for each placement
   (e.g. one "Responsive" unit you reuse, or specific sizes). AdSense gives you an
   `<ins class="adsbygoogle" …>` snippet plus a one-line push script.
2. **Paste the `<ins>` snippet inside the matching slot** in `build_site.py`. The slots
   live in `ad_leaderboard()`, `ad_rectangle()`, and `ad_inline()` — each has an HTML
   comment marking where to paste:
   ```html
   <div class="ad-slot ad-rectangle" data-ad-slot="sidebar-rectangle" aria-label="Advertisement">
     <span class="ad-label">Advertisement</span>
     <!-- Drop your ad code (e.g. AdSense <ins>) here. -->
     <ins class="adsbygoogle"
          style="display:block"
          data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
          data-ad-slot="YYYYYYYYYY"
          data-ad-format="auto"
          data-full-width-responsive="true"></ins>
     <script>(adsbygoogle = window.adsbygoogle || []).push({{}});</script>
   </div>
   ```
   > Again, inside the f-string `head()`/helpers, `{}` must be written `{{}}`. The ad
   > helper functions in `build_site.py` are **not** f-strings (they're plain strings),
   > so there you can paste `{}` literally — double-check which kind of string you're
   > editing.
3. **Rebuild and deploy:**
   ```bash
   python3 build_pages.py
   git add -A && git commit -m "Add AdSense units" && git push
   ```
4. The placeholder text/border disappears automatically once the real `<ins>` is present.
   Ads may take a few hours to start serving after units go live.

### Auto Ads (alternative, less control)

Instead of placing units yourself, you can enable **Auto Ads** in the AdSense dashboard —
Google then injects ads automatically using the single verification snippet you already
added in Step 2. This is the fastest path but gives you less control over placement, and
it may ignore your defined slots. For a clean layout, manual ad units in the defined slots
are recommended.

### Alternatives to AdSense

Once you have meaningful traffic, ad-management networks usually pay more per visitor:

- **Ezoic** — low/no traffic minimum, good starting point after AdSense.
- **Mediavine** — higher quality, requires ~50k sessions/month.
- **Raptive (AdThrive)** — premium, requires ~100k pageviews/month.
- **Direct sponsors** — sell a slot directly to a lender/contractor partner; just drop
  their banner `<img>`/`<a>` into a slot.

All of them work the same way: paste their snippet into the ad slots and rebuild.

---

## Part 3 — Affiliate tracking & FTC compliance (already built in)

The site is already affiliate-ready:

- **Affiliate links** use `rel="sponsored noopener"` (Google's required attribute for
  paid links) and `target="_blank"`.
- **Click tracking** — affiliate links carry `data-analytics-event="Affiliate Click"`, so
  your analytics tool counts them automatically.
- **FTC disclosure** — every Resources box and the site footer carry a plain-language
  disclaimer that some links may be affiliate/sponsored. **Keep these** — the FTC requires
  clear, conspicuous disclosure near affiliate links.

To add an affiliate link, edit the `resources_box(...)` call in the relevant tool builder
in `build_pages.py`. Each link is a tuple `(text, href, rel, analytics_event)` — use
`"sponsored noopener"` as the `rel` for any paid link.

---

## Quick reference — what to change before launch

- [ ] Create your GA4 property and add it as a tag inside GTM container `GTM-P9RGF3Z9` (no code change needed) — see Part 1.
- [ ] Deploy to a custom domain (DEPLOY_VERCEL.md) — required before applying to AdSense.
- [ ] Add a Privacy Policy page (required for ad cookies) and link it in the footer.
- [ ] Apply to AdSense; add the verification snippet; wait for approval.
- [ ] Create ad units; paste `<ins>` into the three ad slots in `build_site.py`.
- [ ] Replace placeholder affiliate links (`href="#"`) with your real partner links.
- [ ] Rebuild (`python3 build_pages.py`), QA, commit, deploy.

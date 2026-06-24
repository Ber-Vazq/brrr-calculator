# BRRR Calculator

A fast, free, privacy-friendly **BRRR** (Buy · Rehab · Rent · Refinance · Repeat) real estate deal calculator. Estimate cash left in deal, monthly cash flow, and cash-on-cash return — instantly, in the browser.

No backend, no build step. Pure static HTML/CSS/JS.

## Structure

```
public/
  index.html   # markup: hero, 4 step cards, results panel, resources box
  styles.css   # mobile-first one-column, two-column on desktop
  brrr.js      # readInputs() / calculateDeal() / renderResults() / onCalculate()
```

## Run locally

Any static server works. For example:

```bash
cd public
python3 -m http.server 8080
# open http://localhost:8080
```

## Deploy

This is a static site — host the `public/` folder on Netlify, Cloudflare Pages, GitHub Pages, or Vercel. See the publishing guide for step-by-step instructions.

## Analytics

The page ships with a [Plausible](https://plausible.io) tag (cookieless). Swap the `data-domain` in `public/index.html` for your real domain, or replace it with Google Analytics 4 (see the guide).

## Disclaimer

Estimates only — not financial advice. Verify all figures with your lender and accountant.

## License

MIT

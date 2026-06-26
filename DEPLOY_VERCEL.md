# Deploying REI Toolkit to Vercel

This is a step-by-step guide to publish the REI Toolkit on [Vercel](https://vercel.com),
free for hobby/personal use. The site is a static `public/` folder, so there's no
server, no build pipeline to babysit — Vercel just serves the files.

There are **two ways** to deploy. The Git integration (Option A) is recommended because
every `git push` then auto-deploys. The CLI (Option B) is good for quick one-off pushes.

> **Before you deploy, always rebuild and commit:**
> ```bash
> python3 build_pages.py
> git add -A && git commit -m "Rebuild before deploy" && git push
> ```
> Vercel serves the committed `public/` HTML — it does **not** run the Python build.

---

## What's already configured

The repo ships with [`vercel.json`](./vercel.json), which tells Vercel:

- **`outputDirectory: "public"`** — serve the `public/` folder (where the generated site
  lives), not the repo root.
- **`cleanUrls: true`** — drop `.html` from URLs.
- **`trailingSlash: true`** — keep the `/brrrr/` style URLs the site is built around.
- **Caching** — `assets/*` (CSS/JS) is cached for a year (`immutable`).
- **Security headers** — `X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`, and a `Permissions-Policy`.

You don't need to change anything in `vercel.json` to deploy — it works out of the box.

---

## Option A — Deploy from GitHub (recommended)

This connects your repo so Vercel rebuilds on every push.

1. **Create a Vercel account.** Go to <https://vercel.com/signup> and sign up with your
   GitHub account (this also authorizes Vercel to see your repos).
2. **Import the project.** On the dashboard click **Add New… → Project**. Find
   `Ber-Vazq/brrr-calculator` in the list and click **Import**. (If you don't see it,
   click **Adjust GitHub App Permissions** and grant access to that repo.)
3. **Configure — accept the defaults.** Because `vercel.json` exists, Vercel will already
   know the output directory. On the configuration screen:
   - **Framework Preset:** `Other` (it's a static site — leave as detected).
   - **Build Command:** leave **empty** (no build needed; the HTML is pre-generated).
   - **Output Directory:** `public` (already set by `vercel.json`; confirm it shows).
   - **Install Command:** leave empty.
4. **Click Deploy.** Vercel uploads the files and gives you a live URL like
   `https://brrr-calculator.vercel.app` within ~30 seconds.
5. **Done.** From now on, every `git push` to `main` auto-deploys. Pull requests get
   their own preview URLs automatically.

---

## Option B — Deploy from the command line

Good for pushing without GitHub, or for testing a local build.

1. **Install the CLI** (needs Node.js):
   ```bash
   npm install -g vercel
   ```
2. **Rebuild the site:**
   ```bash
   python3 build_pages.py
   ```
3. **Deploy a preview** from the repo root:
   ```bash
   vercel
   ```
   The first run asks a few questions — accept defaults; it reads `vercel.json`. You get a
   preview URL.
4. **Promote to production** when you're happy:
   ```bash
   vercel --prod
   ```

---

## Adding a custom domain

1. In the Vercel dashboard, open your project → **Settings → Domains**.
2. Enter your domain (e.g. `reitoolkit.com`) and click **Add**.
3. Vercel shows the DNS records to set. Either:
   - **Use Vercel nameservers** (easiest) — point your registrar's nameservers to the ones
     Vercel lists, or
   - **Add records at your registrar** — typically an `A` record `76.76.21.21` for the
     apex and a `CNAME` to `cname.vercel-dns.com` for `www`.
4. Wait for DNS to propagate (minutes to a few hours). Vercel auto-provisions HTTPS.

### After you have a real domain — turn on analytics

Analytics is handled by **Google Tag Manager** (container `GTM-P9RGF3Z9`), already wired
into every page — no code change is required. Just create a GA4 property and add it as a
tag inside the GTM container, then publish the container. Full walkthrough in
**ANALYTICS_AND_ADS.md** (Part 1).

---

## Updating the live site later

```bash
# edit templates / css / math files …
python3 build_pages.py                 # regenerate HTML
# QA locally (see DEVELOPMENT.md §12)
git add -A
git commit -m "Describe your change"
git push                               # Option A: auto-deploys
# or, Option B:
vercel --prod
```

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Live site is blank or 404s on every page | Output directory isn't `public`. Check `vercel.json` and the project's **Settings → Build & Development Settings → Output Directory**. |
| CSS/JS missing (unstyled page) | You deployed without rebuilding, or absolute paths leaked. Run `python3 build_pages.py`, run the relative-path grep from DEVELOPMENT.md §8, recommit, redeploy. |
| Changes don't appear | You didn't commit the regenerated `public/`. Vercel serves what's in Git, not your local edits. |
| Vercel tries to run a build and fails | Set **Build Command** to empty and **Framework Preset** to `Other`. |
| Custom domain "Invalid Configuration" | DNS records not set or not propagated yet. Re-check the records Vercel lists; wait and re-verify. |

---

## Vercel vs. Netlify

Both are configured in this repo and both are free for this use case. Use whichever you
prefer — you don't need both.

- **Vercel:** `vercel.json` (this guide).
- **Netlify:** `netlify.toml` already publishes `public/`. Connect the repo at
  <https://app.netlify.com> → **Add new site → Import an existing project**, and it
  deploys with no extra config.

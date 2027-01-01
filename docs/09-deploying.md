# 09. Deploying the web app

Not deployed yet. Hosting chosen: Vercel. The app is a static single-page build.

- Build: `npm run build` (output `web/dist`). Publish directory: `web/dist`. Build command from the repo root: `npm install && npm run build`.
- Client-side routes need a fallback to `index.html`. `web/public/_redirects` covers Netlify and Cloudflare Pages; `web/vercel.json` covers Vercel. Neither has been tested on a real host.
- The basemap defaults to OpenFreeMap (terms checked; no key). Set `VITE_BASEMAP_STYLE` only to use a different provider. Do not set `VITE_USGS_BASE` (or any other `VITE_*_BASE` test override) in production.
- Known limits until Phase 2: browser calls USGS directly (CORS unverified) and search engines see an empty shell (no prerendering yet).

## Vercel steps (you do these; I cannot reach Vercel from here)

1. Push the project to a GitHub repo (new, private).
2. In Vercel: Add New Project, import the repo, leave Root Directory as the repo root. The root `vercel.json` sets install, build, output (`web/dist`) and the single-page fallback.
3. No environment variables are required. Optionally set `VITE_BASEMAP_STYLE` for a different basemap. Do not add any `VITE_*_BASE` variables: they point the site at test servers.
4. Deploy, then open the preview URL and check /earthquakes loads real data. If the browser console shows CORS errors from USGS, that confirms the Phase 2 API layer is required.

## Prerendering (added Phase 2)

`npm run build` now also renders the six static routes to HTML (`web/scripts/prerender.mjs`) and writes `app-shell.html`, an untouched copy of the app used as the fallback for every other URL. `vercel.json` sets `cleanUrls` so `/space-weather` serves `space-weather.html`, and rewrites everything else to `/app-shell.html`. On Vercel the sitemap and canonical links use `VERCEL_PROJECT_PRODUCTION_URL` automatically; elsewhere set `SITE_URL`. `npm run build:spa -w @esi/web` skips prerendering.

## Going public (launch day)

Everything below is set in Vercel → Project → Settings → Environment Variables (Production), then redeploy.

1. Domain added in Vercel (Settings → Domains) and `VITE_PUBLIC_SITE_URL=https://<domain>` set, so links, widgets and share cards use it. Set `SITE_URL=https://<domain>` too, unless the domain is the project's production domain, which `VERCEL_PROJECT_PRODUCTION_URL` already gives.
2. `SITE_INDEXING=on`: removes the noindex tags, writes sitemap.xml and adds it to robots.txt.
3. `SITE_LANGS`: which languages search engines may index. Default `en`. Add each language once its texts in `docs/native-review.md` are checked, e.g. `SITE_LANGS=en,es`. Languages not listed stay online and in the language switch, but are noindex, out of the sitemap and out of hreflang (the build check enforces all three).
4. Contact line on /privacy, /terms and /about: `contactEmail` in site.config.json (hello@planetarynow.com, a forward at IONOS to the owner’s inbox); `VITE_CONTACT_EMAIL` overrides it.
5. Search engines: add the domain in Google Search Console and Bing Webmaster Tools, choose the "HTML tag" method, and paste only the code from each tag into `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` (the home page then carries the tags; DNS verification works too). Redeploy, press Verify, then submit `https://<domain>/sitemap.xml` in both.
6. Daily rebuild: create a Deploy Hook (Settings → Git → Deploy Hooks) and store its URL in the database setting `ops.settings` key `vercel_deploy_hook`. Without it the dated pages (month pages, "this month" links, eclipse lists) stop rolling forward.
7. In Vercel, set the domain as the primary one, so earth-space-platform.vercel.app redirects to it (Settings → Domains → Redirect to).
8. Check from outside: `node tools/launch-check.mjs https://<domain> --langs en` (add a language to --langs once it is in SITE_LANGS). It checks about 50 things: pages load and are indexable, canonicals and sitemap on the domain, hidden languages noindex, 404s, redirects, security headers, structured data, share image. From the cloud workspace this needs the domain allowed in its network settings; from any computer with Node it just runs.

Alert subscriptions belong to the address they were made on: anyone who turned alerts on at vercel.app has to turn them on again at the domain (none have been made yet).

## Launch week (decided 29 Dec 2026)

Owner's choices: go public this week; English only in search (`SITE_LANGS=en`; the other four languages stay online, noindex, until a native speaker checks each list in `docs/native-review.md`); Vercel Pro (already); no tips, affiliate links or ads at launch; contact email can follow.

Rehearsal on 29 Dec: a local build with `SITE_INDEXING=on SITE_LANGS=en` passes all three build checks, and `node tools/launch-check.mjs http://localhost:4174 --langs en` passes 47 of 53. The six failures were five Vercel-only settings, which the live site already passes (404 status, trailing-slash redirect, HSTS, frame protection, referrer policy), and old flat city addresses (`/cities/london`), which now forward to the country path.

Update 29 Dec: the launch settings now live in `site.config.json` at the repo root (domain, domainLive, indexing, langs, Google and Bing verification codes); Vercel environment variables of the same meaning still override them. Going public is a commit that sets `indexing: true` (and `domainLive: true` once the domain answers), so no Vercel settings are needed for it. A GitHub Actions workflow (`.github/workflows/daily-rebuild.yml`) makes an empty `[skip ci]` commit every day at 06:17 UTC, which replaces the Deploy Hook. The Vercel connector in Claude can only see the fantasy project, so domains and spend limits stay with the owner unless the connector is given access to earth-space-platform.

The original launch-day list, for reference (steps 3 and 4 are now handled in code):
1. Raise or remove the Spend Management limit (Settings → Billing): on 28 Dec the project was switched off with DEPLOYMENT_DISABLED, which on Pro is the spend limit.
2. Domains: add the domain and set it as primary, with earth-space-platform.vercel.app redirecting to it.
3. Environment Variables (Production): `SITE_URL=https://<domain>`, `VITE_PUBLIC_SITE_URL=https://<domain>`, `SITE_INDEXING=on`, `SITE_LANGS=en`, and later `VITE_CONTACT_EMAIL`. If the domain is not planetarynow.com, `SITE_URL` also replaces the placeholder in `web/scripts/prerender.mjs`.
4. Deploy Hooks: create one and send me the URL; I store it in `ops.settings` so the dated pages roll forward daily.
5. Redeploy. Then Google Search Console and Bing Webmaster Tools (step 5 above): send me the two verification codes, or verify by DNS.
After that I run the launch check against the domain and submit nothing on your behalf.

## Optional: support without ads

- Tip jar: create a page with Ko-fi, Buy Me a Coffee or GitHub Sponsors and set `VITE_TIP_URL` to its address. The site then gets /support (in all five languages) and a "Support the site" footer link; without it, neither exists. Open-Meteo's free terms allow tips and donations.
- Affiliate links: join a programme, then add items to `web/src/data/affiliate.json` (topic, name, url with your tag, note). They appear with a commission disclosure on the matching pages (the eclipse pages use topic "eclipse"; eclipse viewers must come from the AAS list). Before switching them on, add a line to the privacy page that retailers may set their own cookies when a visitor follows such a link.
- Ads: not supported as the site stands. They would need a cookie-consent banner for EU visitors, rewritten privacy and terms pages, and Open-Meteo's paid plan.

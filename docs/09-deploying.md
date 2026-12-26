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
4. `VITE_CONTACT_EMAIL=<mailbox>`: shows the contact line on /privacy, /terms and /about.
5. Redeploy, then submit `https://<domain>/sitemap.xml` in Google Search Console and Bing Webmaster Tools after verifying the domain there.
6. Daily rebuild: create a Deploy Hook (Settings → Git → Deploy Hooks) and store its URL in the database setting `ops.settings` key `vercel_deploy_hook`. Without it the dated pages (month pages, "this month" links, eclipse lists) stop rolling forward.

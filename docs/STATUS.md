# Status (living document)

Last updated: 2026-12-19. Project name is a working title: **Earth & Space Intelligence**. No domain has been bought or registered.

## What exists

| Area | State |
| --- | --- |
| Monorepo (`packages/core`, `web`, `services/ingest`, `supabase`, `tools`, `docs`) | Built |
| USGS earthquake adapter with schema validation and per-record rejection | Built, tested against hand-built fixtures |
| Earthquake monitor, event detail, magnitude explainer and calculator, search, coverage and methodology pages | Built, browser-direct data flow (interim) |
| Ingestion pipeline (validate, store raw, diff, upsert, revision history, data-quality log) | Built, tested with an in-memory store |
| Supabase store for the pipeline | Written, **never run** against a real project |
| Database migration and generated seed | Applied to a real Supabase project (`earth-space-intelligence`, us-east-1, ref `clwvkuoquprsagwokkit`, created 2026-12-16 with your approval) with PostGIS 3.3. Seed loaded: 20 divisions, 2 of 9 providers (USGS, Open-Meteo), 1 dataset; run `seed.sql` for the rest |
| Mock provider server (labelled synthetic data) for UI work and tests | Built |
| Other 19 divisions | Registered honestly as planned or partial; no data, no fake pages |

## What was verified, and how

| Check | Result |
| --- | --- |
| `npm run typecheck` (all workspaces) | Clean |
| `npm test` | 63 pass: core 38, web 17, ingest 8 |
| `npm run build` | Succeeds. Initial JS about 362 kB (113 kB gzip). Map chunk about 1.1 MB (303 kB gzip) and chart chunk about 490 kB (166 kB gzip), both lazy-loaded |
| `npm audit` | 0 known vulnerabilities after upgrading MapLibre GL 4 to 6, ECharts 5 to 6, React Router 6 to 7, Zod 3 to 4, Vite 5 to 8, Vitest 2 to 5 |
| Accessibility scan (axe-core, WCAG 2.x A/AA plus best practice) | 0 violations on 7 routes at 1280 px and 390 px (`tools/a11y-scan.mjs`). Automated scans find only a subset of issues |
| Screenshots in headless Chrome against the mock server | Desktop and mobile reviewed by eye; map circles, filters, explanations and calculator render |
| Migration on a real PostgreSQL 16 | Applies cleanly; constraints and row-level security behave as intended (`tools/test-migration.py`) |

## What is NOT verified

Read this list before believing anything above means "works in production".

1. **Nothing has been run against live providers.** The build sandbox blocks the science hosts, so USGS response shapes, CORS from the browser, the FDSN query parameters used for "nearby earthquakes", and real feed sizes are assumed from documentation. The first live run may surface mismatches. The adapter is written to reject bad records rather than crash, and the UI shows data-fetch failures plainly.
2. **PostGIS** is now tested on the real project: the generated `geography` column, a 250 km radius query and a distance calculation (about 12,178 km between two test points) behaved correctly on 2 test rows, since deleted. Query plans and the GIST index under load are untested.
3. **Supabase.** RLS was checked with the `anon` role (reads reference and event tables, sees no ingestion runs). `SupabaseStore` itself has still never run against it. The `dataset_freshness` view was rewritten as security-invoker over a column- and row-limited grant (second migration); tested as `anon`: it sees only succeeded or partial runs and no error text. The advisor still lists 2 INFO notes for operational tables with RLS and no policy, which is intended. Note: the migration file uses `create extension postgis` while the applied version used `with schema extensions` and schema-qualified functions (Supabase convention); align the file before reuse.
4. **Basemap tiles.** The default style points at a free hosted provider whose terms, rate limits and uptime guarantees have not been checked. The map falls back to a plain background with data visible if tiles fail. Choose a production basemap provider before launch.
5. **Browsers and devices.** Only headless Chrome (software-rendered WebGL) was used. Safari, Firefox, real phones and real GPUs are untested.
6. **Assistive technology.** No screen reader or keyboard-only walkthrough by a human. Semantics were designed for it and axe is clean, which is not the same thing.
7. **Performance on real networks.** No Lighthouse or field data.
8. **Provider terms.** Licensing notes in `04-providers-and-licensing.md` come from public documentation and secondary sources. Every provider is marked "unverified" for commercial use until someone reads the current terms for our use case.

## Lessons recorded

- Typecheck, unit tests and a production build all passed while the map was silently broken after the MapLibre 6 upgrade (its worker must be configured for bundlers). Only a rendered screenshot caught it. Keep screenshot and console checks in the release routine.

## Next decisions that need you

See `07-credentials-and-blockers.md`. In short: allow the provider hosts for the sandbox (or run verification on your machine), approve creating a Supabase project, supply the NASA and FIRMS keys, pick a basemap provider, and approve any brand or domain step.

## Design pass 1 (2026-12-16)

Home page redesigned: Fraunces display type with Atkinson Hyperlegible body (self-hosted via npm), and a seismograph chart-paper strip plotting each real earthquake at its actual time (height = magnitude). Nothing simulated: no data shows a flat line. Other pages inherit the new type only; they have not had a full visual redesign yet. Axe scan still 0 violations on 7 routes at two widths.

## Design pass 2 (2026-12-16): all pages

Every page now shares one visual system: Fraunces display headings, Atkinson Hyperlegible Next body (it slashes zeros on purpose, for legibility), a seismograph chart-paper motif, and a red trace colour for emphasis. Monitor: timeline strip for the selected window, real data only. Event page: large magnitude numeral and ruled facts. Coverage: 20-division status board. Learn, methodology and 404 restyled. Typecheck clean, 63 tests pass, axe 0 violations on 7 routes at two widths. On the monitor the timeline is mouse-only; the list beside it is the keyboard route.

## Phase 2 work (2026-12-16)

| Item | State |
| --- | --- |
| Space weather division (`/space-weather`): Kp past week, NOAA 3-day Kp forecast, solar wind speed and density, glossary, home-page summary | Built; parser accepts both the pre- and post-SCN 26-21 SWPC formats; tested on fixtures and the mock server only |
| SWPC datasets and all 9 providers | Loaded into the Supabase project |
| Prerendering | 6 static routes rendered to HTML at build time with per-page title, description and Open Graph tags; `app-shell.html` is the fallback for all other URLs so event pages never inherit the home page's canonical link |
| `robots.txt`, `sitemap.xml`, canonical links | robots always; sitemap and canonicals only when `SITE_URL` (or Vercel's `VERCEL_PROJECT_PRODUCTION_URL`) is set |
| Deletion handling in ingestion | Events that vanish from a feed are checked against the USGS detail service; only a confirmed 404 or `deleted` status marks them deleted, with a revision row |
| CI | `.github/workflows/ci.yml`: install, typecheck, tests, build, production audit. Not yet run on GitHub |
| Checks | Typecheck clean; 76 tests pass (core 45, web 21, ingest 10); `npm audit` 0; axe 0 violations on 8 routes at two widths |

Newly unverified: live SWPC field names after the 2026 format change (the notice names only `time_tag`), CORS from SWPC to browsers, the size and time span of `rtsw_wind_1m.json`, Vercel's handling of `cleanUrls` with the app-shell rewrite, and the reconciliation path against real Supabase.

## Live verification and new sections (2026-12-16, afternoon)

**Providers checked live.** The build sandbox still cannot reach providers, so the database server fetched them (the `http` extension, results in `ops.provider_probes`). Trimmed real responses are kept as test fixtures in `packages/core/test/recorded/`.

| Provider endpoint | Result |
| --- | --- |
| USGS summary feed, event detail, FDSN nearby search, missing-event 404 | All match the adapter. All send `Access-Control-Allow-Origin: *`, so the browser path works |
| SWPC Kp, Kp forecast, `rtsw_wind_1m` | Formats match (post-2026 object format; keys `Kp`, `kp`, `observed`, `noaa_scale`; solar wind has three spacecraft, one marked active). CORS `*`. **Bug found and fixed:** NOAA labels upcoming 3-hour periods "estimated", so a future value was being shown as "latest" |
| JPL close-approach API | Matches the new parser. **No CORS header**, so browsers cannot call it |
| CelesTrak GP (OMM JSON) | Matches. **No CORS header**, and fair use allows about one download per 2-hour update |

**Scheduled ingestion is running.** Edge Function `ingest-usgs` (bundled from `services/ingest` by `tools/build-edge.mjs`) runs every 2 minutes via pg_cron and pg_net, authenticated by a database-held shared secret (requests without it get 401). First hour: 26 runs, all succeeded, 51 real earthquakes stored, no false deletions. Raw payloads are pruned after 14 days.

**Provider cache (first piece of the API layer).** `public.provider_cache`, refreshed by pg_cron with `ops.refresh_cache` (JPL every 6 hours, CelesTrak every 2 hours), public read through Supabase's REST API with the publishable key. The old copy is kept if a refresh fails.

**New sections:** Sky (Moon phase, Sun times and twilight, planets; computed locally), Asteroids (JPL close approaches), Stations (ISS and Tiangong visible passes, SGP4). Space weather, Sky, Asteroids and Satellites divisions are now "partial".

**Light theme** following the device by default, with a header switch and a footer choice (Match device, Light, Dark). Contrast measured for every token pair: all at least 4.5:1.

**Checks:** typecheck clean; 96 tests (core 62, web 24, ingest 10); axe 0 violations on 10 routes at two widths in dark, and on 10 routes in light; browser click-through test (`tools/e2e.mjs`) 12 of 12 steps with no console errors; initial JS 396 kB (123 kB gzip), astronomy and SGP4 code load only on their pages.

**Accuracy checks:** Moon quarters match U.S. Naval Observatory times within 1 minute; New York sunrise and sunset within 2 minutes of published tables; ISS propagates to 420 km. Satellite pass times have NOT been compared with an independent predictor (for example NASA Spot the Station or Heavens-Above); do that before promoting the feature.

Still unverified: the web app reading Supabase from a real browser (works against the mock; Supabase REST sends CORS headers by design), Safari and real phones, the Vercel deployment.

## Round 3 (2026-12-16, midday)

| Item | State |
| --- | --- |
| Station passes checked independently | ISS passes for London 17 to 19 Dec match Heavens-Above (same elements): start within 1 minute, peak within 3 degrees, all six passes. The visibility rule was relaxed from Sun at -6 to -4 degrees after the comparison showed a bright pass being cut short. Kept as a regression test |
| Aurora | NOAA OVATION grid (verified live, CORS `*`, about 900 kB) refreshed every 10 minutes into `public.aurora_grid` (non-zero cells only); browsers call `public.aurora_at(lat, lon)` for a tiny answer. Shown on Space weather and Your place |
| Natural events | NASA EONET (verified live, CORS `*`) cached hourly; new Natural events page with filters, map (tracks for storms and ice) and source links. Hazards division now partial |
| Your place | New page combining aurora chance, tonight's sky, next visible ISS pass, earthquakes within 500 km (USGS search) and natural events within 1,000 km |
| Navigation | Your place, Earthquakes, Natural events, Space (menu: space weather, sky, stations, asteroids), Coverage. Disclosure pattern, Escape closes |
| Privacy wording | Corrected: the location is sent to USGS and to our data service for lookups on some pages; this site does not store it |
| Checks | 100 tests (core 66, web 24, ingest 10); axe 0 violations on 12 routes in both themes; click-through 15 of 15 steps, no console errors; initial JS 412 kB (129 kB gzip) |
| Live pipeline | 111 scheduled runs, 0 failures, 0 false deletions, first real USGS revision recorded; database 25 MB |

## Round 4 (16 December 2026)

**Climate page (`/climate`).** NOAA's Mauna Loa carbon dioxide record (monthly since March 1958, with the seasonal cycle removed as a second line) and NOAA NCEI's global land-and-ocean temperature (yearly since 1850, against the 1901–2000 average), drawn on the site's chart paper with a plain-language summary sentence above each chart, full data tables under a disclosure, and a "how to read this" section. Both files were checked live from the database server first: each sends `Access-Control-Allow-Origin: *`, so the browser reads them directly from NOAA and no cache is needed. Parsers in `@esi/core` (`providers/climate.ts`) validate the CSV header and units and reject implausible values; 6 tests against trimmed recorded files. The Climate division is now "partial" on the coverage board. Climate is in the main navigation and footer credits.

**Link previews.** Every prerendered page now has a 1200×630 preview image (`web/public/share/`, made by `node tools/gen-share-cards.mjs`) with the page title over a seismograph trace, plus `og:image` (with size and alt text) and Twitter card tags. The image tags need an absolute address, so they are written only when `SITE_URL` or Vercel's production URL is set, which Vercel does automatically. A test fails if a route has no image.

**Checks:** typecheck clean; 107 tests (core 72, web 25, ingest 10); axe 0 violations on 14 routes at two widths in dark and 13 routes in light (`tools/a11y-scan.mjs`, `tools/a11y-light.mjs`; both need `puppeteer-core` and `axe-core` on NODE_PATH); browser click-through 16 of 16 steps with no console errors; initial JS 421 kB (131 kB gzip), the climate page loads 13 kB on demand.

**Not verified:** the climate page reading real NOAA files from a browser (verified headers and formats from the server; the browser run used the mock).

## Round 5 (16 December 2026)

**Solar flares** on the space weather page: the current solar X-ray level as a flare class (from GOES, 0.1-0.8 nm band), a 24-hour chart on a logarithmic A-to-X scale with C-class and larger flares labelled at their peak, the day's highest level with NOAA's radio blackout rating (R1-R5), and the flares of the past 7 days (largest highlighted, full list in a table). Both SWPC files send CORS `*` and are read in the browser. Classes are computed from flux and checked both ways in tests; R-scale thresholds follow NOAA's published scale. Glossary: "Solar flare" and "Radio blackout scale".

**Sea ice** on the climate page: Arctic and Antarctic extent for this year, last year and the 1981-2010 average through the calendar year, today's value against the average for that date, this year's (or last year's) minimum ranked among all completed years, and a table of every yearly minimum. NSIDC's daily CSVs (~2 MB each) send no CORS header, so a new database function `ops.refresh_sea_ice()` (migration `20261216000800_sea_ice.sql`, cron daily at 15:41 UTC) fetches both and stores a 50 kB summary in `provider_cache` (`nsidc-sea-ice`). It keeps the previous copy if the format changes. Checked against the full live file: Arctic record low 3.340 million km² on 16 September 2012 (daily value), which matches NSIDC. Provider NSIDC added with commercial use "unverified" (NSIDC asks for citation; no restriction stated).

**Checks:** typecheck clean; 116 tests (core 81, web 25, ingest 10); axe 0 violations at two widths in dark and in light; browser click-through 17 of 17 steps with no console errors; anonymous read of the sea ice cache confirmed on the live database; anonymous users cannot run the refresh.

**Not verified:** the flare and sea ice sections against real data in a browser (the browser runs used the mock; the real files were checked from the database server).

## Round 6 (16 December 2026)

**US volcano alert levels (`/volcanoes`).** From the USGS Volcano Hazards Program notification service (HANS), read in the browser (CORS `*`, checked live): which monitored US volcanoes are above normal, each with its ground alert level and aviation colour code (shown as words as well as colour), when the level was last confirmed, the latest observatory synopsis, and links to the USGS notice and the Smithsonian volcano profile; a plain-language table of what each level means; the eight newest USGS notices; and every monitored volcano grouped by observatory. HANS gives no coordinates, so there is no map rather than an invented one. Links from the feed are kept only if they point at volcanoes.usgs.gov. A note at the top says the page repeats USGS levels and points to the USGS and local officials. Linked from natural events, the footer and site search (glossary "Volcano alert level"). Live at check time: Great Sitkin (Watch/Orange), Kilauea and Ahyi Seamount (Advisory/Yellow), 66 others Normal.

**Smaller first download, fuller prerendered pages.** Every page except home is now its own download (`web/src/lib/lazyPage.tsx`). The browser fetches the code for the page being opened before the first render, so there is no loading flash (checked on /sky), and the build-time renderer waits for it too. Before this, code-split pages (sky, asteroids, stations, events, your place, climate) were prerendered as a bare loading block, so search engines and link previews saw no heading or text; they now get the full page. Main script 432 kB → 359 kB (134 → 115 kB gzip).

The Polar division is now "partial" (sea ice), and Coverage lists the volcano page under earthquakes and geology.

**Checks:** typecheck clean; 121 tests (core 86, web 25, ingest 10); axe 0 violations at two widths in dark and in light (one found and fixed: the levels table scrolls sideways on phones and was not keyboard-reachable); browser click-through 18 of 18 steps.

**Not verified:** the volcano page against real HANS data in a browser (the browser run used the mock; the real responses were checked from the database server).

## Round 7 (16 December 2026)

**Eclipses** (on the sky page, and the next one on Your place): solar eclipses that can be seen from the chosen place (with how much of the Sun is covered, or how long totality or the ring lasts, and local start, peak and end times with the Sun's height), the next six lunar eclipses with whether each is visible from the place (all, part or none, from the Moon's altitude through the eclipse), and the next six solar eclipses worldwide with the point of greatest eclipse. A safety line about eclipse glasses (ISO 12312-2) sits under the solar list. Calculated in the browser with astronomy-engine (new subpath export `@esi/core/eclipses`), checked against NASA's eclipse catalogue (Espenak): all 8 solar and 8 lunar eclipses from 2026 to 2029 match in type, greatest eclipse within 2 minutes after Delta T, greatest-eclipse positions within 1°, the 3 March 2026 lunar phase durations, Luxor's 6+ minutes of totality on 2 August 2027, about 90% coverage in New York on 8 April 2024, and which cities saw the 7 September 2025 lunar eclipse.

**Tides** (Your place, US coasts): whether the tide is rising or falling, the next high or low, and the next four highs and lows with heights in feet and metres, from the nearest NOAA station within 40 km. The card does not appear inland or outside the US. NOAA's station list (3,502 stations) is copied weekly into `public.tide_stations` (migrations `…001000`, `…001100`) and searched with `public.tide_stations_near(lat, lon)`; predictions come from NOAA straight to the browser (CORS `*`) with the `application` parameter NOAA asks for. Notes: heights are above mean lower low water, weather changes real water levels, not for navigation. The Oceans division is now "partial".

**Security advisor:** `public.aurora_at` no longer runs with elevated rights (`…000900`); the tables it reads were already public. The remaining notices are two internal tables with RLS and no policies, which is intended (no public access).

**Live database:** all scheduled jobs succeeded in the last 24 hours (USGS 354 runs, aurora 27, events 6, stations 4, asteroids 2, sea ice 1), no failures.

**Checks:** typecheck clean; 135 tests (core 100, web 25, ingest 10); axe 0 violations at two widths in dark and in light, now including New York's place page with the tide card; browser click-through 19 of 19 steps.

**Not verified:** tide and eclipse sections in a browser against real NOAA responses (the browser run used the mock; NOAA responses and the station lookup were checked live from the database).

## Round 8 (16 December 2026)

**Meteor showers** (sky page): the ten major annual showers, soonest first, each with its peak date, the best time on the peak night from the chosen place (radiant highest while the Sun is 12° or more down), the radiant's height then, a dark-sky upper bound on the hourly rate (ZHR × sin of radiant altitude), the Moon's phase at peak and whether it is up at the best time, the activity period, speed and parent body. Showers whose radiant never rises at the place, or whose peak night never gets dark, say so. Shower facts (solar longitude of maximum, radiant, speed, ZHR, activity period) are copied from the IMO 2027 Meteor Shower Calendar, Table 5, and credited on the page; everything else is calculated (`@esi/core/meteors`). Checks: all ten 2027 peaks fall on IMO's maximum dates (UTC); Moon phase matches the AMS figures (Lyrids 2027 about 95%, Eta Aquariids 2026 about 84%); Geminids from London peak around 2 a.m. with the radiant above 65°; Perseids never rise from Sydney and never get a dark sky from Svalbard in August. Glossary: "Meteor shower and ZHR".

**Smaller main script:** the USGS earthquake parser and the NOAA temperature parser (both on the main-script path) now use `zod/mini` instead of classic zod, with identical checks. Main script 365 kB → 329 kB (117 → 107 kB gzip). Code-split pages that still use classic zod share it in a separate chunk. Also marked `@esi/core` as side-effect free.

**Checks:** typecheck clean; 141 tests (core 106, web 25, ingest 10); axe 0 violations at two widths in dark and in light; browser click-through 19 of 19 steps (the sky step now also checks the meteor section).

## Round 9 (16 December 2026): navigation, and where things stand

**Navigation:** the header is now Your place · Earth ▾ · Space ▾ · Coverage. The Earth menu holds earthquakes, volcanoes, natural events, and climate and sea ice (volcanoes were previously only in the footer); Space is unchanged. On phones the menu is grouped under Earth and Space headings. Both menus are disclosure menus (links stay links; Escape closes and returns focus). Checks: 141 tests, axe 0 violations in both themes, click-through 19 of 19 (the earthquake step now goes through the Earth menu).

**Honest position (asked by the owner):**
- Search: not deployed, no domain, not indexed, so it does not rank yet. Strongest differentiator is per-place answers (meteor best times, eclipses, tides, passes) where most results are generic calendars. Weakest: aurora (no cloud forecast, which needs a weather source) and earthquakes (USGS is the authority). Missing for search: structured data (JSON-LD), titles written for real queries, a direct answer at the top of the meteor, eclipse and aurora pages.
- Coverage: 10 of the 20 divisions are partly live; none is complete; the rest are not started (weather, solar system, missions, air quality, wildfires and land, freshwater, biodiversity, environmental monitoring, phenomena). Weather, wildfires and missions are blocked on owner-supplied credentials; freshwater (USGS streamflow), solar system (calculated), biodiversity (GBIF, iNaturalist) and satellite imagery (NASA GIBS) can be done without the owner once each source's licence is checked.
- Not yet seen in a real browser against real data: every browser run here used the mock server; real responses were checked from the database server.

**Needs the owner:** Vercel import (deploy), private GitHub repository name, NASA API key, FIRMS MAP_KEY, NWS contact email, basemap provider, domain approval.

## Round 10 (16 December 2026): weather, and two owner items cleared

**Weather** (Your place, US only): official National Weather Service watches, warnings and advisories for the place (most severe first, with who issued it, when it ends, and the full text and instructions behind a "Read the alert" disclosure), then the next three forecast periods (temperature, conditions, chance of precipitation, wind). Read in the browser from api.weather.gov (CORS `*`, checked live); a note says the page can lag official warnings and links to weather.gov. Places outside rough NWS coverage boxes are not looked up, so the card simply does not appear (and no failed requests are made); forecast links are followed only on the NWS host; coordinates are rounded to four decimals as NWS requires. `@esi/core` `providers/nws.ts`, 6 tests on recorded responses. The Weather division is now "partial" (11 of 20 partly live).

**Owner items cleared:**
- Basemap: OpenFreeMap checked and adopted (free, commercial use allowed, no key or registration, no limits on the public instance; MapLibre shows the required OpenMapTiles/OpenStreetMap credit from the tile metadata, confirmed).
- NWS contact email: not needed for what is built, because browsers call NWS directly. Still needed if we later cache NWS data on the server.

**Checks:** typecheck clean; 147 tests (core 112, web 25, ingest 10); axe 0 violations in both themes; click-through 20 of 20 with no console errors.

**Still needs the owner:** Vercel (import the project, or connect the Vercel connector; note its tools here read projects and deployments but do not deploy), GitHub (only the unrelated fantasysports365 repository is reachable from here, and I do not create repositories or touch that one), NASA API key and FIRMS MAP_KEY (each is a free sign-up in the owner's name), domain approval.

## Round 11 (17 December 2026, owner away)

**Dedicated pages for meteor showers (`/meteor-showers`) and eclipses (`/eclipses`)**, moved off the sky page (which now links to them, and to station passes). Each has a place picker, a one-line direct answer at the top ("Next up: the Ursids, peaking Tuesday, December 22 under a 98% Moon"), the per-place sections built earlier, and evergreen content that is in the prerendered HTML for search engines and link previews: the yearly shower calendar (typical peak, activity, ZHR, best hemisphere, parent body) with viewing tips, and every solar and lunar eclipse in the next five years with an explainer of eclipse types. Both are in the Space menu.

**Structured data:** prerendered pages now carry schema.org JSON-LD (WebSite on the home page, BreadcrumbList elsewhere, with Sky as the parent of the two new pages and Earthquakes as the parent of the magnitude explainer), written when the site URL is known. Validated as JSON in the build output.

**Live database during the pause:** all jobs succeeded (USGS 762 runs, aurora 68, events 12, stations 7, asteroids 3), no failures.

**Checks:** 147 tests; axe 0 violations in both themes including the two new pages; click-through 21 of 21, no console errors.

## Round 12 (17 December 2026, owner away)

**Rivers and streams** (Your place, US): river and stream gauges within 30 km from the NWS National Water Prediction Service (`api.water.noaa.gov/nwps/v1/gauges` by bounding box; CORS `*`, checked live: 78 gauges in a Washington DC-area box). A one-line answer first ("1 of 3 gauges within 30 km is in flood", or near flood stage, or none), any forecast flooding, then up to five gauges, flooding first, each with its NWS flood category, latest reading, age and distance, linked to its NOAA page. Gauges whose observation is stale or out of service are left out; NWPS's -999 and 0001-01-01 placeholders are treated as missing; all-caps NWS names are tidied ("N Branch Little Hunting Creek near Gum Springs, VA"). The card appears only where there are gauges. `@esi/core` `providers/rivers.ts`, 5 tests. Freshwater (hydrology) division now "partial": 12 of 20 partly live.

**Checks:** 152 tests (core 117, web 25, ingest 10); click-through 22 of 22, no console errors; axe 0 violations in both themes.

## Round 13 (17 December 2026, owner away): home page

**Coming up in the sky** strip on the home page: the next meteor shower (with Moon), next solar eclipse, next partial or total lunar eclipse and next full Moon, each linking to its page. Loaded on demand so the astronomy code stays out of the main script, and left out of the prerendered page because it depends on the date. **Start here** cards now lead with "Everything for your place" (weather alerts, tides, rivers, aurora, sky, station pass) and include volcanoes and climate; asteroids and the magnitude explainer remain in the menus. Main script 323 kB (105 kB gzip).

**Checks:** 152 tests; click-through 22 of 22 (home step now checks the strip); axe 0 violations in both themes.

## Round 14 (17 December 2026, owner away): the planets

**The planets now (`/planets`)**: each planet's distance from Earth, light travel time, brightness in words and magnitude (or "lost in the Sun's glare" within 12°), and constellation; then each planet's next best viewing date, soonest first: opposition for Mars to Neptune, greatest morning or evening elongation for Mercury and Venus; a one-line answer at the top; and an evergreen explainer of opposition, elongation, magnitude and light time. In the Space menu and linked from the sky page. `@esi/core/solarsystem`.

Opposition is solved on geocentric ecliptic longitude (planet and Sun 180° apart as seen from Earth), as almanacs define it; the first version used a heliocentric search and was about 8 hours off, which the tests caught. Checked against the National Astronomical Observatory of Japan's 2027 almanac (times in UT+1): Jupiter opposition within 15 minutes (EarthSky: 0:21 UTC on 11 February), Mars within 11 minutes, Mercury's 15 July 2027 western elongation (20°42′); and on the page, Venus 3 January 2027 (46°57′) and Mercury 3 February (18°19′) match NAOJ, Neptune 28 September matches Royal Observatory Greenwich, Saturn 18 October matches the Heidelberg astronomical calendar. Solar system division now "partial": 13 of 20 partly live.

**Checks:** 157 tests (core 122, web 25, ingest 10); click-through 23 of 23; axe 0 violations in both themes.

**Housekeeping in the same round:**
- Default data-source addresses moved into `@esi/core/endpoints`, so the settings module no longer drags five parsers into the first download: main script back to 323 kB (105 kB gzip) from 338 kB.
- The NOAA temperature address no longer has 2026 hard-coded as its end year (the chart would have stopped gaining years). It now asks for the current year and, because NCEI answers 404 for a year that has not started (checked live), retries the previous year once. Tested with a stubbed network.
- Basemap comment in `config.ts` updated to reflect the checked OpenFreeMap terms.
Checks after these changes: 158 tests; click-through 23 of 23; axe 0 violations in both themes.

## Round 15 (17 December 2026): wildfires and rocket launches

**Wildfires** (Your place, US): active wildfires within 100 km from NIFC WFIGS (current incident locations, wildfires only), with size in acres, containment, distance and when each started, or a plain "No active wildfires are reported within 100 km". WFIGS asks users not to query it repeatedly, so the database copies it hourly (`nifc-wildfires-current`, 210 fires and 73 kB at the time) and browsers read the copy. A note says a point marks where a fire started, not its spread, and points to NIFC and local officials for evacuations.

**Rocket launches (`/launches`)**: the next launches worldwide from The Space Devs' Launch Library 2, with a countdown when the time is exact (otherwise "No earlier than …"), status, provider, rocket, orbit, site and mission description; a one-line "Next:" answer; and "Launches you might see from {place}" for sites within 500 km. Flown launches are hidden (the live list's first entry had already flown when checked). LL2 allows 15 requests an hour without a key, so the database fetches once an hour and keeps a compact list (`ops.refresh_launches`, 21 kB instead of 253 kB). In the Space menu.

Both sources send CORS `*`; terms checked: WFIGS is federal interagency public data with no licence stated; LL2 says the database is free and open to everyone but publishes no written terms on commercial use. Both marked "unverified" for commercial use. Migrations `20261217000100`, `…0200`. Missions and wildfires divisions now "partial": 15 of 20 partly live.

**Bugs the tests caught this round:** a duplicate name in the test server's synthetic data (the server did not start, so every data step failed), and "1 of the next 2 launch is" on the launches page. Both fixed.

**Checks:** 162 tests; click-through 25 of 25 (after a second fix: the first wording fix did not apply because the formatter had split the line, and commit 06540fa went in with that check still failing; corrected in the next commit); axe 0 violations in both themes.

## Round 16 (17 December 2026): Earth from space

**Earth from space (`/earth-from-space`)**: a map of true-colour satellite imagery around the chosen place for any of the last seven complete UTC days, from NASA GIBS (VIIRS on NOAA-20 or NOAA-21), with the place circled, plus a plain-language guide to reading the picture (cloud or snow, smoke and dust, sediment and blooms, why not today). Keyless and CORS `*`; tile address checked live (VIIRS NOAA-20 answered for 16 December; MODIS Terra true colour no longer does, so it is not offered). NASA imagery is free to use with credit; the map shows "Imagery: NASA GIBS". In the Earth menu. Remote sensing division now "partial": 16 of 20 partly live. The satellite fire-detection layer (same data as FIRMS, keyless through GIBS) is a vector-tile layer with its own style and is left for a later round.

**Found and fixed while wiring this:** the "test mode" check (which shows the banner when any data source points at the test server) never included the tide, weather and river overrides added in rounds 7, 10 and 12: those edits had silently not applied. It now includes them and the new imagery override. No effect on production, where none of these overrides are set.

**Checks:** 164 tests; click-through 26 of 26 (new step: imagery map loads tiles, day buttons switch the day); axe 0 violations in both themes. The test server now serves a labelled synthetic tile for imagery.

## Round 17 (17 December 2026): Earth's magnetic field

**Where your compass points (`/magnetic-field`)**: magnetic declination for the chosen place (with a compass diagram, its yearly drift, whether to add or subtract it to turn a compass bearing into a true one), dip and field strength; a prerendered table of declination, dip and strength for all 19 preset cities; and an explainer of the core dynamo, pole drift, how seismic waves map the interior, and the field as a shield (linking to earthquakes and space weather). In the Earth menu. Earth's interior and magnetic field division now "partial": 17 of 20 partly live.

Computed in the browser with our own spherical-harmonic implementation of the **World Magnetic Model 2025** (NOAA NCEI and the British Geological Survey; public domain; valid November 2024 to November 2029; `@esi/core/geomag`). Coefficients taken as data from the `geomagnetism` 0.2.0 package (Apache-2.0); first coefficient g(1,0) = −29351.8 nT as in WMM2025. Checked against all 40 official WMM2025 test values (2025.0 and 2027.5, at 0 to 100 km): X, Y, Z, H and F within 1 nT; declination and inclination within 0.01°. No key, no network.

Two statements in my own first draft of the page were wrong and were corrected before commit: the field strength comparison (now "roughly a hundredth as strong as a fridge magnet") and the inner core's size (now "about two-thirds the size of the Moon").

**Checks:** 166 tests; click-through 27 of 27; axe 0 violations in both themes.

## Round 18 (17 December 2026): light and rainbows

**Golden hour, blue hour and rainbows (`/light`)**: for the chosen place, the Sun's height now with the length of a 1.8 m person's shadow; today's morning and evening blue hour and golden hour; when a rainbow can form (Sun above the horizon and below 42°: all day in a New York winter, morning and late afternoon only in a London summer); and short explainers of halos, sun dogs, the green flash and crepuscular rays. Uses the Sun's geometric altitude (as twilight is defined); golden hour = +6° to −4°, blue hour = −4° to −6°, stated on the page as photographers' conventions. `@esi/core/light`, 4 tests (window edges checked against the computed Sun altitude; New York winter, London midsummer, Tromsø polar night; shadow geometry). In the Earth menu. Phenomena division now "partial": 18 of 20 partly live.

First-draft wording corrected before commit: a 22° halo "can be a sign that rain or snow is on its way" (it rides ahead of warm fronts), rather than "often comes a day before rain".

**Checks:** 170 tests; click-through 28 of 28; axe 0 violations in both themes.

**Remaining divisions:** air quality (needs a free AirNow or OpenAQ key from the owner) and biodiversity (GBIF and iNaturalist are keyless, but record licences vary and some forbid commercial use: needs the owner's decision).

## Round 19 (17 December 2026): wildlife near you

**Wildlife near you (`/wildlife`)**: records from GBIF within about 20 km of the chosen place over the last two calendar years, with a one-line answer ("… records within about 20 km of New York in 2025 and 2026, 99% of them birds" with live data), then the top five groups (birds, broadleaf flowering plants, insects, mammals, …) each with its four most-recorded species (common name, scientific name, record count, link to the GBIF species page), a "how to read this" section (records reflect effort, not populations), and a link to the exact same search on GBIF.org listing every record and its source dataset. In the Earth menu.

**Licensing decision, made on the owner's "go for it":** only records licensed **CC0 1.0 or CC BY 4.0** are counted. GBIF's terms describe CC0 data as for any use without restriction and CC BY data as for any use with attribution; records under CC BY-NC are deliberately excluded, so the page stays usable if the site becomes commercial. The page states this. Credit: "GBIF.org, occurrence records from many datasets", plus the link to the records and their sources. GBIF is keyless and CORS `*` (checked live: 1,694,722 qualifying records around New York). About 26 small requests per page visit, cached by the browser for a day. Biodiversity division now "partial": **19 of 20 partly live**; only air quality (needs a free key) remains.

**Checks:** 173 tests; click-through 29 of 29; axe 0 violations in both themes.

## Round 20 (17 December 2026): search finds every page

The header search now indexes every prerendered page (title, description and everyday words: "compass" finds the magnetic field page, "golden hour" the light page, "tides" Your place, "shooting stars" meteor showers, and so on), with new synonyms (rocket, compass, fire, flooding, tide, bird, animals, rainbows, shooting). **Bug fixed:** glossary results ignored each entry's own page and linked to the magnitude explainer (searching "volcano alert level" or "eclipse" took you to earthquake magnitude); they now use the entry's page, and the eclipse and meteor shower entries point at their new pages. 10 search tests. 183 tests in all.

## Round 21: tornadoes, hurricanes and oceans (17 December 2026)

- **/severe-storms**: tornado and severe thunderstorm watches and warnings in force across the US (NWS, one request with a comma-separated event list), with every tornado warning listed; today's and yesterday's NOAA Storm Prediction Center storm reports (tornado, wind, hail) on a map and in lists. Parser `@esi/core` `parseStormReports` handles the three CSV sections, the 12:00–11:59 UTC report day and commas inside comments; tested on the real 28 December 2025 file.
- **/hurricanes**: storms tracked by the National Hurricane Center with category, wind (mph and kt), pressure, movement, watch/warning flags and links to the advisory and cone. NHC sends no CORS headers, so `ops.refresh_nhc()` copies a compact version every 30 minutes (dataset `nhc-active-storms`). Tested on NHC's official sample file passed through the same SQL. No storms are active today (out of season), and the page says so.
- **/oceans** and an "Out at sea" card on Your place: nearest buoys within 500 km (card: 250 km) with waves, period, sea state, wind, water and air temperature and pressure, plus the biggest waves reported anywhere. `ops.refresh_ndbc()` parses NDBC `latest_obs.txt` (no CORS) every 30 minutes into ~77 kB; 814 stations reporting, 127 with waves. A first version put pressure and temperatures one column off; caught by comparing with the raw lines and fixed in migration 20261217000400 before any page used it.
- Checks: typecheck clean; tests core 154, web 35, ingest 10; e2e 32/32; axe 0 in dark (two widths) and light (one touch-target issue on /hurricanes fixed).

## Round 22: sea temperature and drought (17 December 2026)

- **Sea surface temperature** map on /oceans: NASA GIBS GHRSST MUR daily analysis (CORS *, PNG to level 7), two days back so the analysis is complete. Legend colours sampled from NASA's published colormap XML at 3 °C steps, labelled in °C and °F.
- **/drought**: U.S. Drought Monitor via `ops.refresh_drought()` (no CORS; daily copy, ~20 kB): two years of weekly US totals and five weeks for every state and Puerto Rico. Headline share in drought (D1+), four-week and one-year change, a stacked two-year chart in the Drought Monitor's own colours, a filterable state table with the worst level covering at least 1%, and what D0–D4 mean. Values checked against the raw CSV.
- Checks: typecheck clean; tests core 161, web 35, ingest 10; e2e 34/34; axe 0 in dark and light (scrollable state table made keyboard-reachable).

## Round 23: tsunamis (17 December 2026)

- **/tsunamis**: US tsunami warnings, advisories and watches in force (NWS, browser, every 2 minutes) and the latest bulletin from each US Tsunami Warning Center, copied every 5 minutes by `ops.refresh_tsunami()` (tsunami.gov has no CORS). Natural-warning guidance leads the page; alert levels explained. Shouted region names are tidied ("CHIAPAS MEXICO" → "Chiapas Mexico"); bulletin links must point at tsunami.gov.
- Checks: tests core 165, web 35, ingest 10; e2e 35/35; axe 0 in dark and light.
- The Earth menu now has 13 links; regrouping it (Hazards / Land and water / Ocean and air) is a next UX step.

## Round 24: river floods nationwide (17 December 2026)

- **/floods**: every US gauge in major, moderate or minor flood or at action stage, from NOAA's riv_gauges map layer (the NWPS gauges API times out for the whole country; the map layer allows a status filter). `ops.refresh_river_floods()` copies ~108 gauges (~30 kB) hourly. Counts, NWPS category colours on a map, lists by severity with level, distance above flood stage and thresholds, a state filter, safety line and category definitions.
- Lake gauges whose thresholds are published on a different datum from the reading (Devils Lake, ND: thresholds 0.1–0.3 ft, reading 49.76 ft) show the reading without thresholds instead of a meaningless comparison.
- StormMap now takes any categories and colours (used by storms and floods).
- Checks: tests core 170, web 35, ingest 10; e2e 36/36; axe 0 in dark and light.

## Round 25: air quality, the 20th division (17 December 2026)

- **/air-quality** (division now partial: **all 20 divisions partly live**):
  - Keyless and live now: NWS air quality, air stagnation, dense smoke and ashfall alerts across the US; a daily NASA VIIRS (NOAA-20) aerosol optical depth map with a legend sampled from NASA's colormap; the EPA AQI scale and advice.
  - **AirNow readings and forecast near your place**: built and deployed as the Supabase function `airnow` (holds the key server-side, rounds coordinates to 0.1°, caches 30 minutes per area, CORS *). Deployed with `verify_jwt: false` because it is a public read-only proxy called with the publishable key, which is not a JWT; it takes no input but coordinates. **Needs the owner's free AirNow key**: set the Supabase secret `AIRNOW_API_KEY` (request at docs.airnowapi.org). Until then it answers 200 `{"configured":false}` and the page shows no reading section at all (no placeholder). The parser is tested on synthetic data shaped like AirNow's documented responses; it has not seen a live AirNow answer.
- Also tried and rejected: EPA Envirofacts UV (answered "not found" for every place tried), NOAA CO-OPS sea level trends API (ignores the station parameter and returns one arbitrary station), NOHRSC snow analysis (HTML only; scraping judged too fragile).
- Checks: tests core 174, web 35, ingest 10; e2e 37/37 (including the not-configured path showing nothing and logging no console error); axe 0 in dark and light.

## Round 26: hazards on the home page and Your place (17 December 2026)

- Home has a **Hazards right now** strip: tornado and severe thunderstorm warnings (NWS), the strongest storm the hurricane center is tracking, gauges in major flood, and the share of the US in drought. If a tsunami warning, advisory, watch or threat was issued in the last 24 hours, a banner sits on top. The four database copies come in **one** request (`fetchCachedMany`, PostgREST `in.(…)`, checked against the live database). A tile whose data fails is left out.
- Your place: under the US forecast, one line on drought in the place's state (state from the NWS point lookup), linking to all states.
- Checks: e2e 39/39; axe 0 in dark and light; main script 339 kB (new code is in lazily loaded chunks).

## Round 27: volcanoes worldwide (18 December 2026)

- /volcanoes now has **Erupting around the world**: volcanoes in the Smithsonian / USGS Weekly Volcanic Activity Report, new activity first, on a world map, with a link to the full report. `ops.refresh_gvp_weekly()` copies the RSS every 6 hours, keeping only facts (name, country, dates, new or continuing, coordinates); the Smithsonian's report text is not copied. The latest report on 18 December covered 26 November–2 December, and the page states the report's dates.
- StormMap takes a starting centre and zoom (world view for volcanoes).
- GDACS (global disaster alerts) was tried for worldwide cyclones but does not answer requests from the database server; not used.
- Checks: tests core 176, web 35, ingest 10; e2e 40/40; axe 0 in dark and light.

## Round 28: fetch timeouts (18 December 2026)

- The NASA EONET hourly copy failed twice overnight with pgsql-http's 5-second default timeout. The eight older scheduled jobs (JPL close approaches, CelesTrak, aurora, EONET, sea ice, tide stations, wildfires, launches) now raise the timeout to 25 seconds at the start of each run (migration 20261218000200). Newer refresh functions already set it themselves.

## Round 29: live on Vercel, hidden from search (18 December 2026)

- Live at https://earth-space-platform.vercel.app (GitHub: baseballheavens31/earth-space-platform). All main pages answer 200 with their own titles; canonical links use Vercel's production URL automatically.
- **Not public yet, at the owner's request.** Every page (prerendered pages and the app shell) carries `<meta name="robots" content="noindex, nofollow">`, and no sitemap is written. robots.txt still allows crawling so search engines can read the noindex. **To launch:** add the Vercel environment variable `SITE_INDEXING=on` (Production) and redeploy; the tags disappear and the sitemap returns.
- Known: unknown URLs get Vercel's plain "NOT_FOUND" text instead of the site's 404 page (to fix).
- Fixed in production: earthquake event pages (/earthquakes/<id>) and unknown URLs returned Vercel's NOT_FOUND because the catch-all rewrite pointed at /app-shell.html while cleanUrls is on. It now points at /app-shell; event pages load, and unknown URLs show the site's own not-found page (status 200 for now; noindex covers it until launch).

## Round 30: homepage redesign, pictures and infographics (18 December 2026)

- **Homepage rebuilt** around everything the site covers:
  - Hero: a new subtitle, a "Use my location" box into Your place (plus one-tap cities, the viewer's own first), the search box, and a **live NASA EPIC photo of the whole Earth** (DSCOVR, public domain), choosing the photo that shows the viewer's side of the planet from their time zone. A tiny thumbnail shows instantly, blurred, while the full image loads. If NASA can't be reached the photo is left out.
  - **Right now**: eight live tiles with small drawn infographics. Earthquakes (dots sized by magnitude), tornado warnings, hurricanes (category bar), river floods (dots in NWPS colours), drought (stacked bar in Drought Monitor colours), space weather (Kp gauge, 0–9, coloured by NOAA G levels), the Moon (drawn phase) and the next meteor shower. Plus the tsunami banner when a threat bulletin is under 24 hours old.
  - Earthquake trace, map and table, then **Explore**: every topic as a picture card, built from the menus. The image topics (Earth from space, oceans, air quality) use live NASA GIBS tiles; others get patterned panels (chart paper for hazards, a starfield for space).
  - The stale "20 of 20… on the roadmap" sentence is gone, and the footer now lists every page from the menus.
- **Space weather**: the live Sun in extreme ultraviolet from NOAA's GOES SUVI (refreshed at most every 15 minutes, loaded lazily since it is ~0.7 MB), and the Kp gauge.
- **Hurricanes**: a storm map when storms are active, and colour keys on the category table. **Tsunamis**: an original diagram of how a tsunami slows and grows near shore (speeds from √(g·depth)).
- **Wildlife**: a photo for each group's most-recorded species near the place, only when **the photo's own licence** is CC0 or CC BY 4.0, credited to the photographer and linked to the GBIF record. Served at 480 px through GBIF's occurrence image service, addressed by record key and MD5 of the source URL (`@esi/core` `md5`, checked against RFC 1321 vectors and Postgres `md5()`).
- Checks: tests core 185, web 36, ingest 10; e2e 41/41 (including the photo, Use my location with a test geolocation, and the licensed-photo filter); axe 0 in dark (two widths) and light. Main script 345 kB (113 kB gzip); the new tiles, photo and astronomy load lazily.

## Round 31: search optimisation (18 December 2026)

Based on the demand research (Wikipedia page views and a look at who ranks; no keyword tool connected).
- Every page title and description rewritten in the words people search with ("Aurora forecast tonight", "Earthquakes today", "ISS tracker", "Hurricane tracker"). One source of truth in web/src/lib/routeMeta.ts; the browser tab uses the same title as the prerendered HTML. A test keeps titles and descriptions within search-result length, unique, and paths lowercase and hyphenated.
- New pages: one per eclipse for five years (/eclipses/2027-08-02 and 24 more), with local times and Sun coverage for 44 cities and for the visitor's place, and safety guidance; /seasons (solstices and equinoxes with day length and the earliest sunset); /full-moons (13 full moons with names, supermoons, Blue Moons and lunar eclipses). Core: astronomy/calendar.ts, solarEclipseAt, eclipseOnDate, ECLIPSE_CITIES, with tests against USNO and NASA values.
- Tornado EF0 to EF5 table on /severe-storms.
- Structured data: breadcrumbs now use short names and include grandparents (eclipse page -> Eclipses -> Sky); the home page WebSite entry has a description. The sitemap (written only at launch) now carries lastmod.
- Menu: "Aurora and space weather", "ISS tracker", "Full moons", "Solstices and equinoxes". No URLs were renamed.
- Still noindex: going public is SITE_INDEXING=on in Vercel plus a redeploy, only when the owner says so.
Checks: core 193 tests, web 40, e2e 41/41, axe 0 violations (new pages included).

## Round 32: best-in-niche tools (18 December 2026)

- Eclipse path maps: core astronomy/eclipsePath.ts works out the path of totality (or of the ring) from the Moon's shadow cone, in about 30 ms. Tested against NASA path widths (2024, Feb 2027, Aug 2027, 2028, all within 10 km) and known cities inside and outside the 2024 and 2027 paths. Each solar eclipse page now has the map (path, centre line, cities shaded by coverage, your place), the longest totality and the path width.
- Live aurora oval: NOAA's OVATION model (json/ovation_aurora_latest.json, loaded by the browser, CORS allowed) drawn on a world map with the night side shaded; chance overhead at your place, best chance within about 800 km, strongest now in each hemisphere, and a plain sentence on whether to look. Refreshes every 5 minutes.
- Hurricane forecast cones: new job ops.refresh_nhc_cones (pg_cron 9,39 past the hour) copies each active storm's cone, forecast track and points and past track from NOAA's NHC map service into provider_cache 'nhc-forecast-cones'. The hurricane map draws them, and each storm gets a one-line forecast (peak strength and where it is expected in up to 5 days). No requests when nothing is active.
- Full moon page: place picker, moonrise and moonset for each full moon.
Checks: core 206 tests, web 42, e2e 41/41, axe 0 violations in dark and light.

## Round 33: El Niño, Starlink, freshness (18 December 2026)

- /el-nino: NOAA CPC Oceanic Niño Index since 1950, weekly Niño 3.4 for two years, and the official alert status and synopsis, copied daily by ops.refresh_enso (cron 14:23 UTC). Strength words, record comparison, every episode by NOAA's five-season rule (checked against NOAA's peaks for 1982-83, 1997-98, 2015-16 with the real file as a test fixture), typical effects and an explainer.
- /starlink: ops.refresh_starlink (every 6 hours) keeps a summary of CelesTrak's ~11,000 Starlink objects: count, newest 10 batches with mean altitude, and elements for the two newest batches. The page predicts visible passes over your place and groups them into trains, says honestly whether the newest batch is still a bright train or spread out and faint, and lists the next Starlink launches. CelesTrak's 2-hour "not updated" 403 is treated as a no-op.
- Keeping data current: ops.freshness_rules gives every copied dataset a "stale after" age; ops.watchdog (hourly) re-runs the job for anything stale and logs it in ops.watchdog_log (tested by forcing one stale). Pages reading copies now say so when the copy is older than planned (DataFreshness copyStaleAfterMinutes). ops.daily_rebuild (09:17 UTC) triggers a Vercel rebuild each day once the owner adds a deploy hook URL to ops.settings key 'vercel_deploy_hook'; until then it skips.
- Drought: tile map of states coloured by worst level (keyboard and screen-reader usable, filters the table). Oceans: map of wave height at every reporting station.
- Every map canvas now has its own accessible name.
Checks: core 215 tests, web 42, e2e 41/41, axe 0 violations dark and light.

## Round 34: live site check and fixes (18 December 2026)

Checked every page on the live site in a real browser (Chrome): content, failed requests, script errors, and phone width (390 px). All 34 pages load with data; no sideways overflow on phones.
- Old tabs after an update: a tab opened before a new version asked for code files that no longer exist, and Vercel answered with the app page (200 HTML), so in-site navigation broke until a manual refresh. Now: lazy pages retry once, then reload once to the new version (lib/staleBuild.ts, guarded against loops); Vite's preload errors (maps, charts) do the same; a page that still cannot load shows "This page could not load" with a Reload button inside the normal layout (PageErrorBoundary). vercel.json no longer sends the app page for missing /assets, /share or file-like addresses (real 404), and assets are cached as immutable. Tested by deleting a page's file and navigating in-app.
- Starlink and hurricanes: a copy that has not been made yet now says so plainly instead of "Something went wrong".
- Aurora map: the 1-degree model grid is blended smoothly instead of drawn as blocks.

## Round 35: tides, comets, Ring of Fire, sky optics, saved places, on this day, alerts, cities (19 December 2026)

- /tides: NOAA CO-OPS high/low and 30-minute predictions for the nearest station within 150 km (choose among nearby), a 3-day tide chart, highs and lows by day, spring/neap explainer.
- /comets: ops.refresh_comets (daily) copies JPL SBDB comets with perihelion within a year of today (q < 4 AU). Core astronomy/comets.ts computes position (elliptic, parabolic, hyperbolic Kepler), light-time, total magnitude from M1/K1, constellation, best time tonight; tested against Halley's 1986 apparition (0.42 AU on 11 April). Honest when nothing is bright; lists comets predicted to brighten in the next year.
- /ring-of-fire: this month's M4.5+ earthquakes and this week's volcanoes on a Pacific map, with the share on the ring (within 400 km of a traced plate-boundary line, core geo/ringOfFire.ts, tested on 19 places).
- /light: live "where to look for a rainbow now", a geometry diagram, why the sky is blue and sunsets red.
- Saved places: up to 8 in this browser, one tap to switch, the first is the default when a page has no place in its address.
- On this day (home page): 64 hand-checked Earth and space milestones plus the strongest M7+ earthquakes on the date since 1900 (ops.refresh_quake_history, weekly, 1,622 events).
- /alerts: web push (VAPID; private key in ops.settings). alert_subscriptions with RPCs subscribe/unsubscribe/settings; send-alerts edge function every 5 minutes: earthquakes (magnitude and distance chosen), aurora (once a night, ≥20% nearby, after dark), US NWS warnings for the point; test notifications rate-limited. Service worker public/sw.js does push only, no caching.
- /cities and 334 /cities/<slug> pages (GeoNames, CC BY 4.0, tools/build-cities.cjs): today's sunrise, sunset and Moon, day length through the year, solstice days, next eclipses visible there, links into every tool set to the city (now with its time zone via ?tz=).
- Every new copy job has a freshness rule for the watchdog.
Checks: core 226 tests, web 44, e2e 41/41, axe 0 violations dark and light.

## Round 36 (2026-12-19): eleven additions

| Addition | Where | Data |
| --- | --- | --- |
| Weather forecast: now, 48 hours, 7 days | `/weather` | NWS (US only; elsewhere the page says so) |
| UV index by hour, adjusted for cloud | `/uv-index` | Sun position plus NWS sky cover |
| Stargazing score for 7 nights | `/stargazing` | NWS sky cover, Moon, darkness. Score = clear share × (1 − 0.7 × moonlight) |
| Live ISS map with ground track | `/satellites` | CelesTrak orbits (SGP4 in the browser) |
| Star chart, any time, phone pointing | `/sky-chart` | d3-celestial star and line data (BSD-3), Astronomy Engine planets |
| Install as an app | Footer button | Web app manifest and icons; service worker is push-only, no offline caching |
| Embeddable widgets | `/widgets`, `/embed/aurora`, `/embed/moon`, `/embed/earthquakes` | Same live data; embeds are noindex |
| Hurricane history for any place | `/hurricane-history` | HURDAT2 (3,250 storms, 87,584 points) loaded into `hurricane_storms`/`hurricane_points`; `hurricanes_near()` RPC; monthly job `cache-nhc-hurdat2` |
| Spacecraft distances, ticking live | `/spacecraft` | JPL Horizons for 16 craft, daily job `cache-jpl-spacecraft`, interpolated in the browser |
| Quizzes and explainers | `/learn` | Five hand-written quizzes (29 questions); a test checks answers and links |
| Spanish pages | `/es`, `/es/terremotos`, `/es/luna`, `/es/eclipses`, `/es/huracanes` | `lang="es"`, hreflang pairs with the English pages. Menus and other pages stay English (stated on each page) |

Bug found and fixed while testing: NWS hourly forecast periods have an empty `name`, and the parser dropped them, so "now" and the hourly chart would never have shown. Test added.

Checks: core 239 and web 54 unit tests; build; 51 click-through steps; axe 0 violations in dark and light at 1280 and 390 px, including every new page and embed; screenshots reviewed.

Not verified: phone pointing on the star chart on real devices (needs a phone with a compass); installing the app on iOS and Android; widgets embedded on a third-party site.

## Round 37 (2026-12-20): five more

| Addition | Where | Data |
| --- | --- | --- |
| Moon calendar (month grid, quarter times in your zone, southern-hemisphere view) | `/moon-calendar` | Astronomy Engine |
| Sunrise and sunset table for any month, printable | `/sunrise-sunset` | Astronomy Engine |
| Night sky this month: planets evening and dawn, Moon passes, showers, oppositions, eclipses, solstices | `/night-sky` | `@esi/core/month` (tested: Mars opposition 19 Feb 2027, Jupiter 11 Feb 2027, Geminids, Aug 2027 eclipse) |
| Earthquake history near a place since 1900 (M5/6/7+, 100/250/500 km) | `/earthquake-history` | USGS ComCat FDSN query from the browser |
| Snow expected this week on the weather page | `/weather` | NWS grid `snowfallAmount`, split by local day |

"Next eclipses from your place" already existed on `/eclipses`. Checks: core 244 and web 57 unit tests, 56 click-through steps, axe 0 violations dark and light.

## Round 38 (2026-12-20): from the SEO plan

- Home page: "Coming up in the sky", the next central and total solar eclipses (so the 2 Aug 2027 total eclipse is always linked while it is the next total), lunar eclipse, meteor shower peak, full Moon and solstice or equinox.
- Earthquakes page: "Is today normal?", the last 24 hours against a typical day over the past 365 days (new weekly job `cache-usgs-quake-baseline`, USGS count service; Poisson two-standard-deviation test, `@esi/core` `compareDay`, tested).
- City pages: northern or southern lights right now for the city (OVATION nowcast, with a daytime note), and "aurora" in titles and descriptions for cities 45° or more from the equator only.
Checks: core 247 and web 57 unit tests, 59 click-through steps, axe 0 violations on the changed pages in both themes.

## Round 39 (2026-12-20): seven Earth additions

| Addition | Where | Data |
| --- | --- | --- |
| Wildfires near me: nearest fires, totals, map, full list with containment | `/wildfires` | Existing hourly NIFC WFIGS copy (`nifc-wildfires-current`), now also county, cause and "near" text |
| Avalanche danger by zone, your zone, centers by highest rating | `/avalanche` | avalanche.org map layer, hourly (`avalanche-danger`) |
| River levels near me with a 7-day flow chart | `/rivers` | USGS Water Data OGC API from the browser (CORS *, no key) |
| Sea level trend at the nearest tide gauge, map and ranking | `/sea-level` | NOAA CO-OPS sea level trends, monthly (`noaa-sea-level-trends`) |
| Tectonic plates map, plate under you, nearest boundary and speed | `/tectonic-plates` | PB2002 (Bird 2003, ODC-BY) built by `tools/build-plates.py`; drawn across the date line by `drawableRing` |
| Ozone hole by year | `/ozone-layer` | NASA Ozone Watch annual file, weekly (`nasa-ozone-hole`) |
| "Feels like" on the weather page | `/weather` | NWS grid `apparentTemperature` |

An early draft of the wildfire job reused the existing job's name and briefly pointed it at a duplicate dataset; it was repointed the same evening and the duplicate removed (migration 20261220000300). Also new: `tools/linkcheck.py` (420 prerendered pages, no broken internal links). Checks: core 255 and web 62 unit tests, 66 click-through steps, axe 0 violations on all new pages in both themes.

## Round 40 (2026-12-20): 30-tool list, batch 1 of 5

| Tool | Where | Data |
| --- | --- | --- |
| Weather radar loop, last hour | `/radar` | NOAA nowCOAST WMS `conus_bref_qcd` (MRMS), frames from GetCapabilities, browser direct (CORS *) |
| People in space now | `/people-in-space` | Launch Library 2 astronauts in_space, hourly (`ll2-in-space`); non-humans (Starman, Laika) filtered out; no photos or bios |
| Elevation | `/elevation` | USGS EPQS, browser direct (US only) |
| Sea level rise map, 1–10 ft | `/sea-level-rise-map` | NOAA OCM `dc_slr/slr_Nft` tile caches |
| Frost dates | `/frost-dates` | `normals_stations_near` RPC (15,287 stations loaded) then NCEI data service, browser direct |
| Plant hardiness zone | `/hardiness-zone` | 2023 USDA PHZM by ZIP (40,502) + Census ZCTA centres (33,791); `hardiness_at`, `hardiness_for_zip` |
Yearly reload job `load-reference-yearly` (2 Feb). Checks: web 67 unit tests, 72 click-through steps, 426 pages no broken links, axe 0 in both themes.

## Round 41 (2026-12-21): 30-tool list, batch 2

| Tool | Where | Data |
| --- | --- | --- |
| Live seismograph | `/seismograph` | EarthScope (IRIS) FDSN station + dataselect (LHZ, last hour), browser direct, CORS *; miniSEED decoded in `@esi/core/miniseed` (Steim-1/2, ints, floats; tested against ObsPy-written files); USGS quakes marked at rough P arrival |
| Did you feel it? | `/did-you-feel-it` | USGS FDSN event search `minfelt`, near (500 km, 30 days) and worldwide (week); links to each event's DYFI map and "Tell us" form |
| Earthquake size comparer | `/earthquake-size-comparer` | USGS catalogue (M8.5+ since 1900, M4.5+ month); energy and amplitude ratios; Wells and Coppersmith rupture length and area |
| Ocean buoys | `/ocean-buoys` | Existing `ndbc-latest-obs` copy; nearest 8 within 500 km, station lookup, biggest waves |
| Great Lakes levels | `/great-lakes-water-levels` | NOAA CO-OPS monthly means since 1991 (IGLD), one gauge per lake; 1991–2020 normal per month |
| Coral bleaching | `/coral-bleaching` | NOAA Coral Reef Watch virtual stations copied every 6 h (`crw-virtual-stations`, 428 regions); alert wording from CRW's December 2023 table |
Checks: core 262 and web 75 unit tests, 78 click-through steps, 432 pages no broken links, axe 0 in both themes.

## Round 42 (2026-12-23): 30-tool list, batch 3 (first four) and Earth menu groups

| Tool | Where | Data |
| --- | --- | --- |
| Rainfall totals | `/rainfall-totals` | NOAA RCC ACIS: MultiStnData (nearest station reporting at least 85% of the last 30 days) then StnData daily pcpn with 1991–2020 daily normals, browser direct |
| Snowfall totals and depth | `/snowfall-totals` | Same ACIS call: daily snow, snow depth and snow normals, season from 1 July |
| Heat risk | `/heat-risk` | NWS HeatRisk (experimental) ImageServer identify at the point, 7 days; pixel values paired with catalog items' valid dates |
| Drought outlook | `/drought-outlook` | CPC monthly and seasonal drought outlook, MapServer identify at the point |
Open-Meteo stays out of new tools: its free API excludes commercial use (providers row says so).
Earth menu: five groups (Earthquakes and volcanoes; Storms and hazards; Weather; Water and oceans; Land, garden and climate); groups merge by name; long menus use a three-column, hint-free, scrollable panel that slides left to stay on screen. Home topic grid uses the same groups.
Pending owner approval: migration `20261224000100_batch3_fireballs_greenland.sql` (CNEOS fireball copy, NSIDC Greenland melt with 1981–2010 median). Pages for those two follow once applied.
Checks: web 83 unit tests, 82 click-through steps, 436 pages no broken links, axe 0 in both themes.

## Round 43 (2026-12-23): batch 4 and Space menu groups

| Tool | Where | Data |
| --- | --- | --- |
| Solar system map | `/solar-system-map` | astronomy-engine heliocentric ecliptic positions, slider −1 to +2 years, play |
| Weight and age on planets | `/planet-weight-age` | NASA Planetary Fact Sheet gravity, year and day lengths; inputs stay in the address bar only |
| Light travel time | `/light-travel-time` | astronomy-engine geocentric distances now; star and galaxy distances rounded from published measurements |
| Cosmic timeline | `/cosmic-timeline` | 16 milestones, one-year calendar or years ago |
| The Sun today | `/sun-today` | GOES SUVI latest images in six channels from SWPC (SDO does not answer from the server, so SUVI is used) |
| Solar cycle | `/solar-cycle` | SWPC observed indices and prediction, browser direct; cycle 25 from Dec 2019 |
Space menu now in four groups: Tonight's sky; Sun and space weather; Solar system and beyond; Spaceflight.
Checks: web 90 unit tests, 88 click-through steps, 442 pages no broken links, axe 0 in both themes.

## Round 44 (2026-12-23): batch 5

| Tool | Where | Data |
| --- | --- | --- |
| Deep-sky objects tonight | `/deep-sky-tonight` | 110 Messier objects from OpenNGC (CC BY-SA 4.0; `tools/build-messier.py`, M102 = NGC 5866, marked disputed); best altitude during astronomical darkness |
| Bright satellites tonight | `/bright-satellites` | CelesTrak `GROUP=visual`, browser direct, SGP4 passes 24 h, min 25°; Hubble summary |
| Astrophotography calculator | `/astrophotography-calculator` | 500 rule and simplified NPF (Michaud) with declination factor |
| Magnetic declination | `/magnetic-declination` | `geomagnetism` 0.2.0 (Apache-2.0) with WMM-2025 coefficients; CJS import guarded for the Node prerender |
| Shadow length | `/shadow-length` | astronomy-engine Sun altitude, any time today |
| Sun path and solar panels | `/sun-path` | Sun tracks at solstices, equinox and today; tilt rules of thumb; noon altitude by month |
Search test: "compass" now finds `/magnetic-declination`; "magnetic poles" finds `/magnetic-field`.
Checks: web 98 unit tests, 94 click-through steps, 448 pages no broken links, axe 0 in both themes.

## Round 45 (2026-12-24): batch 6

| Tool | Where | Data |
| --- | --- | --- |
| Rocks under me | `/rocks-under-me` | Macrostrat geologic units at a point (CC BY 4.0), browser direct |
| Fossils near me | `/fossils-near-me` | Paleobiology Database occurrences within ±0.5° (CC BY 4.0), browser direct |
| Where your rain goes | `/where-does-my-rain-go` | USGS NLDI: comid at the point, downstream-main flowlines (length, path) and NWIS sites (river names in order); outlet named from the last point |
| Weather records for today | `/weather-records-today` | ACIS: longest-record station within 40 km reporting now, same calendar date every year, plus daily normals |
| Climate normals | `/climate-normals` | ACIS monthly 1991–2020 normals |
| This year vs normal | `/this-year-vs-normal` | ACIS monthly means this year vs normals |
| Moon on your birthday | `/moon-phase-on-my-birthday` | astronomy-engine, 1700–2200; Metonic returns |
Checks: web 107 unit tests, 101 click-through steps, 455 pages no broken links, axe 0 in both themes.

## Round 46 (2026-12-24): batch 7

| Tool | Where | Data |
| --- | --- | --- |
| Earthquake risk | `/earthquake-risk` | USGS seismic design service (NEHRP 2020: site-modified PGA, design category) and catalogue M4.5+ within 160 km since 1900; PGA→MMI by Worden et al. 2012 |
| Disasters in your county | `/disaster-declarations` | TIGERweb county at the point; OpenFEMA declarations for the county and statewide (code 000), one row per disaster |
| Barometer | `/barometer` | NWS nearest station observations (sea-level pressure), 3-hour tendency, 48-hour chart |
| Humidity and dew point | `/dew-point` | NWS observations and grid dewpoint and relative humidity; NWS outreach comfort scale |
| Wind forecast | `/wind-forecast` | NWS grid windSpeed, windGust, windDirection hourly for 48 hours; Beaufort |
| Fog and visibility | `/fog-visibility` | NWS observations and grid visibility; fog spells under 1 mile |
Hurricane season vs average needs an RPC over `hurricane_storms` (RLS, no anon policy), so it joins the pending migration.
Checks: web 116 unit tests, 107 click-through steps, 461 pages no broken links, axe 0 in both themes.

## Round 47 (2026-12-24): batch 8 (computed in the browser)

| Tool | Where | Method |
| --- | --- | --- |
| Planet conjunctions | `/planet-conjunctions` | Daily separations of Mercury–Saturn pairs for 730 days, minima under 3°, refined hourly; hidden if under 15° from the Sun |
| Retrograde dates | `/retrograde` | Daily geocentric ecliptic longitude, Mercury–Neptune |
| Milky Way calendar | `/milky-way-calendar` | Galactic centre ≥10° up in astronomical darkness, Moon down or <25% lit, 20-minute steps for 365 nights |
| Moon distance | `/moon-distance` | GeoMoon now; SearchLunarApsis; full moons with distance (supermoon <362,000 km) |
| Sunrise on other planets | `/sunrise-on-other-planets` | Sun size and brightness from mean distance; day lengths from the NASA fact sheet |
| Telescope calculator | `/telescope-calculator` | Magnification, true field, exit pupil, 2×D max power, 7.7+5log D(cm), Dawes |
| Asteroid impact | `/asteroid-impact-calculator` | ½mv²; Collins et al. 2005 crater; airburst thresholds by size and type |
Tests check against real events: Venus–Jupiter 1–2 Mar 2023, Mars retrograde Dec 2024–Feb 2025, Meteor Crater ~1.2 km, Chelyabinsk ~0.5 Mt.
Checks: web 123 unit tests, 114 click-through steps, 468 pages no broken links, axe 0 in both themes.

## Round 48 (2026-12-24): batch 9

| Tool | Where | Data or method |
| --- | --- | --- |
| Day and night map | `/day-night-map` | Subsolar point from astronomy-engine (RA − GAST); terminator atan(−cos h / tan δ); land from Natural Earth 1:110m (public domain; `tools/build-land-path.py` → `web/src/data/land-path.json`) |
| Fishing and hunting times | `/fishing-times` | Solunar majors ±1 h at Moon upper and lower transit, minors ±30 min at moonrise and moonset; 7 days |
| Earth's layers | `/earth-layers` | PREM depths; rounded temperatures |
| Eruption sizes (VEI) | `/volcano-vei` | Newhall and Self (1982) scale, Smithsonian examples |
| Cloud types | `/cloud-types` | WMO ten genera; SVG sketches; quiz |
| Water cycle | `/water-cycle` | USGS stores (after Gleick 1996) |
| Carbon cycle | `/carbon-cycle` | IPCC AR6 WG1 Fig. 5.12 and Global Carbon Budget, rounded |
| Leap seconds | `/leap-seconds` | 27 IERS dates; Bulletin C 72 (no leap second end 2026); CGPM Resolution 5 (2026), continuous UTC from 20 May 2027 |
Checks: web 129 unit tests, 121 click-through steps, 476 pages no broken links, axe 0 in both themes.

## Round 49 (2026-12-24): batch 10 (sky catalogue tools)

| Tool | Where | Data or method |
| --- | --- | --- |
| The 88 constellations | `/constellations` and 88 prerendered `/constellations/<latin-slug>` | `sky.json` (d3-celestial, BSD-3) stars to mag 5 and figures; IAU boundaries via astronomy-engine `Constellation`; Latin names per IAU; best 9 pm month and visible latitudes computed; `lib/constellationRoutes.ts` adds the routes to the prerender and sitemap |
| Brightest stars | `/brightest-stars` | Top 25 named stars by magnitude; distances rounded from Hipparcos and Gaia |
| Nearest stars | `/nearest-stars` | 20 nearest systems (RECONS, Gaia, WISE), map by RA and distance |
| Sky on your birthday | `/night-sky-on-my-birthday` | Moon, planets and constellations overhead for any date 1800–2100; links to `/sky-chart?at=<ISO>` (new: the star chart accepts a fixed time) |
| Past eclipses here | `/past-eclipses` | `localSolarEclipses` and `upcomingLunarEclipses` + `lunarEclipseView` from 1950 to now |
| Moon landing sites | `/moon-landing-sites` | 16 near-side soft landings 1966–2025, orthographic map |
Checks: web 133 unit tests, 126 click-through steps, 570 pages no broken links, axe 0 in both themes.

## Round 50 (2026-12-25): batch 11 (orbit, Mars, Moon and night-sky tools)

| Tool | Where | Data or method |
| --- | --- | --- |
| Satellite catalog search | `/satellite-catalog` | CelesTrak SATCAT JSON (`satcat/records.php`, by name, catalog number or launch ID); nicknames such as Hubble → HST |
| Mars rover photos | `/mars-rover-photos` | NASA/JPL raw image feeds for Perseverance and Curiosity (`VITE_MARS_RAW_BASE`); only mars.nasa.gov links shown; readable camera names |
| Radio blackouts | `/radio-blackout` | SWPC GOES `xrays-6-hour.json` → NOAA R scale; SWPC D-RAP global image |
| Moon map tonight | `/moon-map-tonight` | astronomy-engine phase → Sun's selenographic longitude; craters within ~14° of the terminator labelled |
| Light pollution | `/light-pollution` | NASA GIBS `VIIRS_Black_Marble` (2016) tiles; one level-8 pixel read in the browser (GIBS sends CORS `*`) → rough Bortle class; `RasterMap` layers now accept `maxzoom` |
Live feeds checked from the server on 25 Dec: GIBS tile, SWPC X-rays and D-RAP, both Mars feeds all 200 with `access-control-allow-origin: *`. Curiosity's feed gives relative page links (`/raw_images/<id>`); these are resolved to mars.nasa.gov.
Checks: web 143 unit tests, 131 click-through steps, 575 pages no broken links, axe 0 in both themes.

## Round 51 (2026-12-25): batch 12 (tornado history, methane, ISS transits)

| Tool | Where | Data or method |
| --- | --- | --- |
| Tornado history | `/tornado-history` | NOAA SPC Severe Weather Database 1950–2025 (`1950-2025_actual_tornadoes.csv`, public domain), whole-track rows only (72,788 tornadoes), split by `tools/build-tornadoes.py` into 271 two-degree squares in `web/public/data/tornadoes/` (4.7 MB in all, 76 KB largest). Rebuild each spring when SPC finalizes the year. Distance to straight start–end track; F scale before 1 Feb 2007, EF after |
| Methane | `/methane` | NOAA GML `ch4_mm_gl.csv` (global marine surface, CORS `*`), yearly means and rises; 1750 level 729 ppb (IPCC AR6) |
| ISS transits | `/iss-transits` | New core `findTransits`: centre line = where the line from the Sun or Moon through the ISS meets the WGS84 ellipsoid (true-of-date frame ≈ TEME); 10 s search then 0.2 s refinement, 7 days. Test: at every centre-line point the ISS is within 0.01° of the disc centre (refraction left out on both sides) |
Unit tests confirm the Moore, Oklahoma tornadoes of 3 May 1999 (F5, 36 deaths) and 20 May 2013 (EF5, 24 deaths) in the built data.
| Hail history | `/hail-history` | NOAA SPC hail reports 1955–2025 (26 period files, trimmed to date, size, lat, lon on the database server and fetched once), `tools/build-hail.py` → 951 one-degree squares in `web/public/data/hail/` (11 MB in all, 80 KB largest, 17 KB gzipped); 405,825 reports after removing exact duplicates; NWS size names |
Web unit tests also confirm the 5.9-inch El Reno hail of 31 May 2013.
Checks: web 152 and core 263 unit tests, 135 click-through steps, 579 pages no broken links, axe 0 in both themes.

## Round 52 (2026-12-25): Webb images

| Tool | Where | Data or method |
| --- | --- | --- |
| Webb telescope images | `/webb-images` | ESA/Webb images RSS (`esawebb.org/images/feed/`, CORS `*`, CC BY 4.0, credit ESA/Webb, NASA & CSA); only esawebb.org pages and cdn.esawebb.org pictures shown; alt text is ESA/Webb's own published image description |
Checks: web 153 unit tests, 136 click-through steps, 580 pages no broken links, axe 0 in both themes.

## Round 53 (2026-12-25): hurricane seasons compared (no database change needed)

| Tool | Where | Data or method |
| --- | --- | --- |
| Hurricane seasons compared | `/hurricane-seasons` | Season counts and ACE worked out from the HURDAT2 track points already in the database (`tools/hurricane-seasons.sql`, read-only) and built into `web/src/data/hurricane-seasons.json` (Atlantic 1851–2025, Eastern Pacific 1949–2025). Status-aware: named = 34 kt as TS/SS/HU, hurricane = HU status, major = 96 kt as HU, ACE per NOAA at synoptic hours. Matches NOAA: 2005 28/15/7, 2020 30/14/7, 2025 13/5/4, 2017 ACE 224.9, 1991–2020 averages 14.4/7.2/3.2. NOAA CPC season types for the Atlantic. Rerun the query after each spring HURDAT2 update |
Checks: web 156 unit tests, 137 click-through steps, 581 pages no broken links, axe 0 in both themes.

## Round 54 (2026-12-25): six tools built and waiting on two migrations

Branch `server-copy-tools` (pushed, not merged) has finished pages for fireballs, Greenland melt, exoplanets, gravitational waves, launch history and space junk (164 unit tests, 138 click-through steps, 587 pages, axe 0 both themes on the branch). They read copies that do not exist yet, so they stay off main until both migrations are applied:

1. `supabase/migrations/20261224000100_batch3_fireballs_greenland.sql` (CNEOS fireballs, NSIDC Greenland melt)
2. `supabase/migrations/20261226000100_more_server_copies.sql` (NASA Exoplanet Archive, GraceDB, Launch Library 2 trimmed on the server from ~1 MB to ~50 KB, CelesTrak SATCAT counts). Every source was test-read on 25 Dec; both files pass a syntax check against an embedded Postgres with stand-in tables; refresh functions record a failure instead of raising.

After applying: check each dataset has a row in `provider_cache`, rerun the click-through tests on the branch (the Greenland step was reworded last), merge, deploy.

Still without a source: meteorite landings (NASA's file moved to data.nasa.gov/docs/legacy/meteorite_landings/Meteorite_Landings.csv, which neither our database server nor this workspace can reach) and dark sky places (no open dataset; Wikidata is blocked from the server).

## Round 55 (2026-12-25): both migrations applied, six tools live

Applied `batch3_fireballs_greenland` and `more_server_copies` (division slugs corrected to the database's list: asteroids, polar, astronomy, missions, satellites). First copies: 1,074 fireballs (newest 4 Oct 2026); Greenland median plus 2012 and 2025 (NSIDC's API returns nothing for 2026 and 2025 ends 24 Sept, so the page says it shows the latest published season); 6,488 exoplanets (TAP timed out once at 60 s, then succeeded); 300 GraceDB alerts (newest S251118cm, end of O4); 100 launches (303 attempts in 2026); 35,468 objects in orbit, 17,664 working. Merged `server-copy-tools`. Checks: 164 unit tests, 138 click-through steps, 587 pages, axe 0 both themes. 78 of 80 tools live.

## Round 56 (2026-12-25): smaller copies for exoplanets and gravitational waves

Applied `trim_gracedb_exoplanets`: `ops.refresh_gracedb()` keeps only the fields the page uses (736 KB → 57 KB; 300 alerts, 13 significant) and `ops.refresh_exoplanets()` stores a compact `{ fields, rows }` form with rounded numbers (1.46 MB → 544 KB; 6,488 planets) and allows the archive 120 s. The exoplanet page reads both shapes (deployed before the change). Cron jobs now call the new functions.

## Round 57 (2026-12-25): dark sky places

`/dark-sky-places`: 283 certified International Dark Sky Places (144 parks, 27 reserves, 24 sanctuaries, 67 communities, 21 urban night sky places) from DarkSky International's public listing (its WordPress `darksky_place` data, read 25 Dec), excluding approved lodgings and resorts. Coordinates from OpenStreetMap Nominatim (one request a second, identified user agent), then checked: 27 wrong or missing matches fixed by hand from DarkSky's own descriptions (e.g. ARTIS Amsterdam, Great Barrier not Little Barrier, Elan Valley, Cranborne Chase, Rockport State Park in Utah, Stacy Park in Olivette), every point inside its country's bounds, 47 large areas marked approximate. Data in `web/src/data/dark-sky-places.json`; refresh by hand when DarkSky adds places. 79 of 80 tools live; meteorite landings still needs NASA's file.

## Round 58 (2026-12-25): live check in a real browser

Loaded all 146 linked pages, the Spanish pages and sample city, constellation, eclipse and earthquake pages on the live site in Chrome with real data, and exercised the interactive tools (satellite search, rover and Webb images, ISS transits, tornado and hail history, exoplanet search, the six server-copy tools). Two real bugs, both missed by the stand-in server:
- `/did-you-feel-it`: the worldwide list asked USGS for `orderby=felt`, which it rejects (HTTP 400) and which blanked the page. Now fetched by time and sorted by felt reports in the page; a failure there no longer hides the local results. The stand-in server now rejects sort orders USGS does not accept.
- `/light-pollution`: tile URLs repeated `wmts/epsg3857/best` (already part of `GIBS_BASE`), so every night-lights tile was HTTP 400. Fixed; the stand-in now rejects the doubled path.
Checks: 167 unit tests, 139 click-through steps, 588 pages.

## Round 59 (2026-12-26): four new pages, three widgets, eclipse and meteor alerts

- `/global-temperature`: NOAA NCEI Climate at a Glance global land and ocean series (1850 on, CORS open). Year-to-date headline against the 1850–1900 average (on NOAA's 1901–2000 scale), a yearly bar chart with the pre-industrial line, and the ten warmest years.
- `/yellowstone`: the volcano's official alert level from USGS HANS (vnum 325010), every earthquake in the park box in the last 30 days from the USGS catalog, on a map with the latest list. Old Faithful links to the Park Service's geyser predictions (GeyserTimes left out: terms could not be checked).
- `/snow-depth`: NOAA NOHRSC snow analysis (SNODAS) depth and water content at a point in the lower 48, with the national map layer.
- `/smoke-forecast`: NOAA NWS surface smoke guidance, 48 hourly values at a point in EPA PM2.5 categories (2024 breakpoints; smoke only, so a lower bound), with a slider (not 48 tiny buttons, which failed the touch-target check on phones) to pick the hour on the map.
- Widgets: sunrise and sunset, next solar eclipse, next meteor shower, added to `/widgets` and `/embed/*` (computed in the browser, no feed).
- Phone alerts: a new "Eclipses and meteor showers" option. `ops.sky_events` holds 34 events to the end of 2029 (13 eclipses with a 3° visibility grid: solar where at least 10% of the Sun is covered, lunar where the Moon is up during the umbral phase; penumbral lunar eclipses left out; 21 peaks of the seven main showers), built by `npx tsx tools/build-sky-events.ts 2029`. `ops_alerts_due()` returns them as kind `sky`, once each, only where visible and only between 8 a.m. and 9 p.m. local sun time, so the `send-alerts` function did not change. Rerun the script and load `supabase/seed/sky_events.sql` before the end of 2029. Migration `20261226000300_sky_alerts.sql` applied.
- Email alerts are not built: they need an email-sending account (for example Resend: an API key and a verified sending domain, which needs the site's own domain first).
- Stand-in server: routes for the four new sources, Yellowstone added to the volcano list.
Checks: 172 unit tests, 144 click-through steps, 592 pages with no broken links, accessibility scan clean in dark and light.
Live check in Chrome after deploy found three issues, fixed in the follow-up: NCEI answers 404 for a range ending in a year that has not started (the page asked for next year; now this year, then last year); NOHRSC's water-content layer is in millimetres, not metres (the "water it holds" line was missing); the smoke list started at the forecast run's first hour, in the past (now from the current hour). The stand-in server now copies the first two behaviours.

## Round 60 (2026-12-26): translation foundation (branch i18n-foundation, not merged)

Built on a branch, nothing published. One table of translations (`web/src/i18n/twins.ts`) now drives hreflang, sitemap alternates (xhtml:link), og:locale, the new header language switch (EN · ES · PT) and the "English version" link. Text lives in typed message files per language, so a missing translation fails the build; dates, times and numbers follow the page's language. First translated pages: every eclipse page in Spanish and Brazilian Portuguese (/es/eclipses/<date>, /pt/eclipses/<date>), a Portuguese home and eclipse list, with Rio de Janeiro, Porto Alegre and Montevideo added to the eclipse cities and Rio, Buenos Aires, Santiago, Bogotá, Lima, Madrid and Lisbon added to the place presets. New checks: `src/i18n/i18n.test.ts` and `tools/check-i18n-html.mjs` (runs in every build, reads the built HTML). See docs/translations.md, including the texts that need native review.
Checks: 179 unit tests, 145 click-through steps, 644 pages with no broken links, accessibility clean on the translated pages in both themes, 57 translated pages pass the HTML check.

## Round 61 (2026-12-26): German and French, page markup, month by month

- German (/de, /de/finsternisse/<date>) and French (/fr, /fr/eclipses/<date>) versions of every eclipse page, with home and list pages shared by Portuguese, German and French (`pages/intl/`, text in `i18n/messages/hub.ts`). Notes written for each audience from the site's own calculations: the 6 Feb 2027 ring of fire over Lomé and Cotonou (over 5 minutes), totality in Tangier on 2 Aug 2027, partial coverage for German, Austrian, Swiss, French and Belgian cities. Munich, Vienna, Algiers, Abidjan and Lomé added to the eclipse cities; Brussels, Berlin, Vienna, Zurich and Montreal to the place presets. German genitives and French "au Caire" handled by phrasing; dates on the 1st read "1er" in French.
- Eclipse pages carry WebPage structured data (what the page is about, language, date). Not Event markup: Google's event results are only for bookable events at a venue.
- Month by month (/month/YYYY-MM, last 12 months, this one and the next; /month shows the current month with its dated page as canonical): global sky events, the month's M6+ earthquakes from USGS, and NOAA's global temperature with its rank among the same month. In the Space menu under Tonight's sky.
Checks: 183 unit tests, 147 click-through steps, 713 pages with no broken links, 111 translated pages pass the HTML check, accessibility clean.

## Round 62 (2026-12-26): translated page furniture; widget outreach kit

- Translated pages (es, pt, de, fr) now have their own header menu listing the pages that exist in that language plus "full site in English", no English search box, and a translated footer (disclaimer, appearance control, page list, data-credit heading; source names stay in English, marked lang="en"). The theme toggle and install button speak the page's language. Every translated fixed page must have a menu label (test).
- Widget outreach kit drafted as a Claude Doc (https://claude.ai/artifact/M23qYtKr5CFcS1ybRzf9kP): who to contact (Night Sky Network clubs, Astronomical League, UK Federation of Astronomical Societies, planetarium associations, Spanish, French-speaking and German-speaking clubs, newsrooms, teachers), four message drafts, timing around the 6 Feb and 2 Aug 2027 eclipses. Nothing sent; needs the domain, the site public, and translated widgets first.
Checks: 184 unit tests, 148 click-through steps, 713 pages with no broken links, accessibility clean.

## Round 63 (2026-12-26): widgets in five languages

All six widgets take ?lang=es|pt|de|fr (text in `i18n/messages/widgets.ts`, including Moon phase and meteor shower names), use local number, date and time formats, set the widget's language, and link back to the translated page where one exists (eclipse pages in every language; Spanish Moon and earthquake pages). The widgets page has a Language choice that adds the parameter to the copied code. The site address in embed code now comes from one setting, `PUBLIC_SITE_URL` in `web/src/lib/config.ts` (or VITE_PUBLIC_SITE_URL), so moving to the new domain is one change. Shower and phase names are on the native-review list.
Checks: 184 unit tests, 149 click-through steps, 713 pages, accessibility clean on the translated widgets.

## Round 64 (2026-12-26): meteor showers in four more languages

The meteor showers page now reads its text for the page's language: /es/lluvias-de-estrellas, /pt/chuvas-de-meteoros, /de/sternschnuppen, /fr/etoiles-filantes (addresses chosen for what people search). Shower and parent-body names translated (`i18n/messages/meteors.ts`), shared with the widgets; hemisphere notes, how-to-watch tips and the calendar table in every language; local date and time formats; each language's menu lists the page. Test checks: no English left in translated text (organisation names allowed), all 10 showers and 9 parent bodies named.
Checks: 184 unit tests, 150 click-through steps, 717 pages with no broken links, 115 translated pages pass the HTML check, accessibility clean.

## Round 65 (2026-12-26): Moon pages in Portuguese, German and French

/pt/fases-da-lua, /de/mondphasen and /fr/phases-de-la-lune (addresses chosen for "fase da lua hoje", "Mondphase heute", "phase de la lune aujourd'hui"): today's phase and how much is lit, the next 13 full Moons with supermoons and lunar eclipses, and why the Moon changes, with the Southern Hemisphere note leading for Brazil. Shared page `pages/intl/IntlMoonPage.tsx`, text in `i18n/messages/moon.ts`; twins with /full-moons and /es/luna, so the language switch moves between all five.
Checks: 184 unit tests, 151 click-through steps, 720 pages with no broken links, translated pages pass the HTML check, accessibility clean.

## Round 66 (2026-12-26): aurora pages; translated menus fit

- Aurora forecast in Spanish, Portuguese, German and French (/es/auroras, /pt/auroras, /de/polarlicht, /fr/aurores), paired with /space-weather: NOAA's aurora chance for your place, the latest Kp with NOAA's three-day peak, what Kp means for that audience (northern Germany, northern France; for Brazil, that auroras are essentially never visible there), and viewing tips. Text in `i18n/messages/aurora.ts`. Aurora widgets in those languages now link here.
- Translated menus grew past the header width (Spanish has seven pages), so the translated desktop menu shows from 1280 px and the Menu button below that; "full site in English" moved to the footer and the Menu panel (the EN switch also leads there).
Checks: 184 unit tests, 152 click-through steps, 724 pages with no broken links, translated pages pass the HTML check, accessibility clean.

## Round 67 (2026-12-26): earthquakes in Portuguese, German and French

/pt/terremotos, /de/erdbeben and /fr/seismes: every M4.5+ earthquake of the last day or week from USGS, the count and the strongest, USGS place descriptions turned into each language ("12 km SSW von …", "à 30 km O de …"), local number and time formats, and a short guide to magnitude ending with "follow civil protection advice". Shared page `pages/intl/IntlEarthquakesPage.tsx`, text in `i18n/messages/quakes.ts`; twins with /earthquakes and /es/terremotos.
Checks: 185 unit tests, 153 click-through steps, 727 pages with no broken links, translated pages pass the HTML check, accessibility clean.

## Round 68 (2026-12-26): language homes list every page

The Portuguese, German and French homes now list all five translated pages with a line each (earthquakes, Moon, eclipses, meteor showers, aurora), and the Spanish home adds meteor showers and aurora; home descriptions for search updated to match. A test fails if a language's menu has a page its home does not list.
Checks: 186 unit tests, 154 click-through steps, 727 pages with no broken links.

## Round 69 (2026-12-26): sunrise and sunset in four more languages

/es/amanecer-y-atardecer, /pt/nascer-e-por-do-sol, /de/sonnenaufgang and /fr/lever-et-coucher-du-soleil: the monthly sunrise and sunset table (first and last light, solar noon, day length and its change) in each language with local 24-hour times and month names; the month buttons are translated too (MonthNav takes labels and a locale). Listed on each language home; menu label kept short ("Sol", "Sonne", "Soleil") so the Spanish menu, now eight pages, still fits at 1280 px.
Checks: 186 unit tests, 155 click-through steps, 731 pages with no broken links, translated pages pass the HTML check, accessibility clean.

## Round 70 (2026-12-26): Moon calendar in four more languages; More menu

/es/calendario-lunar, /pt/calendario-lunar, /de/mondkalender and /fr/calendrier-lunaire: the monthly Moon calendar with the day's phase and exact quarter times, weekday names in each language and weeks starting on Monday (Spanish, German, French) or Sunday (Brazil). Translated menus now show five pages and put the rest under "More" (Más, Mais, Mehr, Plus), so they keep fitting as pages are added.
Checks: 186 unit tests, 156 click-through steps, 735 pages with no broken links, translated pages pass the HTML check, accessibility clean.

## Round 71 (2026-12-26): month by month in four more languages

/es/mes/2026-12, /pt/mes/…, /de/monat/…, /fr/mois/…: the monthly page on Earth and in the sky, for the same 14 months as English (last 12, this one and the next). Sky events now carry their facts (planet, shower, eclipse type, season), so each language words them itself; solstice lines name both hemispheres. Strongest earthquakes use translated place descriptions; links go to the page in the same language where one exists, and are marked "(in English)" otherwise. Each language home links to this month's page.
Checks: 187 unit tests, 157 click-through steps, 791 pages with no broken links, translated pages pass the HTML check, accessibility clean.

## Round 72 (2026-12-26): hurricanes in French, for the Antilles

/fr/ouragans: active tropical storms from the NHC (category, wind in km/h, pressure, movement, position, NHC advisory link), with the season and Saffir-Simpson categories explained. The safety line sends readers to the prefecture and to Météo-France Antilles-Guyane's vigilance page, which runs vigilance and cyclone alerts there. Linked both ways with /hurricanes and /es/huracanes. Safety texts added to docs/native-review.md (now 14 texts).
Checks: 187 unit tests, 158 click-through steps, 792 pages with no broken links, 190 translated pages pass the HTML check, accessibility clean.

## Round 73 (2026-12-26): privacy, terms and about; schema markup

- /privacy, /terms, /about (English), written from what the code does: no accounts, ads or tracking; location stays on the device except for alerts (rounded to about 1 km, deleted when alerts are turned off); settings in browser storage; providers and hosts see IP addresses. Terms: not an official warning service, no warranty, data credits, widget use. Linked from the English footer and, marked "in English", from every translated footer. A contact line appears once VITE_CONTACT_EMAIL is set (needs a mailbox on the domain). Not legal advice: have a lawyer read them before any monetization.
- Structured data rebuilt as one schema.org @graph per page: WebPage (AboutPage, CollectionPage where fitting) with language, share image and BreadcrumbList on every page; Organization with logo and WebSite on the home page; Place with coordinates on city pages. Deliberately no Event, FAQPage, HowTo, SearchAction, review or Dataset markup. New build check tools/check-schema.mjs validates all 794 pages (breadcrumb links must be real pages, URL = canonical, inLanguage = html lang). It caught and fixed missing breadcrumb parents on the translated month pages.
Checks: 187 unit tests, 159 click-through steps, 795 pages with no broken links, translated pages and structured data checks pass, accessibility clean.

## Round 74 (2026-12-26): languages go public one at a time

New `SITE_LANGS` setting (default `en`): when the site goes public, only the listed languages are indexable. The others stay online but are noindex, out of the sitemap and out of hreflang, and no public page points search engines at them; the HTML check fails the build otherwise. Tested in three modes (en; en,es; all five). Launch steps written in docs/09-deploying.md, "Going public".

## Round 75 (2026-12-26): real 404s and security headers

- Unknown addresses now return a real 404 (dist/404.html, noindex) instead of the app shell with status 200, which search engines treat as "soft 404s". Only the dynamic routes are rewritten to the app shell: /embed/*, /earthquakes/:id, eclipse dates and month pages in every language. The not-found page adds noindex when an unknown ID reaches it through the shell. Trailing slashes redirect to the address without one.
- Headers on every page: Referrer-Policy strict-origin-when-cross-origin, X-Content-Type-Options nosniff, Permissions-Policy (location for this site only; camera, microphone, payment and USB off). Pages cannot be framed by other sites (frame-ancestors 'self', X-Frame-Options SAMEORIGIN), except /embed/*, which the widgets need. HSTS was already on (Vercel).

## Round 76 (2026-12-26): faster on phones

Lighthouse, simulated mid-range phone on slow 4G, before → after:
- Largest content paint: 2.9–3.3 s → 2.2 s on every page tested (Google's "good" is under 2.5 s). The stylesheet (11 KB compressed) is now inlined in each page and the two text fonts are preloaded, so the first paint no longer waits for them.
- Main-thread blocking: home 1.38 s → 0.82 s, eclipse page 2.77 s → 1.9 s, London 1.22 s → 1.06 s. The first client render runs as a React transition, in short slices, with the prerendered page staying on screen until it is ready.
- Layout shift on /earthquakes: 0.14 → 0 ("Is today normal?" box holds its place while loading).
- Scores: performance 65 → 75–94; accessibility and best practices 100; SEO 100 once indexing is on (its only failure now is the deliberate noindex).
Left for later: the remaining main-thread time is the full client render over prerendered HTML. Real hydration (hydrateRoot) would remove most of it, but needs every time-dependent value to match between build and visit; worth a dedicated pass after launch.

## Round 77 (2026-12-26): launch-day tools

- `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION`: ownership tags on the home page for Search Console and Bing Webmaster Tools (values sanitised; tested).
- `tools/launch-check.mjs https://<domain> --langs en`: about 50 outside checks of the live site on launch day (indexable pages, canonicals and sitemap on the domain, hidden languages noindex, 404s, trailing-slash and vercel.app redirects, security headers, structured data, share image).
- docs/09-deploying.md "Going public" now lists all eight steps in order.

## Round 78 (2026-12-26): hydration tried and held back; install button fix

- Tried React hydration (hydrateRoot) to cut the remaining main-thread time. New tool tools/check-hydration.mjs compares, for one page of every type (186 pages), the final page after hydration with a full client render, clock frozen. After masking harmless differences (React ids, style formatting, text separators, select state), 138 matched, but the rest showed why it is not safe yet: React 18 keeps build-time attribute values where only an attribute differs. Seen: an image that never fades in on /space-weather (its load event fires before hydration), the day/night map's label and drawing from build time until the next minute tick, and positions on sky and sun pages. Pages that depend on the date at day level (today's cell in the Moon calendar, say) would stay on the build day's value. Kept the transition render (round 76). Doing it properly means rendering the first pass with the build's clock and then updating; planned after launch.
- Install button: the browser's one-time "can be installed" signal is now caught as soon as the page starts, so the button no longer misses it when the page renders late.

## Round 79 (2026-12-26): city pages in four more languages

/es/ciudades, /pt/cidades, /de/staedte, /fr/villes and one page per city in each (1,340 new pages): sunrise, sunset, the Moon, aurora now, day length through the year, solstices and the next eclipses, all in the page's language. City names are the ones people search for in each language (Londres, Peking, Le Caire; web/src/i18n/cityNames.ts, in docs/native-review.md for checking); country names from the browser's own translations. The city search ignores accents and accepts English names ("bogota", "Mexico City"). Portuguese and French put the city name first, since some cities take an article there. Links go to the page in the same language where it exists, marked "(in English)" otherwise. Nur-Sultan now shows as Astana, its official name since 2022.
Checks: 187 unit tests, 160 click-through steps, 2,135 pages with no broken links, 1,530 translated pages pass the HTML check, structured data valid on 2,134 pages, accessibility clean. Build time 3 minutes.

## Round 80 (2026-12-26): constellations in four more languages

/es/constelaciones, /pt/constelacoes, /de/sternbilder, /fr/constellations and one page per constellation in each (356 new pages): the star chart, best evening month, latitudes it can be seen from and its brightest stars. Each constellation goes by its usual name in the language (Osa Mayor, Ursa Maior, Großer Bär, Grande Ourse), with the IAU Latin name alongside; the 88 names are in web/src/i18n/constellationNames.ts and docs/native-review.md for checking. Sentences say "the constellation" instead of repeating the name, so no article or gender has to agree with it; French elides "d’octobre".
Checks: 187 unit tests, 161 click-through steps, 2,491 pages with no broken links, 1,886 translated pages pass the HTML check, structured data valid on 2,490 pages, accessibility clean.

## Round 81 (2026-12-26): privacy, terms and about in four more languages

/es/privacidad, /es/condiciones, /es/acerca-de; /pt/privacidade, /pt/termos-de-uso, /pt/sobre; /de/datenschutz, /de/nutzungsbedingungen, /de/ueber-uns; /fr/confidentialite, /fr/conditions-utilisation, /fr/a-propos. All three pages now render from one text file per language (web/src/i18n/messages/legal.ts), so the English and the translations cannot drift apart in structure. Each translation says the English version applies where they differ, with a link to it. Every translated footer links to its own language's three pages. Listed in docs/native-review.md for a native speaker and a lawyer.
Checks: 187 unit tests, 161 click-through steps, 2,503 pages with no broken links, translated pages and structured data checks pass, accessibility clean.

## Round 82 (2026-12-27): 2 August 2027 eclipse hub, in five languages

/eclipse-2027 (and /es/eclipse-2027, /pt/eclipse-2027, /de/sonnenfinsternis-2027, /fr/eclipse-2027): 25 places inside the path from Cádiz to Bosaso with local time and length of totality (calculated; Luxor 6 min 25 s against NASA's 6 min 23 s, checked in a unit test), and how often the sky was mostly clear (30% cloud or less) at that moment on 26 July to 9 August, 1996-2025: 450 mornings per place from ERA5 via Open-Meteo, precomputed once into web/src/data/eclipse-2027-clouds.json. Sortable by path, length or clear sky. Upper Egypt: 95-98% clear and the longest totality; southern Spain and northern Morocco 69-83%; Yemen's highlands 1-6%. Cautions on midday heat and on government travel advice (Libya, Yemen, Somalia); the reviewed eclipse safety texts; climate-not-forecast note. Linked from the eclipse's own page and the Space menu. Open-Meteo terms checked: allowed for this non-commercial site (catalog updated).
Checks: 191 unit tests, 162 click-through steps, 2,508 pages with no broken links, translated pages and structured data pass, accessibility clean (the scrolling table is keyboard-reachable).

## Round 83 (2026-12-27): frost dates worldwide and in four more languages

/frost-dates keeps NOAA's station normals for the US; anywhere else it now shows dates worked out from 30 years (1996-2025) of daily lows from ERA5 via Open-Meteo, fetched from the visitor's browser. New: /es/heladas, /pt/geadas, /de/frosttermine, /fr/gelees. Last spring frost (median and 1-in-10 late), first autumn frost (median and 1-in-10 early), frost-free season, a planting date, a frost (0 °C) or hard-freeze (−2 °C) switch, and clear messages where frost is rare, absent or possible all year. Works in both hemispheres (seasons from midwinter to midwinter). Caveats on the 25 km grid, ground frost and "not a forecast". Calculation in packages/core/src/climate/frost.ts with unit tests; mock archive endpoint for offline tests.
Checks: 191 web + 4 new core unit tests, 163 click-through steps, 2,512 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 84 (2026-12-27): support without ads; safe eclipse glasses; clock changes worldwide

- Support: /support (and /es/apoyar, /pt/apoiar, /de/unterstuetzen, /fr/soutenir) and a footer link appear only when `VITE_TIP_URL` is set to the owner's tip page; affiliate links come from web/src/data/affiliate.json (empty) with a commission disclosure and rel="sponsored". Ads are documented as not supported without consent banner, legal rewrite and Open-Meteo's paid plan (docs/09-deploying.md).
- Eclipse pages and the 2027 hub point to the AAS list of safe solar viewers (eclipse.aas.org/resources/solar-filters), in five languages; text added to the native review pack.
- Clock changes: /daylight-saving-time, /es/cambio-de-hora, /pt/horario-de-verao, /de/zeitumstellung, /fr/changement-heure. Every country, this year and next, from the tz rules in the visitor's browser (packages/core/src/time/dst.ts, tested against the EU, US, Australian, Japanese and Brazilian rules); zones with the same changes grouped; countdown when a change is near; the visitor's own country chosen from their time zone. Country zones from countries-and-timezones (MIT), stored in web/src/data/country-zones.json.
Checks: 194 unit tests (plus 8 in core), 165 click-through steps, 2,522 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 85 (2026-12-27): pollen forecast for Europe, in five languages

/pollen, /es/polen, /pt/polen, /de/pollenflug, /fr/pollens: the next four days for alder, birch, olive, grass, mugwort and ragweed anywhere in the CAMS European domain (30–72° N, 25° W–45° E), from the CAMS European air quality ensemble via Open-Meteo. Levels use the EAACI thresholds the EU's Climate-ADAPT pollen viewer uses (season ≥10 grains/m³ and peak ≥100 for trees and mugwort; ≥3 and ≥50 for grass and ragweed), on the highest hour of each day. Outside Europe the page says plainly that there is no free, openly licensed pollen forecast yet; off-season it says no pollen is expected. Logic in web/src/lib/pollen.ts with unit tests; mock endpoint for offline tests.
Checks: 197 unit tests, 166 click-through steps, 2,527 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 86 (2026-12-27): how my climate has changed, in five languages

/how-has-my-climate-changed, /es/cambio-climatico-local, /pt/mudanca-climatica-local, /de/klimawandel-vor-ort, /fr/climat-local: for any place, the last 10 years (2016-2025) against 1951-1980 in °C and °F, the trend per decade since 1950, warming stripes for every year since 1950, and hot days (≥30 °C) and frost nights (≤0 °C) per year by decade, from ERA5 daily highs and lows via Open-Meteo (fetched from the visitor's browser). Context: world about 1.2 °C warmer than the late 1800s over the last decade; one place varies year to year. Calculation in packages/core/src/climate/trend.ts with unit tests (recovers a known trend).
Checks: 194 web + 15 core unit tests, 167 click-through steps, 2,532 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 87 (2026-12-27): natural hazard risk for US places, in five languages

/natural-hazard-risk, /es/riesgo-desastres-naturales, /pt/risco-desastres-naturais, /de/naturgefahren-usa, /fr/risques-naturels-usa: FEMA's National Risk Index (December 2025 release) for the census tract under any US place. Overall rating and national percentile, then the 18 hazards (earthquake, inland and coastal flooding, tornado, hurricane, wildfire, heat and cold waves and more) sorted by score, with the unrated ones listed apart. Explains what the ratings measure and says plainly that it is a planning index, not a warning. Public-domain data, queried from the visitor's browser; added to the provider catalog. Parsing in web/src/lib/hazardRisk.ts with unit tests.
Checks: 196 web + 274 core unit tests, 168 click-through steps (incl. a place outside the US), 2,537 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 88 (2026-12-27): sunset forecast, in five languages

/sunset-forecast, /es/prevision-atardecer, /pt/previsao-por-do-sol, /de/sonnenuntergang-vorhersage, /fr/prevision-coucher-soleil: for the next seven evenings, how colorful the sunset is likely to be (poor, fair, good, great), from Open-Meteo's low, middle and high cloud and rain forecast at the sunset hour, with the reason and cloud cover shown. The rule is stated on the page and labelled a rule of thumb (it cannot see the western horizon, dust or smoke). Polar day and night handled. Rule in web/src/lib/sunsetQuality.ts with unit tests; Open-Meteo forecast API address in config (VITE_OPEN_METEO_FORECAST_BASE), checked live.
Checks: 198 web unit tests, 169 click-through steps, 2,542 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 89 (2026-12-27): moonrise and moonset, in five languages

/moonrise-moonset, /es/salida-y-puesta-de-la-luna, /pt/nascer-e-por-da-lua, /de/mondaufgang, /fr/lever-et-coucher-de-la-lune: for any place and month, moonrise and moonset each day with the compass direction (localised letters, e.g. O for west in Spanish, L for east in Portuguese), the phase and the share lit, today's times highlighted, and days with no rise or set marked. Calculated in the browser with Astronomy Engine (web/src/lib/moonTimes.ts, unit tests check one rise and set a day, inside each local day, rising in the east). Existing full-moon and moon-calendar pages already cover supermoons and named moons, so idea #9 folds into those.
Checks: 200 web unit tests, 170 click-through steps, 2,547 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 90 (2026-12-27): what's that bright light in the sky, in five languages

/whats-that-light, /es/que-es-esa-luz-en-el-cielo, /pt/que-luz-e-essa-no-ceu, /de/was-ist-das-licht-am-himmel, /fr/quelle-est-cette-lumiere-dans-le-ciel: the Moon, the five naked-eye planets and the 21 brightest stars above the visitor's horizon, brightest first, filtered by the direction they are looking (eight compass points, ±35°) and for now or up to three hours ahead. Each entry gives direction, height, magnitude, star colour and a link to its constellation page, with identifying tips for the Moon and planets, a day/twilight/dark note, and a "not on the list?" section (satellites, aircraft, Starlink trains) linking to the ISS page. Calculated in the browser with Astronomy Engine (web/src/lib/brightLights.ts, unit tests: Sirius peaks near 22° from London, Acrux never rises there, list sorted by brightness, direction matching).
Checks: 203 web unit tests, 171 click-through steps, 2,552 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 91 (2026-12-27): sea temperature and waves, in five languages

/sea-temperature, /es/temperatura-del-mar, /pt/temperatura-do-mar, /de/wassertemperatur-meer, /fr/temperature-de-la-mer: water temperature now at any coast (°C and °F) with how it feels for a swim, current waves (height, direction they come from, period) and a seven-day table, from the Open-Meteo marine API (nearest sea grid cell; says how far offshore it is, and says plainly when a place has no sea). A "before you swim" note says these are open-sea values, not a beach safety report. The ranked idea list is now kept in docs/ideas.md (the original lived only in chat).
Checks: 206 web unit tests, 172 click-through steps, 2,557 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 92 (2026-12-27): laundry drying forecast, in five languages

/laundry-drying-forecast, /es/tender-la-ropa, /pt/secar-roupa-no-varal, /de/waesche-trocknen-wetter, /fr/secher-le-linge-dehors: for the next seven days, whether to hang washing outside (keep it indoors, poor, fair, good, great), the best dry daytime hours, and the temperature, humidity and wind in that window. Rated from the longest daytime stretch (8 am to 7 pm) without rain or a 50% chance of it, using the vapour pressure deficit and wind from Open-Meteo; the rule is explained on the page. Rule in web/src/lib/laundry.ts with unit tests.
Checks: 209 web unit tests, 173 click-through steps, 2,562 pages with no broken links, translated pages and structured data pass, accessibility clean (the "great" badge green was darkened for contrast).

## Round 93 (2026-12-27): feels-like temperature calculator, in five languages

/feels-like-temperature, /es/sensacion-termica, /pt/sensacao-termica, /de/gefuehlte-temperatur, /fr/temperature-ressentie: enter temperature, wind and humidity (°C and km/h or °F and mph, converting the inputs when switched) to get the wind chill (NWS/Environment Canada 2001 formula, at 10 °C or colder with wind over 4.8 km/h) or heat index (NWS Rothfusz regression with its adjustments, from 27 °C), with NWS heat bands and Environment Canada frostbite times. Says plainly when neither applies, and refuses values outside -60 to 50 °C. Formulas in web/src/lib/feelsLike.ts, tested against the NWS charts (0 °F at 15 mph is -19 °F; 90 °F at 70% is 106 °F).
Checks: 212 web unit tests, 174 click-through steps, 2,567 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 94 (2026-12-27): how far away is the storm, in five languages

/thunder-distance, /es/distancia-de-una-tormenta, /pt/distancia-do-trovao, /de/gewitter-entfernung, /fr/distance-orage: tap once at the flash and again at the thunder (or type the seconds) to get the distance to the strike in km and miles, using the speed of sound for the air temperature, with a NWS-based safety message (under 10 s very close, up to 30 s within striking distance) and "when thunder roars, go indoors" plus the 30-minute rule. Math in web/src/lib/thunder.ts with unit tests.
Checks: 214 web unit tests, 175 click-through steps, 2,572 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 95 (2026-12-27): rainbow forecast, in five languages

/rainbow-forecast, /es/prevision-arcoiris, /pt/previsao-arco-iris, /de/regenbogen-vorhersage, /fr/prevision-arc-en-ciel: the spells in the next seven days when a rainbow is possible (sun 2-42° up, direct sunshine of at least 120 W/m² where you are, under 1 mm of rain there, and showers or a 30% shower chance around), marked "good chance" when showers are likely and more than light, with which way to look (opposite the sun). The page explains the 42° geometry and says plainly the forecast cannot know the showers are on the far side. Rule in web/src/lib/rainbow.ts with unit tests (no midday or night hours at London in April; no sun or a downpour means no rainbow).
Checks: 217 web unit tests, 176 click-through steps, 2,577 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 96 (2026-12-27): white Christmas odds (snow on any date), in five languages

/white-christmas-odds, /es/probabilidad-de-nieve-en-navidad, /pt/chance-de-neve-no-natal, /de/weisse-weihnachten-wahrscheinlichkeit, /fr/noel-blanc-probabilite: for any place and date (Christmas by default, ?date=MM-DD), in how many of the last 30 years (1996-2025) there was 2.5 cm or more of snow on the ground at 7 am (the NWS white Christmas test) and how often snow fell that day, the most recent white year, and a year-by-year table. ERA5-Land via the Open-Meteo archive, one small request per year, four at a time; the page notes that ERA5-Land tends to overestimate snow depth. Logic in web/src/lib/snowChance.ts with unit tests. The archive call (hourly snow_depth, daily snowfall_sum, models=era5_land) was checked live after deploy.
Checks: 220 web unit tests, 177 click-through steps, 2,582 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 97 (2026-12-27): best time to visit, in five languages

/best-time-to-visit, /es/mejor-epoca-para-viajar, /pt/melhor-epoca-para-viajar, /de/beste-reisezeit, /fr/meilleure-periode-pour-partir: for any place, the months with the most pleasant weather and a month-by-month table (average high and low, rainy days with 1 mm or more, sunshine hours a day, score out of 10), from ERA5 daily data for 2016-2025 in one archive request. A switch picks mild (highs 18-26 °C) or warm (24-32 °C) taste. The scoring rule is on the page, with a note that prices, crowds and hurricane or monsoon seasons matter too. Logic in web/src/lib/bestMonth.ts with unit tests.
Checks: 222 web unit tests, 178 click-through steps, 2,587 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 98 (2026-12-28): worldwide weather forecast, in five languages

/world-weather, /es/el-tiempo, /pt/previsao-do-tempo, /de/wetter, /fr/meteo: the weather now (temperature, feels like, humidity, wind and gusts with direction), the next 24 hours and seven days (sky, high and low, rain amount and chance, wind, UV) for any place on Earth, from the Open-Meteo forecast API, with WMO weather codes turned into plain words in each language. This is the translated weather page: the existing /weather page uses the US National Weather Service (English text, US only), so rather than translate it, the US page now links outside-US visitors to the worldwide forecast and the worldwide page links US places back to the NWS forecast. Parsing in web/src/lib/worldWeather.ts with unit tests.
Checks: 224 web unit tests, 179 click-through steps, 2,592 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 99 (2026-12-28): worldwide air quality, in five languages

/world-air-quality, /es/calidad-del-aire, /pt/qualidade-do-ar, /de/luftqualitaet, /fr/qualite-de-l-air: the US AQI now with its EPA category and health advice, the European index and level, the pollutant concentrations (PM2.5, PM10, ozone, NO₂, SO₂, CO) and each of the next four days' worst hour, for any place, from the Open-Meteo air quality API (CAMS). The page says these are model values, not a nearby monitor. As with the weather, the US AirNow page is not translated (US-only monitors, English alerts): it now points to the worldwide page when no monitor is near, and the worldwide page links US places back to AirNow. Logic in web/src/lib/worldAir.ts with unit tests.
Checks: 226 web unit tests, 180 click-through steps, 2,597 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 100 (2026-12-28): worldwide tide estimate, in five languages; translated More menu scrolls

/world-tides, /es/mareas, /pt/tabua-de-mares, /de/gezeiten, /fr/horaires-des-marees: estimated high and low tides (time and height) for the next three days at any coast, whether the water is rising or falling now, and a 72-hour curve, from the Open-Meteo marine API's hourly sea level (tide plus surge, relative to mean sea level), with turns refined by a parabola through the hours around each one. A prominent "not for navigation" notice explains that harbours can differ by an hour and a metre and that real tables use chart datum. Small-tide coasts say so; inland places get a plain message. The NOAA tides page now points non-US coasts here, and US places here link back to NOAA. Logic in web/src/lib/worldTides.ts with unit tests (finds a 12.42-hour tide's turns to the hour and its 4 m range).
Fix: the translated header's More menu had grown taller than the screen, so lower links could not be clicked; it now scrolls (max 70% of the viewport).
Checks: 228 web unit tests, 181 click-through steps, 2,602 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 101 (2026-12-28): search-results audit begins; sunrise and sunset upgraded

New standard from the owner: every page must be the most helpful result for its search. docs/serp-audit.md logs each page's check against the current top results and its verdict. First page: sunrise and sunset, in all five languages. Added a Today box (sunrise and sunset with compass direction and degrees, day length and change from yesterday, the year's shortest and longest day, the next equinox or solstice), the direction of each sunrise and sunset in the month table, an "all twilight times" switch (astronomical and nautical dawn and dusk, noon Sun height), a day-length chart for the year, a twilight explanation, and fuller descriptions. Helpers in web/src/lib/sunExtras.ts with unit tests (June sunrise north of east at London, noon height about 62° at the solstice). Tides recorded as behind (model estimate versus harmonic port predictions); German du/Sie mix noted for the reviewer.
Checks: 230 web unit tests, 182 click-through steps, 2,602 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 102 (2026-12-28): moon phase today, in five languages (audit)

/moon-phase-today, /es/fase-lunar-hoy, /pt/fase-da-lua-hoje, /de/mondphase-heute, /fr/phase-de-la-lune-aujourdhui: a page for one of the biggest sky searches, which the site lacked. Tonight's Moon drawn for the visitor's hemisphere, phase, share lit, age, waxing or waning, next full and new Moon with days to go, moonrise and moonset today and tomorrow with direction, distance compared with average, the next four phases, and why phases happen. Audit entry in docs/serp-audit.md.
Checks: 230 web unit tests, 183 click-through steps, 2,607 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 103 (2026-12-28): aurora pages gain tonight's viewing conditions, five languages (audit)

New AuroraTonight block on /space-weather and the four translated aurora pages: when it is fully dark tonight (astronomical, else nautical, else "not dark enough"), cloud cover in those hours from Open-Meteo and the clearest hour, the Moon's brightness, and a verdict combining OVATION chance, darkness and cloud. Logic in web/src/lib/darkSky.ts with unit tests (London in December gets dark near 18:00 UTC, Tromsø in June never does). The moon calendar now links to moon phase today.
Checks: 232 web unit tests, 184 click-through steps, 2,607 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 104 (2026-12-28): country pages; city URLs move under their country

For the internal linking rules (owner, 28 Dec): each city now sits under a country page, so no parent has hundreds of children. New pages in all five languages, one per country with city pages (151 × 5 = 755): /cities/united-states, /es/ciudades/japan, /de/staedte/germany … each lists its cities with today's sunrise, sunset and day length in each city's own time zone, tonight's Moon, and links to every other country. City URLs change from /cities/london to /cities/united-kingdom/london (and the same under /es/ciudades, /pt/cidades, /de/staedte, /fr/villes); a city under the wrong country shows not found. Country slugs come from the English name and are the same in every language (a few tidied: hong-kong, macao, myanmar, dr-congo). No redirects: the site has never been public. The cities list now links each country heading to its page; breadcrumbs run Home › Cities › Country › City.
Checks: 232 web unit tests, 185 click-through steps, 3,362 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 105 (2026-12-28): internal linking rules (owner approved 28 Dec, "Implant internal links")

Applies the owner's ten internal-linking rules. tools/build-page-links.ts (run first in `npm run build`) writes web/src/data/page-links/<lang>.json for every page we want search engines to show (3,346; the five held tides pages and the homepages are left out): a parent link for pages inside a section (city → its country page, country → cities list, constellation → list, eclipse → eclipses, explainer → /learn) and a homepage link to the page's own language home. Parent link sits under the page introduction (lib/pageLinks.tsx, in PageHeader); homepage link at the end of the page (Layout), so they are never side by side. Homepage link words name three of the site's subjects ("live data on earthquakes, air quality and the night sky"), handed out in turn so none is used more than twice per language (cap 15); parent link words name the parent and the page ("other cities in the same country as Chicago"), each unique (cap 6). Every sentence differs (each quotes or names its own page). tools/check-internal-links.mjs runs last in the build and fails it when a page lacks either link, a parent is not one folder up, the parent link is below the homepage link, a cap is exceeded or two sentences match. Breadcrumbs are unchanged (owner: they do not count). Browsers load only their language's link table (about 35 KB compressed). Full list for review: docs/internal-links-review.csv. Not merged: rule 7 asks for the owner's review first.
Checks: 232 web unit tests, 185 click-through steps, 3,362 pages with no broken links, translated pages, structured data and internal links pass, accessibility clean.
## Round 106 (2026-12-28): earthquakes, is today normal, where, near you, five languages (audit)

New QuakeContext block (components/QuakeContext.tsx, lib/quakeContext.ts with unit tests) on /earthquakes and the four translated earthquake pages, from the USGS M4.5+ 30-day feed: last 24 hours against the 30-day daily average with a verdict, top regions this month (USGS place names reduced to country or region, US states counted as the United States, country names translated), and M4.5+ within 1,000 km of a chosen place. Audit entry in docs/serp-audit.md. The internal-links branch is still waiting for review and is not part of this.
Checks: 235 web unit tests, 186 click-through steps, 3,362 pages with no broken links, translated pages and structured data pass, accessibility clean.

## Round 107 (2026-12-28): solar eclipse pages, local sky view, countdown and clear-sky odds, five languages (audit)

New EclipseLocalExtras block (components/EclipseLocalExtras.tsx, lib/eclipseLocal.ts with unit tests) under "From <place>" on every solar eclipse page: days to go, the Sun and Moon at greatest eclipse drawn to scale from topocentric positions, the Sun's height and direction, and past cloud cover at the hour of the peak for the 7 days around the date in each of the last 10 years (ERA5 via Open-Meteo, credited). The mock server answers hourly cloud_cover on the archive path. Audit entry in docs/serp-audit.md. Not deployed yet: deploys are batched after Vercel switched the project off for a few hours on 28 Dec.

## Round 108 (2026-12-28): internal links go live with the eclipse upgrade, one deploy

The owner approved the internal links ("Implant internal links"). The branch was rebased onto main and merged with round 107 (eclipses) so both go out in one build. The automatic check caught the five support pages without links (they are built only when VITE_TIP_URL is set, which the link generator could not see); the generator now always includes them. tools/page-links-csv.py rebuilds docs/internal-links-review.csv from the link data: 3,351 pages.
Checks: 241 web unit tests, 187 click-through steps, 3,362 pages with no broken links, every listed page has its parent and homepage link, translated pages and structured data pass, accessibility clean.

## Round 109 (2026-12-28): home pages, "Today in <place>", five languages (audit); placeholder domain

components/TodayHere.tsx with i18n/messages/todayHere.ts on all five homes: weather, Sun, Moon, UV and air for the visitor's place, each tile linking to the full tool for that place. The pt/de/fr/es homes now have a "All pages" heading over their link list. Canonical, hreflang, share links and structured data use https://planetarynow.com (PLACEHOLDER, one line in web/scripts/prerender.mjs, or SITE_URL); embeds and alert emails stay on the Vercel address until the domain is owned. That made the build's structured-data check run in full, and it caught one-step breadcrumb trails on the four translated support pages; prerender now starts those trails at the language's home.
Checks: 241 unit tests, 188 click-through steps, 3,362 pages with no broken links, structured data, translated pages and internal links pass, accessibility clean on desktop and mobile.

## Round 110 (2026-12-28): worldwide weather forecast, 14 days, hour by hour per day, sunrise and sunset, next 2 hours (audit)

lib/worldWeather.ts asks Open-Meteo for 14 days, more hourly fields and 15-minute precipitation; nowcast() turns the next 8 steps into dry / wet until / starts at, with unit tests. WorldWeatherPage: each day is a details element with an hour-by-hour table; sunrise and sunset come from @esi/core/sky. Mock forecast now has 14 days and a 15-minute series. Checks: 246 unit tests, 188 click-through steps, no broken links, structured data and internal links pass, accessibility clean.

## Round 111 (2026-12-28): worldwide air quality, main pollutant, WHO comparison, hourly chart, cleanest hours (audit)

lib/worldAir.ts asks for the US AQI sub-indices and five days, keeps hourly AQI from now on, names the main pollutant, holds the WHO 2021 guideline levels, and finds the cleanest three daylight hours left today (cleanestWindow, unit tests). WorldAirQualityPage shows them in five languages. Checks: 248 unit tests, 188 click-through steps, no broken links, structured data and internal links pass, accessibility clean; live Open-Meteo returns every new field.

## Round 112 (2026-12-28): sea temperature by month, today versus usual, wetsuit (audit)

lib/seaTemp.ts gains seaMonths, usualFor and wetsuitFor (unit tests). SeaTemperaturePage fetches daily sea_surface_temperature_mean from 2023-01-01 to the end of last year (the marine archive starts 2022-11-24) and shows a month table, warmest month, swimmable months, today against usual and a wetsuit line in five languages. Checks: 252 unit tests, 188 click-through steps, no broken links, accessibility clean (fixed a duplicate landmark label).

## Round 113 (2026-12-29): launch rehearsal; old city addresses forward

Owner wants to go public this week (English only in search, Vercel Pro, no money features yet). Launch-mode build passes the build checks; launch-check against it found old flat city addresses (/cities/london) dead since round 104: CountryCitiesPage now forwards them to the country path in every language (client side; never public, so nothing indexed them). launch-check accepts http://localhost for rehearsals and checks /cities/united-kingdom/london. Launch-week steps for the owner are in docs/09-deploying.md. Sunset audit paused at the start (branch audit-sunset, no changes). Checks: 252 unit tests, 189 click-through steps, no broken links.

## Round 114 (2026-12-29): launch settings in site.config.json; daily rebuild from GitHub Actions

Owner asked me to do the launch steps. The Vercel connector only reaches the fantasy project, so launch no longer depends on Vercel environment variables: prerender.mjs and config.ts read site.config.json (domain, domainLive, indexing, langs, verification codes; env vars still override). daily-rebuild.yml replaces the deploy hook. Still with the owner: the domain itself (adding it in Vercel and DNS), the Vercel spend limit, and Search Console / Bing verification codes. Checks: build checks pass, still noindex, 189 click-through steps.

## Round 115 (2026-12-29): sunset forecast adds sunrise, golden and blue hour, sun direction (audit)

lib/goldenHour.ts (sunEdges, unit tests incl. polar night) and sunriseDays in lib/sunsetQuality.ts. SunsetForecastPage shows a sunrise and a sunset block per day in five languages; titles and ledes now cover sunrise. Checks: 256 unit tests, 189 click-through steps, no broken links, accessibility clean.

## Round 116 (2026-12-29): best time to visit adds rain mm, daylight, muggy days, cool taste, climate chart (audit)

lib/bestMonth.ts gains rain, daylight, muggy (dew point ≥ 16 °C) and a 'cool' taste (tests). BestTimeToVisitPage asks for daylight_duration and dew_point_2m_mean, shows a summary, a climate chart (scrolls on narrow screens) and a sea temperature link, five languages. Checks: 257 unit tests, 189 click-through steps, no broken links, accessibility clean.

## Round 117 (2026-12-29): feels-like calculator adds heat index and wind chill charts, weather fill-in (audit)

FeelsLikePage: heat index and wind chill charts in the chosen units with band colours and the current inputs outlined, and a "Use the weather now" button (Open-Meteo current) with a place picker; five languages. Fixed a contrast failure on one frostbite colour. Checks: 257 unit tests, 189 click-through steps, no broken links, accessibility clean.

## Round 118 (2026-12-29): thunder distance adds strike log, storm trend, 30-minute countdown, table (audit)

lib/thunder.ts gains stormTrend and ALL_CLEAR_MS (tests). ThunderDistancePage keeps the strikes timed in this visit, shows the trend and the countdown, and a seconds-to-distance table; five languages. Checks: 260 unit tests, 189 click-through steps, no broken links, accessibility clean with the log open.

## Round 119 (2026-12-29): laundry forecast adds best day, bring-in time, drying times, windy warning (audit)

lib/laundry.ts gains rainFrom, dryHours (dryTime), windy and bestDryDay (tests). LaundryDryingPage shows them in five languages. Checks: 262 unit tests, 189 click-through steps, no broken links, accessibility clean.

## Round 120 (2026-12-29): rainbow forecast adds today's low-sun window, bow height, second bow (audit)

lib/rainbow.ts gains rainbowSun and secondTopAlt (tests incl. summer split, winter all day, polar night). RainbowForecastPage shows them in five languages. Checks: 265 unit tests, 189 click-through steps, no broken links, accessibility clean. All nine newer tools are now audited.

## Round 121 (2026-12-29): one page per meteor shower (50 pages, five languages) (audit)

lib/meteorShowerPages.ts (slugs, radiant constellations, routes), i18n/messages/meteorShower.ts, pages/MeteorShowerPage.tsx; routes in App, allRoutes, PATTERN_TWINS, prerender parentOf; build-page-links showerToList template; calendar links. Mock cloud forecast now 8 days. Site: 3,412 pages. Checks: 265 unit tests, 190 click-through steps, no broken links, structured data, translated pages and internal links pass, accessibility clean.

## Round 122 (2026-12-29): one page per month's full moon (60 pages, five languages) (audit)

lib/fullMoonPages.ts (namedFullMoons, nextInMonth, routes; tests against the 2026 and 2028 Blue Moons and 2027 Harvest/Hunter's Moons), i18n/messages/fullMoonMonth.ts, pages/FullMoonMonthPage.tsx, components/FullMoonMonthsNav.tsx on /full-moons and the four moon phase pages; routes, twins, prerender parentOf, build-page-links moonToCalendar. Site: 3,472 pages. Checks: 268 unit tests, 191 click-through steps, no broken links, build checks pass, accessibility clean.

## Round 123 (2026-12-30): ISS passes ten days, sky chart, calendar file; planets tonight windows and night slider (audit)

lib/ics.ts (tests), components/PassSkyPlot.tsx, SatellitesPage 240 h of passes with duration, chart and "Add to calendar"; lib/planetNight.ts (darkHours, planetsTonight; tests incl. Tromsø midsummer) and SkyPage "Planets tonight" table with a slider. One deploy for both, after the 29 Dec outage. Checks: 273 unit tests, 192 click-through steps, no broken links, accessibility clean.

## Round 124 (2026-12-30): hurricanes page adds tropical cyclones in every other basin (audit)

lib/globalStorms.ts (basinOf, stormClass, parseGlobalStorms from EONET, accepting parsed jsonb; tests). HurricanesPage loads eonet-open-30d alongside the NHC copies and lists storms outside NHC waters with the basin's official warning centre. Checks: 276 unit tests, 192 click-through steps, accessibility clean. Held for the next deploy (batched with round 125).

## Round 125 (2026-12-30): UV index and US weather forecast pages (audit)

- UV: model forecast from Open-Meteo (cloud and ozone) with the old estimate as fallback (`lib/uvForecast.ts`, tested), seven daily maxima, and a time-to-burn guide by skin type.
- Weather: NWS watches and warnings at the top (`components/NwsAlertList.tsx`, shared with WeatherCard), an hour-by-hour table with gusts, humidity and dew point, and daily rain totals from the grid (`quantitativePrecipitation`).
- Tests: 277 unit tests, 192 end-to-end steps, accessibility clean on both pages at 390 and 1280 px.

## Round 126 (2026-12-30): rocket launches (audit)

- Migration `20261230000100_launches_more.sql`: 50 launches, plus probability, weatherConcerns, providerYearCount and padCount (applied to the live database).
- `lib/launchViewing.ts` (distanceBearing, compass, launchLight, launchRegion, windowMinutes; tested). LaunchesPage: region filters, window, calendar, webcast badge, weather odds, twilight flag, direction to look.

## Round 127 (2026-12-30): frost dates (audit)

- `lib/plantingCalendar.ts` (CROPS, plantingDates, chanceOfLaterFrost; tested). FrostDatesPage: odds for any date, planting calendar, countdown, frost in the NWS forecast.
- Tests: 285 unit tests, 192 end-to-end steps, accessibility clean on both pages.

## Round 128 (2026-12-30): stargazing (audit)

- `lib/stargazingHours.ts` (parseSkyHourly, moonAltitude, darkHours, meanCloudOf, bestStretch; tested). StargazingPage: Open-Meteo hourly cloud worldwide, best hours, dew warning, hour-by-hour table per night.

## Round 129 (2026-12-30): wildfires (audit)

- WildfiresPage: Red Flag Warnings and Fire Weather Watches (here and US-wide), direction to nearby fires, report age, state filter.
- Owner item: a NASA FIRMS MAP_KEY would let the page show satellite hotspots.
- Tests: 288 unit tests, 192 end-to-end steps, accessibility clean on both pages.

## Round 130 (2026-12-30): volcanoes (audit)

- `lib/usVolcanoes.ts` (parseUsVolcanoes, nearestVolcanoes, quakesNear; tested). VolcanoesPage: place picker, nearest US volcanoes, threat ranking, earthquakes near elevated volcanoes, observatory links.

## Round 131 (2026-12-30): hardiness zones (audit)

- `lib/hardinessZones.ts` (zoneFromF, ZONE_TABLE, meanAnnualExtremeMin, PLANTS, plantsFor; tested). HardinessZonePage: zone scale, plant list, worldwide estimate from ERA5 (`loadSeries` now exported from FrostDatesGlobalPage and shared).
- Tests: 294 unit tests, 193 end-to-end steps, accessibility clean.

## Round 132 (2026-12-30): moon calendar (audit)

- `lib/moonApsis.ts` (apsidesBetween, supermoons; tested). MoonCalendarPage: rise and set times per day (`lib/moonTimes.ts`), perigee and apogee, supermoon, full Moon links, in five languages.

## Round 133 (2026-12-30): people in space (audit)

- Migration `20261230000200_expeditions.sql` (applied): dataset `ll2-expeditions-active`, `ops.refresh_expeditions()` every 3 hours, freshness rule.
- `lib/stationCrews.ts` (parseExpeditions, groupByStation; tested). PeopleInSpacePage: by station, roles, day of flight, next crewed launch.
- Tests: 298 unit tests, 193 end-to-end steps, accessibility clean.

## Round 134 (2026-12-30): US air quality (audit)

- AirQualityPage: `ModelAir` (Open-Meteo CAMS via `lib/worldAir.ts`), local NWS air alerts, AirNow readings on top when configured. Owner item: AIRNOW_API_KEY Supabase secret.

## Round 135 (2026-12-30): earthquake risk (audit)

- `lib/quakeOdds.ts` (chanceInYears, oddsWords, yearsBetween; tested). EarthquakeRiskPage: FDSN counts (M5+ since 1973, M6+ since 1900), 30-year odds, last 30 days.
- Tests: 301 unit tests, 193 end-to-end steps, accessibility clean.

## Round 136 (2026-12-30): solstices and equinoxes (audit)

- `lib/seasonInfo.ts` (astronomicalSeason, meteorologicalSeason, declination, dayLengthHours, noonAltitude; tested). SeasonsPage: countdown, season now, daylight change, year chart, noon Sun, equilux.

## Round 137 (2026-12-30): solar cycle (audit)

- `lib/cycleCompare.ts` (CYCLE_STARTS, compareCycles, peakStatus; tested); `parseObservedCycle` now keeps F10.7. SolarCyclePage: verdict, radio flux, cycle comparison chart and table.
- Tests: 305 unit tests, 194 end-to-end steps, accessibility clean.

## Round 138 (2026-12-30): planetary positions (rename and audit)

- /solar-system-map renamed /planetary-positions (vercel.json permanent redirect; nav, search, links, tests and share image updated).
- `lib/planetPositions.ts` (planetPositions, fmtRa, fmtDec; tested). Sky table with constellation, coordinates, elongation, rise/set, magnitude.

## Round 139 (2026-12-30): planetary alignment (new page)

- `lib/planetParade.ts` (findParades, planetsUp, compassWord; tested). PlanetaryAlignmentPage at /planetary-alignment: next parade, sky view, three-year list for the visitor's place, explainer.
- Tests: 310 unit tests, 195 end-to-end steps, accessibility checked.

## Domain connected (2026-12-30)

- planetarynow.com (bought by the owner at IONOS) added to the Vercel project as the production domain; www.planetarynow.com 308-redirects to it.
- IONOS DNS: A @ 216.150.1.1 (replacing the IONOS parking A, AAAA and TXT records, which IONOS disabled automatically); CNAME www 6f897288e3861442.vercel-dns-017.com. Mail records left untouched.
- site.config.json: domainLive true (embed codes and alert links now use planetarynow.com). indexing stays false: every page is still noindex.

## Round 140 (2026-12-30): translation check (best effort, not a native review)

- German: all "du" forms changed to "Sie" (12 message files and the German route titles and descriptions).
- Portuguese: "Serviço de Alterações Climáticas" (European) changed to "Mudanças Climáticas" (Brazilian) in two credits.
- Automated checks over all 42 message files: no English left in es/pt/de/fr, thousands and decimal separators correct, French spacing before : ; ! ? present, formality consistent per language. Sampled reading of shared texts, home and aurora pages in each language.
- Still recommended: a native speaker per language before those languages go into search (owner's decision; they stay noindex until then).

## Round 141 (2026-12-30): planetary mnemonic (new page)

- `lib/mnemonic.ts` (PLANETS, WORD_BANK, CLASSICS, checkMnemonic, randomMnemonic, inOrder; tested). PlanetaryMnemonicPage at /planetary-mnemonic with words table, maker and quiz.
- Tests: 313 unit tests, 196 end-to-end steps, accessibility clean.

## Round 142 (2026-12-30): planetary K-index (new page)

- New /planetary-k-index: Kp now, the Kp you need for aurora at your place, past week by 3-hour period with daily ap, 3-day forecast, Kp scale, G scale, Kp to ap converter. Data: NOAA SWPC (already used by /space-weather).
- lib/kIndex.ts with tests (geomagnetic latitude from the IGRF-14 dipole, Kp needed, Kp to ap, grouping by UTC day).
- In the Space menu, topic grid, site search, page meta, accessibility scan and end-to-end tests (197 steps pass). Still noindex.

## Round 143 (2026-12-30): Planetary Now brand

- The site is now called Planetary Now (page titles, header, footer, app name, calendar files, widgets, support page in all languages). The "working title" note is gone.
- New logo: Earth (blue sea, green land, the Americas from Natural Earth) with a fine yellow seismic pulse and a soft atmosphere glow. Header, footer, favicon (SVG and PNG), app icons (192, 512, maskable, Apple) and every share image.
- Site colours match the logo: brand blue for links and buttons, green for "ok", yellow for warnings in the dark theme. Every pair checked for WCAG AA (lowest: light-theme "ok" green 4.6:1 on the grey surface).
- Design canvas: "Planetary Now brand concepts" artifact.

## Round 144 (2026-12-30): homepage

- Headline "The planet, right now." (matches the name), with a live line under it: how many magnitude 4.5+ earthquakes in the past 24 hours and the largest, linked.
- Five one-tap buttons for the most visited pages (earthquakes, aurora, weather, hurricanes, night sky).
- Smaller Earth photo on phones so the place picker and today's conditions come first.
- End-to-end tests updated (197 steps pass). Still noindex.

## Round 145 (2026-12-30): live globe on the homepage

- The hero now shows a live globe (default) with a switch to the NASA EPIC photo. Real coastlines (Natural Earth 110m via world-atlas), the night side now, and every magnitude 4.5+ earthquake of the past 24 hours as a yellow dot (size by magnitude, a ring around those from the last 3 hours). Each dot links to its earthquake page.
- Drag or arrow keys turn it; it spins gently only while on screen and the tab is visible, stops after a minute, and never spins with reduced motion. Pause button.
- lib/globe.ts with tests. Accessibility scan clean on the homepage; 197 end-to-end steps pass. Still noindex.

## Round 146 (2026-12-30): storms and aurora on the globe

- The homepage globe adds active tropical storms (NHC for the Atlantic and eastern/central Pacific, NASA EONET for the other basins, reported in the last 3 days; each links to /hurricanes) and the aurora zone for the latest Kp (oval drawn around the geomagnetic poles with the 2°-per-Kp rule).
- Three buttons turn each layer on or off. The globe's description names the counts and the Kp.
- lib/globe.ts: destination(), auroraRings(), stormLabel() with tests (323 unit tests). 197 end-to-end steps pass; accessibility scan clean. Still noindex.

## Round 147 (2026-12-30): official tide predictions on /world-tides

- New daily server copies (migration 20261231000100_official_tides.sql): ie-tide-highlow (Marine Institute ERDDAP, 38 stations), no-tide-highlow (Kartverket API, 33 permanent gauges, chart datum), nz-tide-highlow (LINZ yearly CSV files for 87 ports, kept in ops.nz_tide_csv and refreshed monthly; converted from NZ local time to UTC). All CC BY 4.0, credited on the page and in the providers table.
- /world-tides and its four translations lead with the nearest official station's high and low waters when one is within range, with the datum explained and a "not for navigation" note for official data; the model curve stays below.
- lib/officialTides.ts with tests; mock server has one synthetic station per region; end-to-end checks for Auckland, Galway and Bergen (German).
- Licences checked and rejected: Canada CHS (non-commercial only), UK Admiralty (signed licence), SHOM, BOM.


## Round 148 (2026-12-30): planetary nebulae (/planetary-nebula)
- New page for "planetary nebula": what they are (and why the name has nothing to do with planets), a life-cycle drawing, and the 13 best to see (M27, M57, M97, M76 from OpenNGC plus nine hand-checked NGC objects).
- "Tonight from <place>" lists the ones well placed in tonight's dark hours, with the time each is highest, its altitude and direction, and binoculars or telescope. The table gives each one's best month and how high it can get from your place; southern objects show "Never rises" or "Low" where they should.
- Also: the hardiness-zone e2e step now waits for the plant list (fixes a timing flake).

## Round 149 (2026-12-30): planetary science hub (/planetary-science)
- New hub page for "planetary science": which planets are in tonight's evening and morning sky from your place, the next planet parade, the eight planets compared (NASA fact sheet values; moon counts left out because they keep changing), and 22 planetary pages grouped with a line on what each gives you.
- In the Space menu under "Solar system and beyond", in the topic grid and site search, and linked from /planets.
- Checks: 329 unit tests, 199/199 e2e, 0 accessibility violations on both new pages, link check 3477 pages with nothing broken.

## Round 150 (2026-12-31): planetary systems on /exoplanets, planetary defense on /asteroids
- /exoplanets: new "Planetary systems with the most planets" section. Every star with three or more confirmed planets (top 10) drawn as a strip by orbit length on a log scale, dot size by width, with the Solar System on top for comparison; counts of multi-planet systems. Built from the existing archive copy, no new source.
- /asteroids: new "Planetary defense" section from the JPL Sentry impact-risk list (new datasets jpl-sentry and jpl-sentry-summary, same provider and terms as the close-approach data). ops.refresh_sentry() fetches the 660 KB list twice a day (cron cache-jpl-sentry, watchdog 26 h) and writes a 4.5 KB summary the page reads: headline from Torino ratings, counts (all, 140 m+, 1 km+), and tables of highest risk (Palermo), largest and soonest, each linking to JPL's detail page. Plus plain explanations of the Torino and Palermo scales, why risks fall to zero (Apophis), and DART.
- First live run: 2,284 objects, none above Torino 0, 21 of 140 m or more, 2 of 1 km or more; top by Palermo 1950 DA (2880), Bennu, 2008 JL3.
- Checks: 333 unit tests, 200/200 e2e, 0 accessibility violations on both pages, 3477 pages with no broken links.

## Round 151 (2026-12-31): tsunamis
- New source: NOAA NCEI Global Historical Tsunami Database (provider noaa-ncei-hazards, dataset ncei-tsunamis). ops.refresh_ncei_tsunamis() runs daily (cron cache-ncei-tsunamis 06:41, watchdog 3 days) and keeps a 19 KB summary: tsunamis of the last three calendar years (validity probable or definite) and every tsunami since 1900 that killed 1,000 or more. First run: 54 recent, 17 deadliest.
- /tsunamis: "Did this week's big earthquakes cause a tsunami?" (every M6.5+ in 7 days from USGS, with the US bulletin issued within 3 hours and any NOAA-recorded tsunami within a day and 500 km); official warning centres for Japan, Indonesia, the Philippines, Australia, New Zealand, India, Chile and the US (all checked to answer); recent tsunamis worldwide with a summary line; the deadliest since 1900.

## Round 152 (2026-12-31): light pollution, nearest dark sky
- /light-pollution: "Nearest darker skies" gives distance and direction to the nearest rural (about Bortle 3–4) and very dark (about Bortle 1–3) sky on land, linked to OpenStreetMap and pinned on the map. Reads the 3×3 block of Black Marble level-8 tiles in the browser, averages light within about 5 km, and tests land with the Natural Earth 110m outline. Plus a Bortle table.
- Checked against real NASA tiles (one-off probe function, now retired to a 410 stub, safe to delete): unlit land carries a bluish terrain tint (Nevada desert luminance about 26), so the old luminance thresholds read the darkest US skies as "Rural". Now measures artificial light as red minus half of blue: open sea 0, Nevada at most 2, dark Pennsylvania woods 1.6, Manhattan 136. The headline class uses the same measure (fixes the live page).
- RasterMap takes extra markers; the test server draws synthetic night-lights tiles.
- Checks: 340 unit tests, 200/200 e2e, 0 accessibility violations on both pages, 3477 pages with no broken links.

## Round 153 (2026-12-31): keyword addresses, one magnetic page
- Site-wide audit of all 3,476 built pages (title, description, h1, words in the HTML sent first, links, structured data): scratch script, results summarised in docs/serp-audit.md.
- Nine pages moved to the address people search for, each with a permanent (308) redirect in vercel.json: /space-weather → /aurora-forecast, /satellites → /iss-tracker, /hurricanes → /hurricane-tracker, /launches → /rocket-launch-schedule, /stargazing → /stargazing-forecast, /light → /golden-hour, /rivers → /river-levels, /barometer → /barometric-pressure, /severe-storms → /tornado-warnings. Every link, menu, search entry, language twin, share image, test and the build scripts follow; the push-alert function now links to /aurora-forecast.
- /magnetic-field and /magnetic-declination answered the same question; merged into /magnetic-declination (the richer page plus bearing corrections), /magnetic-field redirects.

## Round 154 (2026-12-31): Questions people ask
- New "Questions people ask" section at the end of every main English page (131 pages; legal and utility pages skipped, and the two pages with their own FAQ). Answers live in web/src/lib/faqs/ (earth, sky, space, weather, tools), written to stay true without a date (no changing counts), linking to related pages. Not added to translations. No FAQPage markup: Google shows it only for a few site types (see prerender.mjs).
- Text in the HTML sent first: median 282 → 362 words on the main English pages; pages under 250 words 66 → 15.
- Fact checks done while writing (examples: USGS Yellowstone odds 1 in 730,000; 1991–2020 Atlantic averages 14/7/3; 2 August 2027 is the next total solar eclipse; Hubble's 28.5° orbit).

## Round 155 (2026-12-31): one tide page, search gaps, thin country pages
- /tides (US, NOAA) and /world-tides both targeted "tide times": merged into /tide-times. The world page now shows NOAA's official high and low tides from the nearest US station within 100 km, alongside the Irish, Norwegian and New Zealand tables and the global model elsewhere. /tides and /world-tides redirect (308); language twins, menus, grid, search and FAQs follow. Old TidesPage removed.
- Overlapping titles told apart: /weather "US weather forecast: NWS hourly, 7-day and warnings", /air-quality "US air quality today: AirNow AQI, alerts and smoke map", /snowfall-totals "Snowfall totals near me: this winter vs normal".
- Site search never listed pages registered through the translation tables (moon phase today, tide times, world weather, sea temperature and more); their English versions are now indexed.
- RouteMeta gains `noindex`: kept out of search and the sitemap even when indexing is switched on. Set on the 119 country pages that have a single city (they only repeat the city page).
- City pages: the day-length year follows the site's leading year (2027 from mid-December); "Tides (US coasts)" link now "Tide times" in all five languages.
- Tests: the quiz step no longer mistakes the FAQ headings for the quiz; the hardiness step waits up to 30 s for its plant list.
- Constellation pages (all 88): "Questions people ask" worked out from each constellation's own star data: when to see it (with the never-setting case for circumpolar ones), from which latitudes it rises, which regions see all, part or none of it, and its brightest stars. Checked on Orion, Crux and Ursa Minor.
- Checks: 340 unit tests, 202/202 e2e, 0 accessibility violations on the changed pages, 3475 pages with no broken links.

## Round 156 (2026-12-31): city questions, tornado warnings near me
- City pages (all 334 English): "Questions people ask" worked out for each city: the longest and shortest day with sunrise, sunset and daylight; the earliest sunset and latest sunrise (either side of the solstice, with why); midnight sun and polar night where they happen; and for cities at 49° or more, whether it gets fully dark in summer, how far the Sun dips at midnight and the date darkness returns (worked out from the Sun's declination: London about 21 July, Oslo about 20 August). Unit tests on London, Singapore, Sydney, Tromsø. Build time with them: about 200 s.
- /tornado-warnings: a place picker and a plain answer first, "No tornado or severe thunderstorm warning or watch for <place> right now" or what is in force, with the warning's instructions and end time; other alerts there are named; outside the US it says the NWS covers only the US.
- Titles and descriptions brought within search-result length: tide times description, the Southern Delta Aquariids description and the Triangulum Australe title (generators now fall back to a shorter form).
- /barometric-pressure: "The next three days" for any place in the world (Open-Meteo hourly sea-level pressure, past 2 days and next 3 on one chart with now marked): the next day's change in plain words (falling fast, falling, steady, rising, rising fast) and the first sharp drop ahead (3 hPa or more in 3 hours) with its time. Places outside the US, where no NWS station reports, now get the forecast instead of an empty page.
- /river-levels: whether each river is running high, normal or low for today's date, from USGS daily flow percentiles (WaterServices stat service, CORS *; classes as in USGS WaterWatch: below the 10th, 10th–24th, 25th–75th, 76th–90th, above the 90th percentile; at least 10 years of records), with the usual range for the date and the years of record, plus a summary line first. New config USGS_STAT_BASE.

## Round 157 (2026-12-31): weather pages for any place, sky tonight
- Dew point, wind, fog and the barometer read the NWS only, so they were empty outside the US. loadNwsLocal (shared by all four) now returns Open-Meteo hourly values in the same shape outside NWS coverage (past hours as readings, every hour as a grid value; °C, km/h and metres as the NWS grid), marked source 'model'; the pages label model values as such and name Open-Meteo (CC BY 4.0) instead of the NWS. Ledes and search descriptions now say "any place". It also no longer asks the NWS about places it doesn't cover (which logged 404s).
- /sky moved to /sky-tonight (308 redirect): "What's in the sky tonight: planets, Moon and space station". It no longer competes with /moon-phase-today for "moon phase tonight".
- Barometer chart: day labels at the edges no longer cut off.
- Checks for rounds 156–157: 352 unit tests, 207/207 e2e, 0 accessibility violations on the changed pages, 3475 pages with no broken links.

## Round 158 (2026-12-31): elevation and rainfall for any place
- /elevation: outside the US, Open-Meteo's elevation service (Copernicus DEM, 90 m, CC BY 4.0) instead of a dead end; the notes say which source and how accurate (satellite radar can include some building or tree height). Search description now "any spot in the world".
- /rainfall-totals: where no US station reports (and everywhere outside the US), ERA5 reanalysis daily rain since 1991 (Open-Meteo archive) builds the same rows as the station data, each day with its own 1991–2020 normal, so the latest day, last 7 and 30 days, month and year so far all compare with normal. The page says these are reanalysis estimates (about five days behind, smoothing local downpours).

## Round 159 (2026-12-31): aurora answer first, faster pages
- /aurora-forecast now leads with the aurora: h1 "Aurora forecast tonight", then "Aurora where you are" (chance overhead and on the horizon, the verdict and the oval map) and tonight's darkness, cloud and Moon, then space weather now (Kp), the Kp chart, flares and solar wind. It used to open with "Space weather now" and put the aurora answer below the charts.
- Speed (Lighthouse mobile, local build): home 65 → 72 (total blocking time 1,200 → 670 ms) by deferring the earthquake map until it scrolls near view (new WhenVisible) and starting the globe's spin 2.5 s after load; aurora 51 → 69 (largest paint 13.9 s → 3.2 s), and its map now waits until near view too, with a same-height placeholder.
- Accessibility and best practices 100 on the pages measured; the SEO score is low only because pages are noindex until launch.

## Round 160 (2026-12-31): less work in the browser
- sunDay (core): the six twilight times are worked out only when read (lazy getters, kept once computed). Callers that need sunrise, sunset or day length (year curves, city tables, city questions) skip two thirds of the searches; results are unchanged (core 274 and web tests pass).
- predictPasses (core): far below the horizon it steps further (up to 24× the normal step, scaled by how far below), with the normal 20 s step near the horizon. Checked against the old code: 655 passes for two stations at ten places identical; 3.1× faster. The ISS tracker and Starlink pages benefit.
- City pages: the questions are worked out once per city (cached), with one date formatter per time zone and every third day sampled for the earliest sunset; the eclipse search runs once instead of twice.
- Lighthouse mobile (local build), total blocking time: London city page 2,170 → 1,270 ms before the eclipse fix, ISS tracker 1,380 → 1,080 ms, sunrise and sunset 1,070 → 630 ms. Hurricane and radar time goes to the map library's basemap work; left for a check against the real basemap.
- Checks: 354 web and 274 core unit tests, 209/209 e2e, 3475 pages with no broken links. London city page total blocking time now 900 ms (from 2,170).

## Round 161 (2026-12-31): clocks and moonrise answer first
- /daylight-saving-time (and its four translations): "Your clocks (<zone>)" first, from the browser's time zone: the next change in words, how many days away, and for the zone's city the sunrise and sunset the day before and the day of the change; zones without changes say so.
- /moonrise-moonset: what the Moon does next from now (if up: highest and sets; if not: rises, highest with height and direction, sets; tomorrow's times name the day), plus a "Highest" column (time, height, direction) in the month table, five languages. moonNext and the highest point come from astronomy-engine (meridian crossing); unit tests check rise < highest < set.
- Audited against live results: clock changes, moonrise, eclipses, planets, radar (docs/serp-audit.md).
- Checks: 356 unit tests, 211/211 e2e, 0 accessibility violations on both pages, 3475 pages with no broken links.

- Round 162: night sky this month and /month pages show each full Moon's distance, mark the year's closest full Moon as the supermoon, and list Earth's perihelion and aphelion (all five languages). SERP notes for night sky, El Niño, comets and drought.

- Round 163: /constellations opens with "Up tonight from <place>": constellations 20° or more up now or 90 minutes after sunset, with height, direction and setting time (five languages, e2e step). SERP notes for constellations, Starlink, Yellowstone and sun path.

- Round 164: /fishing-times marks periods at sunrise or sunset, rates days Best/Good/Average/Poor (rule explained) and shows each day's sunrise, sunset and weather (Open-Meteo); /dew-point gains a dew point calculator (°F/°C) and a comfort chart table. SERP notes for fishing times, dew point, tectonic plates and cloud types. E2E 214 steps.

- Round 165: /golden-hour plans any date (?d=). SERP notes for golden hour, river levels, barometer, magnetic declination, tornado warnings, heat risk, wind, smoke, snow depth, fog.

- Round 166: the last 75 main pages compared against live search results in 15 parallel batches (notes in docs/serp-audit.md and docs/serp-audit/batch-NN.md) and improved: calculators, date pickers, for-your-place answers, ranked tables and comparisons, plus data fixes found on the way (nearest stars list, brightest stars double count, past eclipses missing this year, this-year-vs-normal on New Year's Eve, sea level rise US vs global range, hurricane yearly rate). Accessibility fixes on five pages; mock snowfall branch narrowed so it no longer answered the White Christmas requests. Checks: 670 web and 277 core unit tests, build with internal-link check, 3,475 pages with no broken links, axe on all 75 pages, 286 e2e steps.

- Round 167 (go-live prep, 31 Dec): city and country templates (local clock, next clock change, twilight, weather tile, month table, unique descriptions); constellation template (tonight from your place, signpost star, size and rank, neighbours, star and deep-sky tables) and title fixes on month, full moon and meteor shower pages; hurricane and radar maps mount on scroll (TBT 1.3–4.2 s to 0.1–0.4 s); seismograph 24-hour range line; Mosul renamed (redirect); Queens, Staten Island and Soweto noindex; vercel.app host redirects to planetarynow.com; alert links on the domain. SEO audit of 800 English pages: one h1 each, schema on all, canonicals right, no keyword overlap; live checks of ring-of-fire, seismograph 24 h and this-year-vs-normal on real data. Checks: 712 unit tests, build checks, 3,475 pages link-checked, axe on changed templates, 294 e2e steps.

## Round 168 (31 Dec 2026): before going live

- 989 cities (Donetsk dropped, GeoNames 709717 in DROP); Queens, Staten Island, Soweto and Quezon City are noindex near-duplicates.
- Stories for all 88 constellations (`constellationStories/`).
- Written content for 32 pages that had little text.
- New data: yearly sea level (CO-OPS) on /sea-level, river crest forecasts (NWPS) on /floods. Licences in `docs/data-sources-licences.md`.
- 97 more pages in Spanish, Portuguese, German and French (batches t01 to t12). Sections that were written in English after a page was translated are shown in English only (`locale === 'en'`) until they are translated: orbit types and success rates on launch history, the distance scale on asteroids.
- City linking sentences name the country, so cities with the same name never share a sentence.
- Still noindex: `indexing: false`, `langs: ["en"]`. Languages stay off until the native review (`docs/native-review.md`, 58 texts × 4).

Checks: 974 web unit tests, type check, build (7,192 pages; translated pages, structured data and internal links pass), 7,193 pages with no broken links, accessibility clean on 18 sample pages at two widths, all 321 e2e steps.

Also: launch history shows last year’s total until the new year’s first launch; e2e steps that depended on the year now accept either year; `waitMain` keeps a pattern’s flags and names the missing text; `E2E_ONLY=<regex>` reruns chosen steps.

## Round 169 (1 Jan 2027): translated pages filled in

- FAQs in es/pt/de/fr on all city, country and constellation pages (`faqLocale.ts`, `constellationFaqLocal.ts`); English unchanged.
- Sections added in English after translation are now translated: launch history orbit types and success rate, asteroids distance scale, stargazing score explainer, sunrise and moon calendar link lines. Not-found page, breadcrumb and footer labels translated. Breadcrumb data names the parent on brightest stars, impact calculator and carbon cycle (all languages).
- Second reader of the native-review texts: 10 fixes, 13 doubts in `docs/native-review-notes.md` for the native reviewer. Review pack: 61 texts × 4.
- Translated pages scanned for English: only a NASA page title (marked in English) and the USGS product name "Did You Feel It?" remain.
- Still noindex (`indexing: false`, `langs: ["en"]`).

Checks: 989 unit tests, type check, build (three checks), 7,193 pages with no broken links, accessibility on the changed pages, all e2e steps.

## Paused 1 Jan 2027, 1:05 AM (branch `firms-hotspots`, not merged)

- Contact: hello@planetarynow.com forwards at IONOS to the owner's Gmail (free; receive only). Shown on privacy, terms and about via `contactEmail` in site.config.json. Live.
- NASA FIRMS: MAP_KEY requested for hello@planetarynow.com (arrives by email). Built: `supabase/functions/firms` (key server-side, point rounded to 0.5°, 30-minute cache, passes VIIRS CSV through), `web/src/lib/firms.ts` (parser and clusters, tested), `fetchFirms`, and a worldwide "Satellite hotspots near …" section on /wildfires (hidden until configured; explains what a hotspot is; NASA's acknowledgement), mock route and e2e. Function deployed (asks FIRMS for two UTC days; the page keeps the last 24 hours). FIRMS_MAP_KEY set by the owner on 1 Jan 2027; verified live (Abuja: 209 hotspots, 104 places).
- AirNow: sign-up form filled in Chrome (user name planetarynow, hello@planetarynow.com); the owner types last name and password and submits. Then set AIRNOW_API_KEY as a Supabase secret and deploy the `airnow` function (check whether it is deployed). Owner agreed to the AirNow Data Use Guidelines: label readings preliminary, credit reporting agencies and EPA AirNow, show values unchanged, notify AirNow after launch.
- Search Console and Bing: not wanted.
- Indexing: still off; needs the owner's explicit go-ahead.

## My places (2027-01-01)

`/my-places` (noindex, not in the sitemap): a compact card per saved place (up to 8, kept in localStorage only; the current place when none are saved) with local time, sunrise/sunset, Moon and dark hours tonight, OVATION aurora chance (`aurora_at`), Open-Meteo weather now and today's high/low (the worldwide forecast's query; its `timezone` gives custom places a time zone), earthquakes M2.5+ within 500 km from one shared USGS 7-day feed, and NWS alerts inside NWS coverage ("US only" elsewhere). Move up/down and remove buttons with a polite live message; cards mount as they scroll into view; each row has its own loading and error text. Logic in `web/src/lib/myPlaces.ts` (tests), `tonightWindow` moved into `lib/darkSky.ts` (AuroraTonight uses it). Linked from the place picker's saved places ("All saved places side by side", five languages), the footer and /place.

## Round 170 (1 Jan 2027): calendar, my places, teachers

- /astronomy-calendar: every sky event of the year in the visitor's time zone (astronomy-engine and the site's own tables), filters, next up, .ics per event and for the year (`lib/astroCalendar.ts`, `lib/ics.ts`). Opens on the same year as its title (routeMeta `Y`).
- /my-places (noindex): saved places side by side (time, sun, sky tonight, aurora, weather, quakes, NWS alerts in the US). Device-only storage; weather from Open-Meteo for all points (adds to the Open-Meteo use to settle before ads).
- /for-teachers: 17 lessons on live pages, grade filter, NGSS codes verified on nextgenscience.org, print layout.
- /feels-like-temperature: wind chill and frostbite risk now, NWS-style chart with frostbite bands (pattern and label, not colour alone), cold safety text (5 languages, in the review pack: 67 texts × 4). Bands come from the published frostbite-time equation (Shitzer & Tikuisis 2012); not checked cell by cell against the shaded NWS chart, errs cautious at low wind.
- Checks: 1,030 unit tests, build (7,195 pages, three checks), no broken links, accessibility on the new pages, all e2e steps.

## Round 171 (1 Jan 2027): time zones, speed, translations, two full sweeps

- Custom points get a time zone from coordinates (`lib/tzFromCoords.ts`: nearest of the 989 cities within 300 km, flagged near borders, nautical UTC offset at sea). Upgrade path: `@photostructure/tz-lookup`.
- First download about 750 KB gzip lighter: search index loads on first use; batch route tables hold addresses only (`batchPaths.ts`). The astronomy calendar's sliced scan (ft-g3) was not merged because the calendar was translated at the same time; redo it on top of the translated `astroCalendar.ts`.
- Translated: astronomy calendar and my places (t13), people in space (t14). English-only pages reviewed in docs/translations.md. Review pack: 70 texts × 4.
- Share images: pages without their own card use the parent section's card (only 404.html has none).
- Two full quality sweeps: build (7,207 pages, three checks), no broken links (7,208 pages), all e2e steps (337), accessibility on 63–67 pages in five languages at two widths, live checks.

## Round 172 (1 Jan 2027): two new sky pages (branch np-h1)

- /earth-sun-distance: Sun's distance now and on any date, perihelion/aphelion for 11 years, year curve, season lengths (`lib/earthSunDistance.ts`, tested against thesuntoday.org and EarthSky). Astronomy-calendar perihelion/aphelion events now open it (English).
- /zodiac-constellation-dates: the Sun's constellation today, this year's 13 stretches vs sign dates, birthday checker (`lib/sunZodiac.ts`, tested against Ottewell's dates via EarthSky). Linked from /constellations (English).
- English only; share cards made for both; a11y list and two e2e steps added.
## New pages np-h4 (1 Jan 2027): Mars travel time, escape velocity
- /how-long-to-get-to-mars (parent /planets): direct answer from 18 missions' flight times (launch and arrival dates from NASA, ISRO, CNSA and UAE mission pages), the circular Hohmann figures (259 days, 44° lead, 454-day wait, 26-month windows), the next three launch windows solved from astronomy-engine's real Earth and Mars positions (2020 window lands on 28 July, Perseverance launched 30 July), today's distance at six speeds (`lib/marsTravel.ts`). English only.
- /escape-velocity-calculator (parent /planets): 19 bodies from JPL/NASA GM and radii, or any mass (kg or Earth masses) and radius, at any height: escape and orbit speed, orbit time, gravity, black-hole radius; table of every body (`lib/escapeVelocity.ts`). English only. No data fetched by either page.
- New pages (np-h3): /wet-bulb-temperature (calculator, now and 48-hour forecast, chart, survivability bands; `lib/wetBulb.ts`) and /growing-degree-days (NOAA ACIS daily highs/lows and normals, any start date, 5 bases, 86/50 corn method; `lib/degreeDays.ts`, `loadStationTemps` in `lib/acis.ts`, mock route for ACIS maxt/mint). Both in the Earth menu and explore grid (+2 each).
- New pages (np-h2): /largest-earthquakes (every M8+ since 1900, USGS catalogue, same query as /ring-of-fire) and /earthquakes-per-year (USGS count service this year and last year, M7+ by year since 1900). Logic and tests in `lib/greatQuakes.ts`. Menu +2 (Earthquakes and volcanoes), explore grid +2.

## Round 172 (1 Jan 2027): eight new pages, calendar in slices

- New English pages (noindex until launch): /earth-sun-distance, /zodiac-constellation-dates, /how-long-to-get-to-mars, /escape-velocity-calculator, /wet-bulb-temperature, /growing-degree-days, /largest-earthquakes, /earthquakes-per-year. Keyword checks, rejected ideas and what ranks: docs/serp-audit.md.
- Astronomy calendar: slow work in ~300 jobs of ~12 ms (`slowCalendar`, all languages), identical results.
- Checks to verify live: growing degree days asks ACIS for daily maxt/mint normals (documented, not yet called live from this machine: proxy blocks ACIS). Mars mission dates checked against NASA/JPL/Wikipedia lists (UTC).
- Mock: NWS grid now includes hourly temperature. E2E: wet bulb step selects inputs before typing.
- Checks: 1,141 unit tests, build (7,215 pages, three checks), no broken links (7,216), all 345 e2e steps, accessibility on the new pages at two widths.

## Round 173 — final audit and fix round (1 January 2027)
- In-depth SEO, content, helpfulness and best-in-SERP audit of every page shown to search engines; about 90 fixes across 14 branches (facts corrected, prerendered answers for New York, reading blocks on live pages, eclipse visibility regions, 2031 hybrid eclipse, 20 constellation finders, 9 new high-latitude cities, quizzes, FAQs on sky-event pages).
- Held back (noindex): /coverage, /world-weather, past /month/2026-* pages.
- Checks: 1,253 web + 284 core tests; build 7,265 pages with translated-page, structured-data and internal-link checks OK; no broken links; 361 e2e steps; 0 accessibility issues.
- Still noindex everywhere (indexing: false) until the owner approves.

## Round 174 — earthquake addresses with place names (1 January 2027)
- Single-earthquake pages now live at /earthquakes/m5-2-near-tokyo-japan-us7000u9tn (web/src/lib/quakeSlug.ts). The USGS ID at the end is what loads; old ID-only links still work and the page replaces the address with the current words. Pages stay noindex.
- Eclipse pages show NASA's central durations (NASA_CENTRAL_SECONDS in packages/core eclipses.ts).
- /cloud-types: a licensed Wikimedia Commons photo for each of the ten cloud types (web/src/lib/cloudPhotos.ts), each credited with author, licence link and file page; descriptions in five languages; test checks licences allow commercial use.

## Round 175 — blog and two SEO/content rounds (2 January 2027)
- /blog with 14 sourced explainers (web/src/lib/blog), BlogPosting structured data, site search, tool pages link back ("Explained on the blog"), blog linked from the footer and /learn.
- Retargeted titles: sunrise-sunset (what time is sunset, dusk), Big Dipper / Little Dipper / Southern Cross constellation pages, Kp index (geomagnetic storm levels, new FAQ in 5 languages), planets, retrograde, cloud types.
- Reading guides (web/src/lib/pageGuides.ts) on the 37 thinnest live-data pages: how to read the numbers, what is normal, what to do. English pages only.

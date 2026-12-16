# Status (living document)

Last updated: 2026-12-16. Project name is a working title: **Earth & Space Intelligence**. No domain has been bought or registered.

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

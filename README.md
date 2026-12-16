# Earth & Space Intelligence (working title)

Open, sourced, plain-language Earth and space science. Phase 0 and 1: foundation plus a working earthquake module. Start with `docs/STATUS.md`, which says exactly what is and is not verified.

## Layout

- `packages/core` shared types, USGS adapter, division registry, provider catalogue, glossary, search, magnitude maths
- `web` React + Vite + Tailwind app
- `services/ingest` ingestion pipeline and Supabase store
- `supabase/migrations`, `supabase/seed.sql` schema and generated seed
- `tools` mock provider server, seed generator, migration test, accessibility scan
- `docs` assessment, architecture, database, providers and licensing, roadmap, UX, credentials, brand

## Commands

```
npm install
npm run dev         # web app (calls USGS directly; needs network access to USGS)
npm run typecheck
npm test
npm run build
npm run mock        # labelled synthetic USGS-shaped server on :4010
npm run gen:seed    # regenerate supabase/seed.sql
python3 tools/test-migration.py   # run migration on embedded Postgres (PostGIS stubbed)
```

To develop without USGS access: `npm run mock`, then `VITE_USGS_BASE=http://localhost:4010 VITE_BASEMAP_STYLE=http://localhost:4010/style.json npm run dev`. The app shows a warning banner whenever it is not reading from USGS.

## Rules this project follows

No fake data presented as real, no secrets in the browser, no claim of completion without testing, no official-warning claims, no domain purchases without approval.

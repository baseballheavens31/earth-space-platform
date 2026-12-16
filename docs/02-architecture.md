# 02. Recommended architecture and decisions

Covers assignment item 4.

## Shape

```
 providers (USGS, SWPC, NASA, NWS, ...)            browser
        |                                             ^
        v                                             |
 services/ingest  --validate--> Postgres/PostGIS --> API layer --> web (React SPA, later prerendered)
   typed adapters   raw kept     events, revisions     (Phase 2)
   (packages/core)  idempotent   RLS: public read
```

- `packages/core` (`@esi/core`): the shared language. Event types, provider adapters, the division registry, provider catalogue, glossary, search and magnitude maths. Used by the browser, the ingestion service and the seed generator, so they cannot drift apart.
- `web`: React 18, TypeScript, Vite, Tailwind v4, React Router, MapLibre GL, ECharts (tree-shaken, lazy).
- `services/ingest` (`@esi/ingest`): pure pipeline plus a `Store` interface. A Supabase implementation exists; tests use an in-memory one.
- `supabase/migrations`: schema, row-level security. `seed.sql` is generated from the registries.
- `tools`: mock provider server, seed generator, migration test, accessibility scan.

Today the browser fetches USGS directly (interim). The database path is built but not connected to the UI.

## Core ideas

1. **Common event envelope plus a discipline extension.** Every event has id, provider, time, place, status, location and provenance. Earthquake specifics live in a typed extension and its own table. This scales to 20 divisions without one giant JSON column.
2. **Provenance on every value.** Provider, dataset, fetch time, source-generated time and source URL travel with the data.
3. **Data kinds.** Observation, forecast, projection, simulation, interpretation. The UI tags readings as Measurement, Model estimate, Context or Caution. A forecast must never look like an observation.
4. **Reject, don't crash.** Bad records are returned or logged as data-quality rows; only an unusable whole response is an error.
5. **Idempotent ingestion.** Identical payloads are detected by hash. Revisions are recorded with from/to values.
6. **Honest registry.** The division registry drives navigation, the coverage page and the seed. Nothing is "live" unless it works.

## Decision records

**ADR-001 npm workspaces monorepo.** Shared types between browser and server are the main win. Alternative (separate repos) would duplicate the schema and adapters.

**ADR-002 SPA now, prerender before public launch.** SEO is a stated priority and a plain SPA is weak at it. Building a SPA first kept Phase 1 fast, but it is a debt. Plan: before Phase 3, move public pages to server rendering or build-time prerendering (React Router framework mode or an equivalent), with canonical URLs, structured data and a sitemap. Do not mass-generate thin pages; only publish pages with real data and real explanation.

**ADR-003 Browser calls USGS directly (interim).** Fast to build and removes a server dependency during development, but depends on USGS allowing browser requests (assumed, unverified) and puts rate-limit risk on every visitor. Replaced by our own API in Phase 2.

**ADR-004 TypeScript adapters first, Python later.** Event and JSON feeds suit TypeScript and share code with the browser. Heavy raster, NetCDF and model-output work (weather grids, climate, remote sensing) will need Python workers later. The `Store` and adapter boundaries allow that.

**ADR-005 MapLibre now, Cesium later.** MapLibre handles the 2D event map cheaply. A 3D globe and digital-twin views (Phase 5) justify CesiumJS then, not before.

**ADR-006 No component library yet.** shadcn/ui was in the brief. Current screens use a small set of hand-built accessible components. Adding it makes sense when dialogs, menus and forms arrive (accounts, alerts).

**ADR-007 No AI assistant until it can be grounded.** An assistant that answers science questions must retrieve from reviewed content and cite it. That needs a corpus and an LLM key. Until then a fake assistant would violate the brief's rule against placeholders.

**ADR-008 Test-data safety.** The mock server labels everything as synthetic and the app shows a banner if its data source is not USGS.

**ADR-009 Security.** Service-role keys never reach the browser (the ingest CLI is the only user). Operational tables (`ingestion_runs`, `raw_payloads`, `data_quality_records`) have RLS enabled with no public policy. Popups and any provider text are rendered as text nodes, never as HTML.

## Known risks in this architecture

- Polling every visitor's browser against USGS is acceptable only until Phase 2.
- Supabase free-tier limits and extension availability (for example TimescaleDB) must be confirmed against the chosen project before relying on them. The schema uses plain tables, BRIN and GIST indexes so it does not depend on them.
- A 1 to 2 minute ingest cadence needs an always-on worker; a free cron service may not be reliable enough.

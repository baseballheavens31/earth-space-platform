# 01. Technical assessment, inventory and UX audit

Covers assignment items 1, 2, 3, 5, 13 and 14.

## The finding that shapes everything else

**There is no existing product to assess.** The workspace was empty. The only GitHub repository and the only Supabase projects visible to this session belong to an unrelated fantasy-sports application. I did not read, modify or attach them.

So I have not written an audit of an "existing site". Inventing a critique of something I never saw would be worse than nothing. If you have an existing site, repository or prototype, send me the URL or attach the repo and I will produce the real assessment: functionality inventory, architecture review, UX audit and the list of confusing, incomplete or redundant experiences.

## 1. Technical assessment (greenfield)

| Question | Answer |
| --- | --- |
| Existing code to reuse | None |
| Existing data or schema | None |
| Constraints inherited | None. Only the preferences stated in the brief (React, TypeScript, Vite, Tailwind, MapLibre, ECharts, Supabase/PostgreSQL/PostGIS) |
| Biggest technical risk | Data licensing and provider reliability, not framework choice. See `04-providers-and-licensing.md` |
| Second biggest | SEO: a client-rendered SPA is weak for discoverability. See ADR-002 in `02-architecture.md` |
| Third | Scientific honesty at scale: every number needs provenance, freshness and a plain statement of what it is |

## 2. Functionality inventory (what I built)

| Feature | Works with real data? | Notes |
| --- | --- | --- |
| Earthquake monitor (time window, magnitude floor, sort, table, map, magnitude chart) | Designed for USGS feeds; unverified live | URL holds all filter state, so views are shareable |
| Earthquake detail page | Same | Plain-language readings tagged Measurement, Model estimate, Context or Caution; nearby earthquakes |
| Magnitude explainer and calculator | Yes (pure maths) | Amplitude ratio is 10 per magnitude unit; energy ratio is about 31.6 per unit; energy in joules and TNT equivalent |
| Search | Local only | Searches loaded earthquakes and a concept glossary; understands "magnitude 6" style intent. Not a global search yet |
| Coverage page | Yes | Shows the true state (live, partial, planned) of all 20 divisions |
| Methodology and sources | Yes | States limits, attribution and what the site is not |
| Everything else in the 20 divisions | No | Registered as planned. Nothing links to a page that does not work |

## 3. Architecture assessment

None existing. The recommended architecture is in `02-architecture.md`.

## 5. Required changes to the existing system

Not applicable (none exists). The equivalent list for the current build, in priority order:

1. Run the adapter and pages against live USGS and fix whatever differs from the assumptions.
2. Create the database, run ingestion on a schedule and move the UI to read from our own API. This also removes the browser's direct dependency on USGS (rate limits, CORS).
3. Add server-side rendering or prerendering for public pages before any SEO effort.
4. Choose and license a production basemap.
5. Add a light theme and a persisted preference (currently dark only).

## 13. UX audit

There is no existing site to audit, so this is a self-audit of what I built, against the brief's two top priorities (helpfulness and UX).

What works, as designed and checked:

- First screen answers a question: what is happening now, how big, where, how fresh, where it came from.
- Every figure carries source and freshness. Stale or failed data is stated, never hidden.
- Keyboard: skip link, `/` focuses search, visible focus, focus moves to the page on navigation.
- Mobile: filters stack in one column on narrow phones, list/map toggle instead of a cramped map.
- Accessible alternatives: the chart and map each have a text table equivalent; colour is never the only signal.
- Automated accessibility scan clean on all routes at two widths.
- A prominent warning banner appears if the app is pointed at a non-USGS data source, so test data cannot be mistaken for real.

Known UX gaps (honest list):

- Dark theme only; no light theme or system preference handling.
- English only; no internationalisation layer yet.
- Search does not cover pages outside earthquakes and the glossary.
- No saved places, alerts or accounts yet, so there is no reason to return other than the data itself.
- The map has no place search and no layers beyond earthquakes.
- Wording was reviewed by me only. It needs review by a seismologist and a plain-language editor before public launch.
- No usability testing with real users.

## 14. Confusing, incomplete or redundant experiences

Not applicable to a nonexistent site. For the current build, the incomplete ones are the 18 unbuilt divisions and the items above. They are shown as "planned" on the coverage page rather than hidden or faked.

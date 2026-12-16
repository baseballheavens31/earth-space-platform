# 06. UX system, page templates and navigation

Covers assignment item 15.

## Principles (implemented in the current build)

1. Answer first: each page leads with what is happening and what it means.
2. Provenance everywhere: source, fetch time and source-generated time beside every dataset.
3. Say what a thing is: tags Measurement, Model estimate, Context, Caution; data kinds never blur (observation vs forecast vs model).
4. Failure is visible: loading, empty, stale and error states are designed, never blank.
5. State in the URL: filters and selections are shareable and survive refresh.
6. Accessible by construction: skip link, landmarks, keyboard shortcuts (`/` for search), visible focus, text alternatives for map and chart, colour never the only signal, reduced-motion respected.
7. Honest coverage: navigation links only to things that work; the Coverage page shows the true state of all 20 divisions.
8. Not an alert system: wording never implies official warning capability.

## Navigation

Now: Earthquakes, Learn, Coverage, Sources and methodology, plus global search.

As divisions ship, group them rather than adding 20 top-level items: Hazards (earthquakes, wildfires, weather alerts), Space (space weather, asteroids, satellites, missions, astronomy), Planet (oceans, climate, polar, hydrology, air quality, weather), Learn, Tools, Coverage. A division gets a nav entry only when its status is live.

## Page templates

| Template | Purpose | Required parts |
| --- | --- | --- |
| Home | Orient, show what is happening now, offer search | One-line promise, search, live headline module, link to coverage |
| Division hub | Entry to one science area | Plain intro, live headline data, key concepts, tools, sources, status badge |
| Monitor | Filterable live feed | Filters in URL, summary sentence, map and table (list/map toggle on mobile), chart, freshness, attribution |
| Event detail | One event explained | Key facts, tagged plain-language readings, map with context, nearby events, provider link, update history |
| Concept page | Explain an idea | Plain definition, worked example, calculator or visual if it helps, related live data |
| Calculator | Do the maths | Inputs with units, result sentence, working shown, limits stated |
| Location page (Phase 3) | Everything for a place | Only real data for that place; no thin generated pages |
| Coverage and trust | Honest status | Division status, sources, methodology, limits |
| Search results | Find things | Typed results with intent rows; empty state suggests real pages |
| Not found | Recover | h1, links to pages that exist |

## Not designed yet

Light theme, localisation, onboarding, accounts and alerts UI, 3D globe, data explorer. Each needs design and testing with users.

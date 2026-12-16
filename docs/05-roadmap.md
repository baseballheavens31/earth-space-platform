# 05. Roadmap and first milestone

Covers assignment items 10 and 11. Phase numbers match `targetPhase` in the division registry. Scope per phase is my proposal. Phases are targets, not promises: a division ships only when it can show real, sourced data.

## Phases

| Phase | Theme | Contents | State |
| --- | --- | --- | --- |
| 0 | Foundation | Monorepo, shared core, typed adapter, schema, seed, mock server, test and verification tooling, honest division registry | Done (see STATUS) |
| 1 | First working module | Earthquake monitor, event pages, magnitude explainer and calculator, search, coverage and methodology pages | Done in interim form (browser calls USGS directly; live behaviour unverified) |
| 2 | Data backbone and first live divisions | Create database, schedule ingestion, API layer, move UI to our data, public prerendering and SEO basics. Add space weather (SWPC, DONKI) and wildfires/land (FIRMS, EONET). Event engine v1 | In progress: database, scheduled USGS ingestion, provider cache, prerendering, space weather done and verified live. Also pulled forward from Phase 4: Sky, Asteroids, Stations. Remaining: UI reading earthquakes from our database, DONKI (needs NASA key), wildfires (needs FIRMS key) |
| 3 | Hazards hub and personal value | Cross-division hazards feed, location pages, accounts, saved places, email alerts (Resend), first paid-tier groundwork (Stripe) | Planned |
| 4 | Breadth | Weather, oceans, climate, astronomy, solar system, asteroids, satellites, missions, air quality, hydrology, polar, remote sensing | Planned |
| 5 | Depth and visualisation | Phenomena, 3D globe (CesiumJS), simulations, model comparison, anomaly detection | Planned |
| 6 | Platform | Public developer API, grounded AI assistant, professional workspaces, monetization tiers | Planned |
| 7 | Deep science | Biodiversity, Earth interior, advanced data explorer | Planned |

Division to phase: education tools 1; earthquakes and geology 2 (partial now); space weather 2; wildfires and land 2; hazards 3; weather, oceans, climate, astronomy, solar system, asteroids, satellites, missions, air quality, hydrology, polar, remote sensing 4; phenomena 5; biodiversity and Earth interior 7.

## First implementation milestone: earthquakes end to end

Goal: a visitor opens the site and sees real, current, sourced earthquake data served from our own database, with every claim checkable.

Exit criteria (all must be true, and demonstrated, not claimed):

1. The adapter and pages run against live USGS without errors; differences from assumptions are fixed and recorded in `STATUS.md`.
2. A Supabase project exists (with your approval), the migration is applied and the seed loaded; PostGIS spatial behaviour is tested for real.
3. The ingest worker runs on a schedule, and a failed run is visible and alerts someone.
4. The UI reads from our API, not from USGS in the browser.
5. Revisions and deletions from USGS are handled (the soft-delete gap closed).
6. Public pages are prerendered and pass an SEO and performance check on a real deployment.
7. Provider terms for USGS are read and recorded, with attribution shown.
8. Unit, integration and rendered-page checks pass in CI; accessibility scan clean; one human keyboard and screen-reader walkthrough done.

Work order: unblock access (hosts, project, keys) then live verification, then database and ingestion, then API and UI switch, then prerendering, then launch checks. Space weather and wildfires follow only after this milestone is solid.

## Not in scope until the milestone is done

Accounts, alerts, payments, the AI assistant, 3D globe, other divisions. Building them early would stack unverified assumptions on an unverified base.

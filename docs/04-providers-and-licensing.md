# 04. Provider shortlist and licensing

Covers assignment items 7 and 8. Source of truth in code: `packages/core/src/providers/catalog.ts` (feeds the `providers` seed).

**Read this first.** These notes come from public documentation and secondary sources collected in December 2026. The sandbox could not reach any provider site, so nothing was checked against live services or against the current legal terms. Every provider's `commercialUse` is `unverified` (Open-Meteo is `restricted`) until a person reads its current terms for our use case and records who and when. Public availability does not grant commercial redistribution rights; do not assume it.

## Shortlist for the first phases

| Provider | Key? | Use | Licence as understood | Rate and access notes | Phase |
| --- | --- | --- | --- | --- | --- |
| USGS Earthquake Hazards | No | Earthquakes | U.S. Government work, generally public domain; credit USGS; third-party content on USGS pages may differ | Summary GeoJSON feeds update about every minute; automated apps are told to prefer feeds over the search API | 2 |
| NOAA SWPC | No | Space weather: Kp, solar wind, X-ray flux, alerts | U.S. Government data; archive at NOAA NCEI | Static JSON/text on fixed cadences, no published limit. **JSON formats are being restructured (Service Change Notice 26-21)**, so validate every payload and alert on schema drift | 2 |
| NASA api.nasa.gov (DONKI, NeoWs, APOD) | Yes (free) | CMEs, flares, near-Earth objects | NASA open data; check imagery per dataset | Free key: 1,000 requests/hour. `DEMO_KEY`: 30/hour, 50/day per IP | 2 |
| NASA EONET v3 | No | Cross-hazard event index | NASA open data; linked imagery has its own terms | Separate rate-limit pool | 2 |
| NASA FIRMS | Yes (free MAP_KEY) | Active fires | NASA open data; acknowledgement text requested | 5,000 transactions per 10 minutes; each day of range counts; large requests can count as several | 2 |
| NWS API (api.weather.gov) | No | U.S. forecasts and alerts | Free U.S. Government data | **Descriptive User-Agent with a contact is required**, so it must be called from a server; limit unpublished (retry after about 5 s); U.S. only | 4 |
| CelesTrak | No | Satellite orbital elements | Free under a usage policy; Space-Track has a separate agreement limiting redistribution | About one download per ~2-hour update cycle; limits being enforced for large sets; use OMM/JSON because legacy TLE cannot hold catalogue numbers above 99999 | 4 |
| NASA/JPL SSD and CNEOS APIs | No | Asteroids, close approaches, impact risk | NASA/JPL public data | Limits not verified | 4 |
| Open-Meteo | No (free) | Weather model data | CC BY 4.0, attribution required | **Free API is non-commercial only; ad-supported or subscription sites count as commercial**; paid plan required | 4 |

## Live checks (16 Dec 2026)

USGS, SWPC (including the OVATION aurora file) and NASA EONET send `Access-Control-Allow-Origin: *`, so browsers can read them directly. JPL SSD/CNEOS and CelesTrak send no CORS header, so the site reads copies cached in our database. CelesTrak's fair-use guidance (about one download per update cycle) is met by a 2-hourly refresh shared by all visitors. Response formats for all four matched the adapters (see STATUS).

## The conflict that needs your decision

Open-Meteo's free tier does not cover a product with advertising or paid tiers, which is the brief's monetization model. Options:

1. Buy a commercial Open-Meteo plan when weather ships.
2. Use NOAA's own model data and NWS directly (public, but U.S. focused and heavier to process).
3. License another weather provider.

This is not urgent: weather is Phase 4. It must be settled before any weather page goes public.

## Licensing rules for this project

- Record, per provider: licence summary, attribution text, whether commercial use is permitted, who verified and when. The `providers` table holds it and the UI shows attribution next to data.
- Government-produced data is often public domain but not always (contractor or third-party material, imagery, logos). Check per dataset.
- Never claim a data product is "official" or "certified". The site states it is not an emergency warning system and links to official agencies.
- Cache within provider guidance and never poll per visitor. Our servers poll once; visitors read our copy.
- Do not redistribute bulk raw catalogues (for example Space-Track) through our own API without permission.
- Keep raw payloads for audit, but check licence terms before exposing them publicly.

## Not yet researched

- Basemap provider: terms, limits and uptime of the default hosted style have not been checked. Alternatives include a paid tile provider or self-hosted vector tiles.
- Providers for later divisions (oceans, climate reanalysis, air quality, hydrology, biodiversity, polar, remote sensing). They will be researched when their phase starts, and added to the catalogue only with a verified licence entry.
- Whether our own commercial plans (API tier, white label) can pass provider data onward. Needs a per-provider read.

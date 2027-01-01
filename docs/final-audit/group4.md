# Final pre-launch audit: group 4 (25 pages)

Reviewed 1 January 2027 from the prerendered HTML in `web/dist` plus each page's component, messages and FAQ. One standard search per keyword; facts checked against agency pages, papers or an independent calculation (astronomy-engine run by hand, textbook formulas).

Score = "best result for its keyword", 1 to 5, before → after fixes.

| Path | Keyword | Score | What ranks / our edge | Fixes made | Open issues |
|---|---|---|---|---|---|
| /alerts | aurora earthquake storm alerts | 3 → 3 | App-store apps (earthquake-only, aurora-only). Ours: one free browser alert for aurora, quakes, US warnings, eclipses, no account. | h1 was just "Alerts"; now "Aurora, earthquake and storm alerts", matching the title. Lede now mentions the free eclipse and meteor shower reminders the form offers. | Needs a working browser to judge; prerender shows "Checking this browser…". Utility page, low search demand. |
| /barometric-pressure | barometric pressure near me | 4 → 4 | NWS explainer pages, USU station graphs, apps. Ours: live NWS station reading, trend, 48 h past + 72 h model outlook, any place. | Title and description promised only "the last 48 hours" and "NWS station", but the page also charts the next three days and uses a model outside the US (the translated titles already said so). Title now "Barometric pressure near me: last 48 hours and 3-day outlook" (60), description fixed (142). | None. |
| /climate-normals | climate normals by month | 4 → 4 | NCEI products/quick access, NWS office tables. Ours: nearest station's NOAA normals for any US place, ERA5 averages worldwide. | None needed. | NCEI's own quick-access tool has daily normals too; we show monthly. |
| /dark-sky-places | dark sky places near me | 5 → 5 | Listicles (Lonely Planet, REI, Nat Geo, AAA). None sort the 283 certified places by distance from you with a stargazing forecast link each. | None. | List dated 25 Dec 2026; recheck quarterly. |
| /drought | US drought map this week | 3 → 3 | droughtmonitor.unl.edu (the map itself, county detail), drought.gov (search by location). Ours: state tile map, share per state, 2-year trend, plain-language levels. | FAQ "Is my area in a drought?" implied a detailed map; now says honestly this is state level and points to the Drought Monitor's county map. "Will the drought get better?" was a bare link; now explains CPC monthly and 3-month outlooks and that ending drought takes weeks to months of rain. | Behind the official map for "my county". A county or place lookup (USDM has a county statistics service) would lift it to 4. |
| /earthquake-size-comparer | earthquake size comparison calculator | 5 → 5 | USGS "How much bigger" calculator (energy and amplitude only), Omni. Ours adds real quakes from the catalogue, fault length to scale, TNT/Hiroshima, frequency. | Fault-length line read "about 461 miles long against about 8" with no unit; unit added in all five languages. Checked: M6 vs M9 = 31,623× energy, 1,000× amplitude, Wells-Coppersmith lengths 12.6 km and 741 km, M6 ≈ 15 kt TNT. | None. |
| /escape-velocity-calculator | escape velocity calculator | 5 → 5 | Omni, calctool, many single-formula calculators. Ours: answer first, every body, any height, orbit speed, period, Schwarzschild radius, table. | None. Checked Moon 2.38, Mars 5.02, ISS height 10.83 km/s (3.17 km/s more than orbit), Sun at 1 AU 42.1 km/s. | None. |
| /fog-visibility | fog visibility near me | 3 → 3 | NWS fog safety pages, Purdue MRCC, Fox Weather explainer. Ours: live visibility and 48 h fog timing for the place. | FAQ said "dense fog warnings"; the NWS product is an advisory. Rewrote the answer to add what others lack (fog under 1 km vs mist above it) and the US quarter-mile advisory; the mist distinction added in es, pt, de, fr too. | Outside the US the lede promises "a global weather model"; fine. Thin text around the live block, but it answers the intent. |
| /gravitational-waves | gravitational wave alerts | 4 → 4 | ligo.org detections page, university news on GWTC-5.0 and GWTC-6.0. Ours: live GraceDB alerts plus catalogue table. | None. Verified GWTC-6.0 (16 Dec 2026, 100 new, 490 total, completes O4) and GWTC-5.0 (390). | Between runs there are no new alerts: the live list will look quiet until O5. |
| /how-has-my-climate-changed | how has the climate changed where I live | 4 → 4 | News tools (FlowingData, Climate Central type pieces), kids' articles. Ours: any place, warming stripes since 1950, hot and frost days. | Body said the world is 1.2 °C warmer over the last ten years while the FAQ said 1.3 °C. With 2025 at 1.44 °C (WMO) the latest ten-year mean is about 1.27 °C; body now says 1.3 in all five languages. | None. |
| /largest-earthquakes | largest earthquakes in history | 4 → 4 | USGS "20 largest", Live Science, Wikipedia lists. Ours: live full M8+ list since 1900, pre-1900 greats, energy comparison. | None. Checked Valdivia 9.5 = 5.6× the energy of M9.0 (10^0.75). | None. |
| /light-travel-time | how long does light take from the sun | 4 → 4 | Sky at Night, Smithsonian, Universe Today (one fixed answer). Ours: today's value, every planet, 20-year extremes, radio round trip. | FAQ said sunlight time varies "by about 8 seconds"; the range is about 17 s (8 min 10 s to 8 min 27 s, matching the body). Fixed in all five languages. Checked 1 Jan 2027: 490.7 s = 8 min 11 s. | None. |
| /month | January 2027 night sky | 4 → 4 | EarthSky, AstroBackyard, Sterngucker, Star Walk. They have more narrative; ours combines sky, quakes and temperature, computed. | None. Checked Venus greatest elongation 3 Jan (47°), perihelion 3 Jan (147,104,000 km), full Moon 22 Jan 12:17 UTC at 357,600 km. | Competitors add conjunction dates (Moon–Venus etc.) that our month summary lists only on /night-sky. |
| /moonrise-moonset | moonrise and moonset times | 4 → 4 | timeanddate, USNO, Almanac, Griffith tables. Ours: month table for any place with direction and illumination. | "On one or two days a month it does not rise or set at all before midnight" was confusing; now says that about once a month one date has no moonrise and another no moonset. All five languages. | None. |
| /ozone-layer | ozone hole size | 4 → 4 | NOAA/NASA 2026 ozone hole releases, WMO news. Ours: every year since 1979 with rank, live from Ozone Watch. | None. "Latest UN assessment (2022)" is still true today. | The WMO/UNEP 2026 assessment summary is due January 2027: update the 2022 reference and the "around 2066" year when it is out (owner). |
| /planetary-k-index | planetary k-index now | 5 → 5 | NOAA SWPC product page, SpaceWeatherLive, Wikipedia. Ours: latest Kp, week, forecast, "Kp you need here", G-scale table, Kp↔ap converter. | None. Checked Kp 5o = ap 48, Kp 9o = 400; 9o reached in 1989, 2003, 2024. | None. |
| /privacy | (brand page) | n/a | Not a search target. Clear, specific, dated 26 Dec 2026. | None. | None. |
| /river-levels | river levels near me | 4 → 4 | USGS NWIS state lists, NOAA NWPS gauge pages, park pages. Ours: nearest gauges to any place, high/normal/low for the date, week chart. | None. | US only; stated. |
| /seasons | solstices and equinoxes 2027 | 4 → 4 | NWS, Griffith, Espace pour la vie, Star Walk. Ours: times in your zone, two years, day length for your place, equilux. | None. Checked all four 2027 times against astronomy-engine and USNO (20 Mar 20:24, 21 Jun 14:10, 23 Sep 06:01, 22 Dec 02:42 UTC). | None. |
| /snowfall-totals | snowfall totals near me | 4 → 4 | News storm roundups, NWS seasonal tables, AccuWeather. Ours: nearest station season to date vs normal, nearby reports, ERA5 outside the US with honest caveats. | None. | None. |
| /sun-today | the sun today | 4 → 4 | NASA SDO, ESA "Sun now", SWPC. Ours: six SUVI channels explained, live X-ray flux and flare list, safety line. | None. | None. |
| /this-year-vs-normal | this year vs normal temperature rain | 3 → 4 | NWS year-in-review pages, Climate Central; nothing for any place. | h1 was "2027 so far vs normal" (no keyword); now "This year vs normal: 2027 so far". Early-January fallback to the previous year already works. | Prerendered on 1 January it shows the new year with no complete month; the live page falls back to 2026. |
| /volcano-vei | volcanic explosivity index | 5 → 5 | Wikipedia, USGS, NPS, geology.com. Ours: full table, volume-to-VEI calculator, compare two eruptions, famous eruptions. | None. Checked VEI thresholds (0.1 km³ for VEI 4) and Pinatubo −0.5 °C. | "sulphur" and "sulfur" both used on the page (site-wide mix). |
| /whats-that-light | what is that bright light in the sky | 5 → 5 | NASA APOD "how to identify", RMG, Space.com Venus pieces. Ours actually computes what is bright in your chosen direction now. | None. | None. |
| /world-air-quality | world air quality index forecast | 3 → 3 | aqicn.org (world map, live monitors, 8-day forecast). Ours: CAMS model AQI and 4-day forecast for any place, honest about model limits. | h1 was just "Air quality" (also the name of the US AirNow page); now "Air quality anywhere in the world" (English only; translated h1s are already their only air page). | No world map and no ground monitors outside the US; aqicn is ahead on both. |

## Counts

- 5: 6 pages (dark-sky-places, earthquake-size-comparer, escape-velocity-calculator, planetary-k-index, volcano-vei, whats-that-light)
- 4: 14 pages
- 3: 4 pages (alerts, drought, fog-visibility, world-air-quality)
- n/a: privacy
- 2 or less: none

## Pages scoring 2 or less after fixes

None. No page to hold back.

## Issues in shared files or for the owner

- /ozone-layer: update the assessment reference (2022 → 2026) and the recovery year once the WMO/UNEP 2026 summary is out (due January 2027).
- Spelling is mixed site-wide (sulphur/sulfur, colours/color). Not changed.
- Prerendered pages are built on a given day: /this-year-vs-normal and /month read right only when the build is recent. Keep the daily rebuild running.

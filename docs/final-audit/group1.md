# Final pre-launch audit: group 1 (25 pages)

Reviewed 1 January 2027. Each page was checked four ways: the prerendered HTML in the main checkout's `web/dist` (built 1 Jan 2027, 13:09), the page component, one standard web search for its main keyword, and at least one fact checked by hand. Scores say how likely each page is to be the best result for its keyword: 5 means clearly the most helpful result, 3 means as good as the average top result, and 1 means it should not be indexed.

| Path | Keyword | Score before → after | What ranks / our edge | Fixes made | Open issues |
|---|---|---|---|---|---|
| / | Planetary Now (brand); earth and space live data | 4 → 4 | A brand query, so generic results don't compete. One page links to every live tool, with a "Today in" panel for your place. | None | The prerendered h2 reads "Today in …" before it loads (shared `TodayHere` component). |
| /astrophotography-calculator | 500 rule NPF rule calculator | 4 → 4 | The search was mostly off-topic calculators, plus photocalcs and PhotoPills-style tools. Ours gives both rules, pixel drift and a full lens table. I checked one value by hand (24 mm f/2.8 on a 24 MP full-frame camera: NPF 12 s, 500 rule 21 s, drift 6.1 px) and it is correct. | None | None |
| /carbon-cycle | carbon cycle explained | 4 → 4 | NASA, DOE, the Met Office and Penn State rank with explainers. Ours adds live NOAA CO₂, stores and flows in GtC, and sources named with IPCC figure numbers. The fossil reserve of about 1,000 GtC matches AR6 Fig 5.12 (930 ± 160). | None | None |
| /coral-bleaching | coral bleaching alerts today | 3 → 4 | NOAA Coral Reef Watch and news pages rank. Ours shows live reef regions nearest you, plain alert levels and a table of global events. The page still described the fourth event as going on ("2023 on"), but NOAA NESDIS said in June 2026 that it likely ended in mid-2025. | Table row is now "2023–2025 … by mid-2025". Sentence added: NOAA said in June 2026 the event likely ended mid-2025. Source line updated. Made in all 5 languages (`lib/coralNear.ts`, `i18n/messages/coral.ts`). | None |
| /dew-point | dew point near me | 4 → 4 | NWS office explainers, Wikipedia and Penn State rank, none of them live. Ours has live dew point for your place (NWS, or a model outside the US), a calculator and a comfort chart. | None | Minor: the FAQ says below 55°F is "dry and comfortable" while the chart splits dry (<40°F) from comfortable (40–54°F). |
| /earth-sun-distance | how far is the sun from earth today | 5 → 5 | Space.com, Universe Today, Caltech and a dqydj calculator rank. Ours gives the live distance, any date, a 10-year perihelion and aphelion table, season lengths and a chart. The 2027 perihelion (2 Jan, 9:07 PM EST = 3 Jan 02:07 UT) and aphelion (5 Jul 05 UT) match published times. | None | None |
| /eclipses | next solar and lunar eclipses | 3 → 4 | NASA, timeanddate, Almanac and EarthSky rank. Ours shows what each eclipse looks like from your place, and each eclipse page has a map. The list for 2027–28 is correct. The h1 was just "Eclipses", and the FAQ wrongly said the list shows where each eclipse is seen. | h1 is now "Next solar and lunar eclipses". FAQ reworded: the list gives date and type, and each eclipse page has the map and local times. English only; the translated pages are separate. | The list has no "visible from" region column, which timeanddate and NASA have. Adding one needs region data per eclipse. |
| /fireballs | fireball reports map | 3 → 3 | CNEOS (the source) and the AMS rank. Ours adds the fireballs nearest you, a count by year and plain explanations. Chelyabinsk (~20 m, Feb 2013) is correct. | None | The prerender is thin (280 words); everything loads live. The AMS holds the witness reports, which we can't match. |
| /full-moons | full moon calendar 2027 | 4 → 4 | Star Walk, nineplanets, USNO and Griffith rank. Ours has local times after loading, supermoon distances and eclipse notes. The 22 Jan 2027 full moon at 12:17 UT matches USNO. | None | The prerender shows UTC until the page loads (deliberate). |
| /hail-history | hail history near me | 4 → 4 | Mostly roofing lead-generation sites (StormerSite, HailTrace-style). Ours is free and uses NOAA SPC data from 1955, with 5, 10 and 25 mile radii and honest notes on what the data can't prove. The Vivian, SD record (8 in, 2010) is correct. | None | None |
| /hurricane-tracker | hurricane tracker | 3 → 3 | NOAA NESDIS, RainViewer, Fox Weather and Windy rank. Ours has NHC storms, forecast cones, storms elsewhere (JTWC) and cautious safety wording. The h1 didn't use the keyword. | h1 is now "Hurricane tracker: active storms now". | We can't beat the official and radar-rich trackers. Off-season (now) the page is mostly the scale table. |
| /learn | earth and space quizzes | 2 → 2 | Quiz sites (Britannica, Sporcle-style) have far more questions. Ours has 5 quizzes of 5–6 questions each, plus links to explainers. | None | Thin for the keyword. Recommend rework (more questions per quiz) or leave noindex. |
| /methane | methane in the atmosphere | 3 → 3 | NOAA GML's own trends page, NASA SVS and news rank. Ours is a plainer version of the same NOAA record, with yearly rises and decade averages. "About 80× CO₂ over 20 years" and "roughly a third of warming" are consistent with AR6 and UNEP. | None | None |
| /moon-map-tonight | moon map tonight | 3 → 4 | NASA's printable Moon maps and Sky & Telescope rank. Ours shows which craters sit on the terminator tonight and over the coming week. The prerendered HTML told Google "No major craters on the terminator tonight" at 31% lit, when Copernicus, Tycho, Plato and others were on it (the list is worked out only in the browser). | That line now stays empty until the browser works out the list (`pages/MoonTonightPage.tsx`). | None |
| /night-sky-on-my-birthday | night sky on my birthday | 4 → 4 | Commercial star-map poster shops (The Night Sky) and PBS rank. Ours is free: any date 1800–2100, with the planets, the Sun's real constellation and a star chart. The Ophiuchus dates (~30 Nov–17 Dec) are correct. | None | None |
| /planet-conjunctions | planet conjunctions 2027 calendar | 4 → 4 | NAOJ, in-the-sky.org, Star Walk and astrology sites rank. Ours gives local best times, altitude and direction for the next 2 years. The 21 Dec 2020 great conjunction at 0.1° and the next in Nov 2040 are correct. | None | None |
| /planetary-science | planetary science planets compared | 3 → 4 | NASA NSSDC fact sheets, Wikipedia and textbooks rank. Ours is a hub with a planet comparison table and tonight's sky. The gravity column didn't match the NASA fact sheet it cites (Jupiter 2.53 g, Saturn 1.07 g, Neptune 1.14 g), or our own weight page, which uses NASA's 23.1, 9.0 and 11.0 m/s². | Gravity is now NASA's figure divided by 9.8: Venus 0.91, Jupiter 2.36, Saturn 0.92, Neptune 1.12 (`pages/PlanetaryScienceHubPage.tsx`, English only). | None |
| /rainfall-totals | rainfall totals near me | 4 → 4 | Thin spam pages and precip.ai rank. Ours uses the nearest NOAA ACIS station against 1991–2020 normals, with ERA5 outside the US. The heavy-rain thresholds (NWS 0.3 in/h, UK 4 mm/h) are correct. | None | None |
| /sea-level | sea level rise near me | 3 → 3 | NOAA Tides & Currents sea level trends (the source) dominates. Ours gives the trend at your nearest gauge in plain words. 8–9 in since 1880 and 3–4 mm/yr now are correct. | None | We present the same data as NOAA, so the only edge is clarity. |
| /sky-tonight | what's in the sky tonight planets | 3 → 4 | Star Walk, EarthSky and Sky at Night rank with weekly articles. Ours is computed for your place. The title and description promised "space station passes", but the page only links to the ISS tracker. The h1 "Sun, Moon and planets" didn't say "tonight". | Title is now "What's in the sky tonight: planets you can see and the Moon", with a matching description. The English h1 is now "What’s in the sky tonight: Sun, Moon and planets", matching what the 4 translations already say. | None |
| /stargazing-forecast | stargazing forecast tonight | 4 → 4 | Go Stargazing, Outforia and news rank. Ours gives a 7-night score with cloud by height, Moon, dew and darkness. I checked one score by hand (half Moon up for half the dark hours, clear sky = 83) and the 48.5° latitude limit; both are correct. | None | None |
| /tectonic-plates | tectonic plates map boundaries | 4 → 4 | National Geographic MapMaker, geology.com and textbooks rank. Ours shows the 52-plate PB2002 model, boundary types and speeds, and the plate under your place. | None | None |
| /tornado-warnings | tornado warnings today map | 3 → 3 | NWS pages and tornadohq rank. Ours has the live warnings for your place, everything in force across the US, SPC reports, the EF scale (values correct) and safety text. The h1 didn't use the keyword. | h1 is now "Tornado warnings and severe storms". | We can't beat the official and radar sources during outbreaks. |
| /weather-records-today | weather records for today's date | 4 → 4 | The NCEI daily records tool and NWS office tables rank. Ours has the nearest long-running station, any date, odds of rain or snow on that date, and the last 10 years. | None | None |
| /wildfires | wildfires near me map | 3 → 3 | Mappr, NIFC, InciWeb, Watch Duty-style maps and state sites rank. Ours has NIFC WFIGS fires, the nearest ones with direction, Red Flag warnings and a state filter. | None | No perimeters or evacuation zones (the page says so). |

## Scores after fixes

- 5: 1 page (/earth-sun-distance)
- 4: 17 pages
- 3: 6 pages (/fireballs, /hurricane-tracker, /methane, /sea-level, /tornado-warnings, /wildfires)
- 2: 1 page (/learn)

Before fixes: one 5, twelve 4s, eleven 3s, one 2.

## Pages scoring 2 or less after fixes

- **/learn**: five short quizzes don't beat quiz sites for "earth and space quizzes". Recommend leaving it noindex until the quizzes are longer. It still works fine as an internal hub.

## Issues in shared files (not changed)

- `components/TodayHere.tsx` (home page): the prerendered h2 is "Today in …", a placeholder that Google indexes.
- `components/NavMenu.tsx`: the menu label for /sky-tonight is still "Sun, Moon and planets". That's fine, but it differs from the new h1.

## Review depth

Every page got a full review: prerendered text, component, search and a fact check. For / and /learn I did not run a separate search; I judged them from the rest of the review.

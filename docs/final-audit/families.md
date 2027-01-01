# Final audit: templated page families (group "families", branch au-a8)

Scope: every indexable English page of the city, country, constellation, eclipse, meteor shower, month and full moon
families (1,261 URLs in `en-urls.json`). Templates were read in depth; pages were checked by a scan of every
prerendered file (title, description, h1, FAQ, broken words) plus a manual read of a sample. Scores are 1–5 for
"best result for its keyword" (3 = as good as the average top result), before → after this round.

## Checks against outside sources

| Check | Ours | Source | Result |
|---|---|---|---|
| Sydney, 1 Jan 2027 | rise 5:47:18, set 20:09:21, 14 h 22 min | sunrise-sunset.org: 5:47:20, 20:09:21, 14 h 22 min | within 2 s |
| Kathmandu, 1 Jan 2027 | rise 6:54, set 17:19 | time.now: 06:54, 17:19 | match (sunrisesunset.io is ~6 min off: it adds the 1,400 m elevation) |
| Reykjavík, 21 Jun | rise 2:55, set 00:03 next day, 21 h 08 min (after fix) | timeanddate: 2:55, 12:03 am, 21:08:28 | match; before the fix we printed "0 hours 0 minutes" and "The Sun does not rise" |
| Oslo time zone line | DST 28 Mar and 31 Oct 2027 | EU rule (last Sundays) | correct |
| Constellations (12) | area rank, brightest star, best month | Wikipedia infoboxes / IAU | all area ranks right (Hydra 1st, Virgo 2nd, UMa 3rd, Orion 26th, Equuleus 87th, Crux 88th); best month matches Wikipedia for 11 of 12 (Cassiopeia: ours October, Wikipedia November; RA 23h36 sits on the boundary); Rigel shown 0.2 (usual 0.13, variable 0.05–0.18) |
| Meteor shower rates | Perseids 110, Leonids 15 | IMO working list: 100 and 10 | **fixed** |
| Eclipse visibility | 2029-07-11 and 2029-12-05 partials seen from 0 of our 989 cities | NASA/Wikipedia: far south of South America and Antarctica only | pages have nothing for their search |

## Family and sample table

| path | keyword | score | what ranks / our edge | fixes made | open issues |
|---|---|---|---|---|---|
| /cities/<country>/<city> (985) | sunrise sunset <city> | 3 → 3 | timeanddate, sunrise-sunset.org, sunrisesunset.io, time.now, alpenglow: today's times, month table, year graph, twilight, golden hour, moon, earliest/latest sunrise. We match those (today, day-by-day month, year chart, twilight, Moon, earliest sunset FAQ) and add aurora chance, coming eclipses, live weather, your-clock difference | after-midnight sunset (core `sunDay`), "1 minutes"/"0 minutes" plurals, 0% eclipses hidden, country crumb now visible (matches the JSON-LD breadcrumb) | today's times and the month table are only in the hydrated page ("Working out today's times…" in the HTML); no elevation note; no city above the Arctic Circle (no Tromsø) so the midnight sun branch is never used |
| sample: Oslo, Bergen, Helsinki, Reykjavík, Anchorage, Moscow | sunrise sunset <city> | 3 → 3 (Reykjavík 2 → 3) | as above; white-nights FAQ is a real edge | Reykjavík solstice row and FAQ fixed | — |
| sample: Quito, Singapore, Nairobi, Iquitos, Lima, Colombo, Caracas | sunrise sunset <city> | 3 → 3 | "hardly changes near the equator" line is right | — | — |
| sample: Sydney, Adelaide, Auckland, Hamilton NZ, Cape Town, Buenos Aires, San Juan AR | sunrise sunset <city> | 3 → 3 | southern solstices and DST dates correct | — | — |
| sample: Kathmandu (+5:45), Kolkata/Hyderabad IN (+5:30), Tehran (+3:30), Kabul (+4:30), Yangon (+6:30), Adelaide (+9:30) | sunrise sunset <city> | 3 → 3 | zone names and offsets correct | Kolkata's "0% of the Sun covered" 2030 eclipse no longer listed | — |
| sample: same names (Hamilton CA/NZ, Tripoli LY/LB, Hyderabad IN/PK, San Juan PR/AR, Valencia/Barcelona ES/VE) | sunrise sunset <city> | 3 → 3 | titles add the country, slugs distinct | — | the in-page FAQ uses the bare name ("When is the longest day in Hamilton?") |
| sample: Honolulu, Phoenix (no DST), Tokyo | sunrise sunset <city> | 3 → 3 | "no daylight saving time" lines right | — | Honolulu shows "None in the next few years" for solar eclipses (true within the 10-eclipse window) |
| /cities/<country> (119 indexable) | sunrise sunset <country> | 3 → 3 | timeanddate country lists: one row per city; ours has the same plus the day-length range and time zones | "all 2 cities" → "both cities" (22 pages), plurals | 119 "Other countries" links on every page; the link-builder sentence "open the full list of 989 cities, Bergen included" reads oddly (shared tool) |
| /cities | sunrise sunset cities | 3 → 3 | a directory with search; fine | — | — |
| /constellations/<name> (88) | <name> constellation | 3 → 3 | starwalk, timeanddate, National Geographic, NASA, Farmers' Almanac, space.com: all start with the belt/asterism for famous ones. Ours: tonight's rise/set for your place, chart, star table with distances, deep-sky list, myth | "Where does the name X come from?" now answers with the story's first sentence where the Latin and English names are the same (Orion, Cassiopeia, Andromeda…), in all five languages | "How to find" starts from the brightest star (Rigel), not Orion's Belt, the Big Dipper pointers, the W of Cassiopeia: a per-constellation hop in five languages would lift the famous ones to 4 |
| /constellations | constellations list | 3 → 3 | — | — | — |
| /eclipses/<date>, central and big partials (2027-02-06, 2027-08-02, 2028-01-26, 2028-07-22, 2029-01-14, 2030-06-01, 2030-11-25, 2031-05-21, 2031-11-14) | solar eclipse <month> <year> | 3 → 3 | NASA, timeanddate, Wikipedia, eclipse-chasers: maps, city tables. Ours: map, 52-city table, your-place times, safety | — | no FAQ; no one-line "visible from …" summary in words above the map (the table is the only text) |
| /eclipses/2029-06-12 (small partial, northern Europe, 28% at most) | solar eclipse june 2029 | 2 → 2 | — | — | thin; keep only if a "where it can be seen" sentence is added |
| /eclipses/2029-07-11, /eclipses/2029-12-05 (partials seen from no city we cover) | solar eclipse july / december 2029 | 1 → 1 | Wikipedia/NASA say "far south of South America, Antarctica"; we only say "not visible from" 52 cities | — | **recommend noindex** |
| /eclipses/<date>, total and partial lunar (2028-01-12, 2028-07-06, 2028-12-31, 2029-06-26, 2029-12-20, 2030-06-15) | lunar eclipse <month> <year> | 3 → 3 | UTC stages, where the Moon is up, your place | — | no FAQ |
| /eclipses/<date>, deep penumbral (2027-02-20, 2027-08-17, 2030-12-09, 2031-05-07, 2031-10-30) | lunar eclipse <month> <year> | 3 → 3 | — | — | — |
| /eclipses/2027-07-18 (25-minute penumbral graze), /eclipses/2031-06-05 (97 minutes) | lunar eclipse july 2027 / june 2031 | 1 → 2 | — | new note in five languages: "very shallow … too slight to see by eye" (shown when the penumbral phase lasts under two hours) | **recommend noindex** for 2027-07-18 (nothing to see, nothing else on the page); 2031-06-05 can wait until 2030 |
| /meteor-showers/<name> (10) | <shower> <year> | 2 → 3 | EarthSky, AMS, timeanddate, space.com, IMO: peak date, Moon this year, rates, where in the world, history | new prerendered "this year" paragraph (Moon at the peak, whether it is a good year, the darkest of the next five) and a hemisphere line (where the radiant never rises) in five languages; Perseids ZHR 110 → 100 and Leonids 15 → 10 (IMO) | no FAQ; no history paragraph (2001 Leonid storm, Halley for Orionids, Phaethon for Geminids) |
| /month/2027-01, /month/2027-02 (and /month, canonical to 2027-01) | <month> 2027 night sky | 3 → 3 | EarthSky, Sky & Telescope, In-The-Sky, NASA What's Up: planets, Moon, events. Ours: all of that in one table plus quakes and temperature | — | no FAQ |
| /month/2026-01 … /month/2026-12 | <month> 2026 night sky | 2 → 2 | searches for a past month's sky are few; the page is a recap (quakes, temperature) | — | consider noindex for past months, or retitle as a recap |
| /full-moons/<month> (12) | full moon <month> 2027 | 3 → 3 | timeanddate, Farmers' Almanac, EarthSky, space.com: date, time, name. Ours: local time, rise/set, distance, how high it rides, five years ahead | — | no FAQ; the name section is one sentence |
| /full-moons | full moon calendar 2027 | 3 → 3 | — | — | — |

## Counts by score (after fixes)

- 3: cities (985), countries (119), /cities, constellations (89), central and big-partial solar eclipses (9), lunar eclipses except the two grazes (11), meteor showers (10), months 2027 (2 + /month), full moons (13).
- 2: /eclipses/2029-06-12, /eclipses/2031-06-05, /eclipses/2027-07-18, /month/2026-01 … 2026-12 (12).
- 1: /eclipses/2029-07-11, /eclipses/2029-12-05.

## Pages scoring 2 or less: recommendation

- **Noindex**: /eclipses/2029-07-11, /eclipses/2029-12-05 (seen from no covered city), /eclipses/2027-07-18 (too shallow to see).
- **Noindex or rework**: /eclipses/2029-06-12, /eclipses/2031-06-05, /month/2026-01 … /month/2026-12.

## Issues in shared files (not changed)

- `tools/build-page-links.ts`: the parent sentence on country pages ("To look beyond this country (Norway), open the full list of 989 cities, Bergen included.") reads like a link for search engines; the home sentence ("… is one of the pages on a site with …") is the same on every page.
- `packages/core` is shared by every page: `sunDay` now takes the sunset after sunrise when the first sunset of the day is the previous evening's (Reykjavík in June). Only places where the Sun sets after local midnight change. The worktree's `node_modules` links to the main repo's core, so the fix (and the IMO rates) show only after merge.
- The eclipse, meteor shower, month and full moon families have no FAQ at all (all other families do).

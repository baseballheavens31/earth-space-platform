# Translations (Spanish and Brazilian Portuguese)

Plans: Spanish audit and plan, and the Brazilian Portuguese plan (Claude Docs linked from STATUS.md).

## How it works
- `web/src/i18n/locales.ts`: languages, address prefixes (/es, /pt), html lang, hreflang (pt-BR and pt), og:locale, Intl tags.
- `web/src/i18n/twins.ts`: the one table of which pages are translations of each other. It drives hreflang, the sitemap's alternates, the header language switch and the "English version" link. A page is listed only when its translation is complete; listing it makes it public in that language. Translated addresses are permanent.
- `web/src/i18n/messages/*.ts`: text per language. The Spanish and Portuguese objects must match the English keys and signatures, so a missing string fails `tsc`.
- `web/src/i18n/format.ts`: dates, times (24-hour outside English) and numbers per language. `places.ts`: city names and country names (from Intl.DisplayNames).
- `useI18n()` gives a page its language (from the address), shared text and formats. The layout sets `<html lang>` and shows the language switch (EN · ES · PT); it never redirects.

## Checks
- `src/i18n/i18n.test.ts`: every listed translation is a prerendered page; versions point at each other both ways; every eclipse page exists in all three languages; translated titles up to 65 characters and descriptions 70 to 165; no English left in translated strings; formats.
- `tools/check-i18n-html.mjs` runs at the end of `npm run build`: on the built HTML, lang, self canonical, real Spanish or Portuguese text in the prerendered body, reciprocal full-URL hreflang with x-default to English, and matching sitemap alternates. The build fails on any problem.

## Translated so far
- Constellations and the list of 88: /es/constelaciones/<slug>, /pt/constelacoes/<slug>, /de/sternbilder/<slug>, /fr/constellations/<slug> (Latin slugs kept).
- City pages and the city list: /es/ciudades/<slug>, /pt/cidades/<slug>, /de/staedte/<slug>, /fr/villes/<slug> (English slugs kept).
- Hurricanes (French only, for the Antilles and French Guiana): /fr/ouragans. Spanish has /es/huracanes; no Portuguese or German page (little hurricane risk for those audiences).
- Month by month: /es/mes/YYYY-MM, /pt/mes/YYYY-MM, /de/monat/YYYY-MM, /fr/mois/YYYY-MM (same months as English; no undated twin of /month).
- Moon calendar: /es/calendario-lunar, /pt/calendario-lunar, /de/mondkalender, /fr/calendrier-lunaire.
- Sunrise and sunset: /es/amanecer-y-atardecer, /pt/nascer-e-por-do-sol, /de/sonnenaufgang, /fr/lever-et-coucher-du-soleil.
- Earthquakes today: /pt/terremotos, /de/erdbeben, /fr/seismes (and the hand-written /es/terremotos).
- Aurora forecast: /es/auroras, /pt/auroras, /de/polarlicht, /fr/aurores.
- Moon pages: /pt/fases-da-lua, /de/mondphasen, /fr/phases-de-la-lune (and the hand-written /es/luna).
- Meteor showers page in all four languages (/es/lluvias-de-estrellas, /pt/chuvas-de-meteoros, /de/sternschnuppen, /fr/etoiles-filantes).
- Sky and space pages (batch t10; routes, menu, home-page and FAQ entries in `web/src/i18n/batches/t10.ts`, questions in `t10Faqs.ts`, shared words in `messages/t10Shared.ts`):
  - Sky tonight: /es/cielo-esta-noche, /pt/ceu-esta-noite, /de/sternenhimmel-heute, /fr/ciel-ce-soir
  - Star chart: /es/mapa-estelar, /pt/mapa-celeste, /de/sternkarte, /fr/carte-du-ciel
  - Stargazing forecast: /es/prevision-astronomica, /pt/previsao-astronomica, /de/astrowetter, /fr/meteo-astronomique
  - Sun path: /es/trayectoria-del-sol, /pt/trajetoria-do-sol, /de/sonnenverlauf, /fr/course-du-soleil
  - Solar cycle: /es/ciclo-solar, /pt/ciclo-solar, /de/sonnenzyklus, /fr/cycle-solaire
  - Starlink: /es/satelites-starlink, /pt/satelites-starlink, /de/starlink-satelliten, /fr/satellites-starlink
  - Space junk: /es/basura-espacial, /pt/lixo-espacial, /de/weltraumschrott, /fr/debris-spatiaux
  - Voyager and other spacecraft: /es/donde-esta-la-voyager, /pt/onde-esta-a-voyager, /de/wo-ist-voyager, /fr/ou-est-voyager
  - Not translated: /smoke-forecast, /snow-depth and /snowfall-totals (NOAA data for the US only).
- Batch t06 (sky, Moon, Mars and data pages; routes, menu labels and home cards in `web/src/i18n/batches/t06.ts`, questions in each message file): light pollution (/es/contaminacion-luminica, /pt/poluicao-luminosa, /de/lichtverschmutzung, /fr/pollution-lumineuse), light travel time (/es/cuanto-tarda-la-luz, /pt/quanto-tempo-a-luz-leva, /de/lichtlaufzeit, /fr/temps-lumiere), magnetic declination (/es/declinacion-magnetica, /pt/declinacao-magnetica, /de/magnetische-deklination, /fr/declinaison-magnetique), Mars rover photos (/es/fotos-de-marte, /pt/fotos-de-marte, /de/mars-rover-bilder, /fr/photos-de-mars), methane (/es/metano-en-la-atmosfera, /pt/metano-na-atmosfera, /de/methan-in-der-atmosphaere, /fr/methane-atmosphere), sources and methodology (/es/fuentes-y-metodologia, /pt/fontes-e-metodologia, /de/datenquellen-und-methodik, /fr/sources-et-methodologie), Milky Way calendar (/es/calendario-via-lactea, /pt/calendario-via-lactea, /de/milchstrasse-kalender, /fr/calendrier-voie-lactee), Moon distance (/es/distancia-tierra-luna, /pt/distancia-da-lua, /de/mondentfernung, /fr/distance-terre-lune), Moon landing sites (/es/lugares-de-alunizaje, /pt/locais-de-pouso-na-lua, /de/mondlandestellen, /fr/sites-d-alunissage) and the Moon map (/es/mapa-de-la-luna, /pt/mapa-da-lua, /de/mondkarte, /fr/carte-de-la-lune). Translated pages show distances in kilometres; the light travel time page keeps its miles/km switch.
- All six widgets (?lang=es|pt|de|fr).
- Header menu, footer and theme controls on translated pages.
- Eclipse event pages (every eclipse in the next five years): /es/eclipses/<date>, /pt/eclipses/<date>, with Brazilian and Latin American cities and local formats.
- /pt home and /pt/eclipses list (new); the five hand-written Spanish pages (unchanged, now driven by the same table).
- Batch t01 (all four languages; entries in `web/src/i18n/batches/t01*.ts`): asteroid impact calculator, 500 rule/NPF calculator, barometric pressure, bright satellites, brightest stars, carbon cycle, asteroids passing Earth, climate (CO₂, temperature, sea ice). Translated pages now show their own FAQ (`t01Faqs.ts`) under a translated heading.
- Batch t14 (entries in `web/src/i18n/batches/t14*.ts`, text in `messages/peopleInSpace.ts`): how many people are in space right now (/es/cuantas-personas-hay-en-el-espacio, /pt/quantas-pessoas-estao-no-espaco, /de/wie-viele-menschen-sind-im-weltall, /fr/combien-de-personnes-dans-l-espace). Stations, roles, agencies (Roscosmos, ASC in French) and countries are translated; people's, missions' and launch sites' names stay as Launch Library writes them. Distances in km.
- Batch t13 (entries in `web/src/i18n/batches/t13*.ts`): astronomy calendar (/es/calendario-astronomico, /pt/calendario-astronomico, /de/astronomie-kalender, /fr/calendrier-astronomique; event words and the .ics file text in `messages/astroCalendar.ts`, event IDs stay English so re-imports update the same entries) and My places (/es/mis-lugares, /pt/meus-lugares, /de/meine-orte, /fr/mes-lieux; noindex in every language through `noindex` in its message file, which `lib/simpleRoutes.ts` passes on). Not translated yet: /for-teachers (long lesson texts) and the wildfire hotspots section (/wildfires has no twins).
- Shared: place picker, skip link, language switch.

## English-only pages (reviewed 1 Jan 2027)
Every indexed English page in `routeMeta.ts` with no twin in `twins.ts` or a batch (noindex pages and the city, constellation, month, eclipse and meteor shower families left out): 45 pages. Readers: ES = Spain, LatAm = Latin America, BR/PT = Brazil and Portugal, DACH = Germany, Austria, Switzerland, FR = France, Belgium, Canada. "Clash" = a translated page would compete with an existing translated slug or keyword.

Decisions: **translated** (done), **translate** (worth it, next batch, in the order listed in the summary below), **some** (only some languages), **English** (leave English-only).

| Page | Data covers | Would those readers search for it? | Clash | Decision and reason |
|---|---|---|---|---|
| /people-in-space | Worldwide (everyone in orbit) | Yes, all five ("cuántas personas hay en el espacio", "wie viele Menschen sind im All") | No | **translated** (t14) |
| /astronomy-calendar | Worldwide | Yes, high ("calendario astronómico 2027", "Astronomie-Kalender 2027", "calendrier astronomique 2027") | No: /es/mes/* and /es/cielo-nocturno-este-mes target one month | **translate** first: highest search value; the event titles come from `lib/astroCalendar.ts` and need their own translated builder |
| /planetary-positions | Worldwide | Yes ("posición de los planetas hoy", "Planetenstellung heute", "position des planètes aujourd'hui") | No: /es/planetas is the solar-system overview | **translate** |
| /planetary-nebula | Worldwide, evergreen | Moderate (astronomy hobbyists in all five) | No | **translate** |
| /volcanoes | US alert levels, plus this week's eruptions worldwide and the nearest volcanoes | Yes in LatAm (Mexico, Guatemala, Chile, Ecuador), DACH/FR moderate | Slight with /es/volcan-yellowstone (different keyword) | **translate** once the page leads with the worldwide part; the US alert table must say it is the USGS list |
| /events | Worldwide (NASA EONET) | Moderate | No | **translate** |
| /radio-blackout | Worldwide | Niche but real (amateur radio, strong in DACH) | No; the flare words are already translated (`FlareMessages`) | **translate** |
| /seismograph | Global station network (EarthScope) | Moderate ("sismógrafo en vivo", "Seismograph live") | Slight with /es/terremotos (different keyword) | **translate**; earthquake wording goes to native review |
| /wildlife | Worldwide (GBIF) | Moderate | No | **translate** (species common names come from GBIF in English: needs a per-language name source first) |
| /satellite-catalog | Worldwide | Low | No | **translate** later, low priority |
| /place | Worldwide hub (aurora, sky, ISS), hazards partly US | Yes, but it repeats the translated city pages | Yes: /es/ciudades/* already answer "your place" | **English** for now; revisit after its pieces are all translated |
| /learn | Worldwide quizzes and guides | Moderate | /es/magnitud-de-un-terremoto already translated one guide | **translate** later: large text, translate guide by guide |
| /planetary-science | Worldwide hub | Low (hub of pages mostly already translated) | Yes, with /es/planetas | **English** |
| /hurricane-history | Atlantic and eastern Pacific (HURDAT, since 1851/1949) | Yes in Mexico, Cuba, Puerto Rico, Dominican Republic, Central America; FR Antilles; not BR, not DACH | No | **some**: Spanish and French only, like /es/huracanes and /fr/ouragans (next batch) |
| /hurricane-seasons | Atlantic and eastern Pacific | Same as above | No | **some**: Spanish and French only |
| /heat-risk | US only (NWS HeatRisk) | US Hispanic readers yes; Spain and LatAm would find no data | Slight with /es/indice-uv and /es/sensacion-termica | **English** for now. A Spanish page for US readers is defensible (heat is a real health risk for outdoor workers) but would show nothing to most people searching "riesgo de calor" from Spain or Latin America; if built, it must say in its first line that the data covers the US only, and every safety sentence goes to native review |
| /tornado-warnings | US only (NWS, SPC) | US Hispanic readers, but the warnings' own text is English from NWS | No | **English**: a Spanish frame around English warning text is worse than the NWS's own Spanish products |
| /weather | US only (NWS) | No outside the US | Yes: /es/el-tiempo (world weather) | **English** |
| /air-quality | US only (AirNow, NWS alerts) | No outside the US | Yes: /es/calidad-del-aire (world air quality) | **English** |
| /radar | US only (NWS mosaic) | No outside the US | No | **English** |
| /drought, /drought-outlook | US only (Drought Monitor, CPC) | No | No | **English** |
| /floods, /river-levels, /where-does-my-rain-go | US only (USGS, NWS, US river network) | No | No | **English** |
| /wildfires | US only (NIFC) | No; /events has worldwide fires | No | **English** |
| /smoke-forecast | US only (NOAA HRRR smoke) | No | No | **English** |
| /avalanche | US only (avalanche.org zones) | No: the Alps and Pyrenees have official bulletins in their own languages (EAWS) | No | **English**: pointing Europeans at US zones would be useless and a safety risk |
| /sea-level, /sea-level-rise-map | US coasts (NOAA) | No | No | **English** |
| /oceans, /ocean-buoys | Mostly US waters (NOAA NDBC), some global | Little | Yes: /es/temperatura-del-mar | **English** |
| /great-lakes-water-levels | US and Canada (Great Lakes) | Almost none in French (Ontario shores are English-speaking) | No | **English** |
| /rainfall-totals, /snowfall-totals, /snow-depth, /weather-records-today, /this-year-vs-normal | US stations and 1991–2020 US normals (NOAA) | No | Yes for some: /es/normales-climaticas, /es/cambio-climatico-local | **English** |
| /tornado-history, /hail-history | US only (NOAA storm events) | No | No | **English** |
| /disaster-declarations | US only (FEMA) | US Hispanic readers, but FEMA publishes its own Spanish pages | No | **English** |
| /rocks-under-me | Detailed in the US, coarse elsewhere (Macrostrat) | Low, and little data for them | No | **English** for now |
| /for-teachers | US curriculum (NGSS codes, grades 3 to 12) | No | No | **English** |
| /alerts | Aurora and earthquake alerts worldwide, weather warnings US only | Yes, but the notifications themselves are English | No | **English** until the notification texts are translated |
| /coverage | Site status | No | No | **English** |

Summary: 1 translated (people in space); 10 worth translating next, in order of search value: astronomy calendar, planetary positions, volcanoes, seismograph, events, planetary nebulae, radio blackout, wildlife, learn, satellite catalog; 2 for Spanish and French only (hurricane history, hurricane seasons); the rest stay English-only because their data is US-only or a translated page would compete with one that already exists.

## Needs native review before going public
The safety and legal texts, English beside every translation with a checkbox, are in `docs/native-review.md` (regenerate with `npx tsx tools/build-review-pack.ts`). Also:
- Eclipse eye-safety text (`safety1`, `safetyTotal`, `safetyNoSafeMoment`, `safetyOptics`, `lunarSafety`) in both languages, and the safety section of /pt/eclipses.
- Place-picker privacy sentence.
- Portuguese sentences that put a place name after a preposition were rewritten as "Name: …" to avoid article errors ("no Rio", "em São Paulo"); a reviewer may prefer natural phrasing per city.

- Moon page text (`messages/moon.ts`).
- Earthquake page text (`messages/quakes.ts`): the civil-protection and tsunami sentences are safety wording.
- Aurora page text (`messages/aurora.ts`), especially the regional visibility notes.
- Meteor showers page (`messages/meteors.ts`): shower and comet names, how-to-watch tips.
- Widget text (`messages/widgets.ts`): meteor shower and Moon phase names, aurora wording.
- German and French eclipse safety text, hub notes and picker text.
- Sky and space pages (batch t10): no safety wording. Check the term choices: "Astrowetter" (de), "previsión/previsão astronómica", "météo astronomique"; star names are kept as in the catalogue (Sirius, Arcturus); Starlink launch statuses and Voyager instrument names; "tren/trem/Kette/train" for a Starlink train. Questions on those pages are in `web/src/i18n/batches/t10Faqs.ts`.
- People in space (batch t14): no safety wording. Check role names ("Ingeniero de vuelo", "Bordingenieur"), "caminata espacial" (Spain often says "paseo espacial"), "Weltraumausstieg" and "sortie extravéhiculaire".

## Not yet translated
The header menu, footer, search and every other tool (phases 2 to 6 of the Spanish plan).

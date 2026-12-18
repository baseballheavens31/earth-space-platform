Trimmed copies of REAL provider responses, fetched 2026-12-16 ~14:55 UTC from the Supabase
database server (the build sandbox cannot reach providers directly). Kept so the parsers are
tested against what the services actually return, not only against hand-built fixtures.
USGS and NOAA data are U.S. Government works. Do not edit values by hand.

## Round 5 (fetched 16 December 2026, ~16:58 UTC, from the database server)

- `swpc-xrays-1-day.json`: `https://services.swpc.noaa.gov/json/goes/primary/xrays-1-day.json` (656 kB, gzip, CORS `*`). Trimmed to one pair of rows (both bands) every 2 hours plus the last two minutes; values unchanged.
- `swpc-xray-flares-7-day.json`: `https://services.swpc.noaa.gov/json/goes/primary/xray-flares-7-day.json` (13 kB, 35 flares, largest C9.7, CORS `*`). First three and last two flares.
- `nsidc-sea-ice-summary.json`: the summary that `ops.refresh_sea_ice()` stores in `provider_cache` (dataset `nsidc-sea-ice`), built from NSIDC Sea Ice Index v4.0 daily CSVs (`noaadata.apps.nsidc.org/NOAA/G02135/{north,south}/daily/data/?_seaice_extent_daily_v4.0.csv`, ~2 MB each, no CORS header). Trimmed: every 60th day plus the last 20 days, every 30th climatology day plus the last 20, and the first 3 and last 6 yearly minimums. Cross-check: the full summary gives the Arctic record low as 3.340 million km² on 16 September 2012, which matches NSIDC's daily value.

## Round 6 (fetched 16 December 2026, ~18:45 UTC, from the database server)

- `usgs-hans-monitored.json`: `https://volcanoes.usgs.gov/hans-public/api/volcano/getMonitoredVolcanoes` (45 kB, 69 entries: 66 green, 2 yellow, 1 orange; CORS `*`). First three entries (one is the "Alaskan Volcanoes" group notice with `vnum: null`) and every entry above green.
- `usgs-hans-notices.json`: `https://volcanoes.usgs.gov/hans-public/api/notice/getNewestOrRecent` (85 kB, 76 notices; CORS `*`). First three notices.
- `getElevatedVolcanoes` (2 kB, CORS `*`) matched the three non-green entries above; the site uses the monitored list, which includes them.

## Round 7 (fetched 16 December 2026, ~21:05 UTC, from the database server)

- `noaa-tides-8518750-hilo.json`: `https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?station=8518750&product=predictions&datum=MLLW&time_zone=gmt&interval=hilo&units=metric&format=json&begin_date=20261216&range=48&application=earth-space-intelligence` (The Battery, New York; complete response, CORS `*`).
- The station list (`mdapi/prod/webapi/stations.json?type=tidepredictions`, 3,502 stations, ~119 kB compressed, CORS `*`) is copied weekly into `public.tide_stations` by `ops.refresh_tide_stations()` and queried with `public.tide_stations_near(lat, lon)`. Live check: New York → Brooklyn Bridge (1.4 km) and The Battery (1.5 km); Honolulu → HONOLULU (0.8 km); Chicago → none, as expected for the Great Lakes.

## Round 10 (fetched 16 December 2026, ~22:35 UTC, from the database server; CORS `*` on all)

- `nws-points-nyc.json`: `https://api.weather.gov/points/40.7128,-74.006`, trimmed to the fields used (forecast URLs, office, time zone, nearest city).
- `nws-forecast-okx-33-42.json`: `https://api.weather.gov/gridpoints/OKX/33,42/forecast`, first three periods, `icon` removed.
- `nws-alerts-ak.json`: `https://api.weather.gov/alerts/active?area=AK` (16 alerts at the time), first two, trimmed to the fields used; descriptions and instructions shortened.

## Round 12 (fetched 17 December 2026, ~03:15 UTC, from the database server; CORS `*`)

- `nwps-gauges-sample.json`: four gauges from the NWS National Water Prediction Service, `https://api.water.noaa.gov/nwps/v1/gauges?bbox.xmin=…&srid=EPSG_4326`: The Battery (New York bbox, with a current forecast) and three from a Washington DC-area bbox (78 gauges; categories seen: no_flooding, not_defined, obs_not_current, out_of_service). Shows the -999 and 0001-01-01 "missing" sentinels and a name with a leading tab in capitals.

## Round 15 (fetched 17 December 2026, ~04:40 UTC, from the database server; CORS `*` on both)

- `nifc-wildfires-sample.geojson`: three features from the hourly copy of NIFC WFIGS `WFIGS_Incident_Locations_Current` (wildfires only, 210 at the time): the two largest (Aspen Acres, CO, 102,007 acres, 96% contained; Porcupine Ridge, OR) and one with no size reported.
- `ll2-launches-compact.json`: the first two launches of the compact launch list that `ops.refresh_launches()` stores (25 launches, 21 kB, from Launch Library 2 `/2.3.0/launches/upcoming/?limit=25&mode=normal`, 253 kB). The first had already flown ("Payload Deployed"), which the site must hide.

## Round 19 (fetched 17 December 2026, ~06:10 UTC, from the database server; CORS `*`)

- `gbif-classes-nyc.json`, `gbif-species-facet-nyc.json`: GBIF occurrence search for 40.5–40.9° N, 74.2–73.8° W, 2025–2026, licences CC0 1.0 and CC BY 4.0 only, present records, faceted by class and by species (`limit=0`). 1,694,722 records, 99% birds.
- `gbif-species-9510564.json`: `https://api.gbif.org/v1/species/9510564` trimmed to the fields used (American Robin).
- Class keys checked live: 131 Amphibia, 180 Lecanoromycetes (lichens), 194 Pinopsida, 196 Liliopsida, 204 Actinopterygii, 212 Aves, 216 Insecta, 220 Magnoliopsida, 225 Gastropoda, 229 Malacostraca, 358 Reptilia, 359 Mammalia, 367 Arachnida, 7228684 Polypodiopsida.

## Round 21 (fetched 17 December 2026, ~06:45 UTC, from the database server; CORS `*`)

- `spc-reports-251228.csv`: NOAA Storm Prediction Center storm reports for 28 December 2025, `https://www.spc.noaa.gov/climo/reports/251228_rpts.csv` (18 tornado, ~100 wind, 2 hail reports), trimmed to 4 tornado, 5 wind and 2 hail rows; rows unchanged. Times are UTC within a report day from 12:00 UTC to 11:59 UTC the next day (rows from 0018 onward belong to 29 December). `today.csv` and `yesterday.csv` have the same layout.
- NWS `alerts/active?status=actual&event=Tornado Warning,Tornado Watch,…` (comma-separated event list) answered 200.
- `ndbc-latest-obs-compact.json`: nine rows of the database's compact copy of NDBC `latest_obs.txt` (ops.refresh_ndbc, 17 December 2026 06:42 UTC). Checked against the raw lines: 44013 `… 280 15.0 19.0 MM MM MM MM 1011.8 MM 4.2 9.8 …`; 46026 `… 330 8.0 9.0 MM MM 6.6 273 1022.9 MM MM 16.4 …`.
- `nhc-sample-compact.json`: NHC's official CurrentStorms.json example (`https://www.nhc.noaa.gov/productexamples/NHC_JSON_Sample.json`, August 2023 storms Gert, Franklin, Nine and Hilary) passed through ops.nhc_compact. The live file had no active storms on 17 December 2026.
- `usdm-drought-compact.json`: part of the database's copy of US Drought Monitor statistics (ops.refresh_drought, 17 December 2026): 8 of 104 US "Total" weeks and five states × five weeks. Checked against the raw CSV: `20261208,Total,54.06,45.94,28.50,13.28,5.69,1.44` and `20261208,CA,80.35,19.65,3.82,0.00,0.00,0.00`.
- `tsunami-bulletins-compact.json`: the database's copy of the two tsunami.gov Atom feeds (ops.refresh_tsunami, 17 December 2026): NTWC information statement for a M5.5 near Amchitka, Alaska (16 Dec) and PTWC information statement for a M6.8 in Chiapas, Mexico (30 Nov).
- `nwps-floods-compact.json`: seven of the 108 gauges in the database's copy of NOAA's riv_gauges map layer filtered to action/minor/moderate/major (ops.refresh_river_floods, 17 December 2026 ~07:55 UTC). Includes Devils Lake, ND (DCBN8), whose thresholds (0.1–0.3 ft) are on a different datum from its reading (49.76 ft), as published.
- `gvp-weekly-compact.json`: six of the eleven volcanoes in the database's copy of the Smithsonian / USGS Weekly Volcanic Activity Report RSS (ops.refresh_gvp_weekly, 18 December 2026; the latest report then covered 26 November–2 December 2026). Only names, country, dates, activity type and coordinates are kept.
- `epic-natural-251215.json`: NASA EPIC (DSCOVR) "natural colour" image list, `https://epic.gsfc.nasa.gov/api/natural`, fetched 18 December 2026 (latest set: 15 December 2026, 11 images). Kept fields: identifier, caption, image, version, date, centroid_coordinates. EPIC images are NASA public domain.
- `gbif-photo-cardinal.json`: two GBIF occurrence records of Northern Cardinal with photos near New York City (`occurrence/search?speciesKey=2490384&mediaType=StillImage&license=CC0_1_0&license=CC_BY_4_0&…`, 18 December 2026), trimmed to key, species, licence and media. Photos are CC BY 4.0 by their photographers via iNaturalist.

/**
 * Reading guides for live-data pages: how to read the numbers, what is normal and what to do. Shown on the English
 * page, after the live content and before "Explained on the blog" and the FAQ (components/PageGuide.tsx). Written in
 * the blog's small markdown ("## " headings, paragraphs, "- " bullets, "1. " steps, [links](/path)). Facts here must
 * stay true without a date: no counts that change.
 */
export interface PageGuide {
  heading: string;
  body: string;
}

export const PAGE_GUIDES: Record<string, PageGuide> = {
  '/people-in-space': {
    heading: 'How people live and work in orbit',
    body: `Two space stations are crewed today. The International Space Station, run by the US, Russia, Europe, Japan and Canada, has had people aboard without a break since 2 November 2000. China's Tiangong station has been crewed almost continuously since 2022.
- **Where they are**: both stations orbit about 250 miles (400 km) up and circle Earth roughly every 90 minutes, so crews see about 16 sunrises a day.
- **How long they stay**: most crews spend about six months aboard. The longest single flight, 437 days, was made by cosmonaut Valeri Polyakov on the Mir station in 1994–95.
- **How they get there**: on SpaceX Crew Dragon capsules, Russian Soyuz spacecraft and China's Shenzhou.
## Where does space begin?
There is no sharp edge. The widely used Kármán line is 100 km (62 miles) up; the US Air Force and NASA award astronaut wings above 50 miles (80 km). Suborbital tourist flights cross those lines for a few minutes but do not go into orbit, so they are not counted here as people in space right now. You can watch the station fly over with our [ISS tracker](/iss-tracker).`,
  },
  '/wildlife': {
    heading: 'How to read the wildlife records',
    body: `Every sighting here is a record someone made and shared: a photo in iNaturalist, a checklist in eBird, a museum specimen or a survey. They are collected by GBIF, the Global Biodiversity Information Facility, an international network funded by governments.
- **Records follow people**: parks, trails and towns have far more records than farmland or wilderness. A species missing from the list may simply not have been recorded.
- **Seasons matter**: migratory birds, butterflies and wildflowers appear only at certain times of year, so the same place looks different in May and November.
- **Identifications vary**: research-grade records have been checked by other observers, but some records can still be wrong.
## Add your own sightings
Photograph a plant, insect or bird and upload it to iNaturalist, or log birds in eBird. Once other people confirm the identification, your record can reach GBIF and help scientists track how species ranges shift as the climate warms.`,
  },
  '/greenland-melt': {
    heading: 'What the melt numbers mean',
    body: `The chart shows melt extent: the share of the ice sheet's surface where satellites detect liquid water on a given day. It rises from near zero in spring to a peak in July or August and falls back by autumn.
- **2012 is the benchmark**: in mid-July 2012, melt reached almost the entire surface for a few days, even at the 10,000-foot summit, something seen only a handful of times in ice cores over centuries.
- **Melt is not the same as loss**: much surface meltwater refreezes in the snow. Greenland's total loss also comes from glaciers calving icebergs into the sea. NASA's GRACE satellites measure that overall loss, which has averaged hundreds of billions of tonnes a year this century.
- **Why it matters**: Greenland holds enough ice to raise global sea level by about 7 meters (23 feet) if it all melted. It is one of the largest sources of sea level rise today.
See how the oceans are responding on our [sea level page](/sea-level).`,
  },
  '/exoplanets': {
    heading: 'How astronomers find planets around other stars',
    body: `Exoplanets are far too faint to see directly in almost all cases, so astronomers find them by their effect on their star.
- **Transit method**: a planet passing in front of its star dims it very slightly, over and over on a regular schedule. NASA's Kepler and TESS missions found thousands this way.
- **Radial velocity**: a planet's gravity makes its star wobble, shifting the star's light back and forth in color. This is how the first planet around a Sun-like star, 51 Pegasi b, was found in 1995.
- **Direct imaging and microlensing**: rarer methods that catch young, bright planets far from their stars, or planets whose gravity briefly magnifies a background star.
## Could any of them have life?
Astronomers look for rocky planets in the habitable zone, where a planet could keep liquid water on its surface. Proxima Centauri b, around the nearest star to the Sun, is one; the seven Earth-sized planets of TRAPPIST-1 are another famous system. The James Webb Space Telescope can now read the chemistry of some exoplanet atmospheres, the first step toward looking for signs of life.`,
  },
  '/methane': {
    heading: 'Why methane matters',
    body: `Methane is the second biggest cause of human-driven warming after carbon dioxide. There is far less of it in the air, but each molecule traps much more heat: about 80 times as much as carbon dioxide over 20 years, and close to 30 times as much over a century.
- **Where it comes from**: wetlands and other natural sources, livestock and rice farming, landfills, and leaks from oil, gas and coal.
- **How high it is**: the amount in the air is now more than two and a half times what it was before the industrial age, measured in parts per billion (ppb).
- **It does not last long**: methane breaks down in the atmosphere in about a decade. Cutting emissions would slow warming within years, which is why fixing gas leaks is seen as one of the fastest climate wins.
NOAA measures methane in air samples collected around the world, far from cities, so each reading reflects the well-mixed global atmosphere. Compare it with the [carbon dioxide record](/climate).`,
  },
  '/thunder-distance': {
    heading: 'How the thunder count works',
    body: `Light reaches you almost instantly, but sound travels at about 343 meters per second (1,125 feet per second). So the gap between the flash and the thunder tells you how far away the lightning was.
- **In miles**: divide the seconds by 5.
- **In kilometers**: divide the seconds by 3.
- Thunder is rarely heard more than about 10 miles (15 km) away, so if you hear it at all, you are within striking distance.
## Lightning safety
1. **When thunder roars, go indoors.** A solid building or a hard-topped car with the windows closed protects you; tents, sheds and open shelters do not.
2. Lightning can strike 10 miles or more from the storm, even under a blue sky.
3. Wait 30 minutes after the last thunder before going back outside.
4. Indoors, stay off corded phones and away from plumbing and windows during the storm.`,
  },
  '/sea-temperature': {
    heading: 'Reading sea temperatures safely',
    body: `The sea warms and cools far more slowly than the air. In the Northern Hemisphere it is usually warmest in late August and September, weeks after the hottest days on land, and coldest in late winter or early spring.
- **Cold water shock**: water below about 60°F (15°C) can make you gasp and breathe fast for the first minute, the moment most cold-water drownings happen. Enter slowly and float on your back until your breathing settles.
- **Surface readings**: satellite and buoy figures describe the top layer. After strong offshore winds, cold water from below can rise along the coast and make the sea several degrees colder overnight, a process called upwelling.
- **Marine heatwaves**: when the sea stays far above its usual temperature for days or weeks, coral reefs bleach and fish move away.
Check the live [ocean buoys](/ocean-buoys) near you for waves and wind before you go in.`,
  },
  '/ocean-buoys': {
    heading: 'How to read a buoy report',
    body: `NOAA's buoys measure the sea every hour, and sometimes more often. The numbers mean more than they first seem.
- **Wave height** is the significant wave height: the average of the highest third of the waves. Individual waves can be nearly twice as high.
- **Wave period** is the time between wave crests. Long-period swell, 12 seconds or more, comes from distant storms and carries much more energy than short, choppy wind waves of similar height.
- **Wind** is usually measured a few meters above the sea and given as an average and a gust.
- **Pressure** falling fast at a buoy is a sign of a strengthening storm.
A buoy report describes the open water where the buoy sits. Waves near shore can be bigger or smaller depending on the seabed, and rip currents can form even on calm-looking days.`,
  },
  '/world-air-quality': {
    heading: 'What the air quality numbers mean',
    body: `The index combines several pollutants into one number, based on whichever is worst at the time. Three matter most for health:
- **Fine particles (PM2.5)**: specks small enough to reach deep into the lungs and the bloodstream, from wildfire smoke, traffic, heating and industry. They do the most harm to health worldwide. The World Health Organization's guideline is an annual average of no more than 5 micrograms per cubic meter.
- **Ozone**: forms when sunlight cooks traffic and industrial fumes, so it peaks on hot, sunny afternoons, often downwind of cities.
- **Nitrogen dioxide**: mostly from vehicles, highest beside busy roads and at rush hour.
## On a bad air day
1. Move exercise indoors or to the early morning, when ozone is lowest.
2. Keep windows closed and use a filter or air purifier if you have one.
3. People with asthma, heart or lung disease, older adults, children and pregnant people should take the most care.`,
  },
  '/ozone-layer': {
    heading: 'Why there is a hole in the ozone layer, and why it is healing',
    body: `The ozone layer, about 10 to 30 miles up, absorbs most of the Sun's harmful ultraviolet light. In the 1970s scientists found that chlorofluorocarbons (CFCs), once used in spray cans, fridges and foam, were destroying it. British scientists announced the Antarctic ozone hole in 1985.
- **Why over Antarctica**: in the long polar night, extremely cold clouds form in the stratosphere. When sunlight returns in spring, chemistry on those clouds releases chlorine that destroys ozone quickly. The hole peaks each September and October.
- **The fix**: the Montreal Protocol of 1987, signed by every country in the world, phased out CFCs. It is often called the most successful environmental treaty ever.
- **The recovery**: CFCs last decades in the air, so healing is slow. The United Nations' scientific assessments expect the Antarctic ozone layer to return to its 1980 state around the 2060s.
The size of the hole still varies from year to year with the weather in the stratosphere, so one big year does not mean the recovery has stopped.`,
  },
  '/pollen': {
    heading: 'Pollen seasons in Europe',
    body: `Different plants release pollen at different times, so hay fever can come in waves through the year.
- **Alder and hazel**: from late winter, often January to March.
- **Birch**: March to May in central and northern Europe, one of the strongest allergens.
- **Olive**: April to June around the Mediterranean.
- **Grass**: May to July across most of Europe, the most common cause of hay fever.
- **Mugwort and ragweed**: late summer into autumn. Ragweed spreads widely in central and eastern Europe.
## Tips for high pollen days
1. Pollen is highest on warm, dry, windy days; rain washes it out of the air.
2. Keep windows closed and dry laundry indoors when counts are high.
3. Shower and change clothes after time outside.
4. Start antihistamines or nasal sprays before your season begins; ask a pharmacist or doctor what suits you.`,
  },
  '/sky-tonight': {
    heading: 'Tips for spotting planets',
    body: `Planets look like bright stars, but there are easy ways to tell them apart.
- **They shine steadily**: stars twinkle as their pinpoint light passes through moving air. Planets show a tiny disc, so they twinkle much less.
- **Venus is the brightest**: after the Moon, it is the brightest thing in the night sky, and it is always found near the Sun, low in the west after sunset or in the east before sunrise.
- **Mars is orange-red**, Jupiter is bright and creamy white, and Saturn is a steady, pale gold.
- **They follow one line**: the planets and the Moon all stay close to the ecliptic, the Sun's path across the sky.
## Getting the best view
1. Start about an hour after sunset, when the sky is dark enough but low planets have not set.
2. Binoculars show Jupiter's four largest moons; a small telescope shows Saturn's rings.
3. Let your eyes adapt for 20 minutes, and use a red light, not a phone screen, to keep your night vision.`,
  },
  '/great-lakes-water-levels': {
    heading: 'Why the Great Lakes rise and fall',
    body: `Each lake's level is a balance between water coming in (rain and snow on the lake, runoff from rivers, and flow from the lake upstream) and water going out (evaporation and flow downstream).
- **Michigan and Huron are one lake** for water levels: they are joined by the wide Straits of Mackinac and always sit at the same height.
- **A yearly cycle**: levels usually rise in spring and early summer with snowmelt and rain, then fall in autumn and winter, when cold, dry air over the warmer lakes drives heavy evaporation.
- **Swings over years**: Lake Michigan-Huron hit record lows in 2013 and record highs in 2020, a swing of more than 6 feet (about 2 meters) in seven years, driven by changes in rain, snow and evaporation.
High water erodes shorelines and floods docks; low water strands boats and forces cargo ships to carry lighter loads. Compare the lakes' water temperature on our [sea temperature page](/sea-temperature).`,
  },
  '/fog-visibility': {
    heading: 'Fog, and how to drive in it',
    body: `Meteorologists call it fog when cloud at ground level cuts visibility below 1 kilometer (about 0.6 miles); thinner haze of droplets is mist. The US National Weather Service issues a dense fog advisory when visibility falls to a quarter of a mile or less.
- **Radiation fog** forms on clear, calm nights as the ground cools. It settles in valleys and usually burns off by mid-morning.
- **Advection fog** forms when moist air drifts over cold water or cold ground, as along the California coast. It can last all day.
- **Freezing fog** forms below freezing and can leave [black ice](/blog/what-is-black-ice) on roads.
## Driving in fog
1. Slow down and leave far more distance than usual.
2. Use low-beam headlights and fog lights. High beams reflect off the fog and make it harder to see.
3. If you cannot see, pull well off the road, turn off your lights, put the hazard lights on and wait.`,
  },
  '/drought': {
    heading: 'What the drought categories mean',
    body: `The U.S. Drought Monitor is produced every week by the National Drought Mitigation Center, the US Department of Agriculture and NOAA. Experts combine rainfall, soil moisture, streamflow, groundwater and reports from people on the ground into one map, published on Thursdays.
- **D0, abnormally dry**: short-term dryness, slowing planting or growth. Not yet drought.
- **D1, moderate drought**: some damage to crops and pastures; streams and wells run low.
- **D2, severe drought**: crop losses likely, water shortages common, restrictions imposed.
- **D3, extreme drought**: major crop and pasture losses, widespread water shortages.
- **D4, exceptional drought**: exceptional losses and water emergencies.
A wet week can ease short-term dryness quickly, but long droughts that have drained soil, rivers and groundwater take months of normal or wet weather to recover.`,
  },
  '/global-temperature': {
    heading: 'How the world’s temperature is measured',
    body: `Global temperature combines readings from tens of thousands of weather stations, ships and buoys into one average for the whole planet. Scientists report it as an anomaly: how much warmer or cooler it is than a baseline period, because changes are measured far more accurately than absolute temperatures.
- **Different baselines**: NOAA, NASA, the UK's Met Office and Europe's Copernicus service use different baselines, so their numbers differ slightly, but they agree closely on the trend.
- **The 1.5°C goal**: the Paris Agreement's 1.5°C limit is measured against 1850–1900 and refers to the average over about 20 years. A single year above 1.5°C does not mean the limit has been crossed.
- **Year-to-year wiggles**: El Niño years run warmer and La Niña years cooler, on top of the long-term rise.
See how much your own area has warmed on [how has my climate changed](/how-has-my-climate-changed).`,
  },
  '/barometric-pressure': {
    heading: 'What the pressure is telling you',
    body: `Air pressure is the weight of the air above you. Weather stations adjust their readings to sea level, so places at different heights can be compared. Average sea-level pressure is 1013.25 millibars (hPa), or 29.92 inches of mercury.
- **High pressure** (above about 1020 mb): sinking air, usually settled, dry weather; clear, cold nights in winter.
- **Low pressure** (below about 1000 mb): rising air, clouds, rain or snow, and wind.
- **The trend matters most**: steady or rising pressure usually means fair weather ahead. A fall of 3 mb or more in three hours often means a storm is approaching.
The lowest sea-level pressures are found at the center of strong hurricanes and typhoons, below 900 mb. The [wind forecast](/wind-forecast) shows what the pressure changes will bring.`,
  },
  '/river-levels': {
    heading: 'How to read a river gauge',
    body: `Most gauges here are run by the US Geological Survey and report every 15 minutes. They measure two things:
- **Stage (gage height)**: the height of the water surface, in feet, above a local reference point. It is not the depth of the river.
- **Discharge (flow)**: how much water passes each second, in cubic feet per second, worked out from the stage.
The National Weather Service sets a flood stage for many gauges, the level at which the river starts to cause damage nearby. Recent readings are provisional and can be revised after checking.
## Flood safety
1. **Turn around, don't drown.** Six inches of fast-moving water can knock an adult down, and about a foot can float a car.
2. Never drive through a flooded road; the road underneath may be gone.
3. Rivers can keep rising for hours or days after the rain stops, as water arrives from upstream.`,
  },
  '/frost-dates': {
    heading: 'How to use frost dates in the garden',
    body: `The average last spring frost is the date after which, in a typical year, frost has a 50% chance of still happening. So it is a coin toss, not a guarantee: many gardeners wait a week or two longer before planting tender crops.
- **Tender plants**, such as tomatoes, peppers, squash and basil, are damaged by any frost. Plant them out after your last frost date.
- **Hardy crops**, such as peas, spinach, lettuce and onions, can go in several weeks before it.
- **Light freeze vs hard freeze**: 32°F (0°C) damages tender plants; about 28°F (-2°C) or below kills most garden plants.
## Frost can come above freezing
On clear, calm nights the ground and plants cool faster than the air measured at head height. Frost can form when the forecast low is 36°F to 38°F (2°C to 3°C). Cover tender plants with a sheet or fleece in the evening, and remove it in the morning.`,
  },
};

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
  '/moon-phase-on-my-birthday': {
    heading: 'Why the Moon on your birthday repeats every 19 years',
    body: `The Moon runs through its phases every 29.5 days, so it does not line up with the calendar: most birthdays fall on a different phase each year. But 19 years is almost exactly 235 lunar months, a pattern known since ancient Greece as the Metonic cycle. So on your 19th, 38th and 57th birthdays, the Moon looks almost exactly as it did the day you were born, give or take a day.
- **Full moon birthdays**: with about 12 or 13 full moons a year, the chance of a full moon on any given date is about 1 in 30.
- **Before 1700 and after 2200** the calculations are still possible but less certain, because Earth's rotation gradually slows in ways that cannot be predicted exactly.
- The phase is the same everywhere on Earth at the same instant, but because of time zones the calendar date can differ by one day.
See what else was in the sky that night on [the night sky on your birthday](/night-sky-on-my-birthday).`,
  },
  '/tectonic-plates': {
    heading: 'How plates move and what they build',
    body: `Earth's outer shell is broken into plates that slide over the hotter, softer rock beneath. Seven are very large, including the Pacific, North American, Eurasian and African plates, with dozens of smaller ones between them. They move about 2 to 10 centimeters (1 to 4 inches) a year, about as fast as fingernails grow.
- **Pulling apart (divergent)**: new crust forms as magma rises, as along the Mid-Atlantic Ridge and in Iceland.
- **Pushing together (convergent)**: one plate dives beneath another, building volcanoes and deep trenches, as around the Pacific's [Ring of Fire](/ring-of-fire). Where two continents collide, mountains rise: India pushing into Asia built the Himalayas.
- **Sliding past (transform)**: plates grind sideways, as along California's San Andreas Fault, releasing strain in earthquakes.
Most earthquakes and volcanoes happen near plate boundaries. Check [earthquake risk where you live](/earthquake-risk).`,
  },
  '/hardiness-zone': {
    heading: 'What your hardiness zone does and does not tell you',
    body: `The USDA hardiness zone is based on one number: the average coldest night of the year, measured over 1991–2020 for the 2023 map. Each zone covers 10°F, split into a and b halves of 5°F. A plant labeled "hardy to zone 6" should survive the winters where the coldest night averages -10°F to 0°F.
- **It ignores summer**: heat, humidity and the length of the growing season matter too. A plant that survives winter in zone 8 in Oregon may struggle in zone 8 in Texas.
- **Microclimates matter**: south-facing walls, cities and slopes stay warmer; valley bottoms and frost pockets colder. Your garden can differ from the map by half a zone or more.
- **The map has shifted**: the 2023 map moved about half of the country into a warmer half-zone compared with the 2012 map, partly from warming and partly from better data.
Pair it with your [frost dates](/frost-dates) to know when to plant.`,
  },
  '/past-eclipses': {
    heading: 'How often eclipses reach one place',
    body: `Somewhere on Earth there are two to five solar eclipses every year, but the Moon's shadow covers only a narrow strip. On average, any one spot sees a total solar eclipse only about once every 375 years, though some places get two within a few years and others wait a thousand.
- **Partial solar eclipses** are far more common, because the Moon's outer shadow covers a huge area.
- **Lunar eclipses** are seen by everyone on the night side of Earth, so you are likely to see one every year or two if the sky is clear.
- Solar eclipses happen only at new moon and lunar eclipses only at full moon, and only when the Moon crosses the plane of Earth's orbit at that moment.
The times shown are local and the magnitude tells you how much of the Sun's width the Moon covered. See what is coming on the [upcoming eclipses](/eclipses) page.`,
  },
  '/how-has-my-climate-changed': {
    heading: 'Reading your local warming record',
    body: `Each stripe is one year, colored by how warm it was compared with the long-term average at your place: blue for cooler, red for warmer. The design is the climate scientist Ed Hawkins' warming stripes, first published in 2018.
- **Local is bumpier than global**: one place swings more from year to year than the world as a whole, so look at the pattern over decades rather than single years.
- **Land warms faster than the ocean**, and the Arctic fastest of all, so many inland and northern places have warmed more than the global average.
- **Cities add their own heat**: pavement and buildings store warmth, so urban stations can warm faster than nearby countryside.
Hot days and frost days often tell the story more clearly than averages: fewer frosts mean longer growing seasons and more pests surviving winter. Compare with the [global temperature record](/global-temperature).`,
  },
  '/natural-hazard-risk': {
    heading: 'How the National Risk Index is worked out',
    body: `FEMA's National Risk Index rates each US county and census tract for 18 natural hazards. It combines three things:
- **Expected annual loss**: how much damage to buildings, crops and people each hazard is likely to cause in an average year, from historical records.
- **Social vulnerability**: how hard it is for people there to prepare and recover, based on factors such as income, age and housing.
- **Community resilience**: how well the community can bounce back.
The rating compares an area with the rest of the country. It is a planning tool for communities, not a forecast or an assessment of one house. For your own home, check FEMA's flood maps and your state's earthquake or wildfire maps, and make a plan for the hazards that rank highest. See the [disaster declarations](/disaster-declarations) that have covered your county.`,
  },
  '/rainbow-forecast': {
    heading: 'How to find a rainbow',
    body: `A rainbow needs three things at once: the Sun behind you, rain or spray in front of you, and the Sun low in the sky, less than 42 degrees above the horizon.
- **Look opposite the Sun**: the rainbow is a circle centered on the point directly opposite the Sun, with a radius of about 42 degrees. The lower the Sun, the higher the arch.
- **Best times**: early morning and late afternoon, especially as a shower clears away and the Sun comes out behind it.
- **Double rainbows**: a fainter second bow sits about 51 degrees out, with its colors reversed. The sky between the two looks darker.
- **No midday rainbows in summer**: when the Sun is higher than 42 degrees, the bow is below the horizon. You can still make one with a garden hose, with your back to the Sun.
The [golden hour](/golden-hour) page shows when the Sun is low enough where you are.`,
  },
  '/sunset-forecast': {
    heading: 'What makes a colorful sunset',
    body: `The most vivid sunsets need some cloud, but the right kind in the right place.
- **Mid- and high-level clouds** (altocumulus, cirrus) catch the last red and orange light from below after the Sun has set at ground level.
- **A clear western horizon** lets that light reach under the clouds. Low, thick cloud on the horizon blocks it and the sunset fizzles.
- **Too much cloud or none at all** makes for dull sunsets: total overcast blocks the light, and a cloudless sky gives only a gentle glow.
- **Keep watching**: the brightest colors often come 10 to 20 minutes after sunset, as the clouds overhead light up.
Dust and thin smoke can deepen reds; thick smoke dims everything. The same rules work in reverse for sunrise, looking east. See [cloud types](/cloud-types) to recognize the clouds that light up best.`,
  },
  '/tornado-history': {
    heading: 'How to read tornado records',
    body: `Tornadoes are rated after they happen, by surveying the damage. Since 2007 the US has used the Enhanced Fujita (EF) scale; earlier records use the original Fujita (F) scale.
- **EF0 to EF1** (65 to 110 mph): most tornadoes. Roof and tree damage, mobile homes overturned.
- **EF2 to EF3** (111 to 165 mph): roofs torn off well-built houses, trains overturned.
- **EF4 to EF5** (166 mph and up): well-built houses leveled or swept away. Rare, but they cause most tornado deaths.
Records from before the 1990s miss many weak tornadoes, because there was no Doppler radar and fewer people reporting, so an apparent rise in counts partly reflects better detection.
## When a tornado warning is issued
Go to a basement or an interior room on the lowest floor, away from windows, and cover your head. Mobile homes and cars are not safe. Check [tornado warnings now](/tornado-warnings).`,
  },
  '/climate-normals': {
    heading: 'What a climate normal is',
    body: `A climate normal is a 30-year average, recalculated every 10 years. The current US normals cover 1991–2020; the next set, for 2001–2030, is due after 2030.
- **Normal is not typical**: the normal high for a date is an average. Real days often land 10°F or more above or below it, and that is normal too.
- **Normals shift**: each new set is warmer than the last in most places, so a day that is "normal" now would have counted as warm a few decades ago.
- **Station matters**: normals come from one weather station. Hills, coasts and cities nearby can differ by several degrees.
Use normals to plan, for example the best month to visit or when to expect frost, and the forecast for the days ahead. See how this year compares on [this year vs normal](/this-year-vs-normal).`,
  },
  '/disaster-declarations': {
    heading: 'What a disaster declaration means for you',
    body: `When a disaster is beyond what a state can handle, the governor can ask the President for a federal declaration under the Stafford Act.
- **Emergency declarations** provide short-term help, such as debris removal and protecting lives and property.
- **Major disaster declarations** can unlock longer-term aid: Public Assistance to rebuild roads and public buildings, and Individual Assistance for households.
- **Individual Assistance** can help with temporary housing, home repairs and other needs not covered by insurance. Apply at DisasterAssistance.gov or by phone, and keep photos and receipts of damage.
Application windows are limited, usually 60 days from the declaration, so check the dates. Low-interest disaster loans from the Small Business Administration are open to homeowners and renters as well as businesses. See which hazards rank highest for your area on [natural hazard risk](/natural-hazard-risk).`,
  },
  '/iss-tracker': {
    heading: 'How to see the space station',
    body: `The ISS is the third brightest object in the night sky after the Moon and Venus, and you need nothing but your eyes to see it.
- **When**: only around dawn and dusk. You must be in darkness while the station, 250 miles up, is still in sunlight.
- **What it looks like**: a bright, steady point of light moving smoothly across the sky. It does not blink or have colored lights, unlike a plane.
- **How long**: a pass lasts up to about six minutes. It may fade out partway across the sky as it enters Earth's shadow.
## Tips
1. Check the start time, direction and highest point of the next visible pass above.
2. Be outside a few minutes early and let your eyes adjust.
3. Look toward where it appears; it rises slowly, then seems to speed up overhead.
See who is aboard on [people in space](/people-in-space).`,
  },
  '/wind-forecast': {
    heading: 'What the wind numbers mean',
    body: `Forecasts give two numbers: the sustained wind, an average over a minute or more, and gusts, the short bursts on top of it. Gusts cause most damage and make driving and cycling hard.
- **Under 12 mph**: light. Leaves rustle, flags stir.
- **13 to 24 mph**: moderate to fresh. Small branches move, dust blows, umbrellas struggle.
- **25 to 38 mph**: strong. Large branches sway, walking into the wind is hard.
- **39 mph and up**: gale force. Twigs break off trees; at 55 mph and above, trees can come down and roofs can be damaged.
Wind direction is where the wind comes from: a north wind blows from the north. Strong wind makes cold air feel much colder; see the [barometric pressure](/barometric-pressure) chart for storms on the way.`,
  },
  '/laundry-drying-forecast': {
    heading: 'What makes a good drying day',
    body: `Washing dries when the air can take up the water in it. Four things decide how fast:
- **Humidity**: the most important. Dry air (low dew point) pulls water out quickly; on damp, muggy days clothes stay wet for hours.
- **Wind**: even a light breeze carries the moist air away from the fabric. A cool, breezy day often dries better than a hot, still one.
- **Sunshine**: heats the fabric and speeds drying, but fades dark colors; turn dark clothes inside out.
- **Temperature**: warmer air holds more water, so drying is slow in winter, though clothes still dry below freezing in dry, windy weather.
## Tips
1. Hang clothes in the morning to use the driest hours.
2. Bring them in before dusk, when dew forms and the air turns damp.
3. Space items out so air flows between them; shake them first to cut creases.`,
  },
  '/starlink': {
    heading: 'Why Starlink satellites look like a train',
    body: `SpaceX launches Starlink satellites in batches of a couple of dozen at a time. For the first days after launch they fly close together in a low orbit, so they cross the sky in a striking line of lights, the "Starlink train".
- **The train fades**: over the following weeks each satellite raises its orbit with its own thruster, the line spreads out and they dim to the edge of naked-eye visibility.
- **When to look**: like the space station, they are seen around dawn and dusk, when you are in darkness and they are still in sunlight.
- **Why astronomers worry**: thousands of satellites leave streaks in telescope images and add faint light to the sky. SpaceX has added darker coatings and other changes to reduce their brightness.
See the brightest satellites overhead tonight on [bright satellites](/bright-satellites).`,
  },
  '/bright-satellites': {
    heading: 'How to spot satellites',
    body: `On a dark night you can usually see a satellite every few minutes in the hours after dusk or before dawn: a steady point of light gliding across the sky.
- **Brightness** is given as a magnitude, where lower numbers are brighter. Venus is about -4; the faintest stars you can see from a dark site are about +6. Satellites brighter than about +3 are easy from towns.
- **Sunlight makes them shine**: a satellite reflects sunlight, so it can vanish suddenly mid-sky as it enters Earth's shadow.
- **Flashes**: some tumbling rocket stages and satellites glint as they turn, flickering on and off.
Hubble orbits a little over 300 miles (about 500 km) up and, because its orbit stays near the equator, is not visible from far north or far south. Old rocket stages are often among the brightest objects passing over. For the space station, use the [ISS tracker](/iss-tracker).`,
  },
  '/white-christmas-odds': {
    heading: 'What counts as a white Christmas',
    body: `NOAA counts a white Christmas as at least 1 inch of snow on the ground on the morning of 25 December. It does not have to snow that day; snow that fell earlier and has not melted counts.
- **The odds come from records**: the chance shown is how often there was at least an inch on the ground on that date over 30 years at the nearest station.
- **Cold is not enough**: many cold places have dry winters and little snow cover in late December, while some milder mountain towns almost always have snow.
- **Year to year**: a location with a 50% chance can have white Christmases several years running, then none for a few years.
For what is on the ground now, see [snow depth](/snow-depth).`,
  },
  '/this-year-vs-normal': {
    heading: 'How to read the comparison',
    body: `Each month is compared with the 1991–2020 normal at the nearest weather station: the 30-year average for that month.
- **Temperature departures** of 1 to 2°F above or below normal for a month are common; 5°F or more is unusual and often shows up in the record rankings.
- **Rain and snow** vary much more than temperature. A month with twice or half the normal rain is not rare, especially in dry climates where one storm can change the total.
- **Rankings** compare this year with every year in the station's record, so a station with a short record ranks records more easily.
One station tells you about one place. Patterns such as El Niño or La Niña can make a whole region warmer, colder, wetter or drier for a season. See the longer picture on [how has my climate changed](/how-has-my-climate-changed).`,
  },
};

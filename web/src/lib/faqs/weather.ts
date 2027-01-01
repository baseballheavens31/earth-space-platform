import type { Faq } from './index';

export const WEATHER: Record<string, Faq[]> = {
  '/weather': [
    {
      q: 'Will it rain today?',
      a: 'The hour-by-hour forecast above gives the chance of rain for each hour from the National Weather Service. A 40% chance means that, on days like this one, rain falls at your place on about 4 in 10.',
    },
    {
      q: 'How accurate are weather forecasts?',
      a: 'A five-day forecast today is about as accurate as a one-day forecast was in 1980. Temperatures for the next three days are usually within a couple of degrees; rain timing and amounts are harder, especially for summer thunderstorms.',
    },
    {
      q: 'Where can I see the weather anywhere in the world?',
      a: 'Use the [world weather forecast](/world-weather) for 14 days anywhere, in metric or imperial units.',
    },
  ],
  '/world-weather': [
    {
      q: 'How far ahead can weather be forecast?',
      a: 'Useful detail goes out about 7 to 10 days; beyond that, forecasts show general trends only. The 14-day forecast above is most reliable for the first week.',
    },
    {
      q: 'What does "feels like" mean?',
      a: 'How warm or cold the air feels on bare skin, allowing for wind (wind chill) and humidity (heat index). See the [feels-like temperature](/feels-like-temperature) calculator for the details.',
    },
  ],
  '/radar': [
    {
      q: 'How do I read weather radar?',
      a: 'Colours show how much the radar beam bounces off rain, snow or hail: light green for light rain, yellow and orange for heavy rain, red and purple for very heavy rain or hail. Play the loop to see which way storms are moving.',
    },
    {
      q: 'Why does radar show rain when it is not raining?',
      a: 'The beam is high above the ground far from the radar, so it can see rain that evaporates before reaching you (virga). Near the radar it can also pick up birds, insects, dust and ground clutter.',
    },
  ],
  '/feels-like-temperature': [
    {
      q: 'How is the heat index calculated?',
      a: 'From air temperature and relative humidity, with a formula from the National Weather Service. Humid air slows sweat evaporating, so the body cools less and it feels hotter.',
    },
    {
      q: 'How is wind chill calculated?',
      a: 'From air temperature and wind speed, for temperatures of 10 °C (50 °F) and below. Wind strips away the thin layer of warm air next to your skin. Wind chill does not cool objects below the air temperature.',
    },
    {
      q: 'How long does it take to get frostbite?',
      a: 'It depends on the temperature and the wind. On the US National Weather Service chart, 0 °F (-18 °C) with a 15 mph (24 km/h) wind gives a wind chill of -19 °F (-28 °C), and exposed skin can freeze in about 30 minutes; at -10 °F (-23 °C) with a 30 mph (48 km/h) wind it takes about 10 minutes. Cover all skin and get medical help for skin that stays numb, hard or blistered.',
    },
  ],
  '/dew-point': [
    {
      q: 'What dew point feels muggy?',
      a: 'Below about 13 °C (55 °F) feels dry and comfortable; 16 °C (60 °F) starts to feel sticky; above 18 °C (65 °F) is muggy; and above 21 °C (70 °F) is oppressive.',
    },
    {
      q: 'What is the difference between dew point and humidity?',
      a: 'Relative humidity is how close the air is to saturation at its current temperature, so it changes as the air warms and cools during the day. Dew point is the temperature the air would have to cool to for dew to form, which says how much moisture there actually is.',
    },
  ],
  '/wet-bulb-temperature': [
    {
      q: 'What is wet bulb temperature?',
      a: 'The lowest temperature that evaporating water can cool the air to. It is what a thermometer wrapped in a wet cloth reads in a breeze. It is always at or below the air temperature and above the dew point, and it equals the air temperature only at 100% humidity.',
    },
    {
      q: 'What wet bulb temperature is deadly?',
      a: 'About 35 °C (95 °F) held for six hours is the theoretical limit for a healthy person in the shade, because sweat can no longer carry heat away. Lab tests in 2022 found trouble starting nearer 31 °C (88 °F), and much lower for older people, anyone unwell or anyone working hard.',
    },
    {
      q: 'How do I calculate wet bulb temperature?',
      a: 'From the air temperature and relative humidity, by solving the psychrometer equation, which the calculator on this page does. For example, 95 °F at 50% humidity gives a wet bulb of about 79 °F (26 °C).',
    },
    {
      q: 'Is wet bulb temperature the same as the heat index or WBGT?',
      a: 'No. The heat index is how hot it feels and is above the air temperature. The wet bulb is below it. WBGT, used for sport and outdoor work, also counts sun and wind and uses its own scale.',
    },
  ],
  '/growing-degree-days': [
    {
      q: 'How do you calculate growing degree days?',
      a: 'Add the day’s high and low, divide by 2 and subtract the base temperature; a negative result counts as 0. A day of 80 °F and 60 °F adds 20 GDD at base 50 °F. Add up the days since planting for the total.',
    },
    {
      q: 'What base temperature should I use?',
      a: '50 °F (10 °C) for corn, soybeans, tomatoes and most insects; 32 °F (0 °C) for wheat, barley and oats; 41 °F (5 °C) for alfalfa; 45 °F for potatoes and peas; 60 °F for cotton. Use the one your crop guide or pest model names.',
    },
    {
      q: 'What is the 86/50 method for corn?',
      a: 'Highs above 86 °F count as 86 and lows below 50 °F count as 50 before averaging, because corn grows no faster in greater heat or colder nights. A day adds between 0 and 36 GDD.',
    },
    {
      q: 'How many growing degree days does corn need?',
      a: 'Roughly 100 to 120 GDD from planting to emergence, and about 2,400 to 2,800 to maturity for typical Corn Belt hybrids. The seed company lists the exact figure for each hybrid.',
    },
  ],
  '/uv-index': [
    {
      q: 'What UV index is high?',
      a: '0 to 2 is low, 3 to 5 moderate, 6 to 7 high, 8 to 10 very high and 11 or more extreme. From 3 up, use sun protection in the middle of the day.',
    },
    {
      q: 'Can you get sunburned on a cloudy day?',
      a: 'Yes. Thin or broken clouds let most UV through, and some can even increase it by reflection. The UV index forecast accounts for cloud.',
    },
    {
      q: 'What time is UV strongest?',
      a: 'Around solar noon, usually between about 11 a.m. and 3 p.m. depending on daylight saving time and your position in the time zone.',
    },
  ],
  '/air-quality': [
    {
      q: 'What is a good air quality index?',
      a: 'On the US AQI, 0 to 50 is good, 51 to 100 moderate, 101 to 150 unhealthy for sensitive groups, 151 to 200 unhealthy, 201 to 300 very unhealthy and over 300 hazardous.',
    },
    {
      q: 'Where does the air quality reading come from?',
      a: 'Where an EPA AirNow monitor reports near your place, the page shows its hourly reading, which is preliminary until checked. The hour-by-hour outlook for the next days, and the reading where no monitor is near, come from the Copernicus (CAMS) air quality model via Open-Meteo: an estimate for the area, not a measurement. Both can differ from low-cost sensors, which are less accurate in some conditions such as high humidity.',
    },
  ],
  '/world-air-quality': [
    {
      q: 'Which pollutant matters most?',
      a: 'Fine particles (PM2.5) cause the most harm to health worldwide, followed by ozone. The page shows the main pollutant now and compares each with the WHO guidelines.',
    },
    {
      q: 'Where does this air quality data come from?',
      a: 'From the Copernicus Atmosphere Monitoring Service (CAMS) model, which covers the whole world. It is a forecast model, not a ground monitor, so it can miss very local pollution.',
    },
  ],
  '/pollen': [
    {
      q: 'When is pollen season?',
      a: 'In Europe, tree pollen (birch, alder, olive) peaks in spring, grass pollen from late spring into summer, and weeds such as ragweed and mugwort in late summer and autumn. Exact timing depends on the weather and where you are.',
    },
    {
      q: 'What time of day is pollen highest?',
      a: 'Often in the late morning and early evening on warm, dry, windy days. Rain washes pollen out of the air for a while, but thunderstorms can briefly make it worse.',
    },
  ],
  '/wind-forecast': [
    {
      q: 'What wind speed is too strong to cycle or hike?',
      a: 'Gusts above about 50 km/h (30 mph) make cycling hard and unsafe in traffic; above 70 km/h (45 mph) exposed ridges are dangerous to walk. Gusts matter more than average wind.',
    },
    {
      q: 'What is the difference between wind speed and gusts?',
      a: 'Wind speed is the average over a few minutes; gusts are brief peaks, often 30% to 50% stronger. Damage and danger come mostly from gusts.',
    },
  ],
  '/barometric-pressure': [
    {
      q: 'What is normal barometric pressure?',
      a: 'Average sea-level pressure is 1013 hPa (29.92 inches of mercury). Readings from about 980 to 1040 hPa are common; below 1000 usually means stormy weather and above 1020 settled weather.',
    },
    {
      q: 'Does falling pressure mean rain?',
      a: 'Often. Pressure falling steadily over several hours usually means a low-pressure system and worse weather approaching; rising pressure means it is clearing. The trend matters more than the number.',
    },
    {
      q: 'Can pressure changes cause headaches?',
      a: 'Many people with migraines report them when pressure drops quickly. Studies suggest a link for some people, though not for everyone.',
    },
  ],
  '/fog-visibility': [
    {
      q: 'When does fog form?',
      a: 'When air cools to its dew point, often on clear, calm nights in valleys and near water. It usually lifts a few hours after sunrise as the ground warms.',
    },
    {
      q: 'What visibility counts as fog?',
      a: 'Officially, visibility under 1 km (about 0.6 mile); thinner, damp haze that still lets you see farther is called mist. US forecasters call it dense fog, and issue advisories, at a quarter mile (about 400 m) or less.',
    },
  ],
  '/snowfall-totals': [
    {
      q: 'How much snow did we get?',
      a: 'The totals above come from the nearest official station, for the latest day, the last 3, 7 and 30 days and the season since 1 July, with other snow reports nearby and the snow depth on the ground. Snowfall is new snow; depth is what is lying there now after melting and settling.',
    },
    {
      q: 'How much snow is normal by now?',
      a: 'The page adds up the station’s 1991–2020 daily normals from 1 July to today and month by month, so you can see whether this winter is ahead of or behind a usual one, and how it compares with all of last winter.',
    },
    {
      q: 'Does it work outside the US?',
      a: 'Yes, as an estimate. Where there is no US snow observer, the totals come from ERA5 reanalysis for your spot, with its own 1991–2020 normals. It smooths over a grid about 25 km wide, so it often reads low in mountains and misses lake-effect bands, and it gives no snow depth.',
    },
    {
      q: 'How much rain equals an inch of snow?',
      a: 'On average about 10 inches of snow melts to 1 inch of water, but it ranges from about 5:1 for wet snow to 20:1 or more for light, fluffy snow.',
    },
  ],
  '/snow-depth': [
    {
      q: 'How much snow is on the ground near me?',
      a: 'The depth above is NOAA’s daily snow analysis (SNODAS) for the 1 km square your place falls in, which blends station and volunteer reports with satellite views and a snow model. Your own yard can differ a lot because of wind drifting, shade and elevation. It covers the lower 48 states only.',
    },
    {
      q: 'How much water is in the snow?',
      a: 'It varies with the snow: fresh, fluffy snow can hold an inch of water in 15 inches or more, a typical fall about an inch in 10, and wet or old, packed snow an inch in 3 to 5. The page gives the water the snow near you holds as well as its depth, because the water is what matters for spring runoff and the weight on roofs.',
    },
  ],
  '/rainfall-totals': [
    {
      q: 'How much rain did we get?',
      a: 'The totals above are for your place this week, month and year so far, and all of last year, compared with normal, with each of the last twelve months and other rain gauges nearby. One inch of rain is 25.4 mm.',
    },
    {
      q: 'Why does my rain gauge show a different total?',
      a: 'Rain is patchy, and stations read their gauges at different times: many volunteer gauges are read once each morning, so their day runs from morning to morning. The list of other gauges nearby shows how much totals vary across a few miles.',
    },
    {
      q: 'What counts as heavy rain?',
      a: 'The US National Weather Service calls rain heavy when it falls at more than 0.3 inches (about 7.6 mm) an hour. In the UK, heavy rain is more than 4 mm an hour.',
    },
  ],
  '/frost-dates': [
    {
      q: 'When is the last frost in spring?',
      a: 'The page gives the average last spring frost and first fall frost for your place, with the chance of frost after each date, from long-term climate records. Gardeners often wait until the date with a 10% chance of a later frost before planting tender plants.',
    },
    {
      q: 'What temperature is a frost?',
      a: 'A light frost is 0 °C (32 °F) and kills tender plants such as tomatoes and basil. A hard freeze is about −2 °C (28 °F) or colder and damages most plants.',
    },
  ],
  '/hardiness-zone': [
    {
      q: 'What is my plant hardiness zone?',
      a: 'The zone above is from the 2023 USDA Plant Hardiness Zone Map, based on the average coldest winter night of the year from 1991 to 2020. Each zone is 10 °F wide and split into a and b halves.',
    },
    {
      q: 'Did hardiness zones change in 2023?',
      a: 'Yes. About half the US moved into a half-zone warmer than on the 2012 map, because of warmer winters and better data.',
    },
  ],
  '/climate-normals': [
    {
      q: 'What are climate normals?',
      a: '30-year averages of temperature, rain and snow for each month, currently for 1991 to 2020, updated every ten years. They describe what is typical for a place.',
    },
    {
      q: 'Are there climate normals outside the US?',
      a: 'National weather services publish normals for their main stations. For places without a US station, this page averages 1991–2020 from ERA5, a reconstruction of past weather, so you get a typical high, low and rainfall for each month anywhere in the world.',
    },
  ],
  '/this-year-vs-normal': [
    {
      q: 'Is this year warmer than normal?',
      a: 'The page compares each month’s average temperature and rain at the nearest long-running US station with the 1991–2020 normal, and adds up the year so far. You can also look back at the last five years.',
    },
    {
      q: 'Is this the warmest year on record where I live?',
      a: 'The page ranks the year against every year in the station’s record over the same complete months, for example January to November, both for temperature and for rain and melted snow.',
    },
  ],
  '/how-has-my-climate-changed': [
    {
      q: 'How much has my town warmed?',
      a: 'The page compares temperatures at your place since 1950, from a global weather reanalysis, with the trend per decade. Most land areas have warmed by more than the global average.',
    },
    {
      q: 'How much has the world warmed?',
      a: 'About 1.3 °C above the late 1800s average over the last decade, with recent years the warmest on record. See [global temperature](/global-temperature).',
    },
  ],
  '/global-temperature': [
    {
      q: 'Is this the hottest year on record?',
      a: 'The box above ranks this year so far against the same stretch of every year since 1850, and the chart shows every full year. The ten warmest years on record have all come in the last decade or so. In NOAA’s record 2024 was about 1.46 °C above the 1850–1900 average; Europe’s Copernicus record put it at about 1.6 °C, the first calendar year above 1.5 °C in a major record.',
    },
    {
      q: 'What is the 1.5 °C limit?',
      a: 'The goal in the 2015 Paris Agreement to limit warming to 1.5 °C above pre-industrial levels, measured as a 20-year average, not a single year.',
    },
    {
      q: 'How fast is the world warming?',
      a: 'Roughly 0.2 °C per decade since the mid-1970s, several times the average rate since 1850. The page works out both trends from NOAA’s yearly record and shows each recent decade against pre-industrial.',
    },
  ],
  '/climate': [
    {
      q: 'What is the CO2 level now?',
      a: 'The latest monthly carbon dioxide reading from Mauna Loa Observatory is shown above, from NOAA. It has risen from about 315 parts per million in 1958 to over 420 now, and about 280 before the industrial age.',
    },
    {
      q: 'Is Arctic sea ice shrinking?',
      a: 'Yes. Late-summer Arctic sea ice now covers about 40% less area than in the early satellite years around 1980. Antarctic sea ice varies more and has been unusually low since 2016.',
    },
    {
      q: 'How fast is CO2 rising?',
      a: 'More than 2 ppm a year on average since the 2010s, against under 1 ppm a year in the early 1960s. The page lists the average yearly rise for every decade at Mauna Loa and the rise of each year in its table.',
    },
  ],
  '/methane': [
    {
      q: 'Why does methane matter?',
      a: 'Methane traps about 80 times more heat than CO2 over 20 years, though it breaks down in about a decade. It has caused roughly a third of warming so far. Sources include wetlands, farming, landfills and oil and gas.',
    },
    {
      q: 'How fast is methane rising?',
      a: 'The yearly rise fell close to zero around 2000, picked up again from 2007 and hit records in 2020 and 2021. The bar chart shows the rise of every year since NOAA’s global record began, and the list gives the average for each decade.',
    },
  ],
  '/ozone-layer': [
    {
      q: 'Is the ozone hole healing?',
      a: 'Yes, slowly. Since the 1987 Montreal Protocol banned CFCs, ozone-depleting chemicals in the air have been falling. Scientists expect the Antarctic ozone layer to recover to 1980 levels around 2066.',
    },
    {
      q: 'Why is the ozone hole over Antarctica?',
      a: 'The extreme cold there forms polar stratospheric clouds, where chlorine from CFCs is turned into a form that destroys ozone when sunlight returns in spring (September to November).',
    },
    {
      q: 'How is the size of the ozone hole measured?',
      a: 'As the area where the total ozone overhead falls below 220 Dobson units, averaged over 7 September to 13 October, when the hole is largest. NASA works it out from satellite measurements; the table above gives every year since 1979 with its rank.',
    },
  ],
  '/el-nino': [
    {
      q: 'What is El Niño?',
      a: 'A warming of the eastern tropical Pacific every few years that shifts weather worldwide: often wetter in the southern US and Peru, drier in Australia and Indonesia, and a warmer world overall. La Niña is the opposite, cooler phase.',
    },
    {
      q: 'How long does El Niño last?',
      a: 'Usually 9 to 12 months, sometimes longer, recurring every 2 to 7 years.',
    },
  ],
  '/greenland-melt': [
    {
      q: 'How fast is Greenland melting?',
      a: 'The Greenland ice sheet has lost mass every year since the late 1990s, on average a few hundred billion tonnes a year, raising sea level by a little under 1 mm a year. The chart shows this season’s melt against the average.',
    },
    {
      q: 'Is surface melt the same as ice loss?',
      a: 'No. The chart counts the area where the surface is melting on a given day. Some meltwater refreezes in the snow, and Greenland also loses ice where glaciers break off into the sea, so a big melt season and a big loss of ice usually, but not always, go together.',
    },
  ],
  '/coral-bleaching': [
    {
      q: 'What causes coral bleaching?',
      a: 'Water that stays unusually warm for weeks makes corals expel the algae that live in them and give them colour and food. Bleached corals can recover if the heat passes, but die if it lasts.',
    },
    {
      q: 'What is a degree heating week?',
      a: 'A measure of heat stress: how much and for how long water has been above the usual summer maximum over 12 weeks. Bleaching is likely from 4 and widespread with death from 8.',
    },
    {
      q: 'Is there a coral reef near me with bleaching?',
      a: 'Pick your place and the page lists the three nearest NOAA reef regions with their alert level, water temperature and heating weeks. You can also search any reef region by name.',
    },
  ],
  '/weather-records-today': [
    {
      q: 'What is the record high for today?',
      a: 'The page shows the warmest and coldest temperatures, the most rain and the most snow recorded on today’s date at the nearest long-running station, with the year each happened.',
    },
    {
      q: 'Can I see the records for another date, such as a birthday?',
      a: 'Yes. Pick the month and day under the place picker. The address changes too, so you can share it.',
    },
    {
      q: 'How likely is rain or snow on this date?',
      a: 'The page counts the years in the station’s record when this date had measurable rain, snow, a freezing night or a 90°F day. That is the climate’s odds, not a forecast for this year.',
    },
  ],
  '/white-christmas-odds': [
    {
      q: 'What counts as a white Christmas?',
      a: 'In the US, at least 1 inch (2.5 cm) of snow on the ground on the morning of 25 December. The odds here are the share of past years that had it at your place.',
    },
  ],
  '/laundry-drying-forecast': [
    {
      q: 'What weather dries laundry best?',
      a: 'Warm, dry, breezy weather: low humidity and a light wind matter more than sunshine. A sunny but humid, still day dries slowly.',
    },
    {
      q: 'Will washing dry outside when it is freezing?',
      a: 'Slowly, yes. Water can turn straight from ice to vapour, so on a dry, breezy day clothes stiffen with frost and still lose much of their water. They rarely dry fully below freezing, so bring them in to finish on a rack.',
    },
    {
      q: 'Is it worth hanging washing out if it might rain later?',
      a: 'Yes, if the dry spell is long enough: light things can be dry in a few hours on a good day. Each day above shows its best dry hours and, when rain is likely, the time to bring it in.',
    },
  ],
  '/thunder-distance': [
    {
      q: 'How do I tell how far away lightning is?',
      a: 'Count the seconds from the flash to the thunder. Divide by 3 for kilometres or by 5 for miles. Sound travels about 343 metres a second.',
    },
    {
      q: 'How close is too close for lightning?',
      a: 'If you can hear thunder, you can be struck: lightning can strike about 16 km (10 miles) from a storm. Go indoors and wait 30 minutes after the last thunder.',
    },
  ],
  '/best-time-to-visit': [
    {
      q: 'When is the best time to visit?',
      a: 'It depends on what you like: the table rates every month for your place by temperature, rain and humidity, with three tastes (warm and sunny, cool for walking and cities, or least rain).',
    },
  ],
  '/sea-temperature': [
    {
      q: 'Is the sea warm enough to swim?',
      a: 'Most people find 20 °C (68 °F) or more comfortable for a long swim; below 16 °C (61 °F) needs a wetsuit, and below 10 °C cold shock is a danger. The page shows the temperature now and by month for your coast.',
    },
  ],
  '/tide-times': [
    {
      q: 'When is high tide today?',
      a: 'The table above comes from the official tide predictions nearest you where a national service publishes them (NOAA on US coasts, and the services of Ireland, Norway and New Zealand), and from a global ocean model elsewhere. Most coasts have two high and two low tides a day, about 12 hours 25 minutes apart.',
    },
    {
      q: 'What are spring and neap tides?',
      a: 'Spring tides, with the biggest range, come around new and full Moon, when the Sun and Moon pull in line. Neap tides, with the smallest range, come around the quarter Moons. They have nothing to do with the season.',
    },
    {
      q: 'Why are there two high tides a day?',
      a: 'The Moon’s gravity pulls the ocean into two bulges, one facing the Moon and one on the far side. Earth turns through both every 24 hours 50 minutes, so most coasts get two highs and two lows.',
    },
    {
      q: 'How accurate is the tide forecast?',
      a: 'Where the page shows an official table from a national agency, times are typically within minutes. Elsewhere it uses a global model, which can be off by more near complex coastlines and in estuaries. Wind and pressure also change the actual water level.',
    },
  ],
  '/ocean-buoys': [
    {
      q: 'What do ocean buoys measure?',
      a: 'Wave height and period, wind speed and direction, air and water temperature and pressure, reported every hour or more often from moored buoys run by NOAA and its partners.',
    },
  ],
  '/oceans': [
    {
      q: 'What is significant wave height?',
      a: 'The average height of the highest third of waves, close to what an observer would estimate. Individual waves can be up to about twice as high.',
    },
    {
      q: 'What wetsuit do I need for this water temperature?',
      a: 'As a rule of thumb: none from 24°C (75°F), a rash vest or thin top from 22 to 24°C (72 to 75°F), a shorty or 2 mm suit from 19 to 22°C (66 to 72°F), a 3/2 mm full suit from 16 to 19°C (61 to 66°F), a 4/3 mm suit from 13 to 16°C (55 to 61°F), a 5/4 mm suit with boots and gloves from 10 to 13°C (50 to 55°F), and a 6/5 mm suit with a hood below 10°C. The page matches the water temperature at the buoy nearest you to this guide.',
    },
  ],
};

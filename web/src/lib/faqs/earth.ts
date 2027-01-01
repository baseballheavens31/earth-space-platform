import type { Faq } from './index';

export const EARTH: Record<string, Faq[]> = {
  '/earthquakes': [
    {
      q: 'Was there an earthquake just now?',
      a: 'The map and list above show every quake the US Geological Survey has located, refreshed every minute while the page is open. Small local quakes usually appear within a few minutes; quakes far from dense seismic networks can take 15 to 20 minutes, and their magnitude is often revised in the first hour. If you felt shaking, you can report it on [did you feel it](/did-you-feel-it).',
    },
    {
      q: 'How many earthquakes happen every day?',
      a: 'Seismometers record thousands of earthquakes a day worldwide, but almost all are too small to feel. On a typical day the USGS lists about 15 to 20 of magnitude 4.5 or more, and about one of magnitude 6 or more every three days on average. A magnitude 8 happens about once a year. The "Is today normal?" panel compares today with the past 30 days.',
    },
    {
      q: 'What does earthquake magnitude mean?',
      a: 'Magnitude measures the energy a quake releases at its source. Each step up the scale means about 32 times more energy: a magnitude 7 releases about 1,000 times the energy of a magnitude 5. Magnitude is different from shaking, which depends on how deep the quake is, how far away you are and the ground under you. Compare two quakes with the [earthquake size comparer](/earthquake-size-comparer).',
    },
    {
      q: 'Can earthquakes be predicted?',
      a: 'No. Scientists can say where big earthquakes are likely over decades, from fault maps and past quakes, but nobody can predict the day, place and size of a particular one. Early warning systems such as ShakeAlert detect a quake that has already started and send an alert seconds before the strongest shaking arrives. See the odds where you live on [earthquake risk](/earthquake-risk).',
    },
  ],
  '/largest-earthquakes': [
    {
      q: 'What is the largest earthquake ever recorded?',
      a: 'The magnitude 9.5 earthquake near Valdivia, Chile, on 22 May 1960. The next largest in the USGS catalogue are the 1964 Alaska earthquake (9.2), the 2004 Sumatra-Andaman earthquake (9.1), the 2011 Tohoku earthquake in Japan (9.1) and the 1952 Kamchatka earthquake (9.0).',
    },
    {
      q: 'Can there be a magnitude 10 earthquake?',
      a: 'It is very unlikely. A magnitude 10 would need a fault thousands of kilometres longer than any known one to break at once. The longest subduction zones could in theory allow slightly more than 9.5, but nothing close to 10 has ever been measured or found in the geological record.',
    },
    {
      q: 'How often do magnitude 8 earthquakes happen?',
      a: 'About once a year on average worldwide, and magnitude 9s a few times a century. They come in clusters: some years have none and some have two or three. See counts of every size on [earthquakes per year](/earthquakes-per-year).',
    },
    {
      q: 'Was the largest earthquake also the deadliest?',
      a: 'No. The deadliest known earthquake struck Shaanxi, China, in 1556, and was probably around magnitude 8. How many people die depends on how many live close by, how buildings are made and whether a tsunami follows, more than on magnitude alone.',
    },
    {
      q: 'Why do different lists give different magnitudes?',
      a: 'Magnitudes of older quakes were worked out decades later from old seismograms and tsunami records, and agencies use slightly different methods, so values can differ by 0.1 or 0.2. This page uses the USGS catalogue values as published today.',
    },
  ],
  '/earthquakes-per-year': [
    {
      q: 'How many earthquakes happen each year?',
      a: 'The USGS long-term averages are about 1 of magnitude 8 or more, 15 of magnitude 7 to 7.9, 134 of magnitude 6 to 6.9 and about 1,300 of magnitude 5 to 5.9. Including small ones, there are millions a year, most far too small to feel.',
    },
    {
      q: 'How many earthquakes happen a day?',
      a: 'Thousands, nearly all tiny. At the long-term averages, there are about 40 a day of magnitude 4 or more and about 4 a day of magnitude 5 or more somewhere in the world. See them on the [live earthquake map](/earthquakes).',
    },
    {
      q: 'Are earthquakes increasing?',
      a: 'No. More are reported because there are far more seismometers and faster reporting than decades ago. The count of magnitude 7 and larger quakes, which have been recorded reliably since about 1900, has stayed roughly steady, with normal ups and downs from year to year.',
    },
    {
      q: 'Is a year with many big earthquakes a sign of a bigger one coming?',
      a: 'No. Big quakes are not on a schedule, and a busy or quiet year does not predict the next one. Large quakes are followed by aftershocks near them, but worldwide counts of magnitude 7s swing from under 10 to more than 20 in a year by chance.',
    },
  ],
  '/earthquake-history': [
    {
      q: 'What was the biggest earthquake ever recorded?',
      a: 'The magnitude 9.5 Valdivia earthquake in Chile on 22 May 1960. The next largest were the 1964 Alaska earthquake (9.2) and the 2004 Sumatra-Andaman earthquake (9.1), which caused the Indian Ocean tsunami. See every magnitude 8+ since 1900 on [largest earthquakes](/largest-earthquakes).',
    },
    {
      q: 'How far back do earthquake records go?',
      a: 'Instrument records start around 1900, and the global catalogue is reasonably complete for magnitude 7 and above from then. Smaller quakes are only well recorded from the 1970s, when seismometer networks spread. This page uses magnitude 5 and above since 1900, so older small quakes are missing, not absent.',
    },
    {
      q: 'Does a recent big quake make another one less likely?',
      a: 'Not in the short term. A large quake is followed by aftershocks for weeks to years, and it can raise stress on nearby faults. Over centuries the stress on the fault that broke has to build up again, but that does not protect neighbouring faults.',
    },
    {
      q: 'What is the chance of a strong earthquake near me this year?',
      a: 'The page works it out from the past rate: if quakes of the size and distance you chose kept coming as often as they have since 1975, it gives the chance of at least one in a year. It is a long-run average, not a forecast. For the official hazard model, see [earthquake risk](/earthquake-risk).',
    },
  ],
  '/earthquake-risk': [
    {
      q: 'How do I know if I live in an earthquake zone?',
      a: 'This page shows the US Geological Survey hazard model for your place: the chance of strong shaking in the next 50 years. Anywhere near a plate boundary, such as the US West Coast, Alaska, Japan, Chile, New Zealand, Indonesia, Turkey and Italy, has high hazard; but strong quakes have also struck inside plates, such as New Madrid in 1811 and 1812.',
    },
    {
      q: 'What should I do in an earthquake?',
      a: 'Drop to your hands and knees, take cover under a sturdy table or against an inside wall away from windows, and hold on until the shaking stops. Do not run outside during shaking. If you are in bed, stay there and cover your head with a pillow. On the coast, if the shaking is strong or long, move to high ground afterwards in case of a tsunami.',
    },
    {
      q: 'Are earthquake odds the same as a forecast?',
      a: 'No. The chance here comes from the rate of past quakes and the hazard model, assuming the future looks like the past. It is useful for planning, such as insurance and building, but it does not say when the next quake will happen.',
    },
  ],
  '/earthquake-size-comparer': [
    {
      q: 'How much stronger is a magnitude 7 than a magnitude 6?',
      a: 'About 32 times more energy, and about 10 times bigger waves on a seismogram. Two steps, magnitude 6 to 8, is about 1,000 times more energy.',
    },
    {
      q: 'What is the difference between magnitude and intensity?',
      a: 'Magnitude is one number for the whole earthquake, the energy at its source. Intensity, on the Modified Mercalli scale from I to XII, describes the shaking and damage at a particular place, so one quake has many intensities, strongest near the epicentre.',
    },
    {
      q: 'Is the Richter scale still used?',
      a: 'Not for large quakes. Charles Richter’s 1935 scale saturates above about magnitude 7. Agencies now use moment magnitude (Mw), built to agree with Richter’s numbers for moderate quakes but accurate for the largest ones. News reports often still say "Richter".',
    },
    {
      q: 'How many Hiroshima bombs is an earthquake?',
      a: 'A magnitude 6 releases roughly the energy of the Hiroshima bomb, about 15,000 tons of TNT. Each step up multiplies that by about 32: a magnitude 7 is about 32 bombs, an 8 about 1,000 and a 9 about 32,000. Most of a quake’s energy goes into breaking and heating rock, not into shaking.',
    },
  ],
  '/learn/magnitude': [
    {
      q: 'Is magnitude the same as the Richter scale?',
      a: 'Not quite. Charles Richter’s 1935 scale was the first magnitude scale, built for small and moderate quakes in California, and it stops growing (saturates) above about magnitude 7. Agencies now give moment magnitude (Mw) for medium and large quakes; it was set up to match Richter’s numbers where both work, so news reports that say “Richter” are usually quoting a moment magnitude.',
    },
    {
      q: 'What is the difference between magnitude and intensity?',
      a: 'Magnitude is one number for the earthquake at its source. Intensity, written in Roman numerals on the Modified Mercalli scale, is how strongly the ground shook at one place, so a single quake has many intensities. See what people felt near you on [did you feel it](/did-you-feel-it).',
    },
    {
      q: 'Why did an earthquake’s magnitude change after it was first reported?',
      a: 'The first number is an automatic estimate made within minutes from the nearest stations. As recordings from farther away arrive and seismologists review them, the magnitude is recalculated, often by a few tenths and sometimes more for the largest quakes.',
    },
  ],
  '/did-you-feel-it': [
    {
      q: 'Why should I report an earthquake I felt?',
      a: 'Reports from people who felt shaking help scientists map how strong it was street by street, faster and in more places than instruments alone. The USGS uses them for its intensity maps and to improve hazard models.',
    },
    {
      q: 'I felt shaking but no earthquake shows up. Why?',
      a: 'Small quakes can take a few minutes to appear. Shaking can also come from quarry blasts, heavy trucks, thunder, sonic booms or a building’s own movement in the wind. Check again in 10 minutes on [earthquakes today](/earthquakes); if a quake was large enough to be widely felt, it will be listed.',
    },
    {
      q: 'How far away can you feel an earthquake?',
      a: 'A magnitude 4 is usually felt within a few dozen kilometres; a magnitude 6 can be felt a few hundred kilometres away, and a great quake over 1,000 km away. Soft ground and tall buildings make shaking easier to feel.',
    },
  ],
  '/seismograph': [
    {
      q: 'How do I read a seismogram?',
      a: 'Time runs from left to right and the wiggle shows ground motion. A quiet line is background noise from wind, waves and traffic. An earthquake shows as a sudden burst: the first arrival is the faster P wave, followed by the larger S and surface waves. The gap between P and S grows with distance, about 8 seconds for every 64 km.',
    },
    {
      q: 'Why is the line never flat?',
      a: 'The ground is always moving slightly. Ocean waves make a steady hum called microseism, strongest during storms, and people and traffic add noise in the day. Seismometers are sensitive enough to record all of it.',
    },
    {
      q: 'Can I see an earthquake on the other side of the world?',
      a: 'Yes. Waves from a magnitude 6.5 or larger quake cross the whole planet. The first waves reach the far side, through the core, about 20 minutes later; the long, slow swings of the surface waves arrive about an hour and a half after the quake.',
    },
    {
      q: 'What is a helicorder?',
      a: 'A day of seismograph recording cut into rows, one per hour, like the paper drums observatories used. Choose "Last 24 hours" above to see one: every row shares one scale, so the hour with an earthquake or a storm at sea stands out from the quiet ones.',
    },
  ],
  '/ring-of-fire': [
    {
      q: 'What is the Ring of Fire?',
      a: 'A horseshoe of plate boundaries around the Pacific Ocean, about 40,000 km long, from New Zealand through Indonesia, Japan, Alaska and down the Americas to Chile. Most of the world’s earthquakes and about three quarters of its active volcanoes are along it, because ocean plates sink under other plates there. See the plates on [tectonic plates](/tectonic-plates).',
    },
    {
      q: 'Which countries are on the Ring of Fire?',
      a: 'Among others: New Zealand, Tonga, Fiji, Papua New Guinea, Indonesia, the Philippines, Taiwan, Japan, Russia (Kamchatka), the United States (Alaska and the West Coast), Canada, Mexico, Guatemala and the rest of Central America, Colombia, Ecuador, Peru and Chile.',
    },
    {
      q: 'Is the Ring of Fire more active than usual?',
      a: 'Its activity goes up and down from month to month, but there is no sign of a long-term change. Clusters of quakes and eruptions in the same month are usually coincidence: the boundaries are long and always active.',
    },
    {
      q: 'Is the United States on the Ring of Fire?',
      a: 'Parts of it: Alaska and the Aleutian Islands, and the West Coast, where the Cascade volcanoes (Mount St. Helens, Rainier, Hood) sit above the Cascadia subduction zone. Hawaii is not on the ring; its volcanoes come from a hotspot in the middle of the Pacific plate.',
    },
  ],
  '/tectonic-plates': [
    {
      q: 'How many tectonic plates are there?',
      a: 'Seven or eight major plates (Pacific, North American, Eurasian, African, Antarctic, Indo-Australian, which some split into Indian and Australian, and South American) and dozens of smaller ones, depending on how they are counted.',
    },
    {
      q: 'How fast do tectonic plates move?',
      a: 'Between about 1 and 15 cm a year, roughly as fast as fingernails grow. The Pacific plate is one of the fastest; the Eurasian plate is one of the slowest.',
    },
    {
      q: 'What happens at plate boundaries?',
      a: 'Plates pull apart at divergent boundaries, such as the Mid-Atlantic Ridge, where new crust forms. They collide at convergent boundaries, where one sinks under the other (making trenches, volcanoes and big earthquakes) or both crumple into mountains like the Himalayas. They slide past each other at transform boundaries, such as the San Andreas Fault.',
    },
  ],
  '/volcanoes': [
    {
      q: 'Which volcanoes are erupting right now?',
      a: 'The list above shows US volcanoes at each alert level from the USGS volcano observatories and eruptions reported worldwide. Several volcanoes, such as Kīlauea, Etna, Sakurajima and others in Indonesia and Kamchatka, erupt often, so there are usually a few dozen in eruption somewhere at any time.',
    },
    {
      q: 'What do volcano alert levels mean?',
      a: 'The US uses four levels. Normal: background activity. Advisory: signs of unrest above background. Watch: unrest is increasing or a minor eruption is under way. Warning: a hazardous eruption is happening or expected soon. Aviation colour codes, green, yellow, orange and red, say the same for aircraft.',
    },
    {
      q: 'How do scientists know a volcano might erupt?',
      a: 'Rising magma causes small earthquakes, swells the ground (measured by GPS and satellite radar) and releases gases such as sulphur dioxide. A rise in all three often comes before an eruption, but timing is still uncertain: some volcanoes rumble for years without erupting.',
    },
  ],
  '/volcano-vei': [
    {
      q: 'What is the Volcanic Explosivity Index?',
      a: 'A scale from 0 to 8 for the size of explosive eruptions, mainly by how much material they throw out and how high the column rises. Each step is about ten times more material. Gentle lava flows like Hawaii’s are VEI 0 or 1; Mount St. Helens in 1980 was VEI 5; Pinatubo in 1991 was VEI 6.',
    },
    {
      q: 'What was the biggest eruption in history?',
      a: 'In recorded history, Tambora in Indonesia in 1815 (VEI 7), which caused the "year without a summer" in 1816. Larger VEI 8 eruptions, such as Toba about 74,000 years ago and Yellowstone’s, happened long before written records.',
    },
    {
      q: 'Can a big eruption change the climate?',
      a: 'Yes, for a year or two. Sulphur gas reaching the stratosphere forms tiny droplets that reflect sunlight. Pinatubo cooled the world by about 0.5 °C in 1992. The effect fades as the droplets settle out.',
    },
    {
      q: 'How often do the biggest eruptions happen?',
      a: 'Roughly: a VEI 5 like Mount St. Helens about every 12 years somewhere in the world, a VEI 6 like Pinatubo every 50 to 100 years, a VEI 7 like Tambora every 500 to 1,000 years, and a VEI 8 less than once in 50,000 years. The last VEI 8 was Oruanui in New Zealand, about 26,500 years ago.',
    },
  ],
  '/yellowstone': [
    {
      q: 'Is Yellowstone going to erupt?',
      a: 'There is no sign of that. The USGS Yellowstone Volcano Observatory says the chance of a large caldera-forming eruption in any year is about 1 in 730,000. The most likely future events are hydrothermal explosions, which happen every few years, and small earthquake swarms. The current alert level is shown above.',
    },
    {
      q: 'Why does Yellowstone have so many earthquakes?',
      a: 'Hot fluids and magma under the park move and crack the rock, and the ground slowly rises and falls. Yellowstone typically has 1,000 to 3,000 small earthquakes a year, often in swarms. That is normal for the area.',
    },
    {
      q: 'When did Yellowstone last erupt?',
      a: 'The last lava flows were about 70,000 years ago. The last of its three huge caldera-forming eruptions was about 631,000 years ago.',
    },
  ],
  '/tsunamis': [
    {
      q: 'What causes a tsunami?',
      a: 'Most tsunamis are caused by large undersea earthquakes that lift or drop the sea floor, usually magnitude 7.5 or more and shallow. Landslides, volcanic eruptions and, rarely, meteorite impacts can cause them too. A tsunami is a series of waves, not one, and they can keep arriving for hours.',
    },
    {
      q: 'How fast does a tsunami travel?',
      a: 'In the deep ocean, about as fast as a jet airliner, 700 to 800 km/h, with a wave too low to notice from a ship. Near the coast it slows down and piles up, which is why it grows tall. A tsunami can cross the Pacific in less than a day.',
    },
    {
      q: 'What are the warning signs of a tsunami?',
      a: 'Strong or long shaking at the coast, the sea suddenly pulling back far from the shore, or a loud roar from the ocean. Any of these means move to high ground or inland at once, without waiting for an official warning.',
    },
  ],
  '/hurricane-tracker': [
    {
      q: 'Are there any hurricanes right now?',
      a: 'The tracker above shows every active storm from the National Hurricane Center in the Atlantic and eastern and central Pacific, with forecast cones, and tropical cyclones elsewhere in the world. It checks for updates every few minutes; full advisories come every six hours, with updates in between when a storm threatens land.',
    },
    {
      q: 'When is hurricane season?',
      a: 'In the Atlantic, from 1 June to 30 November, with the peak from mid-August to mid-October. In the eastern Pacific it starts on 15 May. Storms can form outside these dates, just less often.',
    },
    {
      q: 'What does the forecast cone mean?',
      a: 'The cone shows where the centre of the storm will probably be. It is sized so the centre stays inside it about two thirds of the time. Wind, rain, storm surge and tornadoes often reach far outside the cone, so being outside it does not mean being safe.',
    },
    {
      q: 'What is the difference between a hurricane, a typhoon and a cyclone?',
      a: 'They are the same kind of storm, named by where they form: hurricanes in the Atlantic and northeast Pacific, typhoons in the northwest Pacific, and cyclones in the South Pacific and Indian Ocean. All are tropical cyclones with winds of at least 119 km/h (74 mph).',
    },
  ],
  '/hurricane-history': [
    {
      q: 'How often do hurricanes hit my area?',
      a: 'This page counts every storm that passed within your chosen distance since 1851, from the National Hurricane Center’s best-track records. Divide the count by the number of years for a long-term average, but note that storms before about 1950 were sometimes missed at sea.',
    },
    {
      q: 'What was the strongest hurricane to hit the US?',
      a: 'By pressure at landfall, the 1935 Labor Day hurricane in the Florida Keys, followed by Camille in 1969 and Michael in 2018. The deadliest was the 1900 Galveston hurricane.',
    },
    {
      q: 'Are hurricanes getting worse?',
      a: 'The number of storms each year has no clear long-term trend, but studies find that a larger share of them reach the strongest categories, they bring more rain, and storm surge reaches farther because of sea level rise.',
    },
  ],
  '/hurricane-seasons': [
    {
      q: 'What is an average Atlantic hurricane season?',
      a: 'Over 1991 to 2020, an average season had 14 named storms, 7 hurricanes and 3 major hurricanes (category 3 or stronger).',
    },
    {
      q: 'What is ACE?',
      a: 'Accumulated Cyclone Energy adds up the wind strength of every storm every six hours over its life, so long, strong storms count for more than short, weak ones. It measures how active a season was better than the number of storms alone.',
    },
    {
      q: 'What was the busiest Atlantic season?',
      a: 'By named storms, 2020, with 30. By ACE, 1933 and 2005 are among the most active.',
    },
    {
      q: 'Why is the season that just ended not here yet?',
      a: 'These numbers come from NOAA’s best-track record, which adds a season only after forecasters have reviewed every storm, usually the following spring. Counts reported at the end of a season can still change in that review.',
    },
  ],
  '/tornado-warnings': [
    {
      q: 'What is the difference between a tornado watch and a tornado warning?',
      a: 'A watch means conditions are right for tornadoes in the next several hours: be ready. A warning means a tornado has been seen or shown by radar: take shelter now, in a basement or a small room without windows on the lowest floor.',
    },
    {
      q: 'Where do most tornadoes happen?',
      a: 'The United States has more tornadoes than any other country, about 1,200 in a typical year, most in the central and southern Plains and the Southeast. Peak season is spring, but tornadoes can happen in any month.',
    },
    {
      q: 'How are tornadoes rated?',
      a: 'With the Enhanced Fujita scale, from EF0 to EF5, judged from the damage afterwards. Most tornadoes are EF0 or EF1; EF4 and EF5 are rare but cause most deaths. See past tornadoes near you on [tornado history](/tornado-history).',
    },
  ],
  '/tornado-history': [
    {
      q: 'How many tornadoes have hit my town?',
      a: 'The list above counts every tornado whose path started within your chosen distance since 1950, from NOAA’s Storm Prediction Center records. Rural tornadoes before the 1990s were sometimes missed, so older counts are lower than reality.',
    },
    {
      q: 'What was the deadliest US tornado?',
      a: 'The Tri-State Tornado of 18 March 1925 across Missouri, Illinois and Indiana, which killed 695 people. Since 1950, the deadliest was the 2011 Joplin, Missouri tornado.',
    },
    {
      q: 'What is Tornado Alley?',
      a: 'An informal name for the central Plains, from Texas to Nebraska, where tornadoes are common. In recent decades, more tornadoes have been reported further east, in the Mid-South, sometimes called Dixie Alley.',
    },
  ],
  '/hail-history': [
    {
      q: 'Where does hail happen most in the US?',
      a: 'The High Plains where Colorado, Nebraska and Wyoming meet, sometimes called Hail Alley. Denver and Cheyenne see damaging hail in most years.',
    },
    {
      q: 'How big can hail get?',
      a: 'The US record is a stone 8 inches (20 cm) across that fell in Vivian, South Dakota in 2010. Hail an inch or more across, about the size of a quarter, is counted as severe.',
    },
    {
      q: 'Why are hail reports so uneven?',
      a: 'Reports depend on someone seeing the hail and reporting it, so towns and busy roads have far more reports than empty country. Use the counts to compare nearby areas, not as a full record.',
    },
    {
      q: 'Did it hail at my address on a certain date?',
      a: 'Pick the year in the list of hail days to see every day hail was reported near you, the largest stone that day and how far away the reports were. A report a few miles away does not prove hail fell at your address, and no report does not prove it did not.',
    },
  ],
  '/wildfires': [
    {
      q: 'Are there wildfires near me right now?',
      a: 'The map and list above show active US wildfires from federal incident reports, with their size, how contained they are and their direction from your place. For evacuation orders, follow your county or state emergency agency, which this page does not cover.',
    },
    {
      q: 'What does fire containment mean?',
      a: 'The share of the fire’s edge that crews have surrounded with a line it is not expected to cross, such as a cleared strip, road or river. A fire can still grow inside or spread if wind pushes it past the line.',
    },
    {
      q: 'What is a Red Flag Warning?',
      a: 'A National Weather Service warning that hot, dry, windy weather makes any fire likely to spread fast. Avoid anything that could start a fire, such as outdoor burning, dragging chains or parking on dry grass.',
    },
  ],
  '/smoke-forecast': [
    {
      q: 'How long will the wildfire smoke last?',
      a: 'The forecast above shows smoke near the ground for the next 48 hours. Smoke depends on the wind and on what the fires do, so it can clear in hours when the wind changes or return the next day.',
    },
    {
      q: 'Is wildfire smoke dangerous?',
      a: 'Smoke contains fine particles (PM2.5) that reach deep into the lungs. It is worst for people with asthma, heart or lung disease, older people, children and pregnant people. When the air quality index is high, stay indoors with windows closed and use an air purifier or a good mask (N95 or similar) outdoors. See your AQI on [air quality](/air-quality).',
    },
    {
      q: 'Why is the sky orange or the Sun red?',
      a: 'Smoke particles scatter blue light more than red, so sunlight that passes through a lot of smoke looks red or orange. The same smoke can be high in the sky without making the air at the ground bad.',
    },
  ],
  '/floods': [
    {
      q: 'Is my river flooding?',
      a: 'Pick your place and the page lists every gauge within about 155 miles that is flooding or near flood stage, worst first. The map shows the whole US coloured by the National Weather Service flood categories. Where the National Weather Service issues a river forecast, each nearby gauge also says when and how high it is forecast to crest and when it should drop back below flood stage. For flood warnings and evacuations, follow local officials.',
    },
    {
      q: 'What is flood stage?',
      a: 'The water level at a gauge where the river starts to cause flooding nearby, set by the National Weather Service for each gauge. Minor flooding affects low ground; major flooding means many buildings and roads under water.',
    },
    {
      q: 'Is it safe to drive through floodwater?',
      a: 'No. Just 30 cm (1 foot) of moving water can float a car, and the road under it may be washed away. Turn around, don’t drown.',
    },
  ],
  '/river-levels': [
    {
      q: 'How do I find the river level near me?',
      a: 'Choose your place above to see the nearest USGS stream gauges, with the water height and flow now and over the past week. Gauges are on most larger rivers and many streams in the US.',
    },
    {
      q: 'What is the difference between gauge height and discharge?',
      a: 'Gauge height (stage) is how high the water is at the gauge, in feet. Discharge is how much water flows past each second, in cubic feet per second. Flow rises much faster than height during floods.',
    },
    {
      q: 'Is the river safe for kayaking or fishing?',
      a: 'Compare the level with what is normal for the date and with local paddling guides. Fast, high, muddy water after rain is dangerous. See flood warnings on [floods](/floods).',
    },
  ],
  '/drought': [
    {
      q: 'Is my area in a drought?',
      a: 'The state map above colours each state by its worst level this week, from D0 (abnormally dry) to D4 (exceptional drought), and the table gives how much of it is in drought. The U.S. Drought Monitor, updated every Thursday, draws the same levels down to county detail on its own map at droughtmonitor.unl.edu.',
    },
    {
      q: 'What do the drought levels mean?',
      a: 'D0 abnormally dry; D1 moderate drought, with some damage to crops and pastures; D2 severe, with water shortages likely; D3 extreme, with major losses; D4 exceptional, with widespread losses and water emergencies.',
    },
    {
      q: 'Will the drought get better?',
      a: 'NOAA’s Climate Prediction Center publishes a monthly and a three-month outlook of where drought is likely to develop, persist, improve or end; see it for your place on [drought outlook](/drought-outlook). Ending a drought usually takes weeks to months of above-normal rain or snow, not a single storm.',
    },
  ],
  '/drought-outlook': [
    {
      q: 'What is a drought outlook?',
      a: 'A forecast from NOAA’s Climate Prediction Center of whether drought will develop, persist, improve or end over the coming month and three months, based on forecasts of rain and temperature.',
    },
    {
      q: 'How accurate are drought outlooks?',
      a: 'They are probabilistic: they show what is most likely, not certain. A single wet storm or a dry spell can change the picture, so the outlook is updated every month.',
    },
    {
      q: 'When is the next drought outlook?',
      a: 'The monthly outlook comes out on the last day of each month and the seasonal one on the third Thursday. The page gives both next dates.',
    },
  ],
  '/avalanche': [
    {
      q: 'What do avalanche danger levels mean?',
      a: 'The North American scale has five levels: 1 Low, 2 Moderate, 3 Considerable, 4 High and 5 Extreme. Most avalanche deaths happen at level 3, and many at level 2, when conditions can look fine but slopes can still release.',
    },
    {
      q: 'When is avalanche danger highest?',
      a: 'During and just after heavy snow or strong wind, and on warm days or in rain on top of snow. Slopes between about 30° and 45° are where most avalanches start.',
    },
    {
      q: 'What is the avalanche danger near me?',
      a: 'If your place is inside a forecast zone, the page shows that zone’s rating today; if not, it lists the nearest zones within about 300 miles, with their distance, direction and rating, and links to each full forecast.',
    },
    {
      q: 'What should I carry in avalanche terrain?',
      a: 'A transceiver, a probe and a shovel, and the training to use them, with a partner who has the same. Read the local avalanche centre forecast before you go.',
    },
  ],
  '/heat-risk': [
    {
      q: 'What is HeatRisk?',
      a: 'A National Weather Service forecast of how dangerous the heat will be for health over the next seven days, from 0 (little risk) to 4 (extreme). It compares the forecast with what is usual for that place and time of year, because people are less used to heat early in summer or where it is rare.',
    },
    {
      q: 'What are the signs of heat stroke?',
      a: 'A very high body temperature, hot red skin, confusion, a fast pulse and fainting. Heat stroke is an emergency: call emergency services and cool the person at once. Heat exhaustion, with heavy sweating, cold clammy skin and nausea, can lead to it.',
    },
    {
      q: 'Who is most at risk in a heat wave?',
      a: 'Older people, babies and young children, people with heart or lung disease, people who work outside and anyone without air conditioning. Check on neighbours who live alone.',
    },
  ],
  '/natural-hazard-risk': [
    {
      q: 'What is the National Risk Index?',
      a: 'A FEMA dataset that rates every US county and census tract for 18 natural hazards, combining how often each happens, what is exposed to it, how vulnerable people are and how well they can recover.',
    },
    {
      q: 'Which natural disaster is most likely where I live?',
      a: 'The list above ranks the hazards for your neighborhood by FEMA’s risk score, which weighs the losses each one is expected to cause in a year, and how vulnerable and resilient the community is, against every other US neighborhood. That is not quite the same as how often each happens: frequent small events can rank below rare, costly ones. A high rating for one hazard does not mean the others can be ignored.',
    },
  ],
  '/disaster-declarations': [
    {
      q: 'What is a disaster declaration?',
      a: 'A formal statement by the US President, at a governor’s request, that a disaster is beyond what the state can handle. It unlocks federal help from FEMA for the counties listed.',
    },
    {
      q: 'How do I get disaster assistance?',
      a: 'If your county is in a declaration that includes individual assistance, apply at DisasterAssistance.gov or by calling FEMA. Some declarations cover only public repairs, not individuals.',
    },
    {
      q: 'How long do I have to apply for FEMA help?',
      a: 'Usually 60 days from the date of the declaration, and FEMA sometimes extends it. This page shows the last day to apply for every declaration covering your county that is still open.',
    },
  ],
  '/events': [
    {
      q: 'What natural disasters are happening right now?',
      a: 'The map shows wildfires, volcanic eruptions, severe storms and other natural events tracked by NASA’s Earth Observatory Natural Event Tracker, with links to the source for each. For earthquakes see [earthquakes today](/earthquakes); for hurricanes, the [hurricane tracker](/hurricane-tracker).',
    },
    {
      q: 'How up to date is this map?',
      a: 'NASA adds events as they are reported, usually within a day. It is a picture of what is going on worldwide, not an alert service.',
    },
  ],
  '/earth-layers': [
    {
      q: 'What are the layers of the Earth?',
      a: 'The crust (5 to 70 km thick), the mantle (to about 2,900 km down), the liquid outer core (to about 5,150 km) and the solid inner core at the centre, about 6,370 km down.',
    },
    {
      q: 'How hot is the Earth’s core?',
      a: 'About 5,000 to 6,000 °C at the centre, close to the temperature of the Sun’s surface. The inner core stays solid despite the heat because of the enormous pressure.',
    },
    {
      q: 'How do we know what is inside the Earth?',
      a: 'From earthquake waves. They speed up, slow down and bend as they pass through different layers, and S waves cannot travel through liquid, which showed that the outer core is molten.',
    },
    {
      q: 'What is the pressure at the centre of the Earth?',
      a: 'About 364 gigapascals, roughly 3.6 million times the air pressure at sea level, in the Preliminary Reference Earth Model. At the top of the core, 2,890 km down, it is about 136 gigapascals. Use the depth explorer above to see the pressure, density and gravity at any depth.',
    },
  ],
  '/rocks-under-me': [
    {
      q: 'How can I find out what rock is under my house?',
      a: 'Choose your place above to see the bedrock from geological maps, with its type and age. Most places have soil and loose sediment on top, from a few centimetres to hundreds of metres thick.',
    },
    {
      q: 'What are the three types of rock?',
      a: 'Igneous rocks form from cooled magma or lava, like granite and basalt. Sedimentary rocks form from layers of sediment, like sandstone and limestone. Metamorphic rocks are rocks changed by heat and pressure, like marble and slate.',
    },
    {
      q: 'How old is the rock under me?',
      a: 'The answer above gives the age range of the mapped rock unit and where that sits in Earth’s history, for example before or after the dinosaurs. Bedrock ages range from a few thousand years for young lava and river deposits to over 3 billion years in the oldest parts of continents.',
    },
  ],
  '/fossils-near-me': [
    {
      q: 'Where can I find fossils near me?',
      a: 'The list shows fossils recorded near your place in the Paleobiology Database, with the rocks they came from. Sedimentary rocks such as limestone and shale are where most fossils are found. Collecting rules differ: it is often banned in parks and needs the owner’s permission on private land. The page also lists the public fossil parks and sites nearest to you, with each one’s collecting rule and a link to its official page.',
    },
    {
      q: 'How old are fossils?',
      a: 'Most fossils you can find are from the last 540 million years, since animals with shells and bones became common. The oldest signs of life are about 3.5 billion years old.',
    },
    {
      q: 'Is it legal to collect fossils?',
      a: 'In the US it depends on who owns the land. Collecting is banned in national parks. On Bureau of Land Management land and in national forests you can usually take a reasonable amount of common shells and plant fossils for yourself, but bones and teeth need a permit. On private land you need the owner’s permission.',
    },
  ],
  '/elevation': [
    {
      q: 'How do I find my elevation?',
      a: 'Use your location or choose a place above for its height above sea level from a terrain model. Phone GPS also gives an altitude, but it can be off by 10 to 30 metres.',
    },
    {
      q: 'Does elevation change the weather?',
      a: 'Yes. Air cools about 6.5 °C for every 1,000 m you go up, so high places are colder, and mountains catch more rain and snow on their windward side.',
    },
    {
      q: 'At what elevation does altitude sickness start?',
      a: 'Some people feel it from about 2,500 m (8,000 ft). Going up slowly and drinking water helps; going down is the cure for serious symptoms.',
    },
    {
      q: 'What is the highest point near me?',
      a: 'Choose your place above: "The land around you" shows the highest and lowest ground within about 5 km (3 miles), with direction and distance, and how much of the land around is lower than your spot.',
    },
  ],
  '/magnetic-declination': [
    {
      q: 'What is magnetic declination?',
      a: 'The angle between true north (the direction to the geographic North Pole) and magnetic north (where a compass needle points). It is east or west depending on where you are, and it changes slowly every year as the magnetic poles move.',
    },
    {
      q: 'Do I add or subtract declination?',
      a: 'For a compass bearing to a true (map) bearing, add east declination and subtract west declination. For a map bearing to a compass bearing, do the opposite. The section above works this out for your place.',
    },
    {
      q: 'Why is the magnetic North Pole moving?',
      a: 'The field is made by molten iron flowing in the outer core, and that flow keeps changing. The north magnetic pole has moved from Arctic Canada towards Siberia over the past century, which is why the World Magnetic Model is updated every five years.',
    },
  ],
  '/sea-level': [
    {
      q: 'How fast is sea level rising?',
      a: 'Worldwide, about 3 to 4 mm a year now, faster than in the 20th century. Locally the trend differs a lot, because land can sink or rise. The page shows the long-term trend at the NOAA tide gauge nearest you, how it compares with the other US gauges, and that gauge’s yearly average sea level for its whole record.',
    },
    {
      q: 'Why does sea level rise differ by place?',
      a: 'Land moves: it sinks where groundwater or oil is pumped out or where sediment compacts, as around the Gulf of Mexico, and rises where land is still rebounding after the ice age, as in Alaska. Ocean currents and winds matter too.',
    },
    {
      q: 'What causes sea level rise?',
      a: 'Water expands as it warms, and melting glaciers and ice sheets add water to the ocean. Both are driven by global warming.',
    },
  ],
  '/sea-level-rise-map': [
    {
      q: 'Will my house be under water?',
      a: 'The map shows which land would be below high tide with 1 to 10 feet of sea level rise, from NOAA. It does not include storms, which push water much higher for a few hours, or defences such as levees.',
    },
    {
      q: 'How much will sea level rise by 2100?',
      a: 'NOAA\'s 2022 scenarios put the worldwide rise at about 0.3 to 2 metres (1 to 6.6 feet) above the 2000 level by 2100, depending on emissions and how fast ice sheets melt. Along the contiguous US coast the range is higher, about 0.6 to 2.2 metres (2 to 7 feet), because much of the land there is sinking.',
    },
  ],
  '/great-lakes-water-levels': [
    {
      q: 'Are the Great Lakes high or low right now?',
      a: 'The table at the top compares each lake’s latest monthly average with its 1991–2020 average for the same month, a year ago and last month. Levels change slowly, by a few inches a month with the seasons, and by feet over years with rain, snow and evaporation.',
    },
    {
      q: 'Why do Great Lakes levels change?',
      a: 'More rain and snow and less evaporation raise them; dry, warm years lower them. Lakes Michigan and Huron are connected and act as one lake.',
    },
  ],
  '/where-does-my-rain-go': [
    {
      q: 'How long does it take rain to reach the ocean?',
      a: 'At a typical river speed of 2 to 3 miles an hour, about a day for every 60 miles of river, so days to weeks across the US, and longer where the water sits in lakes, reservoirs or the ground. The list above gives the miles and rough days for your place.',
    },
    {
      q: 'Where does rain go after it falls?',
      a: 'Some soaks into the ground, some is used by plants or evaporates, and the rest runs off into streams and rivers. The path above follows the downhill route from your place to the sea.',
    },
    {
      q: 'What is a watershed?',
      a: 'All the land that drains into the same river or lake. Every place on land is in a watershed, and the line between two is called a divide.',
    },
  ],
  '/water-cycle': [
    {
      q: 'What are the stages of the water cycle?',
      a: 'Evaporation from oceans and land, condensation into clouds, precipitation as rain or snow, and collection in rivers, lakes, ice and groundwater, from where it flows back to the sea.',
    },
    {
      q: 'How long does water stay in each part of the cycle?',
      a: 'About nine days in the air, weeks to months in rivers, decades to centuries in lakes and groundwater, and thousands of years in the deep ocean and ice sheets.',
    },
    {
      q: 'How much rain falls on Earth in a year?',
      a: 'About 486,000 cubic kilometres, enough to cover the whole planet roughly 95 cm (about 38 inches) deep. The same amount evaporates each year.',
    },
  ],
  '/carbon-cycle': [
    {
      q: 'Where does the carbon dioxide we emit go?',
      a: 'About half stays in the atmosphere. The rest is taken up roughly equally by the oceans and by land plants and soils.',
    },
    {
      q: 'Why is CO2 in the air going up?',
      a: 'Mainly from burning coal, oil and gas, plus cutting down forests. Natural sources and sinks were roughly in balance before industry; human emissions tipped it.',
    },
    {
      q: 'How long does CO2 stay in the atmosphere?',
      a: 'There is no single lifetime. Oceans and plants take up most of an emission within a few centuries, but 15 to 40% is still in the air after a thousand years.',
    },
  ],
};

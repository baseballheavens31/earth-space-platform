import type { Faq } from './index';

export const SKY: Record<string, Faq[]> = {
  '/moon-phase-today': [
    {
      q: 'What phase is the Moon in today?',
      a: 'The phase, how much of the Moon is lit and the days until the next full and new Moon are shown at the top of this page, worked out for this moment. The phase is the same everywhere on Earth at the same instant; only the Moon’s tilt and the time it rises differ by place.',
    },
    {
      q: 'What are the eight phases of the Moon?',
      a: 'New Moon, waxing crescent, first quarter, waxing gibbous, full Moon, waning gibbous, last (third) quarter and waning crescent. Waxing means the lit part is growing; waning means it is shrinking. The full cycle takes about 29.5 days.',
    },
    {
      q: 'Is the Moon waxing or waning?',
      a: 'From the Northern Hemisphere, a Moon lit on the right is waxing and one lit on the left is waning. South of the equator it is the other way round. The page says which it is for today.',
    },
    {
      q: 'Why does the Moon have phases?',
      a: 'The Sun always lights half of the Moon. As the Moon orbits Earth, we see different amounts of that lit half: none at new Moon, when it is between us and the Sun, and all of it at full Moon, when it is opposite the Sun. Earth’s shadow has nothing to do with phases; that only happens in a lunar eclipse.',
    },
  ],
  '/moon-calendar': [
    {
      q: 'When is the next full moon?',
      a: 'The calendar above marks every full, new and quarter Moon for the month you choose, with the exact time in your time zone. See the whole year, with names and supermoons, on the [full moon calendar](/full-moons).',
    },
    {
      q: 'How long is a lunar month?',
      a: 'About 29.53 days from one new Moon to the next, so most calendar months have one full Moon and occasionally two. The exact length varies by several hours because the Moon’s orbit is an ellipse.',
    },
    {
      q: 'Can I see the Moon during the day?',
      a: 'Yes, on most days. The Moon is above the horizon about half of the time, and except near new Moon it is bright enough to see in daylight, especially in the afternoon in the days before full Moon.',
    },
  ],
  '/full-moons': [
    {
      q: 'Why do full moons have names?',
      a: 'The names, such as Wolf Moon in January and Harvest Moon in September, come mostly from North American and European traditions collected by almanacs. They are folk names, not astronomical terms.',
    },
    {
      q: 'What is a supermoon?',
      a: 'A full Moon close to perigee, the nearest point of the Moon’s orbit. It looks up to about 14% bigger and 30% brighter than a full Moon at its farthest, though the difference is hard to see without a side-by-side comparison. See the distance now on [how far away is the Moon](/moon-distance).',
    },
    {
      q: 'What is a blue moon?',
      a: 'Either the second full Moon in a calendar month, or the third full Moon in a season that has four. Both happen every two to three years. The Moon does not look blue.',
    },
    {
      q: 'Why does the full Moon look bigger near the horizon?',
      a: 'It is an illusion: the Moon is the same size, or even slightly farther away, near the horizon. Our brains judge it against trees and buildings and see it as larger. Photograph it at both heights with the same zoom and it measures the same.',
    },
  ],
  '/moonrise-moonset': [
    {
      q: 'What time does the Moon rise tonight?',
      a: 'The times above are for your place, worked out from the Moon’s orbit. The Moon rises about 50 minutes later each day on average, so some days have no moonrise or no moonset.',
    },
    {
      q: 'Why does the Moon rise at a different time every day?',
      a: 'The Moon moves about 13° eastward around Earth each day, so Earth has to turn a little further, about 50 minutes on average, before the Moon comes up again.',
    },
    {
      q: 'When does the full Moon rise?',
      a: 'Around sunset, because it is opposite the Sun in the sky. A first quarter Moon rises around noon and a last quarter Moon around midnight.',
    },
  ],
  '/moon-distance': [
    {
      q: 'How far away is the Moon?',
      a: 'On average about 384,400 km (238,855 miles). It varies between about 356,500 km at its closest (perigee) and 406,700 km at its farthest (apogee). The distance right now is shown above.',
    },
    {
      q: 'Is the Moon moving away from Earth?',
      a: 'Yes, by about 3.8 cm a year, measured by bouncing lasers off reflectors left by the Apollo astronauts. Tides transfer energy from Earth’s spin to the Moon’s orbit.',
    },
    {
      q: 'How long does it take to get to the Moon?',
      a: 'The Apollo missions took about three days. Light takes about 1.3 seconds. See how long light takes to reach the planets on [light travel time](/light-travel-time).',
    },
    {
      q: 'How far away was the Moon on my birthday?',
      a: 'Pick the date and time under “Distance on another date” and the page works out the distance for that moment, from 1900 to 2100, with how wide the Moon looked and the perigee and apogee either side.',
    },
  ],
  '/moon-map-tonight': [
    {
      q: 'What can I see on the Moon with binoculars?',
      a: 'The dark seas (maria), the biggest craters such as Tycho and Copernicus, and mountain ranges. The best views are along the terminator, the line between day and night on the Moon, where shadows are long. The map shows what is on it tonight.',
    },
    {
      q: 'Why is the full Moon worst for seeing craters?',
      a: 'At full Moon the Sun shines straight down on the side facing us, so there are no shadows and craters look flat. Around the quarters, low sunlight throws long shadows that make the relief stand out.',
    },
    {
      q: 'Why does the Moon look upside down from Australia?',
      a: 'From the southern hemisphere you face north to see the Moon, so its north pole points down compared with the view from Europe or North America. Tick the southern view on the map to turn it.',
    },
  ],
  '/moon-landing-sites': [
    {
      q: 'Where did Apollo land on the Moon?',
      a: 'All six crewed landings were on the near side: Apollo 11 in the Sea of Tranquility (1969), 12 in the Ocean of Storms, 14 at Fra Mauro, 15 at Hadley–Apennine, 16 in the Descartes Highlands and 17 at Taurus–Littrow (1972). The map marks them with robotic landers.',
    },
    {
      q: 'Can you see the Apollo landing sites with a telescope?',
      a: 'No. The largest pieces left behind are a few metres across, far too small for any telescope on Earth. NASA’s Lunar Reconnaissance Orbiter has photographed them from orbit, showing the descent stages and the astronauts’ tracks.',
    },
    {
      q: 'When is the best time to see where Apollo 11 landed?',
      a: 'About five to six days after new Moon, when the line of sunrise on the Moon passes the Sea of Tranquility and low light shows its edges. The landing site is in the dark patch on the Moon’s right side as seen from the northern hemisphere. The page gives the next date for every site.',
    },
    {
      q: 'Has anyone landed on the far side of the Moon?',
      a: 'Only robots: China’s Chang’e 4 in 2019, the first, and Chang’e 6 in 2024, which brought back the first far-side samples. Every crewed landing was on the near side, which faces Earth.',
    },
  ],
  '/moon-phase-on-my-birthday': [
    {
      q: 'What was the Moon phase on the day I was born?',
      a: 'Enter your birth date above to see the phase, how much of the Moon was lit and the next time your birthday falls on the same phase.',
    },
    {
      q: 'When will my birthday have the same Moon phase again?',
      a: 'Usually after 19 years. The Metonic cycle of 19 years is almost exactly 235 lunar months, so the Moon’s phase repeats on nearly the same calendar date.',
    },
    {
      q: 'Was there a full Moon when I was born?',
      a: 'Enter your birth date: the page names the phase and how many days you were born from the nearest full and new Moon. A full Moon happens on only about one day in 29, so most birthdays fall on another phase.',
    },
  ],
  '/sunrise-sunset': [
    {
      q: 'What time is sunrise and sunset today?',
      a: 'The times above are worked out for your place from the Sun’s position, with day length and twilight. Sunrise and sunset are when the top edge of the Sun touches the horizon, allowing for the bending of light by the air.',
    },
    {
      q: 'Why is the earliest sunset not on the shortest day?',
      a: 'Because solar noon drifts through the year, an effect of Earth’s tilted, elliptical orbit. In the Northern Hemisphere the earliest sunset comes in early December and the latest sunrise in early January, either side of the winter solstice.',
    },
    {
      q: 'What is civil twilight?',
      a: 'The time when the Sun is less than 6° below the horizon, when there is still enough light for most outdoor activity. Nautical twilight runs to 12° and astronomical twilight to 18°, after which the sky is fully dark.',
    },
  ],
  '/golden-hour': [
    {
      q: 'When is golden hour today?',
      a: 'Golden hour is when the Sun is low, from about 6° above the horizon to 4° below it, giving warm, soft light. The times for your place are at the top of the page, with blue hour, when the Sun is between 4° and 6° below the horizon.',
    },
    {
      q: 'How long does golden hour last?',
      a: 'It depends on where you are and the time of year. Near the equator it lasts 20 to 30 minutes; at high latitudes in summer it can last for hours because the Sun moves along the horizon instead of dropping below it.',
    },
    {
      q: 'Will tonight’s sunset be colourful?',
      a: 'See the [sunset forecast](/sunset-forecast), which rates each sunset from the cloud forecast: some high cloud with a clear horizon gives the best colour.',
    },
  ],
  '/sunset-forecast': [
    {
      q: 'What makes a good sunset?',
      a: 'High or mid-level clouds that catch the light after the Sun has set at ground level, with a clear horizon to the west so the light can reach them. Total overcast or low cloud on the horizon blocks it; a cloudless sky gives a plain orange glow.',
    },
    {
      q: 'Why are sunsets red?',
      a: 'At sunset the light travels through much more air. Air scatters blue light away more than red, so mostly red and orange light reaches you. Dust and smoke can deepen the colour.',
    },
  ],
  '/seasons': [
    {
      q: 'When is the next solstice and equinox?',
      a: 'The dates and exact times in your time zone are at the top of the page. In the Northern Hemisphere the June solstice is the longest day and the December solstice the shortest; the equinoxes in March and September have day and night of nearly equal length.',
    },
    {
      q: 'What causes the seasons?',
      a: 'Earth’s axis is tilted about 23.4° to its orbit. When your hemisphere tilts towards the Sun, sunlight is more direct and days are longer: summer. Distance from the Sun has little to do with it; Earth is closest to the Sun in early January.',
    },
    {
      q: 'Is day and night exactly equal on the equinox?',
      a: 'Not quite. Because the Sun is a disc, not a point, and the air bends its light, day is a few minutes longer than night on the equinox. The date of equal day and night, the equilux, comes a few days earlier in spring and later in autumn.',
    },
  ],
  '/daylight-saving-time': [
    {
      q: 'When do the clocks change?',
      a: 'In the US and Canada, clocks go forward one hour on the second Sunday in March and back on the first Sunday in November. In the European Union and the UK, they go forward on the last Sunday in March and back on the last Sunday in October. The page shows the next change for your place.',
    },
    {
      q: 'Do we gain or lose an hour?',
      a: 'In spring the clocks go forward, so you lose an hour of sleep; in autumn they go back and you gain one. "Spring forward, fall back."',
    },
    {
      q: 'Which places do not use daylight saving time?',
      a: 'Most of the world does not. In the US, Hawaii and most of Arizona stay on standard time all year. Most of Asia, Africa and South America do not change clocks either.',
    },
  ],
  '/eclipses': [
    {
      q: 'When is the next solar eclipse?',
      a: 'The list above gives every coming solar and lunar eclipse with its date, its type and the parts of the world it can be seen from; each opens into its own page with a map of where it can be seen and the times for your place. The next total solar eclipse is on 2 August 2027, across southern Spain, North Africa and the Middle East: see [the 2027 eclipse](/eclipse-2027).',
    },
    {
      q: 'What is the difference between a solar and a lunar eclipse?',
      a: 'In a solar eclipse the Moon passes between the Sun and Earth and hides part or all of the Sun; it is seen only along a narrow path. In a lunar eclipse Earth’s shadow falls on the full Moon, which turns dark or red; it is seen by everyone on the night side of Earth.',
    },
    {
      q: 'Is it safe to look at a solar eclipse?',
      a: 'Only with certified eclipse glasses (ISO 12312-2) or a solar filter, except during the brief totality when the Sun is completely covered. Sunglasses are not safe. A lunar eclipse is safe to look at with the naked eye.',
    },
  ],
  '/eclipse-2027': [
    {
      q: 'Where can I see the total solar eclipse of 2 August 2027?',
      a: 'The path of totality crosses the Strait of Gibraltar, southern Spain, Morocco, Algeria, Tunisia, Libya, Egypt, Saudi Arabia, Yemen and Somalia. Totality lasts longest, about 6 minutes 23 seconds, near Luxor in Egypt. Most of Europe, Africa and the Middle East see a partial eclipse.',
    },
    {
      q: 'Why is the 2027 eclipse so long?',
      a: 'The Moon is near its closest to Earth, so it looks large, and Earth is near its farthest from the Sun, so the Sun looks small, and the path crosses close to the equator where Earth’s spin carries you along with the shadow.',
    },
  ],
  '/past-eclipses': [
    {
      q: 'When was the last solar eclipse in my city?',
      a: 'Choose your city above to list every solar eclipse seen from there since 1950, with the local time it peaked, how much of the Sun was covered and how high the Sun stood.',
    },
    {
      q: 'How often does a total eclipse happen in the same place?',
      a: 'On average about once every 375 years at any given spot, though some places see two within a few years and others none for over a thousand years.',
    },
  ],
  '/meteor-showers': [
    {
      q: 'When is the next meteor shower?',
      a: 'The list gives every major shower of the year with its peak date, how many meteors to expect and how bright the Moon will be. The Perseids in August and the Geminids in December are usually the best.',
    },
    {
      q: 'What is the best time to watch a meteor shower?',
      a: 'After midnight and before dawn, when your side of Earth faces into the stream of debris, from somewhere dark, with the Moon down. Give your eyes 20 minutes to adjust and look at a wide area of sky, not just the radiant.',
    },
    {
      q: 'What causes meteor showers?',
      a: 'Earth passing through the trail of dust left by a comet (or, for the Geminids, an asteroid). The specks burn up in the upper atmosphere about 100 km up, at tens of kilometres per second.',
    },
  ],
  '/astronomy-calendar': [
    {
      q: 'What astronomy events are there this year?',
      a: 'Every year has about 12 or 13 full moons and as many new moons, four to seven solar and lunar eclipses (counting faint penumbral ones), the major meteor shower peaks, two solstices and two equinoxes, and the oppositions of the outer planets. The calendar lists all of them for the year you choose, with the close conjunctions of planets and the Moon.',
    },
    {
      q: 'How do I add astronomy events to my calendar?',
      a: 'Press “Add to calendar” beside an event to save a calendar file (.ics) for it, or download the whole year, filtered to the kinds of events you want, as one file. Open it with Google Calendar, Apple Calendar or Outlook. Times are stored in UTC, so your calendar shows them in your own time zone.',
    },
    {
      q: 'Why is an event on a different date for me?',
      a: 'Events happen at one instant everywhere, so the local date depends on your time zone: a full Moon late on the 31st in London is already the next day in Tokyo. Pick your place and the calendar shows every time, month and year in your zone.',
    },
    {
      q: 'Can I see every event from where I live?',
      a: 'No. Moon phases, solstices and conjunctions happen for everyone, but a solar eclipse is seen only from part of the Earth and a lunar eclipse only where the Moon is up. The calendar says for each eclipse whether it is seen from your place; each eclipse page has local times. Meteor showers need a dark sky, and some radiants barely rise in the other hemisphere.',
    },
  ],
  '/night-sky': [
    {
      q: 'What can I see in the night sky this month?',
      a: 'This page lists the planets in the evening and morning sky, the Moon’s phases, meteor showers, eclipses and close meetings of planets this month. For tonight from your place, see [what’s in the sky tonight](/sky-tonight).',
    },
    {
      q: 'What is the brightest thing in the night sky after the Moon?',
      a: 'Venus, when it is up. Next come Jupiter and, at times, Mars. The brightest star is Sirius.',
    },
  ],
  '/sky-tonight': [
    {
      q: 'What planets can I see tonight?',
      a: 'The table above lists each planet’s visible window tonight from your place, its best time, height and direction, brightness and the constellation it is in. Venus, Jupiter, Mars and Saturn are easy to see with the naked eye when up; Mercury only low in twilight.',
    },
    {
      q: 'How can I tell a planet from a star?',
      a: 'Planets usually shine steadily while stars twinkle, especially near the horizon. Planets also stay near the path the Sun and Moon take across the sky. See [what’s that light](/whats-that-light) to identify a bright light.',
    },
    {
      q: 'Can I see the ISS tonight?',
      a: 'See the [ISS tracker](/iss-tracker) for the space station’s visible passes over your place in the next 10 days.',
    },
  ],
  '/sky-chart': [
    {
      q: 'How do I use a star chart?',
      a: 'The chart shows the whole sky above you, with the horizon around the edge and the point overhead in the centre. Face the direction marked at the bottom and hold it up: what is low on that side of the chart is low in that direction in the sky.',
    },
    {
      q: 'Why do stars move across the sky?',
      a: 'Earth turns once a day, so stars rise in the east and set in the west, about 15° an hour. Stars near the celestial pole circle it and never set. The stars visible at a given time also shift through the year as Earth orbits the Sun.',
    },
    {
      q: 'Can I see the sky for another date or time?',
      a: 'Yes. Pick any date and clock time from 1900 to 2100 above the chart; the address changes so you can share that moment. Planets below the horizon are listed with when they next rise.',
    },
  ],
  '/constellations': [
    {
      q: 'How many constellations are there?',
      a: 'The International Astronomical Union recognises 88 constellations, with official borders that cover the whole sky. Each has its own page here with when and where to see it.',
    },
    {
      q: 'What is the difference between a constellation and an asterism?',
      a: 'A constellation is an official area of sky. An asterism is a well-known pattern of stars that is not a constellation, such as the Big Dipper, which is part of Ursa Major.',
    },
    {
      q: 'Which constellations can I see tonight?',
      a: 'It depends on your latitude and the season. Orion dominates winter evenings in the Northern Hemisphere; Scorpius and Sagittarius summer evenings. Open the [star chart](/sky-chart) for the sky above you now.',
    },
  ],
  '/brightest-stars': [
    {
      q: 'What is the brightest star in the night sky?',
      a: 'Sirius, in Canis Major, magnitude −1.44 to −1.46 depending on the catalogue. It is bright because it is close, 8.6 light years away, and about 25 times as luminous as the Sun. The next brightest are Canopus, Alpha Centauri and Arcturus.',
    },
    {
      q: 'Is the North Star the brightest star?',
      a: 'No. Polaris is only about the 48th brightest. It is famous because it sits almost exactly above Earth’s North Pole, so it stays still while the rest of the sky turns.',
    },
    {
      q: 'What does magnitude mean for stars?',
      a: 'A brightness scale where lower numbers are brighter. Each step is about 2.5 times brighter, so a magnitude 1 star is 100 times brighter than a magnitude 6 star, roughly the faintest you can see from a dark site.',
    },
    {
      q: 'Can you see Canopus and Alpha Centauri from the United States?',
      a: 'Canopus only from south of about 37° north, so low in the south from places such as Los Angeles, Texas and Florida. Alpha Centauri needs you south of about 29° north: the far south of Texas and Florida, and Hawaii, see it just above the horizon. Choose your place above to see which of the 25 rise where you are.',
    },
  ],
  '/nearest-stars': [
    {
      q: 'What is the nearest star to Earth?',
      a: 'After the Sun, Proxima Centauri, about 4.24 light years away. It is a small red dwarf too faint to see without a telescope, part of the Alpha Centauri system, whose two brighter stars are about 4.37 light years away.',
    },
    {
      q: 'How long would it take to reach the nearest star?',
      a: 'Voyager 1, travelling about 17 km a second, would take about 75,000 years to cover the distance to Proxima Centauri.',
    },
    {
      q: 'How many stars are within 13 light years?',
      a: '27 star systems, counting each double or triple star and each brown dwarf pair once. Only seven are bright enough to see without a telescope: Alpha Centauri, Sirius, Epsilon Eridani, 61 Cygni, Procyon, Epsilon Indi and Tau Ceti. The rest are mostly faint red dwarfs.',
    },
  ],
  '/deep-sky-tonight': [
    {
      q: 'What deep-sky objects can I see tonight?',
      a: 'The list shows the galaxies, nebulae and star clusters from the Messier catalogue that climb at least 20° high in the dark hours tonight from your place, brightest first, with when each is highest, how big it looks and whether binoculars or a telescope is needed. Pick a date to plan another night.',
    },
    {
      q: 'What is the best night to see galaxies and nebulae?',
      a: 'A clear night near new Moon, when the Moon is below the horizon for all of the dark hours. The summary says how long the Moon is down during full darkness on the night you pick, and when the next new Moon is.',
    },
    {
      q: 'What is the Messier catalogue?',
      a: 'A list of 110 bright galaxies, nebulae and star clusters compiled by Charles Messier in the 18th century, originally so comet hunters would not mistake them for comets. It is now the standard list for beginners.',
    },
  ],
  '/milky-way-calendar': [
    {
      q: 'When is the best time to see the Milky Way?',
      a: 'The bright core of the Milky Way, towards Sagittarius, is best from about April to September in the Northern Hemisphere (March to October in the Southern), on moonless nights away from city lights. The calendar shows which nights it is up during full darkness with the Moon down.',
    },
    {
      q: 'Why can’t I see the Milky Way?',
      a: 'Light pollution and moonlight. From most cities it is invisible. See how dark your sky is and the nearest darker sky on [light pollution](/light-pollution).',
    },
    {
      q: 'What time can I see the Milky Way tonight?',
      a: 'It depends on the month and your latitude. The calendar gives, for each month, the hours when the core is up in full darkness with the Moon out of the way, and how high and in which direction it is at its best.',
    },
  ],
  '/stargazing-forecast': [
    {
      q: 'Is tonight a good night for stargazing?',
      a: 'The forecast above rates each night from cloud cover in the dark hours, the Moon’s brightness and how dark it gets. Clear skies with the Moon down are best; even a clear night near full Moon washes out faint objects.',
    },
    {
      q: 'What is seeing and transparency?',
      a: 'Seeing is how steady the air is: poor seeing blurs planets and double stars in a telescope. Transparency is how clear the air is: poor transparency from haze or humidity dims faint galaxies and nebulae.',
    },
  ],
  '/light-pollution': [
    {
      q: 'What is the Bortle scale?',
      a: 'A 1 to 9 scale for how dark the night sky is, by what you can see: 1 is a pristine sky where the Milky Way casts shadows; 9 is an inner city where only the brightest stars show. The table above lists what each class looks like.',
    },
    {
      q: 'How far do I need to drive to see the Milky Way?',
      a: 'From a large city, often 50 to 100 km, away from other towns’ glow. The "Nearest darker skies" section above finds the nearest rural and very dark sky from your place.',
    },
  ],
  '/dark-sky-places': [
    {
      q: 'What is a dark sky park?',
      a: 'A park or reserve certified by DarkSky International for an exceptionally dark night sky and for protecting it with lighting rules and public programmes.',
    },
    {
      q: 'Where are the darkest skies in the US?',
      a: 'The deserts and mountains of the West have the darkest: parts of Nevada, Utah, Arizona, New Mexico, Idaho, Montana and Texas (Big Bend). Cherry Springs in Pennsylvania is one of the darkest in the East.',
    },
    {
      q: 'Will the sky be dark at a dark sky park tonight?',
      a: 'Cloud and a bright Moon matter as much as the place. Each place in the list links to its stargazing forecast, with cloud cover, the Moon and the hours of full darkness night by night.',
    },
  ],
  '/planets': [
    {
      q: 'Which planets are visible tonight?',
      a: 'See [what’s in the sky tonight](/sky-tonight) for each planet’s window from your place. This page lists how far each planet is now and its next best viewing date (opposition for the outer planets, greatest elongation for Mercury and Venus).',
    },
    {
      q: 'What is opposition?',
      a: 'When an outer planet is on the opposite side of Earth from the Sun. It is then at its closest and brightest, and up all night, rising at sunset and setting at sunrise.',
    },
    {
      q: 'What order are the planets in?',
      a: 'Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune. Remember them with a [planetary mnemonic](/planetary-mnemonic).',
    },
  ],
  '/planetary-positions': [
    {
      q: 'Where are the planets right now?',
      a: 'The map and table above show each planet’s position around the Sun and its place in our sky today: the constellation, rise and set times and distance.',
    },
    {
      q: 'What is a heliocentric position?',
      a: 'A planet’s position as seen from the Sun, measured along the plane of Earth’s orbit. A geocentric position is as seen from Earth, which is what matters for finding it in the sky.',
    },
  ],
  '/planetary-alignment': [
    {
      q: 'When is the next planetary alignment?',
      a: 'The page lists every evening and morning with four or more planets above the horizon together for your place, for the next three years. Planets never line up exactly; a "parade" means several are visible across the sky at once.',
    },
    {
      q: 'Do planetary alignments affect Earth?',
      a: 'No. The planets’ gravity on Earth is tiny compared with the Moon’s and the Sun’s, and it does not add up in any meaningful way when they appear grouped in the sky.',
    },
  ],
  '/planet-conjunctions': [
    {
      q: 'What is a planetary conjunction?',
      a: 'When two planets, or a planet and the Moon, appear close together in our sky. They are not physically near each other; they just lie in the same direction from Earth.',
    },
    {
      q: 'When was the great conjunction of Jupiter and Saturn?',
      a: 'The last was on 21 December 2020, when they appeared just 0.1° apart. They meet about every 20 years; the next is in November 2040.',
    },
    {
      q: 'Can I see a conjunction from where I live?',
      a: 'Usually, if the pair is far enough from the Sun and clear of your horizon. The list gives, for your place, the best time to look, how high the pair is and in which direction, or says when it is too low in the twilight.',
    },
  ],
  '/earth-sun-distance': [
    {
      q: 'How far is the Sun from Earth?',
      a: 'On average 149.6 million km (93 million miles), a distance called the astronomical unit. It varies through the year from about 147.1 million km in early January to about 152.1 million km in early July; the figure at the top of this page is the distance right now.',
    },
    {
      q: 'When is Earth closest to the Sun?',
      a: 'At perihelion, in the first days of January each year, and farthest at aphelion in early July. The table above gives the exact time for the next ten years in your time zone.',
    },
    {
      q: 'If Earth is closest to the Sun in January, why is it winter?',
      a: 'Seasons come from the tilt of Earth’s axis, not its distance from the Sun. In January the Northern Hemisphere leans away from the Sun, so days are short and the Sun is low. The Southern Hemisphere has summer then.',
    },
    {
      q: 'How long does sunlight take to reach Earth?',
      a: 'About 8 minutes 20 seconds on average: 8 minutes 11 seconds at perihelion and 8 minutes 27 seconds at aphelion. See [light travel time](/light-travel-time) for the Moon and every planet.',
    },
    {
      q: 'Does the Sun look bigger when it is closer?',
      a: 'Yes, by about 3%: roughly 32.5 arcminutes wide at perihelion and 31.5 at aphelion. It is too small a change to notice by eye, but photos taken six months apart with the same lens show it.',
    },
  ],
  '/zodiac-constellation-dates': [
    {
      q: 'What constellation is the Sun in today?',
      a: 'The box at the top of this page names it, with the date the Sun entered it and the date it moves into the next one. It is worked out from the Sun’s position and the official constellation borders.',
    },
    {
      q: 'Why are the zodiac constellation dates different from the sign dates?',
      a: 'The sign dates were fixed about 2,000 years ago. Since then the slow wobble of Earth’s axis has shifted the sky by nearly a month, and the real constellations are uneven in size, while the signs are all equal.',
    },
    {
      q: 'What are the dates for Ophiuchus?',
      a: 'The Sun passes through Ophiuchus from about 29 or 30 November to about 17 or 18 December, roughly 18 days, longer than it spends in Scorpius. The exact times for this year are in the table above.',
    },
    {
      q: 'How many constellations are in the zodiac?',
      a: 'The Sun’s path crosses 13 constellations: the 12 that gave the signs their names and Ophiuchus. The Moon and planets, which wander a little above and below that path, can also pass through others such as Orion, Cetus and Sextans.',
    },
    {
      q: 'When can I see my zodiac constellation?',
      a: 'Not around your birthday, when it is behind the Sun. About six months later it is opposite the Sun and up most of the night. The [constellations](/constellations) list gives the best month for each one.',
    },
  ],
  '/retrograde': [
    {
      q: 'What does it mean when a planet is retrograde?',
      a: 'For a few weeks or months the planet seems to move backwards, westward, against the stars. It is an effect of our viewpoint: Earth overtakes an outer planet, or an inner planet overtakes Earth, like passing a slower car on the highway.',
    },
    {
      q: 'When is Mercury retrograde?',
      a: 'About three times a year for about three weeks each time. The dates for every planet are listed above.',
    },
    {
      q: 'Was Mercury retrograde on my birthday?',
      a: 'Enter the date under “Check a date” to see which planets were moving backwards that day, with the start and end of each loop. It works for any date from 1900 to 2100.',
    },
  ],
  '/whats-that-light': [
    {
      q: 'What is the bright star in the west after sunset?',
      a: 'Usually Venus, when it is in the evening sky: it is much brighter than any star and does not twinkle much. Jupiter can also be very bright. The page checks what is in each direction from your place right now.',
    },
    {
      q: 'What is a moving light in the sky with no blinking lights?',
      a: 'Probably a satellite, often the ISS, which can be brighter than any star and crosses the sky in a few minutes. A line of moving dots is usually a Starlink train soon after launch: see [Starlink tonight](/starlink).',
    },
  ],
  '/night-sky-on-my-birthday': [
    {
      q: 'What did the sky look like when I was born?',
      a: 'Enter your birth date, time and place above to see the planets, the Moon and the stars as they were overhead at that moment.',
    },
    {
      q: 'What constellation was the Sun in on my birthday?',
      a: 'Enter your birth date above to see the constellation the Sun stood in front of, by the official boundaries. Because Earth’s axis slowly swings round, it is usually the constellation one sign before your astrology sign, and from about 30 November to 17 December it is Ophiuchus, which astrology leaves out.',
    },
  ],
  '/sun-path': [
    {
      q: 'What angle should my solar panels be?',
      a: 'For the most energy over a year, tilt fixed panels at about your latitude, facing south in the Northern Hemisphere (north in the Southern). Steeper favours winter; flatter favours summer. The page works out the best angles for your place.',
    },
    {
      q: 'Where does the Sun rise and set through the year?',
      a: 'Due east and west only at the equinoxes. In summer it rises north of east and sets north of west (in the Northern Hemisphere), and in winter south of them. The chart shows the Sun’s path for any date.',
    },
  ],
  '/shadow-length': [
    {
      q: 'How do I calculate shadow length?',
      a: 'Shadow length equals height divided by the tangent of the Sun’s elevation angle. When the Sun is 45° up, a shadow is as long as the object is tall; lower Suns make longer shadows. The calculator does this for your place and time.',
    },
    {
      q: 'When is my shadow shortest?',
      a: 'At solar noon, when the Sun is highest, which is often not 12:00 on the clock because of time zones and daylight saving time.',
    },
    {
      q: 'How can I find the height of a tree from its shadow?',
      a: 'Measure the tree’s shadow, then either multiply it by the tangent of the Sun’s altitude at that moment, or measure the shadow of something of known height at the same time and scale: tree height = tree shadow × (known height ÷ its shadow). The calculator does both.',
    },
  ],
  '/day-night-map': [
    {
      q: 'Where in the world is it daytime now?',
      a: 'The map shades the night side of Earth right now, with the twilight band and the point where the Sun is directly overhead.',
    },
    {
      q: 'Why is the line between day and night curved?',
      a: 'The terminator is a great circle on the globe, tilted by the season. On a flat map it shows as a wave; it is straight from pole to pole only at the equinoxes.',
    },
    {
      q: 'Can I see day and night for another date or time?',
      a: 'Yes. Pick a date and a time in your place’s time zone, step an hour at a time, or jump to this year’s solstices and equinoxes; the map and the table of world cities follow.',
    },
  ],
  '/rainbow-forecast': [
    {
      q: 'When can you see a rainbow?',
      a: 'When the Sun is low, less than 42° above the horizon, and shining on rain falling opposite it. Stand with your back to the Sun and look towards the rain. The forecast finds those hours in the next week.',
    },
    {
      q: 'Why are rainbows curved?',
      a: 'Each raindrop sends light back at about 42° from the point directly opposite the Sun. All the drops at that angle form a circle around that point; the ground usually hides the lower half.',
    },
  ],
  '/cities': [
    {
      q: 'How do I find sunrise and sunset for my city?',
      a: 'Choose your city from the list for its sunrise, sunset, day length and Moon phase for every day of the year. For any other place, use [sunrise and sunset](/sunrise-sunset) with your own location.',
    },
  ],
};

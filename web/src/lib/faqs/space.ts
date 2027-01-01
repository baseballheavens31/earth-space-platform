import type { Faq } from './index';

export const SPACE: Record<string, Faq[]> = {
  '/aurora-forecast': [
    {
      q: 'Will I see the northern lights tonight?',
      a: 'The forecast above gives the chance of aurora overhead and on the horizon for your place from NOAA’s OVATION model, with tonight’s darkness, cloud and Moon and a one-line verdict. You need a clear, dark sky, and in most places a geomagnetic storm, to see it.',
    },
    {
      q: 'What Kp do I need to see the aurora?',
      a: 'In northern Scandinavia, Iceland, Alaska and northern Canada, Kp 2 or 3 is often enough. Around 50° to 55° latitude (the UK, Germany, the northern US) you usually need Kp 5 to 7, and further south only big storms reach. See the Kp you need where you live on [planetary K-index](/planetary-k-index).',
    },
    {
      q: 'What is the best time to see the aurora?',
      a: 'Usually between about 10 p.m. and 2 a.m. local time, around magnetic midnight, on a dark, clear night away from city lights. Aurora can appear at any time it is dark during a storm, so keep checking.',
    },
    {
      q: 'Why does the aurora look brighter in photos?',
      a: 'Cameras collect light for several seconds and are more sensitive to colour than our eyes. Faint aurora often looks grey or pale green to the eye but bright green and pink in a photo. Try a phone’s night mode pointed north (south in the Southern Hemisphere).',
    },
  ],
  '/sun-today': [
    {
      q: 'What does the Sun look like today?',
      a: 'The images above are the latest from the Solar Ultraviolet Imager on NOAA’s GOES weather satellite, in six ultraviolet colours, each showing a different layer and temperature. Bright regions are active areas over sunspots that can produce flares; dark patches are coronal holes.',
    },
    {
      q: 'Is it safe to look at the Sun?',
      a: 'No. Looking at the Sun, even briefly or through sunglasses, can permanently damage your eyes. Use certified solar viewers or a telescope with a proper solar filter.',
    },
    {
      q: 'Were there any solar flares today?',
      a: 'The flare section reads the GOES satellite’s X-ray sensor, which NOAA updates every minute: it gives the Sun’s X-ray level now, the highest in the past day and every flare in the past week. Flares are graded A, B, C, M and X, each ten times stronger than the last; M and X flares can black out shortwave radio.',
    },
  ],
  '/solar-cycle': [
    {
      q: 'What is the solar cycle?',
      a: 'The Sun’s activity rises and falls over about 11 years, from solar minimum, with few sunspots, to solar maximum, with many sunspots, flares and storms. The current cycle, number 25, began in December 2019.',
    },
    {
      q: 'Does the solar cycle affect aurora?',
      a: 'Yes. Strong geomagnetic storms and aurora far from the poles are more common around solar maximum and in the years just after it.',
    },
  ],
  '/radio-blackout': [
    {
      q: 'What is a radio blackout?',
      a: 'When X-rays from a solar flare hit Earth’s upper atmosphere on the sunlit side, they disrupt shortwave (HF) radio used by aircraft, ships and amateurs, for minutes to hours. NOAA rates them R1 to R5.',
    },
    {
      q: 'Do solar flares affect GPS and phones?',
      a: 'Strong flares and geomagnetic storms can reduce GPS accuracy, especially for precise uses such as surveying and farming. Mobile phones and ordinary GPS navigation are rarely affected noticeably.',
    },
    {
      q: 'Will a radio blackout affect shortwave where I am?',
      a: 'Only if the Sun is up where you are, or your signal path crosses the sunlit side. Pick your place above to see the Sun’s height there and which ham bands are being absorbed now; lower frequencies and low-angle long-distance paths suffer most.',
    },
  ],
  '/iss-tracker': [
    {
      q: 'When can I see the ISS from my house?',
      a: 'The list above gives every visible pass over your place in the next 10 days, with when it appears, where to look, how high it gets and how long it lasts. You can add any pass to your calendar with a reminder.',
    },
    {
      q: 'Why can I only see the ISS at dawn or dusk?',
      a: 'You see it by reflected sunlight, so it must be in sunlight while you are in darkness. That happens for an hour or two after sunset and before sunrise.',
    },
    {
      q: 'How fast does the ISS travel?',
      a: 'About 28,000 km/h (17,500 mph), circling Earth about every 90 minutes at roughly 400 km up. A visible pass takes up to about six minutes from horizon to horizon.',
    },
    {
      q: 'What does the ISS look like in the sky?',
      a: 'A bright, steady white light moving smoothly across the sky, with no blinking lights. It is often brighter than any star.',
    },
  ],
  '/iss-transits': [
    {
      q: 'What is an ISS transit?',
      a: 'When the space station passes in front of the Sun or Moon as seen from your place. It lasts under a second and is only visible within a few kilometres of the centre line.',
    },
    {
      q: 'How do I photograph an ISS transit of the Sun?',
      a: 'With a camera and a proper solar filter, a fast shutter and burst mode started a few seconds before the predicted time. Never look at the Sun without a certified filter.',
    },
    {
      q: 'Can I see Tiangong cross the Sun or Moon too?',
      a: 'Yes. China’s Tiangong space station makes transits just like the ISS, and the list includes both. Tiangong is smaller, so its silhouette is harder to pick out; use a telescope or a long lens.',
    },
  ],
  '/bright-satellites': [
    {
      q: 'Can I see Hubble from Earth?',
      a: 'Yes. The Hubble Space Telescope is bright enough to see with the naked eye on good passes, but its orbit is tilted only 28.5° to the equator, so it is seen from the tropics and lower mid-latitudes; from most of Canada and northern Europe it never rises high enough.',
    },
    {
      q: 'What are the brightest satellites?',
      a: 'The ISS by far, then China’s Tiangong station, Hubble and some large spent rocket bodies.',
    },
    {
      q: 'How long is a satellite visible?',
      a: 'Usually two to six minutes from rising to fading. Each pass in the list says how long it stays in view; many fade partway across the sky as the satellite slips into Earth’s shadow.',
    },
  ],
  '/starlink': [
    {
      q: 'What is the line of lights in the sky?',
      a: 'Almost certainly a Starlink "train": satellites launched together, still close in a row as they raise their orbits in the days after launch. Trains fade as the satellites spread out and turn to reduce glare.',
    },
    {
      q: 'Can I see Starlink tonight?',
      a: 'The list shows passes of recently launched Starlink groups over your place. Older Starlink satellites are much fainter and hard to see.',
    },
  ],
  '/satellite-catalog': [
    {
      q: 'How do I look up a satellite?',
      a: 'Search by name or catalogue number (NORAD ID) to see the object’s orbit, launch date, country and whether it is still in orbit.',
    },
    {
      q: 'What is a NORAD ID?',
      a: 'A catalogue number given to every tracked object in orbit by the US Space Force, starting with Sputnik 1’s rocket body as number 1.',
    },
    {
      q: 'How do I find every object from one launch?',
      a: 'Search for the launch part of the international designator, without the letters at the end, such as 1998-067. The results list every satellite, rocket stage and piece of debris catalogued from that launch.',
    },
    {
      q: 'What does a satellite’s inclination mean?',
      a: 'The tilt of its orbit to the equator. A satellite passes over every latitude up to its inclination: the ISS, at 51.6°, flies over places as far north as 51.6° N and as far south as 51.6° S. Polar orbits, near 90° or a little more, pass over the whole Earth.',
    },
  ],
  '/space-junk': [
    {
      q: 'How much space junk is there?',
      a: 'Tens of thousands of tracked objects larger than about 10 cm, and estimated millions of smaller fragments. The page counts tracked objects by type from the public satellite catalogue.',
    },
    {
      q: 'Does space junk fall to Earth?',
      a: 'Yes, every day, but almost all of it burns up. Larger objects occasionally survive in pieces, usually falling into the ocean.',
    },
    {
      q: 'How many pieces of space debris are too small to track?',
      a: 'The European Space Agency estimates about 1.5 million objects between 1 and 10 cm and about 230 million between 1 mm and 1 cm, all from a statistical model, since only objects around 10 cm and larger can be followed.',
    },
  ],
  '/rocket-launch-schedule': [
    {
      q: 'When is the next rocket launch?',
      a: 'The schedule above lists upcoming launches worldwide with time, rocket, mission and launch site, counting down to the next one. Launch times often slip because of weather and technical checks, so check close to the time.',
    },
    {
      q: 'Can I see a rocket launch from where I live?',
      a: 'If you live within a few hundred kilometres of a launch site, often yes. Launches from Florida and from Vandenberg in California can be seen that far away, best at night or at twilight, when the exhaust plume is lit by the Sun. Choose your place above: the page lists the upcoming launches within 500 km of you, with the direction to look.',
    },
  ],
  '/launch-history': [
    {
      q: 'How many rockets are launched each year?',
      a: 'Over 200 orbital launches a year worldwide recently, more than ever before, led by the United States and China. The page lists recent launches and their results.',
    },
    {
      q: 'Which rocket launches the most?',
      a: 'SpaceX’s Falcon 9, by a wide margin, mostly carrying Starlink satellites. The tables above count the last 100 launches by rocket and by company, with how many reached orbit.',
    },
  ],
  '/people-in-space': [
    {
      q: 'How many people are in space right now?',
      a: 'The number and names at the top of this page come from the current crew lists of the International Space Station, China’s Tiangong station and any other crewed flight. Usually about 10, on the two stations, and more while crews hand over; the record is 19 at once, in September 2024.',
    },
    {
      q: 'How long do astronauts stay on the ISS?',
      a: 'Usually about six months, sometimes up to a year. The record for the longest single spaceflight is 437 days, set by Valeri Polyakov on Mir in 1994 and 1995.',
    },
  ],
  '/spacecraft': [
    {
      q: 'Where is Voyager 1 now?',
      a: 'Over 160 times as far from the Sun as Earth is, in interstellar space, which it entered in 2012. The counter above shows its distance growing by about 17 km every second. In November 2026 it became the first spacecraft to be a full light-day from Earth: radio signals take about a day each way.',
    },
    {
      q: 'Is Voyager 1 still working?',
      a: 'Yes, with some instruments switched off to save power. Its nuclear power supply weakens every year, so NASA switches off more instruments as it goes; contact is expected to end within the next few years.',
    },
    {
      q: 'How long does a signal take to reach Voyager 1?',
      a: 'About a day each way since late 2026, and a little longer every year, so a command and its reply take about two days. The cards above give the one-way and round-trip times for every spacecraft right now.',
    },
    {
      q: 'Which spacecraft is farthest from Earth?',
      a: 'Voyager 1, then Voyager 2, then Pioneer 10 and 11, which went silent decades ago, then New Horizons. Voyager 1 is also moving away from the Sun faster than any of the others, so it will stay the farthest.',
    },
  ],
  '/asteroids': [
    {
      q: 'Is an asteroid going to hit Earth?',
      a: 'No known asteroid is a real threat in the next 100 years. NASA tracks every object whose orbit cannot yet rule out a hit; the planetary defense section above lists them with their odds and Torino ratings. Almost all fall to zero as more observations come in.',
    },
    {
      q: 'How often do asteroids pass close to Earth?',
      a: 'Small asteroids pass closer than the Moon several times a month; most are found only days before or after. The table above shows every close approach in the next 60 days.',
    },
  ],
  '/asteroid-impact-calculator': [
    {
      q: 'What would happen if an asteroid hit Earth?',
      a: 'It depends on size. A rock tens of metres across mostly explodes in the air, as at Chelyabinsk in 2013. A few hundred metres could destroy a region; a 10 km asteroid, like the one that ended the dinosaurs, causes global devastation. The calculator works out energy and crater size for any size and speed.',
    },
    {
      q: 'How big was the asteroid that killed the dinosaurs?',
      a: 'About 10 km across. It made the Chicxulub crater in Mexico, about 180 km wide, 66 million years ago.',
    },
    {
      q: 'How far would the blast from an asteroid reach?',
      a: 'For a rock that reaches the ground, the calculator gives the distances at which the air blast collapses buildings and breaks windows, using the method of the Earth Impact Effects Program. A 100-meter stony asteroid at 17 km/s would break windows out to about 45 km; a 1 km one, out to more than 400 km.',
    },
  ],
  '/comets': [
    {
      q: 'Is there a comet visible now?',
      a: 'The list shows comets currently bright enough for binoculars or a telescope, with where to look. Bright naked-eye comets are rare, appearing every few years, and their brightness is hard to predict.',
    },
    {
      q: 'When will Halley’s Comet return?',
      a: 'In 2061. It comes back about every 76 years; its last visit was in 1986.',
    },
  ],
  '/fireballs': [
    {
      q: 'What is a fireball?',
      a: 'A meteor brighter than the planet Venus. US government sensors detect the biggest ones worldwide; the page lists them with their energy.',
    },
    {
      q: 'I saw a fireball. What should I do?',
      a: 'Note the time, your location, the direction and height it travelled and how long it lasted, and report it to the American Meteor Society or International Meteor Organization. Several reports help work out where any meteorite fell.',
    },
    {
      q: 'Has a fireball exploded near me?',
      a: 'Pick your place above to see the fireballs in the US government record nearest to you, with distance, direction, date and energy. Most explode over the ocean, so the nearest is often hundreds of kilometres away.',
    },
  ],
  '/exoplanets': [
    {
      q: 'How many exoplanets have been found?',
      a: 'Over 6,000 confirmed planets around other stars, and the count shown above updates from NASA’s Exoplanet Archive. Thousands more candidates await confirmation.',
    },
    {
      q: 'How are exoplanets found?',
      a: 'Mostly by the transit method, a tiny dip in a star’s light as a planet passes in front of it, and the radial velocity method, a star’s wobble caused by a planet’s pull. A few are photographed directly.',
    },
    {
      q: 'Have we found another Earth?',
      a: 'Several planets are about Earth’s size and orbit where liquid water could exist, such as some around TRAPPIST-1 and Proxima Centauri b, but none is known to have an Earth-like atmosphere or life.',
    },
  ],
  '/gravitational-waves': [
    {
      q: 'What are gravitational waves?',
      a: 'Ripples in space-time from massive objects accelerating, such as two black holes or neutron stars merging. They were first detected in 2015 by LIGO, which won the 2017 Nobel Prize in Physics.',
    },
    {
      q: 'How many gravitational waves have been detected?',
      a: 'About 490 confident detections, as of the GWTC-6.0 catalogue released in December 2026, which completes the fourth observing run (May 2023 to November 2025). Almost all are merging pairs of black holes.',
    },
    {
      q: 'How often are gravitational waves detected?',
      a: 'During an observing run, LIGO, Virgo and KAGRA issue candidate alerts every few days. Between runs, when the detectors are being upgraded, there are none.',
    },
  ],
  '/webb-images': [
    {
      q: 'What is the James Webb Space Telescope?',
      a: 'The largest space telescope ever launched, with a 6.5 m mirror, built by NASA, ESA and the Canadian Space Agency. It sees in infrared, through dust and back to the first galaxies, from an orbit about 1.5 million km from Earth.',
    },
    {
      q: 'Are Webb’s images in real colour?',
      a: 'No. Webb sees infrared light invisible to our eyes, so each filter is assigned a visible colour, usually shortest wavelengths blue and longest red.',
    },
    {
      q: 'Where is the James Webb Space Telescope now?',
      a: 'In a looping orbit around the Sun–Earth L2 point, about 1.5 million km (930,000 miles) from Earth on the side away from the Sun. The box at the top of this page gives its distance right now, from NASA JPL’s tracking.',
    },
    {
      q: 'What is the difference between NIRCam and MIRI images?',
      a: 'NIRCam sees near-infrared light, so stars and galaxies look sharp and bright. MIRI sees longer, mid-infrared light given off by warm dust, so nebulae look smoky and most stars almost vanish. Many releases combine both.',
    },
  ],
  '/mars-rover-photos': [
    {
      q: 'Which rovers are on Mars now?',
      a: 'NASA’s Curiosity, which landed in Gale Crater in 2012, and Perseverance, which landed in Jezero Crater in 2021. China’s Zhurong landed in 2021 but has been inactive since 2022.',
    },
    {
      q: 'Why are some Mars photos black and white?',
      a: 'The navigation and hazard cameras are monochrome, and they take most of the images. The colour photos come from the science cameras.',
    },
    {
      q: 'What sol is it on Mars today?',
      a: 'Each rover counts its own sols from landing day, sol 0, so Curiosity and Perseverance are on different numbers. The cards at the top of this page show today’s sol and the local time at each rover, and the converter turns any sol into an Earth date.',
    },
    {
      q: 'How long is a day on Mars?',
      a: 'A sol is 24 hours, 39 minutes and 35 seconds, so Mars time slips about 40 minutes later each Earth day. A Mars year is 668.6 sols, nearly two Earth years.',
    },
  ],
  '/light-travel-time': [
    {
      q: 'How long does light take to reach us from the Sun?',
      a: 'About 8 minutes 20 seconds on average: from about 8 minutes 10 seconds in early January, when Earth is closest to the Sun, to about 8 minutes 27 seconds in early July, when it is farthest.',
    },
    {
      q: 'How far is a light year?',
      a: 'About 9.46 trillion km (5.88 trillion miles), the distance light travels in a year.',
    },
    {
      q: 'How long does a message take to reach Mars?',
      a: 'Between about 3 and 22 minutes each way, depending on where Earth and Mars are on their orbits, so a reply takes at least twice that. The table above gives today’s time and the closest and farthest of the next 20 years.',
    },
    {
      q: 'How long does sunlight take to reach the other planets?',
      a: 'About 3 minutes to Mercury, 6 to Venus, 13 to Mars, 43 to Jupiter, 80 to Saturn, 2 hours 40 minutes to Uranus and just over 4 hours to Neptune, varying a little as each orbit carries the planet nearer or farther from the Sun.',
    },
  ],
  '/planet-weight-age': [
    {
      q: 'How much would I weigh on Mars?',
      a: 'About 38% of your weight on Earth, because Mars’s surface gravity is 0.38 g. On the Moon you would weigh about a sixth (16.5%), and at Jupiter’s cloud tops about 2.4 times as much.',
    },
    {
      q: 'How old would I be on other planets?',
      a: 'Divide your age by the length of the planet’s year in Earth years: a Mars year is 1.88 Earth years, so a 30-year-old is about 16 in Mars years.',
    },
    {
      q: 'How much would I weigh on the Sun?',
      a: 'About 28 times your Earth weight at the Sun’s visible surface, where gravity is 274 m/s², so a 150-pound person would read about 4,200 pounds. Nothing could stand there, of course: the Sun has no solid surface.',
    },
    {
      q: 'How high could I jump on the Moon?',
      a: 'About six times as high as on Earth, because the Moon’s gravity is about a sixth of ours: a 20-inch standing jump would become about 10 feet, if you were not wearing a heavy spacesuit.',
    },
  ],
  '/sunrise-on-other-planets': [
    {
      q: 'What colour is a sunset on Mars?',
      a: 'Blue. Fine Martian dust scatters blue light forward, towards the Sun, so the sky around the setting Sun glows blue while the rest of the daytime sky is butterscotch.',
    },
    {
      q: 'How big does the Sun look from other planets?',
      a: 'Smaller the farther out you go: from Mars about two thirds as wide as from Earth, from Jupiter about a fifth and from Neptune a bright point about a thirtieth as wide.',
    },
    {
      q: 'How long does sunrise take on Mars?',
      a: 'About a minute and a half for the whole disc to clear the horizon at the equator, a little less than on Earth: the Sun looks smaller from Mars, and a Mars day is only 40 minutes longer than ours. On the Moon it takes about an hour, and on Mercury about 16 hours.',
    },
    {
      q: 'On which planets does the Sun rise in the west?',
      a: 'Venus and Uranus, which spin backwards compared with most planets, and the dwarf planet Pluto. On the others the Sun rises in the east, as it does on Earth.',
    },
  ],
  '/cosmic-timeline': [
    {
      q: 'How old is the universe?',
      a: 'About 13.8 billion years, from measurements of the cosmic microwave background. On a one-year calendar of cosmic history, humans appear in the last minutes of 31 December.',
    },
    {
      q: 'How long is one second on the cosmic calendar?',
      a: 'About 440 years. One minute is about 26,000 years, one hour about 1.6 million years and one day about 38 million years, so an 80-year life lasts less than a fifth of a second.',
    },
    {
      q: 'When did the dinosaurs live on the cosmic calendar?',
      a: 'The first dinosaurs appear around Christmas Day (230 million years ago), and the asteroid that ended their age strikes on December 30 (66 million years ago).',
    },
  ],
  '/leap-seconds': [
    {
      q: 'What is a leap second?',
      a: 'A second added to clocks, at the end of June or December, to keep atomic time in step with Earth’s slightly irregular rotation. 27 have been added since 1972, the last at the end of 2016.',
    },
    {
      q: 'Are leap seconds being abolished?',
      a: 'Yes. In October 2026 the General Conference on Weights and Measures voted to stop adding them: from May 20, 2027, UTC runs without leap seconds and may drift up to an hour from Earth’s rotation. In 2022 it had already agreed to end them by 2035.',
    },
    {
      q: 'What is the difference between UTC, TAI and GPS time?',
      a: 'TAI is pure atomic time with no leap seconds. UTC is TAI minus 37 seconds, the 10-second gap set in 1972 plus the 27 leap seconds since. GPS time matched UTC in 1980 and has had no leap seconds since, so it runs 18 seconds ahead of UTC.',
    },
  ],
  '/how-long-to-get-to-mars': [
    {
      q: 'How long does it take to get to Mars?',
      a: 'About seven months for a robotic spacecraft. Missions since the 1960s have taken between about 4 and 11 months; Perseverance took 203 days in 2020 and 2021. The cheapest possible path, half an orbit around the Sun, takes about 259 days.',
    },
    {
      q: 'Why can we only launch to Mars every two years?',
      a: 'The cheapest path needs Mars to be about 44 degrees ahead of Earth on launch day, so that it reaches the far end of the ship’s path at the same time. Earth catches up with Mars and lines up like that once every 26 months or so.',
    },
    {
      q: 'How long would a round trip to Mars take?',
      a: 'About two years and eight months on the cheapest paths: roughly nine months out, about fifteen months waiting on Mars for the planets to line up again, and nine months back. Faster paths cost much more fuel.',
    },
    {
      q: 'How far away is Mars?',
      a: 'Between about 55 and 400 million km (35 to 250 million miles), depending on where the two planets are in their orbits. The page shows today’s distance, worked out from the planets’ positions.',
    },
    {
      q: 'How long would it take to drive to Mars?',
      a: 'At 100 km/h without stopping, several decades to a few centuries, depending on the distance that day: the page works it out for today. In reality you could not go in a straight line, as both planets move around the Sun.',
    },
  ],
  '/escape-velocity-calculator': [
    {
      q: 'What is the escape velocity of Earth?',
      a: 'About 11.2 km/s at the surface, which is about 25,000 mph or 40,200 km/h. Higher up it is lower: at the height of the space station, about 420 km, it is about 10.8 km/s.',
    },
    {
      q: 'What is the formula for escape velocity?',
      a: 'v = √(2GM / r): the square root of two times the gravitational constant times the mass of the body, divided by the distance from its centre. It is √2, about 1.41, times the speed of a circular orbit at the same distance.',
    },
    {
      q: 'Does escape velocity depend on the mass of the object leaving?',
      a: 'No. A pebble and a spaceship need the same speed to escape from the same place. A heavier object needs more energy to reach that speed, but the speed itself depends only on the body being left and the distance from its centre.',
    },
    {
      q: 'What is the escape velocity of the Moon and Mars?',
      a: 'About 2.4 km/s for the Moon and 5.0 km/s for Mars, compared with 11.2 km/s for Earth. Jupiter’s is about 59.5 km/s and the Sun’s about 618 km/s at its visible surface.',
    },
    {
      q: 'Do rockets need to reach escape velocity?',
      a: 'Only to leave Earth for the Moon, the planets or beyond. Reaching orbit needs about 7.8 km/s, not 11.2. Rockets also do not reach it at the ground: they climb above the air and keep firing their engines, which a thrown object cannot do.',
    },
  ],
};

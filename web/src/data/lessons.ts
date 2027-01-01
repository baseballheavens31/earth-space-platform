/**
 * Lessons for teachers (/for-teachers): each one turns pages that already exist on the site into a class
 * activity. Lessons link to those pages instead of repeating them. Rules:
 * - Every path must be an English page of the site (lessons.test.ts checks it against the route list).
 * - NGSS codes are only those checked on nextgenscience.org (topic arrangements, January 2027); the text
 *   is our own short paraphrase, never the official wording.
 * - Steps name what the linked page really shows; anything live is read on the day, never quoted here.
 */

export type GradeBand = '3–5' | '6–8' | '9–12';

export interface LessonPage {
  path: string;
  /** What the class uses the page for, in a few words. */
  label: string;
}

export interface Standard {
  /** NGSS performance expectation code, e.g. MS-ESS1-1. */
  code: string;
  /** Our own short paraphrase of the expectation. */
  gist: string;
}

export interface Lesson {
  /** Anchor on the page: /for-teachers#<id>. Lowercase and hyphenated. */
  id: string;
  topic: 'earth' | 'space';
  /** The subject group the lesson is listed under. */
  subject: string;
  title: string;
  /** One sentence: what students find out. */
  aim: string;
  grades: GradeBand[];
  /** Class time in minutes. */
  minutes: number;
  /** Extra timing note, e.g. a few minutes a day for a week. */
  timing?: string;
  pages: LessonPage[];
  /** 3 to 5 steps that use the live data or calculators on the pages. */
  steps: string[];
  /** 3 or 4 discussion or check questions. */
  questions: string[];
  standards: Standard[];
  /** Outside link for a part the site does not cover (official source). */
  outside?: { href: string; label: string };
  /** Anything the teacher should know before class (coverage, safety). */
  note?: string;
}

/** NGSS performance expectations used below, checked on nextgenscience.org; gists are paraphrases. */
export const NGSS: Record<string, string> = {
  '3-ESS2-1': 'Show in tables and graphs the weather typical of each season.',
  '3-ESS2-2': 'Combine information to describe the climates of different parts of the world.',
  '4-ESS1-1': 'Use rock layers and fossils to explain how a landscape has changed over time.',
  '4-ESS2-2': 'Read maps to find patterns in where mountains, volcanoes and earthquakes are.',
  '5-PS2-1': 'Argue from evidence that Earth’s gravity pulls things down, toward its centre.',
  '5-ESS1-1': 'Argue that the Sun looks brighter than other stars because it is so much closer.',
  '5-ESS1-2': 'Graph daily patterns in shadows and day and night, and which stars are seen in each season.',
  '5-ESS2-2': 'Describe and graph how much of Earth’s water is salt and fresh, and where it is stored.',
  'MS-ESS1-1': 'Model the Earth, Sun and Moon to explain Moon phases, eclipses and seasons.',
  'MS-ESS1-2': 'Model how gravity governs motion in the solar system and in galaxies.',
  'MS-ESS1-3': 'Use data to work out the scale of objects in the solar system.',
  'MS-ESS1-4': 'Use rock layers to explain how the geologic time scale organises Earth’s history.',
  'MS-ESS2-3': 'Use the pattern of rocks, fossils, coastlines and seafloor features as evidence that plates have moved.',
  'MS-ESS2-4': 'Model how water cycles through Earth’s systems, driven by sunlight and gravity.',
  'MS-ESS2-5': 'Collect data showing how moving and meeting air masses change the weather.',
  'MS-ESS2-6': 'Model how uneven heating and Earth’s spin drive the air and ocean circulation that shapes climate.',
  'MS-ESS3-2': 'Use data on natural hazards to forecast future events and plan ways to reduce their harm.',
  'MS-ESS3-5': 'Ask questions about the evidence for what has raised global temperatures over the last century.',
  'HS-ESS1-4': 'Use maths or computation to predict the motion of orbiting objects in the solar system.',
  'HS-ESS3-1': 'Explain with evidence how resources, natural hazards and climate change have shaped human activity.',
  'HS-ESS3-5': 'Analyse climate data and model results to forecast the rate of climate change and its effects.',
};

const std = (...codes: string[]): Standard[] => codes.map((code) => ({ code, gist: NGSS[code]! }));

export const LESSONS: Lesson[] = [
  // ---------------------------------------------------------------- Earth
  {
    id: 'earthquakes-and-plate-boundaries',
    topic: 'earth',
    subject: 'Earthquakes and plate tectonics',
    title: 'Why did this week’s biggest earthquakes happen where they did?',
    aim: 'Students match real earthquakes from the past week to the plate boundaries they happened on.',
    grades: ['6–8', '9–12'],
    minutes: 45,
    pages: [
      { path: '/earthquakes', label: 'this week’s earthquakes' },
      { path: '/tectonic-plates', label: 'plate boundary map' },
      { path: '/ring-of-fire', label: 'the Pacific arcs' },
    ],
    steps: [
      'On the earthquakes page, set the time window to the past week and the size to M4.5 and above. Each pair or group picks one of the five largest and writes down its magnitude, depth and place.',
      'Open the tectonic plates map, find the same place and tap the nearest boundary. Record which two plates meet there, whether they push together, pull apart or slide past, and how fast.',
      'Pool the class results in a table: boundary type, magnitude, depth. Look for a pattern in depth (deep earthquakes are found mainly where one plate dives under another).',
      'Open the Ring of Fire page and count how many of this month’s earthquakes lie on the arcs around the Pacific. Each group writes two sentences explaining why earthquakes cluster along plate boundaries.',
    ],
    questions: [
      'Which kind of boundary had the deepest earthquakes? Why can earthquakes happen hundreds of kilometres down only where one plate sinks beneath another?',
      'Was any large earthquake far from a plate boundary? What else could cause it?',
      'Plates move a few centimetres a year. How can such slow motion cause sudden earthquakes?',
      'Would you expect next week’s largest earthquakes in the same regions? Explain.',
    ],
    standards: std('MS-ESS2-3', 'MS-ESS3-2'),
    note: 'For grades 4–5, do steps 1 and 2 only and mark each earthquake on a printed world map (4-ESS2-2: reading maps for patterns in where earthquakes happen).',
  },
  {
    id: 'earthquake-magnitude',
    topic: 'earth',
    subject: 'Earthquakes and plate tectonics',
    title: 'How much bigger is a magnitude 7 than a magnitude 6?',
    aim: 'Students discover that each whole step of magnitude is about 32 times the energy, and why a logarithmic scale is used.',
    grades: ['6–8', '9–12'],
    minutes: 35,
    pages: [
      { path: '/earthquake-size-comparer', label: 'compare any two sizes' },
      { path: '/learn/magnitude', label: 'how magnitude works' },
      { path: '/earthquake-history', label: 'big earthquakes near you' },
    ],
    steps: [
      'Ask for predictions first: how many times more energy does a magnitude 7 release than a magnitude 6? Write the guesses on the board.',
      'In the size comparer, type 6 and 7. Record the energy ratio and the shaking (ground motion) ratio, then repeat for 5 and 7, and 6 and 9.',
      'Students build a table of magnitude 5 to 9 against energy compared with a magnitude 5, and graph it. Discuss the shape of the curve.',
      'On the earthquake history page, find the largest earthquake within reach of your school since 1900 and compare it with the largest earthquake of this past month using the comparer.',
    ],
    questions: [
      'Why do scientists use a scale where each step multiplies the energy, instead of a simple count?',
      'Each step is about 32 times the energy. About how many times more energy does a magnitude 8 release than a magnitude 6? (About 1,000.)',
      'Why is the shaking ratio (10 times per step) different from the energy ratio?',
      'Why can a smaller earthquake sometimes cause more damage than a larger one?',
    ],
    standards: std('MS-ESS3-2'),
  },
  {
    id: 'volcano-alert-levels',
    topic: 'earth',
    subject: 'Volcanoes',
    title: 'Volcano watch: alert levels and eruption sizes',
    aim: 'Students read the same alert levels and notices that volcano observatories publish, and compare eruptions on the 0 to 8 explosivity scale.',
    grades: ['6–8', '9–12'],
    minutes: 45,
    pages: [
      { path: '/volcanoes', label: 'US alert levels and this week’s eruptions' },
      { path: '/volcano-vei', label: 'eruption size scale' },
      { path: '/ring-of-fire', label: 'where volcanoes cluster' },
    ],
    steps: [
      'On the volcanoes page, list every US volcano above normal today with its alert level. If none is raised, use the list of volcanoes nearest your school.',
      'Read the latest USGS notice for one raised volcano and underline the evidence the observatory gives: earthquakes, gas, ground swelling, lava or ash.',
      'List this week’s eruptions around the world and check on the Ring of Fire page how many lie on the arcs around the Pacific.',
      'On the eruption size page, compare a famous eruption (Mount St. Helens 1980, Pinatubo 1991) with the largest known eruptions. Groups decide what an alert level could and could not tell people living nearby.',
    ],
    questions: [
      'What is the difference between an advisory, a watch and a warning?',
      'Each step on the explosivity scale is about ten times more material. How many times more is a size 6 than a size 4?',
      'Why do observatories watch for small earthquakes under a volcano?',
      'Why do most active volcanoes lie near plate boundaries? Name one that does not.',
    ],
    standards: std('MS-ESS3-2', 'HS-ESS3-1'),
  },
  {
    id: 'rocks-and-fossils-under-school',
    topic: 'earth',
    subject: 'Rocks, fossils and deep time',
    title: 'What lies under our school?',
    aim: 'Students find the bedrock and fossils recorded near school and work out what the area was like when they formed.',
    grades: ['3–5', '6–8'],
    minutes: 40,
    pages: [
      { path: '/rocks-under-me', label: 'the bedrock under your place' },
      { path: '/fossils-near-me', label: 'fossils found nearby' },
      { path: '/cosmic-timeline', label: 'deep time on one scale' },
    ],
    steps: [
      'Choose your school’s town on the rocks page. Record the kind of rock, what it is made of and how old it is.',
      'On the fossils page, note which kinds of living things were found nearby and from which periods.',
      'Decide from the rock and fossils whether the area was once sea, shore, swamp or dry land. A limestone with shells, for example, points to a shallow sea.',
      'Place the rock’s age on the cosmic timeline and compare it with the age of the dinosaurs and of the first humans.',
    ],
    questions: [
      'What evidence tells you the land here has changed over time?',
      'Why are fossils found mostly in sedimentary rock, and rarely in granite?',
      'If a rock layer lies on top of another, which is usually older, and why?',
      'Could the fossils found near you live here today? Why or why not?',
    ],
    standards: std('4-ESS1-1', 'MS-ESS1-4'),
    note: 'Geologic maps are more detailed in some countries than others; if no rock shows, try a point a little inland. Fossil finds are those researchers have reported to the Paleobiology Database, so a blank area may simply be unstudied.',
  },
  {
    id: 'water-cycle-and-our-rain',
    topic: 'earth',
    subject: 'The water cycle',
    title: 'Where is Earth’s water, and where does our rain go?',
    aim: 'Students graph where Earth’s water is stored and follow a raindrop from school to the sea.',
    grades: ['3–5', '6–8'],
    minutes: 45,
    pages: [
      { path: '/water-cycle', label: 'where water is stored' },
      { path: '/where-does-my-rain-go', label: 'a raindrop’s path to the sea' },
      { path: '/rainfall-totals', label: 'rain this month vs normal' },
    ],
    steps: [
      'From the water cycle page, record the share of Earth’s water in the oceans, in ice and snow, underground, and in lakes, rivers, soil, air and living things. Students draw a bar graph or a 100-square grid of it.',
      'Shade how much is fresh water we can easily use. Compare the shading with the whole grid.',
      'On the raindrop page, follow rain from your school to the sea: list the rivers it passes through, how far it travels and which ocean or gulf it reaches.',
      'Check how much rain fell at the nearest station this month against normal, and discuss where that water is now.',
    ],
    questions: [
      'What gives water the energy to evaporate, and what brings it back down and moves it downhill?',
      'Why is so little of Earth’s water easy for people to use?',
      'Which rivers would carry a pollutant from our town to the sea?',
      'Where might a water molecule in today’s rain have been a week ago?',
    ],
    standards: std('5-ESS2-2', 'MS-ESS2-4'),
    note: 'The raindrop route and station rainfall cover the United States only; the water cycle page works anywhere.',
  },
  {
    id: 'weather-station-week',
    topic: 'earth',
    subject: 'Weather and climate',
    title: 'Class weather station: spot a front from the data',
    aim: 'Students log pressure, humidity, wind and clouds for a week and catch the moment an air mass changes.',
    grades: ['6–8'],
    minutes: 15,
    timing: '15 minutes a day for 5 school days',
    pages: [
      { path: '/barometric-pressure', label: 'air pressure and its trend' },
      { path: '/dew-point', label: 'how much moisture is in the air' },
      { path: '/wind-forecast', label: 'wind speed and direction' },
      { path: '/cloud-types', label: 'name today’s clouds' },
    ],
    steps: [
      'Each day at the same time, record the air pressure and whether it is rising or falling, the dew point, the wind direction and the temperature.',
      'Step outside and name the clouds using the cloud guide; add them to the log.',
      'Before going home, each student predicts tomorrow’s weather from the pressure trend, then checks it the next day.',
      'At the end of the week, graph the readings. Look for a day when the wind changed direction, the dew point dropped or rose sharply and the pressure turned: that is a front passing.',
    ],
    questions: [
      'What usually happens to the weather when pressure falls steadily? When it rises?',
      'Why does a big change in dew point suggest a different air mass has arrived?',
      'How did the clouds change before and after the front?',
      'How accurate were your pressure-based predictions?',
    ],
    standards: std('MS-ESS2-5'),
    note: 'Pressure readings come from US National Weather Service stations; outside the US, use the forecast pressure the page shows.',
  },
  {
    id: 'weather-by-season',
    topic: 'earth',
    subject: 'Weather and climate',
    title: 'What is our weather like in each season, and somewhere far away?',
    aim: 'Students turn 30 years of weather records into a graph of a typical year and compare it with another climate.',
    grades: ['3–5'],
    minutes: 40,
    pages: [
      { path: '/climate-normals', label: 'typical weather each month' },
      { path: '/this-year-vs-normal', label: 'this year compared with normal' },
    ],
    steps: [
      'On the climate normals page, choose your town. Copy the typical high temperature and rain for each month into a table.',
      'Draw a bar graph of the highs and circle the warmest and coldest months. Label the four seasons.',
      'Pick a city in a very different place (a desert, the tropics, the far north, or the other hemisphere) and make the same graph.',
      'Look at this year compared with normal for your town: has it been warmer, colder, wetter or drier than usual?',
    ],
    questions: [
      'Which season is warmest where we live? Is it the same in the city you chose?',
      'Why might the other city have its summer in our winter?',
      'What is the difference between today’s weather and the climate?',
      'If this month was warmer than normal, does that mean the climate has changed? Why or why not?',
    ],
    standards: std('3-ESS2-1', '3-ESS2-2'),
  },
  {
    id: 'global-warming-evidence',
    topic: 'earth',
    subject: 'Weather and climate',
    title: 'How fast is the planet warming, and where does the carbon go?',
    aim: 'Students read the global temperature record, compare it with warming where they live and trace fossil-fuel carbon.',
    grades: ['6–8', '9–12'],
    minutes: 50,
    pages: [
      { path: '/global-temperature', label: 'the global record since 1850' },
      { path: '/how-has-my-climate-changed', label: 'warming where you live' },
      { path: '/carbon-cycle', label: 'where carbon is stored and flows' },
      { path: '/sea-level', label: 'the nearest tide gauge' },
    ],
    steps: [
      'On the global temperature page, note how much warmer this year is than before the industrial age and list the five warmest years.',
      'Compare with your town on the local climate page: how much has it warmed since 1950, and is that more or less than the world as a whole?',
      'On the carbon cycle page, follow the carbon from burning fossil fuels: how much stays in the air, and how much goes into the oceans and into plants.',
      'Check the tide gauge nearest you, or on another coast if you are inland. Groups write a short claim, evidence and reasoning: is the warming real, and what is causing it?',
    ],
    questions: [
      'Why do scientists compare with a baseline period instead of a single year?',
      'One cold winter where you live: does it disprove global warming? Use the data to explain.',
      'Why does land warm faster than the ocean?',
      'Sea level at some gauges rises faster than at others. What besides melting ice and warmer water could explain that?',
    ],
    standards: std('MS-ESS3-5', 'HS-ESS3-5'),
  },
  {
    id: 'ocean-waves-and-tides',
    topic: 'earth',
    subject: 'Oceans and tides',
    title: 'Reading the ocean: buoys, water temperature and tides',
    aim: 'Students compare live buoy readings on two coasts and link the tides to the Moon’s phase.',
    grades: ['6–8', '9–12'],
    minutes: 45,
    pages: [
      { path: '/ocean-buoys', label: 'live buoy readings' },
      { path: '/sea-temperature', label: 'sea temperature' },
      { path: '/moon-phase-today', label: 'today’s Moon phase' },
    ],
    steps: [
      'On the buoys page, record wave height, wave period, wind and water temperature at the buoy nearest your school, or at one on the coast you know best.',
      'On the sea temperature page, compare the water near your buoy with a coast at a similar latitude across the ocean or the continent (for example Oregon and New Jersey, or Portugal and Virginia).',
      'Check today’s Moon phase. Predict whether the tides this week will have a big range (near new or full Moon: spring tides) or a small range (near the quarters: neap tides).',
      'Check the prediction against the official NOAA tide predictions for a station near the buoy.',
    ],
    questions: [
      'Why can two coasts at the same latitude have very different water temperatures? Think about ocean currents.',
      'What is the difference between wave height and wave period, and which tells you more about a distant storm?',
      'Why are tides biggest near new and full Moon?',
      'Most places get two high tides a day. Why two and not one?',
    ],
    standards: std('MS-ESS2-6'),
    outside: { href: 'https://tidesandcurrents.noaa.gov/tide_predictions.html', label: 'NOAA tide predictions' },
    note: 'Buoy readings come from NOAA’s National Data Buoy Center and are best for US coasts. Buoys sometimes stop reporting; pick another nearby if one is blank.',
  },
  // ---------------------------------------------------------------- Space
  {
    id: 'moon-phase-journal',
    topic: 'space',
    subject: 'The Moon',
    title: 'Moon journal: predict the next phase',
    aim: 'Students observe the Moon, predict its phases and rising times, and model why they change.',
    grades: ['3–5', '6–8'],
    minutes: 30,
    timing: 'one lesson, then a minute a day for two weeks',
    pages: [
      { path: '/moon-phase-today', label: 'tonight’s Moon' },
      { path: '/moon-calendar', label: 'the phase on every day' },
      { path: '/moonrise-moonset', label: 'rise and set times' },
    ],
    steps: [
      'Look up tonight’s phase and how much of the Moon is lit. Students draw it and write the date.',
      'Without looking ahead, each student draws what they expect in 3, 7 and 14 days. Then check the Moon calendar.',
      'Copy moonrise times for the next five days and work out how much later the Moon rises each day.',
      'Model the phases in a darkened room: a lamp for the Sun, a ball on a stick for the Moon, and a student’s head for Earth.',
    ],
    questions: [
      'About how many days from one full Moon to the next?',
      'Why does the Moon rise later each day?',
      'Is the Moon’s changing shape caused by Earth’s shadow? Use the model to explain.',
      'If the Moon is full tonight, what phase will people in Australia see?',
    ],
    standards: std('MS-ESS1-1'),
  },
  {
    id: 'shadows-and-the-sun',
    topic: 'space',
    subject: 'Seasons, day and night',
    title: 'Shadow tracking: how the Sun moves across our sky',
    aim: 'Students measure a real shadow through the day and check it against the calculator for any date.',
    grades: ['3–5'],
    minutes: 40,
    timing: 'three short outdoor visits on a sunny day',
    pages: [
      { path: '/shadow-length', label: 'shadow length at any time' },
      { path: '/sun-path', label: 'the Sun’s track through the year' },
      { path: '/day-night-map', label: 'where it is day and night' },
    ],
    steps: [
      'Stand a 1-metre stick upright in the playground. Measure and mark the shadow’s length and direction in the morning, near midday and in the afternoon.',
      'Enter the stick’s height on the shadow page for the same times, and compare its answers with your measurements.',
      'Use the date picker to see the midday shadow on the first day of summer and of winter. Graph the three lengths.',
      'Open the day and night map and find your town: which parts of the world are in darkness while you are at school?',
    ],
    questions: [
      'When was the shadow shortest? Which way did it point then?',
      'Why does a shadow always point away from the Sun?',
      'Why is the midday shadow longer in winter than in summer?',
      'Does the Sun really move, or are we moving? What is your evidence?',
    ],
    standards: std('5-ESS1-2'),
  },
  {
    id: 'why-we-have-seasons',
    topic: 'space',
    subject: 'Seasons, day and night',
    title: 'Why we have seasons (it is not the distance)',
    aim: 'Students use day length and the Sun’s height to show that Earth’s tilt, not its distance from the Sun, causes seasons.',
    grades: ['6–8', '9–12'],
    minutes: 45,
    pages: [
      { path: '/seasons', label: 'solstices, equinoxes and day length' },
      { path: '/sun-path', label: 'how high the Sun climbs' },
      { path: '/day-night-map', label: 'the point where the Sun is overhead' },
      { path: '/sunrise-sunset', label: 'day length through the year' },
    ],
    steps: [
      'Poll the class: why is summer warmer? Record the ideas, including “we are closer to the Sun”.',
      'On the seasons page, record the date and day length of each solstice and equinox for your town, then for a city in the other hemisphere.',
      'On the sun path page, note how high the Sun climbs at noon in June and in December. Discuss how a higher Sun spreads the same light over less ground.',
      'On the day and night map, set the date to each solstice and note the latitude where the Sun is straight overhead. Then point out that Earth is closest to the Sun in early January.',
    ],
    questions: [
      'If distance caused seasons, what would be true of both hemispheres at once? What is true instead?',
      'Why are days longer in summer, and how does that add to the warming?',
      'At the equinoxes, how long is the day almost everywhere?',
      'What would seasons be like if Earth’s axis were not tilted?',
    ],
    standards: std('MS-ESS1-1'),
  },
  {
    id: 'solar-system-scale',
    topic: 'space',
    subject: 'The planets',
    title: 'How big and how far: a solar system to scale',
    aim: 'Students use today’s planet distances and light travel times to build a scale model, and compare gravity on each world.',
    grades: ['3–5', '6–8'],
    minutes: 50,
    pages: [
      { path: '/planets', label: 'each planet’s distance today' },
      { path: '/light-travel-time', label: 'how old the light is' },
      { path: '/planet-weight-age', label: 'weight on each world' },
      { path: '/planetary-mnemonic', label: 'remembering the order' },
    ],
    steps: [
      'Record each planet’s distance from Earth today and how long its light takes to reach us.',
      'Build a model along a corridor or playing field with 1 metre for each astronomical unit (the Earth–Sun distance): Neptune ends up about 30 metres away. Place a card for each planet.',
      'On the weight page, enter the weight of a school backpack measured on a classroom scale (not the students’ own weight) and record what a scale would read on each world.',
      'Groups explain why the numbers on the distance page change from day to day, while the model’s distances from the Sun barely do.',
    ],
    questions: [
      'Sunlight takes about 8 minutes to reach Earth. What does that mean when we look at the Sun?',
      'Why would a backpack weigh more on Jupiter and less on Mars?',
      'Does your mass change on another planet? What changes instead?',
      'Why is a model with the planets to the same scale as their distances so hard to make?',
    ],
    standards: std('MS-ESS1-3', 'MS-ESS1-2', '5-PS2-1'),
  },
  {
    id: 'predicting-orbits',
    topic: 'space',
    subject: 'The planets',
    title: 'Predicting orbits: test Kepler’s third law with today’s planets',
    aim: 'Students check with real numbers that a planet’s year squared is proportional to its distance from the Sun cubed.',
    grades: ['9–12'],
    minutes: 50,
    pages: [
      { path: '/planetary-positions', label: 'each planet’s distance from the Sun' },
      { path: '/planet-weight-age', label: 'the length of each planet’s year' },
      { path: '/retrograde', label: 'why planets seem to loop back' },
    ],
    steps: [
      'From the solar system map table, record each planet’s distance from the Sun today in astronomical units.',
      'On the weight and age page, enter a birth date exactly 100 years ago. A planet’s year in Earth years is then 100 divided by the age shown for it.',
      'Compute T² and a³ for each planet, or plot log T against log a and find the slope (it should be close to 1.5).',
      'Use the relationship to predict the year of an object 5.2 AU from the Sun (Jupiter’s average distance), then check it. Discuss why Mars and Mercury fit least well with today’s distance: their orbits are the least circular.',
      'Use the retrograde page to explain why a faster inner planet (Earth) makes outer planets seem to move backwards for a while.',
    ],
    questions: [
      'Why does today’s distance differ slightly from a planet’s average distance?',
      'What does the law tell you about how orbital speed changes with distance from the Sun?',
      'Would the same law hold for the moons of Jupiter? What would change?',
      'How could you use the law to find the distance of an asteroid if you know how long its year is?',
    ],
    standards: std('HS-ESS1-4'),
  },
  {
    id: 'stars-through-the-seasons',
    topic: 'space',
    subject: 'The night sky',
    title: 'Why do we see different stars in different seasons?',
    aim: 'Students use the star chart to see which constellations are up at the same hour through the year, and why the Sun outshines every star.',
    grades: ['3–5', '6–8'],
    minutes: 40,
    pages: [
      { path: '/sky-chart', label: 'the sky at any date and time' },
      { path: '/night-sky', label: 'what to see this month' },
      { path: '/brightest-stars', label: 'the brightest stars' },
      { path: '/nearest-stars', label: 'the nearest stars' },
    ],
    steps: [
      'On the star chart, set your town and 8 pm tonight. List three constellations above the horizon.',
      'Keep the time at 8 pm and move the date forward three, six and nine months. Record which constellations have appeared and which have gone.',
      'Compare the brightest stars list with the nearest stars list. How many stars are on both?',
      'Homework: use the night sky page to find one planet or constellation to spot at home, and draw what you saw.',
    ],
    questions: [
      'Why does the evening sky change through the year? Think about where Earth is on its orbit.',
      'Some constellations near the pole never set from where we live. Which ones, and why?',
      'Why is the Sun so much brighter than any other star?',
      'A star can look bright because it is near or because it is powerful. Find an example of each.',
    ],
    standards: std('5-ESS1-2', '5-ESS1-1'),
  },
  {
    id: 'spot-the-space-station',
    topic: 'space',
    subject: 'The space station and satellites',
    title: 'Spot the space station, and work out how fast it goes',
    aim: 'Students plan a real sighting of the International Space Station and calculate its speed from its orbit.',
    grades: ['6–8', '9–12'],
    minutes: 40,
    pages: [
      { path: '/iss-tracker', label: 'the next passes over your town' },
      { path: '/people-in-space', label: 'who is on board' },
      { path: '/space-junk', label: 'everything else in orbit' },
    ],
    steps: [
      'Find the next visible pass over your town: date, time, where it appears, how high it climbs and how long it lasts. Add it to a calendar for a family sighting.',
      'List who is in orbit right now and on which station.',
      'The station circles Earth about every 90 minutes, roughly 400 km up. Students compute its speed: the circumference of its orbit, 2π × (6,371 + 400) km, divided by the time for one orbit.',
      'On the space junk page, record how many objects are tracked and what share are working satellites. Discuss the risk to the station.',
    ],
    questions: [
      'Why can we only see the station shortly after sunset or before sunrise?',
      'About how many times does the station orbit Earth each day?',
      'Why does the station need to fire its engines now and then to stay up?',
      'What could be done about old satellites and rocket stages left in orbit?',
    ],
    standards: std('HS-ESS1-4'),
    note: 'Pass times are worked out from the latest orbit data and can shift by a minute or more after the station adjusts its orbit; check the page on the day.',
  },
  {
    id: 'eclipses-total-or-annular',
    topic: 'space',
    subject: 'Eclipses',
    title: 'Eclipses: why some are total and some leave a ring',
    aim: 'Students use two real 2027 eclipses and the Moon’s distance to explain total, annular and partial eclipses.',
    grades: ['6–8', '9–12'],
    minutes: 45,
    pages: [
      { path: '/eclipses', label: 'every eclipse in the next five years' },
      { path: '/eclipses/2027-02-06', label: 'the annular eclipse of 6 February 2027' },
      { path: '/eclipse-2027', label: 'the total eclipse of 2 August 2027' },
      { path: '/moon-distance', label: 'the Moon’s distance on any date' },
    ],
    steps: [
      'On the eclipses page, find the next solar and lunar eclipse visible from your town and how much of the Sun will be covered.',
      'Compare the 6 February 2027 eclipse (annular: a ring of Sun stays visible) with the 2 August 2027 eclipse (total). Note where each can be seen.',
      'On the Moon distance page, look up the Moon’s distance on both dates. Which is closer?',
      'Students explain with a drawing why a farther Moon cannot cover the whole Sun, and why there is not an eclipse every month.',
    ],
    questions: [
      'Why does a solar eclipse happen only at new Moon, and a lunar eclipse only at full Moon?',
      'The Moon’s orbit is tilted about 5° to Earth’s. How does that explain why most new Moons pass without an eclipse?',
      'Why can everyone on the night side of Earth see a lunar eclipse, but only a narrow path sees a total solar eclipse?',
      'Why is it never safe to look at the Sun during a partial or annular eclipse without certified eclipse glasses?',
    ],
    standards: std('MS-ESS1-1'),
    note: 'Safety: never let students look at the Sun, even when mostly covered, without eclipse glasses or viewers that meet the ISO 12312-2 standard. A pinhole projector is a safe classroom alternative.',
  },
];

/** Subject groups in the order they are shown, per topic. */
export function subjectsOf(topic: Lesson['topic']): string[] {
  return [...new Set(LESSONS.filter((l) => l.topic === topic).map((l) => l.subject))];
}

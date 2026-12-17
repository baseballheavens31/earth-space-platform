/** Static routes that get their own prerendered HTML, title and description (used by tools/prerender.ts). */
export interface RouteMeta {
  path: string;
  title: string;
  description: string;
}

export const SITE_NAME = 'Earth & Space Intelligence';

export const STATIC_ROUTES: RouteMeta[] = [
  {
    path: '/',
    title: SITE_NAME,
    description: 'Real earthquakes and space weather, explained in plain language, with the source and update time of every number.',
  },
  {
    path: '/earthquakes',
    title: 'Live earthquake monitor',
    description:
      'Earthquakes reported worldwide by the U.S. Geological Survey, with a map, a timeline, filters and plain-language explanations.',
  },
  {
    path: '/space-weather',
    title: 'Space weather now',
    description: "The planetary K index, NOAA's 3-day geomagnetic forecast and real-time solar wind, explained in plain language.",
  },
  {
    path: '/sky',
    title: 'Sun, Moon and planets',
    description:
      "Today's Moon phase, sunrise, sunset and twilight for your place, and the planets you can see tonight, calculated for your location.",
  },
  {
    path: '/place',
    title: 'Your place, now',
    description: "Aurora chances, tonight's sky, the next visible space station pass, and earthquakes and natural events near any place.",
  },
  {
    path: '/meteor-showers',
    title: 'Meteor showers: when and where to look',
    description:
      'The next meteor shower peaks, how bright the Moon will be, and the best time to watch from your location. Plus the full yearly calendar and viewing tips.',
  },
  {
    path: '/launches',
    title: 'Rocket launches: what is going up next',
    description:
      'Upcoming rocket launches worldwide with countdowns, providers, rockets and missions, and which launches are close enough to your location to see.',
  },
  {
    path: '/planets',
    title: 'The planets now: distances and best viewing dates',
    description:
      'How far each planet is from Earth right now, how long its light takes to reach us, how bright it is, and the next opposition or elongation.',
  },
  {
    path: '/eclipses',
    title: 'Solar and lunar eclipses: the next ones, and what you will see',
    description:
      'Every solar and lunar eclipse in the next five years, and what each looks like from your location: coverage, totality, times and whether the Moon is up.',
  },
  {
    path: '/severe-storms',
    title: 'Tornadoes and severe storms today',
    description:
      'Tornado and severe thunderstorm watches and warnings in force across the US now, and today’s tornado, damaging wind and hail reports on a map.',
  },
  {
    path: '/hurricanes',
    title: 'Hurricanes and tropical storms now',
    description:
      'Every hurricane and tropical storm the National Hurricane Center is tracking, with category, winds, movement and the official advisory.',
  },
  {
    path: '/oceans',
    title: 'Ocean conditions: waves, wind and water temperature',
    description:
      'Wave height, wind and water temperature from buoys nearest to you, updated every 30 minutes, and the biggest waves reported right now.',
  },
  {
    path: '/drought',
    title: 'Drought across the US now',
    description:
      'How much of the US and each state is in drought this week, the two-year trend, and what D0 to D4 mean, from the U.S. Drought Monitor.',
  },
  {
    path: '/tsunamis',
    title: 'Tsunami warnings and bulletins now',
    description:
      'Tsunami warnings, advisories and watches in force on US coasts, the latest bulletins from the US Tsunami Warning Centers, and what to do.',
  },
  {
    path: '/floods',
    title: 'Rivers in flood across the US now',
    description:
      'Every river, lake and coastal gauge in the US in major, moderate or minor flood or near flood stage, on a map and by state.',
  },
  {
    path: '/air-quality',
    title: 'Air quality, smoke and haze',
    description:
      'Air quality and smoke alerts in force across the US, a daily satellite map of smoke, dust and haze, and what the Air Quality Index means.',
  },
  {
    path: '/volcanoes',
    title: 'US volcano alert levels',
    description: 'Which US volcanoes the USGS has raised above normal, the latest observatory notices, and what each alert level means.',
  },
  {
    path: '/wildlife',
    title: 'Wildlife near you: what people have recorded',
    description:
      'The birds, plants, insects and mammals recorded near your location in the last two years, from GBIF, with only openly licensed records counted.',
  },
  {
    path: '/light',
    title: 'Golden hour, blue hour and rainbows today',
    description:
      'Today’s golden hour and blue hour for your location, when a rainbow can form, how long your shadow is now, and halos, sun dogs and the green flash.',
  },
  {
    path: '/magnetic-field',
    title: 'Magnetic declination: where your compass points',
    description:
      'How far your compass points from true north where you are, how fast it is changing, and the field strength, from the World Magnetic Model 2025.',
  },
  {
    path: '/earth-from-space',
    title: 'Earth from space: yesterday’s satellite view of your place',
    description:
      'True-colour satellite pictures of any place on Earth from the last week, from NASA: clouds, snow, smoke, dust and flooding, with a guide to reading them.',
  },
  {
    path: '/climate',
    title: 'Carbon dioxide and a warming planet',
    description:
      'Carbon dioxide at Mauna Loa since 1958, global temperature since 1850 and Arctic and Antarctic sea ice since 1978, from NOAA and NSIDC.',
  },
  {
    path: '/events',
    title: 'Natural events',
    description: "Wildfires, erupting volcanoes, tropical storms and large icebergs active now, from NASA's Natural Event Tracker.",
  },
  {
    path: '/asteroids',
    title: 'Asteroids passing Earth',
    description:
      'Every asteroid and comet NASA/JPL expects to pass close to Earth in the next 60 days: when, how close, how fast and how big.',
  },
  {
    path: '/satellites',
    title: 'See the space stations',
    description: 'When the International Space Station and Tiangong cross your sky in the next three days, and which passes you can see.',
  },
  {
    path: '/learn/magnitude',
    title: 'What is earthquake magnitude?',
    description:
      'Why a magnitude 7 earthquake releases about 32 times the energy of a magnitude 6, with a calculator and the terms you will meet.',
  },
  {
    path: '/coverage',
    title: 'What is covered today',
    description: 'The honest status of all 20 planned science divisions: what is live, what is partly live and what is planned.',
  },
  {
    path: '/methodology',
    title: 'Data sources and methodology',
    description: 'Where the data on this site comes from, how fresh it is, how it is processed and what it cannot tell you.',
  },
];

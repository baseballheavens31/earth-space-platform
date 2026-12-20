import { DIVISIONS, GLOSSARY, type SearchDoc } from '@esi/core';
import { STATIC_ROUTES } from './routeMeta';

/** Extra words people use for each page, beyond its title and description. */
const PAGE_KEYWORDS: Record<string, string[]> = {
  '/place': ['my location', 'near me', 'local', 'weather', 'tides', 'rivers', 'flood', 'wildfire', 'aurora', 'dashboard'],
  '/space-weather': ['aurora', 'northern lights', 'geomagnetic storm', 'kp', 'solar wind', 'solar flare', 'sun'],
  '/sky': ['moon phase', 'sunrise', 'sunset', 'twilight', 'planets tonight', 'stargazing'],
  '/meteor-showers': ['shooting stars', 'perseids', 'geminids', 'quadrantids', 'leonids', 'meteor'],
  '/eclipses': ['solar eclipse', 'lunar eclipse', 'blood moon', 'totality', 'annular'],
  '/seasons': ['solstice', 'equinox', 'shortest day', 'longest day', 'first day of winter', 'first day of spring', 'day length'],
  '/full-moons': ['full moon', 'supermoon', 'blue moon', 'harvest moon', 'moon names', 'wolf moon', 'next full moon'],
  '/planets': ['mars', 'jupiter', 'saturn', 'venus', 'mercury', 'opposition', 'solar system'],
  '/launches': ['rocket', 'launch', 'spacex', 'nasa', 'countdown', 'falcon'],
  '/satellites': ['iss', 'space station', 'tiangong', 'satellite pass', 'see the iss'],
  '/asteroids': ['near earth object', 'close approach', 'asteroid', 'comet'],
  '/severe-storms': ['tornado', 'tornadoes', 'twister', 'hail', 'thunderstorm', 'severe weather', 'storm reports', 'tornado warning'],
  '/hurricanes': ['hurricane', 'tropical storm', 'typhoon', 'cyclone', 'saffir-simpson', 'category'],
  '/oceans': ['ocean', 'sea', 'waves', 'surf', 'swell', 'buoy', 'water temperature', 'marine', 'beach'],
  '/drought': ['drought', 'dry', 'water shortage', 'drought monitor', 'rain deficit'],
  '/tsunamis': ['tsunami', 'tidal wave', 'tsunami warning', 'seismic sea wave'],
  '/floods': ['flood', 'flooding', 'river', 'flood stage', 'river level', 'high water'],
  '/air-quality': ['air quality', 'aqi', 'smoke', 'haze', 'pollution', 'pm2.5', 'ozone', 'dust'],
  '/volcanoes': ['volcano', 'eruption', 'lava', 'kilauea', 'alert level'],
  '/events': ['wildfires', 'storms', 'hurricanes', 'icebergs', 'eruptions', 'eonet'],
  '/tides': ["tide", "tides", "tide times", "high tide", "low tide", "tide chart"],
  '/comets': ["comet", "comets", "comet tonight", "visible comet", "comet brightness"],
  '/ring-of-fire': ["ring of fire", "pacific ring of fire", "subduction", "plate tectonics", "trench"],
  '/alerts': ["alert", "alerts", "notification", "aurora alert", "earthquake alert", "warning alert"],
  '/weather': ["weather", "forecast", "weather forecast", "rain", "temperature", "hourly forecast"],
  '/uv-index': ["uv", "uv index", "sunburn", "sun protection", "uv today"],
  '/stargazing': ["stargazing", "stars tonight", "clear sky", "dark sky", "astronomy forecast", "cloud cover"],
  '/sky-chart': ["star chart", "star map", "night sky", "constellations", "what star is that", "sky map"],
  '/hurricane-history': ["hurricane history", "hurricanes near me", "past hurricanes", "hurdat", "storm history", "how often hurricanes"],
  '/spacecraft': ["voyager", "voyager 1", "where is voyager", "spacecraft distance", "new horizons", "jwst", "parker solar probe", "pioneer"],
  '/learn': ["quiz", "earth science quiz", "space quiz", "learn", "explainer", "trivia"],
  '/moon-calendar': ["moon calendar", "moon phase calendar", "lunar calendar", "moon phases this month", "new moon"],
  '/sunrise-sunset': ["sunrise", "sunset", "sunrise sunset times", "day length", "daylight hours", "sunset time"],
  '/night-sky': ["night sky this month", "what is in the sky tonight", "planets this month", "visible planets", "sky guide"],
  '/earthquake-history': ["earthquake history", "earthquakes near me", "past earthquakes", "biggest earthquake", "earthquake records"],
  '/starlink': ['starlink', 'starlink train', 'spacex satellites', 'satellite train', 'lights in the sky'],
  '/el-nino': ['el nino', 'la nina', 'enso', 'el niño', 'la niña', 'oni', 'nino 3.4', 'pacific'],
  '/climate': ['carbon dioxide', 'co2', 'global warming', 'temperature', 'sea ice', 'arctic', 'antarctic'],
  '/earth-from-space': ['satellite image', 'satellite photo', 'nasa', 'clouds', 'smoke', 'imagery'],
  '/magnetic-field': ['compass', 'declination', 'magnetic north', 'true north', 'magnetic variation'],
  '/light': ['golden hour', 'blue hour', 'rainbow', 'photography', 'shadow', 'halo', 'sun dogs', 'green flash'],
  '/wildlife': ['birds', 'animals', 'plants', 'insects', 'species', 'biodiversity', 'nature'],
};

const STATUS_LABEL = { live: 'Live', partial: 'Partly live', planned: 'Planned, not available yet' } as const;

/** Static pages, tools, concepts and divisions. Events are added at query time. */
export const STATIC_SEARCH_DOCS: SearchDoc[] = [
  // Every prerendered page, except the ones given hand-written entries below.
  ...STATIC_ROUTES.filter((r) => r.path !== '/' && !['/earthquakes', '/learn/magnitude', '/coverage', '/methodology'].includes(r.path)).map(
    (r): SearchDoc => ({
      id: `page:${r.path}`,
      kind: 'page',
      title: r.title,
      subtitle: r.description,
      keywords: PAGE_KEYWORDS[r.path] ?? [],
      href: r.path,
    }),
  ),
  {
    id: 'page:earthquakes',
    kind: 'page',
    title: 'Earthquake monitor',
    subtitle: 'Live earthquakes worldwide, with map, list and filters',
    keywords: ['earthquakes', 'latest earthquakes', 'recent earthquakes', 'seismic activity', 'USGS', 'quake'],
    href: '/earthquakes',
  },
  {
    id: 'tool:magnitude-calculator',
    kind: 'tool',
    title: 'Earthquake magnitude comparison calculator',
    subtitle: 'How much more energy does one earthquake release than another?',
    keywords: ['energy', 'compare', 'bigger', 'ratio', 'tnt', 'joules', 'richter'],
    href: '/learn/magnitude#calculator',
  },
  {
    id: 'page:magnitude',
    kind: 'page',
    title: 'What is earthquake magnitude?',
    subtitle: 'Quick answer, magnitude classes and how the scale works',
    keywords: ['richter scale', 'moment magnitude', 'explain', 'scale', 'logarithmic'],
    href: '/learn/magnitude',
  },
  {
    id: 'page:coverage',
    kind: 'page',
    title: 'What is covered today',
    subtitle: 'Status of all 20 scientific divisions',
    keywords: ['coverage', 'roadmap', 'divisions', 'what is available', 'coming soon'],
    href: '/coverage',
  },
  {
    id: 'page:methodology',
    kind: 'page',
    title: 'Data sources and methodology',
    subtitle: 'Where the data comes from, how fresh it is and its limits',
    keywords: ['sources', 'trust', 'accuracy', 'licence', 'license', 'attribution', 'limitations'],
    href: '/methodology',
  },
  ...GLOSSARY.map((g): SearchDoc => ({
    id: `concept:${g.slug}`,
    kind: 'concept',
    title: g.term,
    subtitle: g.quick,
    // An entry's own page wins; otherwise its topic page, anchored to the entry.
    href: g.href ?? `${g.topic === 'space-weather' ? '/space-weather' : '/learn/magnitude'}#${g.slug}`,
  })),
  ...DIVISIONS.map((d): SearchDoc => ({
    id: `division:${d.slug}`,
    kind: 'division',
    title: d.name,
    subtitle: `${STATUS_LABEL[d.status]}. ${d.summary}`,
    keywords: d.keywords,
    href: d.href ?? `/coverage#${d.slug}`,
  })),
];

export const KIND_LABEL: Record<SearchDoc['kind'], string> = {
  page: 'Page',
  tool: 'Tool',
  concept: 'Concept',
  division: 'Division',
  event: 'Earthquake',
};

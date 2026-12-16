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
    description: 'Earthquakes reported worldwide by the U.S. Geological Survey, with a map, a timeline, filters and plain-language explanations.',
  },
  {
    path: '/space-weather',
    title: 'Space weather now',
    description: "The planetary K index, NOAA's 3-day geomagnetic forecast and real-time solar wind, explained in plain language.",
  },
  {
    path: '/learn/magnitude',
    title: 'What is earthquake magnitude?',
    description: 'Why a magnitude 7 earthquake releases about 32 times the energy of a magnitude 6, with a calculator and the terms you will meet.',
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

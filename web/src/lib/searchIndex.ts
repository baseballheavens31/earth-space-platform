import { DIVISIONS, GLOSSARY, type SearchDoc } from '@esi/core';

const STATUS_LABEL = { live: 'Live', partial: 'Partly live', planned: 'Planned, not available yet' } as const;

/** Static pages, tools, concepts and divisions. Events are added at query time. */
export const STATIC_SEARCH_DOCS: SearchDoc[] = [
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
  ...GLOSSARY.map(
    (g): SearchDoc => ({
      id: `concept:${g.slug}`,
      kind: 'concept',
      title: g.term,
      subtitle: g.quick,
      href: `${g.topic === 'space-weather' ? '/space-weather' : '/learn/magnitude'}#${g.slug}`,
    }),
  ),
  ...DIVISIONS.map(
    (d): SearchDoc => ({
      id: `division:${d.slug}`,
      kind: 'division',
      title: d.name,
      subtitle: `${STATUS_LABEL[d.status]}. ${d.summary}`,
      keywords: d.keywords,
      href: d.href ?? `/coverage#${d.slug}`,
    }),
  ),
];

export const KIND_LABEL: Record<SearchDoc['kind'], string> = {
  page: 'Page',
  tool: 'Tool',
  concept: 'Concept',
  division: 'Division',
  event: 'Earthquake',
};

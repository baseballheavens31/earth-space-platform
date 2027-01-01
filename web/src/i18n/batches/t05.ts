/**
 * Translation batch t05: addresses of the translated pages and their menu names. Data only (no page text), so the
 * header and the tables of twins can read it without pulling in the pages' messages.
 */
import type { Locale } from '../locales';

type Twin = Partial<Record<Locale, string>> & { en: string };
type Other = Exclude<Locale, 'en'>;

/** Every page of this batch in each language it is being translated into. */
export const T05_PATHS = {
  leapSeconds: { en: '/leap-seconds', es: '/es/segundo-intercalar', pt: '/pt/segundo-bissexto', de: '/de/schaltsekunde', fr: '/fr/seconde-intercalaire' },
  issTracker: { en: '/iss-tracker', es: '/es/paso-de-la-iss', pt: '/pt/passagem-da-iss', de: '/de/iss-sichtbar', fr: '/fr/passage-iss' },
  issTransits: { en: '/iss-transits', es: '/es/transito-de-la-iss', pt: '/pt/transito-da-iss', de: '/de/iss-transit', fr: '/fr/transit-iss' },
  launchHistory: {
    en: '/launch-history',
    es: '/es/lanzamientos-recientes',
    pt: '/pt/lancamentos-recentes',
    de: '/de/letzte-raketenstarts',
    fr: '/fr/lancements-recents',
  },
  magnitude: {
    en: '/learn/magnitude',
    es: '/es/magnitud-de-un-terremoto',
    pt: '/pt/magnitude-de-terremoto',
    de: '/de/erdbeben-magnitude',
    fr: '/fr/magnitude-seisme',
  },
  hardiness: {
    en: '/hardiness-zone',
    es: '/es/zona-de-rusticidad',
    pt: '/pt/zona-de-rusticidade',
    de: '/de/winterhaertezone',
    fr: '/fr/zone-de-rusticite',
  },
} as const satisfies Record<string, Twin>;

export type T05Key = keyof typeof T05_PATHS;
/** Pages whose translations are complete: only these are routed and listed. */
export const T05_DONE: T05Key[] = ['leapSeconds'];

/** Twins for `twins.ts`. */
export const T05_TWINS: Twin[] = T05_DONE.map((k) => T05_PATHS[k]);

const NAMES: Record<T05Key, Record<Other, string>> = {
  leapSeconds: { es: 'Segundo intercalar', pt: 'Segundo bissexto', de: 'Schaltsekunde', fr: 'Seconde intercalaire' },
  issTracker: { es: 'Ver la ISS', pt: 'Ver a ISS', de: 'ISS sehen', fr: 'Voir l’ISS' },
  issTransits: { es: 'Tránsitos de la ISS', pt: 'Trânsitos da ISS', de: 'ISS-Transit', fr: 'Transits de l’ISS' },
  launchHistory: { es: 'Lanzamientos recientes', pt: 'Lançamentos recentes', de: 'Letzte Raketenstarts', fr: 'Lancements récents' },
  magnitude: { es: 'Magnitud de un sismo', pt: 'Magnitude de terremoto', de: 'Erdbeben-Magnitude', fr: 'Magnitude d’un séisme' },
  hardiness: { es: 'Zona de rusticidad', pt: 'Zona de rusticidade', de: 'Winterhärtezone', fr: 'Zone de rusticité' },
};

/** Short names for the header menu of each language (`common.ts`, chrome.nav), finished pages only. */
export const T05_NAV = Object.fromEntries(
  (['es', 'pt', 'de', 'fr'] as const).map((l) => [
    l,
    Object.fromEntries(T05_DONE.flatMap((k) => ((T05_PATHS[k] as Twin)[l] ? [[(T05_PATHS[k] as Twin)[l]!, NAMES[k][l]]] : []))),
  ]),
) as Record<Other, Record<string, string>>;

/** Entries for the home page of each language (`hub.ts` and the Spanish home page). */
const HUB: Record<Other, { to: string; title: string; text: string }[]> = {
  es: [
    {
      to: T05_PATHS.leapSeconds.es,
      title: 'El segundo intercalar',
      text: 'Los 27 segundos añadidos a los relojes desde 1972, relojes atómico y GPS en directo, y por qué se dejarán de añadir.',
    },
  ],
  pt: [
    {
      to: T05_PATHS.leapSeconds.pt,
      title: 'O segundo bissexto',
      text: 'Os 27 segundos adicionados aos relógios desde 1972, relógios atômico e GPS ao vivo, e por que eles vão acabar.',
    },
  ],
  de: [
    {
      to: T05_PATHS.leapSeconds.de,
      title: 'Die Schaltsekunde',
      text: 'Die 27 seit 1972 eingefügten Sekunden, Atom- und GPS-Uhr live und warum keine mehr dazukommen.',
    },
  ],
  fr: [
    {
      to: T05_PATHS.leapSeconds.fr,
      title: 'La seconde intercalaire',
      text: 'Les 27 secondes ajoutées aux horloges depuis 1972, horloges atomique et GPS en direct, et pourquoi on arrête.',
    },
  ],
};

/** Home-page entries of the finished pages. */
export const T05_HUB = Object.fromEntries(
  (['es', 'pt', 'de', 'fr'] as const).map((l) => [l, HUB[l].filter((h) => Object.values(T05_NAV[l]).length && h.to in T05_NAV[l])]),
) as Record<Other, { to: string; title: string; text: string }[]>;

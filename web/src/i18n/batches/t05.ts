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
export const T05_DONE: T05Key[] = ['leapSeconds', 'issTracker', 'issTransits', 'launchHistory', 'magnitude', 'hardiness'];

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
    {
      to: T05_PATHS.issTracker.es,
      title: 'Cuándo pasa la Estación Espacial',
      text: 'Los pasos visibles de la ISS y de la estación china Tiangong sobre tu ciudad en los próximos diez días, con el mapa en directo.',
    },
    {
      to: T05_PATHS.issTransits.es,
      title: 'Tránsitos de la ISS por el Sol y la Luna',
      text: 'Cuándo pasan la ISS o la Tiangong por delante del Sol o de la Luna cerca de ti en la próxima semana, y dónde ponerte para verlo.',
    },
    {
      to: T05_PATHS.launchHistory.es,
      title: 'Lanzamientos de cohetes recientes',
      text: 'Los últimos 100 lanzamientos orbitales del mundo, con la tasa de éxito de cada cohete y empresa.',
    },
    {
      to: T05_PATHS.magnitude.es,
      title: 'Qué es la magnitud de un terremoto',
      text: 'Por qué cada punto de magnitud supone unas 32 veces más energía, con una calculadora para comparar dos sismos.',
    },
    {
      to: T05_PATHS.hardiness.es,
      title: 'Zona de rusticidad',
      text: 'Tu zona de rusticidad USDA, también estimada fuera de EE. UU., con la noche más fría del año y las plantas que la resisten.',
    },
  ],
  pt: [
    {
      to: T05_PATHS.leapSeconds.pt,
      title: 'O segundo bissexto',
      text: 'Os 27 segundos adicionados aos relógios desde 1972, relógios atômico e GPS ao vivo, e por que eles vão acabar.',
    },
    {
      to: T05_PATHS.issTracker.pt,
      title: 'Passagem da Estação Espacial',
      text: 'As passagens visíveis da ISS e da estação chinesa Tiangong sobre a sua cidade nos próximos dez dias, com mapa ao vivo.',
    },
    {
      to: T05_PATHS.issTransits.pt,
      title: 'Trânsitos da ISS diante do Sol e da Lua',
      text: 'Quando a ISS ou a Tiangong passam na frente do Sol ou da Lua perto de você na próxima semana, e onde ficar para ver.',
    },
    {
      to: T05_PATHS.launchHistory.pt,
      title: 'Lançamentos de foguetes recentes',
      text: 'Os últimos 100 lançamentos orbitais do mundo, com a taxa de sucesso de cada foguete e empresa.',
    },
    {
      to: T05_PATHS.magnitude.pt,
      title: 'O que é a magnitude de um terremoto',
      text: 'Por que cada ponto de magnitude significa cerca de 32 vezes mais energia, com uma calculadora para comparar dois tremores.',
    },
    {
      to: T05_PATHS.hardiness.pt,
      title: 'Zona de rusticidade',
      text: 'Sua zona de rusticidade USDA, estimada também fora dos EUA, com a noite mais fria do ano e as plantas que aguentam.',
    },
  ],
  de: [
    {
      to: T05_PATHS.leapSeconds.de,
      title: 'Die Schaltsekunde',
      text: 'Die 27 seit 1972 eingefügten Sekunden, Atom- und GPS-Uhr live und warum keine mehr dazukommen.',
    },
    {
      to: T05_PATHS.issTracker.de,
      title: 'Wann die ISS zu sehen ist',
      text: 'Die sichtbaren Überflüge der ISS und der chinesischen Station Tiangong in den nächsten zehn Tagen, mit Live-Karte.',
    },
    {
      to: T05_PATHS.issTransits.de,
      title: 'ISS-Transits vor Sonne und Mond',
      text: 'Wann die ISS oder Tiangong in der nächsten Woche in Ihrer Nähe vor Sonne oder Mond vorbeizieht, und wo Sie dafür stehen müssen.',
    },
    {
      to: T05_PATHS.launchHistory.de,
      title: 'Die letzten Raketenstarts',
      text: 'Die letzten 100 Orbitalstarts weltweit, mit der Erfolgsquote jeder Rakete und jedes Startanbieters.',
    },
    {
      to: T05_PATHS.magnitude.de,
      title: 'Was die Erdbeben-Magnitude bedeutet',
      text: 'Warum jede Magnitudenstufe etwa 32-mal mehr Energie bedeutet, mit einem Rechner zum Vergleich zweier Beben.',
    },
    {
      to: T05_PATHS.hardiness.de,
      title: 'Winterhärtezone',
      text: 'Ihre USDA-Winterhärtezone, auch außerhalb der USA geschätzt, mit der kältesten Nacht des Jahres und den Pflanzen, die sie überstehen.',
    },
  ],
  fr: [
    {
      to: T05_PATHS.leapSeconds.fr,
      title: 'La seconde intercalaire',
      text: 'Les 27 secondes ajoutées aux horloges depuis 1972, horloges atomique et GPS en direct, et pourquoi on arrête.',
    },
    {
      to: T05_PATHS.issTracker.fr,
      title: 'Passages de l’ISS',
      text: 'Les passages visibles de l’ISS et de la station chinoise Tiangong au-dessus de chez vous ces dix prochains jours, avec la carte en direct.',
    },
    {
      to: T05_PATHS.issTransits.fr,
      title: 'Transits de l’ISS devant le Soleil et la Lune',
      text: 'Quand l’ISS ou Tiangong passe devant le Soleil ou la Lune près de chez vous la semaine prochaine, et où se placer pour le voir.',
    },
    {
      to: T05_PATHS.launchHistory.fr,
      title: 'Lancements de fusées récents',
      text: 'Les 100 derniers lancements orbitaux dans le monde, avec le taux de réussite de chaque fusée et entreprise.',
    },
    {
      to: T05_PATHS.magnitude.fr,
      title: 'Ce que mesure la magnitude d’un séisme',
      text: 'Pourquoi chaque degré de magnitude représente environ 32 fois plus d’énergie, avec un calculateur pour comparer deux séismes.',
    },
    {
      to: T05_PATHS.hardiness.fr,
      title: 'Zone de rusticité',
      text: 'Votre zone de rusticité USDA, estimée aussi hors des États-Unis, avec la nuit la plus froide de l’année et les plantes qui y résistent.',
    },
  ],
};

/** Home-page entries of the finished pages. */
export const T05_HUB = Object.fromEntries(
  (['es', 'pt', 'de', 'fr'] as const).map((l) => [l, HUB[l].filter((h) => Object.values(T05_NAV[l]).length && h.to in T05_NAV[l])]),
) as Record<Other, { to: string; title: string; text: string }[]>;

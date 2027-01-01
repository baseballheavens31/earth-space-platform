/**
 * The address of each page of batches t04, t09 and t10 in every language, written out so that the route,
 * twin, menu and home-page tables (part of every page's first download) need not import the pages' whole
 * message files in five languages. batchPaths.test.ts checks each line against the page's message file,
 * so change both together. Full messages for titles, descriptions and tests: t04Messages, t09Messages, t10Messages.
 */
import type { Locale } from '../locales';

export type Paths = Record<Locale, string>;

export const BATCH_PATHS = {
  goldenHour: { en: '/golden-hour', es: '/es/hora-dorada', pt: '/pt/hora-dourada', de: '/de/goldene-stunde', fr: '/fr/heure-doree' },
  exoplanets: { en: '/exoplanets', es: '/es/exoplanetas', pt: '/pt/exoplanetas', de: '/de/exoplaneten', fr: '/fr/exoplanetes' },
  fireballs: { en: '/fireballs', es: '/es/bolidos', pt: '/pt/bolidos', de: '/de/feuerkugeln', fr: '/fr/bolides' },
  fishingTimes: { en: '/fishing-times', es: '/es/tabla-solunar-pesca', pt: '/pt/tabua-solunar-pesca', de: '/de/beisszeiten-angeln', fr: '/fr/table-solunaire-peche' },
  fogVisibility: { en: '/fog-visibility', es: '/es/niebla-y-visibilidad', pt: '/pt/neblina-e-visibilidade', de: '/de/nebel-sichtweite', fr: '/fr/brouillard-visibilite' },
  fossils: { en: '/fossils-near-me', es: '/es/fosiles-cerca-de-mi', pt: '/pt/fosseis-perto-de-mim', de: '/de/fossilien-in-der-naehe', fr: '/fr/fossiles-pres-de-chez-moi' },
  globalTemperature: { en: '/global-temperature', es: '/es/temperatura-global', pt: '/pt/temperatura-global', de: '/de/globale-temperatur', fr: '/fr/temperature-mondiale' },
  gravitationalWaves: { en: '/gravitational-waves', es: '/es/ondas-gravitacionales', pt: '/pt/ondas-gravitacionais', de: '/de/gravitationswellen', fr: '/fr/ondes-gravitationnelles' },
  greenlandMelt: { en: '/greenland-melt', es: '/es/deshielo-de-groenlandia', pt: '/pt/degelo-da-groenlandia', de: '/de/groenland-eisschmelze', fr: '/fr/fonte-du-groenland' },
  launches: { en: '/rocket-launch-schedule', es: '/es/lanzamientos-de-cohetes', pt: '/pt/lancamentos-de-foguetes', de: '/de/raketenstarts', fr: '/fr/lancements-de-fusees' },
  retrograde: { en: '/retrograde', es: '/es/planetas-retrogrados', pt: '/pt/planetas-retrogrados', de: '/de/ruecklaeufige-planeten', fr: '/fr/planetes-retrogrades' },
  ringOfFire: { en: '/ring-of-fire', es: '/es/cinturon-de-fuego-del-pacifico', pt: '/pt/circulo-de-fogo-do-pacifico', de: '/de/pazifischer-feuerring', fr: '/fr/ceinture-de-feu-du-pacifique' },
  seasons: { en: '/seasons', es: '/es/solsticios-y-equinoccios', pt: '/pt/solsticios-e-equinocios', de: '/de/sonnenwende-und-tagundnachtgleiche', fr: '/fr/solstices-et-equinoxes' },
  shadowLength: { en: '/shadow-length', es: '/es/longitud-de-la-sombra', pt: '/pt/comprimento-da-sombra', de: '/de/schattenlaenge', fr: '/fr/longueur-de-l-ombre' },
  skyTonight: { en: '/sky-tonight', es: '/es/cielo-esta-noche', pt: '/pt/ceu-esta-noite', de: '/de/sternenhimmel-heute', fr: '/fr/ciel-ce-soir' },
  skyChart: { en: '/sky-chart', es: '/es/mapa-estelar', pt: '/pt/mapa-celeste', de: '/de/sternkarte', fr: '/fr/carte-du-ciel' },
  stargazing: { en: '/stargazing-forecast', es: '/es/prevision-astronomica', pt: '/pt/previsao-astronomica', de: '/de/astrowetter', fr: '/fr/meteo-astronomique' },
  sunPath: { en: '/sun-path', es: '/es/trayectoria-del-sol', pt: '/pt/trajetoria-do-sol', de: '/de/sonnenverlauf', fr: '/fr/course-du-soleil' },
  solarCycle: { en: '/solar-cycle', es: '/es/ciclo-solar', pt: '/pt/ciclo-solar', de: '/de/sonnenzyklus', fr: '/fr/cycle-solaire' },
  starlink: { en: '/starlink', es: '/es/satelites-starlink', pt: '/pt/satelites-starlink', de: '/de/starlink-satelliten', fr: '/fr/satellites-starlink' },
  spaceJunk: { en: '/space-junk', es: '/es/basura-espacial', pt: '/pt/lixo-espacial', de: '/de/weltraumschrott', fr: '/fr/debris-spatiaux' },
  spacecraft: { en: '/spacecraft', es: '/es/donde-esta-la-voyager', pt: '/pt/onde-esta-a-voyager', de: '/de/wo-ist-voyager', fr: '/fr/ou-est-voyager' },
} satisfies Record<string, Paths>;

/** Same shape as a message file's `[locale].path`, for tables written against message files. */
export const pathsOf = (p: Paths): Record<Locale, { path: string }> => ({
  en: { path: p.en },
  es: { path: p.es },
  pt: { path: p.pt },
  de: { path: p.de },
  fr: { path: p.fr },
});

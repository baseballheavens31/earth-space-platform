/**
 * Translation batch t04: golden hour, exoplanets, fireballs, solunar times, fog, fossils, global temperature,
 * gravitational waves and Greenland melt in Spanish, Portuguese, German and French. Each shared table spreads one
 * of these lists after its "// translation batches" comment, so batches merge without conflicts.
 */
import type { Locale } from '../locales';
import { EXOPLANET_MESSAGES } from '../messages/exoplanets';
import { FIREBALL_MESSAGES } from '../messages/fireballs';
import { FISHING_MESSAGES } from '../messages/fishingTimes';
import { FOG_MESSAGES } from '../messages/fogVisibility';
import { FOSSIL_MESSAGES } from '../messages/fossils';
import { GLOBAL_TEMP_MESSAGES } from '../messages/globalTemperature';
import { GOLDEN_HOUR_MESSAGES } from '../messages/goldenHour';
import { GW_MESSAGES } from '../messages/gravitationalWaves';
import { GREENLAND_MESSAGES } from '../messages/greenlandMelt';

type Twin = Partial<Record<Locale, string>> & { en: string };
type Meta = { path: string; metaTitle: string; description: string };
type Lang = Exclude<Locale, 'en'>;
type HubPage = { to: string; title: string; text: string };

/** Message files whose `path`, `metaTitle` and `description` make the routes, and the menu and home-page words. */
const PAGES: { msgs: Record<Locale, Meta>; nav: Record<Lang, string>; hub: Record<Lang, { title: string; text: string }> }[] = [
  {
    msgs: GOLDEN_HOUR_MESSAGES,
    nav: { es: 'Hora dorada', pt: 'Hora dourada', de: 'Goldene Stunde', fr: 'Heure dorée' },
    hub: {
      es: { title: 'Hora dorada y hora azul', text: 'Cuándo es mejor la luz para hacer fotos, cuándo puede verse un arcoíris y cuánto mide tu sombra ahora.' },
      pt: { title: 'Hora dourada e hora azul', text: 'Quando a luz é melhor para fotos, quando dá para ver um arco-íris e o tamanho da sua sombra agora.' },
      de: { title: 'Goldene und blaue Stunde', text: 'Wann das Licht am besten für Fotos ist, wann ein Regenbogen möglich ist und wie lang Ihr Schatten gerade ist.' },
      fr: { title: 'Heure dorée et heure bleue', text: 'Quand la lumière est la meilleure pour la photo, quand un arc-en-ciel est possible et la longueur de votre ombre.' },
    },
  },
  {
    msgs: EXOPLANET_MESSAGES,
    nav: { es: 'Exoplanetas', pt: 'Exoplanetas', de: 'Exoplaneten', fr: 'Exoplanètes' },
    hub: {
      es: { title: 'Exoplanetas', text: 'Todos los planetas confirmados alrededor de otras estrellas: cuántos hay, los más cercanos y los que podrían ser rocosos.' },
      pt: { title: 'Exoplanetas', text: 'Todos os planetas confirmados em volta de outras estrelas: quantos são, os mais próximos e os que podem ser rochosos.' },
      de: { title: 'Exoplaneten', text: 'Alle bestätigten Planeten um andere Sterne: wie viele es gibt, die nächsten und die, die felsig sein könnten.' },
      fr: { title: 'Exoplanètes', text: 'Toutes les planètes confirmées autour d’autres étoiles : combien, les plus proches et celles qui pourraient être rocheuses.' },
    },
  },
  {
    msgs: FIREBALL_MESSAGES,
    nav: { es: 'Bólidos', pt: 'Bólidos', de: 'Feuerkugeln', fr: 'Bolides' },
    hub: {
      es: { title: 'Bólidos', text: 'Los grandes meteoros que estallan en la atmósfera, los más cercanos a ti y cuánta energía liberaron.' },
      pt: { title: 'Bólidos', text: 'Os grandes meteoros que explodem na atmosfera, os mais próximos de você e quanta energia liberaram.' },
      de: { title: 'Feuerkugeln', text: 'Große Meteore, die in der Atmosphäre explodieren, die nächsten zu Ihrem Ort und wie viel Energie sie freisetzten.' },
      fr: { title: 'Bolides', text: 'Les gros météores qui explosent dans l’atmosphère, les plus proches de chez vous et l’énergie libérée.' },
    },
  },
  {
    msgs: FISHING_MESSAGES,
    nav: { es: 'Tabla solunar', pt: 'Tábua solunar', de: 'Beißzeiten', fr: 'Table solunaire' },
    hub: {
      es: { title: 'Tabla solunar de pesca', text: 'Las mejores horas para pescar y cazar esta semana según la Luna, con el tiempo de cada día.' },
      pt: { title: 'Tábua solunar de pesca', text: 'Os melhores horários para pescar e caçar nesta semana segundo a Lua, com o tempo de cada dia.' },
      de: { title: 'Beißzeiten zum Angeln', text: 'Die besten Zeiten zum Angeln und Jagen diese Woche nach dem Mond, mit dem Wetter jedes Tages.' },
      fr: { title: 'Table solunaire de pêche', text: 'Les meilleures heures pour pêcher et chasser cette semaine selon la Lune, avec la météo de chaque jour.' },
    },
  },
  {
    msgs: FOG_MESSAGES,
    nav: { es: 'Niebla', pt: 'Neblina', de: 'Nebel', fr: 'Brouillard' },
    hub: {
      es: { title: 'Niebla y visibilidad', text: 'Cuánto se ve ahora y cuándo se espera niebla en los próximos dos días.' },
      pt: { title: 'Neblina e visibilidade', text: 'Até onde dá para ver agora e quando há previsão de neblina nos próximos dois dias.' },
      de: { title: 'Nebel und Sichtweite', text: 'Wie weit Sie gerade sehen und wann in den nächsten zwei Tagen Nebel erwartet wird.' },
      fr: { title: 'Brouillard et visibilité', text: 'Jusqu’où l’on voit maintenant et quand le brouillard est attendu dans les deux prochains jours.' },
    },
  },
  {
    msgs: FOSSIL_MESSAGES,
    nav: { es: 'Fósiles cerca de mí', pt: 'Fósseis perto de mim', de: 'Fossilien', fr: 'Fossiles' },
    hub: {
      es: { title: 'Fósiles cerca de mí', text: 'Los fósiles registrados a tu alrededor: qué vivió allí, de qué época y los hallazgos más cercanos.' },
      pt: { title: 'Fósseis perto de mim', text: 'Os fósseis registrados perto de você: o que viveu aí, de que época e os achados mais próximos.' },
      de: { title: 'Fossilien in der Nähe', text: 'Die Fossilfunde rund um Ihren Ort: was dort lebte, aus welcher Zeit und die nächsten Funde.' },
      fr: { title: 'Fossiles près de chez moi', text: 'Les fossiles recensés autour de chez vous : ce qui vivait là, à quelle époque et les plus proches.' },
    },
  },
  {
    msgs: GLOBAL_TEMP_MESSAGES,
    nav: { es: 'Temperatura global', pt: 'Temperatura global', de: 'Globale Temperatur', fr: 'Température mondiale' },
    hub: {
      es: { title: 'Temperatura global', text: 'Cuánto más cálido está el planeta este año que antes de la era industrial, mes a mes desde 1850.' },
      pt: { title: 'Temperatura global', text: 'Quanto o planeta está mais quente neste ano do que antes da era industrial, mês a mês desde 1850.' },
      de: { title: 'Globale Temperatur', text: 'Wie viel wärmer die Erde dieses Jahr ist als vor der Industrialisierung, Monat für Monat seit 1850.' },
      fr: { title: 'Température mondiale', text: 'De combien la planète est plus chaude cette année qu’avant l’ère industrielle, mois par mois depuis 1850.' },
    },
  },
  {
    msgs: GW_MESSAGES,
    nav: { es: 'Ondas gravitacionales', pt: 'Ondas gravitacionais', de: 'Gravitationswellen', fr: 'Ondes gravitationnelles' },
    hub: {
      es: { title: 'Ondas gravitacionales', text: 'Las últimas alertas de LIGO, Virgo y KAGRA sobre fusiones de agujeros negros y estrellas de neutrones.' },
      pt: { title: 'Ondas gravitacionais', text: 'Os últimos alertas do LIGO, Virgo e KAGRA sobre fusões de buracos negros e estrelas de nêutrons.' },
      de: { title: 'Gravitationswellen', text: 'Die neuesten Meldungen von LIGO, Virgo und KAGRA über verschmelzende Schwarze Löcher und Neutronensterne.' },
      fr: { title: 'Ondes gravitationnelles', text: 'Les dernières alertes de LIGO, Virgo et KAGRA sur les fusions de trous noirs et d’étoiles à neutrons.' },
    },
  },
  {
    msgs: GREENLAND_MESSAGES,
    nav: { es: 'Deshielo de Groenlandia', pt: 'Degelo da Groenlândia', de: 'Grönland-Eisschmelze', fr: 'Fonte du Groenland' },
    hub: {
      es: { title: 'Deshielo de Groenlandia', text: 'Qué parte del manto de hielo se derrite cada día este año, frente al récord de 2012 y la media.' },
      pt: { title: 'Degelo da Groenlândia', text: 'Quanto do manto de gelo derrete a cada dia neste ano, comparado com o recorde de 2012 e a média.' },
      de: { title: 'Grönland-Eisschmelze', text: 'Wie viel des Eisschilds dieses Jahr täglich schmilzt, im Vergleich zum Rekord 2012 und zum Mittel.' },
      fr: { title: 'Fonte du Groenland', text: 'La part de la calotte qui fond chaque jour cette année, comparée au record de 2012 et à la moyenne.' },
    },
  },
];

const LANGS: Lang[] = ['es', 'pt', 'de', 'fr'];

/** For twins.ts TWINS. */
export const T04_TWINS: Twin[] = PAGES.map(({ msgs }) => ({
  en: msgs.en.path,
  es: msgs.es.path,
  pt: msgs.pt.path,
  de: msgs.de.path,
  fr: msgs.fr.path,
}));

/** For simpleRoutes.ts PAGES: the English pages are already in routeMeta. */
export const T04_SIMPLE: [Record<Locale, Meta>, boolean][] = PAGES.map(({ msgs }) => [msgs, true]);

/** For common.ts chrome.nav, per language. */
export const T04_NAV = Object.fromEntries(
  LANGS.map((l) => [l, Object.fromEntries(PAGES.map(({ msgs, nav }) => [msgs[l].path, nav[l]]))]),
) as Record<Lang, Record<string, string>>;

/** For hub.ts pages (pt, de, fr) and the Spanish home page's list. */
export const T04_HUB = Object.fromEntries(LANGS.map((l) => [l, PAGES.map(({ msgs, hub }) => ({ to: msgs[l].path, ...hub[l] }))])) as Record<
  Lang,
  HubPage[]
>;

/** Every message object of the batch, for the leftover-English test. */
export const T04_MESSAGES: Record<string, Record<Locale, unknown>> = {
  goldenHour: GOLDEN_HOUR_MESSAGES,
  exoplanets: EXOPLANET_MESSAGES,
  fireballs: FIREBALL_MESSAGES,
  fishingTimes: FISHING_MESSAGES,
  fogVisibility: FOG_MESSAGES,
  fossils: FOSSIL_MESSAGES,
  globalTemperature: GLOBAL_TEMP_MESSAGES,
  gravitationalWaves: GW_MESSAGES,
  greenlandMelt: GREENLAND_MESSAGES,
};

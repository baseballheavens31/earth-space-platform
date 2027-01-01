/**
 * Translation batch t09: retrograde dates, shadow length, solstices and equinoxes, the Ring of Fire and rocket launches
 * in Spanish, Portuguese, German and French. Spread into the shared tables after their "translation batches" comment.
 */
import type { Locale } from '../locales';
import { BATCH_PATHS, pathsOf } from './batchPaths';

// Addresses only: the full message files (titles, descriptions, review wording) are in t09Messages.ts.
const LAUNCHES_MESSAGES = pathsOf(BATCH_PATHS.launches);
const RETROGRADE_MESSAGES = pathsOf(BATCH_PATHS.retrograde);
const RING_OF_FIRE_MESSAGES = pathsOf(BATCH_PATHS.ringOfFire);
const SEASONS_MESSAGES = pathsOf(BATCH_PATHS.seasons);
const SHADOW_LENGTH_MESSAGES = pathsOf(BATCH_PATHS.shadowLength);

const ALL: [string, Record<Locale, { path: string }>][] = [
  ['retrograde', RETROGRADE_MESSAGES],
  ['shadowLength', SHADOW_LENGTH_MESSAGES],
  ['seasons', SEASONS_MESSAGES],
  ['ringOfFire', RING_OF_FIRE_MESSAGES],
  ['launches', LAUNCHES_MESSAGES],
];

/** For twins.ts. */
export const T09_TWINS: (Partial<Record<Locale, string>> & { en: string })[] = ALL.map(([, m]) => ({
  en: m.en.path,
  es: m.es.path,
  pt: m.pt.path,
  de: m.de.path,
  fr: m.fr.path,
}));

type HubPage = { to: string; title: string; text: string };
/** Home page entries in each language (Spanish in EsHomePage, the others in hub.ts). */
export const T09_HUB: Record<Exclude<Locale, 'en'>, HubPage[]> = {
  es: [
    {
      to: RETROGRADE_MESSAGES.es.path,
      title: 'Planetas retrógrados',
      text: 'Cuándo está retrógrado cada planeta en los próximos dos años, y qué planetas lo estaban en cualquier fecha entre 1900 y 2100.',
    },
    {
      to: SHADOW_LENGTH_MESSAGES.es.path,
      title: 'Longitud de la sombra',
      text: 'Cuánto mide tu sombra ahora o a cualquier hora, y la altura de un árbol o un edificio por su sombra.',
    },
    {
      to: SEASONS_MESSAGES.es.path,
      title: 'Solsticios y equinoccios',
      text: 'Cuándo cambian las estaciones, al minuto en tu zona horaria, y cuánto dura el día donde estás.',
    },
    {
      to: RING_OF_FIRE_MESSAGES.es.path,
      title: 'Cinturón de Fuego del Pacífico',
      text: 'Los sismos de este mes y los volcanes activos esta semana alrededor del Pacífico, arco por arco.',
    },
    {
      to: LAUNCHES_MESSAGES.es.path,
      title: 'Lanzamientos de cohetes',
      text: 'Los próximos lanzamientos del mundo con cuenta atrás, y cuáles puedes ver desde tu lugar.',
    },
  ],
  pt: [
    {
      to: RETROGRADE_MESSAGES.pt.path,
      title: 'Planetas retrógrados',
      text: 'Quando cada planeta fica retrógrado nos próximos dois anos, e quais estavam retrógrados em qualquer data entre 1900 e 2100.',
    },
    {
      to: SHADOW_LENGTH_MESSAGES.pt.path,
      title: 'Comprimento da sombra',
      text: 'O tamanho da sua sombra agora ou a qualquer hora, e a altura de uma árvore ou de um prédio pela sombra.',
    },
    {
      to: SEASONS_MESSAGES.pt.path,
      title: 'Solstícios e equinócios',
      text: 'Quando as estações mudam, ao minuto no seu fuso horário, e quanto dura o dia onde você está.',
    },
    {
      to: RING_OF_FIRE_MESSAGES.pt.path,
      title: 'Círculo de Fogo do Pacífico',
      text: 'Os terremotos deste mês e os vulcões ativos nesta semana em volta do Pacífico, arco por arco.',
    },
    {
      to: LAUNCHES_MESSAGES.pt.path,
      title: 'Lançamentos de foguetes',
      text: 'Os próximos lançamentos do mundo com contagem regressiva, e quais você pode ver do seu local.',
    },
  ],
  de: [
    {
      to: RETROGRADE_MESSAGES.de.path,
      title: 'Rückläufige Planeten',
      text: 'Wann jeder Planet in den nächsten zwei Jahren rückläufig ist, und welche es an einem beliebigen Datum zwischen 1900 und 2100 waren.',
    },
    {
      to: SHADOW_LENGTH_MESSAGES.de.path,
      title: 'Schattenlänge',
      text: 'Wie lang Ihr Schatten jetzt oder zu jeder Uhrzeit ist, und wie hoch ein Baum oder Haus nach seinem Schatten ist.',
    },
    {
      to: SEASONS_MESSAGES.de.path,
      title: 'Sonnenwende und Tagundnachtgleiche',
      text: 'Wann die Jahreszeiten wechseln, minutengenau in Ihrer Zeitzone, und wie lang der Tag an Ihrem Ort ist.',
    },
    {
      to: RING_OF_FIRE_MESSAGES.de.path,
      title: 'Pazifischer Feuerring',
      text: 'Die Erdbeben dieses Monats und die aktiven Vulkane dieser Woche rund um den Pazifik, Bogen für Bogen.',
    },
    {
      to: LAUNCHES_MESSAGES.de.path,
      title: 'Raketenstarts',
      text: 'Die nächsten Starts weltweit mit Countdown, und welche Sie von Ihrem Ort aus sehen können.',
    },
  ],
  fr: [
    {
      to: RETROGRADE_MESSAGES.fr.path,
      title: 'Planètes rétrogrades',
      text: 'Quand chaque planète est rétrograde ces deux prochaines années, et lesquelles l’étaient à n’importe quelle date de 1900 à 2100.',
    },
    {
      to: SHADOW_LENGTH_MESSAGES.fr.path,
      title: 'Longueur de l’ombre',
      text: 'La longueur de votre ombre maintenant ou à toute heure, et la hauteur d’un arbre ou d’un bâtiment d’après son ombre.',
    },
    {
      to: SEASONS_MESSAGES.fr.path,
      title: 'Solstices et équinoxes',
      text: 'Quand les saisons changent, à la minute dans votre fuseau horaire, et combien de temps dure le jour chez vous.',
    },
    {
      to: RING_OF_FIRE_MESSAGES.fr.path,
      title: 'Ceinture de feu du Pacifique',
      text: 'Les séismes du mois et les volcans actifs cette semaine autour du Pacifique, arc par arc.',
    },
    {
      to: LAUNCHES_MESSAGES.fr.path,
      title: 'Lancements de fusées',
      text: 'Les prochains lancements dans le monde avec compte à rebours, et ceux que vous pouvez voir de chez vous.',
    },
  ],
};

/** Menu labels (common.ts chrome.nav), short like the others. */
export const T09_NAV: Record<Exclude<Locale, 'en'>, Record<string, string>> = {
  es: {
    [RETROGRADE_MESSAGES.es.path]: 'Planetas retrógrados',
    [SHADOW_LENGTH_MESSAGES.es.path]: 'Sombra',
    [SEASONS_MESSAGES.es.path]: 'Solsticios',
    [RING_OF_FIRE_MESSAGES.es.path]: 'Cinturón de Fuego',
    [LAUNCHES_MESSAGES.es.path]: 'Lanzamientos',
  },
  pt: {
    [RETROGRADE_MESSAGES.pt.path]: 'Planetas retrógrados',
    [SHADOW_LENGTH_MESSAGES.pt.path]: 'Sombra',
    [SEASONS_MESSAGES.pt.path]: 'Solstícios',
    [RING_OF_FIRE_MESSAGES.pt.path]: 'Círculo de Fogo',
    [LAUNCHES_MESSAGES.pt.path]: 'Lançamentos',
  },
  de: {
    [RETROGRADE_MESSAGES.de.path]: 'Rückläufige Planeten',
    [SHADOW_LENGTH_MESSAGES.de.path]: 'Schattenlänge',
    [SEASONS_MESSAGES.de.path]: 'Sonnenwende',
    [RING_OF_FIRE_MESSAGES.de.path]: 'Feuerring',
    [LAUNCHES_MESSAGES.de.path]: 'Raketenstarts',
  },
  fr: {
    [RETROGRADE_MESSAGES.fr.path]: 'Planètes rétrogrades',
    [SHADOW_LENGTH_MESSAGES.fr.path]: 'Ombre',
    [SEASONS_MESSAGES.fr.path]: 'Solstices',
    [RING_OF_FIRE_MESSAGES.fr.path]: 'Ceinture de feu',
    [LAUNCHES_MESSAGES.fr.path]: 'Lancements',
  },
};

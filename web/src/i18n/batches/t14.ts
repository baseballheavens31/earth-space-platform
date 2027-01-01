/**
 * Translation batch t14: pages that had no twin because most English-only pages carry US-only data (reviewed
 * 1 Jan 2027, docs/translations.md). This batch adds "How many people are in space right now?" in Spanish,
 * Portuguese, German and French. Plain data only (no message files), because the shared tables that spread these
 * are part of every page's download.
 */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';

type Twin = Partial<Record<Locale, string>> & { en: string };
type Intl4 = 'es' | 'pt' | 'de' | 'fr';
type Card = { to: string; title: string; text: string };

export const T14_TWINS: Twin[] = [
  {
    en: '/people-in-space',
    es: '/es/cuantas-personas-hay-en-el-espacio',
    pt: '/pt/quantas-pessoas-estao-no-espaco',
    de: '/de/wie-viele-menschen-sind-im-weltall',
    fr: '/fr/combien-de-personnes-dans-l-espace',
  },
];

/** Short menu labels for the translated header menu. */
export const T14_NAV: Record<Intl4, Record<string, string>> = {
  es: { '/es/cuantas-personas-hay-en-el-espacio': 'Personas en el espacio' },
  pt: { '/pt/quantas-pessoas-estao-no-espaco': 'Pessoas no espaço' },
  de: { '/de/wie-viele-menschen-sind-im-weltall': 'Menschen im All' },
  fr: { '/fr/combien-de-personnes-dans-l-espace': 'Personnes dans l’espace' },
};

/** Cards on each language's home page. */
export const T14_CARDS: Record<Intl4, Card[]> = {
  es: [
    {
      to: '/es/cuantas-personas-hay-en-el-espacio',
      title: '¿Cuántas personas hay en el espacio?',
      text: 'Quién está en órbita ahora, en qué estación y desde cuándo, y el próximo vuelo tripulado.',
    },
  ],
  pt: [
    {
      to: '/pt/quantas-pessoas-estao-no-espaco',
      title: 'Quantas pessoas estão no espaço?',
      text: 'Quem está em órbita agora, em qual estação e desde quando, e o próximo voo tripulado.',
    },
  ],
  de: [
    {
      to: '/de/wie-viele-menschen-sind-im-weltall',
      title: 'Wie viele Menschen sind im All?',
      text: 'Wer gerade im Orbit ist, auf welcher Station und seit wann, und der nächste bemannte Start.',
    },
  ],
  fr: [
    {
      to: '/fr/combien-de-personnes-dans-l-espace',
      title: 'Combien de personnes dans l’espace ?',
      text: 'Qui est en orbite en ce moment, sur quelle station et depuis quand, et le prochain vol habité.',
    },
  ],
};

/** The pages' questions in each language (English ones are in lib/faqs). */
export const T14_FAQS: Record<string, Faq[]> = {
  '/es/cuantas-personas-hay-en-el-espacio': [
    {
      q: '¿Cuántas personas hay en el espacio ahora mismo?',
      a: 'El número y los nombres al principio de esta página salen de las listas de tripulación actuales de la Estación Espacial Internacional, de la estación china Tiangong y de cualquier otro vuelo tripulado. Normalmente hay unas 10, en las dos estaciones, y más durante los relevos de tripulación; el récord es de 19 a la vez, en septiembre de 2024.',
    },
    {
      q: '¿Cuánto tiempo pasan los astronautas en la ISS?',
      a: 'Normalmente unos seis meses, a veces hasta un año. El récord del vuelo espacial más largo es de 437 días, de Valeri Poliakov en la estación Mir en 1994 y 1995.',
    },
  ],
  '/pt/quantas-pessoas-estao-no-espaco': [
    {
      q: 'Quantas pessoas estão no espaço agora?',
      a: 'O número e os nomes no topo desta página vêm das listas de tripulação atuais da Estação Espacial Internacional, da estação chinesa Tiangong e de qualquer outro voo tripulado. Normalmente há cerca de 10, nas duas estações, e mais durante as trocas de tripulação; o recorde é de 19 ao mesmo tempo, em setembro de 2024.',
    },
    {
      q: 'Quanto tempo os astronautas ficam na ISS?',
      a: 'Normalmente cerca de seis meses, às vezes até um ano. O recorde de voo espacial mais longo é de 437 dias, de Valeri Polyakov na estação Mir, em 1994 e 1995.',
    },
  ],
  '/de/wie-viele-menschen-sind-im-weltall': [
    {
      q: 'Wie viele Menschen sind gerade im Weltall?',
      a: 'Zahl und Namen oben auf dieser Seite stammen aus den aktuellen Crewlisten der Internationalen Raumstation, der chinesischen Station Tiangong und jedes anderen bemannten Flugs. Meist sind es etwa 10 auf den beiden Stationen, beim Crewwechsel mehr; der Rekord liegt bei 19 gleichzeitig, im September 2024.',
    },
    {
      q: 'Wie lange bleiben Astronauten auf der ISS?',
      a: 'Meist etwa sechs Monate, manchmal bis zu einem Jahr. Den Rekord für den längsten einzelnen Raumflug hält Waleri Poljakow mit 437 Tagen auf der Mir in den Jahren 1994 und 1995.',
    },
  ],
  '/fr/combien-de-personnes-dans-l-espace': [
    {
      q: 'Combien de personnes sont dans l’espace en ce moment ?',
      a: 'Le nombre et les noms en haut de cette page viennent des listes d’équipage actuelles de la Station spatiale internationale, de la station chinoise Tiangong et de tout autre vol habité. Il y en a en général une dizaine sur les deux stations, davantage lors des relèves d’équipage ; le record est de 19 en même temps, en septembre 2024.',
    },
    {
      q: 'Combien de temps les astronautes restent-ils sur l’ISS ?',
      a: 'En général environ six mois, parfois jusqu’à un an. Le record du plus long vol spatial est de 437 jours, établi par Valeri Poliakov sur Mir en 1994 et 1995.',
    },
  ],
};

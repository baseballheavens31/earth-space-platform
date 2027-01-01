/**
 * Translation batch t07: seven sky and space pages in Spanish, Portuguese, German and French.
 * Plain addresses only, so the shared tables that every page loads stay light; `t07.test.ts` checks they match the
 * `path` of each page's message file. Spread into TWINS (twins.ts) and App.tsx's ROUTES after "translation batches".
 */
import type { Locale } from '../locales';

export const T07_TWINS: Record<Locale, string>[] = [
  {
    en: '/moon-phase-on-my-birthday',
    es: '/es/fase-lunar-de-mi-cumpleanos',
    pt: '/pt/fase-da-lua-no-dia-que-nasci',
    de: '/de/mondphase-geburtstag',
    fr: '/fr/phase-de-la-lune-a-ma-naissance',
  },
  {
    en: '/night-sky-on-my-birthday',
    es: '/es/cielo-el-dia-que-naci',
    pt: '/pt/ceu-do-dia-que-nasci',
    de: '/de/sternenhimmel-geburtstag',
    fr: '/fr/ciel-de-ma-naissance',
  },
  {
    en: '/nearest-stars',
    es: '/es/estrellas-mas-cercanas',
    pt: '/pt/estrelas-mais-proximas',
    de: '/de/naechste-sterne',
    fr: '/fr/etoiles-les-plus-proches',
  },
  {
    en: '/night-sky',
    es: '/es/cielo-nocturno-este-mes',
    pt: '/pt/ceu-noturno-este-mes',
    de: '/de/sternenhimmel-diesen-monat',
    fr: '/fr/ciel-du-mois',
  },
  {
    en: '/past-eclipses',
    es: '/es/eclipses-pasados',
    pt: '/pt/eclipses-passados',
    de: '/de/vergangene-finsternisse',
    fr: '/fr/eclipses-passees',
  },
  {
    en: '/planet-conjunctions',
    es: '/es/conjunciones-planetarias',
    pt: '/pt/conjuncoes-planetarias',
    de: '/de/planetenkonjunktionen',
    fr: '/fr/conjonctions-planetaires',
  },
  { en: '/ozone-layer', es: '/es/capa-de-ozono', pt: '/pt/camada-de-ozonio', de: '/de/ozonloch', fr: '/fr/couche-d-ozone' },
];

/** Menu labels for these pages in each language (spread into COMMON_MESSAGES' chrome.nav). */
export const T07_NAV: Record<Exclude<Locale, 'en'>, Record<string, string>> = {
  es: {
    '/es/fase-lunar-de-mi-cumpleanos': 'Luna de tu cumpleaños',
    '/es/cielo-el-dia-que-naci': 'Cielo de tu cumpleaños',
    '/es/estrellas-mas-cercanas': 'Estrellas cercanas',
    '/es/cielo-nocturno-este-mes': 'Cielo del mes',
    '/es/eclipses-pasados': 'Eclipses pasados',
    '/es/conjunciones-planetarias': 'Conjunciones',
    '/es/capa-de-ozono': 'Capa de ozono',
  },
  pt: {
    '/pt/fase-da-lua-no-dia-que-nasci': 'Lua do aniversário',
    '/pt/ceu-do-dia-que-nasci': 'Céu do aniversário',
    '/pt/estrelas-mais-proximas': 'Estrelas próximas',
    '/pt/ceu-noturno-este-mes': 'Céu do mês',
    '/pt/eclipses-passados': 'Eclipses passados',
    '/pt/conjuncoes-planetarias': 'Conjunções',
    '/pt/camada-de-ozonio': 'Camada de ozônio',
  },
  de: {
    '/de/mondphase-geburtstag': 'Mond am Geburtstag',
    '/de/sternenhimmel-geburtstag': 'Himmel am Geburtstag',
    '/de/naechste-sterne': 'Nächste Sterne',
    '/de/sternenhimmel-diesen-monat': 'Himmel im Monat',
    '/de/vergangene-finsternisse': 'Vergangene Finsternisse',
    '/de/planetenkonjunktionen': 'Konjunktionen',
    '/de/ozonloch': 'Ozonloch',
  },
  fr: {
    '/fr/phase-de-la-lune-a-ma-naissance': 'Lune de naissance',
    '/fr/ciel-de-ma-naissance': 'Ciel de naissance',
    '/fr/etoiles-les-plus-proches': 'Étoiles proches',
    '/fr/ciel-du-mois': 'Ciel du mois',
    '/fr/eclipses-passees': 'Éclipses passées',
    '/fr/conjonctions-planetaires': 'Conjonctions',
    '/fr/couche-d-ozone': 'Couche d’ozone',
  },
};

type Card = { to: string; title: string; text: string };

/** Cards for each language's home page (spread into hub.ts and EsHomePage's lists). */
export const T07_HOME: Record<Exclude<Locale, 'en'>, Card[]> = {
  es: [
    {
      to: '/es/cielo-nocturno-este-mes',
      title: 'Cielo nocturno este mes',
      text: 'Los planetas al anochecer y antes del amanecer, las fases de la Luna y las fechas del mes desde tu lugar.',
    },
    {
      to: '/es/conjunciones-planetarias',
      title: 'Conjunciones planetarias',
      text: 'Cuándo se ven juntos dos planetas, o la Luna y un planeta, y hacia dónde mirar.',
    },
    {
      to: '/es/estrellas-mas-cercanas',
      title: 'Las estrellas más cercanas',
      text: 'Los 27 sistemas estelares a menos de 13 años luz y cuáles puedes ver sin telescopio.',
    },
    {
      to: '/es/eclipses-pasados',
      title: 'Eclipses pasados',
      text: 'Todos los eclipses de Sol y de Luna vistos desde tu ciudad desde 1950, con la hora local.',
    },
    {
      to: '/es/fase-lunar-de-mi-cumpleanos',
      title: 'La Luna de tu cumpleaños',
      text: 'La fase de la Luna el día que naciste y en tus próximos cumpleaños.',
    },
    {
      to: '/es/cielo-el-dia-que-naci',
      title: 'El cielo el día que naciste',
      text: 'La Luna, los planetas y las constelaciones de cualquier noche entre 1800 y 2100.',
    },
    {
      to: '/es/capa-de-ozono',
      title: 'Agujero de la capa de ozono',
      text: 'El tamaño del agujero de ozono antártico cada año desde 1979 y cómo se recupera.',
    },
  ],
  pt: [
    {
      to: '/pt/ceu-noturno-este-mes',
      title: 'Céu noturno este mês',
      text: 'Os planetas ao anoitecer e antes do amanhecer, as fases da Lua e as datas do mês do seu lugar.',
    },
    {
      to: '/pt/conjuncoes-planetarias',
      title: 'Conjunções planetárias',
      text: 'Quando dois planetas, ou a Lua e um planeta, aparecem juntos e para onde olhar.',
    },
    {
      to: '/pt/estrelas-mais-proximas',
      title: 'As estrelas mais próximas',
      text: 'Os 27 sistemas estelares a menos de 13 anos-luz e quais dá para ver sem telescópio.',
    },
    {
      to: '/pt/eclipses-passados',
      title: 'Eclipses passados',
      text: 'Todos os eclipses solares e lunares vistos da sua cidade desde 1950, com o horário local.',
    },
    {
      to: '/pt/fase-da-lua-no-dia-que-nasci',
      title: 'A Lua do seu aniversário',
      text: 'A fase da Lua no dia em que você nasceu e nos seus próximos aniversários.',
    },
    {
      to: '/pt/ceu-do-dia-que-nasci',
      title: 'O céu do dia que você nasceu',
      text: 'A Lua, os planetas e as constelações de qualquer noite entre 1800 e 2100.',
    },
    {
      to: '/pt/camada-de-ozonio',
      title: 'Buraco na camada de ozônio',
      text: 'O tamanho do buraco de ozônio da Antártida a cada ano desde 1979 e como ele se recupera.',
    },
  ],
  de: [
    {
      to: '/de/sternenhimmel-diesen-monat',
      title: 'Sternenhimmel diesen Monat',
      text: 'Planeten am Abend und vor der Morgendämmerung, Mondphasen und die Termine des Monats an Ihrem Ort.',
    },
    {
      to: '/de/planetenkonjunktionen',
      title: 'Planetenkonjunktionen',
      text: 'Wann zwei Planeten oder Mond und Planet eng beieinanderstehen und wohin Sie schauen.',
    },
    {
      to: '/de/naechste-sterne',
      title: 'Die nächsten Sterne',
      text: 'Die 27 Sternsysteme im Umkreis von 13 Lichtjahren und welche ohne Teleskop zu sehen sind.',
    },
    {
      to: '/de/vergangene-finsternisse',
      title: 'Vergangene Finsternisse',
      text: 'Jede Sonnen- und Mondfinsternis, die seit 1950 an Ihrem Ort zu sehen war, mit Ortszeit.',
    },
    {
      to: '/de/mondphase-geburtstag',
      title: 'Mondphase am Geburtstag',
      text: 'Die Mondphase am Tag Ihrer Geburt und an Ihren nächsten Geburtstagen.',
    },
    {
      to: '/de/sternenhimmel-geburtstag',
      title: 'Sternenhimmel am Geburtstag',
      text: 'Mond, Planeten und Sternbilder in jeder Nacht von 1800 bis 2100.',
    },
    {
      to: '/de/ozonloch',
      title: 'Ozonloch',
      text: 'Die Größe des Ozonlochs über der Antarktis jedes Jahr seit 1979 und wie es sich erholt.',
    },
  ],
  fr: [
    {
      to: '/fr/ciel-du-mois',
      title: 'Le ciel du mois',
      text: 'Les planètes le soir et avant l’aube, les phases de la Lune et les dates du mois depuis chez vous.',
    },
    {
      to: '/fr/conjonctions-planetaires',
      title: 'Conjonctions planétaires',
      text: 'Quand deux planètes, ou la Lune et une planète, se rapprochent, et où regarder.',
    },
    {
      to: '/fr/etoiles-les-plus-proches',
      title: 'Les étoiles les plus proches',
      text: 'Les 27 systèmes stellaires à moins de 13 années-lumière et ceux visibles sans télescope.',
    },
    {
      to: '/fr/eclipses-passees',
      title: 'Éclipses passées',
      text: 'Toutes les éclipses de Soleil et de Lune vues depuis votre ville depuis 1950, à l’heure locale.',
    },
    {
      to: '/fr/phase-de-la-lune-a-ma-naissance',
      title: 'La Lune de votre naissance',
      text: 'La phase de la Lune le jour de votre naissance et à vos prochains anniversaires.',
    },
    {
      to: '/fr/ciel-de-ma-naissance',
      title: 'Le ciel de votre naissance',
      text: 'La Lune, les planètes et les constellations de n’importe quelle nuit entre 1800 et 2100.',
    },
    {
      to: '/fr/couche-d-ozone',
      title: 'Trou dans la couche d’ozone',
      text: 'La taille du trou d’ozone antarctique chaque année depuis 1979 et sa lente reconstitution.',
    },
  ],
};

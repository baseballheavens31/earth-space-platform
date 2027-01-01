/**
 * Translation batch t11: which pages it adds, their menu labels and their entries on each language's home page.
 * Plain data, so the shared tables (twins.ts, common.ts, hub.ts, the Spanish home page, App.tsx) can spread it in
 * without pulling in the pages' text. Search titles and descriptions come from each page's message file
 * (t11Routes.ts).
 */
type Twin = { en: string; es?: string; pt?: string; de?: string; fr?: string };
type Other = 'es' | 'pt' | 'de' | 'fr';

export const T11_TWINS: Twin[] = [
  { en: '/sun-today', es: '/es/el-sol-hoy', pt: '/pt/o-sol-hoje', de: '/de/sonne-heute', fr: '/fr/le-soleil-aujourdhui' },
  {
    en: '/sunrise-on-other-planets',
    es: '/es/amanecer-en-otros-planetas',
    pt: '/pt/nascer-do-sol-em-outros-planetas',
    de: '/de/sonnenaufgang-auf-anderen-planeten',
    fr: '/fr/lever-de-soleil-sur-d-autres-planetes',
  },
  {
    en: '/telescope-calculator',
    es: '/es/calculadora-telescopio',
    pt: '/pt/calculadora-de-telescopio',
    de: '/de/teleskop-rechner',
    fr: '/fr/calculateur-telescope',
  },
  {
    en: '/volcano-vei',
    es: '/es/indice-de-explosividad-volcanica',
    pt: '/pt/indice-de-explosividade-vulcanica',
    de: '/de/vulkanexplosivitaetsindex',
    fr: '/fr/indice-d-explosivite-volcanique',
  },
  { en: '/tectonic-plates', es: '/es/placas-tectonicas', pt: '/pt/placas-tectonicas', de: '/de/tektonische-platten', fr: '/fr/plaques-tectoniques' },
  { en: '/uv-index', es: '/es/indice-uv', pt: '/pt/indice-uv', de: '/de/uv-index', fr: '/fr/indice-uv' },
  { en: '/tsunamis', es: '/es/tsunamis', pt: '/pt/tsunamis', de: '/de/tsunami', fr: '/fr/tsunamis' },
];

/** Menu labels (common.chrome.nav), by language. */
export const T11_NAV: Record<Other, Record<string, string>> = {
  es: {
    '/es/el-sol-hoy': 'El Sol hoy',
    '/es/amanecer-en-otros-planetas': 'Amanecer en otros planetas',
    '/es/calculadora-telescopio': 'Calculadora de telescopio',
    '/es/indice-de-explosividad-volcanica': 'Tamaño de las erupciones',
    '/es/placas-tectonicas': 'Placas tectónicas',
    '/es/indice-uv': 'Índice UV',
    '/es/tsunamis': 'Tsunamis',
  },
  pt: {
    '/pt/o-sol-hoje': 'O Sol hoje',
    '/pt/nascer-do-sol-em-outros-planetas': 'Nascer do sol em outros planetas',
    '/pt/calculadora-de-telescopio': 'Calculadora de telescópio',
    '/pt/indice-de-explosividade-vulcanica': 'Tamanho das erupções',
    '/pt/placas-tectonicas': 'Placas tectônicas',
    '/pt/indice-uv': 'Índice UV',
    '/pt/tsunamis': 'Tsunamis',
  },
  de: {
    '/de/sonne-heute': 'Die Sonne heute',
    '/de/sonnenaufgang-auf-anderen-planeten': 'Sonnenaufgang auf anderen Planeten',
    '/de/teleskop-rechner': 'Teleskop-Rechner',
    '/de/vulkanexplosivitaetsindex': 'Vulkanausbrüche (VEI)',
    '/de/tektonische-platten': 'Tektonische Platten',
    '/de/uv-index': 'UV-Index',
    '/de/tsunami': 'Tsunamis',
  },
  fr: {
    '/fr/le-soleil-aujourdhui': 'Le Soleil aujourd’hui',
    '/fr/lever-de-soleil-sur-d-autres-planetes': 'Lever de soleil sur d’autres planètes',
    '/fr/calculateur-telescope': 'Calculateur de télescope',
    '/fr/indice-d-explosivite-volcanique': 'Taille des éruptions (VEI)',
    '/fr/plaques-tectoniques': 'Plaques tectoniques',
    '/fr/indice-uv': 'Indice UV',
    '/fr/tsunamis': 'Tsunamis',
  },
};

type HomeEntry = { to: string; title: string; text: string };

/** Entries on each language's home page (hub.ts for pt, de, fr; the hand-written Spanish home page). */
export const T11_HOME: Record<Other, HomeEntry[]> = {
  es: [
    { to: '/es/el-sol-hoy', title: 'El Sol hoy', text: 'El Sol ahora mismo en seis colores ultravioleta del satélite GOES, y las fulguraciones de la semana.' },
    { to: '/es/indice-uv', title: 'Índice UV', text: 'La radiación ultravioleta hora a hora y durante la semana, y cuánto tarda tu piel en quemarse.' },
    { to: '/es/tsunamis', title: 'Tsunamis', text: 'Alertas vigentes, si los grandes terremotos de la semana causaron un tsunami y qué hacer en la costa.' },
    { to: '/es/placas-tectonicas', title: 'Placas tectónicas', text: 'El mapa de las 52 placas, cómo se encuentran, a qué velocidad y la placa sobre la que estás.' },
    { to: '/es/indice-de-explosividad-volcanica', title: 'Tamaño de las erupciones', text: 'La escala IEV de 0 a 8, una calculadora y erupciones famosas comparadas.' },
    { to: '/es/calculadora-telescopio', title: 'Calculadora de telescopio', text: 'Aumentos, campo de visión y límites de tu telescopio con cada ocular.' },
    { to: '/es/amanecer-en-otros-planetas', title: 'Amanecer en otros planetas', text: 'Cómo se vería el Sol al salir desde cada planeta y de qué color sería el cielo.' },
  ],
  pt: [
    { to: '/pt/o-sol-hoje', title: 'O Sol hoje', text: 'O Sol agora em seis cores de ultravioleta do satélite GOES, e as explosões solares da semana.' },
    { to: '/pt/indice-uv', title: 'Índice UV', text: 'A radiação ultravioleta hora a hora e ao longo da semana, e em quanto tempo a sua pele queima.' },
    { to: '/pt/tsunamis', title: 'Tsunamis', text: 'Alertas em vigor, se os grandes terremotos da semana causaram tsunami e o que fazer no litoral.' },
    { to: '/pt/placas-tectonicas', title: 'Placas tectônicas', text: 'O mapa das 52 placas, como se encontram, a que velocidade e a placa em que você está.' },
    { to: '/pt/indice-de-explosividade-vulcanica', title: 'Tamanho das erupções', text: 'A escala IEV de 0 a 8, uma calculadora e erupções famosas comparadas.' },
    { to: '/pt/calculadora-de-telescopio', title: 'Calculadora de telescópio', text: 'Aumento, campo de visão e limites do seu telescópio com cada ocular.' },
    { to: '/pt/nascer-do-sol-em-outros-planetas', title: 'Nascer do sol em outros planetas', text: 'Como o Sol nasceria visto de cada planeta e de que cor seria o céu.' },
  ],
  de: [
    { to: '/de/sonne-heute', title: 'Die Sonne heute', text: 'Die Sonne jetzt in sechs UV-Farben vom Satelliten GOES, und die Flares der Woche.' },
    { to: '/de/uv-index', title: 'UV-Index', text: 'Die UV-Strahlung Stunde für Stunde und über die Woche, und wie lange bis zum Sonnenbrand.' },
    { to: '/de/tsunami', title: 'Tsunamis', text: 'Geltende Warnungen, ob die starken Beben der Woche einen Tsunami auslösten, und was an der Küste zu tun ist.' },
    { to: '/de/tektonische-platten', title: 'Tektonische Platten', text: 'Die Karte der 52 Platten, wie sie aufeinandertreffen, wie schnell, und Ihre Platte.' },
    { to: '/de/vulkanexplosivitaetsindex', title: 'Vulkanexplosivitätsindex', text: 'Die VEI-Skala von 0 bis 8, ein Rechner und berühmte Ausbrüche im Vergleich.' },
    { to: '/de/teleskop-rechner', title: 'Teleskop-Rechner', text: 'Vergrößerung, Gesichtsfeld und Grenzen Ihres Teleskops mit jedem Okular.' },
    { to: '/de/sonnenaufgang-auf-anderen-planeten', title: 'Sonnenaufgang auf anderen Planeten', text: 'Wie die Sonne auf jedem Planeten aufginge und welche Farbe der Himmel hätte.' },
  ],
  fr: [
    { to: '/fr/le-soleil-aujourdhui', title: 'Le Soleil aujourd’hui', text: 'Le Soleil en ce moment dans six couleurs d’ultraviolet du satellite GOES, et les éruptions de la semaine.' },
    { to: '/fr/indice-uv', title: 'Indice UV', text: 'Le rayonnement ultraviolet heure par heure et sur la semaine, et au bout de combien de temps la peau brûle.' },
    { to: '/fr/tsunamis', title: 'Tsunamis', text: 'Les alertes en vigueur, si les forts séismes de la semaine ont causé un tsunami et quoi faire sur la côte.' },
    { to: '/fr/plaques-tectoniques', title: 'Plaques tectoniques', text: 'La carte des 52 plaques, leurs frontières, leur vitesse et la plaque sous vos pieds.' },
    { to: '/fr/indice-d-explosivite-volcanique', title: 'Indice d’explosivité volcanique', text: 'L’échelle VEI de 0 à 8, un calculateur et des éruptions célèbres comparées.' },
    { to: '/fr/calculateur-telescope', title: 'Calculateur de télescope', text: 'Grossissement, champ et limites de votre télescope avec chaque oculaire.' },
    { to: '/fr/lever-de-soleil-sur-d-autres-planetes', title: 'Lever de soleil sur d’autres planètes', text: 'Comment le Soleil se lèverait sur chaque planète et de quelle couleur serait le ciel.' },
  ],
};

/** Router entries for the translated addresses: each one shows its English page's component. */
export function batchRoutes<T>(twins: Twin[], routes: [string, T][]): [string, T][] {
  return twins.flatMap((t) => {
    const page = routes.find(([p]) => `/${p}` === t.en)?.[1];
    if (!page) return [];
    return (['es', 'pt', 'de', 'fr'] as const).flatMap((l) => (t[l] ? ([[t[l]!.slice(1), page]] as [string, T][]) : []));
  });
}

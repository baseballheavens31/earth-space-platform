/**
 * Translation batch t01: addresses, menu labels and home-page entries of the pages it translates.
 * Light on purpose (text only, no page messages): the shared tables (twins, menu, home pages) import it.
 * Page text lives in web/src/i18n/messages/<page>.ts; routes in t01Routes.tsx; search titles in t01Pages.ts.
 */
type L = 'es' | 'pt' | 'de' | 'fr';
type Twin = { en: string } & Record<L, string>;

/** English address → its four translations. Listed only when all four are complete. */
export const T01_TWINS: Twin[] = [
  {
    en: '/asteroid-impact-calculator',
    es: '/es/simulador-impacto-asteroide',
    pt: '/pt/simulador-impacto-asteroide',
    de: '/de/asteroideneinschlag-rechner',
    fr: '/fr/simulateur-impact-asteroide',
  },
  {
    en: '/astrophotography-calculator',
    es: '/es/regla-500-astrofotografia',
    pt: '/pt/regra-dos-500-astrofotografia',
    de: '/de/500er-regel-astrofotografie',
    fr: '/fr/regle-des-500-astrophoto',
  },
  {
    en: '/barometric-pressure',
    es: '/es/presion-atmosferica',
    pt: '/pt/pressao-atmosferica',
    de: '/de/luftdruck',
    fr: '/fr/pression-atmospherique',
  },
  {
    en: '/bright-satellites',
    es: '/es/satelites-visibles-esta-noche',
    pt: '/pt/satelites-visiveis-hoje',
    de: '/de/satelliten-sichtbar-heute',
    fr: '/fr/satellites-visibles-ce-soir',
  },
  {
    en: '/brightest-stars',
    es: '/es/estrellas-mas-brillantes',
    pt: '/pt/estrelas-mais-brilhantes',
    de: '/de/hellste-sterne',
    fr: '/fr/etoiles-les-plus-brillantes',
  },
  {
    en: '/carbon-cycle',
    es: '/es/ciclo-del-carbono',
    pt: '/pt/ciclo-do-carbono',
    de: '/de/kohlenstoffkreislauf',
    fr: '/fr/cycle-du-carbone',
  },
  {
    en: '/asteroids',
    es: '/es/asteroides-cerca-de-la-tierra',
    pt: '/pt/asteroides-proximos-da-terra',
    de: '/de/erdnahe-asteroiden',
    fr: '/fr/asteroides-proches-de-la-terre',
  },
  {
    en: '/climate',
    es: '/es/cambio-climatico',
    pt: '/pt/mudancas-climaticas',
    de: '/de/klimawandel',
    fr: '/fr/changement-climatique',
  },
];

/** The translated address of an English page in this batch (for links between them). */
export const t01Path = (en: string, l: L | 'en'): string => (l === 'en' ? en : (T01_TWINS.find((t) => t.en === en)?.[l] ?? en));

/** Router paths (no leading slash) and the English page each one shows. */
export const T01_ROUTE_PATHS: [path: string, en: string][] = T01_TWINS.flatMap((t) =>
  (['es', 'pt', 'de', 'fr'] as const).map((l) => [t[l].slice(1), t.en] as [string, string]),
);

const LABELS: Record<string, Record<L, string>> = {
  '/asteroid-impact-calculator': { es: 'Impacto de asteroide', pt: 'Impacto de asteroide', de: 'Asteroideneinschlag', fr: 'Impact d’astéroïde' },
  '/astrophotography-calculator': { es: 'Regla de los 500', pt: 'Regra dos 500', de: '500er-Regel', fr: 'Règle des 500' },
  '/barometric-pressure': { es: 'Presión atmosférica', pt: 'Pressão atmosférica', de: 'Luftdruck', fr: 'Pression atmosphérique' },
  '/bright-satellites': { es: 'Satélites visibles', pt: 'Satélites visíveis', de: 'Helle Satelliten', fr: 'Satellites visibles' },
  '/brightest-stars': { es: 'Estrellas más brillantes', pt: 'Estrelas mais brilhantes', de: 'Hellste Sterne', fr: 'Étoiles brillantes' },
  '/carbon-cycle': { es: 'Ciclo del carbono', pt: 'Ciclo do carbono', de: 'Kohlenstoffkreislauf', fr: 'Cycle du carbone' },
  '/asteroids': { es: 'Asteroides', pt: 'Asteroides', de: 'Asteroiden', fr: 'Astéroïdes' },
  '/climate': { es: 'Cambio climático', pt: 'Mudanças climáticas', de: 'Klimawandel', fr: 'Changement climatique' },
};

/** Menu labels, per language: spread into COMMON_MESSAGES[l].chrome.nav. */
export const T01_NAV = (l: L): Record<string, string> =>
  Object.fromEntries(T01_TWINS.map((t) => [t[l], LABELS[t.en]![l]]));

const HOME: Record<string, Record<L, [title: string, text: string]>> = {
  '/asteroid-impact-calculator': {
    es: ['Simulador de impacto de asteroide', 'Qué energía liberaría un asteroide de cualquier tamaño, si estallaría en el aire y qué cráter dejaría.'],
    pt: ['Simulador de impacto de asteroide', 'A energia que um asteroide de qualquer tamanho liberaria, se explodiria no ar e que cratera deixaria.'],
    de: ['Asteroideneinschlag-Rechner', 'Welche Energie ein Asteroid jeder Größe freisetzen würde, ob er in der Luft explodiert und wie groß der Krater wäre.'],
    fr: ['Simulateur d’impact d’astéroïde', 'L’énergie que libérerait un astéroïde de n’importe quelle taille, s’il exploserait en l’air et quel cratère il laisserait.'],
  },
  '/astrophotography-calculator': {
    es: ['Regla de los 500 y regla NPF', 'El tiempo de exposición máximo para fotografiar estrellas nítidas sin montura de seguimiento.'],
    pt: ['Regra dos 500 e regra NPF', 'O tempo de exposição máximo para fotografar estrelas nítidas sem montagem equatorial.'],
    de: ['500er-Regel und NPF-Regel', 'Die längste Belichtungszeit für punktförmige Sterne ohne Nachführung, für Ihre Kamera und Ihr Objektiv.'],
    fr: ['Règle des 500 et règle NPF', 'Le temps de pose maximal pour des étoiles nettes sans monture motorisée, selon votre boîtier et votre objectif.'],
  },
  '/barometric-pressure': {
    es: ['Presión atmosférica', 'La presión ahora, si sube o baja y hacia dónde va en los próximos tres días en tu ciudad.'],
    pt: ['Pressão atmosférica', 'A pressão agora, se está subindo ou caindo e como fica nos próximos três dias na sua cidade.'],
    de: ['Luftdruck aktuell', 'Der Luftdruck jetzt, ob er steigt oder fällt und wie er sich in den nächsten drei Tagen entwickelt.'],
    fr: ['Pression atmosphérique', 'La pression maintenant, si elle monte ou baisse et son évolution sur les trois prochains jours.'],
  },
  '/bright-satellites': {
    es: ['Satélites visibles esta noche', 'Los pasos visibles del telescopio Hubble, las estaciones espaciales y otros satélites brillantes desde tu ciudad.'],
    pt: ['Satélites visíveis hoje', 'As passagens visíveis do telescópio Hubble, das estações espaciais e de outros satélites brilhantes na sua cidade.'],
    de: ['Satelliten heute sichtbar', 'Sichtbare Überflüge des Hubble-Teleskops, der Raumstationen und anderer heller Satelliten über Ihrem Ort.'],
    fr: ['Satellites visibles ce soir', 'Les passages visibles du télescope Hubble, des stations spatiales et d’autres satellites brillants depuis chez vous.'],
  },
  '/brightest-stars': {
    es: ['Las estrellas más brillantes', 'Las 25 estrellas más brillantes del cielo nocturno, cómo encontrarlas y cuáles se ven esta noche.'],
    pt: ['As estrelas mais brilhantes', 'As 25 estrelas mais brilhantes do céu noturno, como encontrá-las e quais estão visíveis esta noite.'],
    de: ['Die hellsten Sterne', 'Die 25 hellsten Sterne am Nachthimmel, wie man sie findet und welche heute Nacht zu sehen sind.'],
    fr: ['Les étoiles les plus brillantes', 'Les 25 étoiles les plus brillantes du ciel nocturne, comment les trouver et lesquelles sont visibles ce soir.'],
  },
  '/carbon-cycle': {
    es: ['El ciclo del carbono', 'Cuánto carbono guardan el aire, los océanos, las plantas y las rocas, y adónde va el CO₂ que emitimos.'],
    pt: ['O ciclo do carbono', 'Quanto carbono guardam o ar, os oceanos, as plantas e as rochas, e para onde vai o CO₂ que emitimos.'],
    de: ['Der Kohlenstoffkreislauf', 'Wie viel Kohlenstoff Luft, Ozeane, Pflanzen und Gestein speichern und wohin unser CO₂ gelangt.'],
    fr: ['Le cycle du carbone', 'Combien de carbone stockent l’air, les océans, les plantes et les roches, et où va le CO₂ que nous émettons.'],
  },
  '/asteroids': {
    es: ['Asteroides cerca de la Tierra', 'Los asteroides que pasarán cerca de la Tierra en los próximos 60 días y la lista de riesgo de impacto de la NASA.'],
    pt: ['Asteroides próximos da Terra', 'Os asteroides que vão passar perto da Terra nos próximos 60 dias e a lista de risco de impacto da NASA.'],
    de: ['Erdnahe Asteroiden', 'Asteroiden, die in den nächsten 60 Tagen nahe an der Erde vorbeifliegen, und die Einschlagrisiko-Liste der NASA.'],
    fr: ['Astéroïdes proches de la Terre', 'Les astéroïdes qui passeront près de la Terre dans les 60 prochains jours et la liste des risques d’impact de la NASA.'],
  },
  '/climate': {
    es: ['Cambio climático en datos', 'El CO₂ en el aire desde 1958, la temperatura global desde 1850 y el hielo marino de los polos.'],
    pt: ['Mudanças climáticas em dados', 'O CO₂ no ar desde 1958, a temperatura global desde 1850 e o gelo marinho dos polos.'],
    de: ['Klimawandel in Zahlen', 'CO₂ in der Luft seit 1958, die globale Temperatur seit 1850 und das Meereis an den Polen.'],
    fr: ['Le changement climatique en chiffres', 'Le CO₂ dans l’air depuis 1958, la température mondiale depuis 1850 et la banquise des deux pôles.'],
  },
};

/** Entries for each language's home page ("All pages"): spread into the hub and Spanish home lists. */
export const T01_HOME = (l: L): { to: string; title: string; text: string }[] =>
  T01_TWINS.map((t) => ({ to: t[l], title: HOME[t.en]![l][0], text: HOME[t.en]![l][1] }));

/**
 * Translation batch t06: sky, Moon, Mars and data pages in Spanish, Portuguese, German and French.
 * Light on purpose (paths and short labels only): the shared tables (twins, menu, home pages, routes) spread these in.
 * Page text lives in web/src/i18n/messages/<page>.ts.
 */
import type { Locale } from '../locales';

type Twin = Partial<Record<Locale, string>> & { en: string };
type Lang = Exclude<Locale, 'en'>;

export const T06_TWINS: Twin[] = [
  { en: '/light-pollution', es: '/es/contaminacion-luminica', pt: '/pt/poluicao-luminosa', de: '/de/lichtverschmutzung', fr: '/fr/pollution-lumineuse' },
  { en: '/light-travel-time', es: '/es/cuanto-tarda-la-luz', pt: '/pt/quanto-tempo-a-luz-leva', de: '/de/lichtlaufzeit', fr: '/fr/temps-lumiere' },
  {
    en: '/magnetic-declination',
    es: '/es/declinacion-magnetica',
    pt: '/pt/declinacao-magnetica',
    de: '/de/magnetische-deklination',
    fr: '/fr/declinaison-magnetique',
  },
  { en: '/mars-rover-photos', es: '/es/fotos-de-marte', pt: '/pt/fotos-de-marte', de: '/de/mars-rover-bilder', fr: '/fr/photos-de-mars' },
  { en: '/methane', es: '/es/metano-en-la-atmosfera', pt: '/pt/metano-na-atmosfera', de: '/de/methan-in-der-atmosphaere', fr: '/fr/methane-atmosphere' },
  {
    en: '/methodology',
    es: '/es/fuentes-y-metodologia',
    pt: '/pt/fontes-e-metodologia',
    de: '/de/datenquellen-und-methodik',
    fr: '/fr/sources-et-methodologie',
  },
  {
    en: '/milky-way-calendar',
    es: '/es/calendario-via-lactea',
    pt: '/pt/calendario-via-lactea',
    de: '/de/milchstrasse-kalender',
    fr: '/fr/calendrier-voie-lactee',
  },
  { en: '/moon-distance', es: '/es/distancia-tierra-luna', pt: '/pt/distancia-da-lua', de: '/de/mondentfernung', fr: '/fr/distance-terre-lune' },
  {
    en: '/moon-landing-sites',
    es: '/es/lugares-de-alunizaje',
    pt: '/pt/locais-de-pouso-na-lua',
    de: '/de/mondlandestellen',
    fr: '/fr/sites-d-alunissage',
  },
  { en: '/moon-map-tonight', es: '/es/mapa-de-la-luna', pt: '/pt/mapa-da-lua', de: '/de/mondkarte', fr: '/fr/carte-de-la-lune' },
];

/** This batch's address in a language for an English path (null when it is not one of this batch's pages). */
export const t06Path = (en: string, l: Locale): string | null => (l === 'en' ? en : (T06_TWINS.find((t) => t.en === en)?.[l] ?? null));

/** Router entries for the translated addresses, each using the same page component as its English page. */
export function t06Routes<P>(routes: [path: string, page: P][]): [path: string, page: P][] {
  return T06_TWINS.flatMap((t) => {
    const page = routes.find(([p]) => `/${p}` === t.en)?.[1];
    if (page === undefined) return [];
    return (['es', 'pt', 'de', 'fr'] as const).filter((l) => t[l]).map((l) => [t[l]!.slice(1), page] as [string, P]);
  });
}

/** Menu labels (header menu of translated pages). */
const NAV_LABELS: Record<string, Record<Lang, string>> = {
  '/light-pollution': { es: 'Contaminación lumínica', pt: 'Poluição luminosa', de: 'Lichtverschmutzung', fr: 'Pollution lumineuse' },
  '/light-travel-time': { es: 'Tiempo de la luz', pt: 'Tempo da luz', de: 'Lichtlaufzeit', fr: 'Temps-lumière' },
  '/magnetic-declination': { es: 'Declinación magnética', pt: 'Declinação magnética', de: 'Magnetische Deklination', fr: 'Déclinaison magnétique' },
  '/mars-rover-photos': { es: 'Fotos de Marte', pt: 'Fotos de Marte', de: 'Bilder vom Mars', fr: 'Photos de Mars' },
  '/methane': { es: 'Metano', pt: 'Metano', de: 'Methan', fr: 'Méthane' },
  '/methodology': { es: 'Fuentes de datos', pt: 'Fontes dos dados', de: 'Datenquellen', fr: 'Sources des données' },
  '/milky-way-calendar': { es: 'Vía Láctea', pt: 'Via Láctea', de: 'Milchstraße', fr: 'Voie lactée' },
  '/moon-distance': { es: 'Distancia a la Luna', pt: 'Distância da Lua', de: 'Mondentfernung', fr: 'Distance de la Lune' },
  '/moon-landing-sites': { es: 'Alunizajes', pt: 'Pousos na Lua', de: 'Mondlandungen', fr: 'Alunissages' },
  '/moon-map-tonight': { es: 'Mapa de la Luna', pt: 'Mapa da Lua', de: 'Mondkarte', fr: 'Carte de la Lune' },
};

const nav = (l: Lang): Record<string, string> =>
  Object.fromEntries(T06_TWINS.filter((t) => t[l] && NAV_LABELS[t.en]).map((t) => [t[l]!, NAV_LABELS[t.en]![l]]));
export const T06_NAV: Record<Lang, Record<string, string>> = { es: nav('es'), pt: nav('pt'), de: nav('de'), fr: nav('fr') };

/** Cards on each language's home page. */
const CARDS: Record<string, Record<Lang, { title: string; text: string }>> = {
  '/light-pollution': {
    es: { title: 'Contaminación lumínica', text: 'Lo oscuro que es tu cielo, visto desde el espacio, y a qué distancia está el cielo oscuro más cercano.' },
    pt: { title: 'Poluição luminosa', text: 'O quanto o seu céu é escuro, visto do espaço, e a que distância fica o céu escuro mais próximo.' },
    de: { title: 'Lichtverschmutzung', text: 'Wie dunkel Ihr Himmel ist, aus dem All gesehen, und wie weit es bis zum nächsten dunklen Himmel ist.' },
    fr: { title: 'Pollution lumineuse', text: 'L’obscurité de votre ciel vue de l’espace, et la distance jusqu’au ciel noir le plus proche.' },
  },
  '/light-travel-time': {
    es: { title: '¿Cuánto tarda la luz?', text: 'Cuánto tarda la luz en llegar desde la Luna, el Sol, cada planeta y las estrellas, hoy o en cualquier fecha.' },
    pt: { title: 'Quanto tempo a luz leva?', text: 'Quanto tempo a luz leva para chegar da Lua, do Sol, de cada planeta e das estrelas, hoje ou em qualquer data.' },
    de: { title: 'Lichtlaufzeit', text: 'Wie lange das Licht vom Mond, von der Sonne, jedem Planeten und den Sternen braucht, heute oder an jedem Datum.' },
    fr: { title: 'Temps-lumière', text: 'Le temps que met la lumière pour venir de la Lune, du Soleil, de chaque planète et des étoiles, aujourd’hui ou à toute date.' },
  },
  '/magnetic-declination': {
    es: { title: 'Declinación magnética', text: 'Cuánto se desvía la brújula del norte verdadero donde estás y cómo corregir un rumbo.' },
    pt: { title: 'Declinação magnética', text: 'Quanto a bússola se desvia do norte verdadeiro onde você está e como corrigir um rumo.' },
    de: { title: 'Magnetische Deklination', text: 'Wie weit der Kompass an Ihrem Ort von der geografischen Nordrichtung abweicht und wie Sie einen Kurs korrigieren.' },
    fr: { title: 'Déclinaison magnétique', text: 'L’écart entre la boussole et le nord géographique là où vous êtes, et comment corriger un cap.' },
  },
  '/mars-rover-photos': {
    es: { title: 'Fotos de Marte', text: 'Las últimas imágenes en bruto de los rovers Perseverance y Curiosity, y qué sol es hoy en Marte.' },
    pt: { title: 'Fotos de Marte', text: 'As imagens brutas mais recentes dos rovers Perseverance e Curiosity, e que sol é hoje em Marte.' },
    de: { title: 'Bilder vom Mars', text: 'Die neuesten Rohbilder der Rover Perseverance und Curiosity und welcher Sol heute auf dem Mars ist.' },
    fr: { title: 'Photos de Mars', text: 'Les dernières images brutes des rovers Perseverance et Curiosity, et quel sol il est aujourd’hui sur Mars.' },
  },
  '/methane': {
    es: { title: 'Metano en la atmósfera', text: 'El metano en el aire de todo el mundo, cuánto sube cada año y por qué importa, según la NOAA.' },
    pt: { title: 'Metano na atmosfera', text: 'O metano no ar do mundo todo, quanto ele sobe a cada ano e por que isso importa, segundo a NOAA.' },
    de: { title: 'Methan in der Atmosphäre', text: 'Wie viel Methan weltweit in der Luft ist, wie schnell es jedes Jahr steigt und warum das zählt, nach Daten der NOAA.' },
    fr: { title: 'Méthane dans l’atmosphère', text: 'Le méthane dans l’air du monde entier, sa hausse chaque année et pourquoi il compte, d’après la NOAA.' },
  },
  '/methodology': {
    es: { title: 'Fuentes y metodología', text: 'De dónde salen los datos de este sitio, lo recientes que son y lo que no pueden decirte.' },
    pt: { title: 'Fontes e metodologia', text: 'De onde vêm os dados deste site, quão recentes eles são e o que eles não podem dizer.' },
    de: { title: 'Datenquellen und Methodik', text: 'Woher die Daten dieser Website stammen, wie aktuell sie sind und was sie nicht aussagen können.' },
    fr: { title: 'Sources et méthodologie', text: 'D’où viennent les données de ce site, leur fraîcheur et ce qu’elles ne peuvent pas vous dire.' },
  },
  '/milky-way-calendar': {
    es: { title: 'Calendario de la Vía Láctea', text: 'Las mejores noches del año para ver el centro de la Vía Láctea desde tu lugar, a qué hora y hacia dónde mirar.' },
    pt: { title: 'Calendário da Via Láctea', text: 'As melhores noites do ano para ver o centro da Via Láctea do seu lugar, a que horas e para onde olhar.' },
    de: { title: 'Milchstraßen-Kalender', text: 'Die besten Nächte des Jahres für das Zentrum der Milchstraße an Ihrem Ort, mit Uhrzeit und Blickrichtung.' },
    fr: { title: 'Calendrier de la Voie lactée', text: 'Les meilleures nuits de l’année pour voir le cœur de la Voie lactée depuis chez vous, à quelle heure et dans quelle direction.' },
  },
  '/moon-distance': {
    es: { title: 'Distancia a la Luna', text: 'A qué distancia está la Luna ahora mismo o en cualquier fecha, su próximo perigeo y las superlunas.' },
    pt: { title: 'Distância da Lua', text: 'A que distância a Lua está agora ou em qualquer data, o próximo perigeu e as superluas.' },
    de: { title: 'Mondentfernung', text: 'Wie weit der Mond gerade entfernt ist oder an jedem Datum war, das nächste Perigäum und die Supermonde.' },
    fr: { title: 'Distance Terre-Lune', text: 'La distance de la Lune en ce moment ou à toute date, le prochain périgée et les super lunes.' },
  },
  '/moon-landing-sites': {
    es: { title: 'Alunizajes del Apolo', text: 'Dónde se posaron las misiones Apolo y cada sonda en la Luna, y si ahora es de día o de noche allí.' },
    pt: { title: 'Pousos na Lua', text: 'Onde pousaram as missões Apollo e cada sonda na Lua, e se agora é dia ou noite em cada local.' },
    de: { title: 'Mondlandestellen', text: 'Wo die Apollo-Missionen und alle Sonden auf dem Mond aufsetzten und ob dort gerade Tag oder Nacht ist.' },
    fr: { title: 'Sites d’alunissage', text: 'Où se sont posées les missions Apollo et chaque sonde sur la Lune, et s’il y fait jour ou nuit maintenant.' },
  },
  '/moon-map-tonight': {
    es: { title: 'Mapa de la Luna esta noche', text: 'Qué mares y cráteres se ven esta noche y cuáles están en el terminador, donde las sombras son largas.' },
    pt: { title: 'Mapa da Lua hoje à noite', text: 'Que mares e crateras aparecem esta noite e quais estão no terminador, onde as sombras são longas.' },
    de: { title: 'Mondkarte heute Nacht', text: 'Welche Meere und Krater heute Nacht beleuchtet sind und welche am Terminator liegen, wo die Schatten lang sind.' },
    fr: { title: 'Carte de la Lune ce soir', text: 'Quelles mers et quels cratères sont éclairés ce soir, et lesquels sont sur le terminateur, où les ombres sont longues.' },
  },
};

const cards = (l: Lang) => T06_TWINS.filter((t) => t[l] && CARDS[t.en]).map((t) => ({ to: t[l]!, ...CARDS[t.en]![l] }));
export const T06_HUB: Record<Lang, { to: string; title: string; text: string }[]> = {
  es: cards('es'),
  pt: cards('pt'),
  de: cards('de'),
  fr: cards('fr'),
};

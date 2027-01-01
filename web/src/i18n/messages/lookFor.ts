/**
 * "What to look for" on the month pages and the full moon pages (src/lib/monthLookFor.ts): the summary, the
 * bright planets table and one full Moon's height, size and neighbours. Dates arrive already written.
 */
import type { PlanetWhere } from '../../lib/monthLookFor';
import type { Locale } from '../locales';

type Visible = Exclude<PlanetWhere, 'sun'>;

export interface LookForMessages {
  heading: string;
  /** On a full moon page: `label` is "January 2027" in the page's language. */
  headingIn: (label: string) => string;
  main: (title: string, date: string) => string;
  dark: (date: string) => string;
  /** Text before and after the full Moon's name, which is a link. */
  fullMoon: (date: string) => [string, string];
  brightest: (planet: string, mag: string, where: Visible) => string;
  noneVisible: string;
  /** `month` is the month name alone, as the page writes it. */
  planetsHeading: (month: string) => string;
  cols: { planet: string; when: string; constellation: string; magnitude: string };
  where: Record<PlanetWhere, string>;
  magNote: string;
  skyHeading: string;
  high: (north: string, south: string) => string;
  /** `pct` is written ("7%"); `bigger` false means smaller; null `pct` means about the average size. */
  size: (pct: string | null, bigger: boolean) => string;
  near: (items: string[]) => string;
  nearItem: (planet: string, degrees: string) => string;
  seeAlso: string;
}

const list = (locale: string, items: string[]) => new Intl.ListFormat(locale, { type: 'conjunction' }).format(items);

const en: LookForMessages = {
  heading: 'What to look for this month',
  headingIn: (l) => `What else to look for in ${l}`,
  main: (t, d) => `Main event: ${t}, ${d}.`,
  dark: (d) => `Darkest nights: the week around the new Moon on ${d}, when the Moon is out of the night sky.`,
  fullMoon: (d) => [`The full Moon on ${d} is the `, '.'],
  brightest: (p, m, w) =>
    `Brightest planet: ${p}, magnitude ${m}, ${w === 'evening' ? 'in the evening sky' : w === 'morning' ? 'in the morning sky before dawn' : 'up all night'}.`,
  noneVisible: 'None of the bright planets is easy to see this month: all of them are close to the Sun.',
  planetsHeading: (m) => `The bright planets in mid-${m}`,
  cols: { planet: 'Planet', when: 'When to look', constellation: 'Constellation', magnitude: 'Magnitude' },
  where: {
    evening: 'Evening, after dusk',
    morning: 'Morning, before dawn',
    'all-night': 'All night, dusk to dawn',
    sun: 'Too close to the Sun to see',
  },
  magNote:
    'Brightness is in magnitudes: the lower the number, the brighter. Sirius, the brightest star, is −1.5. Planets are given for the middle of the month and are the same for the whole Earth; how high they climb depends on where you are.',
  skyHeading: 'This full Moon in the sky',
  high: (n, s) =>
    `Seen from 40° N (New York, Madrid, Beijing) it climbs to about ${n} above the horizon at its highest; from 35° S (Sydney, Cape Town, Buenos Aires), to about ${s}. A full Moon sits opposite the Sun, so it rides high on winter nights and stays low in summer.`,
  size: (p, b) =>
    p === null
      ? 'It looks about the same size as a full Moon at the average distance of 384,400 km.'
      : `It looks about ${p} ${b ? 'wider' : 'narrower'} than a full Moon at the average distance of 384,400 km.`,
  near: (items) => `Near it that night: ${list('en', items)}.`,
  nearItem: (p, d) => `${p}, about ${d} away`,
  seeAlso: 'See also: ',
};

const es: LookForMessages = {
  heading: 'Qué ver este mes',
  headingIn: (l) => `Qué más ver en ${l}`,
  main: (t, d) => `Lo más destacado: ${t}, ${d}.`,
  dark: (d) => `Noches más oscuras: la semana en torno a la luna nueva del ${d}, cuando la Luna no está en el cielo nocturno.`,
  fullMoon: (d) => [`La luna llena del ${d} es la `, '.'],
  brightest: (p, m, w) =>
    `Planeta más brillante: ${p}, magnitud ${m}, ${w === 'evening' ? 'en el cielo del anochecer' : w === 'morning' ? 'en el cielo de la madrugada' : 'visible toda la noche'}.`,
  noneVisible: 'Ninguno de los planetas brillantes se ve con facilidad este mes: todos están cerca del Sol.',
  planetsHeading: (m) => `Los planetas brillantes a mediados de ${m}`,
  cols: { planet: 'Planeta', when: 'Cuándo mirar', constellation: 'Constelación', magnitude: 'Magnitud' },
  where: {
    evening: 'Al anochecer',
    morning: 'De madrugada, antes del alba',
    'all-night': 'Toda la noche',
    sun: 'Demasiado cerca del Sol para verlo',
  },
  magNote:
    'El brillo va en magnitudes: cuanto más bajo el número, más brillante. Sirio, la estrella más brillante, tiene −1,5. Los planetas se dan para mediados de mes y son los mismos para toda la Tierra; la altura a la que suben depende de dónde estés.',
  skyHeading: 'Esta luna llena en el cielo',
  high: (n, s) =>
    `Vista desde 40° N (Nueva York, Madrid, Pekín) sube hasta unos ${n} sobre el horizonte en su punto más alto; desde 35° S (Sídney, Ciudad del Cabo, Buenos Aires), hasta unos ${s}. La luna llena está en el lado opuesto al Sol, así que en las noches de invierno sube alto y en verano se queda baja.`,
  size: (p, b) =>
    p === null
      ? 'Se ve más o menos del mismo tamaño que una luna llena a la distancia media de 384.400 km.'
      : `Se ve un ${p} más ${b ? 'grande' : 'pequeña'} que una luna llena a la distancia media de 384.400 km.`,
  near: (items) => `Cerca de ella esa noche: ${list('es', items)}.`,
  nearItem: (p, d) => `${p}, a unos ${d}`,
  seeAlso: 'Ver también: ',
};

const pt: LookForMessages = {
  heading: 'O que ver este mês',
  headingIn: (l) => `O que mais ver em ${l}`,
  main: (t, d) => `Destaque do mês: ${t}, ${d}.`,
  dark: (d) => `Noites mais escuras: a semana em torno da lua nova de ${d}, quando a Lua está fora do céu noturno.`,
  fullMoon: (d) => [`A lua cheia de ${d} é a `, '.'],
  brightest: (p, m, w) =>
    `Planeta mais brilhante: ${p}, magnitude ${m}, ${w === 'evening' ? 'no céu do anoitecer' : w === 'morning' ? 'no céu da madrugada' : 'visível a noite toda'}.`,
  noneVisible: 'Nenhum dos planetas brilhantes é fácil de ver este mês: todos estão perto do Sol.',
  planetsHeading: (m) => `Os planetas brilhantes em meados de ${m}`,
  cols: { planet: 'Planeta', when: 'Quando olhar', constellation: 'Constelação', magnitude: 'Magnitude' },
  where: {
    evening: 'Ao anoitecer',
    morning: 'De madrugada, antes do amanhecer',
    'all-night': 'A noite toda',
    sun: 'Perto demais do Sol para ser visto',
  },
  magNote:
    'O brilho é dado em magnitudes: quanto menor o número, mais brilhante. Sirius, a estrela mais brilhante, tem −1,5. Os planetas valem para meados do mês e para toda a Terra; a altura que atingem depende de onde você está.',
  skyHeading: 'Esta lua cheia no céu',
  high: (n, s) =>
    `Vista de 40° N (Nova York, Madri, Pequim), ela sobe até cerca de ${n} acima do horizonte no ponto mais alto; de 35° S (Sydney, Cidade do Cabo, Buenos Aires), até cerca de ${s}. A lua cheia fica do lado oposto ao Sol, por isso sobe alto nas noites de inverno e fica baixa no verão.`,
  size: (p, b) =>
    p === null
      ? 'Ela parece ter mais ou menos o mesmo tamanho de uma lua cheia à distância média de 384.400 km.'
      : `Ela parece cerca de ${p} ${b ? 'maior' : 'menor'} que uma lua cheia à distância média de 384.400 km.`,
  near: (items) => `Perto dela nessa noite: ${list('pt-BR', items)}.`,
  nearItem: (p, d) => `${p}, a cerca de ${d}`,
  seeAlso: 'Veja também: ',
};

const de: LookForMessages = {
  heading: 'Was es diesen Monat zu sehen gibt',
  headingIn: (l) => `Was es im ${l} sonst zu sehen gibt`,
  main: (t, d) => `Ereignis des Monats: ${t}, ${d}.`,
  dark: (d) => `Dunkelste Nächte: die Woche um den Neumond am ${d}, wenn der Mond nicht am Nachthimmel steht.`,
  fullMoon: (d) => [`Der Vollmond am ${d} ist der `, '.'],
  brightest: (p, m, w) =>
    `Hellster Planet: ${p}, Helligkeit ${m} mag, ${w === 'evening' ? 'am Abendhimmel' : w === 'morning' ? 'am Morgenhimmel vor der Dämmerung' : 'die ganze Nacht über zu sehen'}.`,
  noneVisible: 'Keiner der hellen Planeten ist diesen Monat gut zu sehen: Alle stehen nahe der Sonne.',
  planetsHeading: (m) => `Die hellen Planeten Mitte ${m}`,
  cols: { planet: 'Planet', when: 'Wann schauen', constellation: 'Sternbild', magnitude: 'Helligkeit (mag)' },
  where: {
    evening: 'Abends nach der Dämmerung',
    morning: 'Morgens vor der Dämmerung',
    'all-night': 'Die ganze Nacht',
    sun: 'Zu nah an der Sonne, um ihn zu sehen',
  },
  magNote:
    'Die Helligkeit ist in Größenklassen angegeben: Je kleiner die Zahl, desto heller. Sirius, der hellste Stern, hat −1,5. Die Planeten gelten für die Monatsmitte und für die ganze Erde; wie hoch sie steigen, hängt von Ihrem Ort ab.',
  skyHeading: 'Dieser Vollmond am Himmel',
  high: (n, s) =>
    `Von 40° N aus (New York, Madrid, Peking) steigt er bis etwa ${n} über den Horizont; von 35° S aus (Sydney, Kapstadt, Buenos Aires) bis etwa ${s}. Der Vollmond steht der Sonne gegenüber, darum steht er in Winternächten hoch und bleibt im Sommer tief.`,
  size: (p, b) =>
    p === null
      ? 'Er wirkt etwa so groß wie ein Vollmond in mittlerer Entfernung von 384.400 km.'
      : `Er wirkt etwa ${p} ${b ? 'größer' : 'kleiner'} als ein Vollmond in mittlerer Entfernung von 384.400 km.`,
  near: (items) => `In seiner Nähe in dieser Nacht: ${list('de', items)}.`,
  nearItem: (p, d) => `${p}, etwa ${d} entfernt`,
  seeAlso: 'Siehe auch: ',
};

const fr: LookForMessages = {
  heading: 'À voir ce mois-ci',
  headingIn: (l) => `À voir aussi en ${l}`,
  main: (t, d) => `Temps fort : ${t}, ${d}.`,
  dark: (d) => `Nuits les plus noires : la semaine autour de la nouvelle lune du ${d}, quand la Lune est absente du ciel nocturne.`,
  fullMoon: (d) => [`La pleine lune du ${d} est la `, '.'],
  brightest: (p, m, w) =>
    `Planète la plus brillante : ${p}, magnitude ${m}, ${w === 'evening' ? 'dans le ciel du soir' : w === 'morning' ? 'dans le ciel du matin, avant l’aube' : 'visible toute la nuit'}.`,
  noneVisible: 'Aucune des planètes brillantes n’est facile à voir ce mois-ci : toutes sont proches du Soleil.',
  planetsHeading: (m) => `Les planètes brillantes à la mi-${m}`,
  cols: { planet: 'Planète', when: 'Quand regarder', constellation: 'Constellation', magnitude: 'Magnitude' },
  where: {
    evening: 'Le soir, après le crépuscule',
    morning: 'Le matin, avant l’aube',
    'all-night': 'Toute la nuit',
    sun: 'Trop près du Soleil pour être vue',
  },
  magNote:
    'L’éclat est donné en magnitudes : plus le nombre est petit, plus l’astre est brillant. Sirius, l’étoile la plus brillante, est à −1,5. Les planètes sont données pour le milieu du mois et valent pour toute la Terre ; leur hauteur dans le ciel dépend de l’endroit où vous êtes.',
  skyHeading: 'Cette pleine lune dans le ciel',
  high: (n, s) =>
    `Vue de 40° N (New York, Madrid, Pékin), elle monte jusqu’à environ ${n} au-dessus de l’horizon au plus haut ; de 35° S (Sydney, Le Cap, Buenos Aires), jusqu’à environ ${s}. La pleine lune se trouve à l’opposé du Soleil : elle monte haut les nuits d’hiver et reste basse en été.`,
  size: (p, b) =>
    p === null
      ? 'Elle paraît à peu près de la même taille qu’une pleine lune à la distance moyenne de 384 400 km.'
      : `Elle paraît environ ${p} plus ${b ? 'grande' : 'petite'} qu’une pleine lune à la distance moyenne de 384 400 km.`,
  near: (items) => `Près d’elle cette nuit-là : ${list('fr', items)}.`,
  nearItem: (p, d) => `${p}, à environ ${d}`,
  seeAlso: 'Voir aussi : ',
};

export const LOOK_FOR_MESSAGES: Record<Locale, LookForMessages> = { en, es, pt, de, fr };

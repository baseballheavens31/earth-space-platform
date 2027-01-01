/** Earthquake size comparer (/earthquake-size-comparer and twins). */
import { formatTntTons, MAGNITUDE_CLASSES, type MagnitudeClassId } from '@esi/core';
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import { frequencyWords, hiroshimaWords } from '../../lib/quakeCompare';

type Part = { text: string; bold?: boolean };
/** Number in the page's language with a fixed count of decimals. */
type Num = (n: number, digits: number) => string;

export interface QuakeSizeMessages {
  path: string;
  home: string;
  parent: { label: string; to: string };
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  /** Miles in English, kilometres elsewhere. */
  miles: boolean;
  benchmark: (m: string) => string;
  /** The same, as the subject of "… is the bigger one". */
  benchmarkShort: (m: string) => string;
  typed: (m: string) => string;
  unnamed: string;
  /** "12 km SSW of Ojai, CA" from the USGS, in the page's language. */
  place: (usgs: string) => string;
  loading: string;
  errorTitle: string;
  errorMessage: (providerMessage: string) => string;
  first: string;
  second: string;
  recentGroup: string;
  biggestGroup: string;
  typedGroup: string;
  roundGroup: string;
  typeAny: string;
  badNumber: string;
  sameSize: string;
  bigger: (label: string) => string;
  energy: (ratio: string) => Part[];
  amplitude: (ratio: string) => Part[];
  fault: (big: string, small: string) => Part[];
  faultHeading: string;
  faultLabel: (a: string, b: string) => string;
  faultBox: (mag: string, area: string) => string;
  faultNote: string;
  classes: Record<MagnitudeClassId, { label: string; effects: string }>;
  tnt: (tons: number, n: Num) => string;
  hiroshima: (m: number, count: number, n: Num) => string;
  card: (cls: string, tnt: string, hiroshima: string, effects: string) => string;
  frequency: (perYear: number, n: Num) => string;
  howOften: (freq: string) => string;
  details: string;
  whyHeading: string;
  why: string;
  notShaking: string;
  credit: string;
  faqHeading: string;
  faq: Faq[];
}

/** Rounded count of something that happens per year, as the English helper rounds it. */
const roundYear = (perYear: number) =>
  perYear >= 1000 ? Math.round(perYear / 1000) * 1000 : perYear >= 100 ? Math.round(perYear / 10) * 10 : Math.round(perYear);
const roundEvery = (every: number) => (every >= 100 ? Math.round(every / 50) * 50 : every >= 10 ? Math.round(every / 5) * 5 : Math.round(every));
/** Hiroshima bombs, rounded as in English: whole numbers, or millions with one decimal below ten million. */
const roundBombs = (h: number) =>
  h >= 1e6 ? { millions: h / 1e6, digits: h < 1e7 ? 1 : 0 } : { count: h >= 1000 ? Math.round(h / 100) * 100 : h >= 100 ? Math.round(h / 10) * 10 : Math.round(h) };

const CLASSES_EN = Object.fromEntries(MAGNITUDE_CLASSES.map((c) => [c.id, { label: c.label, effects: c.typicalEffects }])) as Record<
  MagnitudeClassId,
  { label: string; effects: string }
>;

/** USGS place text: "12 km SSW of Ojai, CA". */
const placeParts = (s: string) => /^(\d+(?:\.\d+)?) km ([NSEW]{1,3}) of (.+)$/.exec(s);
const localPlace = (dirs: Record<string, string>, near: (km: string, dir: string, place: string) => string) => (s: string) => {
  const x = placeParts(s);
  return x ? near(x[1]!, x[2]!.replace(/[NSEW]/g, (c) => dirs[c]!), x[3]!) : s;
};

const en: QuakeSizeMessages = {
  path: '/earthquake-size-comparer',
  home: 'Home',
  parent: { label: 'Earthquakes', to: '/earthquakes' },
  crumb: 'Size comparer',
  metaTitle: 'Earthquake size comparer: how much bigger is one quake?',
  description:
    'Compare any two earthquakes or type any magnitude: how many times the energy, shaking and fault length, in Hiroshima bombs, and how often each size happens.',
  title: 'Earthquake size comparer',
  lede: 'Put any two earthquakes side by side, from this month’s biggest to the largest ever recorded, and see how much more shaking, energy and broken fault one has than the other.',
  miles: true,
  benchmark: (m) => `A typical magnitude ${m}`,
  benchmarkShort: (m) => `A magnitude ${m}`,
  typed: (m) => `Magnitude ${m}`,
  unnamed: 'earthquake',
  place: (s) => s,
  loading: 'Loading the earthquake catalogue…',
  errorTitle: 'The catalogue is unavailable',
  errorMessage: (msg) => `${msg} The round-number comparisons below still work.`,
  first: 'First earthquake',
  second: 'Second earthquake',
  recentGroup: 'Biggest in the last 30 days',
  biggestGroup: 'Biggest since 1900',
  typedGroup: 'Typed in',
  roundGroup: 'Round numbers',
  typeAny: 'Or type any magnitude (1 to 10)',
  badNumber: 'Enter a number from 1 to 10.',
  sameSize: 'About the same size',
  bigger: (l) => `${l} is the bigger one`,
  energy: (r) => [{ text: `${r} times`, bold: true }, { text: ' the energy released' }],
  amplitude: (r) => [{ text: `${r} times`, bold: true }, { text: ' the size of the wiggles on a seismograph at the same distance' }],
  fault: (b, s) => [{ text: 'A fault break about ' }, { text: `${b} miles`, bold: true }, { text: ` long, against about ${s} miles` }],
  faultHeading: 'How much fault slipped, to scale',
  faultLabel: (a, b) => `Typical rupture areas: ${a} and ${b} square kilometres.`,
  faultBox: (mag, area) => `M ${mag}: ${area} sq mi`,
  faultNote: 'Typical fault area for each magnitude, from Wells and Coppersmith’s worldwide study. Real earthquakes vary by a factor of two or more.',
  classes: CLASSES_EN,
  tnt: (t) => formatTntTons(t),
  hiroshima: (m) => hiroshimaWords(m),
  card: (c, t, h, e) => `${c}. Energy about ${t}, ${h}. ${e}`,
  frequency: (p) => frequencyWords(p),
  howOften: (f) => `Worldwide, earthquakes this size or bigger happen ${f}.`,
  details: 'Details for this earthquake',
  whyHeading: 'Why one step in magnitude is so big',
  why: 'Each whole step up the magnitude scale means seismograph wiggles 10 times taller and about 32 times more energy. Two steps is about 1,000 times the energy. That is why a magnitude 9 is not a little worse than a 7: it releases as much energy as roughly a thousand magnitude 7s.',
  notShaking:
    'Magnitude is not shaking. How hard the ground shakes where you are depends on distance, depth and the ground under you. For that, see [what people felt](/did-you-feel-it), or read [earthquake magnitude explained](/learn/magnitude).',
  credit:
    'Earthquakes and magnitudes from the USGS catalogue. Energy from the standard moment-magnitude relation; the Hiroshima bomb is taken as 15,000 tons of TNT. How often each size happens is from the USGS yearly averages (1 of magnitude 8 or more, about 15 from 7 to 7.9, about 134 from 6 to 6.9, about 1,300 from 5 to 5.9) and the five of magnitude 9 or more since 1900.',
  faqHeading: 'Questions people ask',
  faq: [],
};

const es: QuakeSizeMessages = {
  path: '/es/comparador-de-terremotos',
  home: 'Inicio',
  parent: { label: 'Terremotos', to: '/es/terremotos' },
  crumb: 'Comparador de tamaño',
  metaTitle: 'Comparador de terremotos: ¿cuánto más fuerte es uno que otro?',
  description:
    'Compara dos terremotos o escribe cualquier magnitud: cuántas veces más energía, sacudida y falla rota, en bombas de Hiroshima, y cada cuánto ocurre cada tamaño.',
  title: 'Comparador de terremotos',
  lede: 'Pon dos terremotos lado a lado, desde el mayor de este mes hasta el más grande jamás registrado, y mira cuánta más sacudida, energía y falla rota tiene uno que el otro.',
  miles: false,
  benchmark: (m) => `Un terremoto típico de magnitud ${m}`,
  benchmarkShort: (m) => `Un terremoto de magnitud ${m}`,
  typed: (m) => `Magnitud ${m}`,
  unnamed: 'terremoto',
  place: localPlace({ N: 'N', S: 'S', E: 'E', W: 'O' }, (km, dir, p) => `a ${km} km ${dir} de ${p}`),
  loading: 'Cargando el catálogo de terremotos…',
  errorTitle: 'El catálogo no está disponible',
  errorMessage: () => 'No se pudo conectar con el catálogo de terremotos del USGS. Las comparaciones con números redondos de abajo siguen funcionando.',
  first: 'Primer terremoto',
  second: 'Segundo terremoto',
  recentGroup: 'Los mayores de los últimos 30 días',
  biggestGroup: 'Los mayores desde 1900',
  typedGroup: 'Escrito por ti',
  roundGroup: 'Números redondos',
  typeAny: 'O escribe cualquier magnitud (de 1 a 10)',
  badNumber: 'Escribe un número del 1 al 10.',
  sameSize: 'Más o menos del mismo tamaño',
  bigger: (l) => `${l}: el más grande de los dos`,
  energy: (r) => [{ text: `${r} veces` , bold: true }, { text: ' la energía liberada' }],
  amplitude: (r) => [{ text: `${r} veces`, bold: true }, { text: ' la amplitud de las ondas en un sismógrafo a la misma distancia' }],
  fault: (b, s) => [{ text: 'Una ruptura de falla de unos ' }, { text: `${b} km`, bold: true }, { text: ` de largo, frente a unos ${s} km` }],
  faultHeading: 'Cuánta falla se desplazó, a escala',
  faultLabel: (a, b) => `Áreas de ruptura típicas: ${a} y ${b} kilómetros cuadrados.`,
  faultBox: (mag, area) => `M ${mag}: ${area} km²`,
  faultNote: 'Área de falla típica para cada magnitud, según el estudio mundial de Wells y Coppersmith. Los terremotos reales varían el doble o más.',
  classes: {
    micro: { label: 'Microsismo', effects: 'Normalmente no se siente, pero lo registran los sismógrafos.' },
    minor: { label: 'Sismo menor', effects: 'A menudo se siente, pero rara vez causa daños.' },
    light: {
      label: 'Sismo ligero',
      effects: 'Los objetos del interior se mueven y vibran de forma perceptible. Es poco probable que cause daños importantes.',
    },
    moderate: { label: 'Sismo moderado', effects: 'Puede causar daños graves en edificios mal construidos en zonas pequeñas.' },
    strong: { label: 'Sismo fuerte', effects: 'Puede ser destructivo en zonas pobladas de hasta unos 160 km de ancho.' },
    major: { label: 'Sismo mayor', effects: 'Puede causar daños graves en zonas más extensas.' },
    great: { label: 'Gran terremoto', effects: 'Puede causar daños graves en zonas de varios cientos de kilómetros.' },
  },
  tnt: (t, n) =>
    t < 1
      ? `${n(t * 1000, 0)} kg de TNT`
      : t < 1000
        ? `${n(t, t < 10 ? 1 : 0)} toneladas de TNT`
        : t < 1e6
          ? `${n(t / 1000, t < 1e4 ? 1 : 0)} mil toneladas de TNT`
          : t < 1e9
            ? `${n(t / 1e6, t < 1e7 ? 1 : 0)} millones de toneladas de TNT`
            : `${n(t / 1e9, 1)} mil millones de toneladas de TNT`,
  hiroshima: (_m, h, n) => {
    if (h >= 1.5) {
      const r = roundBombs(h);
      return 'millions' in r ? `unos ${n(r.millions!, r.digits!)} millones de bombas de Hiroshima` : `unas ${n(r.count, 0)} bombas de Hiroshima`;
    }
    if (h >= 0.75) return 'más o menos una bomba de Hiroshima';
    return `alrededor de 1/${n(Math.round(1 / h), 0)} de la bomba de Hiroshima`;
  },
  card: (c, t, h, e) => `${c}. Energía: alrededor de ${t}, ${h}. ${e}`,
  frequency: (p, n) =>
    p >= 1.5
      ? `unas ${n(roundYear(p), 0)} veces al año`
      : p >= 0.75
        ? 'alrededor de una vez al año'
        : `alrededor de una vez cada ${n(roundEvery(1 / p), 0)} años`,
  howOften: (f) => `En el mundo, los terremotos de este tamaño o mayores ocurren ${f}.`,
  details: 'Detalles de este terremoto (en inglés)',
  whyHeading: 'Por qué un punto de magnitud es tanto',
  why: 'Cada punto entero en la escala de magnitud significa ondas 10 veces más altas en el sismógrafo y unas 32 veces más energía. Dos puntos son unas 1000 veces más energía. Por eso un terremoto de magnitud 9 no es un poco peor que uno de 7: libera tanta energía como unos mil de magnitud 7.',
  notShaking:
    'La magnitud no es la sacudida. La fuerza con que tiembla el suelo donde estás depende de la distancia, la profundidad y el terreno. Para eso, mira [lo que sintió la gente (en inglés)](/did-you-feel-it) o lee [la magnitud explicada (en inglés)](/learn/magnitude). Los sismos de hoy están en [terremotos](/es/terremotos).',
  credit:
    'Terremotos y magnitudes del catálogo del USGS. Energía según la relación estándar de magnitud de momento; la bomba de Hiroshima se toma como 15 000 toneladas de TNT. La frecuencia de cada tamaño sale de los promedios anuales del USGS (1 de magnitud 8 o más, unos 15 de 7 a 7,9, unos 134 de 6 a 6,9, unos 1300 de 5 a 5,9) y de los cinco de magnitud 9 o más desde 1900.',
  faqHeading: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Cuánto más fuerte es un terremoto de magnitud 7 que uno de 6?',
      a: 'Unas 32 veces más energía, y ondas unas 10 veces más grandes en un sismograma. Dos puntos, de magnitud 6 a 8, son unas 1000 veces más energía.',
    },
    {
      q: '¿Qué diferencia hay entre magnitud e intensidad?',
      a: 'La magnitud es un solo número para todo el terremoto: la energía en su origen. La intensidad, en la escala de Mercalli modificada del I al XII, describe la sacudida y los daños en un lugar concreto, así que un mismo sismo tiene muchas intensidades, más fuertes cerca del epicentro.',
    },
    {
      q: '¿Se sigue usando la escala de Richter?',
      a: 'No para los grandes terremotos. La escala de Charles Richter, de 1935, se satura por encima de magnitud 7. Los servicios sismológicos usan ahora la magnitud de momento (Mw), pensada para coincidir con los valores de Richter en sismos moderados pero exacta también para los mayores. Las noticias a menudo siguen diciendo «Richter».',
    },
    {
      q: '¿A cuántas bombas de Hiroshima equivale un terremoto?',
      a: 'Un terremoto de magnitud 6 libera más o menos la energía de la bomba de Hiroshima, unas 15 000 toneladas de TNT. Cada punto más multiplica eso por unos 32: uno de magnitud 7 equivale a unas 32 bombas, uno de 8 a unas 1000 y uno de 9 a unas 32 000. La mayor parte de la energía se va en romper y calentar roca, no en la sacudida.',
    },
  ],
};

const pt: QuakeSizeMessages = {
  path: '/pt/comparador-de-terremotos',
  home: 'Início',
  parent: { label: 'Terremotos', to: '/pt/terremotos' },
  crumb: 'Comparador de tamanho',
  metaTitle: 'Comparador de terremotos: quanto um é mais forte que outro?',
  description:
    'Compare dois terremotos ou qualquer magnitude: quantas vezes mais energia, tremor e falha rompida, em bombas de Hiroshima, e com que frequência cada tamanho ocorre.',
  title: 'Comparador de terremotos',
  lede: 'Coloque dois terremotos lado a lado, do maior deste mês ao maior já registrado, e veja quanto mais tremor, energia e falha rompida um tem em relação ao outro.',
  miles: false,
  benchmark: (m) => `Um terremoto típico de magnitude ${m}`,
  benchmarkShort: (m) => `Um terremoto de magnitude ${m}`,
  typed: (m) => `Magnitude ${m}`,
  unnamed: 'terremoto',
  place: localPlace({ N: 'N', S: 'S', E: 'L', W: 'O' }, (km, dir, p) => `a ${km} km ${dir} de ${p}`),
  loading: 'Carregando o catálogo de terremotos…',
  errorTitle: 'O catálogo não está disponível',
  errorMessage: () => 'Não foi possível conectar ao catálogo de terremotos do USGS. As comparações com números redondos abaixo continuam funcionando.',
  first: 'Primeiro terremoto',
  second: 'Segundo terremoto',
  recentGroup: 'Os maiores dos últimos 30 dias',
  biggestGroup: 'Os maiores desde 1900',
  typedGroup: 'Digitado por você',
  roundGroup: 'Números redondos',
  typeAny: 'Ou digite qualquer magnitude (de 1 a 10)',
  badNumber: 'Digite um número de 1 a 10.',
  sameSize: 'Mais ou menos do mesmo tamanho',
  bigger: (l) => `${l}: o maior dos dois`,
  energy: (r) => [{ text: `${r} vezes`, bold: true }, { text: ' a energia liberada' }],
  amplitude: (r) => [{ text: `${r} vezes`, bold: true }, { text: ' a amplitude das ondas num sismógrafo à mesma distância' }],
  fault: (b, s) => [{ text: 'Uma ruptura de falha de cerca de ' }, { text: `${b} km`, bold: true }, { text: ` de comprimento, contra cerca de ${s} km` }],
  faultHeading: 'Quanto da falha se moveu, em escala',
  faultLabel: (a, b) => `Áreas de ruptura típicas: ${a} e ${b} quilômetros quadrados.`,
  faultBox: (mag, area) => `M ${mag}: ${area} km²`,
  faultNote: 'Área de falha típica para cada magnitude, segundo o estudo mundial de Wells e Coppersmith. Terremotos reais variam o dobro ou mais.',
  classes: {
    micro: { label: 'Microssismo', effects: 'Normalmente não é sentido, mas os sismógrafos registram.' },
    minor: { label: 'Sismo pequeno', effects: 'Muitas vezes é sentido, mas raramente causa danos.' },
    light: {
      label: 'Sismo leve',
      effects: 'Objetos dentro de casa balançam e chacoalham de forma perceptível. Danos significativos são improváveis.',
    },
    moderate: { label: 'Sismo moderado', effects: 'Pode causar danos graves a construções precárias em áreas pequenas.' },
    strong: { label: 'Sismo forte', effects: 'Pode ser destrutivo em áreas habitadas de até cerca de 160 km de extensão.' },
    major: { label: 'Sismo muito forte', effects: 'Pode causar danos sérios em áreas maiores.' },
    great: { label: 'Grande terremoto', effects: 'Pode causar danos sérios em áreas de várias centenas de quilômetros.' },
  },
  tnt: (t, n) =>
    t < 1
      ? `${n(t * 1000, 0)} kg de TNT`
      : t < 1000
        ? `${n(t, t < 10 ? 1 : 0)} toneladas de TNT`
        : t < 1e6
          ? `${n(t / 1000, t < 1e4 ? 1 : 0)} mil toneladas de TNT`
          : t < 1e9
            ? `${n(t / 1e6, t < 1e7 ? 1 : 0)} ${t < 2e6 ? 'milhão' : 'milhões'} de toneladas de TNT`
            : `${n(t / 1e9, 1)} ${t < 2e9 ? 'bilhão' : 'bilhões'} de toneladas de TNT`,
  hiroshima: (_m, h, n) => {
    if (h >= 1.5) {
      const r = roundBombs(h);
      return 'millions' in r
        ? `cerca de ${n(r.millions!, r.digits!)} ${r.millions! < 2 ? 'milhão' : 'milhões'} de bombas de Hiroshima`
        : `cerca de ${n(r.count, 0)} bombas de Hiroshima`;
    }
    if (h >= 0.75) return 'cerca de uma bomba de Hiroshima';
    return `cerca de 1/${n(Math.round(1 / h), 0)} da bomba de Hiroshima`;
  },
  card: (c, t, h, e) => `${c}. Energia: cerca de ${t}, ${h}. ${e}`,
  frequency: (p, n) =>
    p >= 1.5
      ? `cerca de ${n(roundYear(p), 0)} vezes por ano`
      : p >= 0.75
        ? 'cerca de uma vez por ano'
        : `cerca de uma vez a cada ${n(roundEvery(1 / p), 0)} anos`,
  howOften: (f) => `No mundo, terremotos deste tamanho ou maiores acontecem ${f}.`,
  details: 'Detalhes deste terremoto (em inglês)',
  whyHeading: 'Por que um ponto de magnitude é tanto',
  why: 'Cada ponto inteiro na escala de magnitude significa ondas 10 vezes mais altas no sismógrafo e cerca de 32 vezes mais energia. Dois pontos são cerca de 1.000 vezes mais energia. Por isso um terremoto de magnitude 9 não é só um pouco pior que um de 7: ele libera tanta energia quanto uns mil de magnitude 7.',
  notShaking:
    'Magnitude não é tremor. A força com que o chão treme onde você está depende da distância, da profundidade e do terreno. Para isso, veja [o que as pessoas sentiram (em inglês)](/did-you-feel-it) ou leia [a magnitude explicada (em inglês)](/learn/magnitude). Os tremores de hoje estão em [terremotos](/pt/terremotos).',
  credit:
    'Terremotos e magnitudes do catálogo do USGS. Energia pela relação padrão de magnitude de momento; a bomba de Hiroshima é considerada como 15.000 toneladas de TNT. A frequência de cada tamanho vem das médias anuais do USGS (1 de magnitude 8 ou mais, cerca de 15 de 7 a 7,9, cerca de 134 de 6 a 6,9, cerca de 1.300 de 5 a 5,9) e dos cinco de magnitude 9 ou mais desde 1900.',
  faqHeading: 'Perguntas frequentes',
  faq: [
    {
      q: 'Quanto um terremoto de magnitude 7 é mais forte que um de 6?',
      a: 'Cerca de 32 vezes mais energia, e ondas cerca de 10 vezes maiores num sismograma. Dois pontos, de magnitude 6 para 8, são cerca de 1.000 vezes mais energia.',
    },
    {
      q: 'Qual é a diferença entre magnitude e intensidade?',
      a: 'A magnitude é um único número para o terremoto inteiro: a energia na origem. A intensidade, na escala de Mercalli modificada de I a XII, descreve o tremor e os danos em um lugar específico, então um mesmo terremoto tem muitas intensidades, mais fortes perto do epicentro.',
    },
    {
      q: 'A escala Richter ainda é usada?',
      a: 'Não para os grandes terremotos. A escala de Charles Richter, de 1935, satura acima de magnitude 7. Os serviços sismológicos usam hoje a magnitude de momento (Mw), feita para coincidir com os números de Richter em tremores moderados, mas precisa também para os maiores. O noticiário muitas vezes ainda fala em "Richter".',
    },
    {
      q: 'Um terremoto equivale a quantas bombas de Hiroshima?',
      a: 'Um terremoto de magnitude 6 libera mais ou menos a energia da bomba de Hiroshima, cerca de 15.000 toneladas de TNT. Cada ponto a mais multiplica isso por cerca de 32: um de magnitude 7 equivale a umas 32 bombas, um de 8 a umas 1.000 e um de 9 a umas 32.000. A maior parte da energia vai para quebrar e aquecer rocha, não para o tremor.',
    },
  ],
};

const de: QuakeSizeMessages = {
  path: '/de/erdbeben-vergleichen',
  home: 'Startseite',
  parent: { label: 'Erdbeben', to: '/de/erdbeben' },
  crumb: 'Stärke vergleichen',
  metaTitle: 'Erdbeben vergleichen: Wie viel stärker ist ein Beben?',
  description:
    'Vergleichen Sie zwei Erdbeben oder eine Magnitude: wie viel mehr Energie, Erschütterung und Bruchlänge, in Hiroshima-Bomben, und wie oft jede Stärke vorkommt.',
  title: 'Erdbeben vergleichen',
  lede: 'Stellen Sie zwei Erdbeben nebeneinander, vom stärksten dieses Monats bis zum stärksten je gemessenen, und sehen Sie, wie viel mehr Erschütterung, Energie und gebrochene Verwerfung das eine hat.',
  miles: false,
  benchmark: (m) => `Ein typisches Beben der Magnitude ${m}`,
  benchmarkShort: (m) => `Ein Beben der Magnitude ${m}`,
  typed: (m) => `Magnitude ${m}`,
  unnamed: 'Erdbeben',
  place: localPlace({ N: 'N', S: 'S', E: 'O', W: 'W' }, (km, dir, p) => `${km} km ${dir} von ${p}`),
  loading: 'Erdbebenkatalog wird geladen…',
  errorTitle: 'Der Katalog ist nicht verfügbar',
  errorMessage: () => 'Der Erdbebenkatalog des USGS ist nicht erreichbar. Die Vergleiche mit runden Zahlen unten funktionieren weiterhin.',
  first: 'Erstes Erdbeben',
  second: 'Zweites Erdbeben',
  recentGroup: 'Die stärksten der letzten 30 Tage',
  biggestGroup: 'Die stärksten seit 1900',
  typedGroup: 'Eingegeben',
  roundGroup: 'Runde Zahlen',
  typeAny: 'Oder eine beliebige Magnitude eingeben (1 bis 10)',
  badNumber: 'Geben Sie eine Zahl von 1 bis 10 ein.',
  sameSize: 'Etwa gleich stark',
  bigger: (l) => `Stärker: ${l}`,
  energy: (r) => [{ text: `${r}-mal`, bold: true }, { text: ' so viel freigesetzte Energie' }],
  amplitude: (r) => [{ text: `${r}-mal`, bold: true }, { text: ' so große Ausschläge auf einem Seismografen in gleicher Entfernung' }],
  fault: (b, s) => [{ text: 'Ein Bruch der Verwerfung von etwa ' }, { text: `${b} km`, bold: true }, { text: ` Länge gegenüber etwa ${s} km` }],
  faultHeading: 'Wie viel Verwerfung sich bewegte, maßstabsgetreu',
  faultLabel: (a, b) => `Typische Bruchflächen: ${a} und ${b} Quadratkilometer.`,
  faultBox: (mag, area) => `M ${mag}: ${area} km²`,
  faultNote: 'Typische Bruchfläche für jede Magnitude, aus der weltweiten Studie von Wells und Coppersmith. Echte Erdbeben weichen um das Doppelte oder mehr ab.',
  classes: {
    micro: { label: 'Mikrobeben', effects: 'Meist nicht spürbar, aber von Seismografen aufgezeichnet.' },
    minor: { label: 'Kleines Beben', effects: 'Oft spürbar, verursacht aber selten Schäden.' },
    light: { label: 'Leichtes Beben', effects: 'Gegenstände in Innenräumen wackeln und klirren spürbar. Größere Schäden sind unwahrscheinlich.' },
    moderate: { label: 'Mittelstarkes Beben', effects: 'Kann schlecht gebaute Gebäude in kleinen Gebieten schwer beschädigen.' },
    strong: { label: 'Starkes Beben', effects: 'Kann in besiedelten Gebieten von bis zu etwa 160 km Ausdehnung zerstörerisch sein.' },
    major: { label: 'Großbeben', effects: 'Kann in größeren Gebieten schwere Schäden verursachen.' },
    great: { label: 'Sehr großes Beben', effects: 'Kann in Gebieten von mehreren Hundert Kilometern Ausdehnung schwere Schäden verursachen.' },
  },
  tnt: (t, n) =>
    t < 1
      ? `${n(t * 1000, 0)} kg TNT`
      : t < 1000
        ? `${n(t, t < 10 ? 1 : 0)} Tonnen TNT`
        : t < 1e6
          ? `${n(t / 1000, t < 1e4 ? 1 : 0)} Kilotonnen TNT`
          : t < 1e9
            ? `${n(t / 1e6, t < 1e7 ? 1 : 0)} Megatonnen TNT`
            : `${n(t / 1e9, 1)} Gigatonnen TNT`,
  hiroshima: (_m, h, n) => {
    if (h >= 1.5) {
      const r = roundBombs(h);
      return 'millions' in r ? `etwa ${n(r.millions!, r.digits!)} Millionen Hiroshima-Bomben` : `etwa ${n(r.count, 0)} Hiroshima-Bomben`;
    }
    if (h >= 0.75) return 'etwa eine Hiroshima-Bombe';
    return `etwa 1/${n(Math.round(1 / h), 0)} der Hiroshima-Bombe`;
  },
  card: (c, t, h, e) => `${c}. Energie etwa ${t}, ${h}. ${e}`,
  frequency: (p, n) =>
    p >= 1.5 ? `etwa ${n(roundYear(p), 0)}-mal im Jahr` : p >= 0.75 ? 'etwa einmal im Jahr' : `etwa alle ${n(roundEvery(1 / p), 0)} Jahre`,
  howOften: (f) => `Weltweit kommen Beben dieser Stärke oder stärker ${f} vor.`,
  details: 'Details zu diesem Erdbeben (auf Englisch)',
  whyHeading: 'Warum eine Stufe der Magnitude so viel ausmacht',
  why: 'Jede ganze Stufe auf der Magnitudenskala bedeutet 10-mal höhere Ausschläge auf dem Seismografen und etwa 32-mal so viel Energie. Zwei Stufen sind etwa das 1.000-Fache an Energie. Deshalb ist ein Beben der Magnitude 9 nicht ein bisschen schlimmer als eines der Magnitude 7: Es setzt so viel Energie frei wie rund tausend Beben der Magnitude 7.',
  notShaking:
    'Magnitude ist nicht gleich Erschütterung. Wie stark der Boden bei Ihnen bebt, hängt von Entfernung, Tiefe und Untergrund ab. Dazu siehe [was Menschen gespürt haben (auf Englisch)](/did-you-feel-it) oder [die Magnitude erklärt (auf Englisch)](/learn/magnitude). Aktuelle Beben finden Sie unter [Erdbeben](/de/erdbeben).',
  credit:
    'Erdbeben und Magnituden aus dem USGS-Katalog. Energie nach der üblichen Beziehung der Momenten-Magnitude; die Hiroshima-Bombe wird mit 15.000 Tonnen TNT angesetzt. Wie oft jede Stärke vorkommt, stammt aus den Jahresmitteln des USGS (1 Beben der Magnitude 8 oder mehr, etwa 15 von 7 bis 7,9, etwa 134 von 6 bis 6,9, etwa 1.300 von 5 bis 5,9) und den fünf Beben der Magnitude 9 oder mehr seit 1900.',
  faqHeading: 'Häufige Fragen',
  faq: [
    {
      q: 'Wie viel stärker ist ein Beben der Magnitude 7 als eines der Magnitude 6?',
      a: 'Etwa 32-mal so viel Energie und etwa 10-mal so große Ausschläge im Seismogramm. Zwei Stufen, von Magnitude 6 auf 8, sind etwa das 1.000-Fache an Energie.',
    },
    {
      q: 'Was ist der Unterschied zwischen Magnitude und Intensität?',
      a: 'Die Magnitude ist eine Zahl für das ganze Beben, die Energie an seinem Herd. Die Intensität, auf der Skala EMS-98 oder der modifizierten Mercalli-Skala von I bis XII, beschreibt Erschütterung und Schäden an einem bestimmten Ort. Ein Beben hat also viele Intensitäten, die stärksten nahe dem Epizentrum.',
    },
    {
      q: 'Wird die Richterskala noch verwendet?',
      a: 'Nicht für starke Beben. Die Skala von Charles Richter aus dem Jahr 1935 stößt oberhalb von etwa Magnitude 7 an ihre Grenze. Erdbebendienste nutzen heute die Momenten-Magnitude (Mw), die bei mittelstarken Beben mit Richters Werten übereinstimmt, aber auch für die stärksten genau ist. In den Nachrichten heißt es oft trotzdem noch „Richterskala“.',
    },
    {
      q: 'Wie vielen Hiroshima-Bomben entspricht ein Erdbeben?',
      a: 'Ein Beben der Magnitude 6 setzt etwa die Energie der Hiroshima-Bombe frei, rund 15.000 Tonnen TNT. Jede Stufe mehr vervielfacht das um etwa 32: Magnitude 7 entspricht etwa 32 Bomben, 8 etwa 1.000 und 9 etwa 32.000. Der größte Teil der Energie geht in das Brechen und Erhitzen von Gestein, nicht in die Erschütterung.',
    },
  ],
};

const fr: QuakeSizeMessages = {
  path: '/fr/comparateur-de-seismes',
  home: 'Accueil',
  parent: { label: 'Séismes', to: '/fr/seismes' },
  crumb: 'Comparer la magnitude',
  metaTitle: 'Comparateur de séismes : combien de fois plus fort ?',
  description:
    'Comparez deux séismes ou une magnitude : combien de fois plus d’énergie, de secousse et de faille rompue, en bombes d’Hiroshima, et la fréquence de chaque taille.',
  title: 'Comparateur de séismes',
  lede: 'Placez deux séismes côte à côte, du plus fort de ce mois au plus fort jamais enregistré, et voyez combien de secousse, d’énergie et de faille rompue l’un a de plus que l’autre.',
  miles: false,
  benchmark: (m) => `Un séisme typique de magnitude ${m}`,
  benchmarkShort: (m) => `Un séisme de magnitude ${m}`,
  typed: (m) => `Magnitude ${m}`,
  unnamed: 'séisme',
  place: localPlace({ N: 'N', S: 'S', E: 'E', W: 'O' }, (km, dir, p) => `à ${km} km ${dir} de ${p}`),
  loading: 'Chargement du catalogue des séismes…',
  errorTitle: 'Le catalogue n’est pas disponible',
  errorMessage: () => 'Impossible de joindre le catalogue des séismes de l’USGS. Les comparaisons avec des nombres ronds ci-dessous fonctionnent toujours.',
  first: 'Premier séisme',
  second: 'Second séisme',
  recentGroup: 'Les plus forts des 30 derniers jours',
  biggestGroup: 'Les plus forts depuis 1900',
  typedGroup: 'Saisi',
  roundGroup: 'Nombres ronds',
  typeAny: 'Ou saisissez une magnitude (1 à 10)',
  badNumber: 'Saisissez un nombre de 1 à 10.',
  sameSize: 'À peu près de la même taille',
  bigger: (l) => `Le plus fort : ${l}`,
  energy: (r) => [{ text: `${r} fois`, bold: true }, { text: ' plus d’énergie libérée' }],
  amplitude: (r) => [{ text: `${r} fois`, bold: true }, { text: ' plus d’amplitude sur un sismographe à la même distance' }],
  fault: (b, s) => [{ text: 'Une rupture de faille d’environ ' }, { text: `${b} km`, bold: true }, { text: ` de long, contre environ ${s} km` }],
  faultHeading: 'La surface de faille qui a glissé, à l’échelle',
  faultLabel: (a, b) => `Surfaces de rupture typiques : ${a} et ${b} kilomètres carrés.`,
  faultBox: (mag, area) => `M ${mag} : ${area} km²`,
  faultNote: 'Surface de faille typique pour chaque magnitude, d’après l’étude mondiale de Wells et Coppersmith. Les vrais séismes varient du simple au double, voire plus.',
  classes: {
    micro: { label: 'Microséisme', effects: 'Généralement pas ressenti, mais enregistré par les sismographes.' },
    minor: { label: 'Séisme mineur', effects: 'Souvent ressenti, mais cause rarement des dégâts.' },
    light: { label: 'Séisme léger', effects: 'Les objets à l’intérieur bougent et s’entrechoquent nettement. Des dégâts importants sont peu probables.' },
    moderate: { label: 'Séisme modéré', effects: 'Peut gravement endommager les bâtiments mal construits sur de petites zones.' },
    strong: { label: 'Séisme fort', effects: 'Peut être destructeur dans des zones habitées jusqu’à environ 160 km de large.' },
    major: { label: 'Séisme majeur', effects: 'Peut causer de graves dégâts sur des zones plus étendues.' },
    great: { label: 'Très grand séisme', effects: 'Peut causer de graves dégâts sur des zones de plusieurs centaines de kilomètres.' },
  },
  tnt: (t, n) =>
    t < 1
      ? `${n(t * 1000, 0)} kg de TNT`
      : t < 1000
        ? `${n(t, t < 10 ? 1 : 0)} tonnes de TNT`
        : t < 1e6
          ? `${n(t / 1000, t < 1e4 ? 1 : 0)} kilotonnes de TNT`
          : t < 1e9
            ? `${n(t / 1e6, t < 1e7 ? 1 : 0)} mégatonnes de TNT`
            : `${n(t / 1e9, 1)} gigatonnes de TNT`,
  hiroshima: (_m, h, n) => {
    if (h >= 1.5) {
      const r = roundBombs(h);
      return 'millions' in r
        ? `environ ${n(r.millions!, r.digits!)} ${r.millions! < 2 ? 'million' : 'millions'} de bombes d’Hiroshima`
        : `environ ${n(r.count, 0)} bombes d’Hiroshima`;
    }
    if (h >= 0.75) return 'environ une bombe d’Hiroshima';
    return `environ 1/${n(Math.round(1 / h), 0)} de la bombe d’Hiroshima`;
  },
  card: (c, t, h, e) => `${c}. Énergie : environ ${t}, soit ${h}. ${e}`,
  frequency: (p, n) =>
    p >= 1.5
      ? `environ ${n(roundYear(p), 0)} fois par an`
      : p >= 0.75
        ? 'environ une fois par an'
        : `environ une fois tous les ${n(roundEvery(1 / p), 0)} ans`,
  howOften: (f) => `Dans le monde, les séismes de cette taille ou plus forts se produisent ${f}.`,
  details: 'Détails de ce séisme (en anglais)',
  whyHeading: 'Pourquoi un degré de magnitude compte autant',
  why: 'Chaque degré entier sur l’échelle de magnitude signifie des oscillations 10 fois plus grandes sur le sismographe et environ 32 fois plus d’énergie. Deux degrés, c’est environ 1\u202f000 fois plus d’énergie. C’est pourquoi un séisme de magnitude 9 n’est pas un peu pire qu’un séisme de magnitude 7 : il libère autant d’énergie qu’environ mille séismes de magnitude 7.',
  notShaking:
    'La magnitude n’est pas la secousse. La force avec laquelle le sol tremble chez vous dépend de la distance, de la profondeur et du terrain. Pour cela, voyez [ce que les gens ont ressenti (en anglais)](/did-you-feel-it) ou lisez [la magnitude expliquée (en anglais)](/learn/magnitude). Les séismes du jour sont sur [séismes](/fr/seismes).',
  credit:
    'Séismes et magnitudes du catalogue de l’USGS. Énergie selon la relation classique de la magnitude de moment ; la bombe d’Hiroshima est comptée pour 15\u202f000 tonnes de TNT. La fréquence de chaque taille vient des moyennes annuelles de l’USGS (1 de magnitude 8 ou plus, environ 15 de 7 à 7,9, environ 134 de 6 à 6,9, environ 1\u202f300 de 5 à 5,9) et des cinq séismes de magnitude 9 ou plus depuis 1900.',
  faqHeading: 'Questions fréquentes',
  faq: [
    {
      q: 'Combien de fois un séisme de magnitude 7 est-il plus fort qu’un de magnitude 6 ?',
      a: 'Environ 32 fois plus d’énergie et des ondes environ 10 fois plus grandes sur un sismogramme. Deux degrés, de la magnitude 6 à 8, c’est environ 1\u202f000 fois plus d’énergie.',
    },
    {
      q: 'Quelle différence entre magnitude et intensité ?',
      a: 'La magnitude est un seul nombre pour tout le séisme, l’énergie à sa source. L’intensité, sur l’échelle EMS-98 ou l’échelle de Mercalli modifiée de I à XII, décrit la secousse et les dégâts en un lieu donné : un même séisme a donc de nombreuses intensités, les plus fortes près de l’épicentre.',
    },
    {
      q: 'Utilise-t-on encore l’échelle de Richter ?',
      a: 'Pas pour les grands séismes. L’échelle de Charles Richter, de 1935, sature au-delà de la magnitude 7 environ. Les instituts utilisent aujourd’hui la magnitude de moment (Mw), conçue pour coïncider avec les valeurs de Richter pour les séismes modérés mais juste aussi pour les plus forts. Les médias parlent pourtant souvent encore de « l’échelle de Richter ».',
    },
    {
      q: 'Un séisme équivaut à combien de bombes d’Hiroshima ?',
      a: 'Un séisme de magnitude 6 libère à peu près l’énergie de la bombe d’Hiroshima, environ 15\u202f000 tonnes de TNT. Chaque degré de plus la multiplie par environ 32 : une magnitude 7 vaut environ 32 bombes, une 8 environ 1\u202f000 et une 9 environ 32\u202f000. L’essentiel de l’énergie sert à briser et chauffer la roche, pas à faire trembler le sol.',
    },
  ],
};

export const QUAKE_SIZE_MESSAGES: Record<Locale, QuakeSizeMessages> = { en, es, pt, de, fr };

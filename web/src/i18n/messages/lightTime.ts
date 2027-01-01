/** How long light takes (/light-travel-time and twins). */
import type { Faq } from '../../lib/faqs';
import { formatLightTime } from '../../lib/batch4';
import type { Locale } from '../locales';
import { formats } from '../format';
import { dtf, longDay } from '../batches/t06Format';

type Body = 'moon' | 'sun' | 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune' | 'pluto';
type Far = 'proxima' | 'sirius' | 'vega' | 'betelgeuse' | 'orion' | 'centre' | 'andromeda';

export interface LightTimeMessages {
  path: string;
  metaTitle: string;
  description: string;
  crumb: string;
  planetsCrumb: string | null;
  title: string;
  lede: string;
  body: Record<Body, string>;
  /** Light time in words; `ago` for the "X ago" form (German needs the dative there). */
  lt: (sec: number, ago?: boolean) => string;
  ago: (time: string) => string;
  /** Distance: `million` for the rounded big form. */
  dist: (v: number, unit: 'mi' | 'km') => string;
  sunPicked: (day: Date, time: string) => string;
  sunNow: (time: string) => string;
  sunPara: (dist: string, picked: boolean) => string;
  dateLabel: string;
  unitLabel: string;
  miles: string;
  kilometres: string;
  backToNow: string;
  nearHeading: (day: Date | null) => string;
  tableRegion: string;
  caption: string;
  cols: { looking: string; distance: string; left: string; radio: string; sunlight: string };
  radioNote: (picked: boolean) => string;
  rangeHeading: (from: number, to: number) => string;
  rangeIntro: string;
  rangeRegion: string;
  rangeCaption: (years: number) => string;
  rangeCols: { body: string; shortest: string; longest: string };
  month: (d: Date) => string;
  earlyJan: string;
  earlyJul: string;
  closestPerigee: string;
  farthestApogee: string;
  working: string;
  rangeNote: (years: number) => string;
  farHeading: string;
  far: Record<Far, { name: string; note: string }>;
  farPre: string;
  farPost: string;
  sci: (v: number, unit: 'mi' | 'km') => string;
  whyHeading: string;
  why1: string;
  why2: string;
  credit: string;
  faq: Faq[];
}

const enDay = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const enMonth = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

const en: LightTimeMessages = {
  path: '/light-travel-time',
  metaTitle: 'How long does light take from the Sun, Moon and planets?',
  description:
    'How long light and radio take from the Moon, the Sun and every planet today or on any date, closest and farthest times, and light from stars and galaxies.',
  crumb: 'Light travel time',
  planetsCrumb: 'The planets',
  title: 'How long does light take to reach us?',
  lede: 'Light is the fastest thing there is, yet sunlight is already minutes old when it reaches you. Here is how far back in time you are looking at the Moon, the Sun and every planet right now, and at stars and galaxies beyond.',
  body: {
    moon: 'The Moon',
    sun: 'The Sun',
    mercury: 'Mercury',
    venus: 'Venus',
    mars: 'Mars',
    jupiter: 'Jupiter',
    saturn: 'Saturn',
    uranus: 'Uranus',
    neptune: 'Neptune',
    pluto: 'Pluto (dwarf planet)',
  },
  lt: (s) => formatLightTime(s),
  ago: (t) => `${t} ago`,
  dist: (v, unit) =>
    v < 1e7 ? `${Math.round(v).toLocaleString('en-US')} ${unit}` : `${(v / 1e6).toLocaleString('en-US', { maximumFractionDigits: 0 })} million ${unit}`,
  sunPicked: (d, t) => `On ${enDay.format(d)}, sunlight took ${t} to reach Earth`,
  sunNow: (t) => `The sunlight on you left the Sun ${t} ago`,
  sunPara: (d, picked) =>
    `The Sun is ${d} away${picked ? ' that day' : ' right now'}. Light covers 186,282 miles (299,792 km) every second, so if the Sun vanished you would not know for over eight minutes. The time swings between about 8 minutes 10 seconds in early January, when Earth is closest, and 8 minutes 27 seconds in early July.`,
  dateLabel: 'Date',
  unitLabel: 'Distances in',
  miles: 'miles',
  kilometres: 'kilometres',
  backToNow: 'Back to now',
  nearHeading: (d) => (d ? `The solar system on ${enDay.format(d)}` : 'The solar system right now'),
  tableRegion: 'Light times, scrolls sideways on small screens',
  caption: 'Distance from Earth, light travel time, radio round trip and sunlight time for each body',
  cols: {
    looking: 'Looking at',
    distance: 'Distance from Earth',
    left: 'Light left it',
    radio: 'Radio there and back',
    sunlight: 'Sunlight reaches it in',
  },
  radioNote: (picked) =>
    `“Radio there and back” is the shortest wait for a reply from a spacecraft there, before any time to process the message. Planets’ times change by many minutes over the year as Earth and each planet move round their orbits.${picked ? '' : ' Updated every minute.'}`,
  rangeHeading: (a, b) => `Closest and farthest, ${a} to ${b}`,
  rangeIntro:
    'The shortest light time comes when a planet is on the same side of the Sun as Earth, the longest when it is on the far side. For Mars the gap is huge: a message can take three minutes or more than twenty.',
  rangeRegion: 'Closest and farthest light times, scrolls sideways on small screens',
  rangeCaption: (y) => `Shortest and longest light travel time from each body to Earth over the next ${y} years`,
  rangeCols: { body: 'Body', shortest: 'Shortest light time', longest: 'Longest light time' },
  month: (d) => enMonth.format(d),
  earlyJan: 'early January',
  earlyJul: 'early July',
  closestPerigee: 'at the closest perigee',
  farthestApogee: 'at the farthest apogee',
  working: 'Working out…',
  rangeNote: (y) => `Worked out in your browser by stepping through every day of the ${y} years; months shown are when the extreme falls.`,
  farHeading: 'Beyond the solar system',
  far: {
    proxima: { name: 'Proxima Centauri', note: 'the nearest star to the Sun' },
    sirius: { name: 'Sirius', note: 'the brightest star in the night sky' },
    vega: { name: 'Vega', note: 'bright summer star overhead in the evening' },
    betelgeuse: { name: 'Betelgeuse', note: 'the red shoulder of Orion (estimates range from about 500 to 650)' },
    orion: { name: 'The Orion Nebula', note: 'the nearest big star nursery' },
    centre: { name: 'The centre of the Milky Way', note: 'home of the black hole Sagittarius A*' },
    andromeda: { name: 'The Andromeda Galaxy', note: 'the farthest thing most people can see without a telescope' },
  },
  farPre: ': the light you see left it about ',
  farPost: ' ago',
  sci: (v, unit) => `${v.toExponential(1).replace('e+', ' × 10^')} ${unit === 'km' ? 'km' : 'miles'}`,
  whyHeading: 'Why it matters',
  why1: 'Every look into space is a look into the past. Radio messages to Mars rovers take several minutes each way, so they are driven with commands sent ahead, not with a joystick. When we see Andromeda, we see light that left it before modern humans existed.',
  why2: 'See where the planets are on the [solar system map](/planetary-positions), the signal time to Voyager and other probes on [where the spacecraft are](/spacecraft), the stars within 20 light years on [the nearest stars](/nearest-stars), or how far the universe goes back on the [cosmic timeline](/cosmic-timeline).',
  credit:
    'Solar system distances computed in your browser with astronomy-engine; light speed 299,792.458 km/s. Star and galaxy distances rounded from published measurements.',
  faq: [],
};

type Units = { s: [string, string]; min: [string, string]; h: [string, string]; d: [string, string]; y: [string, string]; and: string };
/** Light time in a language, with singular and plural units. */
function timeWords(l: Exclude<Locale, 'en'>, u: Units, uAgo?: Partial<Units>) {
  const f = formats(l);
  return (sec: number, ago = false): string => {
    const U = { ...u, ...(ago ? uAgo : {}) } as Units;
    // Portuguese and French use the singular below 2 ("1,3 segundo", "1,3 seconde"); Spanish and German only for exactly 1.
    const singular = (n: number) => (l === 'pt' || l === 'fr' ? n < 2 : n === 1);
    const w = (n: number, [one, many]: [string, string], text?: string) => `${text ?? f.int(n)} ${singular(n) ? one : many}`;
    if (sec < 60) return sec < 10 ? w(Number(sec.toFixed(1)), U.s, f.num(sec, 1)) : w(Math.round(sec), U.s);
    if (sec < 3600) {
      const m = Math.floor(sec / 60);
      const s = Math.round(sec % 60);
      return s === 0 || m >= 10 ? w(Math.round(sec / 60), U.min) : `${w(m, U.min)}${U.and}${w(s, U.s)}`;
    }
    if (sec < 86_400 * 2) {
      const h = Math.floor(sec / 3600);
      const m = Math.round((sec % 3600) / 60);
      return m ? `${w(h, U.h)}${U.and}${w(m, U.min)}` : w(h, U.h);
    }
    const yr = sec / (365.25 * 86_400);
    if (yr < 1) return w(Math.round(sec / 86_400), U.d);
    return yr < 10 ? w(Number(yr.toFixed(1)), U.y, f.num(yr, 1)) : w(Math.round(yr), U.y);
  };
}
const monthShort = (l: Locale) => (d: Date) => dtf(l, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d);
const sciIn = (l: Locale, miles: string) => (v: number, unit: 'mi' | 'km') => {
  const [m, e] = v.toExponential(1).split('e+');
  return `${formats(l).num(Number(m), 1)} × 10^${e} ${unit === 'km' ? 'km' : miles}`;
};
const bigIn = (l: Locale, million: (n: string, unit: string) => string, miles: string) => (v: number, unit: 'mi' | 'km') => {
  const f = formats(l);
  const u = unit === 'km' ? 'km' : miles;
  return v < 1e7 ? `${f.int(Math.round(v))} ${u}` : million(f.int(Math.round(v / 1e6)), u);
};

const es: LightTimeMessages = {
  path: '/es/cuanto-tarda-la-luz',
  metaTitle: '¿Cuánto tarda la luz del Sol, la Luna y los planetas?',
  description:
    'Cuánto tardan la luz y las ondas de radio desde la Luna, el Sol y cada planeta hoy o en cualquier fecha, sus mínimos y máximos, y la luz de estrellas y galaxias.',
  crumb: 'Cuánto tarda la luz',
  planetsCrumb: null,
  title: '¿Cuánto tarda la luz en llegar hasta nosotros?',
  lede: 'La luz es lo más rápido que existe y, aun así, la luz del Sol ya tiene varios minutos cuando te llega. Aquí ves cuánto tiempo atrás estás mirando la Luna, el Sol y cada planeta ahora mismo, y también las estrellas y galaxias más lejanas.',
  body: {
    moon: 'Luna',
    sun: 'Sol',
    mercury: 'Mercurio',
    venus: 'Venus',
    mars: 'Marte',
    jupiter: 'Júpiter',
    saturn: 'Saturno',
    uranus: 'Urano',
    neptune: 'Neptuno',
    pluto: 'Plutón (planeta enano)',
  },
  lt: timeWords('es', { s: ['segundo', 'segundos'], min: ['minuto', 'minutos'], h: ['hora', 'horas'], d: ['día', 'días'], y: ['año', 'años'], and: ' y ' }),
  ago: (t) => `hace ${t}`,
  dist: bigIn('es', (n, u) => `${n} millones de ${u}`, 'millas'),
  sunPicked: (d, t) => `El ${longDay('es', d, 'UTC')}, la luz del Sol tardó ${t} en llegar a la Tierra`,
  sunNow: (t) => `La luz del Sol que te ilumina salió del Sol hace ${t}`,
  sunPara: (d, picked) =>
    `El Sol está a ${d}${picked ? ' ese día' : ' en este momento'}. La luz recorre 299.792 km cada segundo, así que si el Sol desapareciera no te enterarías hasta pasados más de ocho minutos. El tiempo varía entre unos 8 minutos y 10 segundos a principios de enero, cuando la Tierra está más cerca, y 8 minutos y 27 segundos a principios de julio.`,
  dateLabel: 'Fecha',
  unitLabel: 'Distancias en',
  miles: 'millas',
  kilometres: 'kilómetros',
  backToNow: 'Volver a ahora',
  nearHeading: (d) => (d ? `El sistema solar el ${longDay('es', d, 'UTC')}` : 'El sistema solar ahora mismo'),
  tableRegion: 'Tiempos de la luz; en pantallas pequeñas, desplázate de lado',
  caption: 'Distancia a la Tierra, tiempo de la luz, ida y vuelta de una señal de radio y tiempo de la luz del Sol para cada astro',
  cols: {
    looking: 'Astro',
    distance: 'Distancia a la Tierra',
    left: 'La luz salió de allí',
    radio: 'Radio ida y vuelta',
    sunlight: 'La luz del Sol llega en',
  },
  radioNote: (picked) =>
    `«Radio ida y vuelta» es lo mínimo que se tarda en recibir respuesta de una nave que esté allí, sin contar el tiempo para procesar el mensaje. Los tiempos de los planetas cambian muchos minutos a lo largo del año, a medida que la Tierra y cada planeta recorren sus órbitas.${picked ? '' : ' Se actualiza cada minuto.'}`,
  rangeHeading: (a, b) => `Lo más cerca y lo más lejos, de ${a} a ${b}`,
  rangeIntro:
    'El tiempo más corto se da cuando un planeta está del mismo lado del Sol que la Tierra, y el más largo cuando está al otro lado. En Marte la diferencia es enorme: un mensaje puede tardar tres minutos o más de veinte.',
  rangeRegion: 'Tiempos mínimos y máximos de la luz; en pantallas pequeñas, desplázate de lado',
  rangeCaption: (y) => `Tiempo más corto y más largo que tarda la luz de cada astro en llegar a la Tierra en los próximos ${y} años`,
  rangeCols: { body: 'Astro', shortest: 'Tiempo más corto', longest: 'Tiempo más largo' },
  month: monthShort('es'),
  earlyJan: 'a principios de enero',
  earlyJul: 'a principios de julio',
  closestPerigee: 'en el perigeo más cercano',
  farthestApogee: 'en el apogeo más lejano',
  working: 'Calculando…',
  rangeNote: (y) => `Calculado en tu navegador recorriendo cada día de los ${y} años; los meses indican cuándo se alcanza el extremo.`,
  farHeading: 'Más allá del sistema solar',
  far: {
    proxima: { name: 'Próxima Centauri', note: 'la estrella más cercana al Sol' },
    sirius: { name: 'Sirio', note: 'la estrella más brillante del cielo nocturno' },
    vega: { name: 'Vega', note: 'estrella brillante de la constelación de la Lira' },
    betelgeuse: { name: 'Betelgeuse', note: 'el hombro rojo de Orión (las estimaciones van de unos 500 a 650)' },
    orion: { name: 'La nebulosa de Orión', note: 'la gran guardería de estrellas más cercana' },
    centre: { name: 'El centro de la Vía Láctea', note: 'donde está el agujero negro Sagitario A*' },
    andromeda: { name: 'La galaxia de Andrómeda', note: 'lo más lejano que la mayoría de la gente puede ver sin telescopio' },
  },
  farPre: ': la luz que ves salió de allí hace unos ',
  farPost: '',
  sci: sciIn('es', 'millas'),
  whyHeading: 'Por qué importa',
  why1: 'Mirar al espacio es mirar al pasado. Los mensajes de radio a los rovers de Marte tardan varios minutos en cada sentido, así que se manejan con órdenes enviadas por adelantado, no con un joystick. Cuando vemos Andrómeda, vemos luz que salió de ella antes de que existieran los seres humanos modernos.',
  why2: 'Mira dónde están los planetas en el [mapa del sistema solar (en inglés)](/planetary-positions), el tiempo de la señal hasta la Voyager y otras sondas en [dónde están las naves (en inglés)](/spacecraft), las estrellas a menos de 20 años luz en [las estrellas más cercanas (en inglés)](/nearest-stars) o hasta dónde se remonta el universo en la [línea del tiempo cósmica (en inglés)](/cosmic-timeline).',
  credit:
    'Distancias del sistema solar calculadas en tu navegador con astronomy-engine; velocidad de la luz: 299.792,458 km/s. Distancias de estrellas y galaxias redondeadas a partir de mediciones publicadas.',
  faq: [
    {
      q: '¿Cuánto tarda la luz del Sol en llegar a la Tierra?',
      a: 'Unos 8 minutos y 20 segundos de media: desde unos 8 minutos y 10 segundos a principios de enero, cuando la Tierra está más cerca del Sol, hasta unos 8 minutos y 27 segundos a principios de julio, cuando está más lejos.',
    },
    { q: '¿Cuánto es un año luz?', a: 'Unos 9,46 billones de kilómetros, la distancia que recorre la luz en un año.' },
    {
      q: '¿Cuánto tarda un mensaje en llegar a Marte?',
      a: 'Entre unos 3 y 22 minutos en cada sentido, según dónde estén la Tierra y Marte en sus órbitas, así que una respuesta tarda al menos el doble. La tabla de arriba da el tiempo de hoy y el más corto y el más largo de los próximos 20 años.',
    },
    {
      q: '¿Cuánto tarda la luz del Sol en llegar a los demás planetas?',
      a: 'Unos 3 minutos hasta Mercurio, 6 hasta Venus, 13 hasta Marte, 43 hasta Júpiter, 80 hasta Saturno, 2 horas y 40 minutos hasta Urano y algo más de 4 horas hasta Neptuno, con pequeñas variaciones porque cada órbita acerca o aleja el planeta del Sol.',
    },
  ],
};

const pt: LightTimeMessages = {
  path: '/pt/quanto-tempo-a-luz-leva',
  metaTitle: 'Quanto tempo a luz leva do Sol, da Lua e dos planetas?',
  description:
    'Quanto tempo a luz e o rádio levam da Lua, do Sol e de cada planeta hoje ou em qualquer data, os tempos mínimos e máximos e a luz das estrelas e galáxias.',
  crumb: 'Quanto tempo a luz leva',
  planetsCrumb: null,
  title: 'Quanto tempo a luz leva para chegar até nós?',
  lede: 'A luz é a coisa mais rápida que existe, mas a luz do Sol já tem alguns minutos quando chega até você. Veja quanto tempo no passado você está olhando ao ver a Lua, o Sol e cada planeta agora, e também as estrelas e galáxias mais distantes.',
  body: {
    moon: 'Lua',
    sun: 'Sol',
    mercury: 'Mercúrio',
    venus: 'Vênus',
    mars: 'Marte',
    jupiter: 'Júpiter',
    saturn: 'Saturno',
    uranus: 'Urano',
    neptune: 'Netuno',
    pluto: 'Plutão (planeta anão)',
  },
  lt: timeWords('pt', { s: ['segundo', 'segundos'], min: ['minuto', 'minutos'], h: ['hora', 'horas'], d: ['dia', 'dias'], y: ['ano', 'anos'], and: ' e ' }),
  ago: (t) => `há ${t}`,
  dist: bigIn('pt', (n, u) => `${n} milhões de ${u}`, 'milhas'),
  sunPicked: (d, t) => `Em ${longDay('pt', d, 'UTC')}, a luz do Sol levou ${t} para chegar à Terra`,
  sunNow: (t) => `A luz do Sol que chega até você saiu do Sol há ${t}`,
  sunPara: (d, picked) =>
    `O Sol está a ${d}${picked ? ' nesse dia' : ' agora'}. A luz percorre 299.792 km a cada segundo, então, se o Sol sumisse, você só saberia depois de mais de oito minutos. O tempo varia entre cerca de 8 minutos e 10 segundos no começo de janeiro, quando a Terra está mais perto, e 8 minutos e 27 segundos no começo de julho.`,
  dateLabel: 'Data',
  unitLabel: 'Distâncias em',
  miles: 'milhas',
  kilometres: 'quilômetros',
  backToNow: 'Voltar para agora',
  nearHeading: (d) => (d ? `O Sistema Solar em ${longDay('pt', d, 'UTC')}` : 'O Sistema Solar agora'),
  tableRegion: 'Tempos da luz; em telas pequenas, role para o lado',
  caption: 'Distância da Terra, tempo da luz, ida e volta de um sinal de rádio e tempo da luz do Sol para cada astro',
  cols: {
    looking: 'Astro',
    distance: 'Distância da Terra',
    left: 'A luz saiu de lá',
    radio: 'Rádio ida e volta',
    sunlight: 'A luz do Sol chega em',
  },
  radioNote: (picked) =>
    `“Rádio ida e volta” é a espera mínima por uma resposta de uma nave que esteja lá, sem contar o tempo para processar a mensagem. Os tempos dos planetas mudam muitos minutos ao longo do ano, conforme a Terra e cada planeta percorrem suas órbitas.${picked ? '' : ' Atualizado a cada minuto.'}`,
  rangeHeading: (a, b) => `Mais perto e mais longe, de ${a} a ${b}`,
  rangeIntro:
    'O tempo mais curto acontece quando o planeta está do mesmo lado do Sol que a Terra, e o mais longo quando está do outro lado. Para Marte a diferença é enorme: uma mensagem pode levar três minutos ou mais de vinte.',
  rangeRegion: 'Tempos mínimos e máximos da luz; em telas pequenas, role para o lado',
  rangeCaption: (y) => `Menor e maior tempo que a luz de cada astro leva até a Terra nos próximos ${y} anos`,
  rangeCols: { body: 'Astro', shortest: 'Menor tempo', longest: 'Maior tempo' },
  month: monthShort('pt'),
  earlyJan: 'no começo de janeiro',
  earlyJul: 'no começo de julho',
  closestPerigee: 'no perigeu mais próximo',
  farthestApogee: 'no apogeu mais distante',
  working: 'Calculando…',
  rangeNote: (y) => `Calculado no seu navegador, dia a dia ao longo dos ${y} anos; os meses mostram quando cai o extremo.`,
  farHeading: 'Além do Sistema Solar',
  far: {
    proxima: { name: 'Proxima Centauri', note: 'a estrela mais próxima do Sol' },
    sirius: { name: 'Sírius', note: 'a estrela mais brilhante do céu noturno' },
    vega: { name: 'Vega', note: 'estrela brilhante da constelação de Lira' },
    betelgeuse: { name: 'Betelgeuse', note: 'o ombro vermelho de Órion (as estimativas vão de uns 500 a 650)' },
    orion: { name: 'A Nebulosa de Órion', note: 'o grande berçário de estrelas mais próximo' },
    centre: { name: 'O centro da Via Láctea', note: 'onde fica o buraco negro Sagitário A*' },
    andromeda: { name: 'A Galáxia de Andrômeda', note: 'a coisa mais distante que a maioria das pessoas consegue ver sem telescópio' },
  },
  farPre: ': a luz que você vê saiu de lá há cerca de ',
  farPost: '',
  sci: sciIn('pt', 'milhas'),
  whyHeading: 'Por que isso importa',
  why1: 'Todo olhar para o espaço é um olhar para o passado. As mensagens de rádio para os rovers em Marte levam vários minutos em cada sentido, então eles são guiados com comandos enviados com antecedência, não com um joystick. Quando vemos Andrômeda, vemos uma luz que saiu de lá antes de existirem os seres humanos modernos.',
  why2: 'Veja onde estão os planetas no [mapa do Sistema Solar (em inglês)](/planetary-positions), o tempo do sinal até a Voyager e outras sondas em [onde estão as naves (em inglês)](/spacecraft), as estrelas a menos de 20 anos-luz em [as estrelas mais próximas (em inglês)](/nearest-stars) ou até onde o universo remonta na [linha do tempo cósmica (em inglês)](/cosmic-timeline).',
  credit:
    'Distâncias no Sistema Solar calculadas no seu navegador com astronomy-engine; velocidade da luz: 299.792,458 km/s. Distâncias de estrelas e galáxias arredondadas de medições publicadas.',
  faq: [
    {
      q: 'Quanto tempo a luz do Sol leva para chegar à Terra?',
      a: 'Cerca de 8 minutos e 20 segundos, em média: de uns 8 minutos e 10 segundos no começo de janeiro, quando a Terra está mais perto do Sol, a uns 8 minutos e 27 segundos no começo de julho, quando está mais longe.',
    },
    { q: 'Quanto é um ano-luz?', a: 'Cerca de 9,46 trilhões de quilômetros, a distância que a luz percorre em um ano.' },
    {
      q: 'Quanto tempo uma mensagem leva para chegar a Marte?',
      a: 'Entre cerca de 3 e 22 minutos em cada sentido, dependendo de onde a Terra e Marte estão em suas órbitas; uma resposta leva pelo menos o dobro. A tabela acima mostra o tempo de hoje e o menor e o maior dos próximos 20 anos.',
    },
    {
      q: 'Quanto tempo a luz do Sol leva para chegar aos outros planetas?',
      a: 'Cerca de 3 minutos até Mercúrio, 6 até Vênus, 13 até Marte, 43 até Júpiter, 80 até Saturno, 2 horas e 40 minutos até Urano e pouco mais de 4 horas até Netuno, variando um pouco conforme cada órbita aproxima ou afasta o planeta do Sol.',
    },
  ],
};

const de: LightTimeMessages = {
  path: '/de/lichtlaufzeit',
  metaTitle: 'Lichtlaufzeit: Wie lange braucht das Licht von Sonne und Mond?',
  description:
    'Wie lange Licht und Funk vom Mond, von der Sonne und jedem Planeten heute oder an jedem Datum brauchen, die Extremwerte und das Licht ferner Sterne.',
  crumb: 'Lichtlaufzeit',
  planetsCrumb: null,
  title: 'Wie lange braucht das Licht bis zu uns?',
  lede: 'Licht ist das Schnellste, was es gibt, und doch ist das Sonnenlicht schon Minuten alt, wenn es Sie erreicht. Hier sehen Sie, wie weit Sie in die Vergangenheit blicken, wenn Sie gerade den Mond, die Sonne und jeden Planeten betrachten, und bei Sternen und Galaxien noch weiter.',
  body: {
    moon: 'Mond',
    sun: 'Sonne',
    mercury: 'Merkur',
    venus: 'Venus',
    mars: 'Mars',
    jupiter: 'Jupiter',
    saturn: 'Saturn',
    uranus: 'Uranus',
    neptune: 'Neptun',
    pluto: 'Pluto (Zwergplanet)',
  },
  lt: timeWords(
    'de',
    { s: ['Sekunde', 'Sekunden'], min: ['Minute', 'Minuten'], h: ['Stunde', 'Stunden'], d: ['Tag', 'Tage'], y: ['Jahr', 'Jahre'], and: ' ' },
    { d: ['Tag', 'Tagen'], y: ['Jahr', 'Jahren'] },
  ),
  ago: (t) => `vor ${t}`,
  dist: bigIn('de', (n, u) => `${n} Millionen ${u}`, 'Meilen'),
  sunPicked: (d, t) => `Am ${longDay('de', d, 'UTC')} brauchte das Sonnenlicht ${t} bis zur Erde`,
  sunNow: (t) => `Das Sonnenlicht, das Sie gerade trifft, hat die Sonne vor ${t} verlassen`,
  sunPara: (d, picked) =>
    `Die Sonne ist ${picked ? 'an diesem Tag' : 'gerade'} ${d} entfernt. Licht legt jede Sekunde 299.792 km zurück; würde die Sonne verschwinden, bemerkten Sie es also erst nach über acht Minuten. Die Zeit schwankt zwischen etwa 8 Minuten 10 Sekunden Anfang Januar, wenn die Erde der Sonne am nächsten ist, und 8 Minuten 27 Sekunden Anfang Juli.`,
  dateLabel: 'Datum',
  unitLabel: 'Entfernungen in',
  miles: 'Meilen',
  kilometres: 'Kilometern',
  backToNow: 'Zurück zu jetzt',
  nearHeading: (d) => (d ? `Das Sonnensystem am ${longDay('de', d, 'UTC')}` : 'Das Sonnensystem gerade jetzt'),
  tableRegion: 'Lichtlaufzeiten, auf kleinen Bildschirmen seitlich scrollbar',
  caption: 'Entfernung von der Erde, Lichtlaufzeit, Funksignal hin und zurück und Laufzeit des Sonnenlichts für jeden Himmelskörper',
  cols: {
    looking: 'Himmelskörper',
    distance: 'Entfernung von der Erde',
    left: 'Das Licht ging los',
    radio: 'Funk hin und zurück',
    sunlight: 'Sonnenlicht braucht bis dorthin',
  },
  radioNote: (picked) =>
    `„Funk hin und zurück“ ist die kürzeste Wartezeit auf eine Antwort von einer Raumsonde dort, ohne die Zeit zum Verarbeiten der Nachricht. Die Zeiten der Planeten ändern sich im Lauf des Jahres um viele Minuten, weil die Erde und jeder Planet auf ihren Bahnen weiterziehen.${picked ? '' : ' Jede Minute aktualisiert.'}`,
  rangeHeading: (a, b) => `Am nächsten und am fernsten, ${a} bis ${b}`,
  rangeIntro:
    'Die kürzeste Lichtlaufzeit gibt es, wenn ein Planet auf derselben Seite der Sonne steht wie die Erde, die längste, wenn er auf der anderen Seite steht. Beim Mars ist der Unterschied riesig: Eine Nachricht braucht drei Minuten oder mehr als zwanzig.',
  rangeRegion: 'Kürzeste und längste Lichtlaufzeiten, auf kleinen Bildschirmen seitlich scrollbar',
  rangeCaption: (y) => `Kürzeste und längste Lichtlaufzeit von jedem Himmelskörper zur Erde in den nächsten ${y} Jahren`,
  rangeCols: { body: 'Himmelskörper', shortest: 'Kürzeste Lichtlaufzeit', longest: 'Längste Lichtlaufzeit' },
  month: monthShort('de'),
  earlyJan: 'Anfang Januar',
  earlyJul: 'Anfang Juli',
  closestPerigee: 'im nächsten Perigäum',
  farthestApogee: 'im fernsten Apogäum',
  working: 'Wird berechnet …',
  rangeNote: (y) => `In Ihrem Browser Tag für Tag über die ${y} Jahre berechnet; die Monate zeigen, wann der Extremwert eintritt.`,
  farHeading: 'Jenseits des Sonnensystems',
  far: {
    proxima: { name: 'Proxima Centauri', note: 'der sonnennächste Stern' },
    sirius: { name: 'Sirius', note: 'der hellste Stern am Nachthimmel' },
    vega: { name: 'Wega', note: 'heller Sommerstern, abends hoch am Himmel' },
    betelgeuse: { name: 'Beteigeuze', note: 'die rote Schulter des Orion (Schätzungen reichen von etwa 500 bis 650)' },
    orion: { name: 'Der Orionnebel', note: 'die nächste große Sternentstehungsregion' },
    centre: { name: 'Das Zentrum der Milchstraße', note: 'Heimat des Schwarzen Lochs Sagittarius A*' },
    andromeda: { name: 'Die Andromedagalaxie', note: 'das Fernste, was die meisten Menschen ohne Teleskop sehen können' },
  },
  farPre: ': Das Licht, das Sie sehen, ging dort vor etwa ',
  farPost: ' los',
  sci: sciIn('de', 'Meilen'),
  whyHeading: 'Warum das wichtig ist',
  why1: 'Jeder Blick ins All ist ein Blick in die Vergangenheit. Funksprüche an die Marsrover brauchen in jede Richtung mehrere Minuten, deshalb werden sie mit vorab gesendeten Befehlen gesteuert, nicht mit einem Joystick. Wenn wir Andromeda sehen, sehen wir Licht, das dort losging, bevor es den modernen Menschen gab.',
  why2: 'Wo die Planeten stehen, zeigt die [Karte des Sonnensystems (auf Englisch)](/planetary-positions), die Signallaufzeit zu Voyager und anderen Sonden die Seite [Wo die Raumsonden sind (auf Englisch)](/spacecraft), die Sterne im Umkreis von 20 Lichtjahren [die nächsten Sterne (auf Englisch)](/nearest-stars) und wie weit das Universum zurückreicht die [kosmische Zeitleiste (auf Englisch)](/cosmic-timeline).',
  credit:
    'Entfernungen im Sonnensystem in Ihrem Browser mit astronomy-engine berechnet; Lichtgeschwindigkeit 299.792,458 km/s. Entfernungen von Sternen und Galaxien gerundet nach veröffentlichten Messungen.',
  faq: [
    {
      q: 'Wie lange braucht das Licht von der Sonne zur Erde?',
      a: 'Im Mittel etwa 8 Minuten 20 Sekunden: von etwa 8 Minuten 10 Sekunden Anfang Januar, wenn die Erde der Sonne am nächsten ist, bis etwa 8 Minuten 27 Sekunden Anfang Juli, wenn sie am weitesten entfernt ist.',
    },
    { q: 'Wie weit ist ein Lichtjahr?', a: 'Etwa 9,46 Billionen Kilometer, die Strecke, die Licht in einem Jahr zurücklegt.' },
    {
      q: 'Wie lange braucht eine Nachricht zum Mars?',
      a: 'Je nach Stellung von Erde und Mars auf ihren Bahnen zwischen etwa 3 und 22 Minuten pro Richtung, eine Antwort also mindestens doppelt so lange. Die Tabelle oben nennt die heutige Zeit und die kürzeste und längste der nächsten 20 Jahre.',
    },
    {
      q: 'Wie lange braucht das Sonnenlicht zu den anderen Planeten?',
      a: 'Etwa 3 Minuten bis zum Merkur, 6 bis zur Venus, 13 bis zum Mars, 43 bis zum Jupiter, 80 bis zum Saturn, 2 Stunden 40 Minuten bis zum Uranus und gut 4 Stunden bis zum Neptun; die Werte schwanken etwas, weil jede Bahn den Planeten näher an die Sonne heran- oder weiter von ihr wegführt.',
    },
  ],
};

const fr: LightTimeMessages = {
  path: '/fr/temps-lumiere',
  metaTitle: 'Temps-lumière : combien de temps met la lumière du Soleil ?',
  description:
    'Le temps que mettent la lumière et la radio depuis la Lune, le Soleil et chaque planète, aujourd’hui ou à toute date, et la lumière des étoiles lointaines.',
  crumb: 'Temps-lumière',
  planetsCrumb: null,
  title: 'Combien de temps met la lumière pour nous parvenir ?',
  lede: 'Rien ne va plus vite que la lumière, et pourtant la lumière du Soleil a déjà plusieurs minutes quand elle vous atteint. Voici jusqu’où vous remontez dans le temps en regardant la Lune, le Soleil et chaque planète en ce moment, et bien plus loin avec les étoiles et les galaxies.',
  body: {
    moon: 'Lune',
    sun: 'Soleil',
    mercury: 'Mercure',
    venus: 'Vénus',
    mars: 'Mars',
    jupiter: 'Jupiter',
    saturn: 'Saturne',
    uranus: 'Uranus',
    neptune: 'Neptune',
    pluto: 'Pluton (planète naine)',
  },
  lt: timeWords('fr', { s: ['seconde', 'secondes'], min: ['minute', 'minutes'], h: ['heure', 'heures'], d: ['jour', 'jours'], y: ['an', 'ans'], and: ' ' }),
  ago: (t) => `il y a ${t}`,
  dist: bigIn('fr', (n, u) => `${n} millions de ${u}`, 'miles'),
  sunPicked: (d, t) => `Le ${longDay('fr', d, 'UTC')}, la lumière du Soleil a mis ${t} pour atteindre la Terre`,
  sunNow: (t) => `La lumière du Soleil qui vous éclaire a quitté le Soleil il y a ${t}`,
  sunPara: (d, picked) =>
    `Le Soleil est à ${d}${picked ? ' ce jour-là' : ' en ce moment'}. La lumière parcourt 299 792 km chaque seconde : si le Soleil disparaissait, vous ne le sauriez qu’au bout de plus de huit minutes. Ce temps varie entre environ 8 minutes 10 secondes début janvier, quand la Terre est au plus près, et 8 minutes 27 secondes début juillet.`,
  dateLabel: 'Date',
  unitLabel: 'Distances en',
  miles: 'miles',
  kilometres: 'kilomètres',
  backToNow: 'Revenir à maintenant',
  nearHeading: (d) => (d ? `Le système solaire le ${longDay('fr', d, 'UTC')}` : 'Le système solaire en ce moment'),
  tableRegion: 'Temps-lumière, défilement horizontal sur petit écran',
  caption: 'Distance à la Terre, temps-lumière, aller-retour radio et temps de trajet de la lumière du Soleil pour chaque astre',
  cols: {
    looking: 'Astre',
    distance: 'Distance à la Terre',
    left: 'La lumière en est partie',
    radio: 'Aller-retour radio',
    sunlight: 'La lumière du Soleil y arrive en',
  },
  radioNote: (picked) =>
    `« Aller-retour radio » est le délai minimal pour recevoir la réponse d’une sonde qui s’y trouve, sans compter le temps de traitement du message. Les temps des planètes varient de nombreuses minutes au fil de l’année, à mesure que la Terre et chaque planète avancent sur leur orbite.${picked ? '' : ' Mis à jour chaque minute.'}`,
  rangeHeading: (a, b) => `Au plus près et au plus loin, de ${a} à ${b}`,
  rangeIntro:
    'Le temps le plus court arrive quand une planète est du même côté du Soleil que la Terre, le plus long quand elle est de l’autre côté. Pour Mars, l’écart est énorme : un message peut mettre trois minutes ou plus de vingt.',
  rangeRegion: 'Temps-lumière minimum et maximum, défilement horizontal sur petit écran',
  rangeCaption: (y) => `Temps-lumière le plus court et le plus long entre chaque astre et la Terre au cours des ${y} prochaines années`,
  rangeCols: { body: 'Astre', shortest: 'Temps le plus court', longest: 'Temps le plus long' },
  month: monthShort('fr'),
  earlyJan: 'début janvier',
  earlyJul: 'début juillet',
  closestPerigee: 'au périgée le plus proche',
  farthestApogee: 'à l’apogée le plus lointain',
  working: 'Calcul en cours…',
  rangeNote: (y) => `Calculé dans votre navigateur jour après jour sur les ${y} années ; les mois indiqués sont ceux où tombe l’extrême.`,
  farHeading: 'Au-delà du système solaire',
  far: {
    proxima: { name: 'Proxima du Centaure', note: 'l’étoile la plus proche du Soleil' },
    sirius: { name: 'Sirius', note: 'l’étoile la plus brillante du ciel nocturne' },
    vega: { name: 'Véga', note: 'brillante étoile d’été, haut dans le ciel le soir' },
    betelgeuse: { name: 'Bételgeuse', note: 'l’épaule rouge d’Orion (les estimations vont d’environ 500 à 650)' },
    orion: { name: 'La nébuleuse d’Orion', note: 'la grande pouponnière d’étoiles la plus proche' },
    centre: { name: 'Le centre de la Voie lactée', note: 'où se trouve le trou noir Sagittarius A*' },
    andromeda: { name: 'La galaxie d’Andromède', note: 'l’objet le plus lointain que la plupart des gens peuvent voir sans télescope' },
  },
  farPre: ' : la lumière que vous voyez en est partie il y a environ ',
  farPost: '',
  sci: sciIn('fr', 'miles'),
  whyHeading: 'Pourquoi c’est important',
  why1: 'Regarder l’espace, c’est regarder le passé. Les messages radio vers les rovers martiens mettent plusieurs minutes dans chaque sens : on les pilote avec des commandes envoyées à l’avance, pas avec un joystick. Quand nous voyons Andromède, nous voyons une lumière partie avant l’apparition des humains modernes.',
  why2: 'Voyez où sont les planètes sur la [carte du système solaire (en anglais)](/planetary-positions), le temps de signal vers Voyager et les autres sondes sur [où sont les sondes (en anglais)](/spacecraft), les étoiles à moins de 20 années-lumière sur [les étoiles les plus proches (en anglais)](/nearest-stars), ou jusqu’où remonte l’Univers sur la [frise cosmique (en anglais)](/cosmic-timeline).',
  credit:
    'Distances dans le système solaire calculées dans votre navigateur avec astronomy-engine ; vitesse de la lumière : 299 792,458 km/s. Distances des étoiles et des galaxies arrondies d’après des mesures publiées.',
  faq: [
    {
      q: 'Combien de temps met la lumière du Soleil pour arriver sur Terre ?',
      a: 'Environ 8 minutes 20 secondes en moyenne : d’environ 8 minutes 10 secondes début janvier, quand la Terre est au plus près du Soleil, à environ 8 minutes 27 secondes début juillet, quand elle en est au plus loin.',
    },
    { q: 'Combien mesure une année-lumière ?', a: 'Environ 9 460 milliards de kilomètres, la distance que parcourt la lumière en un an.' },
    {
      q: 'Combien de temps met un message pour atteindre Mars ?',
      a: 'Entre environ 3 et 22 minutes dans chaque sens, selon la position de la Terre et de Mars sur leur orbite : une réponse prend donc au moins le double. Le tableau ci-dessus donne le temps d’aujourd’hui et le plus court et le plus long des 20 prochaines années.',
    },
    {
      q: 'Combien de temps met la lumière du Soleil pour atteindre les autres planètes ?',
      a: 'Environ 3 minutes jusqu’à Mercure, 6 jusqu’à Vénus, 13 jusqu’à Mars, 43 jusqu’à Jupiter, 80 jusqu’à Saturne, 2 heures 40 minutes jusqu’à Uranus et un peu plus de 4 heures jusqu’à Neptune, avec de légères variations car chaque orbite rapproche ou éloigne la planète du Soleil.',
    },
  ],
};

export const LIGHT_TIME_MESSAGES: Record<Locale, LightTimeMessages> = { en, es, pt, de, fr };

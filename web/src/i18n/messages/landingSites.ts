/** Moon landing sites (/moon-landing-sites and twins). */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';
import { formats } from '../format';
import { atClock, dtf, longDay, onDay } from '../batches/t06Format';

type Who = 'Soviet Union' | 'USA' | 'China' | 'India' | 'Japan' | 'USA (private)';

export interface LandingSitesMessages {
  path: string;
  metaTitle: string;
  description: string;
  crumb: string;
  calendarCrumb: string;
  title: string;
  lede: string;
  mapLabel: string;
  north: string;
  choose: string;
  mission: (name: string) => string;
  who: (en: string) => string;
  note: (name: string, en: string) => string;
  coord: (lat: number, lon: number) => string;
  /** "Mon, Jan 5, 3:04 PM" style moment. */
  when: (d: Date) => string;
  sunUp: (set: Date) => string;
  sunDown: (rise: Date) => string;
  justLit: string;
  bestTime: (rise: Date) => string;
  legendCrew: string;
  legendRobot: string;
  legendNight: string;
  allHeading: string;
  allIntro: (n: number, crewed: number) => string;
  caption: string;
  cols: { mission: string; year: string; who: string; where: string; now: string; sunrise: string };
  showOnMap: (name: string) => string;
  crewed: string;
  day: string;
  night: string;
  farHeading: string;
  canHeading: string;
  can1: string;
  can2: string;
  credit: string;
  faq: Faq[];
}

const enWhen = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const enDay = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

const en: LandingSitesMessages = {
  path: '/moon-landing-sites',
  metaTitle: 'Moon landing sites map: Apollo and every lander',
  description:
    'Where every Apollo crew and robotic lander from Luna 9 to IM-2 touched down on the Moon, with day or night at each site now and its next sunrise.',
  crumb: 'Moon landing sites',
  calendarCrumb: 'Moon calendar',
  title: 'Moon landing sites',
  lede: 'Where every crewed Apollo mission and the robotic landers that came before and after touched down on the side of the Moon that faces us.',
  mapLabel: 'The near side of the Moon with landing sites marked and the part in darkness now shaded; north is up.',
  north: 'N',
  choose: 'Choose a landing',
  mission: (n) => n,
  who: (w) => w,
  note: (_n, e) => e,
  coord: (lat, lon) => `${Math.abs(lat).toFixed(1)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(1)}° ${lon >= 0 ? 'E' : 'W'}`,
  when: (d) => enWhen.format(d),
  sunUp: (d) => `The Sun is up at the site now; it sets there ${enWhen.format(d)}.`,
  sunDown: (d) => `It is night at the site now; the Sun rises there ${enWhen.format(d)}.`,
  justLit:
    'Sunrise reached it in the last day or so: tonight and tomorrow are good nights to find the area with binoculars or a small telescope, while shadows are long.',
  bestTime: (d) =>
    `Best time to find the area with binoculars or a small telescope: the evening of ${enDay.format(d)} and the night or two after, while the line of sunrise is close by and shadows are long.`,
  legendCrew: 'Crewed',
  legendRobot: 'Robotic',
  legendNight: 'Night on the Moon now',
  allHeading: 'Every landing, oldest first',
  allIntro: (n, c) =>
    `${n} soft landings on the near side, ${c} of them with crews. Times are in your time zone; a day on the Moon lasts about two weeks, so sunrise reaches each site once a month.`,
  caption: 'Moon landings with year, country, coordinates and sunlight at each site now',
  cols: { mission: 'Mission', year: 'Year', who: 'Who', where: 'Where', now: 'At the site now', sunrise: 'Next sunrise there' },
  showOnMap: (n) => `Show ${n} on the map`,
  crewed: '(crewed)',
  day: 'Day',
  night: 'Night',
  farHeading: 'On the far side',
  canHeading: 'Can you see them from Earth?',
  can1: 'No telescope on Earth can see the landers or flags: the biggest Apollo leftovers are a few metres across, and the Moon is 239,000 miles away. NASA’s Lunar Reconnaissance Orbiter has photographed every Apollo site from orbit, showing the descent stages and the astronauts’ footpaths. With binoculars you can find the Sea of Tranquility, the dark patch where Apollo 11 landed, on the Moon’s right side.',
  can2: 'The area around a site is easiest to pick out when the line between day and night on the Moon is close to it, because low sunlight throws long shadows; at full Moon everything looks flat. For the Apollo sites that means from about five days after new Moon (Apollo 17 and 11) to about nine days after (Apollo 14 and 12). See the Moon tonight on the [moon calendar](/moon-calendar), which craters are on the line tonight on the [Moon map tonight](/moon-map-tonight), and its distance on [moon distance](/moon-distance).',
  credit:
    'Coordinates rounded from NASA, CNSA, ISRO, JAXA and company mission reports. Sunrise and sunset are worked out from the Moon’s phase with astronomy-engine; the Moon’s slight wobble (libration) can move them by up to about a day, and the map ignores it. Failed and crashed landers are not listed.',
  faq: [],
};

type NoteTable = Record<string, string>;
function translated(l: Exclude<Locale, 'en'>, words: { who: Record<Who, string>; notes: NoteTable; ns: [string, string]; ew: [string, string] }) {
  const f = formats(l);
  // Spanish short weekdays ("mar", "mié") read badly in a table, so Spanish leaves the weekday out.
  const w = dtf(l, { ...(l === 'es' ? {} : { weekday: 'short' as const }), day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  return {
    who: (e: string) => words.who[e as Who] ?? e,
    note: (n: string, e: string) => words.notes[n] ?? e,
    coord: (lat: number, lon: number) =>
      `${f.num(Math.abs(lat), 1)}° ${lat >= 0 ? words.ns[0] : words.ns[1]}, ${f.num(Math.abs(lon), 1)}° ${lon >= 0 ? words.ew[0] : words.ew[1]}`,
    when: (d: Date) => w.format(d),
    /** "el 13 de enero a las 16:08" in a sentence. */
    at: (d: Date) => `${onDay(l, d, null, false)} ${atClock(l, d)}`,
  };
}

const es: LandingSitesMessages = (() => {
  const x = translated('es', {
    who: { 'Soviet Union': 'Unión Soviética', USA: 'Estados Unidos', China: 'China', India: 'India', Japan: 'Japón', 'USA (private)': 'Estados Unidos (empresa privada)' },
    ns: ['N', 'S'],
    ew: ['E', 'O'],
    notes: {
      'Luna 9': 'Primer alunizaje suave y primeras fotos desde la superficie',
      'Surveyor 1': 'Primer alunizaje suave de Estados Unidos',
      'Luna 13': 'Analizó el suelo con un brazo sonda, en el Océano de las Tormentas',
      'Surveyor 3': 'Excavó la primera zanja; los astronautas del Apolo 12 se llevaron después piezas suyas a la Tierra',
      'Surveyor 5': 'Primer análisis químico del suelo lunar, en el Mar de la Tranquilidad',
      'Surveyor 6': 'Primer despegue desde la Luna: dio un salto de unos 3 metros',
      'Surveyor 7': 'Tierras altas justo al norte del cráter Tycho',
      'Apollo 11': 'Neil Armstrong y Buzz Aldrin, en el Mar de la Tranquilidad',
      'Apollo 12': 'Se posó junto a la sonda Surveyor 3',
      'Luna 16': 'Primera misión robótica que trajo muestras',
      'Luna 17': 'Llevó el Lunojod 1, el primer vehículo explorador',
      'Apollo 14': 'Tierras altas de Fra Mauro',
      'Apollo 15': 'Primer trayecto con el vehículo lunar',
      'Luna 20': 'Trajo muestras de las tierras altas junto al Mar de la Fecundidad',
      'Apollo 16': 'Tierras altas de Descartes',
      'Apollo 17': 'Último alunizaje tripulado, en el valle de Taurus-Littrow',
      'Luna 21': 'Llevó el vehículo Lunojod 2, al cráter Le Monnier',
      'Luna 24': 'Última misión soviética que trajo muestras, en el Mar de las Crisis',
      'Chang’e 3': 'Vehículo explorador Yutu',
      'Chang’e 5': 'Trajo las muestras lunares más jóvenes',
      'Chandrayaan-3': 'Primer alunizaje cerca del polo sur',
      SLIM: 'Alunizaje de precisión; acabó apoyado sobre el morro',
      'Intuitive Machines IM-1': 'Primer alunizaje privado; volcó',
      'Blue Ghost 1': 'Firefly Aerospace, en el Mar de las Crisis',
      'Intuitive Machines IM-2': 'El alunizaje más cercano al polo sur hasta ahora; quedó tumbado de lado',
      'Chang’e 4': 'Primer alunizaje en la cara oculta, en el cráter Von Kármán',
      'Chang’e 6': 'Primeras muestras de la cara oculta, de la cuenca Apolo',
    },
  });
  return {
    path: '/es/lugares-de-alunizaje',
    metaTitle: 'Lugares de alunizaje: mapa del Apolo y de cada sonda lunar',
    description:
      'Dónde se posaron en la Luna las misiones Apolo y las sondas robóticas, de la Luna 9 a la IM-2, si ahora es de día o de noche allí y su próximo amanecer.',
    crumb: 'Lugares de alunizaje',
    calendarCrumb: 'Calendario lunar',
    title: 'Lugares de alunizaje',
    lede: 'Dónde se posaron, en la cara de la Luna que vemos, todas las misiones tripuladas Apolo y las sondas robóticas que llegaron antes y después.',
    mapLabel: 'La cara visible de la Luna con los lugares de alunizaje marcados y la parte que ahora está de noche sombreada; el norte está arriba.',
    north: 'N',
    choose: 'Elige un alunizaje',
    mission: (n) => n.replace(/^Apollo /, 'Apolo '),
    ...x,
    sunUp: (d) => `Ahora es de día en ese lugar; allí el Sol se pone ${x.at(d)}.`,
    sunDown: (d) => `Ahora es de noche en ese lugar; allí el Sol sale ${x.at(d)}.`,
    justLit:
      'El amanecer llegó allí en el último día, más o menos: esta noche y mañana son buenas noches para encontrar la zona con prismáticos o un telescopio pequeño, mientras las sombras son largas.',
    bestTime: (d) =>
      `El mejor momento para encontrar la zona con prismáticos o un telescopio pequeño: la noche del ${longDay('es', d, null, false)} y una o dos noches después, mientras la línea del amanecer está cerca y las sombras son largas.`,
    legendCrew: 'Tripulado',
    legendRobot: 'Robótico',
    legendNight: 'Noche en la Luna ahora',
    allHeading: 'Todos los alunizajes, del más antiguo al más reciente',
    allIntro: (n, c) =>
      `${n} alunizajes suaves en la cara visible, ${c} de ellos tripulados. Las horas están en tu zona horaria; un día en la Luna dura unas dos semanas, así que el amanecer llega a cada lugar una vez al mes.`,
    caption: 'Alunizajes con año, país, coordenadas y luz del Sol en cada lugar ahora',
    cols: { mission: 'Misión', year: 'Año', who: 'País', where: 'Dónde', now: 'Ahora en el lugar', sunrise: 'Próximo amanecer allí' },
    showOnMap: (n) => `Mostrar ${n} en el mapa`,
    crewed: '(tripulado)',
    day: 'Día',
    night: 'Noche',
    farHeading: 'En la cara oculta',
    canHeading: '¿Se pueden ver desde la Tierra?',
    can1: 'Ningún telescopio de la Tierra puede ver las naves ni las banderas: los restos más grandes del Apolo miden unos pocos metros y la Luna está a 384.000 km. La sonda Lunar Reconnaissance Orbiter de la NASA ha fotografiado todos los lugares del Apolo desde la órbita, con las etapas de descenso y los caminos de los astronautas. Con prismáticos puedes encontrar el Mar de la Tranquilidad, la mancha oscura donde se posó el Apolo 11, en el lado derecho de la Luna visto desde el hemisferio norte.',
    can2: 'La zona de cada lugar se distingue mejor cuando la línea entre el día y la noche en la Luna pasa cerca, porque la luz rasante proyecta sombras largas; con luna llena todo se ve plano. Para los lugares del Apolo, eso va de unos cinco días después de la luna nueva (Apolo 17 y 11) a unos nueve días después (Apolo 14 y 12). Consulta la Luna de esta noche en el [calendario lunar](/es/calendario-lunar), qué cráteres están en la línea esta noche en el [mapa de la Luna](/es/mapa-de-la-luna) y su distancia en [distancia a la Luna](/es/distancia-tierra-luna).',
    credit:
      'Coordenadas redondeadas de los informes de misión de la NASA, la CNSA, la ISRO, la JAXA y las empresas. El amanecer y el atardecer se calculan a partir de la fase de la Luna con astronomy-engine; el ligero bamboleo de la Luna (libración) puede moverlos hasta un día, y el mapa no lo tiene en cuenta. No se incluyen las sondas que fallaron o se estrellaron.',
    faq: [
      {
        q: '¿Dónde alunizaron las misiones Apolo?',
        a: 'Los seis alunizajes tripulados fueron en la cara visible: el Apolo 11 en el Mar de la Tranquilidad (1969), el 12 en el Océano de las Tormentas, el 14 en Fra Mauro, el 15 en Hadley-Apeninos, el 16 en las tierras altas de Descartes y el 17 en Taurus-Littrow (1972). El mapa los marca junto con las sondas robóticas.',
      },
      {
        q: '¿Se pueden ver los lugares del Apolo con un telescopio?',
        a: 'No. Las piezas más grandes que quedaron allí miden unos pocos metros, demasiado poco para cualquier telescopio de la Tierra. La Lunar Reconnaissance Orbiter de la NASA las ha fotografiado desde la órbita, con las etapas de descenso y las huellas de los astronautas.',
      },
      {
        q: '¿Cuándo es mejor ver dónde se posó el Apolo 11?',
        a: 'Unos cinco o seis días después de la luna nueva, cuando la línea del amanecer en la Luna pasa por el Mar de la Tranquilidad y la luz rasante marca sus bordes. El lugar está en la mancha oscura del lado derecho de la Luna, vista desde el hemisferio norte. La página da la próxima fecha para cada lugar.',
      },
      {
        q: '¿Alguien ha alunizado en la cara oculta de la Luna?',
        a: 'Solo robots: la china Chang’e 4 en 2019, la primera, y la Chang’e 6 en 2024, que trajo las primeras muestras de la cara oculta. Todos los alunizajes tripulados fueron en la cara visible, la que mira a la Tierra.',
      },
    ],
  };
})();

const pt: LandingSitesMessages = (() => {
  const x = translated('pt', {
    who: { 'Soviet Union': 'União Soviética', USA: 'EUA', China: 'China', India: 'Índia', Japan: 'Japão', 'USA (private)': 'EUA (empresa privada)' },
    ns: ['N', 'S'],
    ew: ['L', 'O'],
    notes: {
      'Luna 9': 'Primeiro pouso suave e primeiras fotos da superfície',
      'Surveyor 1': 'Primeiro pouso suave dos EUA',
      'Luna 13': 'Testou o solo com um braço de sonda, no Oceano das Tempestades',
      'Surveyor 3': 'Cavou a primeira trincheira; depois, os astronautas da Apollo 12 levaram peças dela para a Terra',
      'Surveyor 5': 'Primeira análise química do solo lunar, no Mar da Tranquilidade',
      'Surveyor 6': 'Primeira decolagem da Lua: deu um salto de uns 3 metros',
      'Surveyor 7': 'Terras altas logo ao norte da cratera Tycho',
      'Apollo 11': 'Neil Armstrong e Buzz Aldrin, no Mar da Tranquilidade',
      'Apollo 12': 'Pousou ao lado da sonda Surveyor 3',
      'Luna 16': 'Primeira missão robótica a trazer amostras',
      'Luna 17': 'Levou o Lunokhod 1, o primeiro jipe lunar',
      'Apollo 14': 'Terras altas de Fra Mauro',
      'Apollo 15': 'Primeiro passeio de jipe lunar',
      'Luna 20': 'Trouxe amostras das terras altas ao lado do Mar da Fecundidade',
      'Apollo 16': 'Terras altas de Descartes',
      'Apollo 17': 'Último pouso tripulado, no vale de Taurus-Littrow',
      'Luna 21': 'Levou o jipe Lunokhod 2, na cratera Le Monnier',
      'Luna 24': 'Última missão soviética a trazer amostras, no Mar das Crises',
      'Chang’e 3': 'Jipe Yutu',
      'Chang’e 5': 'Trouxe as amostras lunares mais jovens',
      'Chandrayaan-3': 'Primeiro pouso perto do polo sul',
      SLIM: 'Pouso de precisão; terminou apoiado no bico',
      'Intuitive Machines IM-1': 'Primeiro pouso privado; tombou',
      'Blue Ghost 1': 'Firefly Aerospace, no Mar das Crises',
      'Intuitive Machines IM-2': 'Pouso mais próximo do polo sul até hoje; ficou deitado de lado',
      'Chang’e 4': 'Primeiro pouso no lado oculto, na cratera Von Kármán',
      'Chang’e 6': 'Primeiras amostras do lado oculto, da bacia Apollo',
    },
  });
  return {
    path: '/pt/locais-de-pouso-na-lua',
    metaTitle: 'Locais de pouso na Lua: mapa da Apollo e de cada sonda',
    description:
      'Onde pousaram na Lua todas as missões tripuladas Apollo e as sondas robóticas, da Luna 9 à IM-2, com dia ou noite em cada local agora e o próximo nascer do Sol.',
    crumb: 'Pousos na Lua',
    calendarCrumb: 'Calendário lunar',
    title: 'Locais de pouso na Lua',
    lede: 'Onde pousaram, no lado da Lua voltado para nós, todas as missões tripuladas Apollo e as sondas robóticas que vieram antes e depois.',
    mapLabel: 'O lado visível da Lua com os locais de pouso marcados e a parte que está de noite agora sombreada; o norte fica para cima.',
    north: 'N',
    choose: 'Escolha um pouso',
    mission: (n) => n,
    ...x,
    sunUp: (d) => `Agora é dia no local; lá o Sol se põe ${x.at(d)}.`,
    sunDown: (d) => `Agora é noite no local; lá o Sol nasce ${x.at(d)}.`,
    justLit:
      'O Sol nasceu lá mais ou menos no último dia: hoje e amanhã são boas noites para achar a região com binóculo ou um telescópio pequeno, enquanto as sombras estão longas.',
    bestTime: (d) =>
      `Melhor momento para achar a região com binóculo ou um telescópio pequeno: a noite de ${longDay('pt', d, null, false)} e mais uma ou duas noites depois, enquanto a linha do nascer do Sol está perto e as sombras estão longas.`,
    legendCrew: 'Tripulado',
    legendRobot: 'Robótico',
    legendNight: 'Noite na Lua agora',
    allHeading: 'Todos os pousos, do mais antigo ao mais recente',
    allIntro: (n, c) =>
      `${n} pousos suaves no lado visível, ${c} deles tripulados. Os horários estão no seu fuso horário; um dia na Lua dura cerca de duas semanas, então o Sol nasce em cada local uma vez por mês.`,
    caption: 'Pousos na Lua com ano, país, coordenadas e luz do Sol em cada local agora',
    cols: { mission: 'Missão', year: 'Ano', who: 'País', where: 'Onde', now: 'No local agora', sunrise: 'Próximo nascer do Sol lá' },
    showOnMap: (n) => `Mostrar ${n} no mapa`,
    crewed: '(tripulado)',
    day: 'Dia',
    night: 'Noite',
    farHeading: 'No lado oculto',
    canHeading: 'Dá para vê-los da Terra?',
    can1: 'Nenhum telescópio na Terra consegue ver as sondas ou as bandeiras: as maiores peças deixadas pela Apollo têm poucos metros, e a Lua está a 384.000 km. A sonda Lunar Reconnaissance Orbiter, da NASA, fotografou todos os locais da Apollo da órbita, mostrando os módulos de descida e as trilhas dos astronautas. Com binóculo, você encontra o Mar da Tranquilidade, a mancha escura onde a Apollo 11 pousou: no Brasil, ela fica no lado esquerdo da Lua (no lado direito para quem está no hemisfério norte).',
    can2: 'A região de cada local fica mais fácil de achar quando a linha entre o dia e a noite na Lua passa perto, porque a luz baixa projeta sombras longas; na lua cheia tudo parece plano. Para os locais da Apollo, isso vai de uns cinco dias depois da lua nova (Apollo 17 e 11) a uns nove dias depois (Apollo 14 e 12). Veja a Lua desta noite no [calendário lunar](/pt/calendario-lunar), quais crateras estão na linha hoje no [mapa da Lua](/pt/mapa-da-lua) e a distância dela em [distância da Lua](/pt/distancia-da-lua).',
    credit:
      'Coordenadas arredondadas dos relatórios de missão da NASA, CNSA, ISRO, JAXA e das empresas. O nascer e o pôr do Sol são calculados a partir da fase da Lua com astronomy-engine; a leve oscilação da Lua (libração) pode mudá-los em até cerca de um dia, e o mapa não a considera. Sondas que falharam ou caíram não estão na lista.',
    faq: [
      {
        q: 'Onde a Apollo pousou na Lua?',
        a: 'Os seis pousos tripulados foram no lado visível: a Apollo 11 no Mar da Tranquilidade (1969), a 12 no Oceano das Tempestades, a 14 em Fra Mauro, a 15 em Hadley-Apeninos, a 16 nas terras altas de Descartes e a 17 em Taurus-Littrow (1972). O mapa marca todos eles junto com as sondas robóticas.',
      },
      {
        q: 'Dá para ver os locais da Apollo com um telescópio?',
        a: 'Não. As maiores peças deixadas lá têm poucos metros, pequenas demais para qualquer telescópio na Terra. A Lunar Reconnaissance Orbiter, da NASA, fotografou os locais da órbita, mostrando os módulos de descida e as pegadas dos astronautas.',
      },
      {
        q: 'Quando é melhor ver onde a Apollo 11 pousou?',
        a: 'Uns cinco ou seis dias depois da lua nova, quando a linha do nascer do Sol na Lua passa pelo Mar da Tranquilidade e a luz baixa realça suas bordas. O local fica na mancha escura do lado direito da Lua para quem está no hemisfério norte (do lado esquerdo, visto do Brasil). A página dá a próxima data para cada local.',
      },
      {
        q: 'Alguém já pousou no lado oculto da Lua?',
        a: 'Só robôs: a chinesa Chang’e 4 em 2019, a primeira, e a Chang’e 6 em 2024, que trouxe as primeiras amostras do lado oculto. Todos os pousos tripulados foram no lado visível, o que fica voltado para a Terra.',
      },
    ],
  };
})();

const de: LandingSitesMessages = (() => {
  const x = translated('de', {
    who: { 'Soviet Union': 'Sowjetunion', USA: 'USA', China: 'China', India: 'Indien', Japan: 'Japan', 'USA (private)': 'USA (privat)' },
    ns: ['N', 'S'],
    ew: ['O', 'W'],
    notes: {
      'Luna 9': 'Erste weiche Landung und erste Fotos von der Oberfläche',
      'Surveyor 1': 'Erste weiche Landung der USA',
      'Luna 13': 'Prüfte den Boden mit einem Sondenarm, Ozean der Stürme',
      'Surveyor 3': 'Grub den ersten Graben; die Apollo-12-Astronauten brachten später Teile davon zur Erde',
      'Surveyor 5': 'Erste chemische Analyse des Mondbodens, Meer der Ruhe',
      'Surveyor 6': 'Erster Start vom Mond: hüpfte etwa 3 Meter weit',
      'Surveyor 7': 'Hochland knapp nördlich des Kraters Tycho',
      'Apollo 11': 'Neil Armstrong und Buzz Aldrin, Meer der Ruhe',
      'Apollo 12': 'Landete neben der Sonde Surveyor 3',
      'Luna 16': 'Erste robotische Probenrückführung',
      'Luna 17': 'Brachte Lunochod 1, den ersten Rover',
      'Apollo 14': 'Fra-Mauro-Hochland',
      'Apollo 15': 'Erste Fahrt mit dem Mondauto',
      'Luna 20': 'Proben aus dem Hochland neben dem Meer der Fruchtbarkeit',
      'Apollo 16': 'Descartes-Hochland',
      'Apollo 17': 'Letzte bemannte Landung, Taurus-Littrow-Tal',
      'Luna 21': 'Brachte den Rover Lunochod 2, Krater Le Monnier',
      'Luna 24': 'Letzte sowjetische Probenrückführung, Meer der Gefahren',
      'Chang’e 3': 'Rover Yutu',
      'Chang’e 5': 'Brachte die jüngsten Mondproben zurück',
      'Chandrayaan-3': 'Erste Landung nahe dem Südpol',
      SLIM: 'Punktlandung, kippte auf die Nase',
      'Intuitive Machines IM-1': 'Erste private Landung; kippte um',
      'Blue Ghost 1': 'Firefly Aerospace, Meer der Gefahren',
      'Intuitive Machines IM-2': 'Bisher südpolnächste Landung; landete auf der Seite',
      'Chang’e 4': 'Erste Landung auf der Rückseite, Krater Von Kármán',
      'Chang’e 6': 'Erste Proben von der Rückseite, Apollo-Becken',
    },
  });
  return {
    path: '/de/mondlandestellen',
    metaTitle: 'Mondlandestellen auf der Karte: Apollo und alle Landesonden',
    description:
      'Wo die Apollo-Besatzungen und alle Landesonden von Luna 9 bis IM-2 auf dem Mond aufsetzten, ob dort gerade Tag oder Nacht ist und wann die Sonne aufgeht.',
    crumb: 'Mondlandestellen',
    calendarCrumb: 'Mondkalender',
    title: 'Mondlandestellen',
    lede: 'Wo alle bemannten Apollo-Missionen und die Landesonden davor und danach auf der uns zugewandten Seite des Mondes aufgesetzt haben.',
    mapLabel: 'Die Vorderseite des Mondes mit den markierten Landestellen; der Teil, auf dem gerade Nacht ist, ist dunkel. Norden ist oben.',
    north: 'N',
    choose: 'Landung auswählen',
    mission: (n) => n,
    ...x,
    sunUp: (d) => `An der Landestelle ist gerade Tag; die Sonne geht dort ${x.at(d)} unter.`,
    sunDown: (d) => `An der Landestelle ist gerade Nacht; die Sonne geht dort ${x.at(d)} auf.`,
    justLit:
      'Dort ist vor etwa einem Tag die Sonne aufgegangen: Heute und morgen sind gute Nächte, um die Gegend mit einem Fernglas oder kleinen Teleskop zu finden, solange die Schatten lang sind.',
    bestTime: (d) =>
      `Am besten finden Sie die Gegend mit Fernglas oder kleinem Teleskop am Abend des ${longDay('de', d, null, false)} und in den ein, zwei Nächten danach, solange die Sonnenaufgangslinie nahe ist und die Schatten lang sind.`,
    legendCrew: 'Bemannt',
    legendRobot: 'Unbemannt',
    legendNight: 'Gerade Nacht auf dem Mond',
    allHeading: 'Alle Landungen, die älteste zuerst',
    allIntro: (n, c) =>
      `${n} weiche Landungen auf der Vorderseite, ${c} davon bemannt. Die Zeiten gelten für Ihre Zeitzone; ein Tag auf dem Mond dauert etwa zwei Wochen, deshalb geht die Sonne an jeder Stelle einmal im Monat auf.`,
    caption: 'Mondlandungen mit Jahr, Land, Koordinaten und Sonnenlicht an jeder Stelle jetzt',
    cols: { mission: 'Mission', year: 'Jahr', who: 'Land', where: 'Ort', now: 'Dort gerade', sunrise: 'Nächster Sonnenaufgang dort' },
    showOnMap: (n) => `${n} auf der Karte zeigen`,
    crewed: '(bemannt)',
    day: 'Tag',
    night: 'Nacht',
    farHeading: 'Auf der Rückseite',
    canHeading: 'Kann man sie von der Erde aus sehen?',
    can1: 'Kein Teleskop auf der Erde kann die Landefähren oder Flaggen zeigen: Die größten Überreste von Apollo sind wenige Meter groß, und der Mond ist 384.000 km entfernt. Der Lunar Reconnaissance Orbiter der NASA hat alle Apollo-Landestellen aus der Umlaufbahn fotografiert, mit den Abstiegsstufen und den Trampelpfaden der Astronauten. Mit einem Fernglas finden Sie das Meer der Ruhe, den dunklen Fleck, in dem Apollo 11 gelandet ist, auf der rechten Seite des Mondes.',
    can2: 'Die Gegend um eine Landestelle ist am leichtesten zu erkennen, wenn die Tag-Nacht-Grenze auf dem Mond in der Nähe liegt, weil flaches Licht lange Schatten wirft; bei Vollmond wirkt alles flach. Für die Apollo-Landestellen heißt das: von etwa fünf Tagen nach Neumond (Apollo 17 und 11) bis etwa neun Tage danach (Apollo 14 und 12). Den Mond heute Nacht zeigt der [Mondkalender](/de/mondkalender), welche Krater heute auf der Linie liegen die [Mondkarte](/de/mondkarte) und seine Entfernung die Seite [Mondentfernung](/de/mondentfernung).',
    credit:
      'Koordinaten gerundet aus den Missionsberichten von NASA, CNSA, ISRO, JAXA und den Firmen. Sonnenauf- und -untergang werden mit astronomy-engine aus der Mondphase berechnet; das leichte Taumeln des Mondes (Libration) kann sie um bis zu etwa einen Tag verschieben, die Karte berücksichtigt es nicht. Gescheiterte und abgestürzte Sonden sind nicht aufgeführt.',
    faq: [
      {
        q: 'Wo ist Apollo auf dem Mond gelandet?',
        a: 'Alle sechs bemannten Landungen waren auf der Vorderseite: Apollo 11 im Meer der Ruhe (1969), 12 im Ozean der Stürme, 14 bei Fra Mauro, 15 bei Hadley-Apennin, 16 im Descartes-Hochland und 17 im Taurus-Littrow-Tal (1972). Die Karte zeigt sie zusammen mit den unbemannten Sonden.',
      },
      {
        q: 'Kann man die Apollo-Landestellen mit einem Teleskop sehen?',
        a: 'Nein. Die größten zurückgelassenen Teile sind wenige Meter groß, viel zu klein für jedes Teleskop auf der Erde. Der Lunar Reconnaissance Orbiter der NASA hat sie aus der Umlaufbahn fotografiert, mit den Abstiegsstufen und den Spuren der Astronauten.',
      },
      {
        q: 'Wann sieht man am besten, wo Apollo 11 gelandet ist?',
        a: 'Etwa fünf bis sechs Tage nach Neumond, wenn die Sonnenaufgangslinie auf dem Mond über das Meer der Ruhe zieht und flaches Licht seine Ränder zeigt. Die Landestelle liegt im dunklen Fleck auf der rechten Seite des Mondes, von der Nordhalbkugel aus gesehen. Die Seite nennt für jede Landestelle das nächste Datum.',
      },
      {
        q: 'Ist schon jemand auf der Rückseite des Mondes gelandet?',
        a: 'Nur Roboter: Chinas Chang’e 4 im Jahr 2019 als erste und Chang’e 6 im Jahr 2024, die die ersten Proben von der Rückseite zurückbrachte. Alle bemannten Landungen waren auf der Vorderseite, die der Erde zugewandt ist.',
      },
    ],
  };
})();

const fr: LandingSitesMessages = (() => {
  const x = translated('fr', {
    who: { 'Soviet Union': 'URSS', USA: 'États-Unis', China: 'Chine', India: 'Inde', Japan: 'Japon', 'USA (private)': 'États-Unis (privé)' },
    ns: ['N', 'S'],
    ew: ['E', 'O'],
    notes: {
      'Luna 9': 'Premier atterrissage en douceur et premières photos depuis la surface',
      'Surveyor 1': 'Premier atterrissage en douceur américain',
      'Luna 13': 'A testé le sol avec un bras de sonde, océan des Tempêtes',
      'Surveyor 3': 'A creusé la première tranchée ; les astronautes d’Apollo 12 en ont rapporté des pièces sur Terre',
      'Surveyor 5': 'Première analyse chimique du sol lunaire, mer de la Tranquillité',
      'Surveyor 6': 'Premier décollage depuis la Lune : un bond d’environ 3 mètres',
      'Surveyor 7': 'Hauts plateaux juste au nord du cratère Tycho',
      'Apollo 11': 'Neil Armstrong et Buzz Aldrin, mer de la Tranquillité',
      'Apollo 12': 'Posé à côté de la sonde Surveyor 3',
      'Luna 16': 'Premier retour robotique d’échantillons',
      'Luna 17': 'A déposé Lunokhod 1, le premier rover',
      'Apollo 14': 'Hauts plateaux de Fra Mauro',
      'Apollo 15': 'Premier trajet en rover lunaire',
      'Luna 20': 'Échantillons des hauts plateaux voisins de la mer de la Fécondité',
      'Apollo 16': 'Hauts plateaux de Descartes',
      'Apollo 17': 'Dernier alunissage habité, vallée de Taurus-Littrow',
      'Luna 21': 'A déposé le rover Lunokhod 2, cratère Le Monnier',
      'Luna 24': 'Dernier retour d’échantillons soviétique, mer des Crises',
      'Chang’e 3': 'Rover Yutu',
      'Chang’e 5': 'A rapporté les échantillons lunaires les plus jeunes',
      'Chandrayaan-3': 'Premier alunissage près du pôle Sud',
      SLIM: 'Alunissage de précision, terminé sur le nez',
      'Intuitive Machines IM-1': 'Premier alunissage privé ; s’est renversé',
      'Blue Ghost 1': 'Firefly Aerospace, mer des Crises',
      'Intuitive Machines IM-2': 'Alunissage le plus proche du pôle Sud à ce jour ; couché sur le flanc',
      'Chang’e 4': 'Premier alunissage sur la face cachée, cratère Von Kármán',
      'Chang’e 6': 'Premiers échantillons de la face cachée, bassin Apollo',
    },
  });
  return {
    path: '/fr/sites-d-alunissage',
    metaTitle: 'Sites d’alunissage : carte d’Apollo et de chaque sonde',
    description:
      'Où se sont posés sur la Lune les équipages d’Apollo et les sondes robotisées, de Luna 9 à IM-2, s’il y fait jour ou nuit et quand le Soleil s’y lèvera.',
    crumb: 'Sites d’alunissage',
    calendarCrumb: 'Calendrier lunaire',
    title: 'Sites d’alunissage',
    lede: 'Où se sont posées, sur la face de la Lune tournée vers nous, toutes les missions habitées Apollo et les sondes robotisées arrivées avant et après.',
    mapLabel: 'La face visible de la Lune avec les sites d’alunissage et, en sombre, la partie où il fait nuit en ce moment ; le nord est en haut.',
    north: 'N',
    choose: 'Choisir un alunissage',
    mission: (n) => n,
    ...x,
    sunUp: (d) => `Il fait jour sur le site en ce moment ; le Soleil s’y couche ${x.at(d)}.`,
    sunDown: (d) => `Il fait nuit sur le site en ce moment ; le Soleil s’y lève ${x.at(d)}.`,
    justLit:
      'Le Soleil s’y est levé il y a environ un jour : ce soir et demain sont de bonnes nuits pour repérer la région aux jumelles ou dans une petite lunette, tant que les ombres sont longues.',
    bestTime: (d) =>
      `Meilleur moment pour repérer la région aux jumelles ou dans une petite lunette : le soir du ${longDay('fr', d, null, false)} et une ou deux nuits après, tant que la ligne du lever du Soleil est proche et que les ombres sont longues.`,
    legendCrew: 'Habité',
    legendRobot: 'Robotisé',
    legendNight: 'Nuit sur la Lune en ce moment',
    allHeading: 'Tous les alunissages, du plus ancien au plus récent',
    allIntro: (n, c) =>
      `${n} alunissages en douceur sur la face visible, dont ${c} habités. Les heures sont dans votre fuseau horaire ; un jour lunaire dure environ deux semaines, donc le Soleil se lève sur chaque site une fois par mois.`,
    caption: 'Alunissages avec l’année, le pays, les coordonnées et l’éclairage de chaque site en ce moment',
    cols: { mission: 'Mission', year: 'Année', who: 'Pays', where: 'Où', now: 'Sur le site maintenant', sunrise: 'Prochain lever du Soleil' },
    showOnMap: (n) => `Afficher ${n} sur la carte`,
    crewed: '(habité)',
    day: 'Jour',
    night: 'Nuit',
    farHeading: 'Sur la face cachée',
    canHeading: 'Peut-on les voir depuis la Terre ?',
    can1: 'Aucun télescope sur Terre ne peut voir les modules ni les drapeaux : les plus grands vestiges d’Apollo mesurent quelques mètres et la Lune est à 384 000 km. La sonde Lunar Reconnaissance Orbiter de la NASA a photographié tous les sites Apollo depuis son orbite, avec les étages de descente et les chemins des astronautes. Aux jumelles, on trouve la mer de la Tranquillité, la tache sombre où s’est posé Apollo 11, sur le côté droit de la Lune.',
    can2: 'La région d’un site se repère le plus facilement quand la limite entre le jour et la nuit sur la Lune passe tout près, car la lumière rasante projette de longues ombres ; à la pleine lune, tout paraît plat. Pour les sites Apollo, cela va d’environ cinq jours après la nouvelle lune (Apollo 17 et 11) à environ neuf jours après (Apollo 14 et 12). La Lune de ce soir est dans le [calendrier lunaire](/fr/calendrier-lunaire), les cratères sur la ligne ce soir sur la [carte de la Lune](/fr/carte-de-la-lune), et sa distance sur [distance Terre-Lune](/fr/distance-terre-lune).',
    credit:
      'Coordonnées arrondies d’après les rapports de mission de la NASA, de la CNSA, de l’ISRO, de la JAXA et des entreprises. Le lever et le coucher du Soleil sont calculés à partir de la phase de la Lune avec astronomy-engine ; le léger balancement de la Lune (libration) peut les décaler d’environ un jour au plus, et la carte n’en tient pas compte. Les sondes qui ont échoué ou se sont écrasées ne figurent pas.',
    faq: [
      {
        q: 'Où Apollo s’est-il posé sur la Lune ?',
        a: 'Les six alunissages habités ont eu lieu sur la face visible : Apollo 11 dans la mer de la Tranquillité (1969), 12 dans l’océan des Tempêtes, 14 à Fra Mauro, 15 à Hadley-Apennin, 16 dans les hauts plateaux de Descartes et 17 à Taurus-Littrow (1972). La carte les montre avec les sondes robotisées.',
      },
      {
        q: 'Peut-on voir les sites Apollo au télescope ?',
        a: 'Non. Les plus grands objets laissés sur place mesurent quelques mètres, beaucoup trop peu pour n’importe quel télescope sur Terre. La sonde Lunar Reconnaissance Orbiter de la NASA les a photographiés depuis son orbite, avec les étages de descente et les traces des astronautes.',
      },
      {
        q: 'Quand voir le mieux l’endroit où s’est posé Apollo 11 ?',
        a: 'Environ cinq à six jours après la nouvelle lune, quand la ligne du lever du Soleil sur la Lune passe sur la mer de la Tranquillité et que la lumière rasante dessine ses bords. Le site se trouve dans la tache sombre du côté droit de la Lune, vue de l’hémisphère Nord. La page donne la prochaine date pour chaque site.',
      },
      {
        q: 'Quelqu’un s’est-il posé sur la face cachée de la Lune ?',
        a: 'Seulement des robots : la sonde chinoise Chang’e 4 en 2019, la première, et Chang’e 6 en 2024, qui a rapporté les premiers échantillons de la face cachée. Tous les alunissages habités ont eu lieu sur la face visible, celle tournée vers la Terre.',
      },
    ],
  };
})();

export const LANDING_SITES_MESSAGES: Record<Locale, LandingSitesMessages> = { en, es, pt, de, fr };

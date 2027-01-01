/** Deep-sky objects tonight (/deep-sky-tonight and twins): the Messier list for the reader's sky. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';

/** The page's gear filter, by the English words lib/batch5.ts gear() returns ('All' for no filter). */
export type DeepGear = 'All' | 'Eyes in a dark sky' | 'Binoculars' | 'Small telescope' | 'Telescope';

export interface DeepSkyMessages {
  path: string;
  metaTitle: string;
  description: string;
  pageTitle: string;
  crumb: string;
  title: string;
  lede: string;
  nightOf: string;
  tonightButton: string;
  /** "tonight", or "on the night of Friday, 2 January 2027" (the date in the page's words). */
  when: (nightName: string | null) => string;
  neverDark: (place: string, when: string) => string;
  heading: (n: number, when: string) => string;
  darkness: (from: string, to: string) => string;
  moonBright: (pct: string) => string;
  moonLit: (pct: string) => string;
  moonUpAll: string;
  moonDownAll: string;
  moonFree: (duration: string, spans: string[]) => string;
  span: (from: string, to: string) => string;
  hm: (min: number) => string;
  nextNew: (date: string) => string;
  showThatNight: string;
  showFor: string;
  gears: Record<DeepGear, string>;
  tableRegion: string;
  tableCaption: (when: string) => string;
  cols: [string, string, string, string, string, string];
  inCon: (c: string) => string;
  /** By the English type in data/messier.json. */
  types: Record<string, string>;
  /** Messier number → common name; English uses the catalogue's names. */
  names: Record<number, string>;
  magnitude: (m: string) => string;
  moonWidth: string;
  timesMoon: (x: string) => string;
  bestSeen: (time: string, alt: number, dir: string) => string;
  noneInGroup: (when: string) => string;
  tipsHeading: string;
  tips1: string;
  tips2: string;
  /** [before, star chart link, between, stargazing link, after] */
  tips3: [string, string, string, string, string];
  credit: string;
  faq: Faq[];
}

const en: DeepSkyMessages = {
  path: '/deep-sky-tonight',
  metaTitle: 'Deep-sky objects to see tonight: the Messier list for your sky',
  description:
    'Which of the 110 Messier galaxies, star clusters and nebulae are well placed in your dark sky tonight or any night, when and where to look, and what gear you need.',
  pageTitle: 'Deep-sky objects to see tonight: Messier list for your sky',
  crumb: 'Deep-sky objects tonight',
  title: 'Deep-sky objects to see tonight',
  lede: 'Which of the 110 Messier objects (galaxies, star clusters and nebulae) climb high in your dark sky tonight or on any night you pick, when each is best placed, where to look, how big it looks and whether you need binoculars or a telescope.',
  nightOf: 'Night of',
  tonightButton: 'Tonight',
  when: (n) => (n ? `on the night of ${n}` : 'tonight'),
  neverDark: (p, w) => `The sky never gets fully dark in ${p} ${w}, so faint objects will be hard to see. Try a date later in the season.`,
  heading: (n, w) => `${n} of 110 are well placed ${w}`,
  darkness: (a, b) => `Full darkness from ${a} to ${b}.`,
  moonBright: (p) => `The Moon is ${p}% lit, so faint galaxies and nebulae will be washed out while it is up; clusters still show well.`,
  moonLit: (p) => `The Moon is ${p}% lit.`,
  moonUpAll: 'The Moon is up for all of the dark hours.',
  moonDownAll: 'The Moon stays below the horizon all through the dark hours: the best kind of night for faint objects.',
  moonFree: (d, spans) => `Dark with the Moon down: ${d} (${spans.join(' and ')}).`,
  span: (a, b) => `${a} to ${b}`,
  hm: (min) => (min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`),
  nextNew: (d) => `The next new Moon is on ${d}.`,
  showThatNight: 'Show that night',
  showFor: 'Show objects for',
  gears: { All: 'All', 'Eyes in a dark sky': 'Eyes in a dark sky', Binoculars: 'Binoculars', 'Small telescope': 'Small telescope', Telescope: 'Telescope' },
  tableRegion: 'Objects tonight, scrolls sideways on small screens',
  tableCaption: (w) => `Messier objects above 20 degrees ${w}, brightest first`,
  cols: ['Object', 'Type', 'Brightness', 'Size', 'Best seen', 'You need'],
  inCon: (c) => ` in ${c}`,
  types: {},
  names: {},
  magnitude: (m) => `mag ${m}`,
  moonWidth: 'about the Moon’s width',
  timesMoon: (x) => `${x}× the Moon`,
  bestSeen: (t, a, d) => `${t}, ${a}° up in the ${d}`,
  noneInGroup: (w) => `None in this group ${w}.`,
  tipsHeading: 'Tips for finding them',
  tips1:
    'Brightness is in magnitudes: smaller numbers are brighter, and each step is about 2.5 times fainter. Under a dark country sky your eyes reach about magnitude 6; in a city, perhaps 3 or 4. Big objects like the Andromeda Galaxy spread their light out, so they look fainter than their magnitude suggests.',
  tips2:
    'Give your eyes 20 minutes to adjust, use a red light, and look slightly to one side of a faint object: the edge of your vision is more sensitive. Charles Messier made this list in the 1700s of fuzzy things that were not comets, which is why it is full of the sky’s best sights.',
  tips3: ['For a full map of tonight’s sky see the ', 'star chart', ', and for clouds and moonlight the ', 'stargazing forecast', '.'],
  credit:
    'Catalogue: OpenNGC by Mattia Verga (CC BY-SA 4.0). M102 is disputed; we use NGC 5866. Positions computed in your browser; “best seen” is the highest point during full darkness; sizes are along the long axis.',
  faq: [],
};

const es: DeepSkyMessages = {
  path: '/es/objetos-messier-esta-noche',
  metaTitle: 'Objetos Messier esta noche: galaxias y nebulosas en tu cielo',
  description:
    'Cuáles de los 110 objetos Messier (galaxias, cúmulos y nebulosas) están bien situados esta noche o cualquier otra en tu cielo, cuándo y dónde mirar y qué necesitas.',
  pageTitle: 'Objetos Messier esta noche: galaxias y nebulosas en tu cielo',
  crumb: 'Objetos Messier',
  title: 'Objetos de cielo profundo para ver esta noche',
  lede: 'Cuáles de los 110 objetos Messier (galaxias, cúmulos estelares y nebulosas) suben alto en tu cielo oscuro esta noche o la noche que elijas, cuándo está mejor situado cada uno, hacia dónde mirar, qué tamaño aparenta y si necesitas prismáticos o telescopio.',
  nightOf: 'Noche del',
  tonightButton: 'Esta noche',
  when: (n) => (n ? `la noche del ${n}` : 'esta noche'),
  neverDark: (p, w) =>
    `En ${p} el cielo no llega a oscurecerse del todo ${w}, así que los objetos débiles serán difíciles de ver. Prueba con una fecha más avanzada de la temporada.`,
  heading: (n, w) => `${n} de los 110 están bien situados ${w}`,
  darkness: (a, b) => `Oscuridad total de ${a} a ${b}.`,
  moonBright: (p) =>
    `La Luna está iluminada al ${p} %, así que mientras esté en el cielo apagará las galaxias y nebulosas débiles; los cúmulos se siguen viendo bien.`,
  moonLit: (p) => `La Luna está iluminada al ${p} %.`,
  moonUpAll: 'La Luna está sobre el horizonte durante todas las horas de oscuridad.',
  moonDownAll: 'La Luna se queda bajo el horizonte durante todas las horas de oscuridad: la mejor noche posible para los objetos débiles.',
  moonFree: (d, spans) => `Oscuridad sin Luna: ${d} (${spans.join(' y ')}).`,
  span: (a, b) => `de ${a} a ${b}`,
  hm: (min) => (min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`),
  nextNew: (d) => `La próxima luna nueva es el ${d}.`,
  showThatNight: 'Ver esa noche',
  showFor: 'Mostrar objetos para',
  gears: {
    All: 'Todos',
    'Eyes in a dark sky': 'Simple vista en cielo oscuro',
    Binoculars: 'Prismáticos',
    'Small telescope': 'Telescopio pequeño',
    Telescope: 'Telescopio',
  },
  tableRegion: 'Objetos de esta noche; en pantallas pequeñas se desplaza de lado',
  tableCaption: (w) => `Objetos Messier a más de 20 grados ${w}, del más brillante al más débil`,
  cols: ['Objeto', 'Tipo', 'Brillo', 'Tamaño', 'Mejor momento', 'Qué necesitas'],
  inCon: (c) => ` en ${c}`,
  types: {
    'Cluster with nebula': 'Cúmulo con nebulosa',
    'Double star': 'Estrella doble',
    'Emission nebula': 'Nebulosa de emisión',
    Galaxy: 'Galaxia',
    'Globular cluster': 'Cúmulo globular',
    Nebula: 'Nebulosa',
    'Open cluster': 'Cúmulo abierto',
    Other: 'Otro',
    'Planetary nebula': 'Nebulosa planetaria',
    'Reflection nebula': 'Nebulosa de reflexión',
    'Star cloud': 'Nube estelar',
    'Supernova remnant': 'Resto de supernova',
  },
  names: {
    1: 'Nebulosa del Cangrejo',
    6: 'Cúmulo de la Mariposa',
    7: 'Cúmulo de Ptolomeo',
    8: 'Nebulosa de la Laguna',
    11: 'Cúmulo del Pato Salvaje',
    13: 'Gran Cúmulo de Hércules',
    16: 'Nebulosa del Águila',
    17: 'Nebulosa Omega',
    20: 'Nebulosa Trífida',
    24: 'Pequeña Nube Estelar de Sagitario',
    27: 'Nebulosa de la Haltera',
    31: 'Galaxia de Andrómeda',
    33: 'Galaxia del Triángulo',
    42: 'Gran Nebulosa de Orión',
    43: 'Nebulosa de De Mairan',
    44: 'Cúmulo del Pesebre',
    45: 'Pléyades',
    51: 'Galaxia del Remolino',
    57: 'Nebulosa del Anillo',
    63: 'Galaxia del Girasol',
    64: 'Galaxia del Ojo Negro',
    76: 'Pequeña Nebulosa de la Haltera',
    81: 'Galaxia de Bode',
    82: 'Galaxia del Cigarro',
    83: 'Galaxia del Molinillo Austral',
    87: 'Virgo A',
    97: 'Nebulosa del Búho',
    99: 'Galaxia del Molinillo de Coma',
    102: 'Galaxia del Huso (M102 es dudoso)',
    104: 'Galaxia del Sombrero',
  },
  magnitude: (m) => `mag. ${m}`,
  moonWidth: 'como el ancho de la Luna',
  timesMoon: (x) => `${x} veces la Luna`,
  bestSeen: (t, a, d) => `${t}, a ${a}° de altura hacia el ${d}`,
  noneInGroup: (w) => `Ninguno en este grupo ${w}.`,
  tipsHeading: 'Consejos para encontrarlos',
  tips1:
    'El brillo se mide en magnitudes: cuanto menor el número, más brillante, y cada paso es unas 2,5 veces más débil. Bajo un cielo oscuro de campo, la vista llega a la magnitud 6, más o menos; en una ciudad, quizá a 3 o 4. Los objetos grandes, como la galaxia de Andrómeda, reparten su luz, así que parecen más débiles de lo que indica su magnitud.',
  tips2:
    'Da a tus ojos 20 minutos para adaptarse, usa una luz roja y mira un poco hacia un lado del objeto débil: el borde de la vista es más sensible. Charles Messier reunió esta lista en el siglo XVIII con manchas difusas que no eran cometas, y por eso está llena de las mejores vistas del cielo.',
  tips3: ['Para un mapa completo del cielo de esta noche, consulta ', 'la carta celeste (en inglés)', '; para las nubes y la luz de la Luna, ', 'la previsión para observar (en inglés)', '.'],
  credit:
    'Catálogo: OpenNGC de Mattia Verga (CC BY-SA 4.0). M102 es dudoso; usamos NGC 5866. Posiciones calculadas en tu navegador; el «mejor momento» es el punto más alto durante la oscuridad total; los tamaños son a lo largo del eje mayor.',
  faq: [
    {
      q: '¿Qué objetos de cielo profundo puedo ver esta noche?',
      a: 'La lista muestra las galaxias, nebulosas y cúmulos del catálogo Messier que suben al menos 20° durante las horas de oscuridad de esta noche desde tu lugar, del más brillante al más débil, con cuándo está cada uno más alto, qué tamaño aparenta y si hacen falta prismáticos o telescopio. Elige una fecha para planear otra noche.',
    },
    {
      q: '¿Cuál es la mejor noche para ver galaxias y nebulosas?',
      a: 'Una noche despejada cerca de la luna nueva, cuando la Luna está bajo el horizonte durante todas las horas de oscuridad. El resumen indica cuánto tiempo está la Luna por debajo del horizonte durante la oscuridad total en la noche que elijas, y cuándo es la próxima luna nueva.',
    },
    {
      q: '¿Qué es el catálogo Messier?',
      a: 'Una lista de 110 galaxias, nebulosas y cúmulos brillantes que reunió Charles Messier en el siglo XVIII, en su origen para que los buscadores de cometas no los confundieran con cometas. Hoy es la lista de referencia para quien empieza.',
    },
  ],
};

const pt: DeepSkyMessages = {
  path: '/pt/objetos-messier-hoje',
  metaTitle: 'Objetos Messier hoje: galáxias e nebulosas no seu céu',
  description:
    'Quais dos 110 objetos Messier (galáxias, aglomerados e nebulosas) estão bem posicionados hoje ou em qualquer noite no seu céu, quando e onde olhar e o que é preciso.',
  pageTitle: 'Objetos Messier hoje: galáxias e nebulosas no seu céu',
  crumb: 'Objetos Messier',
  title: 'Objetos de céu profundo para ver hoje à noite',
  lede: 'Quais dos 110 objetos Messier (galáxias, aglomerados estelares e nebulosas) sobem alto no seu céu escuro hoje à noite ou na noite que você escolher, quando cada um fica mais bem posicionado, para onde olhar, que tamanho aparenta e se você precisa de binóculos ou telescópio.',
  nightOf: 'Noite de',
  tonightButton: 'Hoje à noite',
  when: (n) => (n ? `na noite de ${n}` : 'hoje à noite'),
  neverDark: (p, w) =>
    `${p}: o céu não chega a escurecer de todo ${w}, então objetos fracos vão ser difíceis de ver. Tente uma data mais adiante na estação.`,
  heading: (n, w) => `${n} dos 110 estão bem posicionados ${w}`,
  darkness: (a, b) => `Escuridão total entre ${a} e ${b}.`,
  moonBright: (p) =>
    `A Lua está ${p}% iluminada, então enquanto estiver no céu vai apagar galáxias e nebulosas fracas; os aglomerados continuam bem visíveis.`,
  moonLit: (p) => `A Lua está ${p}% iluminada.`,
  moonUpAll: 'A Lua fica acima do horizonte durante todas as horas de escuridão.',
  moonDownAll: 'A Lua fica abaixo do horizonte durante todas as horas de escuridão: o melhor tipo de noite para objetos fracos.',
  moonFree: (d, spans) => `Escuro e sem Lua: ${d} (${spans.join(' e ')}).`,
  span: (a, b) => `${a}–${b}`,
  hm: (min) => (min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`),
  nextNew: (d) => `A próxima lua nova é ${d}.`,
  showThatNight: 'Ver essa noite',
  showFor: 'Mostrar objetos para',
  gears: {
    All: 'Todos',
    'Eyes in a dark sky': 'Olho nu em céu escuro',
    Binoculars: 'Binóculos',
    'Small telescope': 'Telescópio pequeno',
    Telescope: 'Telescópio',
  },
  tableRegion: 'Objetos de hoje; em telas pequenas rola para o lado',
  tableCaption: (w) => `Objetos Messier acima de 20 graus ${w}, do mais brilhante ao mais fraco`,
  cols: ['Objeto', 'Tipo', 'Brilho', 'Tamanho', 'Melhor momento', 'O que é preciso'],
  inCon: (c) => `, constelação de ${c}`,
  types: {
    'Cluster with nebula': 'Aglomerado com nebulosa',
    'Double star': 'Estrela dupla',
    'Emission nebula': 'Nebulosa de emissão',
    Galaxy: 'Galáxia',
    'Globular cluster': 'Aglomerado globular',
    Nebula: 'Nebulosa',
    'Open cluster': 'Aglomerado aberto',
    Other: 'Outro',
    'Planetary nebula': 'Nebulosa planetária',
    'Reflection nebula': 'Nebulosa de reflexão',
    'Star cloud': 'Nuvem estelar',
    'Supernova remnant': 'Remanescente de supernova',
  },
  names: {
    1: 'Nebulosa do Caranguejo',
    6: 'Aglomerado da Borboleta',
    7: 'Aglomerado de Ptolomeu',
    8: 'Nebulosa da Lagoa',
    11: 'Aglomerado do Pato Selvagem',
    13: 'Grande Aglomerado de Hércules',
    16: 'Nebulosa da Águia',
    17: 'Nebulosa Ômega',
    20: 'Nebulosa Trífida',
    24: 'Pequena Nuvem Estelar de Sagitário',
    27: 'Nebulosa do Haltere',
    31: 'Galáxia de Andrômeda',
    33: 'Galáxia do Triângulo',
    42: 'Grande Nebulosa de Órion',
    43: 'Nebulosa de De Mairan',
    44: 'Aglomerado do Presépio',
    45: 'Plêiades',
    51: 'Galáxia do Rodamoinho',
    57: 'Nebulosa do Anel',
    63: 'Galáxia do Girassol',
    64: 'Galáxia do Olho Negro',
    76: 'Pequena Nebulosa do Haltere',
    81: 'Galáxia de Bode',
    82: 'Galáxia do Charuto',
    83: 'Galáxia Cata-Vento do Sul',
    87: 'Virgo A',
    97: 'Nebulosa da Coruja',
    99: 'Galáxia Cata-Vento de Coma',
    102: 'Galáxia do Fuso (M102 é incerto)',
    104: 'Galáxia do Sombreiro',
  },
  magnitude: (m) => `mag. ${m}`,
  moonWidth: 'mais ou menos a largura da Lua',
  timesMoon: (x) => `${x} vezes a Lua`,
  bestSeen: (t, a, d) => `${t}, a ${a}° de altura, para o ${d}`,
  noneInGroup: (w) => `Nenhum neste grupo ${w}.`,
  tipsHeading: 'Dicas para encontrá-los',
  tips1:
    'O brilho é medido em magnitudes: quanto menor o número, mais brilhante, e cada passo é cerca de 2,5 vezes mais fraco. Sob um céu escuro no campo, a vista alcança mais ou menos a magnitude 6; numa cidade, talvez 3 ou 4. Objetos grandes, como a galáxia de Andrômeda, espalham a luz, então parecem mais fracos do que a magnitude sugere.',
  tips2:
    'Dê 20 minutos para os olhos se adaptarem, use uma luz vermelha e olhe um pouco para o lado de um objeto fraco: a borda da visão é mais sensível. Charles Messier fez esta lista no século XVIII com manchas difusas que não eram cometas, e por isso ela está cheia das melhores vistas do céu.',
  tips3: ['Para um mapa completo do céu de hoje, veja ', 'a carta celeste (em inglês)', '; para nuvens e luar, ', 'a previsão para observação (em inglês)', '.'],
  credit:
    'Catálogo: OpenNGC, de Mattia Verga (CC BY-SA 4.0). M102 é incerto; usamos NGC 5866. Posições calculadas no seu navegador; o “melhor momento” é o ponto mais alto durante a escuridão total; os tamanhos são ao longo do eixo maior.',
  faq: [
    {
      q: 'Que objetos de céu profundo posso ver hoje à noite?',
      a: 'A lista mostra as galáxias, nebulosas e aglomerados do catálogo Messier que sobem pelo menos 20° nas horas escuras de hoje à noite no seu lugar, do mais brilhante ao mais fraco, com quando cada um fica mais alto, que tamanho aparenta e se é preciso binóculos ou telescópio. Escolha uma data para planejar outra noite.',
    },
    {
      q: 'Qual é a melhor noite para ver galáxias e nebulosas?',
      a: 'Uma noite limpa perto da lua nova, quando a Lua fica abaixo do horizonte durante todas as horas escuras. O resumo diz por quanto tempo a Lua fica abaixo do horizonte durante a escuridão total na noite escolhida, e quando é a próxima lua nova.',
    },
    {
      q: 'O que é o catálogo Messier?',
      a: 'Uma lista de 110 galáxias, nebulosas e aglomerados brilhantes reunida por Charles Messier no século XVIII, originalmente para que os caçadores de cometas não os confundissem com cometas. Hoje é a lista padrão para iniciantes.',
    },
  ],
};

const de: DeepSkyMessages = {
  path: '/de/messier-objekte-heute',
  metaTitle: 'Messier-Objekte heute Nacht: Galaxien und Nebel an Ihrem Himmel',
  description:
    'Welche der 110 Messier-Objekte (Galaxien, Sternhaufen, Nebel) heute oder in einer anderen Nacht gut an Ihrem Himmel stehen, wann und wo Sie schauen.',
  pageTitle: 'Messier-Objekte heute Nacht: Galaxien und Nebel an Ihrem Himmel',
  crumb: 'Messier-Objekte',
  title: 'Deep-Sky-Objekte für heute Nacht',
  lede: 'Welche der 110 Messier-Objekte (Galaxien, Sternhaufen und Nebel) heute Nacht oder in einer Nacht Ihrer Wahl hoch an Ihren dunklen Himmel steigen, wann jedes am besten steht, wohin Sie schauen, wie groß es erscheint und ob Sie ein Fernglas oder Teleskop brauchen.',
  nightOf: 'Nacht ab',
  tonightButton: 'Heute Nacht',
  when: (n) => (n ? `in der Nacht ab ${n}` : 'heute Nacht'),
  neverDark: (p, w) =>
    `In ${p} wird es ${w} nie ganz dunkel, lichtschwache Objekte sind daher schwer zu sehen. Versuchen Sie ein Datum später in der Saison.`,
  heading: (n, w) => `${n} von 110 stehen ${w} gut`,
  darkness: (a, b) => `Volle Dunkelheit von ${a} bis ${b} Uhr.`,
  moonBright: (p) =>
    `Der Mond ist zu ${p} % beleuchtet: Solange er am Himmel steht, überstrahlt er schwache Galaxien und Nebel; Sternhaufen sind weiter gut zu sehen.`,
  moonLit: (p) => `Der Mond ist zu ${p} % beleuchtet.`,
  moonUpAll: 'Der Mond steht während der gesamten Dunkelheit über dem Horizont.',
  moonDownAll: 'Der Mond bleibt während der gesamten Dunkelheit unter dem Horizont: die beste Art Nacht für lichtschwache Objekte.',
  moonFree: (d, spans) => `Dunkel ohne Mond: ${d} (${spans.join(' und ')}).`,
  span: (a, b) => `${a} bis ${b} Uhr`,
  hm: (min) => (min >= 60 ? `${Math.floor(min / 60)} Std. ${min % 60} Min.` : `${min} Min.`),
  nextNew: (d) => `Der nächste Neumond ist am ${d}.`,
  showThatNight: 'Diese Nacht zeigen',
  showFor: 'Objekte zeigen für',
  gears: {
    All: 'Alle',
    'Eyes in a dark sky': 'Bloßes Auge bei dunklem Himmel',
    Binoculars: 'Fernglas',
    'Small telescope': 'Kleines Teleskop',
    Telescope: 'Teleskop',
  },
  tableRegion: 'Objekte heute Nacht, auf kleinen Bildschirmen seitlich scrollbar',
  tableCaption: (w) => `Messier-Objekte über 20 Grad ${w}, das hellste zuerst`,
  cols: ['Objekt', 'Art', 'Helligkeit', 'Größe', 'Am besten', 'Benötigt'],
  inCon: (c) => ` im Sternbild ${c}`,
  types: {
    'Cluster with nebula': 'Sternhaufen mit Nebel',
    'Double star': 'Doppelstern',
    'Emission nebula': 'Emissionsnebel',
    Galaxy: 'Galaxie',
    'Globular cluster': 'Kugelsternhaufen',
    Nebula: 'Nebel',
    'Open cluster': 'Offener Sternhaufen',
    Other: 'Sonstiges',
    'Planetary nebula': 'Planetarischer Nebel',
    'Reflection nebula': 'Reflexionsnebel',
    'Star cloud': 'Sternwolke',
    'Supernova remnant': 'Supernovaüberrest',
  },
  names: {
    1: 'Krebsnebel',
    6: 'Schmetterlingshaufen',
    7: 'Ptolemäus-Haufen',
    8: 'Lagunennebel',
    11: 'Wildentenhaufen',
    13: 'Herkuleshaufen',
    16: 'Adlernebel',
    17: 'Omeganebel',
    20: 'Trifidnebel',
    24: 'Kleine Sagittarius-Sternwolke',
    27: 'Hantelnebel',
    31: 'Andromedagalaxie',
    33: 'Dreiecksgalaxie',
    42: 'Orionnebel',
    43: 'De-Mairan-Nebel',
    44: 'Krippe (Praesepe)',
    45: 'Plejaden',
    51: 'Whirlpool-Galaxie',
    57: 'Ringnebel',
    63: 'Sonnenblumengalaxie',
    64: 'Black-Eye-Galaxie',
    76: 'Kleiner Hantelnebel',
    81: 'Bodes Galaxie',
    82: 'Zigarrengalaxie',
    83: 'Südliche Feuerradgalaxie',
    87: 'Virgo A',
    97: 'Eulennebel',
    99: 'Coma-Feuerradgalaxie',
    102: 'Spindelgalaxie (M102 ist umstritten)',
    104: 'Sombrerogalaxie',
  },
  magnitude: (m) => `${m} mag`,
  moonWidth: 'etwa so breit wie der Mond',
  timesMoon: (x) => `${x}-mal der Mond`,
  bestSeen: (t, a, d) => `${t} Uhr, ${a}° hoch im ${d}`,
  noneInGroup: (w) => `${w.charAt(0).toUpperCase() + w.slice(1)} keine in dieser Gruppe.`,
  tipsHeading: 'Tipps zum Aufsuchen',
  tips1:
    'Die Helligkeit wird in Größenklassen (mag) angegeben: Kleinere Zahlen sind heller, und jede Stufe ist etwa 2,5-mal schwächer. Unter einem dunklen Landhimmel reichen Ihre Augen bis etwa 6 mag, in der Stadt vielleicht bis 3 oder 4. Große Objekte wie die Andromedagalaxie verteilen ihr Licht, daher wirken sie schwächer, als ihre Helligkeit vermuten lässt.',
  tips2:
    'Lassen Sie Ihre Augen 20 Minuten lang an die Dunkelheit gewöhnen, nutzen Sie rotes Licht und schauen Sie leicht neben ein schwaches Objekt: Der Rand des Blickfelds ist empfindlicher. Charles Messier stellte diese Liste im 18. Jahrhundert aus verwaschenen Flecken zusammen, die keine Kometen waren; deshalb steckt sie voller der schönsten Anblicke am Himmel.',
  tips3: ['Eine vollständige Karte des heutigen Himmels bietet die ', 'Sternkarte (auf Englisch)', ', Wolken und Mondlicht die ', 'Beobachtungsvorhersage (auf Englisch)', '.'],
  credit:
    'Katalog: OpenNGC von Mattia Verga (CC BY-SA 4.0). M102 ist umstritten; wir verwenden NGC 5866. Positionen in Ihrem Browser berechnet; „am besten“ ist der höchste Stand während der vollen Dunkelheit; Größen entlang der Längsachse.',
  faq: [
    {
      q: 'Welche Deep-Sky-Objekte kann ich heute Nacht sehen?',
      a: 'Die Liste zeigt die Galaxien, Nebel und Sternhaufen des Messier-Katalogs, die heute Nacht während der dunklen Stunden an Ihrem Ort mindestens 20° hoch steigen, das hellste zuerst, mit der Zeit ihres höchsten Stands, ihrer scheinbaren Größe und der Angabe, ob Fernglas oder Teleskop nötig ist. Wählen Sie ein Datum, um eine andere Nacht zu planen.',
    },
    {
      q: 'Welche Nacht ist am besten für Galaxien und Nebel?',
      a: 'Eine klare Nacht um Neumond, in der der Mond während der gesamten Dunkelheit unter dem Horizont bleibt. Die Zusammenfassung zeigt, wie lange der Mond in der gewählten Nacht während der vollen Dunkelheit untergegangen ist und wann der nächste Neumond ist.',
    },
    {
      q: 'Was ist der Messier-Katalog?',
      a: 'Eine Liste von 110 hellen Galaxien, Nebeln und Sternhaufen, die Charles Messier im 18. Jahrhundert zusammenstellte, ursprünglich damit Kometenjäger sie nicht für Kometen hielten. Heute ist sie die Standardliste für Einsteiger.',
    },
  ],
};

const fr: DeepSkyMessages = {
  path: '/fr/objets-messier-ce-soir',
  metaTitle: 'Objets Messier ce soir : galaxies et nébuleuses dans votre ciel',
  description:
    'Lesquels des 110 objets Messier (galaxies, amas, nébuleuses) sont bien placés ce soir ou une autre nuit dans votre ciel, quand et où regarder, et avec quoi.',
  pageTitle: 'Objets Messier ce soir : galaxies et nébuleuses dans votre ciel',
  crumb: 'Objets Messier',
  title: 'Objets du ciel profond à voir ce soir',
  lede: 'Lesquels des 110 objets Messier (galaxies, amas d’étoiles et nébuleuses) montent haut dans votre ciel noir ce soir ou la nuit de votre choix, quand chacun est le mieux placé, où regarder, quelle taille il paraît et s’il faut des jumelles ou un télescope.',
  nightOf: 'Nuit du',
  tonightButton: 'Ce soir',
  when: (n) => (n ? `la nuit du ${n}` : 'ce soir'),
  neverDark: (p, w) =>
    `${p} : le ciel ne devient jamais complètement noir ${w}, les objets faibles seront donc difficiles à voir. Essayez une date plus avancée dans la saison.`,
  heading: (n, w) => `${n} sur 110 sont bien placés ${w}`,
  darkness: (a, b) => `Nuit noire de ${a} à ${b}.`,
  moonBright: (p) =>
    `La Lune est éclairée à ${p} % : tant qu’elle est levée, elle noie les galaxies et nébuleuses faibles ; les amas restent bien visibles.`,
  moonLit: (p) => `La Lune est éclairée à ${p} %.`,
  moonUpAll: 'La Lune est levée pendant toutes les heures de nuit noire.',
  moonDownAll: 'La Lune reste sous l’horizon pendant toutes les heures de nuit noire : la meilleure nuit possible pour les objets faibles.',
  moonFree: (d, spans) => `Nuit noire sans Lune : ${d} (${spans.join(' et ')}).`,
  span: (a, b) => `de ${a} à ${b}`,
  hm: (min) => (min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`),
  nextNew: (d) => `La prochaine nouvelle lune aura lieu le ${d}.`,
  showThatNight: 'Voir cette nuit-là',
  showFor: 'Afficher les objets pour',
  gears: {
    All: 'Tous',
    'Eyes in a dark sky': 'Œil nu sous un ciel noir',
    Binoculars: 'Jumelles',
    'Small telescope': 'Petit télescope',
    Telescope: 'Télescope',
  },
  tableRegion: 'Objets de ce soir, défilement horizontal sur petit écran',
  tableCaption: (w) => `Objets Messier à plus de 20 degrés ${w}, du plus brillant au plus faible`,
  cols: ['Objet', 'Type', 'Éclat', 'Taille', 'Meilleur moment', 'Matériel'],
  inCon: (c) => `, constellation : ${c}`,
  types: {
    'Cluster with nebula': 'Amas avec nébuleuse',
    'Double star': 'Étoile double',
    'Emission nebula': 'Nébuleuse en émission',
    Galaxy: 'Galaxie',
    'Globular cluster': 'Amas globulaire',
    Nebula: 'Nébuleuse',
    'Open cluster': 'Amas ouvert',
    Other: 'Autre',
    'Planetary nebula': 'Nébuleuse planétaire',
    'Reflection nebula': 'Nébuleuse par réflexion',
    'Star cloud': 'Nuage d’étoiles',
    'Supernova remnant': 'Rémanent de supernova',
  },
  names: {
    1: 'Nébuleuse du Crabe',
    6: 'Amas du Papillon',
    7: 'Amas de Ptolémée',
    8: 'Nébuleuse de la Lagune',
    11: 'Amas du Canard sauvage',
    13: 'Amas d’Hercule',
    16: 'Nébuleuse de l’Aigle',
    17: 'Nébuleuse Oméga',
    20: 'Nébuleuse Trifide',
    24: 'Petit nuage stellaire du Sagittaire',
    27: 'Nébuleuse de l’Haltère',
    31: 'Galaxie d’Andromède',
    33: 'Galaxie du Triangle',
    42: 'Grande nébuleuse d’Orion',
    43: 'Nébuleuse de De Mairan',
    44: 'Amas de la Crèche',
    45: 'Pléiades',
    51: 'Galaxie du Tourbillon',
    57: 'Nébuleuse annulaire de la Lyre',
    63: 'Galaxie du Tournesol',
    64: 'Galaxie de l’Œil noir',
    76: 'Petite nébuleuse de l’Haltère',
    81: 'Galaxie de Bode',
    82: 'Galaxie du Cigare',
    83: 'Galaxie du Moulinet austral',
    87: 'Virgo A',
    97: 'Nébuleuse du Hibou',
    99: 'Moulinet de la Chevelure',
    102: 'Galaxie du Fuseau (M102 est incertain)',
    104: 'Galaxie du Sombrero',
  },
  magnitude: (m) => `mag. ${m}`,
  moonWidth: 'environ la largeur de la Lune',
  timesMoon: (x) => `${x} fois la Lune`,
  bestSeen: (t, a, d) => `${t}, à ${a}° de hauteur vers ${/^[eo]/.test(d) ? 'l’' : 'le '}${d}`,
  noneInGroup: (w) => `Aucun dans ce groupe ${w}.`,
  tipsHeading: 'Conseils pour les trouver',
  tips1:
    'L’éclat se mesure en magnitudes : plus le nombre est petit, plus l’objet est brillant, et chaque cran est environ 2,5 fois plus faible. Sous un ciel de campagne bien noir, l’œil atteint la magnitude 6 environ ; en ville, peut-être 3 ou 4. Les grands objets comme la galaxie d’Andromède étalent leur lumière : ils paraissent plus faibles que ne le laisse penser leur magnitude.',
  tips2:
    'Laissez à vos yeux 20 minutes pour s’habituer, utilisez une lampe rouge et regardez légèrement à côté d’un objet faible : le bord du champ de vision est plus sensible. Charles Messier a dressé cette liste au XVIIIe siècle avec les taches floues qui n’étaient pas des comètes, c’est pourquoi elle regorge des plus beaux spectacles du ciel.',
  tips3: ['Pour une carte complète du ciel de ce soir, voir ', 'la carte du ciel (en anglais)', ', et pour les nuages et le clair de lune, ', 'les prévisions d’observation (en anglais)', '.'],
  credit:
    'Catalogue : OpenNGC de Mattia Verga (CC BY-SA 4.0). M102 est incertain ; nous utilisons NGC 5866. Positions calculées dans votre navigateur ; le « meilleur moment » est la plus grande hauteur pendant la nuit noire ; les tailles sont mesurées le long du grand axe.',
  faq: [
    {
      q: 'Quels objets du ciel profond puis-je voir ce soir ?',
      a: 'La liste montre les galaxies, nébuleuses et amas du catalogue Messier qui montent à au moins 20° pendant les heures de nuit noire ce soir depuis votre lieu, du plus brillant au plus faible, avec le moment où chacun est le plus haut, sa taille apparente et s’il faut des jumelles ou un télescope. Choisissez une date pour préparer une autre nuit.',
    },
    {
      q: 'Quelle est la meilleure nuit pour voir galaxies et nébuleuses ?',
      a: 'Une nuit claire proche de la nouvelle lune, quand la Lune reste sous l’horizon pendant toutes les heures de nuit noire. Le résumé indique combien de temps la Lune est couchée pendant la nuit noire la nuit choisie, et la date de la prochaine nouvelle lune.',
    },
    {
      q: 'Qu’est-ce que le catalogue Messier ?',
      a: 'Une liste de 110 galaxies, nébuleuses et amas brillants dressée par Charles Messier au XVIIIe siècle, à l’origine pour que les chasseurs de comètes ne les prennent pas pour des comètes. C’est aujourd’hui la liste de référence des débutants.',
    },
  ],
};

export const DEEP_SKY_MESSAGES: Record<Locale, DeepSkyMessages> = { en, es, pt, de, fr };

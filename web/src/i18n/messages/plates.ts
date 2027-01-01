/** Tectonic plates map (/tectonic-plates and twins): PB2002 plates, boundary types and speeds. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import type { BoundaryClass, Motion } from '../../lib/plates';

type Num = (n: number, d: number) => string;

export interface PlatesMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  loading: string;
  under: (place: string) => string;
  /** The plate's name in a heading: "The Pacific plate". */
  plateTitle: (code: string) => string;
  notFound: string;
  /** Nearest boundary sentence. */
  nearest: (km: string, cls: BoundaryClass, a: string, b: string, speed: string) => string;
  /** "3.4 cm (1.3 in) a year". */
  speed: (mm: number, num: Num) => string;
  /** Name, name with the indefinite article (for "a subduction zone between…"), what happens there. */
  classes: Record<BoundaryClass, { name: string; a: string; text: string }>;
  mapHeading: string;
  legend: Record<Motion, string>;
  mapAria: string;
  pickPlate: (code: string) => { title: string; text: string };
  pickBoundary: (cls: BoundaryClass, a: string, b: string, speed: string) => { title: string; text: string };
  tapHint: string;
  typesHeading: string;
  fastHeading: string;
  /** Both plates of a boundary, for the list: "Pacific and Nazca". */
  pair: (a: string, b: string) => string;
  fingernails: string;
  whyHeading: string;
  /** Paragraph with links: text, or link text and address. */
  why: { text: string; to: string }[];
  source: string;
  faq: Faq[];
}

/** Plate names from PB2002 codes, in each language, as the bare name (no article, no word for "plate" in es, pt, fr). */
const NAMES: Record<Exclude<Locale, 'en'>, Record<string, string>> = {
  es: {
    AF: 'Africana', AN: 'Antártica', SO: 'Somalí', IN: 'India', AU: 'Australiana', EU: 'Euroasiática', NA: 'Norteamericana', SA: 'Sudamericana',
    NZ: 'de Nazca', PA: 'del Pacífico', AR: 'Arábiga', SU: 'de la Sonda', TI: 'de Timor', KE: 'de Kermadec', TO: 'de Tonga', NI: 'de Niuafo’ou',
    WL: 'de Woodlark', MO: 'de Maoke', SB: 'de Bismarck Sur', SS: 'del Mar de Salomón', NB: 'de Bismarck Norte', NH: 'de las Nuevas Hébridas',
    CA: 'del Caribe', CO: 'de Cocos', OK: 'de Ojotsk', JF: 'de Juan de Fuca', AP: 'del Altiplano', ND: 'de los Andes del Norte', ON: 'de Okinawa',
    PS: 'Filipina', AM: 'de Amur', CL: 'de las Carolinas', MA: 'de las Marianas', FT: 'de Futuna', SC: 'de Scotia', SL: 'de las Shetland',
    AS: 'del Egeo', AT: 'de Anatolia', YA: 'del Yangtsé', BU: 'de Birmania', RI: 'de Rivera', BH: 'de Cabeza de Pájaro', MS: 'del Mar de las Molucas',
    BS: 'del Mar de Banda', MN: 'de Manus', CR: 'del Arrecife Conway', BR: 'del Arrecife Balmoral', EA: 'de Pascua', JZ: 'de Juan Fernández',
    GP: 'de Galápagos', SW: 'de Sandwich', PM: 'de Panamá',
  },
  pt: {
    AF: 'Africana', AN: 'Antártica', SO: 'Somali', IN: 'Indiana', AU: 'Australiana', EU: 'Euroasiática', NA: 'Norte-Americana', SA: 'Sul-Americana',
    NZ: 'de Nazca', PA: 'do Pacífico', AR: 'Arábica', SU: 'de Sunda', TI: 'de Timor', KE: 'de Kermadec', TO: 'de Tonga', NI: 'de Niuafo’ou',
    WL: 'de Woodlark', MO: 'de Maoke', SB: 'de Bismarck do Sul', SS: 'do Mar de Salomão', NB: 'de Bismarck do Norte', NH: 'das Novas Hébridas',
    CA: 'do Caribe', CO: 'de Cocos', OK: 'de Okhotsk', JF: 'de Juan de Fuca', AP: 'do Altiplano', ND: 'dos Andes do Norte', ON: 'de Okinawa',
    PS: 'Filipina', AM: 'de Amur', CL: 'das Carolinas', MA: 'das Marianas', FT: 'de Futuna', SC: 'de Scotia', SL: 'das Shetland',
    AS: 'do Mar Egeu', AT: 'da Anatólia', YA: 'do Yangtzé', BU: 'da Birmânia', RI: 'de Rivera', BH: 'da Cabeça de Pássaro', MS: 'do Mar das Molucas',
    BS: 'do Mar de Banda', MN: 'de Manus', CR: 'do Recife Conway', BR: 'do Recife Balmoral', EA: 'de Páscoa', JZ: 'de Juan Fernández',
    GP: 'de Galápagos', SW: 'de Sandwich', PM: 'do Panamá',
  },
  de: {
    AF: 'Afrikanische Platte', AN: 'Antarktische Platte', SO: 'Somalische Platte', IN: 'Indische Platte', AU: 'Australische Platte',
    EU: 'Eurasische Platte', NA: 'Nordamerikanische Platte', SA: 'Südamerikanische Platte', NZ: 'Nazca-Platte', PA: 'Pazifische Platte',
    AR: 'Arabische Platte', SU: 'Sunda-Platte', TI: 'Timor-Platte', KE: 'Kermadec-Platte', TO: 'Tonga-Platte', NI: 'Niuafo’ou-Platte',
    WL: 'Woodlark-Platte', MO: 'Maoke-Platte', SB: 'Süd-Bismarck-Platte', SS: 'Salomonensee-Platte', NB: 'Nord-Bismarck-Platte',
    NH: 'Neue-Hebriden-Platte', CA: 'Karibische Platte', CO: 'Cocosplatte', OK: 'Ochotskische Platte', JF: 'Juan-de-Fuca-Platte',
    AP: 'Altiplano-Platte', ND: 'Nordanden-Platte', ON: 'Okinawa-Platte', PS: 'Philippinische Platte', AM: 'Amurplatte', CL: 'Karolinenplatte',
    MA: 'Marianenplatte', FT: 'Futuna-Platte', SC: 'Scotiaplatte', SL: 'Shetlandplatte', AS: 'Ägäische Platte', AT: 'Anatolische Platte',
    YA: 'Jangtse-Platte', BU: 'Burma-Platte', RI: 'Rivera-Platte', BH: 'Vogelkop-Platte', MS: 'Molukkensee-Platte', BS: 'Bandasee-Platte',
    MN: 'Manus-Platte', CR: 'Conway-Riff-Platte', BR: 'Balmoral-Riff-Platte', EA: 'Osterinsel-Platte', JZ: 'Juan-Fernández-Platte',
    GP: 'Galápagos-Platte', SW: 'Sandwich-Platte', PM: 'Panama-Platte',
  },
  fr: {
    AF: 'africaine', AN: 'antarctique', SO: 'somalienne', IN: 'indienne', AU: 'australienne', EU: 'eurasienne', NA: 'nord-américaine',
    SA: 'sud-américaine', NZ: 'de Nazca', PA: 'pacifique', AR: 'arabique', SU: 'de la Sonde', TI: 'de Timor', KE: 'des Kermadec', TO: 'des Tonga',
    NI: 'de Niuafo’ou', WL: 'de Woodlark', MO: 'de Maoke', SB: 'de Bismarck Sud', SS: 'de la mer des Salomon', NB: 'de Bismarck Nord',
    NH: 'des Nouvelles-Hébrides', CA: 'caraïbe', CO: 'de Cocos', OK: 'd’Okhotsk', JF: 'Juan de Fuca', AP: 'de l’Altiplano', ND: 'des Andes du Nord',
    ON: 'd’Okinawa', PS: 'philippine', AM: 'de l’Amour', CL: 'des Carolines', MA: 'des Mariannes', FT: 'de Futuna', SC: 'Scotia', SL: 'des Shetland',
    AS: 'de la mer Égée', AT: 'anatolienne', YA: 'du Yangzi', BU: 'birmane', RI: 'de Rivera', BH: 'de la Tête d’Oiseau', MS: 'de la mer des Moluques',
    BS: 'de la mer de Banda', MN: 'de Manus', CR: 'du récif Conway', BR: 'du récif Balmoral', EA: 'de l’île de Pâques', JZ: 'de Juan Fernández',
    GP: 'des Galápagos', SW: 'des Sandwich', PM: 'de Panama',
  },
};

/** The plate's name in a language: "placa del Pacífico", "Pazifische Platte", "plaque pacifique". */
export const plateIn = (l: Exclude<Locale, 'en'>, code: string): string => {
  const n = NAMES[l][code] ?? code;
  return l === 'de' ? n : `${l === 'fr' ? 'plaque' : 'placa'} ${n}`;
};
/** German after "der" (dative): "Pazifischen Platte", "Nazca-Platte". */
const deDat = (code: string) => plateIn('de', code).replace(/e Platte$/, 'en Platte');

const en: PlatesMessages = {
  path: '/tectonic-plates',
  home: 'Home',
  crumb: 'Tectonic plates',
  metaTitle: 'Tectonic plates map: boundaries, types and speeds',
  description:
    'Map of all 52 tectonic plates and where they meet: pulling apart, pushing together or sliding past, how fast, and the plate under your feet.',
  title: 'Tectonic plates map',
  lede: 'All 52 of Earth’s plates in Peter Bird’s PB2002 model, where they meet, whether they are pulling apart, pushing together or sliding past, and how fast. Find the plate under your feet.',
  loading: 'Loading the plate map…',
  under: (p) => `Under ${p}`,
  plateTitle: () => '',
  notFound: 'Plate not found',
  nearest: () => '',
  speed: (mm) => `${(mm / 10).toFixed(1)} cm (${(mm / 25.4).toFixed(1)} in) a year`,
  classes: {
    SUB: { name: 'Subduction zone', a: '', text: '' },
    OCB: { name: 'Ocean convergent boundary', a: '', text: '' },
    CCB: { name: 'Continental collision', a: '', text: '' },
    OSR: { name: 'Mid-ocean ridge', a: '', text: '' },
    CRB: { name: 'Continental rift', a: '', text: '' },
    OTF: { name: 'Ocean transform fault', a: '', text: '' },
    CTF: { name: 'Continental transform fault', a: '', text: '' },
  },
  mapHeading: 'The map',
  legend: { converging: 'Pushing together (subduction zones are thicker)', spreading: 'Pulling apart', sliding: 'Sliding past' },
  mapAria: 'World map of tectonic plates and their boundaries, coloured by how the plates move',
  pickPlate: () => ({ title: '', text: '' }),
  pickBoundary: () => ({ title: '', text: '' }),
  tapHint: 'Tap a plate or a boundary for details.',
  typesHeading: 'How plates meet',
  fastHeading: 'The fastest boundaries',
  pair: (a, b) => `${a} and ${b}`,
  fingernails: 'For scale, fingernails grow about 3 to 4 cm a year.',
  whyHeading: 'Why it matters',
  why: [],
  source:
    'Source: Bird, P. (2003), An updated digital model of plate boundaries, Geochemistry Geophysics Geosystems 4(3); digitised by Hugo Ahlenius (Open Data Commons Attribution License). Speeds are relative motion between the two plates at each boundary.',
  faq: [],
};

const es: PlatesMessages = {
  path: '/es/placas-tectonicas',
  home: 'Inicio',
  crumb: 'Placas tectónicas',
  metaTitle: 'Placas tectónicas: mapa de límites, tipos y velocidades',
  description:
    'Mapa de las 52 placas tectónicas y de dónde se encuentran: si se separan, chocan o se deslizan, a qué velocidad, y la placa sobre la que estás.',
  title: 'Mapa de las placas tectónicas',
  lede: 'Las 52 placas de la Tierra según el modelo PB2002 de Peter Bird: dónde se encuentran, si se separan, chocan o se deslizan una junto a otra, y a qué velocidad. Descubre la placa sobre la que estás.',
  loading: 'Cargando el mapa de placas…',
  under: (p) => `Bajo ${p}`,
  plateTitle: (c) => `La ${plateIn('es', c)}`,
  notFound: 'No se ha encontrado la placa',
  nearest: (km, cls, a, b, sp) =>
    `El límite de placas más cercano está a unos ${km} km: ${es.classes[cls].a} entre la ${plateIn('es', a)} y la ${plateIn('es', b)}, que se mueven unos ${sp} una respecto a la otra. ${es.classes[cls].text}`,
  speed: (mm, num) => `${num(mm / 10, 1)} cm al año`,
  classes: {
    SUB: { name: 'Zona de subducción', a: 'una zona de subducción', text: 'Una placa se hunde bajo la otra. Aquí se producen los mayores terremotos, los tsunamis y las cadenas de volcanes explosivos.' },
    OCB: { name: 'Límite convergente oceánico', a: 'un límite convergente oceánico', text: 'Dos placas chocan bajo el mar sin una zona de subducción clara.' },
    CCB: { name: 'Colisión continental', a: 'una colisión continental', text: 'Dos continentes chocan y se pliegan hacia arriba, levantando cordilleras como el Himalaya.' },
    OSR: { name: 'Dorsal oceánica', a: 'una dorsal oceánica', text: 'Las placas se separan bajo el mar y se forma fondo oceánico nuevo con el magma que asciende.' },
    CRB: { name: 'Rift continental', a: 'un rift continental', text: 'Un continente se estira y se abre, como en el valle del Rift de África oriental.' },
    OTF: { name: 'Falla transformante oceánica', a: 'una falla transformante oceánica', text: 'Las placas se deslizan lateralmente una junto a otra y desplazan las dorsales oceánicas.' },
    CTF: { name: 'Falla transformante continental', a: 'una falla transformante continental', text: 'Las placas rozan una contra otra en tierra firme, como en la falla de San Andrés.' },
  },
  mapHeading: 'El mapa',
  legend: { converging: 'Chocan (las zonas de subducción, más gruesas)', spreading: 'Se separan', sliding: 'Se deslizan lateralmente' },
  mapAria: 'Mapa del mundo con las placas tectónicas y sus límites, coloreados según cómo se mueven',
  pickPlate: (c) => ({ title: cap(plateIn('es', c)), text: 'Toca una línea de color para ver cómo se encuentra esta placa con su vecina.' }),
  pickBoundary: (cls, a, b, sp) => ({
    title: `${es.classes[cls].name}: ${plateIn('es', a)} y ${plateIn('es', b)}`,
    text: `${es.classes[cls].text} Aquí las placas se mueven unos ${sp} una respecto a la otra.`,
  }),
  tapHint: 'Toca una placa o un límite para ver los detalles.',
  typesHeading: 'Cómo se encuentran las placas',
  fastHeading: 'Los límites más rápidos',
  pair: (a, b) => `${cap(plateIn('es', a))} y ${plateIn('es', b)}`,
  fingernails: 'Como referencia, las uñas crecen unos 3 o 4 cm al año.',
  whyHeading: 'Por qué importa',
  why: [
    {
      text: 'La capa exterior de la Tierra está partida en placas que se desplazan unos centímetros al año sobre la roca caliente que fluye lentamente debajo. Casi todos los terremotos y la mayoría de los volcanes se producen donde se encuentran las placas, y por eso dibujan sus límites en el ',
      to: '',
    },
    { text: 'mapa de terremotos', to: '/es/terremotos' },
    { text: '.', to: '' },
  ],
  source:
    'Fuente: Bird, P. (2003), An updated digital model of plate boundaries, Geochemistry Geophysics Geosystems 4(3); digitalizado por Hugo Ahlenius (Open Data Commons Attribution License). Las velocidades son el movimiento relativo entre las dos placas en cada límite.',
  faq: [
    {
      q: '¿Cuántas placas tectónicas hay?',
      a: 'Siete u ocho placas principales (Pacífica, Norteamericana, Euroasiática, Africana, Antártica, Indoaustraliana, que algunos dividen en India y Australiana, y Sudamericana) y decenas de placas menores, según cómo se cuenten.',
    },
    {
      q: '¿A qué velocidad se mueven las placas tectónicas?',
      a: 'Entre 1 y 15 cm al año, más o menos lo que crecen las uñas. La placa del Pacífico es de las más rápidas; la Euroasiática, de las más lentas.',
    },
    {
      q: '¿Qué ocurre en los límites de las placas?',
      a: 'En los límites divergentes, como la dorsal mesoatlántica, las placas se separan y se forma corteza nueva. En los convergentes chocan: una se hunde bajo la otra (creando fosas, volcanes y grandes terremotos) o ambas se pliegan formando montañas como el Himalaya. En los límites transformantes se deslizan una junto a otra, como en la falla de San Andrés.',
    },
  ],
};

const pt: PlatesMessages = {
  path: '/pt/placas-tectonicas',
  home: 'Início',
  crumb: 'Placas tectônicas',
  metaTitle: 'Placas tectônicas: mapa dos limites, tipos e velocidades',
  description:
    'Mapa das 52 placas tectônicas e de onde elas se encontram: se se afastam, colidem ou deslizam, a que velocidade, e a placa em que você está.',
  title: 'Mapa das placas tectônicas',
  lede: 'As 52 placas da Terra no modelo PB2002 de Peter Bird: onde se encontram, se estão se afastando, colidindo ou deslizando lado a lado, e a que velocidade. Descubra a placa sob os seus pés.',
  loading: 'Carregando o mapa das placas…',
  under: (p) => `Sob ${p}`,
  plateTitle: (c) => `A ${plateIn('pt', c)}`,
  notFound: 'Placa não encontrada',
  nearest: (km, cls, a, b, sp) =>
    `O limite de placas mais próximo fica a cerca de ${km} km: ${pt.classes[cls].a} entre a ${plateIn('pt', a)} e a ${plateIn('pt', b)}, que se movem cerca de ${sp} uma em relação à outra. ${pt.classes[cls].text}`,
  speed: (mm, num) => `${num(mm / 10, 1)} cm por ano`,
  classes: {
    SUB: { name: 'Zona de subducção', a: 'uma zona de subducção', text: 'Uma placa mergulha sob a outra. É aqui que acontecem os maiores terremotos, os tsunamis e as cadeias de vulcões explosivos.' },
    OCB: { name: 'Limite convergente oceânico', a: 'um limite convergente oceânico', text: 'Duas placas se empurram sob o mar sem uma zona de subducção definida.' },
    CCB: { name: 'Colisão continental', a: 'uma colisão continental', text: 'Dois continentes se chocam e se dobram para cima, erguendo cordilheiras como o Himalaia.' },
    OSR: { name: 'Dorsal oceânica', a: 'uma dorsal oceânica', text: 'As placas se afastam sob o mar e novo fundo oceânico se forma com o magma que sobe.' },
    CRB: { name: 'Rifte continental', a: 'um rifte continental', text: 'Um continente está sendo esticado e partido, como no Vale do Rifte, no leste da África.' },
    OTF: { name: 'Falha transformante oceânica', a: 'uma falha transformante oceânica', text: 'As placas deslizam lado a lado e deslocam as dorsais oceânicas.' },
    CTF: { name: 'Falha transformante continental', a: 'uma falha transformante continental', text: 'As placas raspam uma na outra em terra, como na falha de San Andreas.' },
  },
  mapHeading: 'O mapa',
  legend: { converging: 'Colidindo (zonas de subducção mais grossas)', spreading: 'Se afastando', sliding: 'Deslizando lado a lado' },
  mapAria: 'Mapa-múndi das placas tectônicas e seus limites, coloridos pelo tipo de movimento',
  pickPlate: (c) => ({ title: cap(plateIn('pt', c)), text: 'Toque numa linha colorida para ver como esta placa encontra a vizinha.' }),
  pickBoundary: (cls, a, b, sp) => ({
    title: `${pt.classes[cls].name}: ${plateIn('pt', a)} e ${plateIn('pt', b)}`,
    text: `${pt.classes[cls].text} Aqui as placas se movem cerca de ${sp} uma em relação à outra.`,
  }),
  tapHint: 'Toque numa placa ou num limite para ver os detalhes.',
  typesHeading: 'Como as placas se encontram',
  fastHeading: 'Os limites mais rápidos',
  pair: (a, b) => `${cap(plateIn('pt', a))} e ${plateIn('pt', b)}`,
  fingernails: 'Para comparar, as unhas crescem cerca de 3 a 4 cm por ano.',
  whyHeading: 'Por que isso importa',
  why: [
    {
      text: 'A camada externa da Terra é dividida em placas que se deslocam alguns centímetros por ano sobre a rocha quente que flui devagar por baixo. Quase todos os terremotos e a maioria dos vulcões acontecem onde as placas se encontram, e por isso eles desenham os limites no ',
      to: '',
    },
    { text: 'mapa de terremotos', to: '/pt/terremotos' },
    { text: '.', to: '' },
  ],
  source:
    'Fonte: Bird, P. (2003), An updated digital model of plate boundaries, Geochemistry Geophysics Geosystems 4(3); digitalizado por Hugo Ahlenius (Open Data Commons Attribution License). As velocidades são o movimento relativo entre as duas placas em cada limite.',
  faq: [
    {
      q: 'Quantas placas tectônicas existem?',
      a: 'Sete ou oito placas principais (do Pacífico, Norte-Americana, Euroasiática, Africana, Antártica, Indo-Australiana, que alguns dividem em Indiana e Australiana, e Sul-Americana) e dezenas de placas menores, dependendo de como se contam.',
    },
    {
      q: 'A que velocidade as placas tectônicas se movem?',
      a: 'Entre cerca de 1 e 15 cm por ano, mais ou menos o quanto as unhas crescem. A placa do Pacífico é uma das mais rápidas; a Euroasiática, uma das mais lentas.',
    },
    {
      q: 'O que acontece nos limites das placas?',
      a: 'Nos limites divergentes, como a dorsal Mesoatlântica, as placas se afastam e se forma crosta nova. Nos convergentes elas colidem: uma afunda sob a outra (formando fossas, vulcões e grandes terremotos) ou as duas se dobram em montanhas como o Himalaia. Nos limites transformantes elas deslizam lado a lado, como na falha de San Andreas.',
    },
  ],
};

const de: PlatesMessages = {
  path: '/de/tektonische-platten',
  home: 'Startseite',
  crumb: 'Tektonische Platten',
  metaTitle: 'Tektonische Platten: Karte der Grenzen, Arten und Tempo',
  description:
    'Karte aller 52 tektonischen Platten und ihrer Grenzen: wo sie auseinanderdriften, zusammenstoßen oder aneinander vorbeigleiten, wie schnell, und Ihre Platte.',
  title: 'Karte der tektonischen Platten',
  lede: 'Alle 52 Platten der Erde im Modell PB2002 von Peter Bird: wo sie aufeinandertreffen, ob sie auseinanderdriften, zusammenstoßen oder aneinander vorbeigleiten, und wie schnell. Finden Sie die Platte unter Ihren Füßen.',
  loading: 'Die Plattenkarte wird geladen…',
  under: (p) => `Unter ${p}`,
  plateTitle: (c) => `Die ${plateIn('de', c)}`,
  notFound: 'Platte nicht gefunden',
  nearest: (km, cls, a, b, sp) =>
    `Die nächste Plattengrenze ist etwa ${km} km entfernt: ${de.classes[cls].a} zwischen der ${deDat(a)} und der ${deDat(b)}, die sich um etwa ${sp} gegeneinander bewegen. ${de.classes[cls].text}`,
  speed: (mm, num) => `${num(mm / 10, 1)} cm pro Jahr`,
  classes: {
    SUB: { name: 'Subduktionszone', a: 'eine Subduktionszone', text: 'Eine Platte taucht unter die andere ab. Hier entstehen die stärksten Erdbeben, Tsunamis und Ketten explosiver Vulkane.' },
    OCB: { name: 'Ozeanische Konvergenzzone', a: 'eine ozeanische Konvergenzzone', text: 'Zwei Platten schieben sich unter dem Meer zusammen, ohne deutliche Subduktionszone.' },
    CCB: { name: 'Kontinentalkollision', a: 'eine Kontinentalkollision', text: 'Kontinente stoßen zusammen und werden aufgefaltet, so entstehen Gebirge wie der Himalaya.' },
    OSR: { name: 'Mittelozeanischer Rücken', a: 'ein Mittelozeanischer Rücken', text: 'Die Platten driften unter dem Meer auseinander, und aus aufsteigendem Magma bildet sich neuer Meeresboden.' },
    CRB: { name: 'Kontinentaler Graben', a: 'ein kontinentaler Graben', text: 'Ein Kontinent wird gedehnt und auseinandergezogen, wie im Ostafrikanischen Graben.' },
    OTF: { name: 'Ozeanische Transformstörung', a: 'eine ozeanische Transformstörung', text: 'Die Platten gleiten seitlich aneinander vorbei und versetzen die Mittelozeanischen Rücken.' },
    CTF: { name: 'Kontinentale Transformstörung', a: 'eine kontinentale Transformstörung', text: 'Die Platten reiben an Land aneinander vorbei, wie an der San-Andreas-Verwerfung.' },
  },
  mapHeading: 'Die Karte',
  legend: { converging: 'Zusammenstoßend (Subduktionszonen dicker)', spreading: 'Auseinanderdriftend', sliding: 'Aneinander vorbeigleitend' },
  mapAria: 'Weltkarte der tektonischen Platten und ihrer Grenzen, eingefärbt nach Art der Bewegung',
  pickPlate: (c) => ({ title: plateIn('de', c), text: 'Tippen Sie auf eine farbige Grenzlinie, um zu sehen, wie diese Platte auf ihre Nachbarin trifft.' }),
  pickBoundary: (cls, a, b, sp) => ({
    title: `${de.classes[cls].name}: ${plateIn('de', a)} und ${plateIn('de', b)}`,
    text: `${de.classes[cls].text} Hier bewegen sich die Platten um etwa ${sp} gegeneinander.`,
  }),
  tapHint: 'Tippen Sie auf eine Platte oder eine Grenze, um Details zu sehen.',
  typesHeading: 'Wie Platten aufeinandertreffen',
  fastHeading: 'Die schnellsten Plattengrenzen',
  pair: (a, b) => `${plateIn('de', a)} und ${plateIn('de', b)}`,
  fingernails: 'Zum Vergleich: Fingernägel wachsen etwa 3 bis 4 cm pro Jahr.',
  whyHeading: 'Warum das wichtig ist',
  why: [
    {
      text: 'Die äußere Schale der Erde ist in Platten zerbrochen, die einige Zentimeter pro Jahr auf dem heißen, langsam fließenden Gestein darunter driften. Fast alle Erdbeben und die meisten Vulkane liegen dort, wo Platten aufeinandertreffen, deshalb zeichnen sie die Grenzen nach, etwa auf der ',
      to: '',
    },
    { text: 'Erdbebenkarte', to: '/de/erdbeben' },
    { text: '.', to: '' },
  ],
  source:
    'Quelle: Bird, P. (2003), An updated digital model of plate boundaries, Geochemistry Geophysics Geosystems 4(3); digitalisiert von Hugo Ahlenius (Open Data Commons Attribution License). Die Geschwindigkeiten sind die Relativbewegung der beiden Platten an jeder Grenze.',
  faq: [
    {
      q: 'Wie viele tektonische Platten gibt es?',
      a: 'Sieben oder acht große Platten (Pazifische, Nordamerikanische, Eurasische, Afrikanische, Antarktische, Indisch-Australische, die manche in Indische und Australische teilen, und Südamerikanische Platte) und Dutzende kleinere, je nachdem, wie man zählt.',
    },
    {
      q: 'Wie schnell bewegen sich die Platten?',
      a: 'Zwischen etwa 1 und 15 cm pro Jahr, ungefähr so schnell, wie Fingernägel wachsen. Die Pazifische Platte gehört zu den schnellsten, die Eurasische zu den langsamsten.',
    },
    {
      q: 'Was passiert an Plattengrenzen?',
      a: 'An divergenten Grenzen wie dem Mittelatlantischen Rücken driften Platten auseinander, und neue Kruste entsteht. An konvergenten Grenzen stoßen sie zusammen: Eine taucht unter die andere ab (dabei entstehen Tiefseegräben, Vulkane und starke Erdbeben), oder beide falten sich zu Gebirgen wie dem Himalaya auf. An Transformstörungen wie der San-Andreas-Verwerfung gleiten sie aneinander vorbei.',
    },
  ],
};

const fr: PlatesMessages = {
  path: '/fr/plaques-tectoniques',
  home: 'Accueil',
  crumb: 'Plaques tectoniques',
  metaTitle: 'Plaques tectoniques : carte des limites, types et vitesses',
  description:
    'Carte des 52 plaques tectoniques et de leurs frontières : où elles s’écartent, se heurtent ou coulissent, à quelle vitesse, et la plaque sous vos pieds.',
  title: 'Carte des plaques tectoniques',
  lede: 'Les 52 plaques de la Terre selon le modèle PB2002 de Peter Bird : où elles se rencontrent, si elles s’écartent, se rapprochent ou coulissent l’une contre l’autre, et à quelle vitesse. Trouvez la plaque sous vos pieds.',
  loading: 'Chargement de la carte des plaques…',
  under: (p) => `Sous ${p}`,
  plateTitle: (c) => `La ${plateIn('fr', c)}`,
  notFound: 'Plaque introuvable',
  nearest: (km, cls, a, b, sp) =>
    `La frontière de plaques la plus proche est à environ ${km} km : ${fr.classes[cls].a} entre la ${plateIn('fr', a)} et la ${plateIn('fr', b)}, qui se déplacent d’environ ${sp} l’une par rapport à l’autre. ${fr.classes[cls].text}`,
  speed: (mm, num) => `${num(mm / 10, 1)} cm par an`,
  classes: {
    SUB: { name: 'Zone de subduction', a: 'une zone de subduction', text: 'Une plaque plonge sous l’autre. C’est là que naissent les plus grands séismes, les tsunamis et les chaînes de volcans explosifs.' },
    OCB: { name: 'Frontière convergente océanique', a: 'une frontière convergente océanique', text: 'Deux plaques se rapprochent sous la mer sans zone de subduction nette.' },
    CCB: { name: 'Collision continentale', a: 'une collision continentale', text: 'Des continents se heurtent et se plissent vers le haut, formant des chaînes de montagnes comme l’Himalaya.' },
    OSR: { name: 'Dorsale océanique', a: 'une dorsale océanique', text: 'Les plaques s’écartent sous la mer et un nouveau plancher océanique se forme à partir du magma qui remonte.' },
    CRB: { name: 'Rift continental', a: 'un rift continental', text: 'Un continent s’étire et se déchire, comme dans le rift est-africain.' },
    OTF: { name: 'Faille transformante océanique', a: 'une faille transformante océanique', text: 'Les plaques coulissent latéralement l’une contre l’autre et décalent les dorsales océaniques.' },
    CTF: { name: 'Faille transformante continentale', a: 'une faille transformante continentale', text: 'Les plaques frottent l’une contre l’autre sur la terre ferme, comme le long de la faille de San Andreas.' },
  },
  mapHeading: 'La carte',
  legend: { converging: 'Se rapprochent (zones de subduction en trait épais)', spreading: 'S’écartent', sliding: 'Coulissent' },
  mapAria: 'Carte du monde des plaques tectoniques et de leurs frontières, colorées selon le mouvement des plaques',
  pickPlate: (c) => ({ title: cap(plateIn('fr', c)), text: 'Touchez une frontière colorée pour voir comment cette plaque rencontre sa voisine.' }),
  pickBoundary: (cls, a, b, sp) => ({
    title: `${fr.classes[cls].name} : ${plateIn('fr', a)} et ${plateIn('fr', b)}`,
    text: `${fr.classes[cls].text} Ici, les plaques se déplacent d’environ ${sp} l’une par rapport à l’autre.`,
  }),
  tapHint: 'Touchez une plaque ou une frontière pour voir les détails.',
  typesHeading: 'Comment les plaques se rencontrent',
  fastHeading: 'Les frontières les plus rapides',
  pair: (a, b) => `${cap(plateIn('fr', a))} et ${plateIn('fr', b)}`,
  fingernails: 'Pour comparer, les ongles poussent d’environ 3 à 4 cm par an.',
  whyHeading: 'Pourquoi c’est important',
  why: [
    {
      text: 'L’enveloppe externe de la Terre est découpée en plaques qui dérivent de quelques centimètres par an sur la roche chaude qui s’écoule lentement en dessous. Presque tous les séismes et la plupart des volcans se produisent là où les plaques se rencontrent, c’est pourquoi ils dessinent leurs frontières sur la ',
      to: '',
    },
    { text: 'carte des séismes', to: '/fr/seismes' },
    { text: '.', to: '' },
  ],
  source:
    'Source : Bird, P. (2003), An updated digital model of plate boundaries, Geochemistry Geophysics Geosystems 4(3) ; numérisé par Hugo Ahlenius (Open Data Commons Attribution License). Les vitesses sont le mouvement relatif des deux plaques à chaque frontière.',
  faq: [
    {
      q: 'Combien y a-t-il de plaques tectoniques ?',
      a: 'Sept ou huit grandes plaques (pacifique, nord-américaine, eurasienne, africaine, antarctique, indo-australienne, que certains divisent en indienne et australienne, et sud-américaine) et des dizaines de petites, selon la façon de compter.',
    },
    {
      q: 'À quelle vitesse se déplacent les plaques tectoniques ?',
      a: 'Entre 1 et 15 cm par an environ, à peu près la vitesse à laquelle poussent les ongles. La plaque pacifique est l’une des plus rapides ; la plaque eurasienne, l’une des plus lentes.',
    },
    {
      q: 'Que se passe-t-il aux frontières des plaques ?',
      a: 'Aux frontières divergentes, comme la dorsale médio-atlantique, les plaques s’écartent et une nouvelle croûte se forme. Aux frontières convergentes, elles se heurtent : l’une plonge sous l’autre (creusant des fosses et produisant volcans et grands séismes) ou les deux se plissent en montagnes comme l’Himalaya. Aux frontières transformantes, elles coulissent l’une contre l’autre, comme le long de la faille de San Andreas.',
    },
  ],
};

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export const PLATES_MESSAGES: Record<Locale, PlatesMessages> = { en, es, pt, de, fr };

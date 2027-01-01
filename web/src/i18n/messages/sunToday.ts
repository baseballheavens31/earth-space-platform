/** The Sun today (/sun-today and twins): live ultraviolet images from GOES SUVI and the solar flare section. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';

export type SuviChannel = '094' | '131' | '171' | '195' | '284' | '304';
/** R-scale level of a radio blackout, 0 = none. */
export type RLevel = 0 | 1 | 2 | 3 | 4 | 5;

/** Words for the flare section (components/SolarFlares), also used by English pages that show it. */
export interface FlareMessages {
  source: string;
  chartAria: string;
  chartCaption: string;
  inProgress: string;
  duration: (h: number, m: number) => string;
  loadingXrays: string;
  xraysUnavailable: string;
  levelLead: string;
  levelRest: (when: string, dayPeak: string, blackout: string) => string;
  ongoing: (when: string) => string;
  belowA1: string;
  blackout: Record<RLevel, string>;
  /** Sentence after the flare count: "an R1 minor radio blackout" etc. */
  biggestBlackout: (label: string) => string;
  tooWeak: string;
  weekHeading: string;
  loadingFlares: string;
  flaresUnavailable: string;
  noFlares: string;
  count: (n: number) => string;
  largest: (cls: string, when: string) => string;
  showAll: (n: number) => string;
  listAria: string;
  caption: string;
  cols: { cls: string; peak: string; duration: string };
  rising: string;
  errorMessage: string;
}

export interface SunTodayMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  channels: Record<SuviChannel, { temp: string; shows: string }>;
  imageAlt: (nm: string, shows: string) => string;
  unavailable: string;
  refreshNote: string;
  flaresHeading: string;
  flaresIntro: string;
  whatHeading: string;
  what: string[];
  safety: string;
  /** Links paragraph: before, link, between, link, after. */
  links: { text: string; to: string }[];
  credit: string;
  flares: FlareMessages;
  faq: Faq[];
}

const enFlares: FlareMessages = {
  source: 'NOAA Space Weather Prediction Center (GOES satellite)',
  chartAria: 'Solar X-ray brightness over the past day on a logarithmic scale from class A to X. A summary and a list of flares follow.',
  chartCaption:
    'Each letter is ten times brighter than the one below it. The shaded band (M and X) is where radio blackouts begin. Flares of class C and above are labelled at their peak.',
  inProgress: 'in progress',
  duration: (h, m) => (h > 0 ? `${h} h ${m} min` : `${m} min`),
  loadingXrays: 'Loading X-ray data from NOAA…',
  xraysUnavailable: 'X-ray data is unavailable',
  levelLead: '',
  levelRest: () => '',
  ongoing: () => '',
  belowA1: 'below A1',
  blackout: {
    0: 'No radio blackout',
    1: 'R1 minor radio blackout',
    2: 'R2 moderate radio blackout',
    3: 'R3 strong radio blackout',
    4: 'R4 severe radio blackout',
    5: 'R5 extreme radio blackout',
  },
  biggestBlackout: (l) => `, an ${l}`,
  tooWeak: ', too weak to cause a radio blackout',
  weekHeading: 'Flares in the past 7 days',
  loadingFlares: 'Loading the flare list…',
  flaresUnavailable: 'The flare list is unavailable',
  noFlares: 'NOAA recorded no flares in the past 7 days.',
  count: (n) => `${n} ${n === 1 ? 'flare' : 'flares'}`,
  largest: (c, w) => `; the largest was ${c} on ${w}`,
  showAll: (n) => `Show all ${n} flares`,
  listAria: 'Flare list, scrollable',
  caption: 'Solar flares in the past 7 days, newest first',
  cols: { cls: 'Peak class', peak: 'Peak time (UTC)', duration: 'Duration' },
  rising: 'rising',
  errorMessage: '',
};

const en: SunTodayMessages = {
  path: '/sun-today',
  home: 'Home',
  crumb: 'The Sun today',
  metaTitle: 'The Sun today: live images in six ultraviolet colours',
  description:
    'The Sun right now in six wavelengths of ultraviolet light from NOAA\u2019s GOES satellite, what each shows, and today\u2019s solar flares from its X-ray sensor.',
  title: 'The Sun today',
  lede: 'The Sun right now in six colours of extreme ultraviolet light from NOAA’s GOES weather satellite, each showing gas at a different temperature, from the 50,000-degree chromosphere to flares at 6 million degrees.',
  channels: {
    '094': { temp: 'about 6 million °C', shows: 'The hottest flaring plasma: flares flash brightest here.' },
    '131': { temp: '400,000 and 10 million °C', shows: 'Flares and the cool base of the corona.' },
    '171': { temp: 'about 600,000 °C', shows: 'Loops of plasma tracing the Sun’s magnetic field.' },
    '195': { temp: 'about 1.5 million °C', shows: 'Active regions bright, coronal holes dark: the best overall view.' },
    '284': { temp: 'about 2 million °C', shows: 'The hot corona, with coronal holes standing out.' },
    '304': { temp: 'about 50,000 °C', shows: 'The chromosphere: prominences and filaments, cooler gas held up by magnetism.' },
  },
  imageAlt: (nm, shows) => `The Sun at ${nm} from NOAA’s GOES SUVI imager. ${shows}`,
  unavailable: 'Image unavailable',
  refreshNote:
    'Images update about every four minutes; this page refreshes them every 15. Colours are added to show the different wavelengths: ultraviolet light is invisible to the eye.',
  flaresHeading: 'How active is the Sun today?',
  flaresIntro:
    'Flares show as sudden bright flashes in the 9.4 and 13.1 nm pictures above. GOES also measures the Sun’s X-rays every minute, which is how flares are graded: A, B and C are small, M is medium and X is the largest. M and X flares can black out shortwave radio on the sunlit side of Earth.',
  whatHeading: 'What you are looking at',
  what: [
    'Ultraviolet light from the Sun cannot get through our air, so these pictures come from a camera in orbit, the Solar Ultraviolet Imager on GOES. Each wavelength is given off by iron atoms at a particular temperature, so each picture shows a different layer of the Sun’s atmosphere.',
    'Bright, tangled patches are active regions over sunspots, where solar flares erupt. Dark patches are coronal holes, where the Sun’s magnetic field opens into space and fast solar wind streams out; when one faces Earth, auroras often follow a few days later.',
  ],
  safety: 'Never look at the Sun directly or through binoculars or a telescope without a proper solar filter: it can blind you in seconds.',
  links: [],
  credit:
    'Images: NOAA GOES-R Solar Ultraviolet Imager (SUVI); X-rays and flare list: GOES X-Ray Sensor; both via the NOAA Space Weather Prediction Center.',
  flares: enFlares,
  faq: [],
};

const es: SunTodayMessages = {
  path: '/es/el-sol-hoy',
  home: 'Inicio',
  crumb: 'El Sol hoy',
  metaTitle: 'El Sol hoy: imágenes en directo en seis colores ultravioleta',
  description:
    'El Sol ahora mismo en seis longitudes de onda ultravioleta del satélite GOES de la NOAA, qué muestra cada una y las fulguraciones solares de hoy.',
  title: 'El Sol hoy',
  lede: 'El Sol ahora mismo en seis colores de luz ultravioleta extrema, captados por el satélite meteorológico GOES de la NOAA. Cada uno muestra gas a una temperatura distinta, desde la cromosfera a 50 000 grados hasta las fulguraciones a 6 millones.',
  channels: {
    '094': { temp: 'unos 6 millones de °C', shows: 'El plasma más caliente de las fulguraciones: aquí brillan con más fuerza.' },
    '131': { temp: 'entre 400 000 y 10 millones de °C', shows: 'Las fulguraciones y la base más fría de la corona.' },
    '171': { temp: 'unos 600 000 °C', shows: 'Bucles de plasma que dibujan el campo magnético del Sol.' },
    '195': { temp: 'unos 1,5 millones de °C', shows: 'Regiones activas brillantes y agujeros coronales oscuros: la mejor vista de conjunto.' },
    '284': { temp: 'unos 2 millones de °C', shows: 'La corona caliente, con los agujeros coronales bien marcados.' },
    '304': { temp: 'unos 50 000 °C', shows: 'La cromosfera: protuberancias y filamentos, gas más frío sostenido por el magnetismo.' },
  },
  imageAlt: (nm, shows) => `El Sol a ${nm}, visto por el instrumento SUVI del satélite GOES de la NOAA. ${shows}`,
  unavailable: 'Imagen no disponible',
  refreshNote:
    'Las imágenes se actualizan cada cuatro minutos aproximadamente; esta página las recarga cada 15. Los colores se añaden para distinguir las longitudes de onda: el ojo no ve la luz ultravioleta.',
  flaresHeading: '¿Qué actividad tiene hoy el Sol?',
  flaresIntro:
    'Las fulguraciones aparecen como destellos repentinos en las imágenes de 9,4 y 13,1 nm. El GOES también mide los rayos X del Sol cada minuto, y así se clasifican: A, B y C son pequeñas, M es media y X es la mayor. Las de clase M y X pueden cortar la radio de onda corta en la cara iluminada de la Tierra.',
  whatHeading: 'Qué estás viendo',
  what: [
    'La luz ultravioleta del Sol no atraviesa nuestra atmósfera, así que estas imágenes vienen de una cámara en órbita, el Solar Ultraviolet Imager (SUVI) del GOES. Cada longitud de onda la emiten átomos de hierro a una temperatura concreta, de modo que cada imagen muestra una capa distinta de la atmósfera solar.',
    'Las zonas brillantes y enmarañadas son regiones activas sobre manchas solares, donde estallan las fulguraciones. Las zonas oscuras son agujeros coronales, por donde el campo magnético del Sol se abre al espacio y sale viento solar rápido; cuando uno mira hacia la Tierra, suele haber auroras unos días después.',
  ],
  safety:
    'Nunca mires el Sol directamente, ni con prismáticos o telescopio sin un filtro solar adecuado: puede dejarte ciego en segundos.',
  links: [
    { text: 'Cómo afecta todo esto a la Tierra: ', to: '' },
    { text: 'previsión de auroras', to: '/es/auroras' },
    { text: '.', to: '' },
  ],
  credit:
    'Imágenes: NOAA GOES-R Solar Ultraviolet Imager (SUVI); rayos X y lista de fulguraciones: GOES X-Ray Sensor; ambos a través del Space Weather Prediction Center de la NOAA.',
  flares: {
    source: 'Space Weather Prediction Center de la NOAA (satélite GOES)',
    chartAria:
      'Brillo del Sol en rayos X durante el último día, en escala logarítmica de la clase A a la X. A continuación hay un resumen y una lista de fulguraciones.',
    chartCaption:
      'Cada letra es diez veces más brillante que la anterior. La franja sombreada (M y X) es donde empiezan los apagones de radio. Las fulguraciones de clase C o mayores llevan su etiqueta en el pico.',
    inProgress: 'en curso',
    duration: (h, m) => (h > 0 ? `${h} h ${m} min` : `${m} min`),
    loadingXrays: 'Cargando los datos de rayos X de la NOAA…',
    xraysUnavailable: 'Los datos de rayos X no están disponibles',
    levelLead: 'El nivel de rayos X del Sol es',
    levelRest: (w, p, b) => `, medido ${w}. El máximo del último día fue ${p}: ${b}.`,
    ongoing: (w) => ` Una fulguración que empezó ${w} sigue en curso.`,
    belowA1: 'inferior a A1',
    blackout: {
      0: 'sin apagón de radio',
      1: 'apagón de radio R1 (menor)',
      2: 'apagón de radio R2 (moderado)',
      3: 'apagón de radio R3 (fuerte)',
      4: 'apagón de radio R4 (severo)',
      5: 'apagón de radio R5 (extremo)',
    },
    biggestBlackout: (l) => `, con ${l}`,
    tooWeak: ', demasiado débil para causar un apagón de radio',
    weekHeading: 'Fulguraciones de los últimos 7 días',
    loadingFlares: 'Cargando la lista de fulguraciones…',
    flaresUnavailable: 'La lista de fulguraciones no está disponible',
    noFlares: 'La NOAA no registró fulguraciones en los últimos 7 días.',
    count: (n) => `${n} ${n === 1 ? 'fulguración' : 'fulguraciones'}`,
    largest: (c, w) => `; la mayor fue de clase ${c}, el ${w}`,
    showAll: (n) => `Ver las ${n} fulguraciones`,
    listAria: 'Lista de fulguraciones, desplazable',
    caption: 'Fulguraciones solares de los últimos 7 días, de la más reciente a la más antigua',
    cols: { cls: 'Clase en el pico', peak: 'Hora del pico (UTC)', duration: 'Duración' },
    rising: 'en aumento',
    errorMessage: 'No se han podido cargar los datos. Vuelve a intentarlo en unos minutos.',
  },
  faq: [
    {
      q: '¿Cómo se ve el Sol hoy?',
      a: 'Las imágenes de arriba son las más recientes del Solar Ultraviolet Imager del satélite meteorológico GOES de la NOAA, en seis colores ultravioleta: cada uno muestra una capa y una temperatura distintas. Las zonas brillantes son regiones activas sobre manchas solares que pueden producir fulguraciones; las manchas oscuras son agujeros coronales.',
    },
    {
      q: '¿Es seguro mirar al Sol?',
      a: 'No. Mirar el Sol, aunque sea un momento o con gafas de sol, puede dañar la vista de forma permanente. Usa visores solares certificados o un telescopio con un filtro solar adecuado.',
    },
    {
      q: '¿Ha habido fulguraciones solares hoy?',
      a: 'La sección de fulguraciones lee el sensor de rayos X del satélite GOES, que la NOAA actualiza cada minuto: da el nivel de rayos X del Sol ahora, el máximo del último día y cada fulguración de la última semana. Se clasifican en A, B, C, M y X, cada una diez veces más fuerte que la anterior; las M y X pueden cortar la radio de onda corta.',
    },
  ],
};

const pt: SunTodayMessages = {
  path: '/pt/o-sol-hoje',
  home: 'Início',
  crumb: 'O Sol hoje',
  metaTitle: 'O Sol hoje: imagens ao vivo em seis cores de ultravioleta',
  description:
    'O Sol agora em seis comprimentos de onda ultravioleta do satélite GOES da NOAA, o que cada um mostra e as explosões solares de hoje no sensor de raios X.',
  title: 'O Sol hoje',
  lede: 'O Sol agora em seis cores de luz ultravioleta extrema, captadas pelo satélite meteorológico GOES da NOAA. Cada uma mostra gás a uma temperatura diferente, da cromosfera a 50 mil graus às explosões a 6 milhões.',
  channels: {
    '094': { temp: 'cerca de 6 milhões de °C', shows: 'O plasma mais quente das explosões: é aqui que elas brilham mais.' },
    '131': { temp: 'entre 400 mil e 10 milhões de °C', shows: 'As explosões e a base mais fria da coroa.' },
    '171': { temp: 'cerca de 600 mil °C', shows: 'Arcos de plasma que desenham o campo magnético do Sol.' },
    '195': { temp: 'cerca de 1,5 milhão de °C', shows: 'Regiões ativas brilhantes e buracos coronais escuros: a melhor visão geral.' },
    '284': { temp: 'cerca de 2 milhões de °C', shows: 'A coroa quente, com os buracos coronais bem destacados.' },
    '304': { temp: 'cerca de 50 mil °C', shows: 'A cromosfera: proeminências e filamentos, gás mais frio sustentado pelo magnetismo.' },
  },
  imageAlt: (nm, shows) => `O Sol em ${nm}, visto pelo instrumento SUVI do satélite GOES da NOAA. ${shows}`,
  unavailable: 'Imagem indisponível',
  refreshNote:
    'As imagens são atualizadas a cada quatro minutos, mais ou menos; esta página as recarrega a cada 15. As cores são acrescentadas para distinguir os comprimentos de onda: o olho não enxerga a luz ultravioleta.',
  flaresHeading: 'Como está a atividade do Sol hoje?',
  flaresIntro:
    'As explosões solares aparecem como clarões repentinos nas imagens de 9,4 e 13,1 nm. O GOES também mede os raios X do Sol a cada minuto, e é assim que elas são classificadas: A, B e C são pequenas, M é média e X é a maior. As de classe M e X podem bloquear o rádio de ondas curtas no lado iluminado da Terra.',
  whatHeading: 'O que você está vendo',
  what: [
    'A luz ultravioleta do Sol não atravessa a nossa atmosfera, por isso estas imagens vêm de uma câmera em órbita, o Solar Ultraviolet Imager (SUVI) do GOES. Cada comprimento de onda é emitido por átomos de ferro a uma temperatura específica, e assim cada imagem mostra uma camada diferente da atmosfera do Sol.',
    'As áreas brilhantes e emaranhadas são regiões ativas sobre manchas solares, onde as explosões acontecem. As áreas escuras são buracos coronais, por onde o campo magnético do Sol se abre para o espaço e sai vento solar rápido; quando um deles fica voltado para a Terra, muitas vezes há auroras alguns dias depois.',
  ],
  safety:
    'Nunca olhe diretamente para o Sol, nem com binóculos ou telescópio sem um filtro solar adequado: isso pode cegar em segundos.',
  links: [
    { text: 'O que tudo isso significa para a Terra: ', to: '' },
    { text: 'previsão de auroras', to: '/pt/auroras' },
    { text: '.', to: '' },
  ],
  credit:
    'Imagens: NOAA GOES-R Solar Ultraviolet Imager (SUVI); raios X e lista de explosões: GOES X-Ray Sensor; ambos pelo Space Weather Prediction Center da NOAA.',
  flares: {
    source: 'Space Weather Prediction Center da NOAA (satélite GOES)',
    chartAria:
      'Brilho do Sol em raios X no último dia, em escala logarítmica da classe A à X. Em seguida há um resumo e uma lista das explosões.',
    chartCaption:
      'Cada letra é dez vezes mais brilhante que a de baixo. A faixa sombreada (M e X) é onde começam os bloqueios de rádio. As explosões de classe C ou maiores aparecem marcadas no pico.',
    inProgress: 'em andamento',
    duration: (h, m) => (h > 0 ? `${h} h ${m} min` : `${m} min`),
    loadingXrays: 'Carregando os dados de raios X da NOAA…',
    xraysUnavailable: 'Os dados de raios X não estão disponíveis',
    levelLead: 'O nível de raios X do Sol é',
    levelRest: (w, p, b) => `, medido ${w}. O máximo do último dia foi ${p}: ${b}.`,
    ongoing: (w) => ` Uma explosão que começou ${w} ainda está em andamento.`,
    belowA1: 'abaixo de A1',
    blackout: {
      0: 'sem bloqueio de rádio',
      1: 'bloqueio de rádio R1 (fraco)',
      2: 'bloqueio de rádio R2 (moderado)',
      3: 'bloqueio de rádio R3 (forte)',
      4: 'bloqueio de rádio R4 (severo)',
      5: 'bloqueio de rádio R5 (extremo)',
    },
    biggestBlackout: (l) => `, com ${l}`,
    tooWeak: ', fraca demais para causar bloqueio de rádio',
    weekHeading: 'Explosões solares dos últimos 7 dias',
    loadingFlares: 'Carregando a lista de explosões…',
    flaresUnavailable: 'A lista de explosões não está disponível',
    noFlares: 'A NOAA não registrou explosões solares nos últimos 7 dias.',
    count: (n) => `${n} ${n === 1 ? 'explosão' : 'explosões'}`,
    largest: (c, w) => `; a maior foi de classe ${c}, em ${w}`,
    showAll: (n) => `Ver as ${n} explosões`,
    listAria: 'Lista de explosões, com rolagem',
    caption: 'Explosões solares dos últimos 7 dias, da mais recente para a mais antiga',
    cols: { cls: 'Classe no pico', peak: 'Hora do pico (UTC)', duration: 'Duração' },
    rising: 'subindo',
    errorMessage: 'Não foi possível carregar os dados. Tente de novo em alguns minutos.',
  },
  faq: [
    {
      q: 'Como está o Sol hoje?',
      a: 'As imagens acima são as mais recentes do Solar Ultraviolet Imager do satélite meteorológico GOES da NOAA, em seis cores de ultravioleta: cada uma mostra uma camada e uma temperatura diferentes. As regiões brilhantes são áreas ativas sobre manchas solares, que podem produzir explosões; as manchas escuras são buracos coronais.',
    },
    {
      q: 'É seguro olhar para o Sol?',
      a: 'Não. Olhar para o Sol, mesmo por um instante ou com óculos escuros, pode causar danos permanentes aos olhos. Use visores solares certificados ou um telescópio com filtro solar adequado.',
    },
    {
      q: 'Houve explosões solares hoje?',
      a: 'A seção de explosões lê o sensor de raios X do satélite GOES, que a NOAA atualiza a cada minuto: mostra o nível de raios X do Sol agora, o máximo do último dia e cada explosão da última semana. Elas são classificadas em A, B, C, M e X, cada classe dez vezes mais forte que a anterior; as M e X podem bloquear o rádio de ondas curtas.',
    },
  ],
};

const de: SunTodayMessages = {
  path: '/de/sonne-heute',
  home: 'Startseite',
  crumb: 'Die Sonne heute',
  metaTitle: 'Sonne heute: Live-Bilder in sechs UV-Farben',
  description:
    'Die Sonne jetzt in sechs Wellenlängen des Ultravioletts vom NOAA-Satelliten GOES, was jede zeigt, und die Sonneneruptionen von heute im Röntgenlicht.',
  title: 'Die Sonne heute',
  lede: 'Die Sonne jetzt in sechs Farben extremen Ultraviolettlichts vom Wettersatelliten GOES der NOAA. Jede zeigt Gas einer anderen Temperatur, von der 50.000 Grad heißen Chromosphäre bis zu Flares mit 6 Millionen Grad.',
  channels: {
    '094': { temp: 'etwa 6 Millionen °C', shows: 'Das heißeste Plasma der Flares: Hier leuchten sie am hellsten auf.' },
    '131': { temp: '400.000 bis 10 Millionen °C', shows: 'Flares und der kühlere Fuß der Korona.' },
    '171': { temp: 'etwa 600.000 °C', shows: 'Plasmabögen, die das Magnetfeld der Sonne nachzeichnen.' },
    '195': { temp: 'etwa 1,5 Millionen °C', shows: 'Aktive Regionen hell, koronale Löcher dunkel: der beste Gesamteindruck.' },
    '284': { temp: 'etwa 2 Millionen °C', shows: 'Die heiße Korona, in der die koronalen Löcher deutlich hervortreten.' },
    '304': { temp: 'etwa 50.000 °C', shows: 'Die Chromosphäre: Protuberanzen und Filamente, kühleres Gas, das Magnetfelder in der Schwebe halten.' },
  },
  imageAlt: (nm, shows) => `Die Sonne bei ${nm}, aufgenommen vom SUVI-Instrument des NOAA-Satelliten GOES. ${shows}`,
  unavailable: 'Bild nicht verfügbar',
  refreshNote:
    'Die Bilder werden etwa alle vier Minuten erneuert; diese Seite lädt sie alle 15 Minuten neu. Die Farben sind hinzugefügt, um die Wellenlängen zu unterscheiden: Ultraviolettes Licht ist für das Auge unsichtbar.',
  flaresHeading: 'Wie aktiv ist die Sonne heute?',
  flaresIntro:
    'Flares (Sonneneruptionen) zeigen sich als plötzliches helles Aufblitzen in den Bildern bei 9,4 und 13,1 nm. GOES misst außerdem jede Minute die Röntgenstrahlung der Sonne, und danach werden Flares eingestuft: A, B und C sind klein, M ist mittel und X am stärksten. M- und X-Flares können den Kurzwellenfunk auf der Tagseite der Erde stören.',
  whatHeading: 'Was Sie hier sehen',
  what: [
    'Ultraviolettes Licht der Sonne dringt nicht durch unsere Atmosphäre, daher stammen diese Bilder von einer Kamera im All, dem Solar Ultraviolet Imager (SUVI) auf GOES. Jede Wellenlänge wird von Eisenatomen bei einer bestimmten Temperatur ausgesandt, deshalb zeigt jedes Bild eine andere Schicht der Sonnenatmosphäre.',
    'Helle, verschlungene Flecken sind aktive Regionen über Sonnenflecken, in denen Flares ausbrechen. Dunkle Flächen sind koronale Löcher, in denen sich das Magnetfeld der Sonne zum All hin öffnet und schneller Sonnenwind ausströmt; zeigt eines zur Erde, folgen oft einige Tage später Polarlichter.',
  ],
  safety:
    'Schauen Sie nie direkt in die Sonne, auch nicht mit Fernglas oder Teleskop ohne geeigneten Sonnenfilter: Das kann in Sekunden zur Erblindung führen.',
  links: [
    { text: 'Was das alles für die Erde bedeutet: ', to: '' },
    { text: 'Polarlicht-Vorhersage', to: '/de/polarlicht' },
    { text: '.', to: '' },
  ],
  credit:
    'Bilder: NOAA GOES-R Solar Ultraviolet Imager (SUVI); Röntgenwerte und Flare-Liste: GOES X-Ray Sensor; beide über das Space Weather Prediction Center der NOAA.',
  flares: {
    source: 'Space Weather Prediction Center der NOAA (Satellit GOES)',
    chartAria:
      'Röntgenhelligkeit der Sonne am letzten Tag auf einer logarithmischen Skala von Klasse A bis X. Es folgen eine Zusammenfassung und eine Liste der Flares.',
    chartCaption:
      'Jeder Buchstabe ist zehnmal heller als der darunter. Im schattierten Band (M und X) beginnen Funkstörungen. Flares ab Klasse C sind an ihrem Höhepunkt beschriftet.',
    inProgress: 'läuft noch',
    duration: (h, m) => (h > 0 ? `${h} Std. ${m} Min.` : `${m} Min.`),
    loadingXrays: 'Röntgendaten der NOAA werden geladen…',
    xraysUnavailable: 'Röntgendaten sind nicht verfügbar',
    levelLead: 'Die Röntgenstrahlung der Sonne liegt bei',
    levelRest: (w, p, b) => `, gemessen ${w}. Der Höchstwert des letzten Tages war ${p}: ${b}.`,
    ongoing: (w) => ` Ein Flare, der ${w} begann, läuft noch.`,
    belowA1: 'unter A1',
    blackout: {
      0: 'keine Funkstörung',
      1: 'Funkstörung R1 (gering)',
      2: 'Funkstörung R2 (mäßig)',
      3: 'Funkstörung R3 (stark)',
      4: 'Funkstörung R4 (schwer)',
      5: 'Funkstörung R5 (extrem)',
    },
    biggestBlackout: (l) => `, mit ${l}`,
    tooWeak: ', zu schwach für eine Funkstörung',
    weekHeading: 'Flares der letzten 7 Tage',
    loadingFlares: 'Flare-Liste wird geladen…',
    flaresUnavailable: 'Die Flare-Liste ist nicht verfügbar',
    noFlares: 'Die NOAA hat in den letzten 7 Tagen keine Flares verzeichnet.',
    count: (n) => `${n} ${n === 1 ? 'Flare' : 'Flares'}`,
    largest: (c, w) => `; der stärkste war ${c} am ${w}`,
    showAll: (n) => `Alle ${n} Flares anzeigen`,
    listAria: 'Flare-Liste, scrollbar',
    caption: 'Sonneneruptionen der letzten 7 Tage, die neuesten zuerst',
    cols: { cls: 'Klasse am Höhepunkt', peak: 'Höhepunkt (UTC)', duration: 'Dauer' },
    rising: 'steigend',
    errorMessage: 'Die Daten konnten nicht geladen werden. Versuchen Sie es in ein paar Minuten erneut.',
  },
  faq: [
    {
      q: 'Wie sieht die Sonne heute aus?',
      a: 'Die Bilder oben sind die neuesten des Solar Ultraviolet Imager auf dem Wettersatelliten GOES der NOAA, in sechs UV-Farben, von denen jede eine andere Schicht und Temperatur zeigt. Helle Gebiete sind aktive Regionen über Sonnenflecken, die Flares auslösen können; dunkle Flächen sind koronale Löcher.',
    },
    {
      q: 'Ist es gefährlich, in die Sonne zu schauen?',
      a: 'Ja. Schon ein kurzer Blick in die Sonne, auch mit Sonnenbrille, kann die Augen dauerhaft schädigen. Verwenden Sie zertifizierte Sonnenbeobachtungsbrillen oder ein Teleskop mit geeignetem Sonnenfilter.',
    },
    {
      q: 'Gab es heute Sonneneruptionen?',
      a: 'Der Abschnitt zu den Flares liest den Röntgensensor des Satelliten GOES, den die NOAA jede Minute aktualisiert: den aktuellen Röntgenwert der Sonne, den Höchstwert des letzten Tages und jeden Flare der letzten Woche. Flares werden in A, B, C, M und X eingeteilt, jede Klasse zehnmal stärker als die vorige; M- und X-Flares können den Kurzwellenfunk stören.',
    },
  ],
};

const fr: SunTodayMessages = {
  path: '/fr/le-soleil-aujourdhui',
  home: 'Accueil',
  crumb: 'Le Soleil aujourd’hui',
  metaTitle: 'Le Soleil aujourd’hui : images en direct en six ultraviolets',
  description:
    'Le Soleil en ce moment dans six longueurs d’onde ultraviolettes du satellite GOES de la NOAA, ce que montre chacune, et les éruptions solaires du jour.',
  title: 'Le Soleil aujourd’hui',
  lede: 'Le Soleil en ce moment dans six couleurs d’ultraviolet extrême, vu par le satellite météorologique GOES de la NOAA. Chacune montre un gaz à une température différente, de la chromosphère à 50 000 degrés jusqu’aux éruptions à 6 millions.',
  channels: {
    '094': { temp: 'environ 6 millions de °C', shows: 'Le plasma le plus chaud des éruptions : c’est ici qu’elles brillent le plus.' },
    '131': { temp: 'de 400 000 à 10 millions de °C', shows: 'Les éruptions et la base plus froide de la couronne.' },
    '171': { temp: 'environ 600 000 °C', shows: 'Des boucles de plasma qui dessinent le champ magnétique du Soleil.' },
    '195': { temp: 'environ 1,5 million de °C', shows: 'Régions actives brillantes, trous coronaux sombres : la meilleure vue d’ensemble.' },
    '284': { temp: 'environ 2 millions de °C', shows: 'La couronne chaude, où les trous coronaux ressortent nettement.' },
    '304': { temp: 'environ 50 000 °C', shows: 'La chromosphère : protubérances et filaments, du gaz plus froid soutenu par le magnétisme.' },
  },
  imageAlt: (nm, shows) => `Le Soleil à ${nm}, vu par l’imageur SUVI du satellite GOES de la NOAA. ${shows}`,
  unavailable: 'Image indisponible',
  refreshNote:
    'Les images sont mises à jour toutes les quatre minutes environ ; cette page les recharge toutes les 15 minutes. Les couleurs sont ajoutées pour distinguer les longueurs d’onde : l’œil ne voit pas l’ultraviolet.',
  flaresHeading: 'Quelle est l’activité du Soleil aujourd’hui ?',
  flaresIntro:
    'Les éruptions apparaissent comme des éclairs soudains sur les images à 9,4 et 13,1 nm. GOES mesure aussi les rayons X du Soleil chaque minute, et c’est ainsi qu’on classe les éruptions : A, B et C sont petites, M moyenne et X la plus forte. Les éruptions M et X peuvent couper la radio en ondes courtes sur la face éclairée de la Terre.',
  whatHeading: 'Ce que vous voyez',
  what: [
    'L’ultraviolet du Soleil ne traverse pas notre atmosphère : ces images viennent donc d’une caméra en orbite, le Solar Ultraviolet Imager (SUVI) de GOES. Chaque longueur d’onde est émise par des atomes de fer à une température précise, si bien que chaque image montre une couche différente de l’atmosphère solaire.',
    'Les zones brillantes et enchevêtrées sont des régions actives au-dessus de taches solaires, où éclatent les éruptions. Les zones sombres sont des trous coronaux, par où le champ magnétique du Soleil s’ouvre vers l’espace et laisse filer un vent solaire rapide ; quand l’un d’eux fait face à la Terre, des aurores suivent souvent quelques jours plus tard.',
  ],
  safety:
    'Ne regardez jamais le Soleil directement, ni avec des jumelles ou un télescope sans filtre solaire adapté : vous pourriez perdre la vue en quelques secondes.',
  links: [
    { text: 'Ce que cela signifie pour la Terre : ', to: '' },
    { text: 'prévisions d’aurores', to: '/fr/aurores' },
    { text: '.', to: '' },
  ],
  credit:
    'Images : NOAA GOES-R Solar Ultraviolet Imager (SUVI) ; rayons X et liste des éruptions : GOES X-Ray Sensor ; tous deux via le Space Weather Prediction Center de la NOAA.',
  flares: {
    source: 'Space Weather Prediction Center de la NOAA (satellite GOES)',
    chartAria:
      'Luminosité du Soleil en rayons X sur la dernière journée, en échelle logarithmique de la classe A à X. Un résumé et une liste des éruptions suivent.',
    chartCaption:
      'Chaque lettre est dix fois plus lumineuse que celle du dessous. La bande grisée (M et X) marque le début des coupures radio. Les éruptions de classe C et plus sont indiquées à leur pic.',
    inProgress: 'en cours',
    duration: (h, m) => (h > 0 ? `${h} h ${m} min` : `${m} min`),
    loadingXrays: 'Chargement des données de rayons X de la NOAA…',
    xraysUnavailable: 'Les données de rayons X sont indisponibles',
    levelLead: 'Le niveau de rayons X du Soleil est',
    levelRest: (w, p, b) => `, mesuré ${w}. Le maximum de la dernière journée était ${p} : ${b}.`,
    ongoing: (w) => ` Une éruption commencée ${w} est toujours en cours.`,
    belowA1: 'inférieur à A1',
    blackout: {
      0: 'pas de coupure radio',
      1: 'coupure radio R1 (mineure)',
      2: 'coupure radio R2 (modérée)',
      3: 'coupure radio R3 (forte)',
      4: 'coupure radio R4 (sévère)',
      5: 'coupure radio R5 (extrême)',
    },
    biggestBlackout: (l) => `, avec ${l}`,
    tooWeak: ', trop faible pour couper la radio',
    weekHeading: 'Éruptions des 7 derniers jours',
    loadingFlares: 'Chargement de la liste des éruptions…',
    flaresUnavailable: 'La liste des éruptions est indisponible',
    noFlares: 'La NOAA n’a enregistré aucune éruption ces 7 derniers jours.',
    count: (n) => `${n} ${n === 1 ? 'éruption' : 'éruptions'}`,
    largest: (c, w) => ` ; la plus forte était de classe ${c}, le ${w}`,
    showAll: (n) => `Afficher les ${n} éruptions`,
    listAria: 'Liste des éruptions, défilante',
    caption: 'Éruptions solaires des 7 derniers jours, des plus récentes aux plus anciennes',
    cols: { cls: 'Classe au pic', peak: 'Heure du pic (UTC)', duration: 'Durée' },
    rising: 'en hausse',
    errorMessage: 'Les données n’ont pas pu être chargées. Réessayez dans quelques minutes.',
  },
  faq: [
    {
      q: 'À quoi ressemble le Soleil aujourd’hui ?',
      a: 'Les images ci-dessus sont les plus récentes du Solar Ultraviolet Imager du satellite météorologique GOES de la NOAA, en six couleurs d’ultraviolet, chacune montrant une couche et une température différentes. Les régions brillantes sont des zones actives au-dessus de taches solaires, qui peuvent produire des éruptions ; les zones sombres sont des trous coronaux.',
    },
    {
      q: 'Peut-on regarder le Soleil sans danger ?',
      a: 'Non. Regarder le Soleil, même brièvement ou avec des lunettes de soleil, peut abîmer les yeux de façon définitive. Utilisez des lunettes d’observation solaire certifiées ou un télescope muni d’un filtre solaire adapté.',
    },
    {
      q: 'Y a-t-il eu des éruptions solaires aujourd’hui ?',
      a: 'La section des éruptions lit le capteur de rayons X du satellite GOES, que la NOAA met à jour chaque minute : le niveau de rayons X du Soleil maintenant, le maximum de la dernière journée et chaque éruption de la semaine écoulée. Elles sont classées A, B, C, M et X, chaque classe dix fois plus forte que la précédente ; les éruptions M et X peuvent couper la radio en ondes courtes.',
    },
  ],
};

export const SUN_TODAY_MESSAGES: Record<Locale, SunTodayMessages> = { en, es, pt, de, fr };

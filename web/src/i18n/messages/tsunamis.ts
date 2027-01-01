/**
 * Tsunamis (/tsunamis and twins): US alerts, this week's big earthquakes, warning centres, NOAA's record.
 * Safety wording (what to do at the coast, what each alert means): listed in docs/native-review.md.
 */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import type { TsunamiLevel } from '@esi/core';

type Num = (n: number, d: number) => string;

export interface TsunamiMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  naturalHeading: string;
  natural: string;
  levelLabel: Record<TsunamiLevel, string>;
  /** Inside a sentence: "issued a tsunami warning". */
  levelIn: Record<TsunamiLevel, string>;
  /** NWS event names as NWS gives them, in this language. */
  events: Record<string, string>;
  magnitude: (m: string) => string;
  issued: (date: string, ago: string) => string;
  fullBulletin: string;
  newTab: string;
  usHeading: string;
  loadingUs: string;
  usUnavailable: string;
  errorText: string;
  noneUs: string;
  until: (date: string) => string;
  fromNws: string;
  latestHeading: string;
  loadingBulletins: string;
  bulletinsUnavailable: string;
  bulletinsSource: string;
  englishNote: string;
  centresNote: string;
  quakesLink: { text: string; to: string };
  checkHeading: string;
  checkIntro: string;
  loadingQuakes: string;
  quakesFailed: string;
  noQuakes: string;
  deep: (km: number) => string;
  undersea: string;
  onLand: string;
  issuedBy: (center: string, what: string) => string;
  readIt: string;
  noBulletin: string;
  recorded: (wave: string, deaths: string | null) => string;
  noaaRecord: string;
  flagNote: string;
  centresHeading: string;
  centresIntro: string;
  centres: { where: string; who: string }[];
  recentHeading: string;
  recentSummary: (n: number, from: number | null, deadly: number) => string;
  highest: (wave: string, where: string, date: string, exact: boolean) => string;
  recentCaption: string;
  historySource: string;
  deadliestHeading: string;
  deadliestIntro: string;
  deadliestCaption: string;
  recordSource: string;
  loadingRecords: string;
  cols: { date: string; where: string; cause: string; wave: string; deaths: string; deathsAny: string };
  noneReported: string;
  scrollable: (caption: string) => string;
  causes: Record<string, string>;
  notMeasured: string;
  wave: (m: number, num: Num) => string;
  diagramTitle: string;
  diagramDesc: string;
  towards: string;
  stages: { depth: string; speed: string; height: string }[];
  diagramCaption: string;
  howHeading: string;
  meansHeading: string;
  means: { term: string; text: string }[];
  placesNote: string;
  faq: Faq[];
}

const en: TsunamiMessages = {
  path: '/tsunamis',
  home: 'Home',
  crumb: 'Tsunamis',
  metaTitle: 'Tsunami warnings now: US alerts and bulletins',
  description:
    'Tsunami warnings in force, whether this week\u2019s big earthquakes caused a tsunami, the warning centre for every coast, and recent and deadliest tsunamis.',
  title: 'Tsunamis',
  lede: 'Tsunami warnings in force for US coasts, whether this week\u2019s big earthquakes caused a tsunami, the official warning centre for every coast, and NOAA\u2019s record of recent and deadly tsunamis.',
  naturalHeading: "Natural warnings come first. Don't wait for an official one.",
  natural:
    'At the coast, if you feel strong or long shaking, see the sea pull back unusually far, or hear a loud roar from the ocean, move to high ground or inland right away, on foot if you can. Stay away until officials say it is safe: a tsunami is a series of waves, and the first is often not the largest. This page can lag official alerts; emergency alerts, sirens, radio and local officials come first.',
  levelLabel: {
    warning: 'Tsunami warning',
    advisory: 'Tsunami advisory',
    watch: 'Tsunami watch',
    threat: 'Tsunami threat message',
    information: 'Information statement',
    cancellation: 'Cancellation',
    other: 'Bulletin',
  },
  levelIn: {
    warning: 'a tsunami warning',
    advisory: 'a tsunami advisory',
    watch: 'a tsunami watch',
    threat: 'a tsunami threat message',
    information: 'an information statement (no tsunami threat, or a threat only for another area)',
    cancellation: 'a cancellation',
    other: 'a bulletin',
  },
  events: {},
  magnitude: (m) => `Preliminary earthquake magnitude ${m}. `,
  issued: (d, a) => `Issued ${d} (${a}).`,
  fullBulletin: 'Full bulletin',
  newTab: '(opens in a new tab)',
  usHeading: 'In force on US coasts',
  loadingUs: 'Loading US tsunami alerts…',
  usUnavailable: 'US alerts are unavailable',
  errorText: '',
  noneUs: 'No tsunami warnings, advisories or watches are in force for US coasts.',
  until: (d) => `, until ${d}`,
  fromNws: 'From the National Weather Service, checked every 2 minutes while this page is open.',
  latestHeading: 'Latest bulletins',
  loadingBulletins: 'Loading bulletins…',
  bulletinsUnavailable: 'Bulletins are unavailable',
  bulletinsSource: 'U.S. Tsunami Warning Centers (copied every 5 minutes)',
  englishNote: '',
  centresNote:
    'The National Tsunami Warning Center (Palmer, Alaska) covers the continental US, Alaska and Canada; the Pacific Tsunami Warning Center (Honolulu) covers Hawaii, US Pacific territories, Puerto Rico and the Virgin Islands, and advises other countries. Each feed holds its most recent bulletin. See also ',
  quakesLink: { text: 'earthquakes worldwide', to: '/earthquakes' },
  checkHeading: 'Did this week’s big earthquakes cause a tsunami?',
  checkIntro:
    'Every earthquake of magnitude 6.5 or more in the past 7 days, with what the US warning centres said about it and whether NOAA has recorded a tsunami.',
  loadingQuakes: 'Loading this week’s earthquakes…',
  quakesFailed: 'This week’s earthquakes didn’t load. They are also on the ',
  noQuakes: 'No earthquake of magnitude 6.5 or more in the past 7 days.',
  deep: (km) => `, ${km} km deep`,
  undersea: ', under the sea',
  onLand: ', on land or near the coast',
  issuedBy: (c, w) => `${c} issued ${w}.`,
  readIt: 'Read it',
  noBulletin:
    'No US warning centre bulletin from the hours after it is on file here. The centres keep only their latest bulletin, so check the national agency for that coast (below).',
  recorded: (w, d) => `NOAA recorded a tsunami: highest wave ${w}${d ? `, ${d} deaths` : ''}.`,
  noaaRecord: 'NOAA record',
  flagNote:
    '“Under the sea” is the USGS tsunami flag: the quake was in an ocean region and big enough for warning centres to assess. It does not mean a tsunami happened. NOAA adds confirmed tsunamis after review, often days later.',
  centresHeading: 'Outside the US: the official warning centre for your coast',
  centresIntro: 'Warnings for other coasts come from national agencies. These are the ones to follow.',
  centres: [],
  recentHeading: 'Recent tsunamis worldwide',
  recentSummary: () => '',
  highest: () => '',
  recentCaption: 'Tsunamis recorded by NOAA in recent years, newest first',
  historySource: 'NOAA NCEI Global Historical Tsunami Database',
  deadliestHeading: 'The deadliest tsunamis since 1900',
  deadliestIntro:
    'Every tsunami since 1900 that killed 1,000 or more people, counting deaths from the waves rather than the earthquake. The 2004 Indian Ocean tsunami is listed under Indonesia, where it began; its deaths were across 14 countries.',
  deadliestCaption: 'Tsunamis since 1900 that killed 1,000 or more people',
  recordSource: 'Source: NOAA National Centers for Environmental Information, Global Historical Tsunami Database (doi:10.7289/V5PN93H7).',
  loadingRecords: 'Loading NOAA’s tsunami records…',
  cols: { date: 'Date', where: 'Where', cause: 'Cause', wave: 'Highest wave', deaths: 'Deaths', deathsAny: 'Deaths, if any' },
  noneReported: 'none reported',
  scrollable: (c) => `${c}, scrollable`,
  causes: {},
  notMeasured: 'not measured',
  wave: () => '',
  diagramTitle: 'How a tsunami grows as it reaches the coast',
  diagramDesc:
    'Over the deep ocean, about 4,000 metres deep, a tsunami travels at about 700 km/h but is under a metre high. Over 200 metres of water it slows to about 160 km/h and grows to a few metres. At the shore it slows to 30 to 50 km/h and can rise 10 metres or more.',
  towards: 'Towards the coast',
  stages: [
    { depth: '4,000 m deep', speed: 'about 700 km/h', height: 'under 1 m high' },
    { depth: '200 m deep', speed: 'about 160 km/h', height: 'a few metres' },
    { depth: 'at the shore', speed: '30–50 km/h', height: 'can be 10 m or more' },
  ],
  diagramCaption:
    "Not to scale. A tsunami's speed depends only on water depth, so it slows near land and its energy piles up into a much taller wave.",
  howHeading: 'Why a small wave at sea becomes a big one at the coast',
  meansHeading: 'What the alerts mean',
  means: [
    { term: 'Warning', text: 'A dangerous tsunami with widespread flooding is expected or possible. Move to high ground or inland now.' },
    {
      term: 'Advisory',
      text: 'Strong currents and waves are expected, dangerous to anyone in or near the water. Get out of the water and away from beaches and harbours.',
    },
    { term: 'Watch', text: 'A distant earthquake may have caused a tsunami that could reach the area. Stay alert and be ready to act.' },
    { term: 'Information statement', text: 'An earthquake happened, but there is no tsunami threat, or the threat is for another part of the ocean.' },
  ],
  placesNote: '',
  faq: [],
};

const es: TsunamiMessages = {
  path: '/es/tsunamis',
  home: 'Inicio',
  crumb: 'Tsunamis',
  metaTitle: 'Alerta de tsunami hoy: avisos de EE. UU. y boletines',
  description:
    'Alertas de tsunami vigentes, si los terremotos de esta semana causaron un tsunami, el centro de alerta de cada costa y los tsunamis recientes y más mortíferos.',
  title: 'Tsunamis',
  lede: 'Las alertas de tsunami vigentes en las costas de EE. UU., si los grandes terremotos de esta semana causaron un tsunami, el centro oficial de alerta de cada costa y el registro de la NOAA de los tsunamis recientes y más mortíferos.',
  naturalHeading: 'Las señales naturales van primero. No esperes a una alerta oficial.',
  natural:
    'Si estás en la costa y sientes un temblor fuerte o largo, ves que el mar se retira mucho más de lo normal u oyes un rugido fuerte que viene del océano, vete de inmediato a un lugar alto o tierra adentro, a pie si puedes. No vuelvas hasta que las autoridades digan que es seguro: un tsunami es una serie de olas, y la primera a menudo no es la mayor. Esta página puede ir por detrás de las alertas oficiales; los avisos de emergencia, las sirenas, la radio y las autoridades locales van primero.',
  levelLabel: {
    warning: 'Alerta de tsunami',
    advisory: 'Aviso de tsunami',
    watch: 'Vigilancia de tsunami',
    threat: 'Mensaje de amenaza de tsunami',
    information: 'Boletín informativo',
    cancellation: 'Cancelación',
    other: 'Boletín',
  },
  levelIn: {
    warning: 'una alerta de tsunami',
    advisory: 'un aviso de tsunami',
    watch: 'una vigilancia de tsunami',
    threat: 'un mensaje de amenaza de tsunami',
    information: 'un boletín informativo (sin amenaza de tsunami, o con amenaza solo para otra zona)',
    cancellation: 'una cancelación',
    other: 'un boletín',
  },
  events: { 'Tsunami Warning': 'Alerta de tsunami', 'Tsunami Advisory': 'Aviso de tsunami', 'Tsunami Watch': 'Vigilancia de tsunami' },
  magnitude: (m) => `Magnitud preliminar del terremoto: ${m}. `,
  issued: (d, a) => `Emitido el ${d} (${a}).`,
  fullBulletin: 'Boletín completo (en inglés)',
  newTab: '(se abre en una pestaña nueva)',
  usHeading: 'Vigentes en las costas de EE. UU.',
  loadingUs: 'Cargando las alertas de tsunami de EE. UU.…',
  usUnavailable: 'Las alertas de EE. UU. no están disponibles',
  errorText: 'No se han podido cargar los datos. Vuelve a intentarlo en unos minutos.',
  noneUs: 'No hay ninguna alerta, aviso ni vigilancia de tsunami vigente en las costas de EE. UU.',
  until: (d) => `, hasta el ${d}`,
  fromNws: 'Del Servicio Meteorológico Nacional de EE. UU. (NWS), comprobado cada 2 minutos mientras la página está abierta. Los nombres de las zonas aparecen como los da el NWS.',
  latestHeading: 'Últimos boletines',
  loadingBulletins: 'Cargando los boletines…',
  bulletinsUnavailable: 'Los boletines no están disponibles',
  bulletinsSource: 'Centros de Alerta de Tsunamis de EE. UU. (copiados cada 5 minutos)',
  englishNote: 'Los boletines se publican en inglés; la región y las notas aparecen tal como los emite cada centro.',
  centresNote:
    'El Centro Nacional de Alerta de Tsunamis (Palmer, Alaska) cubre la parte continental de EE. UU., Alaska y Canadá; el Centro de Alerta de Tsunamis del Pacífico (Honolulu) cubre Hawái, los territorios de EE. UU. en el Pacífico, Puerto Rico y las Islas Vírgenes, y asesora a otros países. Cada fuente guarda su boletín más reciente. Consulta también los ',
  quakesLink: { text: 'terremotos de hoy en el mundo', to: '/es/terremotos' },
  checkHeading: '¿Causaron un tsunami los grandes terremotos de esta semana?',
  checkIntro:
    'Cada terremoto de magnitud 6,5 o más de los últimos 7 días, con lo que dijeron de él los centros de alerta de EE. UU. y si la NOAA ha registrado un tsunami.',
  loadingQuakes: 'Cargando los terremotos de esta semana…',
  quakesFailed: 'No se han podido cargar los terremotos de esta semana. También están en la página de ',
  noQuakes: 'Ningún terremoto de magnitud 6,5 o más en los últimos 7 días.',
  deep: (km) => `, a ${km} km de profundidad`,
  undersea: ', bajo el mar',
  onLand: ', en tierra o cerca de la costa',
  issuedBy: (c, w) => `${c} emitió ${w}.`,
  readIt: 'Leerlo (en inglés)',
  noBulletin:
    'No tenemos ningún boletín de los centros de alerta de EE. UU. de las horas posteriores. Los centros solo conservan su último boletín, así que consulta la agencia nacional de esa costa (más abajo).',
  recorded: (w, d) => `La NOAA registró un tsunami: ola máxima de ${w}${d ? `, ${d} muertes` : ''}.`,
  noaaRecord: 'Registro de la NOAA (en inglés)',
  flagNote:
    '«Bajo el mar» es el indicador de tsunami del USGS: el terremoto se produjo en una zona oceánica y fue lo bastante grande para que los centros de alerta lo evaluaran. No significa que hubiera un tsunami. La NOAA añade los tsunamis confirmados tras revisarlos, a menudo días después.',
  centresHeading: 'El centro oficial de alerta de tu costa',
  centresIntro: 'Las alertas de las demás costas las emiten las agencias nacionales. Estas son las que hay que seguir.',
  centres: [
    { where: 'Japón', who: 'Japan Meteorological Agency (Agencia Meteorológica de Japón)' },
    { where: 'Indonesia', who: 'BMKG (Agencia de Meteorología, Climatología y Geofísica)' },
    { where: 'Filipinas', who: 'PHIVOLCS' },
    { where: 'Australia', who: 'Joint Australian Tsunami Warning Centre (Bureau of Meteorology)' },
    { where: 'Nueva Zelanda', who: 'National Emergency Management Agency' },
    { where: 'India y el océano Índico', who: 'INCOIS (Centro Indio de Alerta Temprana de Tsunamis)' },
    { where: 'Chile', who: 'SHOA (Servicio Hidrográfico y Oceanográfico de la Armada)' },
    { where: 'EE. UU., Canadá y el Caribe', who: 'Centros de Alerta de Tsunamis de EE. UU.' },
  ],
  recentHeading: 'Tsunamis recientes en el mundo',
  recentSummary: (n, from, d) =>
    `La NOAA ha registrado ${n} tsunamis desde el inicio de ${from ?? 'el periodo'}. ${d === 0 ? 'Ninguno causó muertes.' : d === 1 ? 'Uno causó muertes.' : `${d} causaron muertes.`} La mayoría son pequeños: unos centímetros en los mareógrafos.`,
  highest: (w, p, d) => ` La ola más alta fue de ${w}, en ${p}, ${d}.`,
  recentCaption: 'Tsunamis registrados por la NOAA en los últimos años, del más reciente al más antiguo',
  historySource: 'Base de datos histórica mundial de tsunamis de la NOAA (NCEI)',
  deadliestHeading: 'Los tsunamis más mortíferos desde 1900',
  deadliestIntro:
    'Cada tsunami desde 1900 que mató a 1000 personas o más, contando las muertes causadas por las olas y no por el terremoto. El tsunami del océano Índico de 2004 figura en Indonesia, donde empezó; sus víctimas se repartieron por 14 países.',
  deadliestCaption: 'Tsunamis desde 1900 que mataron a 1000 personas o más',
  recordSource:
    'Fuente: NOAA National Centers for Environmental Information, Global Historical Tsunami Database (doi:10.7289/V5PN93H7).',
  loadingRecords: 'Cargando los registros de tsunamis de la NOAA…',
  cols: { date: 'Fecha', where: 'Lugar', cause: 'Causa', wave: 'Ola máxima', deaths: 'Muertes', deathsAny: 'Muertes, si las hubo' },
  noneReported: 'ninguna registrada',
  scrollable: (c) => `${c}, desplazable`,
  causes: {
    'Unknown cause': 'Causa desconocida',
    Earthquake: 'Terremoto',
    'Possible earthquake': 'Posible terremoto',
    'Earthquake and landslide': 'Terremoto y deslizamiento',
    'Volcano and earthquake': 'Volcán y terremoto',
    'Volcano, earthquake and landslide': 'Volcán, terremoto y deslizamiento',
    Volcano: 'Volcán',
    'Volcano and landslide': 'Volcán y deslizamiento',
    Landslide: 'Deslizamiento',
    'Weather (meteotsunami)': 'Meteorológica (meteotsunami)',
    Explosion: 'Explosión',
    'Astronomical tide': 'Marea astronómica',
  },
  notMeasured: 'sin medir',
  wave: (m, num) => (m < 1 ? `${Math.round(m * 100)} cm` : `${m < 10 ? num(m, 1) : Math.round(m)} m`),
  diagramTitle: 'Cómo crece un tsunami al llegar a la costa',
  diagramDesc:
    'En mar abierto, a unos 4000 metros de profundidad, un tsunami viaja a unos 700 km/h pero mide menos de un metro de alto. Sobre 200 metros de agua frena hasta unos 160 km/h y crece hasta unos pocos metros. En la orilla frena a entre 30 y 50 km/h y puede superar los 10 metros.',
  towards: 'Hacia la costa',
  stages: [
    { depth: '4000 m de profundidad', speed: 'unos 700 km/h', height: 'menos de 1 m de alto' },
    { depth: '200 m de profundidad', speed: 'unos 160 km/h', height: 'unos pocos metros' },
    { depth: 'en la orilla', speed: '30–50 km/h', height: 'puede superar los 10 m' },
  ],
  diagramCaption:
    'No está a escala. La velocidad de un tsunami depende solo de la profundidad del agua, así que frena cerca de tierra y su energía se acumula en una ola mucho más alta.',
  howHeading: 'Por qué una ola pequeña en alta mar se vuelve enorme en la costa',
  meansHeading: 'Qué significan las alertas',
  means: [
    { term: 'Alerta (warning)', text: 'Se espera o es posible un tsunami peligroso con inundaciones extensas. Vete ahora a un lugar alto o tierra adentro.' },
    {
      term: 'Aviso (advisory)',
      text: 'Se esperan corrientes y olas fuertes, peligrosas para quien esté en el agua o cerca de ella. Sal del agua y aléjate de las playas y los puertos.',
    },
    { term: 'Vigilancia (watch)', text: 'Un terremoto lejano puede haber causado un tsunami que podría llegar a la zona. Mantente atento y preparado para actuar.' },
    {
      term: 'Boletín informativo (information statement)',
      text: 'Hubo un terremoto, pero no hay amenaza de tsunami, o la amenaza es para otra parte del océano.',
    },
  ],
  placesNote: 'Los nombres de lugares y países aparecen como los da la NOAA.',
  faq: [
    {
      q: '¿Qué causa un tsunami?',
      a: 'La mayoría los causan grandes terremotos submarinos que levantan o hunden el fondo del mar, normalmente de magnitud 7,5 o más y poco profundos. También pueden causarlos deslizamientos de tierra, erupciones volcánicas y, rara vez, impactos de meteoritos. Un tsunami es una serie de olas, no una sola, y pueden seguir llegando durante horas.',
    },
    {
      q: '¿A qué velocidad viaja un tsunami?',
      a: 'En mar abierto, casi tan rápido como un avión de pasajeros, de 700 a 800 km/h, con una ola tan baja que desde un barco no se nota. Cerca de la costa frena y se acumula, y por eso crece tanto. Un tsunami puede cruzar el Pacífico en menos de un día.',
    },
    {
      q: '¿Cuáles son las señales de alerta de un tsunami?',
      a: 'Un temblor fuerte o largo en la costa, que el mar se retire de repente mucho más de lo normal o un rugido fuerte que viene del océano. Cualquiera de ellas significa que debes ir de inmediato a un lugar alto o tierra adentro, sin esperar una alerta oficial.',
    },
  ],
};

const pt: TsunamiMessages = {
  path: '/pt/tsunamis',
  home: 'Início',
  crumb: 'Tsunamis',
  metaTitle: 'Alerta de tsunami agora: avisos dos EUA e boletins',
  description:
    'Alertas de tsunami em vigor, se os grandes terremotos desta semana causaram tsunami, o centro de alerta de cada litoral e os tsunamis recentes e mais mortais.',
  title: 'Tsunamis',
  lede: 'Os alertas de tsunami em vigor no litoral dos EUA, se os grandes terremotos desta semana causaram um tsunami, o centro oficial de alerta de cada litoral e o registro da NOAA dos tsunamis recentes e mais mortais.',
  naturalHeading: 'Os sinais da natureza vêm primeiro. Não espere um alerta oficial.',
  natural:
    'No litoral, se você sentir um tremor forte ou demorado, vir o mar recuar muito além do normal ou ouvir um estrondo forte vindo do oceano, vá imediatamente para um lugar alto ou para o interior, a pé se puder. Só volte quando as autoridades disserem que é seguro: um tsunami é uma série de ondas, e a primeira muitas vezes não é a maior. Esta página pode ficar atrás dos alertas oficiais; alertas de emergência, sirenes, rádio e a Defesa Civil vêm primeiro.',
  levelLabel: {
    warning: 'Alerta de tsunami',
    advisory: 'Aviso de tsunami',
    watch: 'Vigilância de tsunami',
    threat: 'Mensagem de ameaça de tsunami',
    information: 'Boletim informativo',
    cancellation: 'Cancelamento',
    other: 'Boletim',
  },
  levelIn: {
    warning: 'um alerta de tsunami',
    advisory: 'um aviso de tsunami',
    watch: 'uma vigilância de tsunami',
    threat: 'uma mensagem de ameaça de tsunami',
    information: 'um boletim informativo (sem ameaça de tsunami, ou com ameaça só para outra área)',
    cancellation: 'um cancelamento',
    other: 'um boletim',
  },
  events: { 'Tsunami Warning': 'Alerta de tsunami', 'Tsunami Advisory': 'Aviso de tsunami', 'Tsunami Watch': 'Vigilância de tsunami' },
  magnitude: (m) => `Magnitude preliminar do terremoto: ${m}. `,
  issued: (d, a) => `Emitido em ${d} (${a}).`,
  fullBulletin: 'Boletim completo (em inglês)',
  newTab: '(abre em nova aba)',
  usHeading: 'Em vigor no litoral dos EUA',
  loadingUs: 'Carregando os alertas de tsunami dos EUA…',
  usUnavailable: 'Os alertas dos EUA não estão disponíveis',
  errorText: 'Não foi possível carregar os dados. Tente de novo em alguns minutos.',
  noneUs: 'Nenhum alerta, aviso ou vigilância de tsunami está em vigor no litoral dos EUA.',
  until: (d) => `, até ${d}`,
  fromNws: 'Do Serviço Meteorológico Nacional dos EUA (NWS), verificado a cada 2 minutos enquanto a página está aberta. Os nomes das áreas aparecem como o NWS os fornece.',
  latestHeading: 'Últimos boletins',
  loadingBulletins: 'Carregando os boletins…',
  bulletinsUnavailable: 'Os boletins não estão disponíveis',
  bulletinsSource: 'Centros de Alerta de Tsunami dos EUA (copiados a cada 5 minutos)',
  englishNote: 'Os boletins são publicados em inglês; a região e as observações aparecem como cada centro os emite.',
  centresNote:
    'O Centro Nacional de Alerta de Tsunami (Palmer, Alasca) cobre a parte continental dos EUA, o Alasca e o Canadá; o Centro de Alerta de Tsunami do Pacífico (Honolulu) cobre o Havaí, os territórios dos EUA no Pacífico, Porto Rico e as Ilhas Virgens, e orienta outros países. Cada fonte guarda o seu boletim mais recente. Veja também os ',
  quakesLink: { text: 'terremotos de hoje no mundo', to: '/pt/terremotos' },
  checkHeading: 'Os grandes terremotos desta semana causaram tsunami?',
  checkIntro:
    'Cada terremoto de magnitude 6,5 ou mais dos últimos 7 dias, com o que os centros de alerta dos EUA disseram sobre ele e se a NOAA registrou um tsunami.',
  loadingQuakes: 'Carregando os terremotos desta semana…',
  quakesFailed: 'Não foi possível carregar os terremotos desta semana. Eles também estão na página de ',
  noQuakes: 'Nenhum terremoto de magnitude 6,5 ou mais nos últimos 7 dias.',
  deep: (km) => `, a ${km} km de profundidade`,
  undersea: ', sob o mar',
  onLand: ', em terra ou perto da costa',
  issuedBy: (c, w) => `${c} emitiu ${w}.`,
  readIt: 'Ler (em inglês)',
  noBulletin:
    'Não temos nenhum boletim dos centros de alerta dos EUA das horas seguintes. Os centros guardam só o último boletim, então consulte a agência nacional desse litoral (abaixo).',
  recorded: (w, d) => `A NOAA registrou um tsunami: onda máxima de ${w}${d ? `, ${d} mortes` : ''}.`,
  noaaRecord: 'Registro da NOAA (em inglês)',
  flagNote:
    '“Sob o mar” é o indicador de tsunami do USGS: o terremoto aconteceu numa região oceânica e foi forte o bastante para os centros de alerta avaliarem. Não quer dizer que houve tsunami. A NOAA acrescenta os tsunamis confirmados depois de revisá-los, muitas vezes dias depois.',
  centresHeading: 'O centro oficial de alerta do seu litoral',
  centresIntro: 'Os alertas dos outros litorais vêm das agências nacionais. São essas que você deve seguir.',
  centres: [
    { where: 'Japão', who: 'Japan Meteorological Agency (Agência Meteorológica do Japão)' },
    { where: 'Indonésia', who: 'BMKG (Agência de Meteorologia, Climatologia e Geofísica)' },
    { where: 'Filipinas', who: 'PHIVOLCS' },
    { where: 'Austrália', who: 'Joint Australian Tsunami Warning Centre (Bureau of Meteorology)' },
    { where: 'Nova Zelândia', who: 'National Emergency Management Agency' },
    { where: 'Índia e oceano Índico', who: 'INCOIS (Centro Indiano de Alerta Antecipado de Tsunami)' },
    { where: 'Chile', who: 'SHOA (Serviço Hidrográfico e Oceanográfico da Marinha)' },
    { where: 'EUA, Canadá e Caribe', who: 'Centros de Alerta de Tsunami dos EUA' },
  ],
  recentHeading: 'Tsunamis recentes no mundo',
  recentSummary: (n, from, d) =>
    `A NOAA registrou ${n} tsunamis desde o início de ${from ?? 'o período'}. ${d === 0 ? 'Nenhum causou mortes.' : d === 1 ? 'Um causou mortes.' : `${d} causaram mortes.`} A maioria é pequena: alguns centímetros nos marégrafos.`,
  highest: (w, p, d) => ` A onda mais alta foi de ${w}: ${p}, ${d}.`,
  recentCaption: 'Tsunamis registrados pela NOAA nos últimos anos, do mais recente ao mais antigo',
  historySource: 'Banco de dados histórico mundial de tsunamis da NOAA (NCEI)',
  deadliestHeading: 'Os tsunamis mais mortais desde 1900',
  deadliestIntro:
    'Cada tsunami desde 1900 que matou 1.000 pessoas ou mais, contando as mortes causadas pelas ondas, e não pelo terremoto. O tsunami do oceano Índico de 2004 aparece na Indonésia, onde começou; as vítimas se espalharam por 14 países.',
  deadliestCaption: 'Tsunamis desde 1900 que mataram 1.000 pessoas ou mais',
  recordSource:
    'Fonte: NOAA National Centers for Environmental Information, Global Historical Tsunami Database (doi:10.7289/V5PN93H7).',
  loadingRecords: 'Carregando os registros de tsunamis da NOAA…',
  cols: { date: 'Data', where: 'Local', cause: 'Causa', wave: 'Onda máxima', deaths: 'Mortes', deathsAny: 'Mortes, se houve' },
  noneReported: 'nenhuma registrada',
  scrollable: (c) => `${c}, com rolagem`,
  causes: {
    'Unknown cause': 'Causa desconhecida',
    Earthquake: 'Terremoto',
    'Possible earthquake': 'Possível terremoto',
    'Earthquake and landslide': 'Terremoto e deslizamento',
    'Volcano and earthquake': 'Vulcão e terremoto',
    'Volcano, earthquake and landslide': 'Vulcão, terremoto e deslizamento',
    Volcano: 'Vulcão',
    'Volcano and landslide': 'Vulcão e deslizamento',
    Landslide: 'Deslizamento',
    'Weather (meteotsunami)': 'Meteorológica (meteotsunami)',
    Explosion: 'Explosão',
    'Astronomical tide': 'Maré astronômica',
  },
  notMeasured: 'não medida',
  wave: (m, num) => (m < 1 ? `${Math.round(m * 100)} cm` : `${m < 10 ? num(m, 1) : Math.round(m)} m`),
  diagramTitle: 'Como um tsunami cresce ao chegar à costa',
  diagramDesc:
    'Em alto-mar, a cerca de 4.000 metros de profundidade, um tsunami viaja a cerca de 700 km/h, mas tem menos de um metro de altura. Sobre 200 metros de água ele desacelera para cerca de 160 km/h e cresce até alguns metros. Na praia desacelera para 30 a 50 km/h e pode passar de 10 metros.',
  towards: 'Em direção à costa',
  stages: [
    { depth: '4.000 m de profundidade', speed: 'cerca de 700 km/h', height: 'menos de 1 m de altura' },
    { depth: '200 m de profundidade', speed: 'cerca de 160 km/h', height: 'alguns metros' },
    { depth: 'na praia', speed: '30–50 km/h', height: 'pode passar de 10 m' },
  ],
  diagramCaption:
    'Fora de escala. A velocidade de um tsunami depende só da profundidade da água, por isso ele desacelera perto da terra e sua energia se acumula numa onda muito mais alta.',
  howHeading: 'Por que uma onda pequena em alto-mar vira uma onda enorme na costa',
  meansHeading: 'O que os alertas significam',
  means: [
    { term: 'Alerta (warning)', text: 'Um tsunami perigoso, com inundação extensa, é esperado ou possível. Vá agora para um lugar alto ou para o interior.' },
    {
      term: 'Aviso (advisory)',
      text: 'São esperadas correntes e ondas fortes, perigosas para quem está na água ou perto dela. Saia da água e afaste-se das praias e dos portos.',
    },
    { term: 'Vigilância (watch)', text: 'Um terremoto distante pode ter causado um tsunami que pode chegar à região. Fique atento e pronto para agir.' },
    {
      term: 'Boletim informativo (information statement)',
      text: 'Houve um terremoto, mas não há ameaça de tsunami, ou a ameaça é para outra parte do oceano.',
    },
  ],
  placesNote: 'Os nomes de lugares e países aparecem como a NOAA os fornece.',
  faq: [
    {
      q: 'O que causa um tsunami?',
      a: 'A maioria é causada por grandes terremotos submarinos que erguem ou afundam o fundo do mar, em geral de magnitude 7,5 ou mais e rasos. Deslizamentos de terra, erupções vulcânicas e, raramente, impactos de meteoritos também podem causá-los. Um tsunami é uma série de ondas, não uma só, e elas podem continuar chegando por horas.',
    },
    {
      q: 'A que velocidade viaja um tsunami?',
      a: 'Em alto-mar, quase tão rápido quanto um avião de passageiros, de 700 a 800 km/h, com uma onda baixa demais para ser notada de um navio. Perto da costa ele desacelera e se acumula, e é por isso que fica tão alto. Um tsunami pode atravessar o Pacífico em menos de um dia.',
    },
    {
      q: 'Quais são os sinais de alerta de um tsunami?',
      a: 'Um tremor forte ou demorado no litoral, o mar recuando de repente muito além do normal ou um estrondo forte vindo do oceano. Qualquer um deles significa ir imediatamente para um lugar alto ou para o interior, sem esperar um alerta oficial.',
    },
  ],
};

const de: TsunamiMessages = {
  path: '/de/tsunami',
  home: 'Startseite',
  crumb: 'Tsunamis',
  metaTitle: 'Tsunami-Warnung aktuell: US-Warnungen und Meldungen',
  description:
    'Geltende Tsunami-Warnungen, ob die starken Erdbeben dieser Woche einen Tsunami auslösten, die Warnzentrale jeder Küste und die jüngsten und tödlichsten Tsunamis.',
  title: 'Tsunamis',
  lede: 'Geltende Tsunami-Warnungen für die US-Küsten, ob die starken Erdbeben dieser Woche einen Tsunami ausgelöst haben, die offizielle Warnzentrale für jede Küste und die NOAA-Daten zu jüngsten und tödlichen Tsunamis.',
  naturalHeading: 'Natürliche Warnzeichen zuerst. Warten Sie nicht auf eine offizielle Warnung.',
  natural:
    'Wenn Sie an der Küste starke oder lange Erschütterungen spüren, sehen, dass sich das Meer ungewöhnlich weit zurückzieht, oder ein lautes Tosen vom Meer hören, gehen Sie sofort auf höher gelegenes Gelände oder landeinwärts, wenn möglich zu Fuß. Bleiben Sie fern, bis die Behörden Entwarnung geben: Ein Tsunami besteht aus mehreren Wellen, und die erste ist oft nicht die größte. Diese Seite kann hinter offiziellen Warnungen zurückliegen; Warn-Apps, Sirenen, Radio und die Behörden vor Ort gehen vor.',
  levelLabel: {
    warning: 'Tsunami-Warnung',
    advisory: 'Tsunami-Hinweis',
    watch: 'Tsunami-Vorwarnung',
    threat: 'Tsunami-Gefahrenmeldung',
    information: 'Informationsmeldung',
    cancellation: 'Aufhebung',
    other: 'Meldung',
  },
  levelIn: {
    warning: 'eine Tsunami-Warnung',
    advisory: 'einen Tsunami-Hinweis',
    watch: 'eine Tsunami-Vorwarnung',
    threat: 'eine Tsunami-Gefahrenmeldung',
    information: 'eine Informationsmeldung (keine Tsunami-Gefahr oder Gefahr nur für ein anderes Gebiet)',
    cancellation: 'eine Aufhebung',
    other: 'eine Meldung',
  },
  events: { 'Tsunami Warning': 'Tsunami-Warnung', 'Tsunami Advisory': 'Tsunami-Hinweis', 'Tsunami Watch': 'Tsunami-Vorwarnung' },
  magnitude: (m) => `Vorläufige Erdbebenmagnitude: ${m}. `,
  issued: (d, a) => `Herausgegeben am ${d} (${a}).`,
  fullBulletin: 'Vollständige Meldung (auf Englisch)',
  newTab: '(öffnet in neuem Tab)',
  usHeading: 'Geltend an US-Küsten',
  loadingUs: 'US-Tsunami-Warnungen werden geladen…',
  usUnavailable: 'Die US-Warnungen sind nicht verfügbar',
  errorText: 'Die Daten konnten nicht geladen werden. Versuchen Sie es in ein paar Minuten erneut.',
  noneUs: 'Für die US-Küsten gilt derzeit keine Tsunami-Warnung, kein Hinweis und keine Vorwarnung.',
  until: (d) => `, bis ${d}`,
  fromNws: 'Vom US-Wetterdienst (National Weather Service), alle 2 Minuten abgefragt, solange die Seite offen ist. Die Gebietsnamen stehen so da, wie der NWS sie angibt.',
  latestHeading: 'Neueste Meldungen',
  loadingBulletins: 'Meldungen werden geladen…',
  bulletinsUnavailable: 'Die Meldungen sind nicht verfügbar',
  bulletinsSource: 'US-Tsunami-Warnzentren (alle 5 Minuten kopiert)',
  englishNote: 'Die Meldungen erscheinen auf Englisch; Region und Hinweise stehen so da, wie jedes Zentrum sie herausgibt.',
  centresNote:
    'Das National Tsunami Warning Center (Palmer, Alaska) ist für das US-Festland, Alaska und Kanada zuständig; das Pacific Tsunami Warning Center (Honolulu) für Hawaii, die US-Pazifikgebiete, Puerto Rico und die Jungferninseln, und es berät andere Länder. Jeder Feed enthält seine jüngste Meldung. Siehe auch ',
  quakesLink: { text: 'Erdbeben heute weltweit', to: '/de/erdbeben' },
  checkHeading: 'Haben die starken Erdbeben dieser Woche einen Tsunami ausgelöst?',
  checkIntro:
    'Jedes Erdbeben der Magnitude 6,5 oder mehr in den letzten 7 Tagen, mit dem, was die US-Warnzentren dazu meldeten, und ob die NOAA einen Tsunami verzeichnet hat.',
  loadingQuakes: 'Die Erdbeben dieser Woche werden geladen…',
  quakesFailed: 'Die Erdbeben dieser Woche konnten nicht geladen werden. Sie stehen auch auf der Seite ',
  noQuakes: 'Kein Erdbeben der Magnitude 6,5 oder mehr in den letzten 7 Tagen.',
  deep: (km) => `, in ${km} km Tiefe`,
  undersea: ', unter dem Meer',
  onLand: ', an Land oder nahe der Küste',
  issuedBy: (c, w) => `${c} gab ${w} heraus.`,
  readIt: 'Lesen (auf Englisch)',
  noBulletin:
    'Hier liegt keine Meldung eines US-Warnzentrums aus den Stunden danach vor. Die Zentren halten nur ihre jüngste Meldung bereit; schauen Sie daher bei der nationalen Behörde für diese Küste nach (siehe unten).',
  recorded: (w, d) => `Die NOAA verzeichnete einen Tsunami: höchste Welle ${w}${d ? `, ${d} Todesopfer` : ''}.`,
  noaaRecord: 'NOAA-Eintrag (auf Englisch)',
  flagNote:
    '„Unter dem Meer“ ist die Tsunami-Markierung des USGS: Das Beben lag in einem Meeresgebiet und war stark genug, dass die Warnzentren es prüfen. Es heißt nicht, dass es einen Tsunami gab. Die NOAA trägt bestätigte Tsunamis nach Prüfung nach, oft Tage später.',
  centresHeading: 'Die offizielle Warnzentrale für Ihre Küste',
  centresIntro: 'Warnungen für andere Küsten kommen von nationalen Behörden. Diesen sollten Sie folgen.',
  centres: [
    { where: 'Japan', who: 'Japan Meteorological Agency (Japanischer Wetterdienst)' },
    { where: 'Indonesien', who: 'BMKG (Behörde für Meteorologie, Klimatologie und Geophysik)' },
    { where: 'Philippinen', who: 'PHIVOLCS' },
    { where: 'Australien', who: 'Joint Australian Tsunami Warning Centre (Bureau of Meteorology)' },
    { where: 'Neuseeland', who: 'National Emergency Management Agency' },
    { where: 'Indien und Indischer Ozean', who: 'INCOIS (Indisches Tsunami-Frühwarnzentrum)' },
    { where: 'Chile', who: 'SHOA (Hydrografischer und Ozeanografischer Dienst der Marine)' },
    { where: 'USA, Kanada und Karibik', who: 'US-Tsunami-Warnzentren' },
  ],
  recentHeading: 'Jüngste Tsunamis weltweit',
  recentSummary: (n, from, d) =>
    `Die NOAA hat seit Anfang ${from ?? 'des Zeitraums'} ${n} Tsunamis verzeichnet. ${d === 0 ? 'Keiner forderte Todesopfer.' : d === 1 ? 'Einer forderte Todesopfer.' : `${d} forderten Todesopfer.`} Die meisten sind klein: wenige Zentimeter an den Pegeln.`,
  highest: (w, p, d) => ` Die höchste Welle erreichte ${w}: ${p}, ${d}.`,
  recentCaption: 'Von der NOAA verzeichnete Tsunamis der letzten Jahre, die neuesten zuerst',
  historySource: 'Globale historische Tsunami-Datenbank der NOAA (NCEI)',
  deadliestHeading: 'Die tödlichsten Tsunamis seit 1900',
  deadliestIntro:
    'Jeder Tsunami seit 1900, der 1000 oder mehr Menschen tötete, gezählt werden die Todesopfer der Wellen, nicht des Erdbebens. Der Tsunami im Indischen Ozean 2004 steht unter Indonesien, wo er begann; seine Opfer verteilten sich auf 14 Länder.',
  deadliestCaption: 'Tsunamis seit 1900 mit 1000 oder mehr Todesopfern',
  recordSource:
    'Quelle: NOAA National Centers for Environmental Information, Global Historical Tsunami Database (doi:10.7289/V5PN93H7).',
  loadingRecords: 'Die Tsunami-Daten der NOAA werden geladen…',
  cols: { date: 'Datum', where: 'Ort', cause: 'Ursache', wave: 'Höchste Welle', deaths: 'Todesopfer', deathsAny: 'Todesopfer, falls vorhanden' },
  noneReported: 'keine gemeldet',
  scrollable: (c) => `${c}, scrollbar`,
  causes: {
    'Unknown cause': 'Ursache unbekannt',
    Earthquake: 'Erdbeben',
    'Possible earthquake': 'Mögliches Erdbeben',
    'Earthquake and landslide': 'Erdbeben und Hangrutschung',
    'Volcano and earthquake': 'Vulkan und Erdbeben',
    'Volcano, earthquake and landslide': 'Vulkan, Erdbeben und Hangrutschung',
    Volcano: 'Vulkan',
    'Volcano and landslide': 'Vulkan und Hangrutschung',
    Landslide: 'Hangrutschung',
    'Weather (meteotsunami)': 'Wetter (Meteotsunami)',
    Explosion: 'Explosion',
    'Astronomical tide': 'Astronomische Gezeiten',
  },
  notMeasured: 'nicht gemessen',
  wave: (m, num) => (m < 1 ? `${Math.round(m * 100)} cm` : `${m < 10 ? num(m, 1) : Math.round(m)} m`),
  diagramTitle: 'Wie ein Tsunami an der Küste wächst',
  diagramDesc:
    'Über dem tiefen Ozean, etwa 4000 Meter tief, läuft ein Tsunami mit rund 700 km/h, ist aber weniger als einen Meter hoch. Über 200 Metern Wassertiefe bremst er auf etwa 160 km/h ab und wächst auf einige Meter. Am Ufer bremst er auf 30 bis 50 km/h ab und kann 10 Meter oder höher werden.',
  towards: 'Richtung Küste',
  stages: [
    { depth: '4000 m tief', speed: 'etwa 700 km/h', height: 'unter 1 m hoch' },
    { depth: '200 m tief', speed: 'etwa 160 km/h', height: 'einige Meter' },
    { depth: 'am Ufer', speed: '30–50 km/h', height: 'kann 10 m und mehr erreichen' },
  ],
  diagramCaption:
    'Nicht maßstabsgetreu. Die Geschwindigkeit eines Tsunamis hängt nur von der Wassertiefe ab, deshalb wird er nahe dem Land langsamer und seine Energie türmt sich zu einer viel höheren Welle auf.',
  howHeading: 'Warum aus einer kleinen Welle auf See an der Küste eine große wird',
  meansHeading: 'Was die Warnstufen bedeuten',
  means: [
    { term: 'Warnung (warning)', text: 'Ein gefährlicher Tsunami mit großflächigen Überflutungen wird erwartet oder ist möglich. Gehen Sie jetzt auf höheres Gelände oder landeinwärts.' },
    {
      term: 'Hinweis (advisory)',
      text: 'Starke Strömungen und Wellen werden erwartet, gefährlich für alle im oder am Wasser. Verlassen Sie das Wasser und halten Sie sich von Stränden und Häfen fern.',
    },
    { term: 'Vorwarnung (watch)', text: 'Ein entferntes Erdbeben könnte einen Tsunami ausgelöst haben, der das Gebiet erreichen könnte. Bleiben Sie aufmerksam und handlungsbereit.' },
    {
      term: 'Informationsmeldung (information statement)',
      text: 'Es gab ein Erdbeben, aber keine Tsunami-Gefahr, oder die Gefahr betrifft einen anderen Teil des Ozeans.',
    },
  ],
  placesNote: 'Orts- und Ländernamen stehen so da, wie die NOAA sie angibt.',
  faq: [
    {
      q: 'Wodurch entsteht ein Tsunami?',
      a: 'Die meisten Tsunamis entstehen durch starke Seebeben, die den Meeresboden heben oder senken, meist ab Magnitude 7,5 und in geringer Tiefe. Auch Hangrutschungen, Vulkanausbrüche und selten Meteoriteneinschläge können sie auslösen. Ein Tsunami ist eine Folge von Wellen, nicht eine einzelne, und sie können stundenlang eintreffen.',
    },
    {
      q: 'Wie schnell ist ein Tsunami?',
      a: 'Im tiefen Ozean etwa so schnell wie ein Verkehrsflugzeug, 700 bis 800 km/h, mit einer Welle, die von einem Schiff aus kaum zu bemerken ist. In Küstennähe wird er langsamer und türmt sich auf, deshalb wird er so hoch. Ein Tsunami kann den Pazifik in weniger als einem Tag durchqueren.',
    },
    {
      q: 'Was sind die Warnzeichen eines Tsunamis?',
      a: 'Starke oder lange Erschütterungen an der Küste, ein plötzlich weit zurückweichendes Meer oder ein lautes Tosen vom Ozean. Jedes dieser Zeichen heißt: sofort auf höheres Gelände oder landeinwärts, ohne auf eine offizielle Warnung zu warten.',
    },
  ],
};

const fr: TsunamiMessages = {
  path: '/fr/tsunamis',
  home: 'Accueil',
  crumb: 'Tsunamis',
  metaTitle: 'Alerte tsunami en cours : alertes américaines et bulletins',
  description:
    'Les alertes au tsunami en vigueur, si les forts séismes de la semaine ont causé un tsunami, le centre d’alerte de chaque côte, et les tsunamis récents et meurtriers.',
  title: 'Tsunamis',
  lede: 'Les alertes au tsunami en vigueur sur les côtes américaines, si les forts séismes de la semaine ont provoqué un tsunami, le centre d’alerte officiel de chaque côte et les archives de la NOAA sur les tsunamis récents et meurtriers.',
  naturalHeading: 'Les signes naturels passent avant tout. N’attendez pas une alerte officielle.',
  natural:
    'Au bord de la mer, si vous ressentez une secousse forte ou longue, si la mer se retire anormalement loin ou si vous entendez un grondement fort venant de l’océan, gagnez immédiatement un point haut ou l’intérieur des terres, à pied si possible. Ne revenez pas avant que les autorités l’autorisent : un tsunami est une série de vagues, et la première n’est souvent pas la plus grosse. Cette page peut avoir du retard sur les alertes officielles ; les alertes d’urgence, les sirènes, la radio et les autorités locales passent en premier.',
  levelLabel: {
    warning: 'Alerte au tsunami',
    advisory: 'Avis de tsunami',
    watch: 'Veille tsunami',
    threat: 'Message de menace de tsunami',
    information: 'Bulletin d’information',
    cancellation: 'Levée',
    other: 'Bulletin',
  },
  levelIn: {
    warning: 'une alerte au tsunami',
    advisory: 'un avis de tsunami',
    watch: 'une veille tsunami',
    threat: 'un message de menace de tsunami',
    information: 'un bulletin d’information (pas de menace de tsunami, ou menace seulement pour une autre zone)',
    cancellation: 'une levée d’alerte',
    other: 'un bulletin',
  },
  events: { 'Tsunami Warning': 'Alerte au tsunami', 'Tsunami Advisory': 'Avis de tsunami', 'Tsunami Watch': 'Veille tsunami' },
  magnitude: (m) => `Magnitude préliminaire du séisme : ${m}. `,
  issued: (d, a) => `Émis le ${d} (${a}).`,
  fullBulletin: 'Bulletin complet (en anglais)',
  newTab: '(s’ouvre dans un nouvel onglet)',
  usHeading: 'En vigueur sur les côtes américaines',
  loadingUs: 'Chargement des alertes au tsunami américaines…',
  usUnavailable: 'Les alertes américaines sont indisponibles',
  errorText: 'Les données n’ont pas pu être chargées. Réessayez dans quelques minutes.',
  noneUs: 'Aucune alerte, aucun avis ni aucune veille tsunami n’est en vigueur sur les côtes américaines.',
  until: (d) => `, jusqu’au ${d}`,
  fromNws: 'Du service météorologique national des États-Unis (NWS), vérifié toutes les 2 minutes tant que la page est ouverte. Les noms des zones sont ceux du NWS.',
  latestHeading: 'Derniers bulletins',
  loadingBulletins: 'Chargement des bulletins…',
  bulletinsUnavailable: 'Les bulletins sont indisponibles',
  bulletinsSource: 'Centres d’alerte aux tsunamis des États-Unis (copiés toutes les 5 minutes)',
  englishNote: 'Les bulletins sont publiés en anglais ; la région et les remarques sont reprises telles que chaque centre les émet.',
  centresNote:
    'Le National Tsunami Warning Center (Palmer, Alaska) couvre les États-Unis continentaux, l’Alaska et le Canada ; le Pacific Tsunami Warning Center (Honolulu) couvre Hawaï, les territoires américains du Pacifique, Porto Rico et les îles Vierges, et conseille d’autres pays. Chaque flux contient son bulletin le plus récent. Voir aussi les ',
  quakesLink: { text: 'séismes du jour dans le monde', to: '/fr/seismes' },
  checkHeading: 'Les forts séismes de la semaine ont-ils causé un tsunami ?',
  checkIntro:
    'Chaque séisme de magnitude 6,5 ou plus des 7 derniers jours, avec ce qu’en ont dit les centres d’alerte américains et si la NOAA a enregistré un tsunami.',
  loadingQuakes: 'Chargement des séismes de la semaine…',
  quakesFailed: 'Les séismes de la semaine n’ont pas pu être chargés. Ils figurent aussi sur la page des ',
  noQuakes: 'Aucun séisme de magnitude 6,5 ou plus ces 7 derniers jours.',
  deep: (km) => `, à ${km} km de profondeur`,
  undersea: ', sous la mer',
  onLand: ', à terre ou près de la côte',
  issuedBy: (c, w) => `${c} a émis ${w}.`,
  readIt: 'Le lire (en anglais)',
  noBulletin:
    'Aucun bulletin des centres d’alerte américains des heures suivantes n’est disponible ici. Les centres ne gardent que leur dernier bulletin : consultez l’organisme national de cette côte (ci-dessous).',
  recorded: (w, d) => `La NOAA a enregistré un tsunami : vague maximale de ${w}${d ? `, ${d} morts` : ''}.`,
  noaaRecord: 'Fiche de la NOAA (en anglais)',
  flagNote:
    '« Sous la mer » correspond à l’indicateur tsunami de l’USGS : le séisme a eu lieu dans une zone océanique et était assez fort pour que les centres d’alerte l’évaluent. Cela ne veut pas dire qu’un tsunami a eu lieu. La NOAA ajoute les tsunamis confirmés après vérification, souvent plusieurs jours plus tard.',
  centresHeading: 'Le centre d’alerte officiel de votre côte',
  centresIntro: 'Les alertes pour les autres côtes viennent des organismes nationaux. Ce sont eux qu’il faut suivre.',
  centres: [
    { where: 'Japon', who: 'Japan Meteorological Agency (Agence météorologique du Japon)' },
    { where: 'Indonésie', who: 'BMKG (Agence de météorologie, de climatologie et de géophysique)' },
    { where: 'Philippines', who: 'PHIVOLCS' },
    { where: 'Australie', who: 'Joint Australian Tsunami Warning Centre (Bureau of Meteorology)' },
    { where: 'Nouvelle-Zélande', who: 'National Emergency Management Agency' },
    { where: 'Inde et océan Indien', who: 'INCOIS (Centre indien d’alerte précoce aux tsunamis)' },
    { where: 'Chili', who: 'SHOA (Service hydrographique et océanographique de la Marine)' },
    { where: 'États-Unis, Canada et Caraïbes', who: 'Centres d’alerte aux tsunamis des États-Unis' },
  ],
  recentHeading: 'Tsunamis récents dans le monde',
  recentSummary: (n, from, d) =>
    `La NOAA a enregistré ${n} tsunamis depuis le début de ${from ?? 'la période'}. ${d === 0 ? 'Aucun n’a fait de victimes.' : d === 1 ? 'Un seul a fait des victimes.' : `${d} ont fait des victimes.`} La plupart sont petits : quelques centimètres sur les marégraphes.`,
  highest: (w, p, d) => ` La plus haute vague a atteint ${w} : ${p}, ${d}.`,
  recentCaption: 'Tsunamis enregistrés par la NOAA ces dernières années, des plus récents aux plus anciens',
  historySource: 'Base de données historique mondiale des tsunamis de la NOAA (NCEI)',
  deadliestHeading: 'Les tsunamis les plus meurtriers depuis 1900',
  deadliestIntro:
    'Chaque tsunami depuis 1900 ayant tué 1 000 personnes ou plus, en comptant les morts dues aux vagues et non au séisme. Le tsunami de l’océan Indien de 2004 figure sous l’Indonésie, où il a commencé ; ses victimes se répartissent sur 14 pays.',
  deadliestCaption: 'Tsunamis depuis 1900 ayant fait 1 000 morts ou plus',
  recordSource:
    'Source : NOAA National Centers for Environmental Information, Global Historical Tsunami Database (doi:10.7289/V5PN93H7).',
  loadingRecords: 'Chargement des archives des tsunamis de la NOAA…',
  cols: { date: 'Date', where: 'Lieu', cause: 'Cause', wave: 'Vague maximale', deaths: 'Morts', deathsAny: 'Morts éventuels' },
  noneReported: 'aucun signalé',
  scrollable: (c) => `${c}, défilant`,
  causes: {
    'Unknown cause': 'Cause inconnue',
    Earthquake: 'Séisme',
    'Possible earthquake': 'Séisme possible',
    'Earthquake and landslide': 'Séisme et glissement de terrain',
    'Volcano and earthquake': 'Volcan et séisme',
    'Volcano, earthquake and landslide': 'Volcan, séisme et glissement de terrain',
    Volcano: 'Volcan',
    'Volcano and landslide': 'Volcan et glissement de terrain',
    Landslide: 'Glissement de terrain',
    'Weather (meteotsunami)': 'Météo (météotsunami)',
    Explosion: 'Explosion',
    'Astronomical tide': 'Marée astronomique',
  },
  notMeasured: 'non mesurée',
  wave: (m, num) => (m < 1 ? `${Math.round(m * 100)} cm` : `${m < 10 ? num(m, 1) : Math.round(m)} m`),
  diagramTitle: 'Comment un tsunami grandit en approchant de la côte',
  diagramDesc:
    'Au-dessus de l’océan profond, à environ 4 000 mètres, un tsunami file à environ 700 km/h mais mesure moins d’un mètre de haut. Au-dessus de 200 mètres d’eau, il ralentit à environ 160 km/h et grandit jusqu’à quelques mètres. Au rivage, il ralentit à 30 à 50 km/h et peut dépasser 10 mètres.',
  towards: 'Vers la côte',
  stages: [
    { depth: '4 000 m de fond', speed: 'environ 700 km/h', height: 'moins de 1 m de haut' },
    { depth: '200 m de fond', speed: 'environ 160 km/h', height: 'quelques mètres' },
    { depth: 'au rivage', speed: '30–50 km/h', height: 'peut dépasser 10 m' },
  ],
  diagramCaption:
    'Pas à l’échelle. La vitesse d’un tsunami ne dépend que de la profondeur de l’eau : il ralentit près des terres et son énergie s’accumule en une vague bien plus haute.',
  howHeading: 'Pourquoi une petite vague au large devient énorme sur la côte',
  meansHeading: 'Ce que signifient les alertes',
  means: [
    { term: 'Alerte (warning)', text: 'Un tsunami dangereux avec des inondations étendues est attendu ou possible. Gagnez maintenant un point haut ou l’intérieur des terres.' },
    {
      term: 'Avis (advisory)',
      text: 'De forts courants et des vagues sont attendus, dangereux pour toute personne dans l’eau ou à proximité. Sortez de l’eau et éloignez-vous des plages et des ports.',
    },
    { term: 'Veille (watch)', text: 'Un séisme lointain a peut-être provoqué un tsunami qui pourrait atteindre la zone. Restez attentif et prêt à agir.' },
    {
      term: 'Bulletin d’information (information statement)',
      text: 'Un séisme a eu lieu, mais il n’y a pas de menace de tsunami, ou la menace concerne une autre partie de l’océan.',
    },
  ],
  placesNote: 'Les noms de lieux et de pays sont ceux que donne la NOAA.',
  faq: [
    {
      q: 'Qu’est-ce qui provoque un tsunami ?',
      a: 'La plupart des tsunamis sont dus à de forts séismes sous-marins qui soulèvent ou abaissent le fond de la mer, en général de magnitude 7,5 ou plus et peu profonds. Les glissements de terrain, les éruptions volcaniques et, rarement, les chutes de météorites peuvent aussi en provoquer. Un tsunami est une série de vagues, pas une seule, et elles peuvent continuer d’arriver pendant des heures.',
    },
    {
      q: 'À quelle vitesse se déplace un tsunami ?',
      a: 'Au-dessus de l’océan profond, presque aussi vite qu’un avion de ligne, 700 à 800 km/h, avec une vague trop basse pour être remarquée depuis un bateau. Près de la côte, il ralentit et s’accumule, c’est pourquoi il devient si haut. Un tsunami peut traverser le Pacifique en moins d’une journée.',
    },
    {
      q: 'Quels sont les signes annonciateurs d’un tsunami ?',
      a: 'Une secousse forte ou longue sur la côte, la mer qui se retire soudain très loin ou un grondement fort venant de l’océan. Chacun de ces signes veut dire : gagner immédiatement un point haut ou l’intérieur des terres, sans attendre d’alerte officielle.',
    },
  ],
};

export const TSUNAMI_MESSAGES: Record<Locale, TsunamiMessages> = { en, es, pt, de, fr };

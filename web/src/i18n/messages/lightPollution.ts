/** Light pollution near me (/light-pollution and twins). */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';
import { formats } from '../format';

type SkyClass = 'Very dark' | 'Rural' | 'Suburban' | 'Bright suburb or town' | 'City';
const POINTS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'] as const;

export interface LightPollutionMessages {
  path: string;
  metaTitle: string;
  description: string;
  crumb: string;
  title: string;
  lede: string;
  /** The sky class from its English label (as the night-lights reading gives it). */
  cls: (en: SkyClass | string, fallback: { label: string; bortle: string; advice: string }) => { label: string; bortle: string; advice: string };
  summary: (label: string, bortle: string) => string;
  readError: string;
  measuring: string;
  roughNote: (place: string) => string;
  darkHeading: string;
  searching: (place: string) => string;
  searchError: string;
  rural: [string, string];
  veryDark: [string, string];
  already: string;
  /** "about 40 km (25 miles) to the northeast". */
  away: (km: number, direction: string) => string;
  seeSpot: string;
  newTab: string;
  none: (km: number) => string;
  straightNote: string;
  loadingMap: string;
  markerRural: string;
  markerVeryDark: string;
  mapLabel: (place: string, marked: boolean) => string;
  legend: (place: string, marked: boolean) => string;
  bortleHeading: string;
  bortleIntro: string;
  bortleRegion: string;
  bortleCaption: string;
  bortleCols: { cls: string; sky: string; see: string };
  bortle: { cls: string; name: string; see: string }[];
  tipsHeading: string;
  tips1: string;
  tips2: string;
  credit: string;
  faq: Faq[];
}

const enDist = (km: number) => {
  if (km < 3) return 'right where you are';
  const step = km < 50 ? 5 : 10;
  const k = Math.max(step, Math.round(km / step) * step);
  return `about ${k} km (${Math.max(5, Math.round((k * 0.6214) / 5) * 5)} miles)`;
};
/** The distance rounded as the English page rounds it, in km. */
const roundKm = (km: number) => {
  const step = km < 50 ? 5 : 10;
  return Math.max(step, Math.round(km / step) * step);
};

const en: LightPollutionMessages = {
  path: '/light-pollution',
  metaTitle: 'Light pollution near me: how dark is my sky?',
  description:
    'How much light pollution there is where you are, from NASA\u2019s night images, and how far to the nearest rural and truly dark sky, with the direction.',
  crumb: 'Light pollution',
  title: 'How dark is my sky?',
  lede: 'How much light pollution there is where you are, seen from space by NASA’s Black Marble images, and how far you need to go for a rural or truly dark sky.',
  cls: (_l, fb) => fb,
  summary: (l, b) => `${l} sky, ${b}`,
  readError: 'Could not read the night-lights images',
  measuring: 'Measuring night lights…',
  roughNote: (p) =>
    `A rough estimate from light seen from space within about a mile of ${p}; the sky overhead also depends on glow from cities over the horizon.`,
  darkHeading: 'Nearest darker skies',
  searching: (p) => `Searching the night-lights images around ${p}…`,
  searchError: 'The night-lights images didn’t load, so the search couldn’t run. Try again later or use the map below.',
  rural: ['Rural sky', 'about Bortle 3 to 4: the Milky Way is visible'],
  veryDark: ['Very dark sky', 'about Bortle 1 to 3: the Milky Way shows detail'],
  already: 'You’re already under one.',
  away: (km, d) => `${enDist(km)} to the ${d}`,
  seeSpot: 'See that spot on OpenStreetMap',
  newTab: ' (opens in a new tab)',
  none: (km) => `None within about ${Math.round(km / 10) * 10} km on land.`,
  straightNote:
    'Straight-line distance to the nearest point on land where the light within about 5 km is low enough, from 2016 satellite images. Check the spot before you go: it may be private land, a lake or have no road, and new lighting since 2016 won’t show. Pick a place a little farther in the same direction, away from any town’s glow.',
  loadingMap: 'Loading the map…',
  markerRural: 'Nearest rural sky',
  markerVeryDark: 'Nearest very dark sky',
  mapLabel: (p, marked) => `Night lights around ${p} seen from space${marked ? ', with the nearest darker skies marked' : ''}`,
  legend: (p, marked) =>
    `Bright yellow and white: cities and towns. Black: little or no artificial light. Red pin: ${p}${marked ? '; yellow pin: nearest rural sky; green pin: nearest very dark sky' : ''}.`,
  bortleHeading: 'What you can see under each kind of sky',
  bortleIntro: 'The Bortle scale rates the night sky from 1 (pristine) to 9 (inner city) by what the eye can see.',
  bortleRegion: 'Bortle scale, scrollable',
  bortleCaption: 'Bortle classes and what you can see',
  bortleCols: { cls: 'Bortle class', sky: 'Sky', see: 'What you can see' },
  bortle: [
    { cls: '1–2', name: 'Excellent, truly dark', see: 'The Milky Way casts shadows; the zodiacal light is obvious; thousands of stars.' },
    { cls: '3', name: 'Rural', see: 'The Milky Way is detailed; some glow low on the horizon from distant towns.' },
    { cls: '4', name: 'Rural to suburban edge', see: 'The Milky Way is clear overhead but washed out near the horizon; towns glow in several directions.' },
    { cls: '5', name: 'Suburban', see: 'The Milky Way is faint and only overhead; the sky is grey near the horizon.' },
    { cls: '6–7', name: 'Bright suburb, town', see: 'No Milky Way; the sky glows grey or orange; a few hundred stars at most.' },
    { cls: '8–9', name: 'City', see: 'Only the Moon, planets and a few dozen bright stars; you could read a newspaper by the sky.' },
  ],
  tipsHeading: 'Getting the most from a dark sky',
  tips1:
    'Light pollution hides the Milky Way from about 80% of people in North America and Europe. Distance matters most, but so does timing: go when the Moon is down, and give your eyes 20 to 30 minutes in the dark without looking at a phone screen. Use a red light if you need one.',
  tips2:
    'Plan a night out with the [stargazing forecast](/stargazing-forecast), the [Milky Way calendar](/milky-way-calendar) and the [Moon phase today](/moon-phase-today).',
  credit:
    'Imagery: NASA Black Marble 2016 (VIIRS Day/Night Band), via NASA GIBS. Land outline: Natural Earth. Brightness classes are approximate and not a measurement of sky brightness.',
  faq: [],
};

function local(
  l: Exclude<Locale, 'en'>,
  classes: Record<SkyClass, { label: string; bortle: string; advice: string }>,
  toward: string[],
  about: (km: string) => string,
) {
  const f = formats(l);
  return {
    cls: (e: string, fb: { label: string; bortle: string; advice: string }) => classes[e as SkyClass] ?? fb,
    away: (km: number, d: string) => `${about(f.int(roundKm(km)))} ${toward[POINTS.indexOf(d as (typeof POINTS)[number])] ?? d}`,
    none: (km: number) => f.int(Math.round(km / 10) * 10),
  };
}

const es: LightPollutionMessages = (() => {
  const x = local(
    'es',
    {
      'Very dark': { label: 'muy oscuro', bortle: 'alrededor de Bortle 1 a 3', advice: 'La Vía Láctea debería verse con detalle; es uno de los mejores cielos que quedan.' },
      Rural: { label: 'rural', bortle: 'alrededor de Bortle 3 a 4', advice: 'La Vía Láctea se ve; hay algo de resplandor de pueblos en el horizonte.' },
      Suburban: { label: 'periurbano', bortle: 'alrededor de Bortle 5 a 6', advice: 'La Vía Láctea se ve débil o no se ve; las estrellas brillantes y los planetas, sin problema.' },
      'Bright suburb or town': { label: 'de barrio o pueblo iluminado', bortle: 'alrededor de Bortle 7', advice: 'Solo se ven las estrellas más brillantes; aléjate del pueblo para tener cielo oscuro.' },
      City: { label: 'de ciudad', bortle: 'alrededor de Bortle 8 a 9', advice: 'Solo se ven la Luna, los planetas y unas pocas decenas de estrellas.' },
    },
    ['al norte', 'al noreste', 'al este', 'al sureste', 'al sur', 'al suroeste', 'al oeste', 'al noroeste'],
    (k) => `a unos ${k} km`,
  );
  return {
    path: '/es/contaminacion-luminica',
    metaTitle: 'Contaminación lumínica cerca de mí: ¿qué tan oscuro es mi cielo?',
    description:
      'Cuánta contaminación lumínica hay donde estás, según las imágenes nocturnas de la NASA, y a qué distancia y en qué dirección está el cielo oscuro más cercano.',
    crumb: 'Contaminación lumínica',
    title: '¿Qué tan oscuro es mi cielo?',
    lede: 'Cuánta contaminación lumínica hay donde estás, vista desde el espacio en las imágenes Black Marble de la NASA, y cuánto tienes que alejarte para encontrar un cielo rural o de verdad oscuro.',
    cls: x.cls,
    summary: (l, b) => `Cielo ${l}, ${b}`,
    readError: 'No se pudieron leer las imágenes de luces nocturnas',
    measuring: 'Midiendo las luces nocturnas…',
    roughNote: (p) =>
      `Una estimación aproximada a partir de la luz vista desde el espacio en un radio de un kilómetro y medio alrededor de ${p}; el cielo sobre tu cabeza también depende del resplandor de ciudades al otro lado del horizonte.`,
    darkHeading: 'Los cielos más oscuros cerca de ti',
    searching: (p) => `Buscando en las imágenes de luces nocturnas alrededor de ${p}…`,
    searchError: 'Las imágenes de luces nocturnas no se cargaron, así que no se pudo hacer la búsqueda. Inténtalo más tarde o usa el mapa de abajo.',
    rural: ['Cielo rural', 'alrededor de Bortle 3 a 4: la Vía Láctea se ve'],
    veryDark: ['Cielo muy oscuro', 'alrededor de Bortle 1 a 3: la Vía Láctea se ve con detalle'],
    already: 'Ya estás bajo uno.',
    away: x.away,
    seeSpot: 'Ver ese punto en OpenStreetMap',
    newTab: ' (se abre en una pestaña nueva)',
    none: (km) => `Ninguno en tierra a menos de unos ${x.none(km)} km.`,
    straightNote:
      'Distancia en línea recta hasta el punto de tierra más cercano donde la luz en unos 5 km a la redonda es lo bastante baja, según imágenes de satélite de 2016. Revisa el lugar antes de ir: puede ser un terreno privado, un lago o no tener camino, y no aparece la iluminación nueva desde 2016. Elige un sitio algo más lejos en la misma dirección, lejos del resplandor de cualquier pueblo.',
    loadingMap: 'Cargando el mapa…',
    markerRural: 'Cielo rural más cercano',
    markerVeryDark: 'Cielo muy oscuro más cercano',
    mapLabel: (p, marked) => `Luces nocturnas alrededor de ${p} vistas desde el espacio${marked ? ', con los cielos más oscuros cercanos marcados' : ''}`,
    legend: (p, marked) =>
      `Amarillo intenso y blanco: ciudades y pueblos. Negro: poca o ninguna luz artificial. Marcador rojo: ${p}${marked ? '; marcador amarillo: cielo rural más cercano; marcador verde: cielo muy oscuro más cercano' : ''}.`,
    bortleHeading: 'Lo que se ve bajo cada tipo de cielo',
    bortleIntro: 'La escala de Bortle clasifica el cielo nocturno del 1 (impecable) al 9 (centro de una ciudad) según lo que se ve a simple vista.',
    bortleRegion: 'Escala de Bortle, desplazable',
    bortleCaption: 'Clases de Bortle y lo que se puede ver',
    bortleCols: { cls: 'Clase de Bortle', sky: 'Cielo', see: 'Lo que se ve' },
    bortle: [
      { cls: '1–2', name: 'Excelente, de verdad oscuro', see: 'La Vía Láctea proyecta sombras; la luz zodiacal es evidente; miles de estrellas.' },
      { cls: '3', name: 'Rural', see: 'La Vía Láctea se ve con detalle; algo de resplandor bajo en el horizonte por pueblos lejanos.' },
      { cls: '4', name: 'Transición entre rural y periurbano', see: 'La Vía Láctea se ve clara en lo alto, pero desvaída cerca del horizonte; los pueblos brillan en varias direcciones.' },
      { cls: '5', name: 'Periurbano', see: 'La Vía Láctea es débil y solo se ve en lo alto; el cielo es gris cerca del horizonte.' },
      { cls: '6–7', name: 'Barrio iluminado, pueblo', see: 'No hay Vía Láctea; el cielo brilla gris o naranja; unos cientos de estrellas como mucho.' },
      { cls: '8–9', name: 'Ciudad', see: 'Solo la Luna, los planetas y unas pocas decenas de estrellas brillantes; se podría leer un periódico con la luz del cielo.' },
    ],
    tipsHeading: 'Cómo aprovechar un cielo oscuro',
    tips1:
      'La contaminación lumínica oculta la Vía Láctea a cerca del 80 % de la gente en Norteamérica y Europa. Lo que más importa es la distancia, pero también el momento: ve cuando la Luna esté puesta y deja que tus ojos pasen de 20 a 30 minutos a oscuras sin mirar la pantalla del móvil. Si necesitas luz, usa una roja.',
    tips2:
      'Planifica la noche con el [pronóstico para observar el cielo (en inglés)](/stargazing-forecast), el [calendario de la Vía Láctea](/es/calendario-via-lactea) y la [fase lunar de hoy](/es/fase-lunar-hoy).',
    credit:
      'Imágenes: NASA Black Marble 2016 (banda día/noche de VIIRS), a través de NASA GIBS. Contorno de la tierra: Natural Earth. Las clases de brillo son aproximadas y no son una medición del brillo del cielo.',
    faq: [
      {
        q: '¿Qué es la escala de Bortle?',
        a: 'Una escala del 1 al 9 de lo oscuro que es el cielo nocturno según lo que se ve: el 1 es un cielo impecable donde la Vía Láctea proyecta sombras; el 9 es el centro de una ciudad, donde solo se ven las estrellas más brillantes. La tabla de arriba describe cada clase.',
      },
      {
        q: '¿Cuánto hay que alejarse para ver la Vía Láctea?',
        a: 'Desde una ciudad grande, a menudo de 50 a 100 km, lejos del resplandor de otros pueblos. La sección «Los cielos más oscuros cerca de ti» busca el cielo rural y el cielo muy oscuro más cercanos a tu lugar.',
      },
    ],
  };
})();

const pt: LightPollutionMessages = (() => {
  const x = local(
    'pt',
    {
      'Very dark': { label: 'muito escuro', bortle: 'por volta de Bortle 1 a 3', advice: 'A Via Láctea deve mostrar detalhes; é um dos melhores tipos de céu que restam.' },
      Rural: { label: 'rural', bortle: 'por volta de Bortle 3 a 4', advice: 'A Via Láctea aparece; há um pouco de brilho de cidades no horizonte.' },
      Suburban: { label: 'De subúrbio', bortle: 'por volta de Bortle 5 a 6', advice: 'A Via Láctea fica fraca ou invisível; estrelas brilhantes e planetas aparecem bem.' },
      'Bright suburb or town': { label: 'De bairro ou cidade iluminada', bortle: 'por volta de Bortle 7', advice: 'Só as estrelas mais brilhantes aparecem; saia da cidade para ter céu escuro.' },
      City: { label: 'De cidade grande', bortle: 'por volta de Bortle 8 a 9', advice: 'Só aparecem a Lua, os planetas e algumas dezenas de estrelas.' },
    },
    ['ao norte', 'a nordeste', 'a leste', 'a sudeste', 'ao sul', 'a sudoeste', 'a oeste', 'a noroeste'],
    (k) => `cerca de ${k} km`,
  );
  return {
    path: '/pt/poluicao-luminosa',
    metaTitle: 'Poluição luminosa perto de mim: o quanto meu céu é escuro?',
    description:
      'Quanta poluição luminosa há onde você está, pelas imagens noturnas da NASA, e a que distância e em que direção fica o céu rural e o céu escuro mais próximo.',
    crumb: 'Poluição luminosa',
    title: 'O quanto o meu céu é escuro?',
    lede: 'Quanta poluição luminosa há onde você está, vista do espaço nas imagens Black Marble da NASA, e até onde você precisa ir para ter um céu rural ou realmente escuro.',
    cls: x.cls,
    summary: (l, b) => `Céu ${l}, ${b}`,
    readError: 'Não foi possível ler as imagens de luzes noturnas',
    measuring: 'Medindo as luzes noturnas…',
    roughNote: (p) =>
      `Uma estimativa aproximada a partir da luz vista do espaço num raio de cerca de um quilômetro e meio (${p}); o céu acima de você também depende do brilho de cidades além do horizonte.`,
    darkHeading: 'Os céus mais escuros por perto',
    searching: (p) => `Procurando nas imagens de luzes noturnas ao redor (${p})…`,
    searchError: 'As imagens de luzes noturnas não carregaram, então a busca não pôde ser feita. Tente mais tarde ou use o mapa abaixo.',
    rural: ['Céu rural', 'por volta de Bortle 3 a 4: a Via Láctea aparece'],
    veryDark: ['Céu muito escuro', 'por volta de Bortle 1 a 3: a Via Láctea mostra detalhes'],
    already: 'Você já está debaixo de um.',
    away: x.away,
    seeSpot: 'Ver esse ponto no OpenStreetMap',
    newTab: ' (abre em uma nova aba)',
    none: (km) => `Nenhum em terra num raio de cerca de ${x.none(km)} km.`,
    straightNote:
      'Distância em linha reta até o ponto em terra mais próximo onde a luz num raio de cerca de 5 km é baixa o suficiente, por imagens de satélite de 2016. Confira o lugar antes de ir: pode ser terreno particular, um lago ou não ter estrada, e a iluminação nova depois de 2016 não aparece. Escolha um lugar um pouco mais longe na mesma direção, longe do brilho de qualquer cidade.',
    loadingMap: 'Carregando o mapa…',
    markerRural: 'Céu rural mais próximo',
    markerVeryDark: 'Céu muito escuro mais próximo',
    mapLabel: (p, marked) => `Luzes noturnas vistas do espaço ao redor do local (${p})${marked ? ', com os céus mais escuros por perto marcados' : ''}`,
    legend: (p, marked) =>
      `Amarelo forte e branco: cidades. Preto: pouca ou nenhuma luz artificial. Marcador vermelho: ${p}${marked ? '; marcador amarelo: céu rural mais próximo; marcador verde: céu muito escuro mais próximo' : ''}.`,
    bortleHeading: 'O que dá para ver em cada tipo de céu',
    bortleIntro: 'A escala de Bortle classifica o céu noturno de 1 (intocado) a 9 (centro de cidade) pelo que se vê a olho nu.',
    bortleRegion: 'Escala de Bortle, rolável',
    bortleCaption: 'Classes de Bortle e o que dá para ver',
    bortleCols: { cls: 'Classe de Bortle', sky: 'Céu', see: 'O que dá para ver' },
    bortle: [
      { cls: '1–2', name: 'Excelente, realmente escuro', see: 'A Via Láctea projeta sombras; a luz zodiacal é evidente; milhares de estrelas.' },
      { cls: '3', name: 'Rural', see: 'A Via Láctea mostra detalhes; um pouco de brilho baixo no horizonte vindo de cidades distantes.' },
      { cls: '4', name: 'Entre o rural e o subúrbio', see: 'A Via Láctea é nítida no alto, mas apagada perto do horizonte; cidades brilham em várias direções.' },
      { cls: '5', name: 'Subúrbio', see: 'A Via Láctea é fraca e só aparece no alto; o céu é cinzento perto do horizonte.' },
      { cls: '6–7', name: 'Bairro iluminado, cidade pequena', see: 'Sem Via Láctea; o céu brilha cinza ou alaranjado; no máximo algumas centenas de estrelas.' },
      { cls: '8–9', name: 'Cidade grande', see: 'Só a Lua, os planetas e algumas dezenas de estrelas brilhantes; dá para ler um jornal com a luz do céu.' },
    ],
    tipsHeading: 'Como aproveitar um céu escuro',
    tips1:
      'A poluição luminosa esconde a Via Láctea de cerca de 80% das pessoas na América do Norte e na Europa. A distância é o que mais conta, mas o momento também: vá quando a Lua estiver abaixo do horizonte e dê aos olhos de 20 a 30 minutos no escuro sem olhar a tela do celular. Se precisar de luz, use uma vermelha.',
    tips2:
      'Planeje a noite com a [previsão para observar o céu (em inglês)](/stargazing-forecast), o [calendário da Via Láctea](/pt/calendario-via-lactea) e a [fase da Lua hoje](/pt/fase-da-lua-hoje).',
    credit:
      'Imagens: NASA Black Marble 2016 (banda dia/noite do VIIRS), via NASA GIBS. Contorno dos continentes: Natural Earth. As classes de brilho são aproximadas e não são uma medição do brilho do céu.',
    faq: [
      {
        q: 'O que é a escala de Bortle?',
        a: 'Uma escala de 1 a 9 para o quanto o céu noturno é escuro, pelo que se consegue ver: 1 é um céu intocado, onde a Via Láctea projeta sombras; 9 é o centro de uma cidade, onde só as estrelas mais brilhantes aparecem. A tabela acima descreve cada classe.',
      },
      {
        q: 'Quanto preciso viajar para ver a Via Láctea?',
        a: 'Saindo de uma cidade grande, muitas vezes de 50 a 100 km, longe do brilho de outras cidades. A seção “Os céus mais escuros por perto” encontra o céu rural e o céu muito escuro mais próximos do seu lugar.',
      },
    ],
  };
})();

const de: LightPollutionMessages = (() => {
  const x = local(
    'de',
    {
      'Very dark': { label: 'Sehr dunkler Himmel', bortle: 'etwa Bortle 1 bis 3', advice: 'Die Milchstraße sollte Strukturen zeigen; einer der besten Himmel, die es noch gibt.' },
      Rural: { label: 'Ländlicher Himmel', bortle: 'etwa Bortle 3 bis 4', advice: 'Die Milchstraße ist zu sehen; am Horizont etwas Lichtschein von Orten.' },
      Suburban: { label: 'Vorstadthimmel', bortle: 'etwa Bortle 5 bis 6', advice: 'Die Milchstraße ist schwach oder unsichtbar; helle Sterne und Planeten sind gut zu sehen.' },
      'Bright suburb or town': { label: 'Himmel über einem hellen Vorort oder einer Kleinstadt', bortle: 'etwa Bortle 7', advice: 'Nur die helleren Sterne sind zu sehen; fahren Sie für einen dunklen Himmel aus dem Ort hinaus.' },
      City: { label: 'Großstadthimmel', bortle: 'etwa Bortle 8 bis 9', advice: 'Nur Mond, Planeten und ein paar Dutzend Sterne sind zu sehen.' },
    },
    ['nach Norden', 'nach Nordosten', 'nach Osten', 'nach Südosten', 'nach Süden', 'nach Südwesten', 'nach Westen', 'nach Nordwesten'],
    (k) => `etwa ${k} km`,
  );
  return {
    path: '/de/lichtverschmutzung',
    metaTitle: 'Lichtverschmutzung bei mir: Wie dunkel ist mein Himmel?',
    description:
      'Wie stark die Lichtverschmutzung an Ihrem Ort ist, nach den Nachtbildern der NASA, und wie weit und in welcher Richtung der nächste dunkle Himmel liegt.',
    crumb: 'Lichtverschmutzung',
    title: 'Wie dunkel ist mein Himmel?',
    lede: 'Wie stark die Lichtverschmutzung an Ihrem Ort ist, aus dem All gesehen auf den Black-Marble-Bildern der NASA, und wie weit Sie fahren müssen, um einen ländlichen oder wirklich dunklen Himmel zu finden.',
    cls: x.cls,
    summary: (l, b) => `${l}, ${b}`,
    readError: 'Die Nachtlichtbilder konnten nicht gelesen werden',
    measuring: 'Nachtlichter werden gemessen …',
    roughNote: (p) =>
      `Eine grobe Schätzung aus dem Licht, das im Umkreis von etwa anderthalb Kilometern um ${p} aus dem All zu sehen ist; der Himmel über Ihnen hängt auch vom Lichtschein von Städten hinter dem Horizont ab.`,
    darkHeading: 'Die nächsten dunkleren Himmel',
    searching: (p) => `Die Nachtlichtbilder rund um ${p} werden durchsucht …`,
    searchError: 'Die Nachtlichtbilder wurden nicht geladen, deshalb konnte die Suche nicht laufen. Versuchen Sie es später noch einmal oder nutzen Sie die Karte unten.',
    rural: ['Ländlicher Himmel', 'etwa Bortle 3 bis 4: Die Milchstraße ist zu sehen'],
    veryDark: ['Sehr dunkler Himmel', 'etwa Bortle 1 bis 3: Die Milchstraße zeigt Strukturen'],
    already: 'Sie sind schon unter einem.',
    away: x.away,
    seeSpot: 'Diesen Punkt auf OpenStreetMap ansehen',
    newTab: ' (öffnet in einem neuen Tab)',
    none: (km) => `Keiner im Umkreis von etwa ${x.none(km)} km an Land.`,
    straightNote:
      'Luftlinie bis zum nächsten Punkt an Land, an dem das Licht im Umkreis von etwa 5 km niedrig genug ist, nach Satellitenbildern von 2016. Prüfen Sie den Ort, bevor Sie losfahren: Er kann Privatgrund oder ein See sein oder keine Straße haben, und neue Beleuchtung seit 2016 fehlt. Wählen Sie einen Ort etwas weiter in derselben Richtung, weg vom Lichtschein jeder Ortschaft.',
    loadingMap: 'Die Karte wird geladen …',
    markerRural: 'Nächster ländlicher Himmel',
    markerVeryDark: 'Nächster sehr dunkler Himmel',
    mapLabel: (p, marked) => `Nachtlichter rund um ${p} aus dem All gesehen${marked ? ', mit den nächsten dunkleren Himmeln markiert' : ''}`,
    legend: (p, marked) =>
      `Hellgelb und weiß: Städte und Orte. Schwarz: wenig oder kein künstliches Licht. Rote Markierung: ${p}${marked ? '; gelbe Markierung: nächster ländlicher Himmel; grüne Markierung: nächster sehr dunkler Himmel' : ''}.`,
    bortleHeading: 'Was man unter welchem Himmel sieht',
    bortleIntro: 'Die Bortle-Skala bewertet den Nachthimmel von 1 (unberührt) bis 9 (Innenstadt) danach, was das Auge sehen kann.',
    bortleRegion: 'Bortle-Skala, scrollbar',
    bortleCaption: 'Bortle-Klassen und was man sieht',
    bortleCols: { cls: 'Bortle-Klasse', sky: 'Himmel', see: 'Was man sieht' },
    bortle: [
      { cls: '1–2', name: 'Hervorragend, wirklich dunkel', see: 'Die Milchstraße wirft Schatten; das Zodiakallicht ist deutlich; Tausende Sterne.' },
      { cls: '3', name: 'Ländlich', see: 'Die Milchstraße zeigt Strukturen; tief am Horizont etwas Lichtschein ferner Orte.' },
      { cls: '4', name: 'Übergang von ländlich zu Vorstadt', see: 'Die Milchstraße ist oben deutlich, in Horizontnähe aber verwaschen; Orte leuchten in mehreren Richtungen.' },
      { cls: '5', name: 'Vorstadt', see: 'Die Milchstraße ist schwach und nur hoch oben zu sehen; in Horizontnähe ist der Himmel grau.' },
      { cls: '6–7', name: 'Heller Vorort, Kleinstadt', see: 'Keine Milchstraße; der Himmel leuchtet grau oder orange; höchstens ein paar Hundert Sterne.' },
      { cls: '8–9', name: 'Großstadt', see: 'Nur Mond, Planeten und ein paar Dutzend helle Sterne; man könnte beim Licht des Himmels Zeitung lesen.' },
    ],
    tipsHeading: 'Das Beste aus einem dunklen Himmel machen',
    tips1:
      'Lichtverschmutzung verbirgt die Milchstraße für etwa 80 % der Menschen in Nordamerika und Europa. Am wichtigsten ist die Entfernung, aber auch der Zeitpunkt: Gehen Sie los, wenn der Mond untergegangen ist, und geben Sie Ihren Augen 20 bis 30 Minuten im Dunkeln, ohne aufs Handy zu schauen. Wenn Sie Licht brauchen, nehmen Sie rotes.',
    tips2:
      'Planen Sie die Nacht mit der [Vorhersage für Sternbeobachtung (auf Englisch)](/stargazing-forecast), dem [Milchstraßen-Kalender](/de/milchstrasse-kalender) und der [Mondphase heute](/de/mondphase-heute).',
    credit:
      'Bilder: NASA Black Marble 2016 (VIIRS Day/Night Band), über NASA GIBS. Landumrisse: Natural Earth. Die Helligkeitsklassen sind Näherungen und keine Messung der Himmelshelligkeit.',
    faq: [
      {
        q: 'Was ist die Bortle-Skala?',
        a: 'Eine Skala von 1 bis 9 dafür, wie dunkel der Nachthimmel ist, gemessen an dem, was man sieht: 1 ist ein unberührter Himmel, an dem die Milchstraße Schatten wirft; 9 ist eine Innenstadt, in der nur die hellsten Sterne zu sehen sind. Die Tabelle oben beschreibt jede Klasse.',
      },
      {
        q: 'Wie weit muss ich fahren, um die Milchstraße zu sehen?',
        a: 'Von einer Großstadt aus oft 50 bis 100 km, weg vom Lichtschein anderer Orte. Der Abschnitt „Die nächsten dunkleren Himmel“ findet den nächsten ländlichen und sehr dunklen Himmel von Ihrem Ort aus.',
      },
    ],
  };
})();

const fr: LightPollutionMessages = (() => {
  const x = local(
    'fr',
    {
      'Very dark': { label: 'très noir', bortle: 'environ Bortle 1 à 3', advice: 'La Voie lactée devrait montrer des détails ; c’est l’un des plus beaux ciels qui restent.' },
      Rural: { label: 'rural', bortle: 'environ Bortle 3 à 4', advice: 'La Voie lactée est visible ; un peu de lueur des villages à l’horizon.' },
      Suburban: { label: 'périurbain', bortle: 'environ Bortle 5 à 6', advice: 'La Voie lactée est faible ou invisible ; les étoiles brillantes et les planètes se voient bien.' },
      'Bright suburb or town': { label: 'de banlieue éclairée ou de petite ville', bortle: 'environ Bortle 7', advice: 'Seules les étoiles les plus brillantes se voient ; éloignez-vous de la ville pour un ciel noir.' },
      City: { label: 'de grande ville', bortle: 'environ Bortle 8 à 9', advice: 'Seules la Lune, les planètes et quelques dizaines d’étoiles sont visibles.' },
    },
    ['au nord', 'au nord-est', 'à l’est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l’ouest', 'au nord-ouest'],
    (k) => `à environ ${k} km`,
  );
  return {
    path: '/fr/pollution-lumineuse',
    metaTitle: 'Pollution lumineuse près de chez moi : mon ciel est-il noir ?',
    description:
      'Le niveau de pollution lumineuse là où vous êtes, d’après les images nocturnes de la NASA, et la distance et la direction du ciel noir le plus proche.',
    crumb: 'Pollution lumineuse',
    title: 'Mon ciel est-il vraiment noir ?',
    lede: 'Le niveau de pollution lumineuse là où vous êtes, vu de l’espace sur les images Black Marble de la NASA, et jusqu’où aller pour trouver un ciel rural ou vraiment noir.',
    cls: x.cls,
    summary: (l, b) => `Ciel ${l}, ${b}`,
    readError: 'Impossible de lire les images des lumières nocturnes',
    measuring: 'Mesure des lumières nocturnes…',
    roughNote: (p) =>
      `Une estimation approximative d’après la lumière vue de l’espace dans un rayon d’environ un kilomètre et demi (${p}) ; le ciel au-dessus de vous dépend aussi de la lueur des villes au-delà de l’horizon.`,
    darkHeading: 'Les ciels plus noirs les plus proches',
    searching: (p) => `Recherche dans les images des lumières nocturnes autour du lieu (${p})…`,
    searchError: 'Les images des lumières nocturnes ne se sont pas chargées : la recherche n’a pas pu se faire. Réessayez plus tard ou utilisez la carte ci-dessous.',
    rural: ['Ciel rural', 'environ Bortle 3 à 4 : la Voie lactée est visible'],
    veryDark: ['Ciel très noir', 'environ Bortle 1 à 3 : la Voie lactée montre des détails'],
    already: 'Vous êtes déjà sous un tel ciel.',
    away: x.away,
    seeSpot: 'Voir ce point sur OpenStreetMap',
    newTab: ' (s’ouvre dans un nouvel onglet)',
    none: (km) => `Aucun sur la terre ferme dans un rayon d’environ ${x.none(km)} km.`,
    straightNote:
      'Distance à vol d’oiseau jusqu’au point de terre ferme le plus proche où la lumière dans un rayon d’environ 5 km est assez faible, d’après des images satellite de 2016. Vérifiez l’endroit avant de partir : ce peut être un terrain privé ou un lac, ou un lieu sans route, et l’éclairage installé depuis 2016 n’apparaît pas. Choisissez un endroit un peu plus loin dans la même direction, à l’écart de la lueur de toute ville.',
    loadingMap: 'Chargement de la carte…',
    markerRural: 'Ciel rural le plus proche',
    markerVeryDark: 'Ciel très noir le plus proche',
    mapLabel: (p, marked) => `Lumières nocturnes vues de l’espace autour du lieu (${p})${marked ? ', avec les ciels plus noirs les plus proches' : ''}`,
    legend: (p, marked) =>
      `Jaune vif et blanc : villes et villages. Noir : peu ou pas de lumière artificielle. Repère rouge : ${p}${marked ? ' ; repère jaune : ciel rural le plus proche ; repère vert : ciel très noir le plus proche' : ''}.`,
    bortleHeading: 'Ce qu’on voit sous chaque type de ciel',
    bortleIntro: 'L’échelle de Bortle classe le ciel nocturne de 1 (intact) à 9 (centre-ville) selon ce que l’œil peut voir.',
    bortleRegion: 'Échelle de Bortle, défilant',
    bortleCaption: 'Classes de Bortle et ce qu’on peut voir',
    bortleCols: { cls: 'Classe de Bortle', sky: 'Ciel', see: 'Ce qu’on voit' },
    bortle: [
      { cls: '1–2', name: 'Excellent, vraiment noir', see: 'La Voie lactée projette des ombres ; la lumière zodiacale est évidente ; des milliers d’étoiles.' },
      { cls: '3', name: 'Rural', see: 'La Voie lactée est détaillée ; un peu de lueur basse à l’horizon venant de villes lointaines.' },
      { cls: '4', name: 'Transition entre rural et périurbain', see: 'La Voie lactée est nette au zénith mais délavée près de l’horizon ; des villes brillent dans plusieurs directions.' },
      { cls: '5', name: 'Périurbain', see: 'La Voie lactée est faible et seulement visible en hauteur ; le ciel est gris près de l’horizon.' },
      { cls: '6–7', name: 'Banlieue éclairée, petite ville', see: 'Pas de Voie lactée ; le ciel est gris ou orangé ; quelques centaines d’étoiles au plus.' },
      { cls: '8–9', name: 'Grande ville', see: 'Seulement la Lune, les planètes et quelques dizaines d’étoiles brillantes ; on pourrait lire le journal à la lueur du ciel.' },
    ],
    tipsHeading: 'Profiter au mieux d’un ciel noir',
    tips1:
      'La pollution lumineuse cache la Voie lactée à environ 80 % des habitants d’Amérique du Nord et d’Europe. La distance compte le plus, mais le moment aussi : partez quand la Lune est couchée, et laissez à vos yeux 20 à 30 minutes dans le noir sans regarder l’écran du téléphone. Si vous avez besoin de lumière, prenez une lampe rouge.',
    tips2:
      'Préparez la soirée avec la [prévision d’observation (en anglais)](/stargazing-forecast), le [calendrier de la Voie lactée](/fr/calendrier-voie-lactee) et la [phase de la Lune aujourd’hui](/fr/phase-de-la-lune-aujourdhui).',
    credit:
      'Images : NASA Black Marble 2016 (bande jour/nuit VIIRS), via NASA GIBS. Contour des terres : Natural Earth. Les classes de luminosité sont approximatives et ne mesurent pas la luminosité du ciel.',
    faq: [
      {
        q: 'Qu’est-ce que l’échelle de Bortle ?',
        a: 'Une échelle de 1 à 9 qui classe l’obscurité du ciel nocturne selon ce qu’on y voit : 1 est un ciel intact où la Voie lactée projette des ombres ; 9 est un centre-ville où seules les étoiles les plus brillantes apparaissent. Le tableau ci-dessus décrit chaque classe.',
      },
      {
        q: 'Jusqu’où aller pour voir la Voie lactée ?',
        a: 'Depuis une grande ville, souvent 50 à 100 km, loin de la lueur des autres villes. La section « Les ciels plus noirs les plus proches » trouve le ciel rural et le ciel très noir les plus proches de votre lieu.',
      },
    ],
  };
})();

export const LIGHT_POLLUTION_MESSAGES: Record<Locale, LightPollutionMessages> = { en, es, pt, de, fr };

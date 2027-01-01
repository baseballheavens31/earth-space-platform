/** Earth from space (/earth-from-space and twins): yesterday's true-colour satellite picture of a place. */
import type { GibsSatellite } from '@esi/core';
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';

export interface EarthFromSpaceMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  viewHeading: (place: string, day: string) => string;
  yourPlace: string;
  dayLegend: string;
  anyDate: string;
  satellite: string;
  loadingMap: string;
  mapLabel: (place: string, day: string) => string;
  passLocal: Record<GibsSatellite, string>;
  passNote: (sat: string, pass: string) => string;
  readHeading: string;
  read: { term: string; text: string }[];
  credit: { before: string; link: string; after: string };
  faqHeading: string;
  faq: Faq[];
}

const en: EarthFromSpaceMessages = {
  path: '/earth-from-space',
  home: 'Home',
  crumb: 'Earth from space',
  metaTitle: 'Satellite images of any place, from the last week',
  description:
    'True-colour NASA satellite pictures of any place on Earth from the last week: clouds, snow, smoke, dust and flooding, with a guide to reading them.',
  title: 'Earth from space',
  lede: 'A true-colour picture of your part of the world, taken by weather satellites yesterday, in the last week or on any day back to 2020. Clouds, snow, smoke, dust, flooding and blooms all show up.',
  viewHeading: (p, d) => `${p} on ${d}`,
  yourPlace: 'Your place from space',
  dayLegend: 'Day (UTC)',
  anyDate: 'Or any date (UTC)',
  satellite: 'Satellite',
  loadingMap: 'Loading the map…',
  mapLabel: (p, d) => `Satellite image around ${p} on ${d}, with ${p} circled in red. Zoom and pan with the controls.`,
  passLocal: { 'noaa-20': 'about 1:30 p.m.', 'noaa-21': 'about 1:30 p.m., 50 minutes apart from NOAA-20' },
  passNote: (sat, pass) =>
    `Each picture is stitched from passes of the VIIRS instrument on ${sat}, which crosses most places once a day around ${pass} local time. Black wedges near the equator are gaps between orbits; try the other satellite or another day. Sharpest at about 375 metres per pixel, enough for weather systems, coastlines and large fire scars, not buildings.`,
  readHeading: 'What you are looking at',
  read: [
    { term: 'Clouds or snow?', text: 'Both are white. Snow stays put from day to day and follows valleys and mountains; clouds move and cast shadows.' },
    {
      term: 'Smoke and dust',
      text: 'Wildfire smoke shows as grey-brown haze streaming downwind of a fire; desert dust is tan. Compare with [natural events](/events).',
    },
    { term: 'Water colour', text: 'Brown plumes off river mouths are sediment after heavy rain; green swirls in lakes and seas can be algae blooms.' },
    {
      term: 'Why not today?',
      text: "Satellites cover the planet strip by strip through the day, so the newest complete picture is usually yesterday's.",
    },
  ],
  credit: {
    before: 'Imagery from ',
    link: "NASA's Global Imagery Browse Services (GIBS)",
    after: ", part of NASA's Earth Science Data and Information System, loaded directly from NASA in your browser.",
  },
  faqHeading: 'Questions people ask',
  faq: [],
};

const es: EarthFromSpaceMessages = {
  path: '/es/tierra-desde-el-espacio',
  home: 'Inicio',
  crumb: 'La Tierra desde el espacio',
  metaTitle: 'La Tierra desde el espacio: imagen satelital de tu zona',
  description:
    'Imágenes satelitales en color real de la NASA de cualquier lugar de la Tierra en la última semana: nubes, nieve, humo, polvo e inundaciones, y cómo interpretarlas.',
  title: 'La Tierra desde el espacio',
  lede: 'Una imagen en color real de tu parte del mundo, tomada por satélites meteorológicos ayer, en la última semana o cualquier día desde 2020. Se ven nubes, nieve, humo, polvo, inundaciones y floraciones de algas.',
  viewHeading: (p, d) => `${p}: ${d}`,
  yourPlace: 'Tu zona desde el espacio',
  dayLegend: 'Día (UTC)',
  anyDate: 'O cualquier fecha (UTC)',
  satellite: 'Satélite',
  loadingMap: 'Cargando el mapa…',
  mapLabel: (p, d) => `Imagen satelital de los alrededores de ${p} el ${d}, con ${p} marcado con un círculo rojo. Acerca y mueve el mapa con los controles.`,
  passLocal: { 'noaa-20': 'las 13:30', 'noaa-21': 'las 13:30, con 50 minutos de diferencia respecto al NOAA-20' },
  passNote: (sat, pass) =>
    `Cada imagen se compone de las pasadas del instrumento VIIRS del ${sat}, que sobrevuela la mayoría de los lugares una vez al día hacia ${pass}, hora local. Las cuñas negras cerca del ecuador son huecos entre órbitas; prueba con el otro satélite o con otro día. La máxima nitidez es de unos 375 metros por píxel: suficiente para sistemas meteorológicos, costas y grandes zonas quemadas, no para edificios.`,
  readHeading: 'Qué estás viendo',
  read: [
    {
      term: '¿Nubes o nieve?',
      text: 'Las dos son blancas. La nieve se queda en su sitio de un día a otro y sigue valles y montañas; las nubes se mueven y proyectan sombras.',
    },
    {
      term: 'Humo y polvo',
      text: 'El humo de los incendios forestales se ve como una bruma gris parda que se extiende a favor del viento; el polvo del desierto es de color ocre. Compáralo con los [eventos naturales](/es/eventos-naturales).',
    },
    {
      term: 'El color del agua',
      text: 'Las manchas marrones frente a las desembocaduras son sedimentos tras lluvias fuertes; los remolinos verdes en lagos y mares pueden ser floraciones de algas.',
    },
    {
      term: '¿Por qué no la de hoy?',
      text: 'Los satélites cubren el planeta franja a franja a lo largo del día, así que la imagen completa más reciente suele ser la de ayer.',
    },
  ],
  credit: {
    before: 'Imágenes de ',
    link: 'Global Imagery Browse Services (GIBS) de la NASA',
    after: ', parte del Earth Science Data and Information System de la NASA, cargadas directamente desde la NASA en tu navegador.',
  },
  faqHeading: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Cómo puedo ver una imagen satelital de mi casa?',
      a: 'Elige tu lugar para ver la imagen diaria más reciente de los satélites de la NASA. Cubren unos 375 metros por píxel: sirven para nubes, humo, nieve e inundaciones, pero no para distinguir edificios. Las imágenes detalladas de las aplicaciones de mapas son más antiguas y proceden de satélites comerciales y aviones.',
    },
    {
      q: '¿Cada cuánto se toman imágenes satelitales nuevas?',
      a: 'Los instrumentos VIIRS de los satélites NOAA-20 y NOAA-21 fotografían todo el planeta cada día; cada uno pasa sobre la mayoría de los lugares una vez, hacia las 13:30 hora local. Las nubes tapan a menudo el suelo, así que una vista despejada puede tardar días.',
    },
  ],
};

const pt: EarthFromSpaceMessages = {
  path: '/pt/terra-vista-do-espaco',
  home: 'Início',
  crumb: 'A Terra vista do espaço',
  metaTitle: 'Terra vista do espaço: imagem de satélite da sua região',
  description:
    'Imagens de satélite da NASA em cores reais de qualquer lugar da Terra na última semana: nuvens, neve, fumaça, poeira e enchentes, com um guia para interpretá-las.',
  title: 'A Terra vista do espaço',
  lede: 'Uma imagem em cores reais da sua parte do mundo, feita por satélites meteorológicos ontem, na última semana ou em qualquer dia desde 2020. Aparecem nuvens, neve, fumaça, poeira, enchentes e florações de algas.',
  viewHeading: (p, d) => `${p}: ${d}`,
  yourPlace: 'A sua região vista do espaço',
  dayLegend: 'Dia (UTC)',
  anyDate: 'Ou qualquer data (UTC)',
  satellite: 'Satélite',
  loadingMap: 'Carregando o mapa…',
  mapLabel: (p, d) => `Imagem de satélite dos arredores de ${p} em ${d}, com ${p} marcado por um círculo vermelho. Aproxime e mova o mapa com os controles.`,
  passLocal: { 'noaa-20': '13h30', 'noaa-21': '13h30, com 50 minutos de diferença do NOAA-20' },
  passNote: (sat, pass) =>
    `Cada imagem é montada com as passagens do instrumento VIIRS do ${sat}, que passa sobre a maioria dos lugares uma vez por dia, por volta das ${pass}, hora local. As cunhas pretas perto do equador são falhas entre as órbitas; tente o outro satélite ou outro dia. A nitidez máxima é de cerca de 375 metros por pixel: dá para ver sistemas meteorológicos, litorais e grandes áreas queimadas, não prédios.`,
  readHeading: 'O que você está vendo',
  read: [
    {
      term: 'Nuvens ou neve?',
      text: 'As duas são brancas. A neve fica no mesmo lugar de um dia para o outro e acompanha vales e montanhas; as nuvens se movem e fazem sombra.',
    },
    {
      term: 'Fumaça e poeira',
      text: 'A fumaça de queimadas aparece como uma névoa cinza-amarronzada levada pelo vento a partir do fogo; a poeira do deserto é bege. Compare com os [eventos naturais](/pt/eventos-naturais).',
    },
    {
      term: 'A cor da água',
      text: 'Manchas marrons na foz dos rios são sedimentos depois de chuva forte; redemoinhos verdes em lagos e mares podem ser florações de algas.',
    },
    {
      term: 'Por que não a de hoje?',
      text: 'Os satélites cobrem o planeta faixa por faixa ao longo do dia, então a imagem completa mais recente costuma ser a de ontem.',
    },
  ],
  credit: {
    before: 'Imagens do ',
    link: 'Global Imagery Browse Services (GIBS) da NASA',
    after: ', parte do Earth Science Data and Information System da NASA, carregadas diretamente da NASA no seu navegador.',
  },
  faqHeading: 'Perguntas frequentes',
  faq: [
    {
      q: 'Como ver uma imagem de satélite da minha casa?',
      a: 'Escolha o seu lugar para ver a imagem diária mais recente dos satélites da NASA. Elas mostram cerca de 375 metros por pixel: boas para nuvens, fumaça, neve e enchentes, mas grosseiras demais para prédios. As imagens detalhadas dos aplicativos de mapas são mais antigas e vêm de satélites comerciais e aviões.',
    },
    {
      q: 'Com que frequência são feitas novas imagens de satélite?',
      a: 'Os instrumentos VIIRS dos satélites NOAA-20 e NOAA-21 fotografam o planeta inteiro todos os dias; cada um passa sobre a maioria dos lugares uma vez, por volta das 13h30, hora local. As nuvens muitas vezes escondem o chão, então uma vista limpa pode levar dias.',
    },
  ],
};

const de: EarthFromSpaceMessages = {
  path: '/de/erde-aus-dem-all',
  home: 'Startseite',
  crumb: 'Die Erde aus dem All',
  metaTitle: 'Erde aus dem All: Satellitenbild Ihres Ortes von gestern',
  description:
    'Satellitenbilder der NASA in Echtfarben von jedem Ort der Erde aus der letzten Woche: Wolken, Schnee, Rauch, Staub und Hochwasser, mit einer Anleitung zum Lesen.',
  title: 'Die Erde aus dem All',
  lede: 'Ein Echtfarbenbild Ihrer Gegend, aufgenommen von Wettersatelliten gestern, in der letzten Woche oder an jedem Tag seit 2020. Wolken, Schnee, Rauch, Staub, Hochwasser und Algenblüten sind zu sehen.',
  viewHeading: (p, d) => `${p} am ${d}`,
  yourPlace: 'Ihr Ort aus dem All',
  dayLegend: 'Tag (UTC)',
  anyDate: 'Oder ein beliebiges Datum (UTC)',
  satellite: 'Satellit',
  loadingMap: 'Karte wird geladen…',
  mapLabel: (p, d) => `Satellitenbild rund um ${p} am ${d}, ${p} ist rot eingekreist. Zoomen und verschieben mit den Schaltflächen.`,
  passLocal: { 'noaa-20': '13:30 Uhr', 'noaa-21': '13:30 Uhr, 50 Minuten versetzt zu NOAA-20' },
  passNote: (sat, pass) =>
    `Jedes Bild wird aus Überflügen des Instruments VIIRS auf ${sat} zusammengesetzt, das die meisten Orte einmal täglich gegen ${pass} Ortszeit überquert. Schwarze Keile nahe dem Äquator sind Lücken zwischen den Umlaufbahnen; versuchen Sie den anderen Satelliten oder einen anderen Tag. Am schärfsten mit etwa 375 Metern pro Pixel: genug für Wettersysteme, Küsten und große Brandflächen, nicht für Gebäude.`,
  readHeading: 'Was Sie sehen',
  read: [
    {
      term: 'Wolken oder Schnee?',
      text: 'Beide sind weiß. Schnee bleibt von Tag zu Tag liegen und folgt Tälern und Bergen; Wolken ziehen weiter und werfen Schatten.',
    },
    {
      term: 'Rauch und Staub',
      text: 'Rauch von Waldbränden zeigt sich als graubrauner Dunst, der vom Feuer mit dem Wind abzieht; Wüstenstaub ist sandfarben. Vergleichen Sie mit den [Naturereignissen](/de/naturereignisse).',
    },
    {
      term: 'Farbe des Wassers',
      text: 'Braune Fahnen vor Flussmündungen sind Schwebstoffe nach starkem Regen; grüne Wirbel in Seen und Meeren können Algenblüten sein.',
    },
    {
      term: 'Warum nicht von heute?',
      text: 'Satelliten erfassen den Planeten im Laufe des Tages Streifen für Streifen, daher ist das neueste vollständige Bild meist das von gestern.',
    },
  ],
  credit: {
    before: 'Bilder von ',
    link: 'NASA Global Imagery Browse Services (GIBS)',
    after: ', Teil des Earth Science Data and Information System der NASA, direkt von der NASA in Ihren Browser geladen.',
  },
  faqHeading: 'Häufige Fragen',
  faq: [
    {
      q: 'Wie sehe ich ein Satellitenbild meines Hauses?',
      a: 'Wählen Sie Ihren Ort, um das neueste Tagesbild der NASA-Satelliten zu sehen. Es zeigt etwa 375 Meter pro Pixel: gut für Wolken, Rauch, Schnee und Hochwasser, aber zu grob für Gebäude. Die detaillierten Bilder in Karten-Apps sind älter und stammen von kommerziellen Satelliten und Flugzeugen.',
    },
    {
      q: 'Wie oft werden neue Satellitenbilder aufgenommen?',
      a: 'Die VIIRS-Instrumente der Satelliten NOAA-20 und NOAA-21 fotografieren jeden Tag den ganzen Planeten; jeder überquert die meisten Orte einmal gegen 13:30 Uhr Ortszeit. Wolken verdecken oft den Boden, daher kann ein klarer Blick Tage dauern.',
    },
  ],
};

const fr: EarthFromSpaceMessages = {
  path: '/fr/terre-vue-de-l-espace',
  home: 'Accueil',
  crumb: 'La Terre vue de l’espace',
  metaTitle: 'La Terre vue de l’espace : image satellite de chez vous',
  description:
    'Images satellite de la NASA en couleurs réelles de tout lieu de la Terre sur la dernière semaine : nuages, neige, fumée, poussière, inondations, et comment les lire.',
  title: 'La Terre vue de l’espace',
  lede: 'Une image en couleurs réelles de votre coin du monde, prise par des satellites météo hier, dans la dernière semaine ou n’importe quel jour depuis 2020. Nuages, neige, fumée, poussière, inondations et efflorescences d’algues y apparaissent.',
  viewHeading: (p, d) => `${p} : ${d}`,
  yourPlace: 'Votre lieu vu de l’espace',
  dayLegend: 'Jour (UTC)',
  anyDate: 'Ou n’importe quelle date (UTC)',
  satellite: 'Satellite',
  loadingMap: 'Chargement de la carte…',
  mapLabel: (p, d) => `Image satellite autour de ${p} le ${d}, ${p} entouré en rouge. Zoomez et déplacez la carte avec les commandes.`,
  passLocal: { 'noaa-20': '13 h 30', 'noaa-21': '13 h 30, à 50 minutes d’écart de NOAA-20' },
  passNote: (sat, pass) =>
    `Chaque image est assemblée à partir des passages de l’instrument VIIRS de ${sat}, qui survole la plupart des lieux une fois par jour vers ${pass}, heure locale. Les bandes noires en biseau près de l’équateur sont des trous entre les orbites ; essayez l’autre satellite ou un autre jour. La netteté maximale est d’environ 375 mètres par pixel : assez pour les systèmes météo, les côtes et les grandes zones brûlées, pas pour les bâtiments.`,
  readHeading: 'Ce que vous voyez',
  read: [
    {
      term: 'Nuages ou neige ?',
      text: 'Les deux sont blancs. La neige reste en place d’un jour à l’autre et suit vallées et montagnes ; les nuages bougent et projettent des ombres.',
    },
    {
      term: 'Fumée et poussière',
      text: 'La fumée des feux de forêt forme un voile gris-brun qui s’étire sous le vent ; la poussière du désert est beige. Comparez avec les [événements naturels](/fr/evenements-naturels).',
    },
    {
      term: 'Couleur de l’eau',
      text: 'Les panaches bruns aux embouchures sont des sédiments après de fortes pluies ; les tourbillons verts dans les lacs et les mers peuvent être des efflorescences d’algues.',
    },
    {
      term: 'Pourquoi pas aujourd’hui ?',
      text: 'Les satellites couvrent la planète bande par bande au fil de la journée : l’image complète la plus récente est donc généralement celle d’hier.',
    },
  ],
  credit: {
    before: 'Images des ',
    link: 'Global Imagery Browse Services (GIBS) de la NASA',
    after: ', qui font partie de l’Earth Science Data and Information System de la NASA, chargées directement depuis la NASA dans votre navigateur.',
  },
  faqHeading: 'Questions fréquentes',
  faq: [
    {
      q: 'Comment voir une image satellite de ma maison ?',
      a: 'Choisissez votre lieu pour voir la dernière image quotidienne des satellites de la NASA. Elles montrent environ 375 mètres par pixel : bien pour les nuages, la fumée, la neige et les inondations, mais trop grossier pour les bâtiments. Les images détaillées des applications de cartes sont plus anciennes et viennent de satellites commerciaux et d’avions.',
    },
    {
      q: 'À quelle fréquence de nouvelles images satellite sont-elles prises ?',
      a: 'Les instruments VIIRS des satellites NOAA-20 et NOAA-21 photographient toute la planète chaque jour ; chacun survole la plupart des lieux une fois, vers 13 h 30 heure locale. Les nuages cachent souvent le sol, donc une vue dégagée peut prendre des jours.',
    },
  ],
};

export const EARTH_FROM_SPACE_MESSAGES: Record<Locale, EarthFromSpaceMessages> = { en, es, pt, de, fr };

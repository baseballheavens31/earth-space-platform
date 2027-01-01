/** Yellowstone today (/yellowstone and twins): USGS alert level, earthquakes under the park, Old Faithful. */
import type { Locale } from '../locales';
import { ALERT_WORDS } from '../../lib/batch13';

export interface YellowstoneMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  /** Shown instead of the technical error in translations. */
  errorText: string;
  /** USGS alert level (NORMAL, ADVISORY, WATCH, WARNING) and aviation colour code (GREEN…RED), as said in a sentence. */
  levels: Record<string, string>;
  colors: Record<string, string>;
  alertHeading: (level: string, color: string) => string;
  noAlert: string;
  /** What each alert level means (USGS definitions, in plain words). */
  alertWords: Record<string, string>;
  noNotice: string;
  /** Earthquakes in 30 days and in 7 days, the largest (formatted magnitude and how long ago) if known. */
  summary: (month: number, week: number, n: (x: number) => string, largest: { mag: string; ago: string } | null) => string;
  levelSet: (date: string) => string;
  loadingMap: string;
  mapLabel: (n: string) => string;
  mapNote: string;
  latestHeading: string;
  /** Under the list heading when the quake pages are only in English (empty in English). */
  latestNote: string;
  magnitude: (mag: string) => string;
  unnamed: string;
  depth: (km: string) => string;
  /** "12 km NE of West Yellowstone, Montana" in this language. */
  near: (km: string, dir: string, place: string) => string;
  dirs: Record<string, string>;
  geysersHeading: string;
  /** Text before the link, the link's words and the text after it. */
  geysers: [string, string, string];
  eruptHeading: string;
  erupt: string;
  /** [text](/path) links. */
  seeAlso: string;
  credit: string;
}

const en: YellowstoneMessages = {
  path: '/yellowstone',
  home: 'Home',
  crumb: 'Yellowstone',
  metaTitle: 'Yellowstone volcano today: alert level and earthquakes',
  description:
    'The Yellowstone volcano alert level, every earthquake under the park in the last 30 days on a map, and Old Faithful basics, from the USGS and the Park Service.',
  title: 'Yellowstone today',
  lede: 'The official alert level for the Yellowstone volcano, every earthquake under the park in the last 30 days, and what Old Faithful is doing, from the US Geological Survey and the National Park Service.',
  loading: 'Checking Yellowstone…',
  unavailable: 'Yellowstone data is unavailable',
  errorText: 'The USGS earthquake catalogue did not answer. Try again in a few minutes.',
  levels: { NORMAL: 'normal', ADVISORY: 'advisory', WATCH: 'watch', WARNING: 'warning', UNASSIGNED: 'unassigned' },
  colors: { GREEN: 'green', YELLOW: 'yellow', ORANGE: 'orange', RED: 'red', UNASSIGNED: 'unassigned' },
  alertHeading: (level, color) => `Alert level: ${level}, aviation code ${color}`,
  noAlert: 'Alert level not available right now',
  alertWords: ALERT_WORDS,

  noNotice: 'The USGS notice service did not answer; check the Yellowstone Volcano Observatory directly.',
  summary: (month, week, n, largest) =>
    `${n(month)} earthquakes in the last 30 days (${week} in the last week)${largest ? `, the largest magnitude ${largest.mag} ${largest.ago}` : ''}. Yellowstone usually has 1,500 to 2,500 a year.`,
  levelSet: (date) => `Level last set ${date} by the Yellowstone Volcano Observatory.`,
  loadingMap: 'Loading the map…',
  mapLabel: (n) => `Map of ${n} earthquakes in Yellowstone in the last 30 days`,
  mapNote: 'Bigger dots are stronger; red ones magnitude 2.5 or more.',
  latestHeading: 'Latest earthquakes',
  latestNote: '',
  magnitude: (mag) => `Magnitude ${mag}`,
  unnamed: 'Yellowstone',
  depth: (km) => `${km} km deep`,
  near: (km, dir, place) => `${km} km ${dir} of ${place}`,
  dirs: { N: 'N', S: 'S', E: 'E', W: 'W' },
  geysersHeading: 'Old Faithful and the geysers',
  geysers: [
    'Old Faithful erupts roughly every 60 to 110 minutes, most often about 90 minutes apart, for one and a half to five minutes. Park rangers predict each eruption from the length of the one before; longer eruptions are followed by longer waits. Five other big geysers are predicted too. Times are posted at the Old Faithful Visitor Education Center and in the National Park Service app, and on the park’s ',
    'geyser activity page',
    '.',
  ],
  eruptHeading: 'Is Yellowstone about to erupt?',
  erupt:
    'No sign of it. Yellowstone’s last huge, caldera-forming eruption was about 631,000 years ago and its last lava flow about 70,000 years ago. The USGS puts the chance of another huge eruption in any year at about 1 in 730,000. Earthquake swarms, small ground rising and falling, and steam explosions in geyser basins are all normal there. The most likely hazards are hydrothermal explosions and large earthquakes, not a supereruption.',
  seeAlso:
    'See every monitored US volcano on the [volcanoes page](/volcanoes) and how eruption sizes compare on the [volcano explosivity scale](/volcano-vei).',
  credit:
    'Data: USGS Yellowstone Volcano Observatory and Volcano Hazards Program notices; earthquakes from the USGS ComCat catalogue (University of Utah Seismograph Stations network). Geyser facts: National Park Service.',
};

const es: YellowstoneMessages = {
  path: '/es/volcan-yellowstone',
  home: 'Inicio',
  crumb: 'Yellowstone',
  metaTitle: 'Volcán Yellowstone hoy: nivel de alerta y sismos',
  description:
    'El nivel de alerta del volcán Yellowstone, los sismos bajo el parque de los últimos 30 días en un mapa y el géiser Old Faithful, según el USGS.',
  title: 'Yellowstone hoy',
  lede: 'El nivel de alerta oficial del volcán Yellowstone, todos los sismos registrados bajo el parque en los últimos 30 días y la actividad del géiser Old Faithful, según el Servicio Geológico de EE. UU. (USGS) y el Servicio de Parques Nacionales.',
  loading: 'Consultando Yellowstone…',
  unavailable: 'Los datos de Yellowstone no están disponibles',
  errorText: 'El catálogo de sismos del USGS no respondió. Inténtalo de nuevo dentro de unos minutos.',
  levels: { NORMAL: 'normal', ADVISORY: 'aviso (Advisory)', WATCH: 'vigilancia (Watch)', WARNING: 'alerta (Warning)', UNASSIGNED: 'sin asignar' },
  colors: { GREEN: 'verde', YELLOW: 'amarillo', ORANGE: 'naranja', RED: 'rojo', UNASSIGNED: 'sin asignar' },
  alertHeading: (level, color) => `Nivel de alerta: ${level}; código de aviación: ${color}`,
  noAlert: 'El nivel de alerta no está disponible ahora',
  alertWords: {
    NORMAL: 'El volcán está en su estado habitual de calma, sin erupción.',
    ADVISORY: 'El volcán muestra signos de inquietud por encima de su nivel habitual.',
    WATCH: 'La inquietud ha aumentado y podría acabar en una erupción, o hay en curso una erupción menor.',
    WARNING: 'Hay una erupción peligrosa en curso, inminente o sospechada.',
  },
  noNotice: 'El servicio de avisos del USGS no respondió; consulta directamente el Observatorio Vulcanológico de Yellowstone.',
  summary: (month, week, n, largest) =>
    `${month === 1 ? '1 sismo' : `${n(month)} sismos`} en los últimos 30 días (${n(week)} en la última semana)${
      largest ? `; el mayor, de magnitud ${largest.mag}, ${largest.ago}` : ''
    }. En Yellowstone suele haber entre 1500 y 2500 al año.`,
  levelSet: (date) => `El Observatorio Vulcanológico de Yellowstone fijó este nivel por última vez el ${date}.`,
  loadingMap: 'Cargando el mapa…',
  mapLabel: (n) => `Mapa de ${n} sismos en Yellowstone en los últimos 30 días`,
  mapNote: 'Los puntos más grandes son sismos más fuertes; los rojos, de magnitud 2,5 o más.',
  latestHeading: 'Últimos sismos',
  latestNote: 'Cada sismo abre su página en inglés.',
  magnitude: (mag) => `Magnitud ${mag}`,
  unnamed: 'Yellowstone',
  depth: (km) => `${km} km de profundidad`,
  near: (km, dir, place) => `a ${km} km al ${dir} de ${place}`,
  dirs: { N: 'N', S: 'S', E: 'E', W: 'O' },
  geysersHeading: 'Old Faithful y los géiseres',
  geysers: [
    'Old Faithful entra en erupción más o menos cada 60 a 110 minutos, casi siempre con unos 90 minutos entre una y otra, y cada erupción dura de un minuto y medio a cinco minutos. Los guardas del parque predicen cada erupción a partir de la duración de la anterior: tras una erupción larga, la espera es más larga. También se predicen otros cinco grandes géiseres. Los horarios se publican en el centro de visitantes de Old Faithful, en la aplicación del Servicio de Parques Nacionales y en la ',
    'página de actividad de los géiseres',
    ' del parque (en inglés).',
  ],
  eruptHeading: '¿Va a entrar en erupción Yellowstone?',
  erupt:
    'No hay ningún indicio. La última gran erupción de Yellowstone, la que formó una caldera, fue hace unos 631 000 años, y su última colada de lava, hace unos 70 000. El USGS calcula que la probabilidad de otra gran erupción en un año cualquiera es de alrededor de 1 entre 730 000. Los enjambres de sismos, las pequeñas subidas y bajadas del suelo y las explosiones de vapor en las cuencas de géiseres son normales allí. Los peligros más probables son las explosiones hidrotermales y los sismos fuertes, no una supererupción.',
  seeAlso:
    'Mira todos los volcanes vigilados de EE. UU. en la [página de volcanes](/volcanoes) y compara el tamaño de las erupciones en la [escala de explosividad volcánica](/volcano-vei) (en inglés).',
  credit:
    'Datos: Observatorio Vulcanológico de Yellowstone y avisos del Programa de Peligros Volcánicos del USGS; sismos del catálogo ComCat del USGS (red de estaciones sismográficas de la Universidad de Utah). Datos de los géiseres: Servicio de Parques Nacionales.',
};

const pt: YellowstoneMessages = {
  path: '/pt/vulcao-yellowstone',
  home: 'Início',
  crumb: 'Yellowstone',
  metaTitle: 'Vulcão Yellowstone hoje: nível de alerta e tremores',
  description:
    'O nível de alerta do vulcão Yellowstone, os tremores sob o parque nos últimos 30 dias num mapa e o gêiser Old Faithful, segundo o USGS.',
  title: 'Yellowstone hoje',
  lede: 'O nível de alerta oficial do vulcão Yellowstone, todos os tremores registrados sob o parque nos últimos 30 dias e a atividade do gêiser Old Faithful, segundo o Serviço Geológico dos EUA (USGS) e o Serviço Nacional de Parques.',
  loading: 'Consultando Yellowstone…',
  unavailable: 'Os dados de Yellowstone não estão disponíveis',
  errorText: 'O catálogo de terremotos do USGS não respondeu. Tente de novo em alguns minutos.',
  levels: { NORMAL: 'normal', ADVISORY: 'aviso (Advisory)', WATCH: 'vigilância (Watch)', WARNING: 'alerta (Warning)', UNASSIGNED: 'não atribuído' },
  colors: { GREEN: 'verde', YELLOW: 'amarelo', ORANGE: 'laranja', RED: 'vermelho', UNASSIGNED: 'não atribuído' },
  alertHeading: (level, color) => `Nível de alerta: ${level}; código de aviação: ${color}`,
  noAlert: 'O nível de alerta não está disponível agora',
  alertWords: {
    NORMAL: 'O vulcão está no seu estado habitual de calma, sem erupção.',
    ADVISORY: 'O vulcão mostra sinais de agitação acima do seu nível habitual.',
    WATCH: 'A agitação aumentou e pode levar a uma erupção, ou há uma erupção menor em andamento.',
    WARNING: 'Há uma erupção perigosa em andamento, iminente ou suspeita.',
  },
  noNotice: 'O serviço de avisos do USGS não respondeu; consulte diretamente o Observatório Vulcanológico de Yellowstone.',
  summary: (month, week, n, largest) =>
    `${month === 1 ? '1 tremor' : `${n(month)} tremores`} nos últimos 30 dias (${n(week)} na última semana)${
      largest ? `; o maior, de magnitude ${largest.mag}, ${largest.ago}` : ''
    }. Yellowstone costuma ter de 1.500 a 2.500 por ano.`,
  levelSet: (date) => `Nível definido pela última vez em ${date} pelo Observatório Vulcanológico de Yellowstone.`,
  loadingMap: 'Carregando o mapa…',
  mapLabel: (n) => `Mapa de ${n} tremores em Yellowstone nos últimos 30 dias`,
  mapNote: 'Pontos maiores são tremores mais fortes; os vermelhos têm magnitude 2,5 ou mais.',
  latestHeading: 'Tremores mais recentes',
  latestNote: 'Cada tremor abre a sua página em inglês.',
  magnitude: (mag) => `Magnitude ${mag}`,
  unnamed: 'Yellowstone',
  depth: (km) => `${km} km de profundidade`,
  near: (km, dir, place) => `a ${km} km a ${dir} de ${place}`,
  dirs: { N: 'N', S: 'S', E: 'L', W: 'O' },
  geysersHeading: 'Old Faithful e os gêiseres',
  geysers: [
    'O Old Faithful entra em erupção mais ou menos a cada 60 a 110 minutos, quase sempre com uns 90 minutos de intervalo, e cada erupção dura de um minuto e meio a cinco minutos. Os guardas do parque preveem cada erupção pela duração da anterior: depois de uma erupção longa, a espera é mais longa. Outros cinco grandes gêiseres também têm previsão. Os horários são divulgados no centro de visitantes do Old Faithful, no aplicativo do Serviço Nacional de Parques e na ',
    'página de atividade dos gêiseres',
    ' do parque (em inglês).',
  ],
  eruptHeading: 'Yellowstone está para entrar em erupção?',
  erupt:
    'Não há nenhum sinal disso. A última grande erupção de Yellowstone, a que formou uma caldeira, foi há cerca de 631.000 anos, e o último derrame de lava, há cerca de 70.000 anos. O USGS calcula a chance de outra grande erupção em qualquer ano em cerca de 1 em 730.000. Enxames de tremores, pequenas subidas e descidas do solo e explosões de vapor nas bacias de gêiseres são normais ali. Os perigos mais prováveis são explosões hidrotermais e terremotos fortes, não uma supererupção.',
  seeAlso:
    'Veja todos os vulcões monitorados dos EUA na [página de vulcões](/volcanoes) e compare o tamanho das erupções na [escala de explosividade vulcânica](/volcano-vei) (em inglês).',
  credit:
    'Dados: Observatório Vulcanológico de Yellowstone e avisos do Programa de Riscos Vulcânicos do USGS; tremores do catálogo ComCat do USGS (rede de estações sismográficas da Universidade de Utah). Dados dos gêiseres: Serviço Nacional de Parques.',
};

const de: YellowstoneMessages = {
  path: '/de/yellowstone-vulkan',
  home: 'Startseite',
  crumb: 'Yellowstone',
  metaTitle: 'Yellowstone-Vulkan heute: Warnstufe und Erdbeben',
  description:
    'Die Warnstufe des Yellowstone-Vulkans, alle Erdbeben unter dem Park der letzten 30 Tage auf einer Karte und der Geysir Old Faithful, laut USGS.',
  title: 'Yellowstone heute',
  lede: 'Die offizielle Warnstufe des Yellowstone-Vulkans, alle Erdbeben unter dem Park in den letzten 30 Tagen und was der Geysir Old Faithful macht, vom US Geological Survey (USGS) und dem National Park Service.',
  loading: 'Yellowstone wird abgefragt…',
  unavailable: 'Die Yellowstone-Daten sind nicht verfügbar',
  errorText: 'Der Erdbebenkatalog des USGS hat nicht geantwortet. Versuchen Sie es in ein paar Minuten erneut.',
  levels: { NORMAL: 'normal', ADVISORY: 'Hinweis (Advisory)', WATCH: 'Beobachtung (Watch)', WARNING: 'Warnung (Warning)', UNASSIGNED: 'nicht vergeben' },
  colors: { GREEN: 'Grün', YELLOW: 'Gelb', ORANGE: 'Orange', RED: 'Rot', UNASSIGNED: 'nicht vergeben' },
  alertHeading: (level, color) => `Warnstufe: ${level}, Farbcode für die Luftfahrt: ${color}`,
  noAlert: 'Die Warnstufe ist gerade nicht verfügbar',
  alertWords: {
    NORMAL: 'Der Vulkan ist in seinem üblichen ruhigen Zustand und bricht nicht aus.',
    ADVISORY: 'Der Vulkan zeigt Anzeichen von Unruhe über seinem üblichen Grundniveau.',
    WATCH: 'Die Unruhe ist erhöht und könnte zu einem Ausbruch führen, oder ein kleiner Ausbruch ist im Gang.',
    WARNING: 'Ein gefährlicher Ausbruch ist im Gang, steht unmittelbar bevor oder wird vermutet.',
  },
  noNotice: 'Der Meldedienst des USGS hat nicht geantwortet; sehen Sie direkt beim Yellowstone Volcano Observatory nach.',
  summary: (month, week, n, largest) =>
    `${n(month)} Erdbeben in den letzten 30 Tagen (${n(week)} in der letzten Woche)${
      largest ? `, das stärkste mit Magnitude ${largest.mag} ${largest.ago}` : ''
    }. Yellowstone hat normalerweise 1500 bis 2500 im Jahr.`,
  levelSet: (date) => `Stufe zuletzt am ${date} vom Yellowstone Volcano Observatory festgelegt.`,
  loadingMap: 'Karte wird geladen…',
  mapLabel: (n) => `Karte mit ${n} Erdbeben in Yellowstone in den letzten 30 Tagen`,
  mapNote: 'Größere Punkte sind stärkere Beben; rote haben Magnitude 2,5 oder mehr.',
  latestHeading: 'Die neuesten Erdbeben',
  latestNote: 'Jedes Beben öffnet seine Seite auf Englisch.',
  magnitude: (mag) => `Magnitude ${mag}`,
  unnamed: 'Yellowstone',
  depth: (km) => `${km} km tief`,
  near: (km, dir, place) => `${km} km ${dir} von ${place}`,
  dirs: { N: 'N', S: 'S', E: 'O', W: 'W' },
  geysersHeading: 'Old Faithful und die Geysire',
  geysers: [
    'Old Faithful bricht etwa alle 60 bis 110 Minuten aus, meist im Abstand von rund 90 Minuten, jeweils anderthalb bis fünf Minuten lang. Die Parkranger sagen jeden Ausbruch aus der Dauer des vorigen voraus: Auf längere Ausbrüche folgen längere Pausen. Für fünf weitere große Geysire gibt es ebenfalls Vorhersagen. Die Zeiten hängen im Old Faithful Visitor Education Center aus und stehen in der App des National Park Service sowie auf der ',
    'Seite zur Geysiraktivität',
    ' des Parks (auf Englisch).',
  ],
  eruptHeading: 'Steht Yellowstone vor einem Ausbruch?',
  erupt:
    'Dafür gibt es keine Anzeichen. Der letzte riesige, calderabildende Ausbruch von Yellowstone liegt etwa 631.000 Jahre zurück, der letzte Lavastrom etwa 70.000 Jahre. Der USGS beziffert die Wahrscheinlichkeit eines weiteren riesigen Ausbruchs in einem beliebigen Jahr auf etwa 1 zu 730.000. Erdbebenschwärme, leichtes Heben und Senken des Bodens und Dampfexplosionen in den Geysirbecken sind dort normal. Die wahrscheinlichsten Gefahren sind hydrothermale Explosionen und starke Erdbeben, nicht ein Supervulkanausbruch.',
  seeAlso:
    'Alle überwachten US-Vulkane finden Sie auf der [Vulkanseite](/volcanoes), wie Ausbrüche sich in der Größe unterscheiden auf der [Skala der vulkanischen Explosivität](/volcano-vei) (auf Englisch).',
  credit:
    'Daten: Yellowstone Volcano Observatory und Meldungen des Volcano Hazards Program des USGS; Erdbeben aus dem ComCat-Katalog des USGS (Seismographennetz der University of Utah). Geysir-Fakten: National Park Service.',
};

const fr: YellowstoneMessages = {
  path: '/fr/volcan-yellowstone',
  home: 'Accueil',
  crumb: 'Yellowstone',
  metaTitle: 'Volcan Yellowstone aujourd’hui : niveau d’alerte et séismes',
  description:
    'Le niveau d’alerte du volcan Yellowstone, les séismes sous le parc ces 30 derniers jours sur une carte et le geyser Old Faithful, selon l’USGS.',
  title: 'Yellowstone aujourd’hui',
  lede: 'Le niveau d’alerte officiel du volcan Yellowstone, tous les séismes enregistrés sous le parc ces 30 derniers jours et l’activité du geyser Old Faithful, d’après l’Institut d’études géologiques des États-Unis (USGS) et le service des parcs nationaux.',
  loading: 'Consultation de Yellowstone…',
  unavailable: 'Les données de Yellowstone ne sont pas disponibles',
  errorText: 'Le catalogue des séismes de l’USGS n’a pas répondu. Réessayez dans quelques minutes.',
  levels: { NORMAL: 'normal', ADVISORY: 'avis (Advisory)', WATCH: 'vigilance (Watch)', WARNING: 'alerte (Warning)', UNASSIGNED: 'non attribué' },
  colors: { GREEN: 'vert', YELLOW: 'jaune', ORANGE: 'orange', RED: 'rouge', UNASSIGNED: 'non attribué' },
  alertHeading: (level, color) => `Niveau d’alerte : ${level}, code aviation : ${color}`,
  noAlert: 'Le niveau d’alerte n’est pas disponible pour le moment',
  alertWords: {
    NORMAL: 'Le volcan est dans son état calme habituel, sans éruption.',
    ADVISORY: 'Le volcan montre des signes d’agitation au-dessus de son niveau de fond habituel.',
    WATCH: 'L’agitation s’est accrue et pourrait mener à une éruption, ou une éruption mineure est en cours.',
    WARNING: 'Une éruption dangereuse est en cours, imminente ou soupçonnée.',
  },
  noNotice: 'Le service de bulletins de l’USGS n’a pas répondu ; consultez directement l’observatoire volcanologique de Yellowstone.',
  summary: (month, week, n, largest) =>
    `${month <= 1 ? `${month} séisme` : `${n(month)} séismes`} ces 30 derniers jours (${n(week)} ces sept derniers jours)${
      largest ? `, le plus fort de magnitude ${largest.mag} ${largest.ago}` : ''
    }. Yellowstone en connaît habituellement 1 500 à 2 500 par an.`,
  levelSet: (date) => `Niveau fixé pour la dernière fois le ${date} par l’observatoire volcanologique de Yellowstone.`,
  loadingMap: 'Chargement de la carte…',
  mapLabel: (n) => `Carte de ${n} séismes à Yellowstone ces 30 derniers jours`,
  mapNote: 'Plus le point est gros, plus le séisme est fort ; en rouge, magnitude 2,5 ou plus.',
  latestHeading: 'Derniers séismes',
  latestNote: 'Chaque séisme ouvre sa page en anglais.',
  magnitude: (mag) => `Magnitude ${mag}`,
  unnamed: 'Yellowstone',
  depth: (km) => `${km} km de profondeur`,
  near: (km, dir, place) => `à ${km} km au ${dir} de ${place}`,
  dirs: { N: 'N', S: 'S', E: 'E', W: 'O' },
  geysersHeading: 'Old Faithful et les geysers',
  geysers: [
    'Old Faithful entre en éruption environ toutes les 60 à 110 minutes, le plus souvent à 90 minutes d’intervalle, pendant une minute et demie à cinq minutes. Les rangers prévoient chaque éruption d’après la durée de la précédente : une éruption longue est suivie d’une attente plus longue. Cinq autres grands geysers font aussi l’objet de prévisions. Les horaires sont affichés au centre d’accueil d’Old Faithful, dans l’application du service des parcs nationaux et sur la ',
    'page d’activité des geysers',
    ' du parc (en anglais).',
  ],
  eruptHeading: 'Yellowstone va-t-il entrer en éruption ?',
  erupt:
    'Rien ne l’indique. La dernière éruption géante de Yellowstone, celle qui a formé une caldeira, remonte à environ 631 000 ans, et sa dernière coulée de lave à environ 70 000 ans. L’USGS estime la probabilité d’une nouvelle éruption géante, une année donnée, à environ 1 sur 730 000. Les essaims de séismes, les légers soulèvements et affaissements du sol et les explosions de vapeur dans les bassins de geysers y sont normaux. Les dangers les plus probables sont les explosions hydrothermales et les forts séismes, pas une super-éruption.',
  seeAlso:
    'Tous les volcans surveillés des États-Unis sont sur la [page des volcans](/volcanoes), et la taille des éruptions se compare sur l’[échelle d’explosivité volcanique](/volcano-vei) (en anglais).',
  credit:
    'Données : observatoire volcanologique de Yellowstone et bulletins du programme sur les risques volcaniques de l’USGS ; séismes du catalogue ComCat de l’USGS (réseau sismographique de l’université de l’Utah). Geysers : service des parcs nationaux.',
};

export const YELLOWSTONE_MESSAGES: Record<Locale, YellowstoneMessages> = { en, es, pt, de, fr };

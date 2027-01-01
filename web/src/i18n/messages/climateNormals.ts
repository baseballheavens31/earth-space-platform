/** Climate normals by month (/climate-normals and twins): NOAA station normals in the US, ERA5 averages elsewhere. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';

export interface YearSummary {
  /** Month names and formatted temperatures. */
  hot?: { month: string; deg: string };
  cold?: { month: string; deg: string };
  /** Yearly rain and melted snow, formatted, with its unit ('mm' or 'in'). */
  pcpn?: { amount: string; unit: 'mm' | 'in' };
  wet?: string;
  snow?: { amount: string; unit: 'cm' | 'in' };
}

export interface ClimateNormalsMessages {
  path: string;
  metaTitle: string;
  description: string;
  pageTitle: string;
  crumb: string;
  title: string;
  lede: string;
  loading: string;
  errorTitle: string;
  errorText: string;
  none: (place: string) => string;
  yearAt: (where: string) => string;
  summary: (s: YearSummary) => string;
  stationNote: (distance: string, place: string) => string;
  era5Note: (place: string) => string;
  units: string;
  imperial: string;
  metric: string;
  chartLabel: (unit: string) => string;
  chartCaption: string;
  tableRegion: string;
  tableCaption: string;
  cols: { month: string; high: string; low: string; avg: string; rain: (u: string) => string; snow: (u: string) => string };
  year: string;
  noSnow: string;
  whatHeading: string;
  what1: string;
  what2: string;
  /** [before, this-year link, between, records link, after] */
  what3: [string, string, string, string, string];
  credit: string;
  faq: Faq[];
}

const en: ClimateNormalsMessages = {
  path: '/climate-normals',
  metaTitle: 'Climate normals by month near me (1991\u20132020)',
  description:
    'The typical high, low, rain and snow for every month: NOAA\u2019s official 1991\u20132020 normals at the nearest US station, and 1991\u20132020 averages anywhere else.',
  pageTitle: 'Climate normals by month near me (1991–2020)',
  crumb: 'Climate normals',
  title: 'Climate normals by month',
  lede: 'The typical high, low, rain and snow for every month: NOAA’s official 1991–2020 normals at the nearest long-running US weather station, and 1991–2020 averages from the ERA5 climate record anywhere else in the world.',
  loading: 'Loading the normals…',
  errorTitle: 'Normals are unavailable',
  errorText: '',
  none: (p) => `No monthly averages could be worked out for ${p}.`,
  yearAt: (w) => `A year at ${w}`,
  summary: (s) =>
    (s.hot ? `Warmest month ${s.hot.month}, averaging ${s.hot.deg} by day. ` : '') +
    (s.cold ? `Coldest ${s.cold.month}, down to ${s.cold.deg} at night. ` : '') +
    (s.pcpn
      ? `About ${s.pcpn.amount} ${s.pcpn.unit === 'mm' ? 'millimetres' : 'inches'} of rain and melted snow a year` +
        (s.wet ? `, most in ${s.wet}` : '') +
        (s.snow ? `, and ${s.snow.amount} ${s.snow.unit === 'cm' ? 'centimetres' : 'inches'} of snow` : '') +
        '.'
      : ''),
  stationNote: (d, p) => `Official NOAA 1991–2020 normals for this station, ${d} from ${p}.`,
  era5Note: (p) =>
    `No US station here, so these are 1991–2020 averages from the ERA5 reanalysis for the grid square (about 10 to 30 km across) around ${p}. They are close to station normals in open country and can differ by a few degrees on coasts and mountains.`,
  units: 'Units',
  imperial: '°F and inches',
  metric: '°C and millimetres',
  chartLabel: (u) => `Normal high and low temperature by month, in °${u}.`,
  chartCaption: 'Each bar runs from the normal low to the normal high for the month.',
  tableRegion: 'Normals table, scrolls sideways on small screens',
  tableCaption: 'Monthly normals, 1991 to 2020',
  cols: { month: 'Month', high: 'High', low: 'Low', avg: 'Average', rain: (u) => `Rain (${u})`, snow: (u) => `Snow (${u})` },
  year: 'Year',
  noSnow: 'Snow is left out here: the model’s snowfall runs far from measured snow in many places.',
  whatHeading: 'What normals are',
  what1:
    'Climate normals are 30-year averages, updated every ten years; the current set covers 1991 to 2020. They describe a typical year, not what to expect on any given day: real months swing well above and below. Because the climate is warming, recent years tend to run warmer than these normals.',
  what2:
    'In the US, NOAA publishes official normals for thousands of weather stations. Elsewhere, national weather services publish their own for main stations; where we have none, this page averages ERA5, a reconstruction of past weather from observations and a weather model, over the same 30 years.',
  what3: ['See how this year compares on ', 'this year vs normal', ', and the extremes on ', 'records for today', '.'],
  credit:
    'Data: NOAA 1991–2020 U.S. Climate Normals, via the Regional Climate Centers’ ACIS service; outside the US, ERA5 (Copernicus Climate Change Service) via Open-Meteo (CC BY 4.0).',
  faq: [],
};

const es: ClimateNormalsMessages = {
  path: '/es/normales-climaticas',
  metaTitle: 'Normales climáticas por meses (1991–2020): el clima de tu zona',
  description:
    'Las temperaturas máximas y mínimas, la lluvia y la nieve normales de cada mes en cualquier lugar del mundo, con los promedios climáticos de 1991 a 2020.',
  pageTitle: 'Normales climáticas por meses (1991–2020): el clima de tu zona',
  crumb: 'Normales climáticas',
  title: 'Normales climáticas mes a mes',
  lede: 'La máxima, la mínima, la lluvia y la nieve típicas de cada mes: las normales oficiales 1991–2020 de la NOAA en la estación estadounidense de larga serie más cercana y, en el resto del mundo, los promedios 1991–2020 del registro climático ERA5.',
  loading: 'Cargando las normales…',
  errorTitle: 'Las normales no están disponibles',
  errorText: 'No se pudo conectar con el archivo meteorológico. Inténtalo de nuevo en unos minutos.',
  none: (p) => `No se han podido calcular promedios mensuales para ${p}.`,
  yearAt: (w) => `Un año típico en ${w}`,
  summary: (s) =>
    (s.hot ? `El mes más cálido es ${s.hot.month}, con máximas medias de ${s.hot.deg}. ` : '') +
    (s.cold ? `El más frío, ${s.cold.month}, con mínimas de ${s.cold.deg}. ` : '') +
    (s.pcpn
      ? `Caen unos ${s.pcpn.amount} ${s.pcpn.unit === 'mm' ? 'milímetros' : 'pulgadas'} de lluvia y nieve fundida al año` +
        (s.wet ? `, sobre todo en ${s.wet}` : '') +
        (s.snow ? `, y ${s.snow.amount} ${s.snow.unit === 'cm' ? 'centímetros' : 'pulgadas'} de nieve` : '') +
        '.'
      : ''),
  stationNote: (d, p) => `Normales oficiales 1991–2020 de la NOAA para esta estación, a ${d} de ${p}.`,
  era5Note: (p) =>
    `Aquí no hay estación de EE. UU., así que son promedios 1991–2020 del reanálisis ERA5 para la celda de la rejilla (de unos 10 a 30 km de lado) en torno a ${p}. En terreno abierto se parecen a las normales de una estación; en costas y montañas pueden diferir unos grados.`,
  units: 'Unidades',
  imperial: '°F y pulgadas',
  metric: '°C y milímetros',
  chartLabel: (u) => `Temperatura máxima y mínima normal de cada mes, en °${u}.`,
  chartCaption: 'Cada barra va de la mínima normal a la máxima normal del mes.',
  tableRegion: 'Tabla de normales; en pantallas pequeñas se desplaza de lado',
  tableCaption: 'Normales mensuales de 1991 a 2020',
  cols: { month: 'Mes', high: 'Máxima', low: 'Mínima', avg: 'Media', rain: (u) => `Lluvia (${u})`, snow: (u) => `Nieve (${u})` },
  year: 'Año',
  noSnow: 'Aquí no se muestra la nieve: en muchos lugares la nevada del modelo se aleja mucho de la medida.',
  whatHeading: 'Qué son las normales climáticas',
  what1:
    'Las normales climáticas son promedios de 30 años que se actualizan cada diez; la serie actual abarca de 1991 a 2020. Describen un año típico, no lo que cabe esperar un día concreto: los meses reales se desvían bastante por arriba y por abajo. Como el clima se está calentando, los últimos años suelen ser más cálidos que estas normales.',
  what2:
    'En EE. UU., la NOAA publica normales oficiales para miles de estaciones. En otros países, los servicios meteorológicos nacionales publican las suyas para las estaciones principales; donde no tenemos ninguna, esta página promedia ERA5, una reconstrucción del tiempo pasado a partir de observaciones y un modelo meteorológico, durante los mismos 30 años.',
  what3: ['Compara este año en ', 'este año frente a lo normal (en inglés)', ', y los extremos en ', 'récords de hoy (en inglés)', '.'],
  credit:
    'Datos: normales climáticas de EE. UU. 1991–2020 de la NOAA, a través del servicio ACIS de los Centros Climáticos Regionales; fuera de EE. UU., ERA5 (Servicio de Cambio Climático de Copernicus) a través de Open-Meteo (CC BY 4.0).',
  faq: [
    {
      q: '¿Qué son las normales climáticas?',
      a: 'Promedios de 30 años de temperatura, lluvia y nieve para cada mes, ahora de 1991 a 2020, que se actualizan cada diez años. Describen lo típico de un lugar.',
    },
    {
      q: '¿Hay normales climáticas fuera de EE. UU.?',
      a: 'Los servicios meteorológicos nacionales publican normales para sus estaciones principales. Para los lugares sin estación estadounidense, esta página promedia 1991–2020 a partir de ERA5, una reconstrucción del tiempo pasado, así que tienes una máxima, una mínima y una lluvia típicas de cada mes en cualquier lugar del mundo.',
    },
  ],
};

const pt: ClimateNormalsMessages = {
  path: '/pt/normais-climatologicas',
  metaTitle: 'Normais climatológicas mês a mês (1991–2020) na sua região',
  description:
    'As temperaturas máximas e mínimas, a chuva e a neve normais de cada mês em qualquer lugar do mundo, com as médias climatológicas de 1991 a 2020.',
  pageTitle: 'Normais climatológicas mês a mês (1991–2020) na sua região',
  crumb: 'Normais climatológicas',
  title: 'Normais climatológicas mês a mês',
  lede: 'A máxima, a mínima, a chuva e a neve típicas de cada mês: as normais oficiais 1991–2020 da NOAA na estação americana de série longa mais próxima e, no resto do mundo, as médias 1991–2020 do registro climático ERA5.',
  loading: 'Carregando as normais…',
  errorTitle: 'As normais não estão disponíveis',
  errorText: 'Não foi possível conectar ao arquivo meteorológico. Tente de novo em alguns minutos.',
  none: (p) => `Não foi possível calcular médias mensais para ${p}.`,
  yearAt: (w) => `Um ano típico: ${w}`,
  summary: (s) =>
    (s.hot ? `O mês mais quente é ${s.hot.month}, com máximas médias de ${s.hot.deg}. ` : '') +
    (s.cold ? `O mais frio, ${s.cold.month}, com mínimas de ${s.cold.deg}. ` : '') +
    (s.pcpn
      ? `Caem cerca de ${s.pcpn.amount} ${s.pcpn.unit === 'mm' ? 'milímetros' : 'polegadas'} de chuva e neve derretida por ano` +
        (s.wet ? `, a maior parte em ${s.wet}` : '') +
        (s.snow ? `, e ${s.snow.amount} ${s.snow.unit === 'cm' ? 'centímetros' : 'polegadas'} de neve` : '') +
        '.'
      : ''),
  stationNote: (d, p) => `Normais oficiais 1991–2020 da NOAA para esta estação, a ${d} de ${p}.`,
  era5Note: (p) =>
    `Não há estação dos EUA aqui, então estas são médias 1991–2020 da reanálise ERA5 para a célula da grade (de uns 10 a 30 km de lado) em volta de ${p}. Em terreno aberto ficam perto das normais de uma estação; no litoral e nas montanhas podem diferir alguns graus.`,
  units: 'Unidades',
  imperial: '°F e polegadas',
  metric: '°C e milímetros',
  chartLabel: (u) => `Temperatura máxima e mínima normal de cada mês, em °${u}.`,
  chartCaption: 'Cada barra vai da mínima normal à máxima normal do mês.',
  tableRegion: 'Tabela de normais; em telas pequenas rola para o lado',
  tableCaption: 'Normais mensais de 1991 a 2020',
  cols: { month: 'Mês', high: 'Máxima', low: 'Mínima', avg: 'Média', rain: (u) => `Chuva (${u})`, snow: (u) => `Neve (${u})` },
  year: 'Ano',
  noSnow: 'A neve fica de fora aqui: em muitos lugares a neve do modelo fica bem longe da medida.',
  whatHeading: 'O que são as normais climatológicas',
  what1:
    'As normais climatológicas são médias de 30 anos, atualizadas a cada dez; a série atual cobre de 1991 a 2020. Elas descrevem um ano típico, não o que esperar num dia específico: os meses reais variam bastante para cima e para baixo. Como o clima está esquentando, os anos recentes tendem a ser mais quentes que essas normais.',
  what2:
    'Nos EUA, a NOAA publica normais oficiais para milhares de estações. Em outros países, os serviços meteorológicos nacionais, como o INMET no Brasil, publicam as suas para as estações principais; onde não temos nenhuma, esta página tira a média do ERA5, uma reconstrução do tempo passado a partir de observações e de um modelo meteorológico, nos mesmos 30 anos.',
  what3: ['Compare este ano em ', 'este ano contra o normal (em inglês)', ', e os extremos em ', 'recordes de hoje (em inglês)', '.'],
  credit:
    'Dados: normais climatológicas dos EUA 1991–2020 da NOAA, pelo serviço ACIS dos Centros Climáticos Regionais; fora dos EUA, ERA5 (Serviço de Mudanças Climáticas Copernicus) via Open-Meteo (CC BY 4.0).',
  faq: [
    {
      q: 'O que são normais climatológicas?',
      a: 'Médias de 30 anos de temperatura, chuva e neve para cada mês, hoje de 1991 a 2020, atualizadas a cada dez anos. Elas descrevem o que é típico de um lugar.',
    },
    {
      q: 'Existem normais climatológicas fora dos EUA?',
      a: 'Os serviços meteorológicos nacionais publicam normais para as suas estações principais. Para lugares sem estação americana, esta página tira a média de 1991–2020 do ERA5, uma reconstrução do tempo passado, e assim você tem máxima, mínima e chuva típicas de cada mês em qualquer lugar do mundo.',
    },
  ],
};

const de: ClimateNormalsMessages = {
  path: '/de/klimatabelle',
  metaTitle: 'Klimatabelle: Klimamittel 1991–2020 für jeden Monat und Ort',
  description:
    'Typische Höchst- und Tiefsttemperaturen, Niederschlag und Schnee für jeden Monat an jedem Ort der Welt, als Klimamittel der Jahre 1991 bis 2020.',
  pageTitle: 'Klimatabelle: Klimamittel 1991–2020 für jeden Monat und Ort',
  crumb: 'Klimatabelle',
  title: 'Klimatabelle: Klimamittel für jeden Monat',
  lede: 'Die typischen Höchst- und Tiefstwerte, Regen und Schnee jedes Monats: in den USA die offiziellen NOAA-Klimamittel 1991–2020 der nächsten Station mit langer Messreihe, überall sonst auf der Welt die Mittelwerte 1991–2020 aus dem Klimadatensatz ERA5.',
  loading: 'Klimamittel werden geladen…',
  errorTitle: 'Klimamittel sind nicht verfügbar',
  errorText: 'Das Wetterarchiv ist gerade nicht erreichbar. Versuchen Sie es in ein paar Minuten noch einmal.',
  none: (p) => `Für ${p} ließen sich keine Monatsmittel berechnen.`,
  yearAt: (w) => `Ein typisches Jahr in ${w}`,
  summary: (s) =>
    (s.hot ? `Wärmster Monat ist der ${s.hot.month} mit Tageshöchstwerten um ${s.hot.deg}. ` : '') +
    (s.cold ? `Am kältesten ist der ${s.cold.month} mit nächtlichen Tiefstwerten um ${s.cold.deg}. ` : '') +
    (s.pcpn
      ? `Im Jahr fallen etwa ${s.pcpn.amount} ${s.pcpn.unit === 'mm' ? 'Millimeter' : 'Zoll'} Niederschlag` +
        (s.wet ? `, am meisten im ${s.wet}` : '') +
        (s.snow ? `, dazu ${s.snow.amount} ${s.snow.unit === 'cm' ? 'Zentimeter' : 'Zoll'} Schnee` : '') +
        '.'
      : ''),
  stationNote: (d, p) => `Offizielle NOAA-Klimamittel 1991–2020 dieser Station, ${d} von ${p} entfernt.`,
  era5Note: (p) =>
    `Hier gibt es keine US-Station, daher sind dies Mittelwerte 1991–2020 aus der ERA5-Reanalyse für das Gitterfeld (etwa 10 bis 30 km breit) um ${p}. Im offenen Gelände liegen sie nah an Stationswerten, an Küsten und im Gebirge können sie um einige Grad abweichen.`,
  units: 'Einheiten',
  imperial: '°F und Zoll',
  metric: '°C und Millimeter',
  chartLabel: (u) => `Mittlere Höchst- und Tiefsttemperatur je Monat, in °${u}.`,
  chartCaption: 'Jeder Balken reicht vom mittleren Tiefstwert bis zum mittleren Höchstwert des Monats.',
  tableRegion: 'Klimatabelle, auf kleinen Bildschirmen seitlich scrollbar',
  tableCaption: 'Monatliche Klimamittel 1991 bis 2020',
  cols: { month: 'Monat', high: 'Höchstwert', low: 'Tiefstwert', avg: 'Mittel', rain: (u) => `Niederschlag (${u})`, snow: (u) => `Schnee (${u})` },
  year: 'Jahr',
  noSnow: 'Schnee fehlt hier: Der Schneefall des Modells weicht vielerorts stark vom gemessenen ab.',
  whatHeading: 'Was Klimamittel sind',
  what1:
    'Klimamittel (Klimanormalwerte) sind 30-jährige Durchschnitte, die alle zehn Jahre erneuert werden; der aktuelle Satz umfasst 1991 bis 2020. Sie beschreiben ein typisches Jahr, nicht das Wetter an einem bestimmten Tag: Echte Monate schwanken deutlich nach oben und unten. Weil sich das Klima erwärmt, fallen die letzten Jahre meist wärmer aus als diese Mittel.',
  what2:
    'In den USA veröffentlicht die NOAA offizielle Werte für Tausende Stationen. Anderswo veröffentlichen die nationalen Wetterdienste, etwa der Deutsche Wetterdienst, eigene Werte für ihre Hauptstationen; wo uns keine vorliegen, mittelt diese Seite ERA5, eine Rekonstruktion des vergangenen Wetters aus Beobachtungen und einem Wettermodell, über dieselben 30 Jahre.',
  what3: ['Wie dieses Jahr im Vergleich dasteht, zeigt ', 'dieses Jahr gegenüber normal (auf Englisch)', ', die Extreme ', 'Rekorde für heute (auf Englisch)', '.'],
  credit:
    'Daten: NOAA 1991–2020 U.S. Climate Normals über den ACIS-Dienst der Regional Climate Centers; außerhalb der USA ERA5 (Copernicus-Dienst zur Überwachung des Klimawandels) über Open-Meteo (CC BY 4.0).',
  faq: [
    {
      q: 'Was sind Klimamittel?',
      a: '30-jährige Durchschnitte von Temperatur, Niederschlag und Schnee für jeden Monat, derzeit für 1991 bis 2020, alle zehn Jahre erneuert. Sie beschreiben, was für einen Ort typisch ist.',
    },
    {
      q: 'Gibt es Klimamittel auch außerhalb der USA?',
      a: 'Die nationalen Wetterdienste veröffentlichen Klimamittel für ihre Hauptstationen. Für Orte ohne US-Station mittelt diese Seite die Jahre 1991–2020 aus ERA5, einer Rekonstruktion des vergangenen Wetters. So erhalten Sie überall auf der Welt typische Höchst- und Tiefstwerte und Niederschläge für jeden Monat.',
    },
  ],
};

const fr: ClimateNormalsMessages = {
  path: '/fr/normales-climatiques',
  metaTitle: 'Normales climatiques par mois (1991–2020) près de chez vous',
  description:
    'Les températures maximales et minimales, la pluie et la neige normales de chaque mois partout dans le monde, d’après les moyennes climatiques de 1991 à 2020.',
  pageTitle: 'Normales climatiques par mois (1991–2020) près de chez vous',
  crumb: 'Normales climatiques',
  title: 'Normales climatiques mois par mois',
  lede: 'La maximale, la minimale, la pluie et la neige habituelles de chaque mois : les normales officielles 1991–2020 de la NOAA à la station américaine de longue série la plus proche et, partout ailleurs dans le monde, les moyennes 1991–2020 de la réanalyse climatique ERA5.',
  loading: 'Chargement des normales…',
  errorTitle: 'Les normales ne sont pas disponibles',
  errorText: 'Impossible de joindre l’archive météo. Réessayez dans quelques minutes.',
  none: (p) => `Aucune moyenne mensuelle n’a pu être calculée pour ce lieu : ${p}.`,
  yearAt: (w) => `Une année type : ${w}`,
  summary: (s) =>
    (s.hot ? `Le mois le plus chaud est ${s.hot.month}, avec des maximales moyennes de ${s.hot.deg}. ` : '') +
    (s.cold ? `Le plus froid, ${s.cold.month}, descend à ${s.cold.deg} la nuit. ` : '') +
    (s.pcpn
      ? `Il tombe environ ${s.pcpn.amount} ${s.pcpn.unit === 'mm' ? 'millimètres' : 'pouces'} de pluie et de neige fondue par an` +
        (s.wet ? `, surtout en ${s.wet}` : '') +
        (s.snow ? `, et ${s.snow.amount} ${s.snow.unit === 'cm' ? 'centimètres' : 'pouces'} de neige` : '') +
        '.'
      : ''),
  stationNote: (d, p) => `Normales officielles 1991–2020 de la NOAA pour cette station, à ${d} de ce lieu : ${p}.`,
  era5Note: (p) =>
    `Pas de station américaine ici : ce sont donc les moyennes 1991–2020 de la réanalyse ERA5 pour la maille (de 10 à 30 km de côté environ) qui entoure ce lieu (${p}). En terrain dégagé, elles sont proches des normales d’une station ; sur les côtes et en montagne, elles peuvent s’en écarter de quelques degrés.`,
  units: 'Unités',
  imperial: '°F et pouces',
  metric: '°C et millimètres',
  chartLabel: (u) => `Températures maximale et minimale normales par mois, en °${u}.`,
  chartCaption: 'Chaque barre va de la minimale normale à la maximale normale du mois.',
  tableRegion: 'Tableau des normales, défilement horizontal sur petit écran',
  tableCaption: 'Normales mensuelles, 1991 à 2020',
  cols: { month: 'Mois', high: 'Maximale', low: 'Minimale', avg: 'Moyenne', rain: (u) => `Pluie (${u})`, snow: (u) => `Neige (${u})` },
  year: 'Année',
  noSnow: 'La neige n’est pas indiquée ici : en bien des endroits, les chutes de neige du modèle s’éloignent beaucoup de celles qui sont mesurées.',
  whatHeading: 'Ce que sont les normales',
  what1:
    'Les normales climatiques sont des moyennes sur 30 ans, mises à jour tous les dix ans ; la série actuelle couvre 1991 à 2020. Elles décrivent une année type, pas le temps d’un jour précis : les mois réels s’en écartent largement, au-dessus comme au-dessous. Comme le climat se réchauffe, les dernières années sont souvent plus chaudes que ces normales.',
  what2:
    'Aux États-Unis, la NOAA publie des normales officielles pour des milliers de stations. Ailleurs, les services météorologiques nationaux, comme Météo-France, publient les leurs pour leurs principales stations ; lorsque nous n’en avons pas, cette page fait la moyenne d’ERA5, une reconstitution du temps passé à partir d’observations et d’un modèle météo, sur les mêmes 30 ans.',
  what3: ['Comparez l’année en cours avec ', 'cette année par rapport à la normale (en anglais)', ', et voyez les extrêmes dans ', 'les records du jour (en anglais)', '.'],
  credit:
    'Données : normales climatiques 1991–2020 des États-Unis de la NOAA, via le service ACIS des Regional Climate Centers ; hors des États-Unis, ERA5 (service Copernicus concernant le changement climatique) via Open-Meteo (CC BY 4.0).',
  faq: [
    {
      q: 'Que sont les normales climatiques ?',
      a: 'Des moyennes sur 30 ans de la température, de la pluie et de la neige pour chaque mois, actuellement pour 1991 à 2020, mises à jour tous les dix ans. Elles décrivent ce qui est habituel en un lieu.',
    },
    {
      q: 'Existe-t-il des normales climatiques hors des États-Unis ?',
      a: 'Les services météorologiques nationaux publient des normales pour leurs principales stations. Pour les lieux sans station américaine, cette page fait la moyenne de 1991–2020 à partir d’ERA5, une reconstitution du temps passé : vous obtenez ainsi une maximale, une minimale et des pluies typiques pour chaque mois partout dans le monde.',
    },
  ],
};

export const CLIMATE_NORMALS_MESSAGES: Record<Locale, ClimateNormalsMessages> = { en, es, pt, de, fr };

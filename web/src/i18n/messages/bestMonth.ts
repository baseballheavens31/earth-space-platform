/** Best month to visit (/best-time-to-visit and twins): ten years of ERA5 weather by month. */
import type { Locale } from '../locales';
import type { Taste } from '../../lib/bestMonth';

export interface BestMonthMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  tasteLabel: string;
  tastes: Record<Taste, string>;
  loading: string;
  unavailable: string;
  retry: string;
  best: (months: string, place: string) => string;
  yourPlace: string;
  tableHeading: string;
  cols: {
    month: string;
    high: string;
    low: string;
    wet: string;
    rain: string;
    sun: string;
    daylight: string;
    muggy: string;
    score: string;
  };
  wettest: (month: string, mm: string, days: string) => string;
  driest: (month: string, mm: string) => string;
  muggiest: (month: string, pct: string) => string;
  muggyNone: string;
  chartLabel: (place: string) => string;
  chartKey: { high: string; low: string; rain: string };
  seaPre: string;
  seaLink: string;
  bestBadge: string;
  /** Shown without the weather records too (so in the prerendered page): how to read the table. */
  readHeading: string;
  read: string;
  howHeading: string;
  how: string;
  limits: string;
  credit: string;
}

const en: BestMonthMessages = {
  path: '/best-time-to-visit',
  home: 'Home',
  crumb: 'Best time to visit',
  metaTitle: 'Best time to visit anywhere: weather month by month',
  description:
    'The best months to visit any place for the weather: highs and lows, rain, sunshine, daylight and muggy days for every month, from ten years of records.',
  title: 'Best time to visit',
  lede: 'Which months usually have the most pleasant weather at a place, with the averages for every month of the year.',
  tasteLabel: 'I like it',
  tastes: {
    cool: 'Cool, for walking and cities (highs 10–18 °C, 50–64 °F)',
    mild: 'Mild (highs 18–26 °C, 64–79 °F)',
    warm: 'Warm (highs 24–32 °C, 75–90 °F)',
  },
  loading: 'Loading ten years of weather…',
  unavailable: 'The weather records are unavailable',
  retry: 'Try again in a few minutes.',
  best: (mo, p) => `The best weather in ${p} is usually in ${mo}.`,
  yourPlace: 'this place',
  tableHeading: 'Month by month',
  cols: {
    month: 'Month',
    high: 'Average high',
    low: 'Average low',
    wet: 'Rainy days',
    rain: 'Rain',
    sun: 'Sunshine a day',
    daylight: 'Daylight',
    muggy: 'Muggy days',
    score: 'Score',
  },
  bestBadge: 'Best',
  wettest: (m, mm, d) => `Wettest in ${m}, with about ${mm} on ${d} days.`,
  driest: (m, mm) => `Driest in ${m} (${mm}).`,
  muggiest: (m, p) => `Most humid in ${m}, when ${p} of days feel muggy.`,
  muggyNone: 'It rarely feels muggy here.',
  chartLabel: (p) => `Average high and low temperature and rain in each month at ${p}.`,
  chartKey: { high: 'Average high', low: 'Average low', rain: 'Rain (mm)' },
  seaPre: 'Going to the coast? See ',
  seaLink: 'the sea temperature in every month',
  readHeading: 'Reading the table',
  read:
    'The table gives ten-year averages for each calendar month: the daily high and low, the number of days with at least 1 mm of rain, the month’s total rain, hours of sunshine and of daylight a day, and the share of muggy days (a daily mean dew point of 16 °C, 61 °F, or more, when most people find the air sticky). Months marked Best score within half a point of the top month. Sunshine far below daylight means a cloudy month. South of the equator the seasons are reversed, and in much of the tropics the rainy season, more than the temperature, decides the best months.',
  howHeading: 'How the months are scored',
  how: 'Each month gets up to 10 points: up to 5 for highs in the range you chose (half a point less for every degree outside it), up to 2.5 for few days with 1 mm of rain or more, and up to 2.5 for sunshine (9 hours a day or more scores full marks). The averages come from the ERA5 reanalysis for 2016 to 2025, a reconstruction of past weather on a grid of about 25 km.',
  limits:
    'Weather is only part of the story: prices, crowds, festivals and things like hurricane or monsoon seasons matter too. A 25 km grid can blur the difference between a coast and the hills behind it.',
  credit: 'Data: ERA5 (Copernicus Climate Change Service, ECMWF) via Open-Meteo, CC BY 4.0.',
};

const es: BestMonthMessages = {
  path: '/es/mejor-epoca-para-viajar',
  home: 'Inicio',
  crumb: 'Mejor época para viajar',
  metaTitle: 'Mejor época para viajar a cualquier lugar: el tiempo mes a mes',
  description:
    'Los mejores meses para viajar a cualquier lugar según el tiempo: máximas y mínimas, lluvia, sol, luz del día y bochorno de cada mes, con diez años de datos.',
  title: 'Mejor época para viajar',
  lede: 'Qué meses suelen tener el tiempo más agradable en un lugar, con las medias de cada mes del año.',
  tasteLabel: 'Me gusta',
  tastes: {
    cool: 'Fresco, para caminar y ciudades (máximas de 10 a 18 °C)',
    mild: 'Templado (máximas de 18 a 26 °C)',
    warm: 'Cálido (máximas de 24 a 32 °C)',
  },
  loading: 'Cargando diez años de datos…',
  unavailable: 'Los datos del tiempo no están disponibles',
  retry: 'Vuelve a intentarlo en unos minutos.',
  best: (mo, p) => `El mejor tiempo en ${p} suele darse en ${mo}.`,
  yourPlace: 'este lugar',
  tableHeading: 'Mes a mes',
  cols: {
    month: 'Mes',
    high: 'Máxima media',
    low: 'Mínima media',
    wet: 'Días de lluvia',
    rain: 'Lluvia',
    sun: 'Sol al día',
    daylight: 'Luz del día',
    muggy: 'Días bochornosos',
    score: 'Puntos',
  },
  bestBadge: 'Mejor',
  wettest: (m, mm, d) => `Más lluvioso en ${m}, con unos ${mm} en ${d} días.`,
  driest: (m, mm) => `Más seco en ${m} (${mm}).`,
  muggiest: (m, p) => `Más húmedo en ${m}, cuando el ${p} de los días son bochornosos.`,
  muggyNone: 'Aquí rara vez hace bochorno.',
  chartLabel: (p) => `Temperatura máxima y mínima media y lluvia de cada mes en ${p}.`,
  chartKey: { high: 'Máxima media', low: 'Mínima media', rain: 'Lluvia (mm)' },
  seaPre: '¿Vas a la costa? Mira ',
  seaLink: 'la temperatura del mar de cada mes',
  readHeading: 'Cómo leer la tabla',
  read:
    'La tabla da las medias de diez años de cada mes del calendario: la máxima y la mínima diarias, los días con al menos 1 mm de lluvia, la lluvia total del mes, las horas de sol y de luz al día, y la parte de días bochornosos (con un punto de rocío medio diario de 16 °C o más, cuando la mayoría nota el aire pegajoso). Los meses marcados como Mejor quedan a medio punto o menos del mes con más puntos. Si las horas de sol quedan muy por debajo de las de luz, el mes es nuboso. Al sur del ecuador las estaciones van al revés, y en gran parte de los trópicos la época de lluvias, más que la temperatura, decide los mejores meses.',
  howHeading: 'Cómo se puntúan los meses',
  how: 'Cada mes recibe hasta 10 puntos: hasta 5 por máximas dentro del rango elegido (medio punto menos por cada grado fuera), hasta 2,5 por tener pocos días con 1 mm de lluvia o más, y hasta 2,5 por el sol (9 horas al día o más da la puntuación completa). Las medias proceden del reanálisis ERA5 de 2016 a 2025, una reconstrucción del tiempo pasado en una malla de unos 25 km.',
  limits:
    'El tiempo es solo una parte: los precios, las aglomeraciones, las fiestas y temporadas como la de huracanes o el monzón también cuentan. Una malla de 25 km puede difuminar la diferencia entre la costa y el interior cercano.',
  credit: 'Datos: ERA5 (Servicio de Cambio Climático de Copernicus, ECMWF) vía Open-Meteo, CC BY 4.0.',
};

const pt: BestMonthMessages = {
  path: '/pt/melhor-epoca-para-viajar',
  home: 'Início',
  crumb: 'Melhor época para viajar',
  metaTitle: 'Melhor época para viajar para qualquer lugar: o clima mês a mês',
  description:
    'Os melhores meses para viajar para qualquer lugar pelo clima: máximas e mínimas, chuva, sol, luz do dia e dias abafados de cada mês, com dez anos de dados.',
  title: 'Melhor época para viajar',
  lede: 'Quais meses costumam ter o tempo mais agradável num lugar, com as médias de cada mês do ano.',
  tasteLabel: 'Eu prefiro',
  tastes: {
    cool: 'Fresco, para caminhar e cidades (máximas de 10 a 18 °C)',
    mild: 'Ameno (máximas de 18 a 26 °C)',
    warm: 'Quente (máximas de 24 a 32 °C)',
  },
  loading: 'Carregando dez anos de dados…',
  unavailable: 'Os dados do tempo não estão disponíveis',
  retry: 'Tente de novo em alguns minutos.',
  best: (mo, p) => `O melhor tempo em ${p} costuma ser em ${mo}.`,
  yourPlace: 'este lugar',
  tableHeading: 'Mês a mês',
  cols: {
    month: 'Mês',
    high: 'Máxima média',
    low: 'Mínima média',
    wet: 'Dias de chuva',
    rain: 'Chuva',
    sun: 'Sol por dia',
    daylight: 'Luz do dia',
    muggy: 'Dias abafados',
    score: 'Pontos',
  },
  bestBadge: 'Melhor',
  wettest: (m, mm, d) => `Mais chuvoso em ${m}, com cerca de ${mm} em ${d} dias.`,
  driest: (m, mm) => `Mais seco em ${m} (${mm}).`,
  muggiest: (m, p) => `Mais úmido em ${m}, quando ${p} dos dias são abafados.`,
  muggyNone: 'Aqui raramente fica abafado.',
  chartLabel: (p) => `Temperatura máxima e mínima média e chuva em cada mês em ${p}.`,
  chartKey: { high: 'Máxima média', low: 'Mínima média', rain: 'Chuva (mm)' },
  seaPre: 'Vai para o litoral? Veja ',
  seaLink: 'a temperatura do mar em cada mês',
  readHeading: 'Como ler a tabela',
  read:
    'A tabela traz as médias de dez anos de cada mês do calendário: a máxima e a mínima diárias, os dias com pelo menos 1 mm de chuva, a chuva total do mês, as horas de sol e de luz por dia e a parte de dias abafados (ponto de orvalho médio diário de 16 °C ou mais, quando a maioria sente o ar pegajoso). Os meses marcados como Melhor ficam a meio ponto ou menos do mês com mais pontos. Se as horas de sol ficam muito abaixo das de luz, o mês é nublado. Ao sul do equador as estações são invertidas, e em boa parte dos trópicos a estação das chuvas, mais que a temperatura, decide os melhores meses.',
  howHeading: 'Como os meses são pontuados',
  how: 'Cada mês recebe até 10 pontos: até 5 por máximas dentro da faixa escolhida (meio ponto a menos por grau fora dela), até 2,5 por ter poucos dias com 1 mm de chuva ou mais, e até 2,5 pelo sol (9 horas por dia ou mais vale a nota máxima). As médias vêm da reanálise ERA5 de 2016 a 2025, uma reconstrução do tempo passado numa grade de cerca de 25 km.',
  limits:
    'O tempo é só uma parte: preços, lotação, festas e estações como a de furacões ou de monções também contam. Uma grade de 25 km pode misturar o litoral com as serras logo atrás.',
  credit: 'Dados: ERA5 (Serviço de Mudanças Climáticas do Copernicus, ECMWF) via Open-Meteo, CC BY 4.0.',
};

const de: BestMonthMessages = {
  path: '/de/beste-reisezeit',
  home: 'Startseite',
  crumb: 'Beste Reisezeit',
  metaTitle: 'Beste Reisezeit für jeden Ort: das Wetter Monat für Monat',
  description:
    'Die besten Reisemonate für jeden Ort nach dem Wetter: Höchst- und Tiefstwerte, Regen, Sonne, Tageslicht und schwüle Tage jedes Monats, aus zehn Jahren Daten.',
  title: 'Beste Reisezeit',
  lede: 'In welchen Monaten das Wetter an einem Ort meist am angenehmsten ist, mit den Mittelwerten für jeden Monat.',
  tasteLabel: 'Ich mag es',
  tastes: {
    cool: 'Kühl, zum Wandern und für Städte (Höchstwerte 10 bis 18 °C)',
    mild: 'Mild (Höchstwerte 18 bis 26 °C)',
    warm: 'Warm (Höchstwerte 24 bis 32 °C)',
  },
  loading: 'Zehn Jahre Wetterdaten werden geladen…',
  unavailable: 'Die Wetterdaten sind nicht erreichbar',
  retry: 'Versuchen Sie es in ein paar Minuten noch einmal.',
  best: (mo, p) => `Das beste Wetter in ${p} gibt es meist im ${mo}.`,
  yourPlace: 'diesem Ort',
  tableHeading: 'Monat für Monat',
  cols: {
    month: 'Monat',
    high: 'Mittleres Maximum',
    low: 'Mittleres Minimum',
    wet: 'Regentage',
    rain: 'Niederschlag',
    sun: 'Sonne pro Tag',
    daylight: 'Tageslicht',
    muggy: 'Schwüle Tage',
    score: 'Punkte',
  },
  bestBadge: 'Beste',
  wettest: (m, mm, d) => `Am nassesten im ${m}, mit etwa ${mm} an ${d} Tagen.`,
  driest: (m, mm) => `Am trockensten im ${m} (${mm}).`,
  muggiest: (m, p) => `Am schwülsten im ${m}, wenn ${p} der Tage schwül sind.`,
  muggyNone: 'Schwül ist es hier selten.',
  chartLabel: (p) => `Mittlere Höchst- und Tiefsttemperatur und Niederschlag in jedem Monat in ${p}.`,
  chartKey: { high: 'Mittleres Maximum', low: 'Mittleres Minimum', rain: 'Niederschlag (mm)' },
  seaPre: 'Ans Meer? Hier ist ',
  seaLink: 'die Wassertemperatur in jedem Monat',
  readHeading: 'So lesen Sie die Tabelle',
  read:
    'Die Tabelle zeigt für jeden Kalendermonat Mittelwerte aus zehn Jahren: Tageshöchst- und Tiefstwert, die Tage mit mindestens 1 mm Regen, die Regenmenge des Monats, Sonnenstunden und Tageslicht pro Tag und den Anteil schwüler Tage (mittlerer Taupunkt des Tages 16 °C oder mehr, wenn die meisten Menschen die Luft als drückend empfinden). Als Beste markierte Monate liegen höchstens einen halben Punkt hinter dem besten Monat. Liegen die Sonnenstunden weit unter dem Tageslicht, ist der Monat bewölkt. Südlich des Äquators sind die Jahreszeiten umgekehrt, und in weiten Teilen der Tropen entscheidet eher die Regenzeit als die Temperatur über die besten Monate.',
  howHeading: 'So werden die Monate bewertet',
  how: 'Jeder Monat erhält bis zu 10 Punkte: bis zu 5 für Höchstwerte im gewählten Bereich (pro Grad außerhalb einen halben Punkt weniger), bis zu 2,5 für wenige Tage mit 1 mm Regen oder mehr und bis zu 2,5 für Sonne (ab 9 Stunden am Tag die volle Punktzahl). Die Mittelwerte stammen aus der Reanalyse ERA5 für 2016 bis 2025, einer Rekonstruktion des vergangenen Wetters auf einem Raster von etwa 25 km.',
  limits:
    'Das Wetter ist nur ein Teil: Preise, Andrang, Feste und Zeiten wie Hurrikan- oder Monsunsaison zählen auch. Ein 25-km-Raster kann den Unterschied zwischen Küste und Hinterland verwischen.',
  credit: 'Daten: ERA5 (Copernicus-Dienst zum Klimawandel, EZMW) über Open-Meteo, CC BY 4.0.',
};

const fr: BestMonthMessages = {
  path: '/fr/meilleure-periode-pour-partir',
  home: 'Accueil',
  crumb: 'Meilleure période pour partir',
  metaTitle: 'Meilleure période pour partir : la météo mois par mois',
  description:
    'Les meilleurs mois pour partir n’importe où selon la météo : maximales et minimales, pluie, soleil, durée du jour et jours lourds de chaque mois, sur dix ans.',
  title: 'Meilleure période pour partir',
  lede: 'Les mois où le temps est en général le plus agréable dans un lieu, avec les moyennes de chaque mois de l’année.',
  tasteLabel: 'J’aime quand il fait',
  tastes: {
    cool: 'Frais, pour marcher et visiter les villes (maximales de 10 à 18 °C)',
    mild: 'Doux (maximales de 18 à 26 °C)',
    warm: 'Chaud (maximales de 24 à 32 °C)',
  },
  loading: 'Chargement de dix ans de météo…',
  unavailable: 'Les données météo sont indisponibles',
  retry: 'Réessayez dans quelques minutes.',
  best: (mo, p) => `Le meilleur temps à ${p} est en général en ${mo}.`,
  yourPlace: 'ce lieu',
  tableHeading: 'Mois par mois',
  cols: {
    month: 'Mois',
    high: 'Maximale moyenne',
    low: 'Minimale moyenne',
    wet: 'Jours de pluie',
    rain: 'Pluie',
    sun: 'Soleil par jour',
    daylight: 'Durée du jour',
    muggy: 'Jours lourds',
    score: 'Points',
  },
  bestBadge: 'Meilleur',
  wettest: (m, mm, d) => `Le plus pluvieux en ${m}, avec environ ${mm} sur ${d} jours.`,
  driest: (m, mm) => `Le plus sec en ${m} (${mm}).`,
  muggiest: (m, p) => `Le plus humide en ${m}, où ${p} des jours sont lourds.`,
  muggyNone: 'Il fait rarement lourd ici.',
  chartLabel: (p) => `Températures maximales et minimales moyennes et pluie de chaque mois à ${p}.`,
  chartKey: { high: 'Maximale moyenne', low: 'Minimale moyenne', rain: 'Pluie (mm)' },
  seaPre: 'Vous allez au bord de la mer ? Voir ',
  seaLink: 'la température de la mer chaque mois',
  readHeading: 'Lire le tableau',
  read:
    'Le tableau donne les moyennes sur dix ans de chaque mois du calendrier : maximale et minimale du jour, jours avec au moins 1 mm de pluie, pluie totale du mois, heures de soleil et de jour par jour, et part des jours lourds (point de rosée moyen du jour de 16 °C ou plus, quand la plupart des gens trouvent l’air moite). Les mois marqués Meilleur sont à un demi-point ou moins du mois le mieux noté. Si les heures de soleil restent bien en dessous des heures de jour, le mois est nuageux. Au sud de l’équateur les saisons sont inversées, et dans une grande partie des tropiques c’est la saison des pluies, plus que la température, qui fait les meilleurs mois.',
  howHeading: 'Comment les mois sont notés',
  how: 'Chaque mois reçoit jusqu’à 10 points : jusqu’à 5 pour des maximales dans la plage choisie (un demi-point de moins par degré en dehors), jusqu’à 2,5 pour peu de jours avec 1 mm de pluie ou plus, et jusqu’à 2,5 pour le soleil (9 heures par jour ou plus donne la note maximale). Les moyennes viennent de la réanalyse ERA5 pour 2016 à 2025, une reconstitution du temps passé sur une grille d’environ 25 km.',
  limits:
    'La météo n’est qu’une partie de l’histoire : prix, affluence, fêtes et saisons comme celle des ouragans ou de la mousson comptent aussi. Une grille de 25 km peut confondre la côte et l’arrière-pays.',
  credit: 'Données : ERA5 (service Copernicus sur le changement climatique, CEPMMT) via Open-Meteo, CC BY 4.0.',
};

export const BEST_MONTH_MESSAGES: Record<Locale, BestMonthMessages> = { en, es, pt, de, fr };

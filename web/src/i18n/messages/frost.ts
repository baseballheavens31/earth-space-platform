/** Frost dates (/frost-dates and twins): last spring and first autumn frost for any place, from 30 years of ERA5. */
import type { Locale } from '../locales';

export interface FrostMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  thresholdLabel: string;
  frost: string;
  hardFreeze: string;
  loading: string;
  unavailable: string;
  retry: string;
  lastHeading: string;
  firstHeading: string;
  typically: (date: string) => string;
  lateYear: (date: string) => string;
  earlyYear: (date: string) => string;
  season: (days: string) => string;
  planting: (date: string) => string;
  rare: (n: number, of: number) => string;
  never: (of: number) => string;
  everyMonth: string;
  basedOn: (place: string, of: number) => string;
  caveatsHeading: string;
  caveats: string[];
  methodHeading: string;
  method: string;
  credit: string;
}

const en: FrostMessages = {
  path: '/frost-dates',
  home: 'Home',
  crumb: 'Frost dates',
  metaTitle: 'Frost dates: last spring frost and first fall frost near you',
  description: 'When the last spring frost and the first fall frost usually come, for any place, from 30 years of daily low temperatures, with the safe date for planting out.',
  title: 'Frost dates',
  lede: 'When the last frost of spring and the first frost of fall usually come where you are, worked out from 30 years of daily low temperatures.',
  thresholdLabel: 'Count as frost',
  frost: 'Frost: 0 °C (32 °F)',
  hardFreeze: 'Hard freeze: −2 °C (28 °F)',
  loading: 'Working through 30 years of daily lows…',
  unavailable: 'The temperature record is unavailable',
  retry: 'Try again in a minute.',
  lastHeading: 'Last frost in spring',
  firstHeading: 'First frost in fall',
  typically: (d) => `Usually around ${d}`,
  lateYear: (d) => `1 year in 10, later than ${d}`,
  earlyYear: (d) => `1 year in 10, before ${d}`,
  season: (n) => `The frost-free season usually lasts about ${n} days.`,
  planting: (d) => `Frost-tender plants such as tomatoes and beans are safest outside from ${d}, when the last frost has passed in 9 years out of 10.`,
  rare: (n, of) => `Frost is rare here: it happened in ${n} of the last ${of} years, too few for typical dates.`,
  never: (of) => `No frost in any of the last ${of} years.`,
  everyMonth: 'Frost can happen in any month here, so there is no reliable frost-free season.',
  basedOn: (p, of) => `For ${p}, from ${of} years of records (1996–2025).`,
  caveatsHeading: 'How far to trust these dates',
  caveats: [
    'The record covers squares about 25 km across, so it smooths out local differences. Valleys, hollows and open countryside can be colder on clear nights than the figures here; city centres and coasts are often milder.',
    'Frost is counted when the air 2 m above the ground reaches the threshold. On clear, calm nights frost can form on the ground and on plants while the air is a little above 0 °C.',
    'These are past patterns, not a forecast: check the forecast for the coming nights before planting out.',
  ],
  methodHeading: 'How it is worked out',
  method:
    'Daily minimum temperatures for 1996 to 2025. For each year, the last day at or below the threshold before midsummer and the first one after it. The typical date is the middle of the 30 years; the 1-in-10 dates are the 10th and 90th percentiles.',
  credit: 'Temperatures: ERA5 reanalysis (Copernicus Climate Change Service) via Open-Meteo, CC BY 4.0.',
};

const es: FrostMessages = {
  path: '/es/heladas',
  home: 'Inicio',
  crumb: 'Fechas de heladas',
  metaTitle: 'Fechas de heladas: última helada de primavera y primera de otoño',
  description: 'Cuándo suele llegar la última helada de primavera y la primera de otoño en cualquier lugar, según 30 años de temperaturas mínimas, y cuándo plantar sin riesgo.',
  title: 'Fechas de heladas',
  lede: 'Cuándo suelen llegar la última helada de la primavera y la primera del otoño donde estás, calculado con 30 años de temperaturas mínimas diarias.',
  thresholdLabel: 'Contar como helada',
  frost: 'Helada: 0 °C',
  hardFreeze: 'Helada fuerte: −2 °C',
  loading: 'Analizando 30 años de temperaturas mínimas…',
  unavailable: 'El registro de temperaturas no está disponible',
  retry: 'Vuelve a intentarlo en un minuto.',
  lastHeading: 'Última helada de primavera',
  firstHeading: 'Primera helada de otoño',
  typically: (d) => `Suele ser hacia el ${d}`,
  lateYear: (d) => `1 año de cada 10, después del ${d}`,
  earlyYear: (d) => `1 año de cada 10, antes del ${d}`,
  season: (n) => `La temporada sin heladas suele durar unos ${n} días.`,
  planting: (d) => `Las plantas sensibles a la helada, como tomates y judías, están más seguras fuera a partir del ${d}, cuando la última helada ya ha pasado 9 años de cada 10.`,
  rare: (n, of) => `Aquí las heladas son raras: hubo en ${n} de los últimos ${of} años, muy pocas para dar fechas típicas.`,
  never: (of) => `Ninguna helada en los últimos ${of} años.`,
  everyMonth: 'Aquí puede helar en cualquier mes, así que no hay una temporada sin heladas fiable.',
  basedOn: (p, of) => `${p}, con ${of} años de registros (1996–2025).`,
  caveatsHeading: 'Hasta qué punto fiarse de estas fechas',
  caveats: [
    'El registro usa cuadrados de unos 25 km de lado, así que suaviza las diferencias locales. Los valles, las hondonadas y el campo abierto pueden ser más fríos en noches despejadas; el centro de las ciudades y la costa suelen ser más templados.',
    'La helada se cuenta cuando el aire a 2 m del suelo llega al umbral. En noches despejadas y sin viento puede helar en el suelo y en las plantas con el aire algo por encima de 0 °C.',
    'Son patrones del pasado, no un pronóstico: consulta el pronóstico de las próximas noches antes de plantar.',
  ],
  methodHeading: 'Cómo se calcula',
  method:
    'Temperaturas mínimas diarias de 1996 a 2025. Para cada año, el último día en el umbral o por debajo antes de pleno verano y el primero después. La fecha típica es la mediana de los 30 años; las fechas de 1 de cada 10 son los percentiles 10 y 90.',
  credit: 'Temperaturas: reanálisis ERA5 (Servicio de Cambio Climático de Copernicus) vía Open-Meteo, CC BY 4.0.',
};

const pt: FrostMessages = {
  path: '/pt/geadas',
  home: 'Início',
  crumb: 'Datas de geada',
  metaTitle: 'Datas de geada: última geada do inverno e primeira do outono',
  description: 'Quando costumam ocorrer a primeira e a última geada do ano em qualquer lugar, com base em 30 anos de temperaturas mínimas, e quando plantar sem risco.',
  title: 'Datas de geada',
  lede: 'Quando costumam ocorrer a primeira geada do outono e a última do fim do inverno onde você está, calculado com 30 anos de temperaturas mínimas diárias.',
  thresholdLabel: 'Contar como geada',
  frost: 'Geada: 0 °C',
  hardFreeze: 'Geada forte: −2 °C',
  loading: 'Analisando 30 anos de temperaturas mínimas…',
  unavailable: 'O registro de temperaturas não está disponível',
  retry: 'Tente de novo em um minuto.',
  lastHeading: 'Última geada (fim do inverno e primavera)',
  firstHeading: 'Primeira geada (outono)',
  typically: (d) => `Costuma ser por volta de ${d}`,
  lateYear: (d) => `1 ano em cada 10, depois de ${d}`,
  earlyYear: (d) => `1 ano em cada 10, antes de ${d}`,
  season: (n) => `A temporada sem geada costuma durar uns ${n} dias.`,
  planting: (d) => `Plantas sensíveis à geada, como tomate e feijão, ficam mais seguras ao ar livre a partir de ${d}, quando a última geada já passou em 9 de cada 10 anos.`,
  rare: (n, of) => `A geada é rara aqui: aconteceu em ${n} dos últimos ${of} anos, poucas vezes para indicar datas típicas.`,
  never: (of) => `Nenhuma geada nos últimos ${of} anos.`,
  everyMonth: 'Aqui pode gear em qualquer mês, então não há uma temporada sem geada confiável.',
  basedOn: (p, of) => `${p}, com ${of} anos de registros (1996–2025).`,
  caveatsHeading: 'Até que ponto confiar nessas datas',
  caveats: [
    'O registro usa quadrados de uns 25 km de lado, então suaviza diferenças locais. Vales, baixadas e campo aberto podem ficar mais frios em noites limpas; centros urbanos e o litoral costumam ser mais amenos.',
    'A geada é contada quando o ar a 2 m do chão chega ao limite. Em noites limpas e sem vento, pode gear no chão e nas plantas com o ar um pouco acima de 0 °C.',
    'São padrões do passado, não uma previsão: confira a previsão das próximas noites antes de plantar.',
  ],
  methodHeading: 'Como é calculado',
  method:
    'Temperaturas mínimas diárias de 1996 a 2025. Para cada ano, o último dia no limite ou abaixo antes do auge do verão e o primeiro depois dele. A data típica é a mediana dos 30 anos; as datas de 1 em cada 10 são os percentis 10 e 90.',
  credit: 'Temperaturas: reanálise ERA5 (Serviço de Mudanças Climáticas Copernicus) via Open-Meteo, CC BY 4.0.',
};

const de: FrostMessages = {
  path: '/de/frosttermine',
  home: 'Startseite',
  crumb: 'Frosttermine',
  metaTitle: 'Frosttermine: letzter Frost im Frühjahr, erster Frost im Herbst',
  description: 'Wann der letzte Frühjahrsfrost und der erste Herbstfrost meist kommen, für jeden Ort, aus 30 Jahren täglicher Tiefstwerte, mit dem sicheren Termin zum Auspflanzen.',
  title: 'Frosttermine',
  lede: 'Wann der letzte Frost im Frühjahr und der erste im Herbst bei Ihnen meist kommen, berechnet aus 30 Jahren täglicher Tiefsttemperaturen.',
  thresholdLabel: 'Als Frost zählen',
  frost: 'Frost: 0 °C',
  hardFreeze: 'Strenger Frost: −2 °C',
  loading: '30 Jahre Tiefstwerte werden ausgewertet…',
  unavailable: 'Die Temperaturdaten sind nicht verfügbar',
  retry: 'Versuchen Sie es in einer Minute noch einmal.',
  lastHeading: 'Letzter Frost im Frühjahr',
  firstHeading: 'Erster Frost im Herbst',
  typically: (d) => `Meist um den ${d}`,
  lateYear: (d) => `1 Jahr von 10 später als ${d}`,
  earlyYear: (d) => `1 Jahr von 10 vor dem ${d}`,
  season: (n) => `Die frostfreie Zeit dauert meist etwa ${n} Tage.`,
  planting: (d) => `Frostempfindliche Pflanzen wie Tomaten und Bohnen sind ab dem ${d} draußen am sichersten: Dann ist der letzte Frost in 9 von 10 Jahren vorbei.`,
  rare: (n, of) => `Frost ist hier selten: Es gab ihn in ${n} der letzten ${of} Jahre, zu selten für typische Termine.`,
  never: (of) => `Kein Frost in den letzten ${of} Jahren.`,
  everyMonth: 'Frost ist hier in jedem Monat möglich, eine verlässliche frostfreie Zeit gibt es nicht.',
  basedOn: (p, of) => `${p}, aus ${of} Jahren Daten (1996–2025).`,
  caveatsHeading: 'Wie verlässlich diese Termine sind',
  caveats: [
    'Die Daten beruhen auf Quadraten von etwa 25 km Seitenlänge und glätten örtliche Unterschiede. Täler, Senken und offenes Land können in klaren Nächten kälter sein als hier angegeben; Innenstädte und Küsten sind oft milder.',
    'Frost zählt, wenn die Luft 2 m über dem Boden den Grenzwert erreicht. In klaren, windstillen Nächten kann sich Bodenfrost auf Boden und Pflanzen bilden, während die Luft knapp über 0 °C bleibt.',
    'Das sind Muster der Vergangenheit, keine Vorhersage: Prüfen Sie vor dem Auspflanzen die Vorhersage für die nächsten Nächte.',
  ],
  methodHeading: 'Wie gerechnet wird',
  method:
    'Tägliche Tiefsttemperaturen von 1996 bis 2025. Für jedes Jahr der letzte Tag am oder unter dem Grenzwert vor dem Hochsommer und der erste danach. Der typische Termin ist der Median der 30 Jahre; die 1-von-10-Termine sind das 10. und 90. Perzentil.',
  credit: 'Temperaturen: ERA5-Reanalyse (Copernicus-Dienst zur Überwachung des Klimawandels) über Open-Meteo, CC BY 4.0.',
};

const fr: FrostMessages = {
  path: '/fr/gelees',
  home: 'Accueil',
  crumb: 'Dates de gelée',
  metaTitle: 'Dates de gelée : dernière gelée de printemps, première d’automne',
  description: 'Quand arrivent en général la dernière gelée de printemps et la première d’automne, pour n’importe quel lieu, d’après 30 ans de températures minimales.',
  title: 'Dates de gelée',
  lede: 'Quand arrivent en général la dernière gelée du printemps et la première de l’automne chez vous, calculé à partir de 30 ans de températures minimales quotidiennes.',
  thresholdLabel: 'Compter comme gelée',
  frost: 'Gelée : 0 °C',
  hardFreeze: 'Forte gelée : −2 °C',
  loading: 'Analyse de 30 ans de températures minimales…',
  unavailable: 'Les relevés de température ne sont pas disponibles',
  retry: 'Réessayez dans une minute.',
  lastHeading: 'Dernière gelée de printemps',
  firstHeading: 'Première gelée d’automne',
  typically: (d) => `En général vers le ${d}`,
  lateYear: (d) => `1 année sur 10, après le ${d}`,
  earlyYear: (d) => `1 année sur 10, avant le ${d}`,
  season: (n) => `La saison sans gelée dure en général environ ${n} jours.`,
  planting: (d) => `Les plantes sensibles au gel, comme les tomates et les haricots, sont plus sûres dehors à partir du ${d} : la dernière gelée est alors passée 9 années sur 10.`,
  rare: (n, of) => `Le gel est rare ici : il y en a eu ${n} des ${of} dernières années, trop peu pour donner des dates habituelles.`,
  never: (of) => `Aucune gelée ces ${of} dernières années.`,
  everyMonth: 'Il peut geler n’importe quel mois ici : il n’y a pas de saison sans gelée fiable.',
  basedOn: (p, of) => `${p}, d’après ${of} ans de relevés (1996–2025).`,
  caveatsHeading: 'Quelle confiance accorder à ces dates',
  caveats: [
    'Les relevés portent sur des carrés d’environ 25 km de côté et lissent les différences locales. Les vallées, les cuvettes et la campagne ouverte peuvent être plus froides par nuit claire ; les centres-villes et les côtes sont souvent plus doux.',
    'La gelée est comptée quand l’air à 2 m du sol atteint le seuil. Par nuit claire et sans vent, il peut geler au sol et sur les plantes alors que l’air reste un peu au-dessus de 0 °C.',
    'Ce sont des tendances passées, pas une prévision : consultez la prévision des prochaines nuits avant de planter.',
  ],
  methodHeading: 'Comment c’est calculé',
  method:
    'Températures minimales quotidiennes de 1996 à 2025. Pour chaque année, le dernier jour au seuil ou en dessous avant le cœur de l’été et le premier après. La date habituelle est la médiane des 30 ans ; les dates « 1 année sur 10 » sont les 10e et 90e centiles.',
  credit: 'Températures : réanalyse ERA5 (service Copernicus concernant le changement climatique) via Open-Meteo, CC BY 4.0.',
};

export const FROST_MESSAGES: Record<Locale, FrostMessages> = { en, es, pt, de, fr };

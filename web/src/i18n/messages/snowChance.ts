/** Snow chance on a date (/white-christmas-odds and twins): 30 years of ERA5-Land via Open-Meteo. */
import type { Locale } from '../locales';

export interface SnowChanceMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  dateLabel: string;
  christmas: string;
  loading: (done: number, total: number) => string;
  unavailable: string;
  retry: string;
  odds: (white: number, years: number, date: string) => string;
  fell: (n: number, years: number) => string;
  lastWhite: (year: number) => string;
  neverWhite: string;
  yearsHeading: string;
  cols: { year: string; ground: string; fell: string };
  howHeading: string;
  how: string;
  limits: string;
  credit: string;
}

const en: SnowChanceMessages = {
  path: '/white-christmas-odds',
  home: 'Home',
  crumb: 'White Christmas odds',
  metaTitle: 'White Christmas odds: how often is there snow on the ground?',
  description:
    'How often there has been snow on the ground at Christmas, or on any date, where you live: 30 years of records, year by year, with snowfall too.',
  title: 'White Christmas odds',
  lede: 'How often there was snow on the ground on Christmas morning, or any other date, over the last 30 years where you live.',
  dateLabel: 'Date',
  christmas: 'Christmas Day',
  loading: (d, t) => `Looking up 30 years of snow… ${d} of ${t}`,
  unavailable: 'The snow records are unavailable',
  retry: 'Try again in a few minutes.',
  odds: (w, y, d) => `There was snow on the ground on the morning of ${d} in ${w} of the last ${y} years.`,
  fell: (n, y) => `Snow fell during the day in ${n} of ${y} years.`,
  lastWhite: (y) => `The most recent was ${y}.`,
  neverWhite: 'None of those years had snow on the ground.',
  yearsHeading: 'Year by year',
  cols: { year: 'Year', ground: 'Snow on the ground, 7 am', fell: 'Snowfall that day' },
  howHeading: 'How this is worked out',
  how: 'For each year from 1996 to 2025, the page looks up the ERA5-Land reanalysis, a reconstruction of past weather on a grid of about 9 km, for the place and date you chose. It counts a year as white when 2.5 cm (1 inch) or more of snow lay on the ground at 7 am, the definition the US National Weather Service uses for a white Christmas. Snowfall is the snow that fell during that day.',
  limits:
    'ERA5-Land tends to overestimate snow depth, and a 9 km grid square can hide big differences between a valley and the hills around it, so treat the count as a guide. Some weather services count a single snowflake as a white Christmas, which is why the snowfall column is shown too.',
  credit: 'Data: ERA5-Land (Copernicus Climate Change Service, ECMWF) via Open-Meteo, CC BY 4.0.',
};

const es: SnowChanceMessages = {
  path: '/es/probabilidad-de-nieve-en-navidad',
  home: 'Inicio',
  crumb: 'Nieve en Navidad',
  metaTitle: '¿Nevará en Navidad? Probabilidad de nieve en el suelo',
  description:
    'Cuántas veces ha habido nieve en el suelo en Navidad, o en cualquier fecha, donde vives: 30 años de registros, año a año, con la nevada de cada día.',
  title: '¿Nieve en Navidad?',
  lede: 'Cuántas veces hubo nieve en el suelo la mañana de Navidad, o de cualquier otra fecha, en los últimos 30 años donde vives.',
  dateLabel: 'Fecha',
  christmas: 'Día de Navidad',
  loading: (d, t) => `Consultando 30 años de nieve… ${d} de ${t}`,
  unavailable: 'Los registros de nieve no están disponibles',
  retry: 'Vuelve a intentarlo en unos minutos.',
  odds: (w, y, d) => `Hubo nieve en el suelo la mañana del ${d} en ${w} de los últimos ${y} años.`,
  fell: (n, y) => `Nevó durante el día en ${n} de ${y} años.`,
  lastWhite: (y) => `La más reciente fue en ${y}.`,
  neverWhite: 'Ninguno de esos años hubo nieve en el suelo.',
  yearsHeading: 'Año a año',
  cols: { year: 'Año', ground: 'Nieve en el suelo, 7:00', fell: 'Nevada del día' },
  howHeading: 'Cómo se calcula',
  how: 'Para cada año de 1996 a 2025, la página consulta el reanálisis ERA5-Land, una reconstrucción del tiempo pasado en una malla de unos 9 km, para el lugar y la fecha elegidos. Cuenta un año como blanco cuando a las 7 de la mañana había 2,5 cm o más de nieve en el suelo, la definición que usa el Servicio Meteorológico Nacional de EE. UU. para una Navidad blanca. La nevada es la nieve que cayó ese día.',
  limits:
    'ERA5-Land tiende a sobrestimar el espesor de la nieve, y una celda de 9 km puede ocultar grandes diferencias entre un valle y las montañas que lo rodean, así que toma el recuento como orientación. Algunos servicios meteorológicos cuentan un solo copo como Navidad blanca; por eso se muestra también la nevada.',
  credit: 'Datos: ERA5-Land (Servicio de Cambio Climático de Copernicus, ECMWF) vía Open-Meteo, CC BY 4.0.',
};

const pt: SnowChanceMessages = {
  path: '/pt/chance-de-neve-no-natal',
  home: 'Início',
  crumb: 'Neve no Natal',
  metaTitle: 'Vai ter neve no Natal? Chance de neve no chão',
  description:
    'Quantas vezes houve neve no chão no Natal, ou em qualquer data, onde você mora: 30 anos de registros, ano a ano, com a neve que caiu em cada dia.',
  title: 'Neve no Natal?',
  lede: 'Quantas vezes houve neve no chão na manhã de Natal, ou de qualquer outra data, nos últimos 30 anos onde você mora.',
  dateLabel: 'Data',
  christmas: 'Dia de Natal',
  loading: (d, t) => `Consultando 30 anos de neve… ${d} de ${t}`,
  unavailable: 'Os registros de neve não estão disponíveis',
  retry: 'Tente de novo em alguns minutos.',
  odds: (w, y, d) => `Havia neve no chão na manhã de ${d} em ${w} dos últimos ${y} anos.`,
  fell: (n, y) => `Nevou durante o dia em ${n} de ${y} anos.`,
  lastWhite: (y) => `A mais recente foi em ${y}.`,
  neverWhite: 'Em nenhum desses anos havia neve no chão.',
  yearsHeading: 'Ano a ano',
  cols: { year: 'Ano', ground: 'Neve no chão, 7h', fell: 'Neve que caiu no dia' },
  howHeading: 'Como é calculado',
  how: 'Para cada ano de 1996 a 2025, a página consulta a reanálise ERA5-Land, uma reconstrução do tempo passado numa grade de cerca de 9 km, para o lugar e a data escolhidos. Um ano conta como branco quando havia 2,5 cm ou mais de neve no chão às 7h, a definição que o Serviço Nacional de Meteorologia dos EUA usa para um Natal branco. A neve que caiu é a que caiu naquele dia.',
  limits:
    'O ERA5-Land tende a superestimar a espessura da neve, e uma célula de 9 km pode esconder grandes diferenças entre um vale e as montanhas em volta, então use a contagem como referência. Alguns serviços meteorológicos contam um único floco como Natal branco; por isso a neve que caiu também aparece.',
  credit: 'Dados: ERA5-Land (Serviço de Alterações Climáticas do Copernicus, ECMWF) via Open-Meteo, CC BY 4.0.',
};

const de: SnowChanceMessages = {
  path: '/de/weisse-weihnachten-wahrscheinlichkeit',
  home: 'Startseite',
  crumb: 'Weiße Weihnachten',
  metaTitle: 'Weiße Weihnachten: Wie oft lag bei Ihnen Schnee?',
  description:
    'Wie oft an Weihnachten oder an jedem anderen Tag bei Ihnen Schnee lag: 30 Jahre Daten, Jahr für Jahr, mit dem Neuschnee jedes Tages.',
  title: 'Weiße Weihnachten?',
  lede: 'Wie oft in den letzten 30 Jahren an Ihrem Ort am Weihnachtsmorgen, oder an jedem anderen Datum, Schnee lag.',
  dateLabel: 'Datum',
  christmas: 'Erster Weihnachtstag',
  loading: (d, t) => `30 Jahre Schneedaten werden abgefragt… ${d} von ${t}`,
  unavailable: 'Die Schneedaten sind nicht erreichbar',
  retry: 'Versuchen Sie es in ein paar Minuten noch einmal.',
  odds: (w, y, d) => `Am Morgen des ${d} lag in ${w} der letzten ${y} Jahre Schnee.`,
  fell: (n, y) => `In ${n} von ${y} Jahren fiel an diesem Tag Schnee.`,
  lastWhite: (y) => `Zuletzt ${y}.`,
  neverWhite: 'In keinem dieser Jahre lag Schnee.',
  yearsHeading: 'Jahr für Jahr',
  cols: { year: 'Jahr', ground: 'Schneehöhe um 7 Uhr', fell: 'Neuschnee am Tag' },
  howHeading: 'So wird gerechnet',
  how: 'Für jedes Jahr von 1996 bis 2025 fragt die Seite die Reanalyse ERA5-Land ab, eine Rekonstruktion des vergangenen Wetters auf einem Raster von etwa 9 km, für Ort und Datum Ihrer Wahl. Ein Jahr zählt als weiß, wenn um 7 Uhr mindestens 2,5 cm Schnee lagen, wie es der US-Wetterdienst für weiße Weihnachten festlegt. Neuschnee ist der Schnee, der an diesem Tag fiel.',
  limits:
    'ERA5-Land überschätzt die Schneehöhe eher, und ein Rasterfeld von 9 km kann große Unterschiede zwischen Tal und Höhen verdecken. Nehmen Sie die Zahl daher als Anhaltspunkt.',
  credit: 'Daten: ERA5-Land (Copernicus-Dienst zum Klimawandel, EZMW) über Open-Meteo, CC BY 4.0.',
};

const fr: SnowChanceMessages = {
  path: '/fr/noel-blanc-probabilite',
  home: 'Accueil',
  crumb: 'Noël blanc',
  metaTitle: 'Noël blanc : y a-t-il souvent de la neige au sol ?',
  description:
    'Combien de fois il y a eu de la neige au sol à Noël, ou à toute autre date, chez vous : 30 ans de données, année par année, avec les chutes de neige.',
  title: 'Noël blanc ?',
  lede: 'Combien de fois il y avait de la neige au sol au matin de Noël, ou d’une autre date, ces 30 dernières années chez vous.',
  dateLabel: 'Date',
  christmas: 'Jour de Noël',
  loading: (d, t) => `Consultation de 30 ans de neige… ${d} sur ${t}`,
  unavailable: 'Les données de neige sont indisponibles',
  retry: 'Réessayez dans quelques minutes.',
  odds: (w, y, d) => `Il y avait de la neige au sol le matin du ${d} ${w} années sur les ${y} dernières.`,
  fell: (n, y) => `Il a neigé dans la journée ${n} années sur ${y}.`,
  lastWhite: (y) => `La plus récente : ${y}.`,
  neverWhite: 'Aucune de ces années n’avait de neige au sol.',
  yearsHeading: 'Année par année',
  cols: { year: 'Année', ground: 'Neige au sol à 7 h', fell: 'Chute de neige du jour' },
  howHeading: 'Comment c’est calculé',
  how: 'Pour chaque année de 1996 à 2025, la page consulte la réanalyse ERA5-Land, une reconstitution du temps passé sur une grille d’environ 9 km, pour le lieu et la date choisis. Une année compte comme blanche quand 2,5 cm de neige ou plus couvraient le sol à 7 h, la définition du service météorologique américain pour un Noël blanc. La chute de neige est la neige tombée ce jour-là.',
  limits:
    'ERA5-Land a tendance à surestimer l’épaisseur de neige, et une maille de 9 km peut masquer de grands écarts entre une vallée et les reliefs voisins : prenez le chiffre comme un ordre de grandeur. Certains services comptent un seul flocon comme Noël blanc, d’où la colonne des chutes de neige.',
  credit: 'Données : ERA5-Land (service Copernicus sur le changement climatique, CEPMMT) via Open-Meteo, CC BY 4.0.',
};

export const SNOW_CHANCE_MESSAGES: Record<Locale, SnowChanceMessages> = { en, es, pt, de, fr };

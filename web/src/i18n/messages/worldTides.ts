/** Worldwide tide estimate (/world-tides and twins): Open-Meteo marine sea level. */
import type { Locale } from '../locales';

export interface WorldTidesMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  warning: string;
  loading: string;
  unavailable: string;
  retry: string;
  noSea: string;
  small: string;
  nowRising: (h: string) => string;
  nowFalling: (h: string) => string;
  turnsHeading: string;
  high: string;
  low: string;
  today: string;
  chartLabel: (from: string, to: string) => string;
  offshore: (km: string) => string;
  usNote: string;
  usLink: string;
  howHeading: string;
  how: string;
  credit: string;
}

const en: WorldTidesMessages = {
  path: '/world-tides',
  home: 'Home',
  crumb: 'Tides',
  metaTitle: 'Tide times for any coast in the world: 3-day estimate',
  description:
    'Estimated high and low tide times and heights for the next three days at any coast in the world, from an ocean model, with the rise and fall through each day.',
  title: 'Tide times',
  lede: 'Estimated high and low tides for the next three days at any coast, and whether the water is rising or falling now.',
  warning:
    'Not for navigation. These are model estimates for the open sea near the coast; harbours, estuaries and bays can differ by an hour or more and by a metre or more. Use your national tide tables or harbour authority for anything that matters.',
  loading: 'Loading the sea level forecast…',
  unavailable: 'The sea level forecast is unavailable',
  retry: 'Try again in a few minutes.',
  noSea: 'There is no sea at this spot in the ocean model. Pick a place on the coast.',
  small: 'The tide here is small, under 30 cm between high and low water.',
  nowRising: (h) => `The water is rising now. Next high tide: ${h}.`,
  nowFalling: (h) => `The water is falling now. Next low tide: ${h}.`,
  turnsHeading: 'High and low tides',
  high: 'High',
  low: 'Low',
  today: 'Today',
  chartLabel: (a, b) => `Sea level from ${a} to ${b}, rising and falling with the tides`,
  offshore: (km) => `For the sea about ${km} offshore.`,
  usNote: 'On US coasts, official NOAA tide predictions for the nearest tide station are here:',
  usLink: 'NOAA tide predictions',
  howHeading: 'Where the estimate comes from',
  how: 'Open-Meteo gives an hourly sea level from ocean models that include the tides and the storm surge, relative to mean sea level, on a grid of a few kilometres. The page finds the turns of that curve. Real tide tables are worked out from years of measurements at each harbour and are referred to a chart datum (usually the lowest tides), so their heights are not the same as these.',
  credit: 'Sea level: Open-Meteo marine forecast (Météo-France and other ocean models), CC BY 4.0.',
};

const es: WorldTidesMessages = {
  path: '/es/mareas',
  home: 'Inicio',
  crumb: 'Mareas',
  metaTitle: 'Horario de mareas en cualquier costa del mundo: 3 días',
  description:
    'Horas y alturas estimadas de pleamar y bajamar para los próximos tres días en cualquier costa del mundo, según un modelo oceánico, con la subida y bajada del agua.',
  title: 'Mareas',
  lede: 'Pleamares y bajamares estimadas para los próximos tres días en cualquier costa, y si el agua sube o baja ahora.',
  warning:
    'No apto para la navegación. Son estimaciones de modelo para el mar abierto cerca de la costa; en puertos, rías y bahías pueden variar una hora o más y un metro o más. Para lo importante, usa las tablas de mareas oficiales de tu país o de la autoridad portuaria.',
  loading: 'Cargando la previsión del nivel del mar…',
  unavailable: 'La previsión del nivel del mar no está disponible',
  retry: 'Vuelve a intentarlo en unos minutos.',
  noSea: 'En este punto no hay mar en el modelo oceánico. Elige un lugar de la costa.',
  small: 'Aquí la marea es pequeña: menos de 30 cm entre pleamar y bajamar.',
  nowRising: (h) => `El agua está subiendo. Próxima pleamar: ${h}.`,
  nowFalling: (h) => `El agua está bajando. Próxima bajamar: ${h}.`,
  turnsHeading: 'Pleamares y bajamares',
  high: 'Pleamar',
  low: 'Bajamar',
  today: 'Hoy',
  chartLabel: (a, b) => `Nivel del mar de ${a} a ${b}, que sube y baja con las mareas`,
  offshore: (km) => `Para el mar a unos ${km} de la costa.`,
  usNote: 'En las costas de EE. UU., las predicciones oficiales de la NOAA para la estación más cercana están aquí (en inglés):',
  usLink: 'Predicciones de mareas de la NOAA',
  howHeading: 'De dónde sale la estimación',
  how: 'Open-Meteo da un nivel del mar cada hora a partir de modelos oceánicos que incluyen las mareas y la marea meteorológica, respecto al nivel medio del mar, en una malla de pocos kilómetros. La página busca los máximos y mínimos de esa curva. Las tablas de mareas reales se calculan con años de mediciones en cada puerto y se refieren a un cero hidrográfico (normalmente las mareas más bajas), así que sus alturas no coinciden con estas.',
  credit: 'Nivel del mar: previsión marina de Open-Meteo (modelos oceánicos de Météo-France y otros), CC BY 4.0.',
};

const pt: WorldTidesMessages = {
  path: '/pt/tabua-de-mares',
  home: 'Início',
  crumb: 'Tábua de marés',
  metaTitle: 'Tábua de marés para qualquer litoral do mundo: 3 dias',
  description:
    'Horários e alturas estimados das marés alta e baixa nos próximos três dias em qualquer litoral do mundo, a partir de um modelo oceânico.',
  title: 'Tábua de marés',
  lede: 'Marés altas e baixas estimadas para os próximos três dias em qualquer litoral, e se a água está subindo ou descendo agora.',
  warning:
    'Não serve para navegação. São estimativas de modelo para o mar aberto perto da costa; em portos, estuários e baías a diferença pode passar de uma hora e de um metro. Para o que importa, use a tábua de marés oficial do seu país ou da autoridade portuária.',
  loading: 'Carregando a previsão do nível do mar…',
  unavailable: 'A previsão do nível do mar não está disponível',
  retry: 'Tente de novo em alguns minutos.',
  noSea: 'Não há mar neste ponto no modelo oceânico. Escolha um lugar no litoral.',
  small: 'A maré aqui é pequena: menos de 30 cm entre a preamar e a baixa-mar.',
  nowRising: (h) => `A maré está subindo. Próxima maré alta: ${h}.`,
  nowFalling: (h) => `A maré está baixando. Próxima maré baixa: ${h}.`,
  turnsHeading: 'Marés altas e baixas',
  high: 'Alta',
  low: 'Baixa',
  today: 'Hoje',
  chartLabel: (a, b) => `Nível do mar de ${a} a ${b}, subindo e descendo com as marés`,
  offshore: (km) => `Para o mar a cerca de ${km} da costa.`,
  usNote: 'No litoral dos EUA, as previsões oficiais da NOAA para a estação mais próxima estão aqui (em inglês):',
  usLink: 'Previsões de marés da NOAA',
  howHeading: 'De onde vem a estimativa',
  how: 'O Open-Meteo dá um nível do mar a cada hora a partir de modelos oceânicos que incluem as marés e a maré meteorológica, em relação ao nível médio do mar, numa grade de poucos quilômetros. A página encontra as viradas dessa curva. As tábuas de marés oficiais são calculadas com anos de medições em cada porto e usam como referência o nível de redução (em geral as marés mais baixas), por isso as alturas não são iguais a estas.',
  credit: 'Nível do mar: previsão marinha do Open-Meteo (modelos oceânicos da Météo-France e outros), CC BY 4.0.',
};

const de: WorldTidesMessages = {
  path: '/de/gezeiten',
  home: 'Startseite',
  crumb: 'Gezeiten',
  metaTitle: 'Gezeiten an jeder Küste der Welt: Hoch- und Niedrigwasser',
  description:
    'Geschätzte Zeiten und Höhen von Hoch- und Niedrigwasser für die nächsten drei Tage an jeder Küste der Welt, berechnet aus einem Ozeanmodell.',
  title: 'Gezeiten',
  lede: 'Geschätztes Hoch- und Niedrigwasser für die nächsten drei Tage an jeder Küste, und ob das Wasser gerade steigt oder fällt.',
  warning:
    'Nicht für die Navigation. Das sind Modellschätzungen für das offene Meer vor der Küste; in Häfen, Flussmündungen und Buchten kann es eine Stunde und einen Meter oder mehr abweichen. Nutzen Sie für alles Wichtige die amtlichen Gezeitentafeln Ihres Landes oder des Hafens.',
  loading: 'Meeresspiegelvorhersage wird geladen…',
  unavailable: 'Die Meeresspiegelvorhersage ist nicht erreichbar',
  retry: 'Versuchen Sie es in ein paar Minuten noch einmal.',
  noSea: 'An dieser Stelle gibt es im Ozeanmodell kein Meer. Wählen Sie einen Ort an der Küste.',
  small: 'Der Tidenhub ist hier klein: unter 30 cm zwischen Hoch- und Niedrigwasser.',
  nowRising: (h) => `Das Wasser steigt gerade. Nächstes Hochwasser: ${h}.`,
  nowFalling: (h) => `Das Wasser fällt gerade. Nächstes Niedrigwasser: ${h}.`,
  turnsHeading: 'Hoch- und Niedrigwasser',
  high: 'Hochwasser',
  low: 'Niedrigwasser',
  today: 'Heute',
  chartLabel: (a, b) => `Meeresspiegel von ${a} bis ${b}, steigend und fallend mit den Gezeiten`,
  offshore: (km) => `Für das Meer etwa ${km} vor der Küste.`,
  usNote: 'An den Küsten der USA gibt es hier die amtlichen NOAA-Vorhersagen für den nächsten Pegel (auf Englisch):',
  usLink: 'Gezeitenvorhersagen der NOAA',
  howHeading: 'Woher die Schätzung kommt',
  how: 'Open-Meteo liefert stündlich einen Meeresspiegel aus Ozeanmodellen, die Gezeiten und Windstau enthalten, bezogen auf den mittleren Meeresspiegel, auf einem Raster von wenigen Kilometern. Die Seite sucht die Wendepunkte dieser Kurve. Amtliche Gezeitentafeln beruhen auf jahrelangen Messungen an jedem Hafen und beziehen sich auf ein Seekartennull (meist die niedrigsten Gezeiten), ihre Höhen sind daher andere als diese.',
  credit: 'Meeresspiegel: Meeresvorhersage von Open-Meteo (Ozeanmodelle von Météo-France und anderen), CC BY 4.0.',
};

const fr: WorldTidesMessages = {
  path: '/fr/horaires-des-marees',
  home: 'Accueil',
  crumb: 'Horaires des marées',
  metaTitle: 'Horaires des marées sur toutes les côtes du monde : 3 jours',
  description:
    'Heures et hauteurs estimées des pleines et basses mers sur trois jours, sur toutes les côtes du monde, d’après un modèle océanique.',
  title: 'Horaires des marées',
  lede: 'Pleines et basses mers estimées pour les trois prochains jours sur toutes les côtes, et si la mer monte ou descend en ce moment.',
  warning:
    'Ne pas utiliser pour la navigation. Ce sont des estimations de modèle pour la mer au large de la côte ; dans les ports, estuaires et baies, l’écart peut dépasser une heure et un mètre. Pour tout ce qui compte, utilisez l’annuaire des marées officiel de votre pays ou de la capitainerie.',
  loading: 'Chargement de la prévision du niveau de la mer…',
  unavailable: 'La prévision du niveau de la mer est indisponible',
  retry: 'Réessayez dans quelques minutes.',
  noSea: 'Il n’y a pas de mer à cet endroit dans le modèle océanique. Choisissez un lieu sur la côte.',
  small: 'La marée est faible ici : moins de 30 cm entre pleine et basse mer.',
  nowRising: (h) => `La mer monte. Prochaine pleine mer : ${h}.`,
  nowFalling: (h) => `La mer descend. Prochaine basse mer : ${h}.`,
  turnsHeading: 'Pleines et basses mers',
  high: 'Pleine mer',
  low: 'Basse mer',
  today: 'Aujourd’hui',
  chartLabel: (a, b) => `Niveau de la mer de ${a} à ${b}, qui monte et descend avec les marées`,
  offshore: (km) => `Pour la mer à environ ${km} au large.`,
  usNote: 'Sur les côtes américaines, les prédictions officielles de la NOAA pour la station la plus proche sont ici (en anglais) :',
  usLink: 'Prédictions de marée de la NOAA',
  howHeading: 'D’où vient l’estimation',
  how: 'Open-Meteo fournit un niveau de la mer heure par heure à partir de modèles océaniques qui incluent la marée et la surcote, par rapport au niveau moyen de la mer, sur une grille de quelques kilomètres. La page repère les retournements de cette courbe. Les vrais annuaires de marée sont calculés à partir d’années de mesures dans chaque port et rapportés au zéro des cartes (en général les plus basses mers), leurs hauteurs diffèrent donc de celles-ci.',
  credit: 'Niveau de la mer : prévision marine Open-Meteo (modèles océaniques de Météo-France et d’autres), CC BY 4.0.',
};

export const WORLD_TIDES_MESSAGES: Record<Locale, WorldTidesMessages> = { en, es, pt, de, fr };

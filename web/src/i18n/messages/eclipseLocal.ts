/** Extra text for solar eclipse pages: the to-scale sky view, past cloud cover and the countdown. */
import type { Locale } from '../locales';

export interface EclipseLocalMessages {
  /** Compass points in the order N, NE, E, SE, S, SW, W, NW. */
  points: [string, string, string, string, string, string, string, string];
  countdown: (days: number) => string;
  today: string;
  skyLabel: (pct: string) => string;
  sunAt: (alt: string, dir: string, time: string) => string;
  lowSun: string;
  skyNote: string;
  cloudHeading: string;
  cloudLoading: string;
  cloudUnavailable: string;
  cloudOdds: (clear: string, time: string, years: number) => string;
  cloudSplit: (clear: string, partly: string, cloudy: string) => string;
  cloudBars: { clear: string; partly: string; cloudy: string };
  cloudNote: (days: number) => string;
  forecastPre: string;
  forecastLink: string;
  cloudCredit: string;
}

const en: EclipseLocalMessages = {
  points: ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'],
  countdown: (d) => (d === 1 ? 'Tomorrow.' : `In ${d} days.`),
  today: 'Today.',
  skyLabel: (pct) => `The Sun at greatest eclipse from this place, drawn to scale with the Moon in front of it: ${pct} of the Sun covered.`,
  sunAt: (alt, dir, time) => `At ${time} the Sun is ${alt} above the horizon, in the ${dir}.`,
  lowSun: ' That is low: find a spot with an open view in that direction, free of buildings and trees.',
  skyNote:
    'The Moon’s position and both sizes are calculated for this place and moment; the drawing is as you would see it facing the Sun, with up towards the top of the sky. Never look at it without eclipse glasses.',
  cloudHeading: 'Chance of clear skies',
  cloudLoading: 'Looking up past cloud cover…',
  cloudUnavailable: 'The cloud history could not be loaded. Try again in a few minutes.',
  cloudOdds: (clear, time, years) =>
    `Around this date at ${time}, the sky here was mostly clear ${clear} of the time over the last ${years} years.`,
  cloudSplit: (clear, partly, cloudy) => `Mostly clear ${clear}, partly cloudy ${partly}, mostly cloudy ${cloudy}.`,
  cloudBars: { clear: 'Mostly clear', partly: 'Partly cloudy', cloudy: 'Mostly cloudy' },
  cloudNote: (days) =>
    `Cloud cover at the hour of the peak on the ${days} days around this date in each year, from the ERA5 reanalysis. This is past weather, not a forecast.`,
  forecastPre: 'Closer to the day, see ',
  forecastLink: 'the weather forecast for anywhere in the world',
  cloudCredit: 'Cloud data: ERA5 (Copernicus Climate Change Service) via Open-Meteo, CC BY 4.0.',
};

const es: EclipseLocalMessages = {
  points: ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'],
  countdown: (d) => (d === 1 ? 'Mañana.' : `Dentro de ${d} días.`),
  today: 'Hoy.',
  skyLabel: (pct) => `El Sol en el máximo del eclipse desde este lugar, dibujado a escala con la Luna delante: ${pct} del Sol cubierto.`,
  sunAt: (alt, dir, time) => `A las ${time} el Sol está a ${alt} sobre el horizonte, hacia el ${dir}.`,
  lowSun: ' Está bajo: busca un sitio con vista despejada hacia esa dirección, sin edificios ni árboles.',
  skyNote:
    'La posición de la Luna y los dos tamaños están calculados para este lugar y este momento; el dibujo es como lo verías mirando al Sol, con la parte alta del cielo arriba. No lo mires nunca sin gafas de eclipse.',
  cloudHeading: 'Probabilidad de cielo despejado',
  cloudLoading: 'Buscando la nubosidad de años anteriores…',
  cloudUnavailable: 'No se pudo cargar el historial de nubes. Vuelve a intentarlo en unos minutos.',
  cloudOdds: (clear, time, years) =>
    `En torno a esta fecha a las ${time}, el cielo aquí estuvo mayormente despejado el ${clear} de las veces en los últimos ${years} años.`,
  cloudSplit: (clear, partly, cloudy) => `Mayormente despejado ${clear}, parcialmente nublado ${partly}, mayormente nublado ${cloudy}.`,
  cloudBars: { clear: 'Mayormente despejado', partly: 'Parcialmente nublado', cloudy: 'Mayormente nublado' },
  cloudNote: (days) =>
    `Nubosidad a la hora del máximo en los ${days} días en torno a esta fecha de cada año, según el reanálisis ERA5. Es el tiempo pasado, no un pronóstico.`,
  forecastPre: 'Cuando se acerque el día, mira ',
  forecastLink: 'el pronóstico del tiempo para cualquier lugar del mundo',
  cloudCredit: 'Datos de nubosidad: ERA5 (Servicio de Cambio Climático de Copernicus) vía Open-Meteo, CC BY 4.0.',
};

const pt: EclipseLocalMessages = {
  points: ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'],
  countdown: (d) => (d === 1 ? 'Amanhã.' : `Daqui a ${d} dias.`),
  today: 'Hoje.',
  skyLabel: (pct) => `O Sol no máximo do eclipse visto deste lugar, desenhado em escala com a Lua na frente: ${pct} do Sol coberto.`,
  sunAt: (alt, dir, time) => `Às ${time} o Sol está a ${alt} acima do horizonte, na direção ${dir}.`,
  lowSun: ' Está baixo: procure um lugar com vista aberta nessa direção, sem prédios nem árvores.',
  skyNote:
    'A posição da Lua e os dois tamanhos são calculados para este lugar e este momento; o desenho mostra o que você veria de frente para o Sol, com a parte alta do céu em cima. Nunca olhe sem óculos de eclipse.',
  cloudHeading: 'Chance de céu limpo',
  cloudLoading: 'Buscando a nebulosidade de anos anteriores…',
  cloudUnavailable: 'Não foi possível carregar o histórico de nuvens. Tente de novo em alguns minutos.',
  cloudOdds: (clear, time, years) =>
    `Perto desta data às ${time}, o céu aqui esteve quase limpo ${clear} das vezes nos últimos ${years} anos.`,
  cloudSplit: (clear, partly, cloudy) => `Quase limpo ${clear}, parcialmente nublado ${partly}, quase encoberto ${cloudy}.`,
  cloudBars: { clear: 'Quase limpo', partly: 'Parcialmente nublado', cloudy: 'Quase encoberto' },
  cloudNote: (days) =>
    `Nebulosidade na hora do máximo nos ${days} dias em torno desta data em cada ano, pela reanálise ERA5. É o tempo passado, não uma previsão.`,
  forecastPre: 'Perto do dia, veja ',
  forecastLink: 'a previsão do tempo para qualquer lugar do mundo',
  cloudCredit: 'Dados de nuvens: ERA5 (Serviço de Mudanças Climáticas Copernicus) via Open-Meteo, CC BY 4.0.',
};

const de: EclipseLocalMessages = {
  points: ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'],
  countdown: (d) => (d === 1 ? 'Morgen.' : `In ${d} Tagen.`),
  today: 'Heute.',
  skyLabel: (pct) =>
    `Die Sonne beim Maximum der Finsternis von diesem Ort aus, maßstabsgetreu mit dem Mond davor: ${pct} der Sonne bedeckt.`,
  sunAt: (alt, dir, time) => `Um ${time} Uhr steht die Sonne ${alt} über dem Horizont, im ${dir}.`,
  lowSun: ' Das ist niedrig: Suchen Sie einen Platz mit freier Sicht in diese Richtung, ohne Gebäude und Bäume.',
  skyNote:
    'Die Position des Mondes und beide Größen sind für diesen Ort und Zeitpunkt berechnet; die Zeichnung zeigt den Blick zur Sonne, oben ist oben am Himmel. Schauen Sie nie ohne Finsternisbrille hin.',
  cloudHeading: 'Chance auf klaren Himmel',
  cloudLoading: 'Bewölkung früherer Jahre wird geladen…',
  cloudUnavailable: 'Die Bewölkungsdaten konnten nicht geladen werden. Versuchen Sie es in ein paar Minuten noch einmal.',
  cloudOdds: (clear, time, years) =>
    `Um dieses Datum herum war der Himmel hier um ${time} Uhr in den letzten ${years} Jahren zu ${clear} überwiegend klar.`,
  cloudSplit: (clear, partly, cloudy) => `Überwiegend klar ${clear}, teils bewölkt ${partly}, überwiegend bewölkt ${cloudy}.`,
  cloudBars: { clear: 'Überwiegend klar', partly: 'Teils bewölkt', cloudy: 'Überwiegend bewölkt' },
  cloudNote: (days) =>
    `Bewölkung zur Stunde des Maximums an den ${days} Tagen um dieses Datum in jedem Jahr, aus der ERA5-Reanalyse. Das ist vergangenes Wetter, keine Vorhersage.`,
  forecastPre: 'Kurz vorher finden Sie hier ',
  forecastLink: 'die Wettervorhersage für jeden Ort der Welt',
  cloudCredit: 'Bewölkungsdaten: ERA5 (Copernicus-Dienst zur Überwachung des Klimawandels) über Open-Meteo, CC BY 4.0.',
};

const fr: EclipseLocalMessages = {
  points: ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest'],
  countdown: (d) => (d === 1 ? 'Demain.' : `Dans ${d} jours.`),
  today: 'Aujourd’hui.',
  skyLabel: (pct) =>
    `Le Soleil au maximum de l’éclipse depuis ce lieu, dessiné à l’échelle avec la Lune devant : ${pct} du Soleil couvert.`,
  sunAt: (alt, dir, time) => `À ${time}, le Soleil est à ${alt} au-dessus de l’horizon, vers le ${dir}.`,
  lowSun: ' C’est bas : choisissez un endroit bien dégagé dans cette direction, sans bâtiments ni arbres.',
  skyNote:
    'La position de la Lune et les deux tailles sont calculées pour ce lieu et ce moment ; le dessin montre ce que l’on voit face au Soleil, le haut du ciel en haut. Ne regardez jamais sans lunettes d’éclipse.',
  cloudHeading: 'Chances de ciel dégagé',
  cloudLoading: 'Recherche de la nébulosité des années passées…',
  cloudUnavailable: 'L’historique des nuages n’a pas pu être chargé. Réessayez dans quelques minutes.',
  cloudOdds: (clear, time, years) =>
    `Autour de cette date à ${time}, le ciel ici a été plutôt dégagé ${clear} du temps ces ${years} dernières années.`,
  cloudSplit: (clear, partly, cloudy) => `Plutôt dégagé ${clear}, partiellement nuageux ${partly}, plutôt couvert ${cloudy}.`,
  cloudBars: { clear: 'Plutôt dégagé', partly: 'Partiellement nuageux', cloudy: 'Plutôt couvert' },
  cloudNote: (days) =>
    `Nébulosité à l’heure du maximum, sur les ${days} jours autour de cette date chaque année, d’après la réanalyse ERA5. C’est le temps passé, pas une prévision.`,
  forecastPre: 'À l’approche du jour, consultez ',
  forecastLink: 'la météo de n’importe quel endroit du monde',
  cloudCredit: 'Données de nuages : ERA5 (service Copernicus sur le changement climatique) via Open-Meteo, CC BY 4.0.',
};

export const ECLIPSE_LOCAL_MESSAGES: Record<Locale, EclipseLocalMessages> = { en, es, pt, de, fr };

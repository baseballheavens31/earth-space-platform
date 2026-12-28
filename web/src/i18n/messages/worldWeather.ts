/** Worldwide weather forecast (/world-weather and twins): Open-Meteo. */
import type { Locale } from '../locales';
import type { Sky } from '../../lib/worldWeather';

type Point = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export interface WorldWeatherMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  retry: string;
  nowHeading: string;
  feels: (t: string) => string;
  humidity: (pct: string) => string;
  wind: (speed: string, from: string, gusts: string) => string;
  hoursHeading: string;
  rainChance: (pct: string) => string;
  daysHeading: string;
  today: string;
  dayLine: (rain: string, chance: string, wind: string) => string;
  uv: (v: string) => string;
  skies: Record<Sky, string>;
  from: Record<Point, string>;
  usNote: string;
  usLink: string;
  noteHeading: string;
  note: string;
  credit: string;
}

const en: WorldWeatherMessages = {
  path: '/world-weather',
  home: 'Home',
  crumb: 'Weather forecast',
  metaTitle: 'Weather forecast for anywhere in the world: 7 days',
  description:
    'The weather now and the forecast for the next 24 hours and 7 days for any place in the world: temperature, rain chance, wind and UV.',
  title: 'Weather forecast',
  lede: 'The weather now, hour by hour for the next day, and the week ahead, for any place in the world.',
  loading: 'Loading the forecast…',
  unavailable: 'The forecast is unavailable',
  retry: 'Try again in a few minutes.',
  nowHeading: 'Now',
  feels: (t) => `Feels like ${t}`,
  humidity: (p) => `Humidity ${p}`,
  wind: (s, f, g) => `Wind ${s} from the ${f}, gusts ${g}`,
  hoursHeading: 'Next 24 hours',
  rainChance: (p) => `${p} chance of rain`,
  daysHeading: 'Next 7 days',
  today: 'Today',
  dayLine: (r, c, w) => `Rain ${r} (${c} chance), wind up to ${w}`,
  uv: (v) => `UV ${v}`,
  skies: {
    clear: 'Clear',
    mainlyClear: 'Mainly clear',
    partlyCloudy: 'Partly cloudy',
    overcast: 'Cloudy',
    fog: 'Fog',
    drizzle: 'Drizzle',
    freezingDrizzle: 'Freezing drizzle',
    rainLight: 'Light rain',
    rain: 'Rain',
    rainHeavy: 'Heavy rain',
    freezingRain: 'Freezing rain',
    snowLight: 'Light snow',
    snow: 'Snow',
    snowHeavy: 'Heavy snow',
    showers: 'Showers',
    heavyShowers: 'Heavy showers',
    snowShowers: 'Snow showers',
    thunder: 'Thunderstorms',
    thunderHail: 'Thunderstorms with hail',
  },
  from: { N: 'north', NE: 'north-east', E: 'east', SE: 'south-east', S: 'south', SW: 'south-west', W: 'west', NW: 'north-west' },
  usNote: 'In the United States, the National Weather Service forecast with its written forecasts and snow totals is here:',
  usLink: 'US forecast from the National Weather Service',
  noteHeading: 'About this forecast',
  note: 'The forecast blends the models of national weather services, choosing the most detailed one for each place, and updates every hour. It is not a warning service: for warnings, follow your national weather service.',
  credit: 'Forecast: Open-Meteo (national weather service models), CC BY 4.0.',
};

const es: WorldWeatherMessages = {
  path: '/es/el-tiempo',
  home: 'Inicio',
  crumb: 'El tiempo',
  metaTitle: 'El tiempo en cualquier lugar del mundo: previsión a 7 días',
  description:
    'El tiempo ahora y la previsión para las próximas 24 horas y 7 días en cualquier lugar del mundo: temperatura, probabilidad de lluvia, viento y UV.',
  title: 'El tiempo',
  lede: 'El tiempo ahora, hora a hora para el próximo día y la semana que viene, en cualquier lugar del mundo.',
  loading: 'Cargando la previsión…',
  unavailable: 'La previsión no está disponible',
  retry: 'Vuelve a intentarlo en unos minutos.',
  nowHeading: 'Ahora',
  feels: (t) => `Sensación de ${t}`,
  humidity: (p) => `Humedad ${p}`,
  wind: (s, f, g) => `Viento del ${f} a ${s}, rachas de ${g}`,
  hoursHeading: 'Próximas 24 horas',
  rainChance: (p) => `${p} de probabilidad de lluvia`,
  daysHeading: 'Próximos 7 días',
  today: 'Hoy',
  dayLine: (r, c, w) => `Lluvia ${r} (probabilidad ${c}), viento de hasta ${w}`,
  uv: (v) => `UV ${v}`,
  skies: {
    clear: 'Despejado',
    mainlyClear: 'Casi despejado',
    partlyCloudy: 'Parcialmente nublado',
    overcast: 'Nublado',
    fog: 'Niebla',
    drizzle: 'Llovizna',
    freezingDrizzle: 'Llovizna helada',
    rainLight: 'Lluvia débil',
    rain: 'Lluvia',
    rainHeavy: 'Lluvia fuerte',
    freezingRain: 'Lluvia helada',
    snowLight: 'Nieve débil',
    snow: 'Nieve',
    snowHeavy: 'Nevada fuerte',
    showers: 'Chubascos',
    heavyShowers: 'Chubascos fuertes',
    snowShowers: 'Chubascos de nieve',
    thunder: 'Tormentas',
    thunderHail: 'Tormentas con granizo',
  },
  from: { N: 'norte', NE: 'noreste', E: 'este', SE: 'sureste', S: 'sur', SW: 'suroeste', W: 'oeste', NW: 'noroeste' },
  usNote:
    'En Estados Unidos, la previsión del Servicio Meteorológico Nacional, con sus textos y acumulados de nieve, está aquí (en inglés):',
  usLink: 'Previsión del Servicio Meteorológico Nacional de EE. UU.',
  noteHeading: 'Sobre esta previsión',
  note: 'La previsión combina los modelos de los servicios meteorológicos nacionales, elige el más detallado para cada lugar y se actualiza cada hora. No es un servicio de avisos: para los avisos, sigue a tu servicio meteorológico nacional.',
  credit: 'Previsión: Open-Meteo (modelos de los servicios meteorológicos nacionales), CC BY 4.0.',
};

const pt: WorldWeatherMessages = {
  path: '/pt/previsao-do-tempo',
  home: 'Início',
  crumb: 'Previsão do tempo',
  metaTitle: 'Previsão do tempo para qualquer lugar do mundo: 7 dias',
  description:
    'O tempo agora e a previsão para as próximas 24 horas e 7 dias em qualquer lugar do mundo: temperatura, chance de chuva, vento e UV.',
  title: 'Previsão do tempo',
  lede: 'O tempo agora, hora a hora no próximo dia e a semana que vem, em qualquer lugar do mundo.',
  loading: 'Carregando a previsão…',
  unavailable: 'A previsão não está disponível',
  retry: 'Tente de novo em alguns minutos.',
  nowHeading: 'Agora',
  feels: (t) => `Sensação de ${t}`,
  humidity: (p) => `Umidade ${p}`,
  wind: (s, f, g) => `Vento ${f} a ${s}, rajadas de ${g}`,
  hoursHeading: 'Próximas 24 horas',
  rainChance: (p) => `${p} de chance de chuva`,
  daysHeading: 'Próximos 7 dias',
  today: 'Hoje',
  dayLine: (r, c, w) => `Chuva ${r} (chance de ${c}), vento de até ${w}`,
  uv: (v) => `UV ${v}`,
  skies: {
    clear: 'Céu limpo',
    mainlyClear: 'Poucas nuvens',
    partlyCloudy: 'Parcialmente nublado',
    overcast: 'Nublado',
    fog: 'Neblina',
    drizzle: 'Garoa',
    freezingDrizzle: 'Garoa congelante',
    rainLight: 'Chuva fraca',
    rain: 'Chuva',
    rainHeavy: 'Chuva forte',
    freezingRain: 'Chuva congelante',
    snowLight: 'Neve fraca',
    snow: 'Neve',
    snowHeavy: 'Neve forte',
    showers: 'Pancadas de chuva',
    heavyShowers: 'Pancadas fortes',
    snowShowers: 'Pancadas de neve',
    thunder: 'Trovoadas',
    thunderHail: 'Trovoadas com granizo',
  },
  from: {
    N: 'do norte',
    NE: 'do nordeste',
    E: 'do leste',
    SE: 'do sudeste',
    S: 'do sul',
    SW: 'do sudoeste',
    W: 'do oeste',
    NW: 'do noroeste',
  },
  usNote: 'Nos Estados Unidos, a previsão do Serviço Nacional de Meteorologia, com textos e acumulados de neve, está aqui (em inglês):',
  usLink: 'Previsão do Serviço Nacional de Meteorologia dos EUA',
  noteHeading: 'Sobre esta previsão',
  note: 'A previsão combina os modelos dos serviços meteorológicos nacionais, escolhe o mais detalhado para cada lugar e é atualizada a cada hora. Não é um serviço de alertas: para alertas, siga o serviço de meteorologia do seu país.',
  credit: 'Previsão: Open-Meteo (modelos dos serviços meteorológicos nacionais), CC BY 4.0.',
};

const de: WorldWeatherMessages = {
  path: '/de/wetter',
  home: 'Startseite',
  crumb: 'Wetter',
  metaTitle: 'Wetter für jeden Ort der Welt: Vorhersage für 7 Tage',
  description:
    'Das Wetter jetzt und die Vorhersage für die nächsten 24 Stunden und 7 Tage an jedem Ort der Welt: Temperatur, Regenwahrscheinlichkeit, Wind und UV.',
  title: 'Wetter',
  lede: 'Das Wetter jetzt, stündlich für den nächsten Tag und die kommende Woche, an jedem Ort der Welt.',
  loading: 'Vorhersage wird geladen…',
  unavailable: 'Die Vorhersage ist nicht erreichbar',
  retry: 'Versuchen Sie es in ein paar Minuten noch einmal.',
  nowHeading: 'Jetzt',
  feels: (t) => `Gefühlt ${t}`,
  humidity: (p) => `Luftfeuchte ${p}`,
  wind: (s, f, g) => `Wind aus ${f}, ${s}, Böen ${g}`,
  hoursHeading: 'Nächste 24 Stunden',
  rainChance: (p) => `Regenwahrscheinlichkeit ${p}`,
  daysHeading: 'Nächste 7 Tage',
  today: 'Heute',
  dayLine: (r, c, w) => `Regen ${r} (Wahrscheinlichkeit ${c}), Wind bis ${w}`,
  uv: (v) => `UV ${v}`,
  skies: {
    clear: 'Klar',
    mainlyClear: 'Überwiegend klar',
    partlyCloudy: 'Teilweise bewölkt',
    overcast: 'Bedeckt',
    fog: 'Nebel',
    drizzle: 'Nieselregen',
    freezingDrizzle: 'Gefrierender Nieselregen',
    rainLight: 'Leichter Regen',
    rain: 'Regen',
    rainHeavy: 'Starker Regen',
    freezingRain: 'Gefrierender Regen',
    snowLight: 'Leichter Schneefall',
    snow: 'Schneefall',
    snowHeavy: 'Starker Schneefall',
    showers: 'Schauer',
    heavyShowers: 'Starke Schauer',
    snowShowers: 'Schneeschauer',
    thunder: 'Gewitter',
    thunderHail: 'Gewitter mit Hagel',
  },
  from: { N: 'Norden', NE: 'Nordosten', E: 'Osten', SE: 'Südosten', S: 'Süden', SW: 'Südwesten', W: 'Westen', NW: 'Nordwesten' },
  usNote: 'Für die USA gibt es hier die Vorhersage des National Weather Service mit Textvorhersage und Schneemengen (auf Englisch):',
  usLink: 'Vorhersage des US-Wetterdienstes',
  noteHeading: 'Zu dieser Vorhersage',
  note: 'Die Vorhersage verbindet die Modelle nationaler Wetterdienste, wählt für jeden Ort das genaueste und wird stündlich aktualisiert. Sie ist kein Warndienst: Warnungen gibt Ihr nationaler Wetterdienst heraus.',
  credit: 'Vorhersage: Open-Meteo (Modelle nationaler Wetterdienste), CC BY 4.0.',
};

const fr: WorldWeatherMessages = {
  path: '/fr/meteo',
  home: 'Accueil',
  crumb: 'Météo',
  metaTitle: 'Météo partout dans le monde : prévisions à 7 jours',
  description:
    'Le temps qu’il fait et les prévisions pour les prochaines 24 heures et 7 jours partout dans le monde : température, risque de pluie, vent et UV.',
  title: 'Météo',
  lede: 'Le temps qu’il fait, heure par heure pour la journée à venir et la semaine prochaine, partout dans le monde.',
  loading: 'Chargement des prévisions…',
  unavailable: 'Les prévisions sont indisponibles',
  retry: 'Réessayez dans quelques minutes.',
  nowHeading: 'En ce moment',
  feels: (t) => `Ressenti ${t}`,
  humidity: (p) => `Humidité ${p}`,
  wind: (s, f, g) => `Vent ${f}, ${s}, rafales à ${g}`,
  hoursHeading: 'Prochaines 24 heures',
  rainChance: (p) => `Risque de pluie ${p}`,
  daysHeading: 'Prochains 7 jours',
  today: 'Aujourd’hui',
  dayLine: (r, c, w) => `Pluie ${r} (risque ${c}), vent jusqu’à ${w}`,
  uv: (v) => `UV ${v}`,
  skies: {
    clear: 'Ciel dégagé',
    mainlyClear: 'Plutôt dégagé',
    partlyCloudy: 'Partiellement nuageux',
    overcast: 'Couvert',
    fog: 'Brouillard',
    drizzle: 'Bruine',
    freezingDrizzle: 'Bruine verglaçante',
    rainLight: 'Pluie faible',
    rain: 'Pluie',
    rainHeavy: 'Forte pluie',
    freezingRain: 'Pluie verglaçante',
    snowLight: 'Faible neige',
    snow: 'Neige',
    snowHeavy: 'Forte neige',
    showers: 'Averses',
    heavyShowers: 'Fortes averses',
    snowShowers: 'Averses de neige',
    thunder: 'Orages',
    thunderHail: 'Orages avec grêle',
  },
  from: {
    N: 'du nord',
    NE: 'du nord-est',
    E: 'd’est',
    SE: 'du sud-est',
    S: 'du sud',
    SW: 'du sud-ouest',
    W: 'd’ouest',
    NW: 'du nord-ouest',
  },
  usNote: 'Aux États-Unis, les prévisions du National Weather Service, avec textes et cumuls de neige, sont ici (en anglais) :',
  usLink: 'Prévisions du service météo américain',
  noteHeading: 'À propos de ces prévisions',
  note: 'Les prévisions combinent les modèles des services météorologiques nationaux, choisissent le plus précis pour chaque lieu et sont mises à jour toutes les heures. Ce n’est pas un service de vigilance : pour les alertes, suivez votre service météorologique national.',
  credit: 'Prévisions : Open-Meteo (modèles des services météorologiques nationaux), CC BY 4.0.',
};

export const WORLD_WEATHER_MESSAGES: Record<Locale, WorldWeatherMessages> = { en, es, pt, de, fr };

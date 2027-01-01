/** Worldwide weather forecast (/world-weather and twins): Open-Meteo. */
import type { Locale } from '../locales';
import type { Sky } from '../../lib/worldWeather';

type Point = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export interface WorldWeatherMessages {
  path: string;
  /** Kept out of search (final audit): see the note on the English entry. */
  noindex?: true;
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
  sunLine: (rise: string, set: string) => string;
  polarDay: string;
  polarNight: string;
  hourByHour: string;
  cols: { time: string; sky: string; temp: string; feels: string; rain: string; wind: string };
  gustsUpTo: (g: string) => string;
  nowcastDry: string;
  nowcastWet: (until: string) => string;
  nowcastWetOn: string;
  nowcastStarts: (at: string) => string;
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
  // Out of search at launch (final audit, score 2): a generic 14-day forecast that meteoblue, timeanddate and the
  // national services do at least as well, with no forecast in the prerendered HTML. US weather intent goes to
  // /weather (NWS) and place searches to the city pages. The page stays for visitors and for My places' links.
  noindex: true,
  home: 'Home',
  crumb: 'Weather forecast',
  metaTitle: 'Weather forecast for anywhere in the world: 14 days',
  description:
    'The weather now, rain in the next 2 hours, hour by hour and 14 days ahead for any place in the world: temperature, feels like, rain, wind, UV, sunrise.',
  title: 'Weather forecast',
  lede: 'The weather now, the next two hours, hour by hour, and two weeks ahead, for any place in the world.',
  loading: 'Loading the forecast…',
  unavailable: 'The forecast is unavailable',
  retry: 'Try again in a few minutes.',
  nowHeading: 'Now',
  feels: (t) => `Feels like ${t}`,
  humidity: (p) => `Humidity ${p}`,
  wind: (s, f, g) => `Wind ${s} from the ${f}, gusts ${g}`,
  hoursHeading: 'Next 24 hours',
  rainChance: (p) => `${p} chance of rain`,
  daysHeading: 'Next 14 days',
  today: 'Today',
  dayLine: (r, c, w) => `Rain ${r} (${c} chance), wind up to ${w}`,
  uv: (v) => `UV ${v}`,
  sunLine: (r, s) => `Sunrise ${r}, sunset ${s}`,
  polarDay: 'The Sun does not set',
  polarNight: 'The Sun does not rise',
  hourByHour: 'Hour by hour',
  cols: { time: 'Time', sky: 'Sky', temp: 'Temp.', feels: 'Feels like', rain: 'Rain', wind: 'Wind (gusts)' },
  gustsUpTo: (g) => `gusts ${g}`,
  nowcastDry: 'No rain or snow expected in the next 2 hours.',
  nowcastWet: (t) => `Rain or snow now, easing off around ${t}.`,
  nowcastWetOn: 'Rain or snow now, likely for the next 2 hours at least.',
  nowcastStarts: (t) => `Rain or snow likely to start around ${t}.`,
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
  metaTitle: 'El tiempo en cualquier lugar del mundo: previsión a 14 días',
  description:
    'El tiempo ahora, la lluvia de las próximas 2 horas, hora a hora y 14 días en cualquier lugar del mundo: temperatura, sensación, lluvia, viento, UV y sol.',
  title: 'El tiempo',
  lede: 'El tiempo ahora, las próximas dos horas, hora a hora y dos semanas por delante, en cualquier lugar del mundo.',
  loading: 'Cargando la previsión…',
  unavailable: 'La previsión no está disponible',
  retry: 'Vuelve a intentarlo en unos minutos.',
  nowHeading: 'Ahora',
  feels: (t) => `Sensación de ${t}`,
  humidity: (p) => `Humedad ${p}`,
  wind: (s, f, g) => `Viento del ${f} a ${s}, rachas de ${g}`,
  hoursHeading: 'Próximas 24 horas',
  rainChance: (p) => `${p} de probabilidad de lluvia`,
  daysHeading: 'Próximos 14 días',
  today: 'Hoy',
  dayLine: (r, c, w) => `Lluvia ${r} (probabilidad ${c}), viento de hasta ${w}`,
  uv: (v) => `UV ${v}`,
  sunLine: (r, s) => `Sale el sol a las ${r}, se pone a las ${s}`,
  polarDay: 'El Sol no se pone',
  polarNight: 'El Sol no sale',
  hourByHour: 'Hora a hora',
  cols: { time: 'Hora', sky: 'Cielo', temp: 'Temp.', feels: 'Sensación', rain: 'Lluvia', wind: 'Viento (rachas)' },
  gustsUpTo: (g) => `rachas de ${g}`,
  nowcastDry: 'No se espera lluvia ni nieve en las próximas 2 horas.',
  nowcastWet: (t) => `Llueve o nieva ahora; parará hacia las ${t}.`,
  nowcastWetOn: 'Llueve o nieva ahora, probablemente al menos durante las próximas 2 horas.',
  nowcastStarts: (t) => `Es probable que empiece a llover o nevar hacia las ${t}.`,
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
  metaTitle: 'Previsão do tempo para qualquer lugar do mundo: 14 dias',
  description:
    'O tempo agora, a chuva nas próximas 2 horas, hora a hora e 14 dias em qualquer lugar do mundo: temperatura, sensação, chuva, vento, UV e sol.',
  title: 'Previsão do tempo',
  lede: 'O tempo agora, as próximas duas horas, hora a hora e duas semanas à frente, em qualquer lugar do mundo.',
  loading: 'Carregando a previsão…',
  unavailable: 'A previsão não está disponível',
  retry: 'Tente de novo em alguns minutos.',
  nowHeading: 'Agora',
  feels: (t) => `Sensação de ${t}`,
  humidity: (p) => `Umidade ${p}`,
  wind: (s, f, g) => `Vento ${f} a ${s}, rajadas de ${g}`,
  hoursHeading: 'Próximas 24 horas',
  rainChance: (p) => `${p} de chance de chuva`,
  daysHeading: 'Próximos 14 dias',
  today: 'Hoje',
  dayLine: (r, c, w) => `Chuva ${r} (chance de ${c}), vento de até ${w}`,
  uv: (v) => `UV ${v}`,
  sunLine: (r, s) => `O sol nasce às ${r} e se põe às ${s}`,
  polarDay: 'O Sol não se põe',
  polarNight: 'O Sol não nasce',
  hourByHour: 'Hora a hora',
  cols: { time: 'Hora', sky: 'Céu', temp: 'Temp.', feels: 'Sensação', rain: 'Chuva', wind: 'Vento (rajadas)' },
  gustsUpTo: (g) => `rajadas de ${g}`,
  nowcastDry: 'Sem chuva nem neve previstas nas próximas 2 horas.',
  nowcastWet: (t) => `Chovendo ou nevando agora; deve parar por volta das ${t}.`,
  nowcastWetOn: 'Chovendo ou nevando agora, provavelmente por pelo menos mais 2 horas.',
  nowcastStarts: (t) => `Chuva ou neve deve começar por volta das ${t}.`,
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
  metaTitle: 'Wetter für jeden Ort der Welt: Vorhersage für 14 Tage',
  description:
    'Das Wetter jetzt, Regen in den nächsten 2 Stunden, stündlich und 14 Tage im Voraus für jeden Ort der Welt: Temperatur, gefühlt, Regen, Wind, UV, Sonne.',
  title: 'Wetter',
  lede: 'Das Wetter jetzt, die nächsten zwei Stunden, stündlich und zwei Wochen im Voraus, an jedem Ort der Welt.',
  loading: 'Vorhersage wird geladen…',
  unavailable: 'Die Vorhersage ist nicht erreichbar',
  retry: 'Versuchen Sie es in ein paar Minuten noch einmal.',
  nowHeading: 'Jetzt',
  feels: (t) => `Gefühlt ${t}`,
  humidity: (p) => `Luftfeuchte ${p}`,
  wind: (s, f, g) => `Wind aus ${f}, ${s}, Böen ${g}`,
  hoursHeading: 'Nächste 24 Stunden',
  rainChance: (p) => `Regenwahrscheinlichkeit ${p}`,
  daysHeading: 'Nächste 14 Tage',
  today: 'Heute',
  dayLine: (r, c, w) => `Regen ${r} (Wahrscheinlichkeit ${c}), Wind bis ${w}`,
  uv: (v) => `UV ${v}`,
  sunLine: (r, s) => `Sonnenaufgang ${r} Uhr, Sonnenuntergang ${s} Uhr`,
  polarDay: 'Die Sonne geht nicht unter',
  polarNight: 'Die Sonne geht nicht auf',
  hourByHour: 'Stündlich',
  cols: { time: 'Uhrzeit', sky: 'Himmel', temp: 'Temp.', feels: 'Gefühlt', rain: 'Regen', wind: 'Wind (Böen)' },
  gustsUpTo: (g) => `Böen ${g}`,
  nowcastDry: 'In den nächsten 2 Stunden wird kein Regen oder Schnee erwartet.',
  nowcastWet: (t) => `Jetzt Regen oder Schnee, nachlassend gegen ${t} Uhr.`,
  nowcastWetOn: 'Jetzt Regen oder Schnee, wahrscheinlich noch mindestens 2 Stunden.',
  nowcastStarts: (t) => `Regen oder Schnee beginnt wahrscheinlich gegen ${t} Uhr.`,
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
  metaTitle: 'Météo partout dans le monde : prévisions à 14 jours',
  description:
    'Le temps qu’il fait, la pluie des 2 prochaines heures, heure par heure et 14 jours à l’avance partout dans le monde : température, ressenti, pluie, vent, UV.',
  title: 'Météo',
  lede: 'Le temps qu’il fait, les deux prochaines heures, heure par heure et deux semaines à l’avance, partout dans le monde.',
  loading: 'Chargement des prévisions…',
  unavailable: 'Les prévisions sont indisponibles',
  retry: 'Réessayez dans quelques minutes.',
  nowHeading: 'En ce moment',
  feels: (t) => `Ressenti ${t}`,
  humidity: (p) => `Humidité ${p}`,
  wind: (s, f, g) => `Vent ${f}, ${s}, rafales à ${g}`,
  hoursHeading: 'Prochaines 24 heures',
  rainChance: (p) => `Risque de pluie ${p}`,
  daysHeading: 'Prochains 14 jours',
  today: 'Aujourd’hui',
  dayLine: (r, c, w) => `Pluie ${r} (risque ${c}), vent jusqu’à ${w}`,
  uv: (v) => `UV ${v}`,
  sunLine: (r, s) => `Lever du soleil ${r}, coucher ${s}`,
  polarDay: 'Le Soleil ne se couche pas',
  polarNight: 'Le Soleil ne se lève pas',
  hourByHour: 'Heure par heure',
  cols: { time: 'Heure', sky: 'Ciel', temp: 'Temp.', feels: 'Ressenti', rain: 'Pluie', wind: 'Vent (rafales)' },
  gustsUpTo: (g) => `rafales ${g}`,
  nowcastDry: 'Pas de pluie ni de neige attendue dans les 2 prochaines heures.',
  nowcastWet: (t) => `Pluie ou neige en ce moment, qui devrait cesser vers ${t}.`,
  nowcastWetOn: 'Pluie ou neige en ce moment, probablement pendant au moins 2 heures.',
  nowcastStarts: (t) => `Pluie ou neige probable à partir de ${t} environ.`,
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

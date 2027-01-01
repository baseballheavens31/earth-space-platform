/** "Today where you are" panel on the five home pages. */
import type { Locale } from '../locales';

export type UvBand = 'low' | 'moderate' | 'high' | 'veryHigh' | 'extreme';

export interface TodayHereMessages {
  heading: (place: string) => string;
  /** Before the visitor's place is known (the prerendered page Google sees first). */
  headingHere: string;
  lede: string;
  change: string;
  weather: string;
  sun: string;
  moon: string;
  uv: string;
  air: string;
  highLow: (hi: string, lo: string) => string;
  rain: (pct: string) => string;
  riseSet: (rise: string, set: string) => string;
  dayLength: (h: number, m: number) => string;
  polarDay: string;
  polarNight: string;
  lit: (pct: string) => string;
  uvMax: string;
  uvBands: Record<UvBand, string>;
  airNow: string;
  loading: string;
  unavailable: string;
  /** Link words for each tile, saying where the link goes. */
  links: { weather: string; sun: string; moon: string; uv: string; air: string };
}

const en: TodayHereMessages = {
  heading: (p) => `Today in ${p}`,
  headingHere: 'Today where you are',
  lede: 'The weather, Sun, Moon, UV and air where you are. Pick another place below.',
  change: 'Change place',
  weather: 'Weather now',
  sun: 'Sun',
  moon: 'Moon',
  uv: 'UV today',
  air: 'Air quality now',
  highLow: (hi, lo) => `High ${hi}, low ${lo}`,
  rain: (pct) => `${pct} chance of rain`,
  riseSet: (rise, set) => `Up ${rise}, down ${set}`,
  dayLength: (h, m) => `${h} h ${m} min of daylight`,
  polarDay: 'The Sun does not set today',
  polarNight: 'The Sun does not rise today',
  lit: (pct) => `${pct} lit`,
  uvMax: 'highest today',
  uvBands: { low: 'Low', moderate: 'Moderate', high: 'High', veryHigh: 'Very high', extreme: 'Extreme' },
  airNow: 'US AQI',
  loading: 'Loading…',
  unavailable: 'Not available right now',
  links: {
    weather: '14-day forecast',
    sun: 'Sunrise and sunset all month',
    moon: 'Moonrise and phases',
    uv: 'UV index by hour',
    air: 'Air quality forecast',
  },
};

const es: TodayHereMessages = {
  heading: (p) => `Hoy en ${p}`,
  headingHere: 'Hoy donde estás',
  lede: 'El tiempo, el Sol, la Luna, el índice UV y el aire donde estás. Elige otro lugar abajo.',
  change: 'Cambiar de lugar',
  weather: 'El tiempo ahora',
  sun: 'Sol',
  moon: 'Luna',
  uv: 'UV hoy',
  air: 'Calidad del aire ahora',
  highLow: (hi, lo) => `Máx. ${hi}, mín. ${lo}`,
  rain: (pct) => `${pct} de probabilidad de lluvia`,
  riseSet: (rise, set) => `Sale ${rise}, se pone ${set}`,
  dayLength: (h, m) => `${h} h ${m} min de luz`,
  polarDay: 'Hoy el Sol no se pone',
  polarNight: 'Hoy el Sol no sale',
  lit: (pct) => `${pct} iluminada`,
  uvMax: 'máximo de hoy',
  uvBands: { low: 'Bajo', moderate: 'Moderado', high: 'Alto', veryHigh: 'Muy alto', extreme: 'Extremo' },
  airNow: 'ICA de EE. UU.',
  loading: 'Cargando…',
  unavailable: 'No disponible ahora',
  links: {
    weather: 'Pronóstico a 14 días',
    sun: 'Salida y puesta del sol del mes',
    moon: 'Salida de la Luna y fases',
    uv: 'Índice UV en el pronóstico',
    air: 'Pronóstico de la calidad del aire',
  },
};

const pt: TodayHereMessages = {
  heading: (p) => `Hoje em ${p}`,
  headingHere: 'Hoje onde você está',
  lede: 'O tempo, o Sol, a Lua, o índice UV e o ar onde você está. Escolha outro lugar abaixo.',
  change: 'Mudar de lugar',
  weather: 'Tempo agora',
  sun: 'Sol',
  moon: 'Lua',
  uv: 'UV hoje',
  air: 'Qualidade do ar agora',
  highLow: (hi, lo) => `Máx. ${hi}, mín. ${lo}`,
  rain: (pct) => `${pct} de chance de chuva`,
  riseSet: (rise, set) => `Nasce ${rise}, se põe ${set}`,
  dayLength: (h, m) => `${h} h ${m} min de luz`,
  polarDay: 'Hoje o Sol não se põe',
  polarNight: 'Hoje o Sol não nasce',
  lit: (pct) => `${pct} iluminada`,
  uvMax: 'máximo de hoje',
  uvBands: { low: 'Baixo', moderate: 'Moderado', high: 'Alto', veryHigh: 'Muito alto', extreme: 'Extremo' },
  airNow: 'IQA dos EUA',
  loading: 'Carregando…',
  unavailable: 'Indisponível agora',
  links: {
    weather: 'Previsão para 14 dias',
    sun: 'Nascer e pôr do sol do mês',
    moon: 'Nascer da Lua e fases',
    uv: 'Índice UV na previsão',
    air: 'Previsão da qualidade do ar',
  },
};

const de: TodayHereMessages = {
  heading: (p) => `Heute in ${p}`,
  headingHere: 'Heute an Ihrem Ort',
  lede: 'Wetter, Sonne, Mond, UV-Index und Luft an Ihrem Ort. Wählen Sie unten einen anderen Ort.',
  change: 'Ort ändern',
  weather: 'Wetter jetzt',
  sun: 'Sonne',
  moon: 'Mond',
  uv: 'UV heute',
  air: 'Luftqualität jetzt',
  highLow: (hi, lo) => `Höchst ${hi}, tiefst ${lo}`,
  rain: (pct) => `${pct} Regenwahrscheinlichkeit`,
  riseSet: (rise, set) => `Auf ${rise}, unter ${set}`,
  dayLength: (h, m) => `${h} Std. ${m} Min. Tageslicht`,
  polarDay: 'Die Sonne geht heute nicht unter',
  polarNight: 'Die Sonne geht heute nicht auf',
  lit: (pct) => `${pct} beleuchtet`,
  uvMax: 'Höchstwert heute',
  uvBands: { low: 'Niedrig', moderate: 'Mäßig', high: 'Hoch', veryHigh: 'Sehr hoch', extreme: 'Extrem' },
  airNow: 'US-AQI',
  loading: 'Wird geladen…',
  unavailable: 'Gerade nicht verfügbar',
  links: {
    weather: '14-Tage-Wettervorhersage',
    sun: 'Sonnenaufgang und -untergang im Monat',
    moon: 'Mondaufgang und Mondphasen',
    uv: 'UV-Index in der Vorhersage',
    air: 'Vorhersage der Luftqualität',
  },
};

const fr: TodayHereMessages = {
  heading: (p) => `Aujourd’hui à ${p}`,
  headingHere: 'Aujourd’hui chez vous',
  lede: 'La météo, le Soleil, la Lune, l’indice UV et l’air là où vous êtes. Choisissez un autre lieu ci-dessous.',
  change: 'Changer de lieu',
  weather: 'Météo maintenant',
  sun: 'Soleil',
  moon: 'Lune',
  uv: 'UV aujourd’hui',
  air: 'Qualité de l’air maintenant',
  highLow: (hi, lo) => `Max. ${hi}, min. ${lo}`,
  rain: (pct) => `${pct} de risque de pluie`,
  riseSet: (rise, set) => `Lever ${rise}, coucher ${set}`,
  dayLength: (h, m) => `${h} h ${m} min de jour`,
  polarDay: 'Le Soleil ne se couche pas aujourd’hui',
  polarNight: 'Le Soleil ne se lève pas aujourd’hui',
  lit: (pct) => `éclairée à ${pct}`,
  uvMax: 'maximum du jour',
  uvBands: { low: 'Faible', moderate: 'Modéré', high: 'Élevé', veryHigh: 'Très élevé', extreme: 'Extrême' },
  airNow: 'IQA américain',
  loading: 'Chargement…',
  unavailable: 'Indisponible pour le moment',
  links: {
    weather: 'Prévisions à 14 jours',
    sun: 'Lever et coucher du soleil du mois',
    moon: 'Lever de la Lune et phases',
    uv: 'Indice UV dans les prévisions',
    air: 'Prévision de la qualité de l’air',
  },
};

export const TODAY_HERE_MESSAGES: Record<Locale, TodayHereMessages> = { en, es, pt, de, fr };

/** WHO UV index bands. */
export const uvBand = (uv: number): UvBand => (uv < 3 ? 'low' : uv < 6 ? 'moderate' : uv < 8 ? 'high' : uv < 11 ? 'veryHigh' : 'extreme');

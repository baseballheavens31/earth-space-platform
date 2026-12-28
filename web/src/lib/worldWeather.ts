/** Worldwide forecast from Open-Meteo, with WMO weather codes turned into plain descriptions. */
export type Sky =
  | 'clear'
  | 'mainlyClear'
  | 'partlyCloudy'
  | 'overcast'
  | 'fog'
  | 'drizzle'
  | 'freezingDrizzle'
  | 'rainLight'
  | 'rain'
  | 'rainHeavy'
  | 'freezingRain'
  | 'snowLight'
  | 'snow'
  | 'snowHeavy'
  | 'showers'
  | 'heavyShowers'
  | 'snowShowers'
  | 'thunder'
  | 'thunderHail';

/** WMO code table 4677 as Open-Meteo uses it. */
export function skyFor(code: number): Sky {
  if (code === 0) return 'clear';
  if (code === 1) return 'mainlyClear';
  if (code === 2) return 'partlyCloudy';
  if (code === 3) return 'overcast';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 55) return 'drizzle';
  if (code === 56 || code === 57) return 'freezingDrizzle';
  if (code === 61) return 'rainLight';
  if (code === 63) return 'rain';
  if (code === 65) return 'rainHeavy';
  if (code === 66 || code === 67) return 'freezingRain';
  if (code === 71) return 'snowLight';
  if (code === 73 || code === 77) return 'snow';
  if (code === 75) return 'snowHeavy';
  if (code === 80 || code === 81) return 'showers';
  if (code === 82) return 'heavyShowers';
  if (code === 85 || code === 86) return 'snowShowers';
  if (code === 95) return 'thunder';
  if (code === 96 || code === 99) return 'thunderHail';
  return 'overcast';
}

export const SKY_ICON: Record<Sky, string> = {
  clear: '☀️',
  mainlyClear: '🌤️',
  partlyCloudy: '⛅',
  overcast: '☁️',
  fog: '🌫️',
  drizzle: '🌦️',
  freezingDrizzle: '🌧️',
  rainLight: '🌦️',
  rain: '🌧️',
  rainHeavy: '🌧️',
  freezingRain: '🌧️',
  snowLight: '🌨️',
  snow: '🌨️',
  snowHeavy: '❄️',
  showers: '🌦️',
  heavyShowers: '⛈️',
  snowShowers: '🌨️',
  thunder: '⛈️',
  thunderHail: '⛈️',
};

export const FORECAST_QUERY =
  'current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,is_day' +
  '&hourly=temperature_2m,precipitation_probability,weather_code' +
  '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,uv_index_max' +
  '&forecast_days=7&timezone=auto';

export interface WorldForecast {
  current: { time: string; temp: number; feels: number; humidity: number; sky: Sky; wind: number; gusts: number; windDir: number };
  next24: { time: string; temp: number; rainChance: number | null; sky: Sky }[];
  days: { date: string; sky: Sky; high: number; low: number; rain: number; rainChance: number | null; wind: number; uv: number | null }[];
}

type N = (number | null)[];
interface Raw {
  current?: Record<string, number | string>;
  hourly?: { time: string[]; temperature_2m: N; precipitation_probability: N; weather_code: N };
  daily?: {
    time: string[];
    weather_code: N;
    temperature_2m_max: N;
    temperature_2m_min: N;
    precipitation_sum: N;
    precipitation_probability_max: N;
    wind_speed_10m_max: N;
    uv_index_max: N;
  };
}

export function parseForecast(j: Raw): WorldForecast | null {
  const c = j.current,
    h = j.hourly,
    d = j.daily;
  if (!c || !h || !d) return null;
  const n = (v: unknown) => (typeof v === 'number' ? v : 0);
  const nowHour = String(c.time ?? '').slice(0, 13);
  const start = Math.max(
    0,
    h.time.findIndex((t) => t.slice(0, 13) === nowHour),
  );
  return {
    current: {
      time: String(c.time),
      temp: n(c.temperature_2m),
      feels: n(c.apparent_temperature),
      humidity: n(c.relative_humidity_2m),
      sky: skyFor(n(c.weather_code)),
      wind: n(c.wind_speed_10m),
      gusts: n(c.wind_gusts_10m),
      windDir: n(c.wind_direction_10m),
    },
    next24: h.time.slice(start, start + 24).map((time, k) => ({
      time,
      temp: h.temperature_2m[start + k] ?? 0,
      rainChance: h.precipitation_probability[start + k] ?? null,
      sky: skyFor(h.weather_code[start + k] ?? 3),
    })),
    days: d.time.map((date, i) => ({
      date,
      sky: skyFor(d.weather_code[i] ?? 3),
      high: d.temperature_2m_max[i] ?? 0,
      low: d.temperature_2m_min[i] ?? 0,
      rain: d.precipitation_sum[i] ?? 0,
      rainChance: d.precipitation_probability_max[i] ?? null,
      wind: d.wind_speed_10m_max[i] ?? 0,
      uv: d.uv_index_max[i] ?? null,
    })),
  };
}

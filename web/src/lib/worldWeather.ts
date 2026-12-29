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

export const FORECAST_DAYS = 14;
export const FORECAST_QUERY =
  'current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,is_day' +
  '&hourly=temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_gusts_10m' +
  '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,uv_index_max' +
  `&minutely_15=precipitation&forecast_minutely_15=12&forecast_days=${FORECAST_DAYS}&timezone=auto`;

export interface ForecastHour {
  time: string;
  temp: number;
  feels: number | null;
  rainChance: number | null;
  rain: number | null;
  sky: Sky;
  wind: number | null;
  gusts: number | null;
}

export interface ForecastDay {
  date: string;
  sky: Sky;
  high: number;
  low: number;
  rain: number;
  rainChance: number | null;
  wind: number;
  uv: number | null;
  hours: ForecastHour[];
}

/** What the next two hours hold, from 15-minute precipitation. */
export type Nowcast = { kind: 'dry' } | { kind: 'wet'; until: string | null } | { kind: 'starts'; at: string };

export interface WorldForecast {
  current: { time: string; temp: number; feels: number; humidity: number; sky: Sky; wind: number; gusts: number; windDir: number };
  next24: ForecastHour[];
  days: ForecastDay[];
  nowcast: Nowcast | null;
}

type N = (number | null)[];
interface Raw {
  current?: Record<string, number | string>;
  hourly?: {
    time: string[];
    temperature_2m: N;
    precipitation_probability: N;
    weather_code: N;
    apparent_temperature?: N;
    precipitation?: N;
    wind_speed_10m?: N;
    wind_gusts_10m?: N;
  };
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
  minutely_15?: { time: string[]; precipitation: N };
}

/** 15-minute steps with at least this much rain or snow (mm) count as wet. */
const WET_MM = 0.1;

/**
 * The next two hours from the 15-minute series, starting at the step that holds `now` (local "YYYY-MM-DDTHH:MM").
 * "wet" while it is raining (with when it stops, if within the window); "starts" when rain begins later.
 */
export function nowcast(times: string[], precip: N, now: string): Nowcast | null {
  let i = times.findIndex((t, k) => t <= now && (times[k + 1] ?? '9') > now);
  if (i < 0) i = times.findIndex((t) => t > now);
  if (i < 0) return null;
  const win = times.slice(i, i + 8).map((t, k) => ({ t, wet: (precip[i + k] ?? 0) >= WET_MM }));
  if (win.length < 4) return null;
  if (win[0]!.wet) {
    const dry = win.findIndex((w) => !w.wet);
    return { kind: 'wet', until: dry < 0 ? null : win[dry]!.t };
  }
  const wet = win.find((w) => w.wet);
  return wet ? { kind: 'starts', at: wet.t } : { kind: 'dry' };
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
  const hours: ForecastHour[] = h.time.map((time, i) => ({
    time,
    temp: h.temperature_2m[i] ?? 0,
    feels: h.apparent_temperature?.[i] ?? null,
    rainChance: h.precipitation_probability[i] ?? null,
    rain: h.precipitation?.[i] ?? null,
    sky: skyFor(h.weather_code[i] ?? 3),
    wind: h.wind_speed_10m?.[i] ?? null,
    gusts: h.wind_gusts_10m?.[i] ?? null,
  }));
  const q = j.minutely_15;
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
    next24: hours.slice(start, start + 24),
    days: d.time.map((date, i) => ({
      date,
      sky: skyFor(d.weather_code[i] ?? 3),
      high: d.temperature_2m_max[i] ?? 0,
      low: d.temperature_2m_min[i] ?? 0,
      rain: d.precipitation_sum[i] ?? 0,
      rainChance: d.precipitation_probability_max[i] ?? null,
      wind: d.wind_speed_10m_max[i] ?? 0,
      uv: d.uv_index_max[i] ?? null,
      hours: hours.filter((x) => x.time.startsWith(date)),
    })),
    nowcast: q ? nowcast(q.time, q.precipitation, String(c.time)) : null,
  };
}

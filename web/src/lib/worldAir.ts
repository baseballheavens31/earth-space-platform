/** Worldwide air quality from the Open-Meteo air quality API (CAMS models): US AQI with EPA bands, plus the European index. */
export type AqiBand = 'good' | 'moderate' | 'sensitive' | 'unhealthy' | 'veryUnhealthy' | 'hazardous';
/** US EPA categories. */
export const usBand = (aqi: number): AqiBand =>
  aqi <= 50
    ? 'good'
    : aqi <= 100
      ? 'moderate'
      : aqi <= 150
        ? 'sensitive'
        : aqi <= 200
          ? 'unhealthy'
          : aqi <= 300
            ? 'veryUnhealthy'
            : 'hazardous';
export type EuBand = 'good' | 'fair' | 'moderate' | 'poor' | 'veryPoor' | 'extremelyPoor';
/** European Environment Agency index levels. */
export const euBand = (eaqi: number): EuBand =>
  eaqi <= 20 ? 'good' : eaqi <= 40 ? 'fair' : eaqi <= 60 ? 'moderate' : eaqi <= 80 ? 'poor' : eaqi <= 100 ? 'veryPoor' : 'extremelyPoor';

export const AIR_QUERY =
  'current=us_aqi,european_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide,us_aqi_pm2_5,us_aqi_pm10,us_aqi_ozone,us_aqi_nitrogen_dioxide,us_aqi_sulphur_dioxide,us_aqi_carbon_monoxide' +
  '&hourly=us_aqi&forecast_days=5&timezone=auto';

export type Pollutant = 'pm2_5' | 'pm10' | 'ozone' | 'nitrogen_dioxide' | 'sulphur_dioxide' | 'carbon_monoxide';
const KEYS: Pollutant[] = ['pm2_5', 'pm10', 'ozone', 'nitrogen_dioxide', 'sulphur_dioxide', 'carbon_monoxide'];

/**
 * WHO 2021 air quality guideline levels in µg/m³: 24-hour means, except ozone (8-hour peak).
 * Carbon monoxide is 4 mg/m³. A reading now is compared for scale only; the guideline is an average.
 */
export const WHO_GUIDELINE: Record<Pollutant, number> = {
  pm2_5: 15,
  pm10: 45,
  ozone: 100,
  nitrogen_dioxide: 25,
  sulphur_dioxide: 40,
  carbon_monoxide: 4000,
};

export interface AirNow {
  /** Local time of the reading, "YYYY-MM-DDTHH:MM". */
  time: string;
  usAqi: number;
  euAqi: number | null;
  pollutants: { key: Pollutant; value: number }[];
  /** The pollutant with the highest US AQI sub-index, which sets the overall AQI. */
  main: Pollutant | null;
  /** Highest US AQI each day for the next days. */
  days: { date: string; maxAqi: number }[];
  /** Hourly US AQI from the current hour on. */
  hours: { time: string; aqi: number }[];
}

export function parseAir(j: {
  current?: Record<string, number | string | null>;
  hourly?: { time: string[]; us_aqi: (number | null)[] };
}): AirNow | null {
  const c = j.current;
  if (!c || typeof c.us_aqi !== 'number') return null;
  const byDay = new Map<string, number>();
  const nowHour = String(c.time ?? '').slice(0, 13);
  const hours: AirNow['hours'] = [];
  j.hourly?.time.forEach((t, i) => {
    const v = j.hourly!.us_aqi[i];
    if (v == null) return;
    const d = t.slice(0, 10);
    byDay.set(d, Math.max(byDay.get(d) ?? 0, v));
    if (!nowHour || t.slice(0, 13) >= nowHour) hours.push({ time: t, aqi: v });
  });
  let main: Pollutant | null = null;
  let top = -1;
  for (const k of KEYS) {
    const v = c[`us_aqi_${k}`];
    if (typeof v === 'number' && v > top) {
      top = v;
      main = k;
    }
  }
  return {
    time: String(c.time ?? ''),
    usAqi: c.us_aqi,
    euAqi: typeof c.european_aqi === 'number' ? c.european_aqi : null,
    pollutants: KEYS.filter((k) => typeof c[k] === 'number').map((k) => ({ key: k, value: c[k] as number })),
    main,
    days: [...byDay].map(([date, maxAqi]) => ({ date, maxAqi })),
    hours,
  };
}

/**
 * The cleanest three hours left today between 07:00 and 21:00 local time, by average AQI;
 * null when fewer than three such hours remain.
 */
export function cleanestWindow(hours: AirNow['hours'], today: string): { start: string; end: string; aqi: number } | null {
  const day = hours.filter((h) => h.time.startsWith(today) && h.time.slice(11, 13) >= '07' && h.time.slice(11, 13) < '21');
  let best: { start: string; end: string; aqi: number } | null = null;
  for (let i = 0; i + 3 <= day.length; i++) {
    const w = day.slice(i, i + 3);
    // Only consecutive hours.
    if (Number(w[2]!.time.slice(11, 13)) - Number(w[0]!.time.slice(11, 13)) !== 2) continue;
    const aqi = (w[0]!.aqi + w[1]!.aqi + w[2]!.aqi) / 3;
    if (!best || aqi < best.aqi) {
      const endH = Number(w[2]!.time.slice(11, 13)) + 1;
      best = { start: w[0]!.time, end: `${today}T${String(endH).padStart(2, '0')}:00`, aqi };
    }
  }
  return best;
}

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
  'current=us_aqi,european_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide&hourly=us_aqi&forecast_days=4&timezone=auto';

export interface AirNow {
  usAqi: number;
  euAqi: number | null;
  pollutants: { key: 'pm2_5' | 'pm10' | 'ozone' | 'nitrogen_dioxide' | 'sulphur_dioxide' | 'carbon_monoxide'; value: number }[];
  /** Highest US AQI each day for the next days. */
  days: { date: string; maxAqi: number }[];
}

export function parseAir(j: {
  current?: Record<string, number | string | null>;
  hourly?: { time: string[]; us_aqi: (number | null)[] };
}): AirNow | null {
  const c = j.current;
  if (!c || typeof c.us_aqi !== 'number') return null;
  const keys = ['pm2_5', 'pm10', 'ozone', 'nitrogen_dioxide', 'sulphur_dioxide', 'carbon_monoxide'] as const;
  const byDay = new Map<string, number>();
  j.hourly?.time.forEach((t, i) => {
    const v = j.hourly!.us_aqi[i];
    if (v == null) return;
    const d = t.slice(0, 10);
    byDay.set(d, Math.max(byDay.get(d) ?? 0, v));
  });
  return {
    usAqi: c.us_aqi,
    euAqi: typeof c.european_aqi === 'number' ? c.european_aqi : null,
    pollutants: keys.filter((k) => typeof c[k] === 'number').map((k) => ({ key: k, value: c[k] as number })),
    days: [...byDay].map(([date, maxAqi]) => ({ date, maxAqi })),
  };
}

/**
 * Air quality: EPA AQI categories, AirNow readings (through our server function, which holds the key),
 * NWS air-quality alerts and NASA's daily aerosol (smoke, dust, haze) map.
 */
import { GIBS_DEFAULT_BASE_URL } from '../endpoints';

/** US EPA Air Quality Index categories. */
export const AQI_CATEGORIES = [
  { max: 50, name: 'Good', color: '#00e400', advice: 'Air quality is satisfying; little or no risk.' },
  {
    max: 100,
    name: 'Moderate',
    color: '#ffff00',
    advice: 'Acceptable. People unusually sensitive to pollution may want to cut back long or heavy exertion outdoors.',
  },
  {
    max: 150,
    name: 'Unhealthy for sensitive groups',
    color: '#ff7e00',
    advice: 'People with heart or lung disease, older adults, children and teens should reduce long or heavy exertion outdoors.',
  },
  {
    max: 200,
    name: 'Unhealthy',
    color: '#ff0000',
    advice: 'Everyone may begin to feel effects; sensitive groups should avoid long or heavy exertion outdoors.',
  },
  {
    max: 300,
    name: 'Very unhealthy',
    color: '#8f3f97',
    advice: 'Health alert: everyone is more likely to be affected. Avoid long or heavy exertion outdoors.',
  },
  {
    max: Infinity,
    name: 'Hazardous',
    color: '#7e0023',
    advice: 'Health warning of emergency conditions: everyone should avoid outdoor exertion.',
  },
] as const;

export function aqiCategory(aqi: number) {
  return AQI_CATEGORIES.find((c) => aqi <= c.max)!;
}

export interface AirReading {
  pollutant: string;
  aqi: number;
  category: string;
  area: string;
  state: string | null;
  /** Local observation hour as reported, e.g. "2026-12-17 14:00 EST". */
  observedLocal: string;
}
export interface AirForecast {
  date: string;
  pollutant: string;
  aqi: number | null;
  category: string;
  actionDay: boolean;
  area: string;
}

const POLLUTANTS: Record<string, string> = {
  'PM2.5': 'Fine particles (PM2.5)',
  PM10: 'Coarse particles (PM10)',
  O3: 'Ozone',
  OZONE: 'Ozone',
};

/** Our airnow function's answer, or null when it is not configured (no key yet) or returned nothing usable. */
export function parseAirNow(body: unknown): { readings: AirReading[]; forecast: AirForecast[] } | null {
  const b = body as { observations?: unknown; forecast?: unknown };
  if (!Array.isArray(b?.observations)) return null;
  const readings: AirReading[] = [];
  for (const o of b.observations as Record<string, unknown>[]) {
    const aqi = typeof o.AQI === 'number' && o.AQI >= 0 ? o.AQI : null;
    const p = typeof o.ParameterName === 'string' ? o.ParameterName.trim() : '';
    if (aqi === null || !p) continue;
    readings.push({
      pollutant: POLLUTANTS[p.toUpperCase()] ?? POLLUTANTS[p] ?? p,
      aqi,
      category: aqiCategory(aqi).name,
      area: typeof o.ReportingArea === 'string' ? o.ReportingArea : '',
      state: typeof o.StateCode === 'string' ? o.StateCode : null,
      observedLocal:
        `${String(o.DateObserved ?? '').trim()} ${String(o.HourObserved ?? '').padStart(2, '0')}:00 ${String(o.LocalTimeZone ?? '')}`.trim(),
    });
  }
  const forecast: AirForecast[] = [];
  for (const f of (Array.isArray(b.forecast) ? b.forecast : []) as Record<string, unknown>[]) {
    const p = typeof f.ParameterName === 'string' ? f.ParameterName.trim() : '';
    const cat = (f.Category as { Name?: unknown } | undefined)?.Name;
    if (!p || typeof f.DateForecast !== 'string' || typeof cat !== 'string') continue;
    forecast.push({
      date: f.DateForecast.trim(),
      pollutant: POLLUTANTS[p.toUpperCase()] ?? p,
      aqi: typeof f.AQI === 'number' && f.AQI >= 0 ? f.AQI : null,
      category: cat,
      actionDay: f.ActionDay === true,
      area: typeof f.ReportingArea === 'string' ? f.ReportingArea : '',
    });
  }
  readings.sort((a, c) => c.aqi - a.aqi);
  return { readings, forecast };
}

export const AIR_ALERT_EVENTS = [
  'Air Quality Alert',
  'Air Stagnation Advisory',
  'Dense Smoke Advisory',
  'Ashfall Advisory',
  'Ashfall Warning',
] as const;

/** NASA VIIRS (NOAA-20) Deep Blue aerosol optical depth, daily, PNG to level 6. */
export const AOD_LAYER = 'VIIRS_NOAA20_AOD_Deep_Blue_Land_Ocean';
export const AOD_MAX_ZOOM = 6;
export function aodTileTemplate(dateUtc: string, base = GIBS_DEFAULT_BASE_URL): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateUtc)) throw new Error(`Bad date ${dateUtc}`);
  return `${base}/${AOD_LAYER}/default/${dateUtc}/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png`;
}
/**
 * Legend stops sampled from NASA's colormap (gibs.earthdata.nasa.gov/colormaps/v1.3/MODIS_VIIRS_AOD.xml,
 * 17 Dec 2026): the bins starting at each value. 0.7 and above share the darkest reds.
 */
export const AOD_LEGEND: [number, string][] = [
  [0, 'rgb(255,252,199)'],
  [0.1, 'rgb(255,229,118)'],
  [0.2, 'rgb(255,198,72)'],
  [0.3, 'rgb(255,149,40)'],
  [0.4, 'rgb(255,98,27)'],
  [0.5, 'rgb(245,40,16)'],
  [0.6, 'rgb(211,7,12)'],
  [0.7, 'rgb(155,0,14)'],
];

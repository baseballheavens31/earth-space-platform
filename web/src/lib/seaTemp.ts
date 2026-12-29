/** Sea surface temperature and waves from the Open-Meteo marine API. */
export type SwimFeel = 'icy' | 'cold' | 'cool' | 'mild' | 'warm';
/** Rough feel for swimmers, °C. Bands follow common open-water swimming guidance. */
export const swimFeel = (c: number): SwimFeel => (c < 12 ? 'icy' : c < 16 ? 'cold' : c < 20 ? 'cool' : c < 25 ? 'mild' : 'warm');

export interface SeaDay {
  date: string;
  sst: number | null;
  waveMax: number | null;
  waveDir: number | null;
  periodMax: number | null;
}
export interface SeaReport {
  /** Grid point the values are for. */
  lat: number;
  lon: number;
  sst: number | null;
  wave: number | null;
  waveDir: number | null;
  period: number | null;
  days: SeaDay[];
}

type Arr = (number | null)[];
interface MarineJson {
  latitude?: number;
  longitude?: number;
  current?: {
    sea_surface_temperature?: number | null;
    wave_height?: number | null;
    wave_direction?: number | null;
    wave_period?: number | null;
  };
  hourly?: { time: string[]; sea_surface_temperature: Arr };
  daily?: { time: string[]; wave_height_max: Arr; wave_direction_dominant: Arr; wave_period_max: Arr };
}

/** Null when the place has no sea (inland, or a lake the model does not cover). */
export function parseMarine(j: MarineJson): SeaReport | null {
  if (!j.daily?.time || !j.hourly?.time) return null;
  const sstByDay = new Map<string, number[]>();
  j.hourly.time.forEach((t, i) => {
    const v = j.hourly!.sea_surface_temperature[i];
    if (v == null) return;
    const d = t.slice(0, 10);
    sstByDay.set(d, [...(sstByDay.get(d) ?? []), v]);
  });
  const days = j.daily.time.map((date, i) => {
    const s = sstByDay.get(date);
    return {
      date,
      sst: s?.length ? s.reduce((a, b) => a + b, 0) / s.length : null,
      waveMax: j.daily!.wave_height_max[i] ?? null,
      waveDir: j.daily!.wave_direction_dominant[i] ?? null,
      periodMax: j.daily!.wave_period_max[i] ?? null,
    };
  });
  const c = j.current ?? {};
  const sst = c.sea_surface_temperature ?? days.find((d) => d.sst != null)?.sst ?? null;
  if (sst == null && days.every((d) => d.waveMax == null)) return null;
  return {
    lat: j.latitude ?? NaN,
    lon: j.longitude ?? NaN,
    sst,
    wave: c.wave_height ?? null,
    waveDir: c.wave_direction ?? null,
    period: c.wave_period ?? null,
    days,
  };
}

/** Great-circle distance in km, to say how far offshore the grid point is. */
export function distanceKm(a: [number, number], b: [number, number]): number {
  const r = Math.PI / 180;
  const dLat = (b[0] - a[0]) * r,
    dLon = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Waves come FROM this direction (meteorological convention). */
const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
export type FromPoint = (typeof POINTS)[number];
export const fromPoint = (deg: number): FromPoint => POINTS[Math.round((((deg % 360) + 360) % 360) / 45) % 8]!;

/** Daily mean sea surface temperature series, as the marine API returns it for past years. */
export interface SeaHistory {
  time: string[];
  sst: (number | null)[];
}

export interface SeaMonth {
  month: number;
  /** Mean of the daily means. */
  mean: number;
  /** Coolest and warmest of that month's yearly means. */
  low: number;
  high: number;
}

/** Usual sea temperature for each calendar month; months with under 20 days of data are left out. */
export function seaMonths(h: SeaHistory): SeaMonth[] {
  const by = new Map<number, Map<string, number[]>>();
  h.time.forEach((t, i) => {
    const v = h.sst[i];
    if (v == null) return;
    const mo = Number(t.slice(5, 7));
    const yr = t.slice(0, 4);
    const m = by.get(mo) ?? new Map<string, number[]>();
    m.set(yr, [...(m.get(yr) ?? []), v]);
    by.set(mo, m);
  });
  const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  const out: SeaMonth[] = [];
  for (let mo = 1; mo <= 12; mo++) {
    const years = by.get(mo);
    if (!years) continue;
    const all = [...years.values()].flat();
    if (all.length < 20) continue;
    const yearly = [...years.values()].filter((a) => a.length >= 20).map(avg);
    out.push({
      month: mo,
      mean: avg(all),
      low: Math.min(...(yearly.length ? yearly : [avg(all)])),
      high: Math.max(...(yearly.length ? yearly : [avg(all)])),
    });
  }
  return out;
}

/** Mean of past values within `days` of the same month and day as `date` ("YYYY-MM-DD"), any year. */
export function usualFor(h: SeaHistory, date: string, days = 7): number | null {
  const doy = (s: string) =>
    Math.round((Date.UTC(2001, Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10))) - Date.UTC(2001, 0, 1)) / 86_400_000);
  const target = doy(date);
  const vals: number[] = [];
  h.time.forEach((t, i) => {
    const v = h.sst[i];
    if (v == null) return;
    const d = Math.abs(doy(t) - target);
    if (Math.min(d, 365 - d) <= days) vals.push(v);
  });
  return vals.length >= 10 ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}

export type Wetsuit = 'none' | 'rash' | 'shorty' | 'w32' | 'w43' | 'w54' | 'w65';
/** Common surf-shop guidance by water temperature (°C); people who feel the cold go one step thicker. */
export const wetsuitFor = (c: number): Wetsuit =>
  c >= 24 ? 'none' : c >= 22 ? 'rash' : c >= 19 ? 'shorty' : c >= 16 ? 'w32' : c >= 13 ? 'w43' : c >= 10 ? 'w54' : 'w65';

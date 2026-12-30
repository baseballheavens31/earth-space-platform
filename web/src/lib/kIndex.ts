import type { KpPoint } from '@esi/core';

/**
 * Helpers for the planetary K-index page.
 *
 * Geomagnetic latitude uses a centred dipole with the IGRF-14 (2025) geomagnetic north pole at about
 * 80.8°N, 72.7°W. It is a few degrees off the real auroral geometry in places, which is fine for a
 * "what Kp do I need" rule of thumb.
 */
const POLE_LAT = 80.8;
const POLE_LON = -72.7;
const R = Math.PI / 180;

export function geomagLat(lat: number, lon: number): number {
  const s =
    Math.sin(lat * R) * Math.sin(POLE_LAT * R) + Math.cos(lat * R) * Math.cos(POLE_LAT * R) * Math.cos((lon - POLE_LON) * R);
  return Math.asin(Math.max(-1, Math.min(1, s))) / R;
}

/**
 * Equatorward edge of aurora seen overhead, in geomagnetic latitude, for a Kp value. This is the
 * widely used linear rule (about 66.5° at Kp 0, moving about 2° towards the equator per Kp step).
 * Aurora low on the poleward horizon can be seen from roughly 5° further towards the equator.
 */
export const overheadEdge = (kp: number) => 66.5 - 2.04 * kp;
export const HORIZON_EXTRA = 5;
export const horizonEdge = (kp: number) => overheadEdge(kp) - HORIZON_EXTRA;

/** Smallest Kp (rounded up to a whole step) that brings aurora overhead / to the horizon at this geomagnetic latitude; null when even Kp 9 is not enough. */
export function kpNeeded(magLat: number): { overhead: number | null; horizon: number | null } {
  const m = Math.abs(magLat);
  const need = (edge0: number) => {
    const k = Math.max(0, Math.ceil((edge0 - m) / 2.04 - 1e-9));
    return k > 9 ? null : k;
  };
  return { overhead: need(66.5), horizon: need(66.5 - HORIZON_EXTRA) };
}

/** Standard Kp to ap conversion (the 28 Kp steps in thirds). */
export const KP_AP: [string, number, number][] = [
  ['0o', 0, 0], ['0+', 0.33, 2], ['1-', 0.67, 3], ['1o', 1, 4], ['1+', 1.33, 5], ['2-', 1.67, 6], ['2o', 2, 7],
  ['2+', 2.33, 9], ['3-', 2.67, 12], ['3o', 3, 15], ['3+', 3.33, 18], ['4-', 3.67, 22], ['4o', 4, 27], ['4+', 4.33, 32],
  ['5-', 4.67, 39], ['5o', 5, 48], ['5+', 5.33, 56], ['6-', 5.67, 67], ['6o', 6, 80], ['6+', 6.33, 94], ['7-', 6.67, 111],
  ['7o', 7, 132], ['7+', 7.33, 154], ['8-', 7.67, 179], ['8o', 8, 207], ['8+', 8.33, 236], ['9-', 8.67, 300], ['9o', 9, 400],
];

/** ap (nanotesla-like units, 2 nT each) for a Kp value, from the nearest third. */
export function kpToAp(kp: number): number {
  let best = KP_AP[0]!;
  for (const row of KP_AP) if (Math.abs(row[1] - kp) < Math.abs(best[1] - kp)) best = row;
  return best[2];
}

/** Daily ap is the mean of the day's eight 3-hourly ap values. */
export const dailyAp = (kps: number[]) => (kps.length ? Math.round(kps.reduce((a, k) => a + kpToAp(k), 0) / kps.length) : null);

export interface KpDay {
  /** YYYY-MM-DD in UTC (Kp days run 00-24 UT). */
  day: string;
  values: KpPoint[];
  max: number;
  ap: number | null;
}

/** Group 3-hour Kp values into UTC days, oldest first. */
export function byUtcDay(points: KpPoint[]): KpDay[] {
  const map = new Map<string, KpPoint[]>();
  for (const p of points) {
    const d = p.time.slice(0, 10);
    if (!map.has(d)) map.set(d, []);
    map.get(d)!.push(p);
  }
  return [...map.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([day, values]) => ({
      day,
      values,
      max: Math.max(...values.map((v) => v.kp)),
      ap: values.length === 8 ? dailyAp(values.map((v) => v.kp)) : null,
    }));
}

/** NOAA G-scale rows with typical frequency over an 11-year solar cycle (NOAA's published figures), in plain words. */
export const G_ROWS = [
  { g: 'G1', kp: '5', name: 'Minor', perCycle: 'about 1,700 times (900 days)', effects: 'Weak power-grid fluctuations; aurora in northern Michigan and Maine.' },
  { g: 'G2', kp: '6', name: 'Moderate', perCycle: 'about 600 times (360 days)', effects: 'High-latitude power systems may see voltage alarms; aurora to New York and Idaho.' },
  { g: 'G3', kp: '7', name: 'Strong', perCycle: 'about 200 times (130 days)', effects: 'Satellite and GPS problems possible; aurora to Illinois and Oregon.' },
  { g: 'G4', kp: '8, including 9-', name: 'Severe', perCycle: 'about 100 times (60 days)', effects: 'Widespread voltage control problems; aurora to Alabama and northern California.' },
  { g: 'G5', kp: '9o', name: 'Extreme', perCycle: 'about 4 times (4 days)', effects: 'Possible grid collapse and transformer damage; aurora to Florida and southern Texas.' },
] as const;

/**
 * Batch 12 tools: tornado history near a place (NOAA SPC Severe Weather Database, split into map squares at build time
 * by tools/build-tornadoes.py), global methane (NOAA GML) and ISS transits (core `findTransits`).
 * Logic lives here so Spanish pages can reuse it with their own wording.
 */

// ---------- Tornado history ----------

/** [yyyymmdd, magnitude (-9 unknown), injuries, deaths, start lat, start lon, end lat, end lon, length mi, width yd, state] */
export type TornadoRow = [number, number, number, number, number, number, number, number, number, number, string];

export interface Tornado {
  date: string; // YYYY-MM-DD
  year: number;
  month: number;
  mag: number | null;
  injuries: number;
  deaths: number;
  start: [number, number]; // [lat, lon]
  end: [number, number];
  lengthMi: number;
  widthYd: number;
  state: string;
  /** Closest distance (miles) from the place to the track. */
  distanceMi: number;
}

/** 2-degree map squares (keys like "34_-98") that a circle of `radiusMi` around a point touches. */
export function cellsNear(lat: number, lon: number, radiusMi: number): string[] {
  const dLat = radiusMi / 69;
  const dLon = radiusMi / (69 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
  const out: string[] = [];
  for (let la = Math.floor((lat - dLat) / 2) * 2; la <= Math.floor((lat + dLat) / 2) * 2; la += 2) {
    for (let lo = Math.floor((lon - dLon) / 2) * 2; lo <= Math.floor((lon + dLon) / 2) * 2; lo += 2) out.push(`${la}_${lo}`);
  }
  return out;
}

/** Distance in miles from a point to a track segment, on a local flat projection (accurate at tornado scales). */
export function distanceToTrackMi(lat: number, lon: number, a: [number, number], b: [number, number]): number {
  const k = Math.cos((lat * Math.PI) / 180);
  const P = [0, 0];
  const A0 = [(a[1] - lon) * 69.172 * k, (a[0] - lat) * 69.0];
  const B0 = [(b[1] - lon) * 69.172 * k, (b[0] - lat) * 69.0];
  const dx = B0[0]! - A0[0]!, dy = B0[1]! - A0[1]!;
  const len2 = dx * dx + dy * dy;
  let t = len2 > 0 ? ((P[0]! - A0[0]!) * dx + (P[1]! - A0[1]!) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(A0[0]! + t * dx, A0[1]! + t * dy);
}

/** Tornadoes whose track passed within `radiusMi`, de-duplicated across map squares, newest first. */
export function tornadoesNear(rows: TornadoRow[], lat: number, lon: number, radiusMi: number): Tornado[] {
  const seen = new Set<string>();
  const out: Tornado[] = [];
  for (const r of rows) {
    const key = `${r[0]}|${r[4]}|${r[5]}|${r[6]}|${r[7]}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const d = distanceToTrackMi(lat, lon, [r[4], r[5]], [r[6], r[7]]);
    if (d > radiusMi) continue;
    const s = String(r[0]);
    out.push({
      date: `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`,
      year: Number(s.slice(0, 4)),
      month: Number(s.slice(4, 6)),
      mag: r[1] < 0 ? null : r[1],
      injuries: r[2],
      deaths: r[3],
      start: [r[4], r[5]],
      end: [r[6], r[7]],
      lengthMi: r[8],
      widthYd: r[9],
      state: r[10],
      distanceMi: d,
    });
  }
  return out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** "EF3" from 2007 (the Enhanced Fujita scale began 1 February 2007), "F3" before, "EF?" when unrated. */
export function ratingLabel(t: Pick<Tornado, 'mag' | 'date'>): string {
  const ef = t.date >= '2007-02-01';
  if (t.mag === null) return ef ? 'EF?' : 'F?';
  return `${ef ? 'EF' : 'F'}${t.mag}`;
}

export interface TornadoSummary {
  total: number;
  byRating: number[]; // index 0..5
  unrated: number;
  deaths: number;
  injuries: number;
  byDecade: { decade: number; count: number }[];
  byMonth: number[]; // 12
  strongest: Tornado[];
  deadliest: Tornado[];
  busiestYear: { year: number; count: number } | null;
}

export function summarizeTornadoes(list: Tornado[], firstYear: number, lastYear: number): TornadoSummary {
  const byRating = [0, 0, 0, 0, 0, 0];
  const byMonth = Array.from({ length: 12 }, () => 0);
  const dec = new Map<number, number>();
  const yr = new Map<number, number>();
  let unrated = 0, deaths = 0, injuries = 0;
  for (const t of list) {
    if (t.mag === null) unrated++;
    else byRating[Math.min(5, t.mag)]!++;
    byMonth[t.month - 1]!++;
    deaths += t.deaths;
    injuries += t.injuries;
    const d = Math.floor(t.year / 10) * 10;
    dec.set(d, (dec.get(d) ?? 0) + 1);
    yr.set(t.year, (yr.get(t.year) ?? 0) + 1);
  }
  const byDecade: { decade: number; count: number }[] = [];
  for (let d = Math.floor(firstYear / 10) * 10; d <= lastYear; d += 10) byDecade.push({ decade: d, count: dec.get(d) ?? 0 });
  let busiestYear: { year: number; count: number } | null = null;
  for (const [year, count] of yr) if (!busiestYear || count > busiestYear.count || (count === busiestYear.count && year > busiestYear.year)) busiestYear = { year, count };
  const strongest = list.filter((t) => t.mag !== null).sort((a, b) => b.mag! - a.mag! || b.lengthMi - a.lengthMi).slice(0, 5);
  const deadliest = list.filter((t) => t.deaths > 0).sort((a, b) => b.deaths - a.deaths || b.injuries - a.injuries).slice(0, 5);
  return { total: list.length, byRating, unrated, deaths, injuries, byDecade, byMonth, strongest, deadliest, busiestYear };
}

// ---------- Methane ----------

export interface GasMonth {
  year: number;
  month: number;
  value: number;
  trend: number;
}

/** NOAA GML monthly global means CSV (year,month,decimal,average,average_unc,trend,trend_unc), comments start with #. */
export function parseGmlMonthly(text: string): GasMonth[] {
  const out: GasMonth[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line || line.startsWith('#') || line.startsWith('year')) continue;
    const c = line.split(',');
    const year = Number(c[0]), month = Number(c[1]), value = Number(c[3]), trend = Number(c[5]);
    if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(value) || value <= 0) continue;
    out.push({ year, month, value, trend: Number.isFinite(trend) && trend > 0 ? trend : value });
  }
  return out;
}

/** Yearly means for complete years and the rise from the year before. */
export function yearlyGrowth(months: GasMonth[]): { year: number; mean: number; rise: number | null }[] {
  const by = new Map<number, number[]>();
  for (const m of months) by.set(m.year, [...(by.get(m.year) ?? []), m.value]);
  const years = [...by.entries()].filter(([, v]) => v.length === 12).map(([year, v]) => ({ year, mean: v.reduce((a, b) => a + b, 0) / 12 }));
  years.sort((a, b) => a.year - b.year);
  return years.map((y, i) => ({ ...y, rise: i > 0 && years[i - 1]!.year === y.year - 1 ? y.mean - years[i - 1]!.mean : null }));
}

/** Methane in 1750, about 729 ppb (IPCC AR6 WG1, Chapter 2: 729.2 ± 9.4 ppb). */
export const PREINDUSTRIAL_CH4_PPB = 729;

// ---------- ISS transits ----------

export const COMPASS8 = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
export function compass8(deg: number): string {
  return COMPASS8[Math.round((((deg % 360) + 360) % 360) / 45) % 8]!;
}

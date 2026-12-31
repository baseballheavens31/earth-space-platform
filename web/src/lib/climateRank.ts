import { acisNum } from './batch3';

/** One station's monthly mean temperature (°F) and total precipitation (inches), by year; null where ACIS has no value. */
export type MonthlySeries = Map<number, { avg: (number | null)[]; pcpn: (number | null)[] }>;

/** ACIS StnData rows asked for as [YYYY-MM, mean temperature, precipitation] over the station's whole record. */
export function parsePorMonthly(body: unknown): MonthlySeries {
  const out: MonthlySeries = new Map();
  const data = (body as { data?: unknown })?.data;
  if (!Array.isArray(data)) return out;
  for (const r of data as unknown[]) {
    if (!Array.isArray(r) || typeof r[0] !== 'string') continue;
    const m = /^(\d{4})-(\d{2})$/.exec(r[0]);
    if (!m) continue;
    const y = Number(m[1]), mo = Number(m[2]);
    if (mo < 1 || mo > 12) continue;
    if (!out.has(y)) out.set(y, { avg: Array(12).fill(null), pcpn: Array(12).fill(null) });
    const row = out.get(y)!;
    row.avg[mo - 1] = acisNum(r[1]);
    row.pcpn[mo - 1] = acisNum(r[2]);
  }
  return out;
}

const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

/** Day-weighted mean of the monthly means for January to `through`, or null if any month is missing. */
export function meanThrough(avg: (number | null)[], year: number, through: number): number | null {
  let s = 0, d = 0;
  for (let m = 1; m <= through; m += 1) {
    const v = avg[m - 1];
    if (v === null || v === undefined) return null;
    s += v * daysIn(year, m);
    d += daysIn(year, m);
  }
  return d ? s / d : null;
}

/** Total precipitation for January to `through`, or null if any month is missing. */
export function sumThrough(p: (number | null)[], through: number): number | null {
  let s = 0;
  for (let m = 1; m <= through; m += 1) {
    const v = p[m - 1];
    if (v === null || v === undefined) return null;
    s += v;
  }
  return s;
}

export interface YearRank {
  /** Last month counted (1 = January only). */
  through: number;
  avg: number;
  /** 1 = warmest of the years with every month on record. */
  warmRank: number;
  years: number;
  pcpn: number | null;
  /** 1 = wettest. */
  wetRank: number | null;
  wetYears: number;
  firstYear: number;
  warmest: { year: number; avg: number };
  coldest: { year: number; avg: number };
}

/**
 * Where `year` ranks among every year of the station's record, comparing the same months (January to `through`).
 * `through` is cut back to the last month the year itself has, so a month whose data is late is left out.
 * Null when fewer than 10 comparable years exist or the year has no full month.
 */
export function rankYear(series: MonthlySeries, year: number, through: number): YearRank | null {
  const own = series.get(year);
  if (!own) return null;
  let m = 0;
  while (m < through && own.avg[m] !== null && own.avg[m] !== undefined) m += 1;
  if (m === 0) return null;
  const temps: { year: number; v: number }[] = [], rains: { year: number; v: number }[] = [];
  for (const [y, r] of series) {
    const t = meanThrough(r.avg, y, m);
    if (t !== null) temps.push({ year: y, v: t });
    const p = sumThrough(r.pcpn, m);
    if (p !== null) rains.push({ year: y, v: p });
  }
  const mine = temps.find((x) => x.year === year);
  if (!mine || temps.length < 10) return null;
  const rainMine = rains.find((x) => x.year === year);
  const byT = [...temps].sort((a, b) => b.v - a.v);
  return {
    through: m,
    avg: mine.v,
    warmRank: 1 + temps.filter((x) => x.v > mine.v).length,
    years: temps.length,
    pcpn: rainMine ? rainMine.v : null,
    wetRank: rainMine && rains.length >= 10 ? 1 + rains.filter((x) => x.v > rainMine.v).length : null,
    wetYears: rains.length,
    firstYear: Math.min(...temps.map((x) => x.year)),
    warmest: { year: byT[0]!.year, avg: byT[0]!.v },
    coldest: { year: byT[byT.length - 1]!.year, avg: byT[byT.length - 1]!.v },
  };
}

/** 1st, 2nd, 3rd, 4th … 11th, 12th, 13th, 21st. */
export function ordinal(n: number): string {
  const t = n % 100;
  if (t >= 11 && t <= 13) return `${n}th`;
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`;
}

/** "3rd warmest" or, in the cooler half, "5th coolest"; "warmest on record" for first. */
export function rankWords(rank: number, of: number, hi: string, lo: string): string {
  const fromTop = rank, fromBottom = of - rank + 1;
  if (fromTop === 1) return `${hi} on record`;
  if (fromBottom === 1) return `${lo} on record`;
  return fromTop <= fromBottom ? `${ordinal(fromTop)} ${hi}` : `${ordinal(fromBottom)} ${lo}`;
}

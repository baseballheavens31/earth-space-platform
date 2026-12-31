import type { MonthClimate } from './batch6';

/**
 * Monthly averages for 1991-2020 from Open-Meteo's ERA5 daily archive (asked for in °F and inches), shaped like the
 * NOAA station normals so the same chart and table can show them. High and low are the means of the daily values in
 * each calendar month; precipitation is the mean monthly total. A month needs at least 25 years with data. Snow is
 * not given: ERA5 snowfall is a model estimate that runs far from measured snow in many places.
 */
export function era5MonthlyNormals(body: unknown): MonthClimate[] {
  const d = (body as { daily?: Record<string, unknown> })?.daily;
  const time = Array.isArray(d?.time) ? (d!.time as unknown[]) : [];
  const col = (k: string) => (Array.isArray(d?.[k]) ? (d![k] as unknown[]) : []);
  const hi = col('temperature_2m_max'), lo = col('temperature_2m_min'), pr = col('precipitation_sum');
  const acc = Array.from({ length: 12 }, () => ({ hi: 0, nHi: 0, lo: 0, nLo: 0, avg: 0, nAvg: 0, pr: 0, nPr: 0, yearsHi: new Set<number>(), yearsPr: new Set<number>() }));
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  time.forEach((t, i) => {
    if (typeof t !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return;
    const y = Number(t.slice(0, 4)), m = Number(t.slice(5, 7));
    const a = acc[m - 1]!;
    const h = num(hi[i]), l = num(lo[i]), p = num(pr[i]);
    if (h !== null) { a.hi += h; a.nHi += 1; a.yearsHi.add(y); }
    if (l !== null) { a.lo += l; a.nLo += 1; }
    if (h !== null && l !== null) { a.avg += (h + l) / 2; a.nAvg += 1; }
    if (p !== null) { a.pr += p; a.nPr += 1; a.yearsPr.add(y); }
  });
  const daysPerMonth = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return acc.map((a, i) => {
    const ok = a.yearsHi.size >= 25;
    return {
      month: i + 1,
      avg: null,
      avgNormal: ok && a.nAvg ? a.avg / a.nAvg : null,
      highNormal: ok && a.nHi ? a.hi / a.nHi : null,
      lowNormal: ok && a.nLo ? a.lo / a.nLo : null,
      pcpn: null,
      // Mean daily total times the month's length, which equals the mean monthly total when no days are missing.
      pcpnNormal: a.yearsPr.size >= 25 && a.nPr ? (a.pr / a.nPr) * daysPerMonth[i]! : null,
      snowNormal: null,
    };
  });
}

/** The year as a whole: day-weighted mean of the monthly temperatures, and summed precipitation and snow. */
export function annualFromMonths(m: MonthClimate[]): { high: number | null; low: number | null; avg: number | null; pcpn: number | null; snow: number | null } {
  const days = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const mean = (k: 'highNormal' | 'lowNormal' | 'avgNormal') => {
    if (m.length !== 12 || m.some((x) => x[k] === null)) return null;
    return m.reduce((s, x, i) => s + x[k]! * days[i]!, 0) / 365.25;
  };
  const sum = (k: 'pcpnNormal' | 'snowNormal') => (m.length === 12 && m.every((x) => x[k] !== null) ? m.reduce((s, x) => s + x[k]!, 0) : null);
  return { high: mean('highNormal'), low: mean('lowNormal'), avg: mean('avgNormal'), pcpn: sum('pcpnNormal'), snow: sum('snowNormal') };
}

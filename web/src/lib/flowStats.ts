/** USGS daily flow statistics (WaterServices stat service, RDB text, CORS *): how today's flow compares with the same date in past years. */
export const USGS_STAT_DEFAULT_BASE = 'https://waterservices.usgs.gov/nwis/stat';

export interface DayStats {
  p10: number | null;
  p25: number | null;
  p50: number | null;
  p75: number | null;
  p90: number | null;
  years: number;
  since: number | null;
}

export const statsUrl = (base: string, ids: string[]) =>
  `${base}/?format=rdb&sites=${ids.map((i) => i.replace(/^USGS-/, '')).join(',')}&statReportType=daily&statTypeCd=p10,p25,p50,p75,p90&parameterCd=00060`;

/** Rows for one calendar day, keyed by "USGS-<site>" (the id style of the gauge API). Sites with several series keep the longest record. */
export function parseDayStats(rdb: string, month: number, day: number): Map<string, DayStats> {
  const lines = rdb.split('\n').filter((l) => l && !l.startsWith('#'));
  const out = new Map<string, DayStats>();
  if (lines.length < 3) return out;
  const head = lines[0]!.split('\t');
  const col = (n: string) => head.indexOf(n);
  const [cSite, cM, cD, cBeg, cCount] = ['site_no', 'month_nu', 'day_nu', 'begin_yr', 'count_nu'].map(col);
  const cp = ['p10_va', 'p25_va', 'p50_va', 'p75_va', 'p90_va'].map(col);
  const num = (s: string | undefined) => (s && s.trim() !== '' && Number.isFinite(Number(s)) ? Number(s) : null);
  for (const l of lines.slice(2)) {
    const f = l.split('\t');
    if (Number(f[cM!]) !== month || Number(f[cD!]) !== day) continue;
    const id = `USGS-${f[cSite!]}`;
    const s: DayStats = { p10: num(f[cp[0]!]), p25: num(f[cp[1]!]), p50: num(f[cp[2]!]), p75: num(f[cp[3]!]), p90: num(f[cp[4]!]), years: num(f[cCount!]) ?? 0, since: num(f[cBeg!]) };
    const prev = out.get(id);
    if (!prev || s.years > prev.years) out.set(id, s);
  }
  return out;
}

export type FlowClass = 'much below normal' | 'below normal' | 'normal' | 'above normal' | 'much above normal';

/** The WaterWatch classes: below the 10th, 10th–24th, 25th–75th, 76th–90th, above the 90th percentile. */
export function classifyFlow(v: number, s: DayStats): FlowClass | null {
  if (s.years < 10 || s.p25 === null || s.p75 === null) return null;
  if (s.p10 !== null && v < s.p10) return 'much below normal';
  if (v < s.p25) return 'below normal';
  if (v <= s.p75) return 'normal';
  if (s.p90 !== null && v > s.p90) return 'much above normal';
  return 'above normal';
}

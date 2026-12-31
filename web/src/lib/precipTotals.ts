import { acisNum, tidyAcisName, windowTotal, type DailyClimate, type WindowTotal } from './batch3';

/**
 * Month-by-month and nearby-gauge sums for the rainfall and snowfall totals pages. Rows are the daily
 * station (or reanalysis) rows from loadStationClimate / rainRowsFromArchive.
 */

export interface MonthTotal extends WindowTotal {
  /** YYYY-MM */
  month: string;
}

/** One total per calendar month present in the rows, oldest first; a month with no reading at all is left out. */
export function monthTotals(rows: DailyClimate[], field: 'pcpn' | 'snow'): MonthTotal[] {
  const keys = [...new Set(rows.map((r) => r.date.slice(0, 7)))].sort();
  const out: MonthTotal[] = [];
  for (const k of keys) {
    const part = rows.filter((r) => r.date.startsWith(k));
    if (!part.some((r) => r[field] !== null)) continue;
    // Runs from the 1st to the month's last day with a reading, so this month's normal is the normal to date.
    const t = windowTotal(part, field, 'all');
    if (t) out.push({ ...t, month: k });
  }
  return out;
}

/** Total for one calendar year, or null unless the rows cover all of it (1 January to 31 December). */
export function fullYearTotal(rows: DailyClimate[], field: 'pcpn' | 'snow', year: number): (WindowTotal & { year: number }) | null {
  const part = rows.filter((r) => r.date.startsWith(`${year}-`));
  if (!part.length || part[0]!.date !== `${year}-01-01` || part[part.length - 1]!.date !== `${year}-12-31`) return null;
  const t = windowTotal(part, field, 'all');
  return t ? { ...t, days: part.length, year } : null;
}

export const COMPASS8 = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'] as const;

function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lon2 - lon1) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, a)));
}

/** Compass direction from the first point to the second, in eight points. */
export function directionWord(lat1: number, lon1: number, lat2: number, lon2: number): string {
  const r = Math.PI / 180;
  const y = Math.sin((lon2 - lon1) * r) * Math.cos(lat2 * r);
  const x = Math.cos(lat1 * r) * Math.sin(lat2 * r) - Math.sin(lat1 * r) * Math.cos(lat2 * r) * Math.cos((lon2 - lon1) * r);
  const deg = (Math.atan2(y, x) / r + 360) % 360;
  return COMPASS8[Math.round(deg / 45) % 8]!;
}

export interface NearbyGauge {
  uid: number;
  name: string;
  km: number;
  direction: string;
  /** Latest day with a reading of the first element (within the last two days of the query). */
  latest: { date: string; value: number };
  /** Sum of the first element over the 7 days ending on `latest.date`, with how many of them reported. */
  week: number;
  weekReported: number;
  /** Latest value of the second element (snow depth on the snowfall page), when asked for. */
  second: { date: string; value: number } | null;
}

const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/**
 * Stations from an ACIS MultiStnData box query (rows are one array of element values per day from `sdate`),
 * nearest first. A station is kept only if it reported the first element in the last two days and on at least
 * `minDays` of the 7 days to that report, so a gauge with gaps does not show a misleadingly low week. Traces count as zero.
 */
export function nearbyGauges(
  body: unknown,
  lat: number,
  lon: number,
  sdate: string,
  opts: { skipUid?: number; minDays?: number; limit?: number } = {},
): NearbyGauge[] {
  const data = (body as { data?: unknown })?.data;
  if (!Array.isArray(data)) return [];
  const minDays = opts.minDays ?? 6;
  const out: NearbyGauge[] = [];
  for (const s of data as { meta?: { uid?: unknown; name?: unknown; ll?: unknown }; data?: unknown[] }[]) {
    const m = s.meta;
    if (!m || typeof m.uid !== 'number' || typeof m.name !== 'string' || !Array.isArray(m.ll) || m.uid === opts.skipUid) continue;
    const [lo, la] = m.ll as number[];
    if (typeof la !== 'number' || typeof lo !== 'number') continue;
    const rows = (Array.isArray(s.data) ? s.data : []).map((r) => (Array.isArray(r) ? r : [r]));
    if (rows.length === 0) continue;
    const latestOf = (i: number) => {
      for (let k = rows.length - 1; k >= 0; k--) {
        const v = acisNum(rows[k]![i]);
        if (v !== null) return { k, date: addDays(sdate, k), value: v };
      }
      return null;
    };
    // The week ends at the station's own latest report, which must be from the last two days of the query.
    const last = latestOf(0);
    if (!last || last.k < rows.length - 2) continue;
    const vals = rows.slice(Math.max(0, last.k - 6), last.k + 1).map((r) => acisNum(r[0]));
    const weekReported = vals.filter((v) => v !== null).length;
    if (weekReported < Math.min(minDays, 7)) continue;
    const second = rows.some((r) => r.length > 1) ? latestOf(1) : null;
    out.push({
      uid: m.uid,
      name: tidyAcisName(m.name),
      km: distanceKm(lat, lon, la, lo),
      direction: directionWord(lat, lon, la, lo),
      latest: { date: last.date, value: last.value },
      week: vals.reduce<number>((a, v) => a + (v ?? 0), 0),
      weekReported,
      second: second && { date: second.date, value: second.value },
    });
  }
  return out.sort((a, b) => a.km - b.km).slice(0, opts.limit ?? 8);
}

/** "Dec 2026" style label for a YYYY-MM key. */
export function monthLabel(key: string): string {
  const [y, m] = key.split('-').map(Number) as [number, number];
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 15)));
}

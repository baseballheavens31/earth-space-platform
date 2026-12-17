/**
 * Long-term climate records. Both verified live on 16 Dec 2026 (CORS "*"):
 *  - NOAA GML Mauna Loa monthly CO2, CSV with '#' comment lines; -1 / -9.99 / -0.99 mark missing statistics.
 *  - NOAA NCEI Climate at a Glance, global land and ocean annual temperature departures (JSON, base 1901-2000).
 */
import * as z from 'zod/mini';
import { ProviderError, type RejectedRecord } from '../types';

import { CO2_URL, NCEI_GLOBAL_ANNUAL_URL, nceiGlobalAnnualUrl } from '../endpoints';
export { CO2_URL, NCEI_GLOBAL_ANNUAL_URL };

export interface Co2Month {
  year: number;
  month: number;
  /** Monthly mean, parts per million. */
  ppm: number;
  /** With the seasonal cycle removed: the underlying trend. */
  deseasonalizedPpm: number | null;
}

export function parseCo2Csv(text: string): { months: Co2Month[]; rejected: RejectedRecord[] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '' && !l.startsWith('#'));
  const header = lines
    .shift()
    ?.split(',')
    .map((h) => h.trim().toLowerCase());
  if (!header || !header.includes('year') || !header.includes('average')) {
    throw new ProviderError('schema', 'The NOAA CO2 file did not have the expected columns.');
  }
  const col = (name: string) => header.indexOf(name);
  const months: Co2Month[] = [];
  const rejected: RejectedRecord[] = [];
  for (const line of lines) {
    const c = line.split(',');
    const year = Number(c[col('year')]);
    const month = Number(c[col('month')]);
    const ppm = Number(c[col('average')]);
    const des = col('deseasonalized') >= 0 ? Number(c[col('deseasonalized')]) : NaN;
    if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12 || !(ppm > 250 && ppm < 1000)) {
      rejected.push({ providerEventId: `${c[0]}-${c[1]}`, reason: 'Row is missing a year, month or valid monthly mean.' });
      continue;
    }
    months.push({ year, month, ppm, deseasonalizedPpm: des > 250 && des < 1000 ? des : null });
  }
  months.sort((a, b) => a.year - b.year || a.month - b.month);
  return { months, rejected };
}

/** Change from the same month a year earlier, which cancels the seasonal cycle. */
export function co2YearOnYear(months: Co2Month[]): { latest: Co2Month; yearEarlier: Co2Month; changePpm: number } | null {
  const latest = months.at(-1);
  if (!latest) return null;
  const yearEarlier = months.find((m) => m.year === latest.year - 1 && m.month === latest.month);
  return yearEarlier ? { latest, yearEarlier, changePpm: latest.ppm - yearEarlier.ppm } : null;
}

const Ncei = z.object({
  description: z.looseObject({ title: z.string(), units: z.string(), base_period: z.string() }),
  data: z.record(z.string(), z.looseObject({ departure: z.optional(z.nullable(z.number())), anomaly: z.optional(z.nullable(z.number())) })),
});

export interface YearAnomaly {
  year: number;
  /** Departure from the base-period average, degrees Celsius. */
  anomalyC: number;
}

export function parseNceiAnnual(json: unknown): { years: YearAnomaly[]; basePeriod: string; title: string } {
  const r = Ncei.safeParse(json);
  if (!r.success) throw new ProviderError('schema', 'The NOAA global temperature data came back in an unexpected format.');
  if (!/celsius/i.test(r.data.description.units))
    throw new ProviderError('schema', `Unexpected temperature units: ${r.data.description.units}`);
  const years = Object.entries(r.data.data)
    .flatMap(([k, v]) => {
      const year = Number(k);
      // The field was "anomaly" in older versions of this API and "departure" now.
      const a = v.departure ?? v.anomaly;
      return Number.isInteger(year) && typeof a === 'number' ? [{ year, anomalyC: a }] : [];
    })
    .sort((a, b) => a.year - b.year);
  return { years, basePeriod: r.data.description.base_period, title: r.data.description.title };
}

export function warmestYears(years: YearAnomaly[], n = 10): YearAnomaly[] {
  return [...years].sort((a, b) => b.anomalyC - a.anomalyC || b.year - a.year).slice(0, n);
}

export function decadeMean(years: YearAnomaly[], fromYear: number, toYear: number): number | null {
  const v = years.filter((y) => y.year >= fromYear && y.year <= toYear).map((y) => y.anomalyC);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

async function getText(url: string, signal?: AbortSignal): Promise<string> {
  let res: Response;
  try {
    res = await fetch(url, { signal });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach NOAA. Check your connection and try again.');
  }
  if (!res.ok) throw new ProviderError('http', `NOAA responded with an error (HTTP ${res.status}).`, res.status);
  return res.text();
}

export async function fetchCo2(signal?: AbortSignal, url = CO2_URL) {
  return parseCo2Csv(await getText(url, signal));
}

export async function fetchGlobalTemperature(signal?: AbortSignal, url = NCEI_GLOBAL_ANNUAL_URL) {
  let text: string;
  try {
    text = await getText(url, signal);
  } catch (err) {
    // Early on 1 January (UTC) a visitor's clock can be ahead of NCEI's: retry with the previous year.
    const m = /1850-(\d{4})\/data\.json$/.exec(url);
    if (!(err instanceof ProviderError && err.status === 404 && m)) throw err;
    text = await getText(nceiGlobalAnnualUrl(Number(m[1]) - 1), signal);
  }
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new ProviderError('schema', 'NOAA returned temperature data that was not valid JSON.');
  }
  return parseNceiAnnual(json);
}

// ---------------------------------------------------------------------------------------------
// Sea ice: the compact summary our database builds daily from the NSIDC Sea Ice Index v4.0 CSVs
// (see supabase/migrations/20261216000800_sea_ice.sql). Extents are in million km².

export interface SeaIceDay {
  date: string;
  extent: number;
}
export interface SeaIceYearMin {
  year: number;
  date: string;
  extent: number;
}
export interface SeaIceHemisphere {
  lastDate: string;
  recent: SeaIceDay[];
  /** 1981-2010 average extent for each calendar day, keyed "MM-DD". */
  climatology: Map<string, number>;
  yearlyMinimum: SeaIceYearMin[];
}
export interface SeaIceSummary {
  north: SeaIceHemisphere;
  south: SeaIceHemisphere;
}

const isoDate = (v: unknown): string | null => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
const extentOk = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0 && v < 25;

function parseHemisphere(raw: unknown, name: string): SeaIceHemisphere {
  const h = (raw ?? {}) as Record<string, unknown>;
  const lastDate = isoDate(h.lastDate);
  if (!lastDate || !Array.isArray(h.recent) || !Array.isArray(h.climatology) || !Array.isArray(h.yearlyMinimum)) {
    throw new ProviderError('schema', `Sea ice summary for the ${name} is missing or in an unexpected format.`);
  }
  const recent = (h.recent as unknown[][])
    .filter((r) => Array.isArray(r) && isoDate(r[0]) && extentOk(r[1]))
    .map((r) => ({ date: r[0] as string, extent: r[1] as number }));
  const climatology = new Map<string, number>();
  for (const r of h.climatology as unknown[][]) {
    if (Array.isArray(r) && typeof r[0] === 'string' && /^\d{2}-\d{2}$/.test(r[0]) && extentOk(r[1])) climatology.set(r[0], r[1]);
  }
  const yearlyMinimum = (h.yearlyMinimum as unknown[][])
    .filter((r) => Array.isArray(r) && Number.isInteger(r[0]) && isoDate(r[1]) && extentOk(r[2]))
    .map((r) => ({ year: r[0] as number, date: r[1] as string, extent: r[2] as number }));
  if (!recent.length) throw new ProviderError('schema', `Sea ice summary for the ${name} has no daily values.`);
  return { lastDate, recent, climatology, yearlyMinimum };
}

export function parseSeaIce(body: unknown): SeaIceSummary {
  const b = (body ?? {}) as Record<string, unknown>;
  return { north: parseHemisphere(b.north, 'Arctic'), south: parseHemisphere(b.south, 'Antarctic') };
}

/** Latest day compared with the 1981-2010 average for the same calendar day. */
export function seaIceVsAverage(h: SeaIceHemisphere): { date: string; extent: number; average: number | null; difference: number | null } {
  const last = h.recent[h.recent.length - 1]!;
  const average = h.climatology.get(last.date.slice(5)) ?? null;
  return { ...last, average, difference: average === null ? null : last.extent - average };
}

/**
 * Yearly minimums from completed seasons only. The Arctic minimum falls in September and the
 * Antarctic in February or early March, so a year counts once its minimum season is over.
 */
export function completedMinimums(h: SeaIceHemisphere, hemisphere: 'north' | 'south'): SeaIceYearMin[] {
  const lastYear = Number(h.lastDate.slice(0, 4));
  const lastMonth = Number(h.lastDate.slice(5, 7));
  const seasonOver = hemisphere === 'north' ? lastMonth >= 10 : lastMonth >= 4;
  return h.yearlyMinimum.filter((y) => y.year < lastYear || (y.year === lastYear && seasonOver));
}

/** 1-based rank of a year's minimum among completed years, lowest first. */
export function minimumRank(mins: SeaIceYearMin[], year: number): number | null {
  const sorted = [...mins].sort((a, b) => a.extent - b.extent);
  const i = sorted.findIndex((y) => y.year === year);
  return i < 0 ? null : i + 1;
}

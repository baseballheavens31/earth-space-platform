/**
 * Long-term climate records. Both verified live on 16 Dec 2026 (CORS "*"):
 *  - NOAA GML Mauna Loa monthly CO2, CSV with '#' comment lines; -1 / -9.99 / -0.99 mark missing statistics.
 *  - NOAA NCEI Climate at a Glance, global land and ocean annual temperature departures (JSON, base 1901-2000).
 */
import { z } from 'zod';
import { ProviderError, type RejectedRecord } from '../types';

export const CO2_URL = 'https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_mm_mlo.csv';
export const NCEI_GLOBAL_ANNUAL_URL =
  'https://www.ncei.noaa.gov/access/monitoring/climate-at-a-glance/global/time-series/globe/land_ocean/12/12/1850-2026/data.json';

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
  description: z.object({ title: z.string(), units: z.string(), base_period: z.string() }).passthrough(),
  data: z.record(
    z.string(),
    z.object({ departure: z.number().nullable().optional(), anomaly: z.number().nullable().optional() }).passthrough(),
  ),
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
  const text = await getText(url, signal);
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new ProviderError('schema', 'NOAA returned temperature data that was not valid JSON.');
  }
  return parseNceiAnnual(json);
}

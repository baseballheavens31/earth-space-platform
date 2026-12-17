/**
 * Preliminary severe-weather reports (tornado, damaging wind, large hail) from NOAA's Storm Prediction
 * Center. Read by the browser (CORS *). A report day runs from 12:00 UTC to 11:59 UTC the next day;
 * times in the file are UTC. Reports are preliminary and unfiltered: one tornado can produce several.
 */
import { ProviderError } from '../types';

import { SPC_DEFAULT_BASE_URL as SPC_DEFAULT_BASE } from '../endpoints';
export { SPC_DEFAULT_BASE };

export type StormKind = 'tornado' | 'wind' | 'hail';
export interface StormReport {
  kind: StormKind;
  time: string;
  /** Wind gust in mph, hail size in inches; null when not measured. */
  magnitude: number | null;
  place: string;
  county: string;
  state: string;
  lat: number;
  lon: number;
  comment: string;
  office: string | null;
}

/** The SPC report day (YYMMDD) that contains `now`: before 12:00 UTC it is still the previous day's. */
export function reportDay(now: Date): string {
  const d = new Date(now.getTime() - 12 * 3_600_000);
  return d.toISOString().slice(2, 10).replace(/-/g, '');
}

export function parseStormReports(csv: string, day: string): StormReport[] {
  if (!/^\d{6}$/.test(day)) throw new Error(`Bad report day ${day}`);
  const y = 2000 + Number(day.slice(0, 2));
  const m = Number(day.slice(2, 4)) - 1;
  const dd = Number(day.slice(4, 6));
  const out: StormReport[] = [];
  let kind: StormKind | null = null;
  for (const line of csv.split(/\r?\n/)) {
    if (!line.trim()) continue;
    if (line.startsWith('Time,')) {
      kind = line.startsWith('Time,F_Scale')
        ? 'tornado'
        : line.startsWith('Time,Speed')
          ? 'wind'
          : line.startsWith('Time,Size')
            ? 'hail'
            : null;
      continue;
    }
    if (!kind) continue;
    // The comment is the last field and may itself contain commas.
    const parts = line.split(',');
    if (parts.length < 8) continue;
    const [hhmm, mag, place, county, state, lat, lon] = parts as [string, string, string, string, string, string, string];
    const comment = parts.slice(7).join(',').trim();
    if (!/^\d{4}$/.test(hhmm)) continue;
    const h = Number(hhmm.slice(0, 2));
    const min = Number(hhmm.slice(2));
    const latN = Number(lat);
    const lonN = Number(lon);
    if (!Number.isFinite(latN) || !Number.isFinite(lonN)) continue;
    // Times before 12:00 UTC belong to the next calendar day.
    const time = new Date(Date.UTC(y, m, dd + (h < 12 ? 1 : 0), h, min)).toISOString();
    const magN = /^\d+$/.test(mag) ? Number(mag) : null;
    const office = /\(([A-Z]{3})\)\s*$/.exec(comment)?.[1] ?? null;
    out.push({
      kind,
      time,
      magnitude: magN === null ? null : kind === 'hail' ? magN / 100 : kind === 'wind' ? magN : null,
      place: place.trim(),
      county: county.trim(),
      state: state.trim(),
      lat: latN,
      lon: lonN,
      comment: comment.replace(/\s*\([A-Z]{3}\)\s*$/, ''),
      office,
    });
  }
  return out.sort((a, b) => b.time.localeCompare(a.time));
}

export async function fetchStormReports(which: 'today' | 'yesterday', now: Date, signal?: AbortSignal, base = SPC_DEFAULT_BASE) {
  let res: Response;
  try {
    res = await fetch(`${base}/${which}.csv`, { signal });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach the Storm Prediction Center. Check your connection and try again.');
  }
  if (!res.ok) throw new ProviderError('http', `The Storm Prediction Center responded with an error (HTTP ${res.status}).`, res.status);
  const today = reportDay(now);
  const day = which === 'today' ? today : reportDay(new Date(now.getTime() - 86_400_000));
  return { day, reports: parseStormReports(await res.text(), day) };
}

export function countByKind(reports: StormReport[]): Record<StormKind, number> {
  const c = { tornado: 0, wind: 0, hail: 0 };
  for (const r of reports) c[r.kind] += 1;
  return c;
}

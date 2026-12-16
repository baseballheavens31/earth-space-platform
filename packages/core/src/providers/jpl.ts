/**
 * NASA/JPL SBDB Close Approach Data API (cad.api, v1.5). Verified against a live response
 * (test/recorded/jpl-cad.json). The browser cannot call JPL directly (no CORS), so the site reads a
 * copy refreshed every 6 hours into public.provider_cache.
 */
import { z } from 'zod';
import { ProviderError, type RejectedRecord } from '../types';

export const JPL_CAD_PROVIDER_ID = 'jpl-ssd-cneos';
export const AU_KM = 149_597_870.7;
/** Mean Earth to Moon distance, used for "lunar distances". */
export const LD_KM = 384_400;

const Cad = z.object({
  signature: z.object({ source: z.string(), version: z.string() }).passthrough(),
  count: z.union([z.number(), z.string()]),
  fields: z.array(z.string()),
  data: z.array(z.array(z.union([z.string(), z.number(), z.null()]))).optional(),
});

export interface CloseApproach {
  designation: string;
  name: string;
  /** Close-approach time. JPL gives TDB, about 69 seconds ahead of UTC; treated as UTC to the minute. */
  time: string;
  distanceKm: number;
  distanceLd: number;
  /** 3-sigma range of the approach distance. */
  distanceMinKm: number;
  distanceMaxKm: number;
  speedKmS: number;
  absoluteMagnitude: number | null;
  /** Measured diameter in km, when JPL has one. */
  diameterKm: number | null;
  /** Size range in metres estimated from brightness, for albedos 0.05 to 0.25, when no diameter is measured. */
  estimatedSizeM: [number, number] | null;
  /** JPL's uncertainty in the approach time, as text ("< 00:01" = under a minute). */
  timeUncertainty: string | null;
}

const MONTHS: Record<string, string> = {
  Jan: '01',
  Feb: '02',
  Mar: '03',
  Apr: '04',
  May: '05',
  Jun: '06',
  Jul: '07',
  Aug: '08',
  Sep: '09',
  Oct: '10',
  Nov: '11',
  Dec: '12',
};

/** "2026-Dec-16 05:17" -> ISO. */
export function parseCadDate(s: string): string | null {
  const m = /^(\d{4})-([A-Z][a-z]{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(s.trim());
  if (!m || !MONTHS[m[2]!]) return null;
  const iso = `${m[1]}-${MONTHS[m[2]!]}-${m[3]}T${m[4]}:${m[5]}:00Z`;
  return Number.isNaN(Date.parse(iso)) ? null : new Date(iso).toISOString();
}

/** Diameter from absolute magnitude H and albedo p: D(km) = 1329 / sqrt(p) * 10^(-H/5). */
export function sizeFromH(h: number): [number, number] {
  const d = (p: number) => (1329 / Math.sqrt(p)) * 10 ** (-h / 5) * 1000;
  return [d(0.25), d(0.05)];
}

const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

export function parseCad(json: unknown): { approaches: CloseApproach[]; rejected: RejectedRecord[] } {
  const r = Cad.safeParse(json);
  if (!r.success) throw new ProviderError('schema', 'The JPL close-approach service returned data in an unexpected format.');
  const idx = (name: string) => r.data.fields.indexOf(name);
  const need = ['des', 'cd', 'dist', 'dist_min', 'dist_max', 'v_rel'];
  if (need.some((f) => idx(f) < 0)) throw new ProviderError('schema', 'The JPL close-approach data is missing expected fields.');
  const approaches: CloseApproach[] = [];
  const rejected: RejectedRecord[] = [];
  for (const row of r.data.data ?? []) {
    const get = (f: string) => (idx(f) >= 0 ? row[idx(f)] : undefined);
    const des = String(get('des') ?? '').trim();
    const time = typeof get('cd') === 'string' ? parseCadDate(get('cd') as string) : null;
    const dist = num(get('dist'));
    const dmin = num(get('dist_min'));
    const dmax = num(get('dist_max'));
    const v = num(get('v_rel'));
    if (!des || !time || dist === null || dmin === null || dmax === null || v === null || dist <= 0) {
      rejected.push({ providerEventId: des || null, reason: 'Close-approach row is missing a time, distance or speed.' });
      continue;
    }
    const h = num(get('h'));
    const diameter = num(get('diameter'));
    // JPL wraps provisional designations in parentheses: "(2026 XY)". Show them bare.
    const fullname = String(get('fullname') ?? '')
      .trim()
      .replace(/^\(([^()]+)\)$/, '$1');
    approaches.push({
      designation: des,
      name: fullname || des,
      time,
      distanceKm: dist * AU_KM,
      distanceLd: (dist * AU_KM) / LD_KM,
      distanceMinKm: dmin * AU_KM,
      distanceMaxKm: dmax * AU_KM,
      speedKmS: v,
      absoluteMagnitude: h,
      diameterKm: diameter,
      estimatedSizeM: diameter === null && h !== null ? sizeFromH(h) : null,
      timeUncertainty: typeof get('t_sigma_f') === 'string' ? (get('t_sigma_f') as string).trim() : null,
    });
  }
  approaches.sort((a, b) => a.time.localeCompare(b.time));
  return { approaches, rejected };
}

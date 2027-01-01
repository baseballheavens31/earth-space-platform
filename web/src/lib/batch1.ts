/** Small parsers for batch 1 pages: radar frame times, people in space, NOAA climate normals and station names. */

/** Times listed in a WMS capabilities document's time dimension, newest last. */
export function parseRadarTimes(xml: string): string[] {
  const m = /<Dimension[^>]*name="time"[^>]*>([^<]*)</.exec(xml);
  if (!m) return [];
  return m[1]!
    .split(',')
    .map((s) => s.trim())
    .filter((s) => Number.isFinite(Date.parse(s)))
    .sort();
}

/** About one frame every `stepMin` minutes from the last `spanMin` minutes, oldest first. */
export function pickFrames(times: string[], spanMin = 60, stepMin = 10): string[] {
  if (!times.length) return [];
  const last = Date.parse(times[times.length - 1]!);
  const out: string[] = [];
  for (let t = last - spanMin * 60_000; t <= last; t += stepMin * 60_000) {
    // The listed frame nearest to each step.
    let best = times[0]!;
    for (const s of times) if (Math.abs(Date.parse(s) - t) < Math.abs(Date.parse(best) - t)) best = s;
    if (!out.includes(best)) out.push(best);
  }
  return out;
}

/** ISO 8601 duration ("P1Y2M10DT2H30M") to days (years as 365.25 days, months as 30.44). */
export function isoDurationDays(s: string | null | undefined): number | null {
  const m = /^P(?:(\d+(?:\.\d+)?)Y)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)W)?(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)?$/.exec(s ?? '');
  if (!m || s === 'P') return null;
  const n = (i: number) => Number(m[i] ?? 0);
  return n(1) * 365.25 + n(2) * 30.44 + n(3) * 7 + n(4) + n(5) / 24 + n(6) / 1440 + n(7) / 86400;
}

export interface Astronaut {
  id: number;
  name: string;
  agency: string | null;
  agencyAbbrev: string | null;
  nationality: string | null;
  /** Two-letter country code of the nationality, when known (translated pages name the country in their language). */
  country?: string | null;
  flights: number | null;
  spacewalks: number | null;
  daysInSpace: number | null;
  lastFlight: string | null;
  wiki: string | null;
}

export function parseAstronauts(body: unknown): Astronaut[] {
  const list = (body as { results?: unknown[] })?.results;
  if (!Array.isArray(list)) return [];
  const out: Astronaut[] = [];
  for (const a of list as Record<string, unknown>[]) {
    if (typeof a?.id !== 'number' || typeof a.name !== 'string') continue;
    // Launch Library also lists objects still in orbit that are not people now aboard a spacecraft (SpaceX's "Starman" mannequin, Laika).
    if ((a.type as { name?: string } | null)?.name === 'Non-Human' || a.date_of_death) continue;
    const ag = a.agency as { name?: string; abbrev?: string } | null;
    const nat = Array.isArray(a.nationality) ? (a.nationality as { nationality_name?: string }[])[0]?.nationality_name : typeof a.nationality === 'string' ? a.nationality : null;
    const nat0 = Array.isArray(a.nationality) ? (a.nationality as { alpha_2_code?: string }[])[0]?.alpha_2_code : null;
    const country = typeof nat0 === 'string' && /^[A-Z]{2}$/.test(nat0) ? nat0 : null;
    const wiki = typeof a.wiki === 'string' && /^https:\/\/[a-z]+\.wikipedia\.org\//.test(a.wiki) ? a.wiki : null;
    out.push({
      id: a.id,
      name: a.name,
      agency: ag?.name ?? null,
      agencyAbbrev: ag?.abbrev ?? null,
      nationality: nat ?? null,
      ...(country ? { country } : {}),
      flights: typeof a.flights_count === 'number' ? a.flights_count : null,
      spacewalks: typeof a.spacewalks_count === 'number' ? a.spacewalks_count : null,
      daysInSpace: isoDurationDays(a.time_in_space as string),
      lastFlight: typeof a.last_flight === 'string' ? a.last_flight : null,
      wiki,
    });
  }
  return out.sort((x, y) => Date.parse(x.lastFlight ?? '') - Date.parse(y.lastFlight ?? '') || x.name.localeCompare(y.name));
}

export interface NormalsRow {
  station: string;
  name: string;
  /** Month and day ("03/24") of the last spring and first fall freeze (32°F) at 10%, 50% and 90% probability. */
  lastSpring: { p10: string | null; p50: string | null; p90: string | null };
  firstFall: { p10: string | null; p50: string | null; p90: string | null };
  /** Median frost-free days (32°F), and for a hard freeze (28°F). */
  seasonDays: number | null;
  lastHard: string | null;
  firstHard: string | null;
}

const md = (v: unknown) => {
  const s = typeof v === 'string' ? v.trim() : '';
  return /^\d{2}\/\d{2}$/.test(s) ? s : null;
};

export function parseNormals(json: unknown): NormalsRow[] {
  if (!Array.isArray(json)) return [];
  return (json as Record<string, unknown>[])
    .filter((r) => typeof r.STATION === 'string')
    .map((r) => {
      const days = Number(String(r['ANN-TMIN-PRBGSL-T32FP50'] ?? '').trim());
      return {
        station: r.STATION as string,
        name: tidyStationName(String(r.NAME ?? r.STATION)),
        lastSpring: { p10: md(r['ANN-TMIN-PRBLST-T32FP10']), p50: md(r['ANN-TMIN-PRBLST-T32FP50']), p90: md(r['ANN-TMIN-PRBLST-T32FP90']) },
        firstFall: { p10: md(r['ANN-TMIN-PRBFST-T32FP10']), p50: md(r['ANN-TMIN-PRBFST-T32FP50']), p90: md(r['ANN-TMIN-PRBFST-T32FP90']) },
        seasonDays: Number.isFinite(days) && days > 0 ? days : null,
        lastHard: md(r['ANN-TMIN-PRBLST-T28FP50']),
        firstHard: md(r['ANN-TMIN-PRBFST-T28FP50']),
      };
    });
}

const WORDS: Record<string, string> = { AP: 'Airport', NATL: 'National', INTL: 'International', RGNL: 'Regional', MUNI: 'Municipal', CO: 'County', RSVR: 'Reservoir', MTN: 'Mountain', CTR: 'Center', ARPT: 'Airport', FLD: 'Field', STN: 'Station', HQ: 'HQ', WSO: 'WSO', AFB: 'AFB', US: 'US', DC: 'DC' };
/** "WASHINGTON REAGAN AP, VA US" → "Washington Reagan Airport, VA". */
export function tidyStationName(s: string): string {
  const [main, rest] = s.split(/,\s*/);
  const state = rest ? rest.replace(/\s*US$/, '').trim() : '';
  const words = (main ?? s)
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => {
      const up = w.toUpperCase();
      if (WORDS[up]) return WORDS[up];
      if (/^\d/.test(w)) return w.toUpperCase();
      return up.charAt(0) + up.slice(1).toLowerCase();
    });
  return state && /^[A-Z]{2}$/.test(state) ? `${words.join(' ')}, ${state}` : words.join(' ');
}

/** "03/24" → "March 24". */
export function monthDay(s: string | null): string | null {
  if (!s) return null;
  const [m, d] = s.split('/').map(Number);
  return new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(2001, (m ?? 1) - 1, d ?? 1)));
}

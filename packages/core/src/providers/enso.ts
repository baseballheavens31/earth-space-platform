/**
 * El Niño and La Niña (ENSO) from NOAA's Climate Prediction Center: the Oceanic Niño Index (three-month mean
 * sea surface temperature anomaly in the Niño 3.4 region, since 1950), the weekly Niño region readings, and the
 * official alert status and synopsis from the monthly ENSO discussion. US federal work, public domain.
 */

export interface OniSeason {
  /** Three-letter season, e.g. "SON" for September to November. */
  season: string;
  year: number;
  /** Middle month of the season, 0 to 11 (SON -> October). */
  month: number;
  anomaly: number;
}

const SEASONS = ['DJF', 'JFM', 'FMA', 'MAM', 'AMJ', 'MJJ', 'JJA', 'JAS', 'ASO', 'SON', 'OND', 'NDJ'];

/** oni.ascii.txt: " SEAS  YR   TOTAL   ANOM" rows. */
export function parseOni(text: string): OniSeason[] {
  const out: OniSeason[] = [];
  for (const line of text.split('\n')) {
    const m = /^\s*([A-Z]{3})\s+(\d{4})\s+(-?\d+\.\d+)\s+(-?\d+\.\d+)\s*$/.exec(line);
    if (!m) continue;
    const i = SEASONS.indexOf(m[1]!);
    if (i < 0) continue;
    // DJF's middle month is January of the given year; NDJ's is December.
    out.push({ season: m[1]!, year: Number(m[2]), month: i, anomaly: Number(m[4]) });
  }
  return out;
}

export interface WeeklyNino {
  /** Centre of the week, UTC date. */
  week: string;
  nino12: number;
  nino3: number;
  nino34: number;
  nino4: number;
}

const MONTHS: Record<string, string> = {
  JAN: '01', FEB: '02', MAR: '03', APR: '04', MAY: '05', JUN: '06', JUL: '07', AUG: '08', SEP: '09', OCT: '10', NOV: '11', DEC: '12',
};

/** wksst9120.for: " 09DEC2026     29.0 6.4     29.9 4.8     30.2 3.6     29.9 1.4" (SST and anomaly per region). */
export function parseWeeklyNino(text: string): WeeklyNino[] {
  const out: WeeklyNino[] = [];
  for (const line of text.split('\n')) {
    const m = /^\s*(\d{2})([A-Z]{3})(\d{4})\s+(\d+\.\d)\s*(-?\d+\.\d)\s+(\d+\.\d)\s*(-?\d+\.\d)\s+(\d+\.\d)\s*(-?\d+\.\d)\s+(\d+\.\d)\s*(-?\d+\.\d)\s*$/.exec(line);
    if (!m || !MONTHS[m[2]!]) continue;
    const vals = [m[5], m[7], m[9], m[11]].map(Number);
    if (vals.some((v) => !Number.isFinite(v))) continue;
    out.push({ week: `${m[3]}-${MONTHS[m[2]!]}-${m[1]}`, nino12: vals[0]!, nino3: vals[1]!, nino34: vals[2]!, nino4: vals[3]! });
  }
  return out;
}

export type EnsoPhase = 'El Niño' | 'La Niña' | 'Neutral';

/** The usual strength words for a Niño 3.4 anomaly (°C). */
export function ensoStrength(anomaly: number): { phase: EnsoPhase; strength: string | null } {
  const a = Math.abs(anomaly);
  const phase: EnsoPhase = anomaly >= 0.5 ? 'El Niño' : anomaly <= -0.5 ? 'La Niña' : 'Neutral';
  if (phase === 'Neutral') return { phase, strength: null };
  return { phase, strength: a >= 2 ? 'very strong' : a >= 1.5 ? 'strong' : a >= 1 ? 'moderate' : 'weak' };
}

export interface EnsoEpisode {
  phase: 'El Niño' | 'La Niña';
  /** First and last seasons, e.g. "MJJ 2015" and "AMJ 2016". */
  start: string;
  end: string;
  /** Peak ONI (largest magnitude) and when. */
  peak: number;
  peakSeason: string;
  ongoing: boolean;
}

/**
 * Episodes by NOAA's rule: at least five overlapping seasons in a row at or beyond ±0.5 °C. The last run counts
 * as ongoing (even if shorter than five) when it reaches the most recent season.
 */
export function ensoEpisodes(seasons: OniSeason[]): EnsoEpisode[] {
  const out: EnsoEpisode[] = [];
  let i = 0;
  while (i < seasons.length) {
    const s = seasons[i]!;
    const sign = s.anomaly >= 0.5 ? 1 : s.anomaly <= -0.5 ? -1 : 0;
    if (!sign) {
      i += 1;
      continue;
    }
    let j = i;
    while (j + 1 < seasons.length && (sign > 0 ? seasons[j + 1]!.anomaly >= 0.5 : seasons[j + 1]!.anomaly <= -0.5)) j += 1;
    const run = seasons.slice(i, j + 1);
    const ongoing = j === seasons.length - 1;
    if (run.length >= 5 || ongoing) {
      const peak = run.reduce((a, b) => (Math.abs(b.anomaly) > Math.abs(a.anomaly) ? b : a));
      out.push({
        phase: sign > 0 ? 'El Niño' : 'La Niña',
        start: `${run[0]!.season} ${run[0]!.year}`,
        end: `${run[run.length - 1]!.season} ${run[run.length - 1]!.year}`,
        peak: peak.anomaly,
        peakSeason: `${peak.season} ${peak.year}`,
        ongoing,
      });
    }
    i = j + 1;
  }
  return out;
}

/** The status line ("El Niño Advisory") and synopsis sentence from the ENSO discussion page, as plain text. */
export function parseEnsoDiscussion(html: string): { status: string | null; synopsis: string | null; issued: string | null } {
  const plain = (s: string | undefined) =>
    s
      ? s
          .replace(/<[^>]+>/g, ' ')
          .replace(/&ntilde;/g, 'ñ')
          .replace(/&#37;/g, '%')
          .replace(/&nbsp;/g, ' ')
          .replace(/&amp;/g, '&')
          .replace(/&[a-z]+;/g, '')
          .replace(/\s+/g, ' ')
          .trim()
      : null;
  const status = plain(/ENSO Alert System Status:([\s\S]*?)<\/a>/i.exec(html)?.[1]);
  const synopsis = plain(/Synopsis:([\s\S]*?)<\/strong>/i.exec(html)?.[1]);
  const issued = /(\d{1,2} (?:January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d)/.exec(html)?.[1] ?? null;
  return { status: status || null, synopsis: synopsis || null, issued };
}

export interface EnsoNow {
  fetchedAt: string;
  oni: OniSeason[];
  weekly: WeeklyNino[];
  status: string | null;
  synopsis: string | null;
  issued: string | null;
}

/** The cached copy: { oni: text, weekly: text, discussion: html }. */
export function parseEnsoCache(body: unknown, fetchedAt: string): EnsoNow {
  const b = (body ?? {}) as { oni?: unknown; weekly?: unknown; discussion?: unknown };
  const d = typeof b.discussion === 'string' ? parseEnsoDiscussion(b.discussion) : { status: null, synopsis: null, issued: null };
  return {
    fetchedAt,
    oni: typeof b.oni === 'string' ? parseOni(b.oni) : [],
    weekly: typeof b.weekly === 'string' ? parseWeeklyNino(b.weekly) : [],
    ...d,
  };
}

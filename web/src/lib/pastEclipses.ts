import { localSolarEclipses, lunarEclipseView, upcomingLunarEclipses, type Visibility } from '@esi/core/eclipses';

export interface PastSolar {
  body: 'solar';
  kind: 'partial' | 'annular' | 'total';
  /** Local greatest eclipse. */
  date: Date;
  /** Fraction of the Sun's disc covered at greatest eclipse (0 to 1). */
  obscuration: number;
  start: { time: Date; up: boolean };
  peak: { time: Date; up: boolean; altitude: number };
  end: { time: Date; up: boolean };
  /** Seconds of totality or of the ring, if the place was in the central path. */
  centralSeconds: number | null;
  visibility: Exclude<Visibility, 'none'>;
}

export interface PastLunar {
  body: 'lunar';
  kind: 'penumbral' | 'partial' | 'total';
  date: Date;
  /** Moon's altitude at greatest eclipse, degrees. */
  altitude: number;
  /** Seconds the Moon spent fully in Earth's shadow (total eclipses). */
  totalSeconds: number | null;
  visibility: Exclude<Visibility, 'none'>;
}

export type PastEclipse = PastSolar | PastLunar;

export const FIRST_YEAR = 1950;

/** Every solar eclipse seen from a place (Sun up for at least part of it) and every lunar eclipse with the Moon up, from 1950 to `now`, newest first. */
export function pastEclipses(lat: number, lon: number, now: Date): PastEclipse[] {
  const from = new Date(Date.UTC(FIRST_YEAR, 0, 1));
  const years = now.getUTCFullYear() - FIRST_YEAR + 1;
  const solar: PastSolar[] = localSolarEclipses(from, lat, lon, 400, years)
    .filter((e) => e.peak.time.getTime() < now.getTime())
    .map((e) => ({
      body: 'solar',
      kind: e.kind,
      date: e.peak.time,
      obscuration: e.obscuration,
      start: { time: e.start.time, up: e.start.sunAltitude > 0 },
      peak: { time: e.peak.time, up: e.peak.sunAltitude > 0, altitude: e.peak.sunAltitude },
      end: { time: e.end.time, up: e.end.sunAltitude > 0 },
      centralSeconds: e.central ? Math.round((e.central.end.getTime() - e.central.start.getTime()) / 1000) : null,
      visibility: e.visibility as PastSolar['visibility'],
    }));
  const lunar: PastLunar[] = [];
  for (const e of upcomingLunarEclipses(from, 400)) {
    if (e.peak.getTime() >= now.getTime()) break;
    const v = lunarEclipseView(e, lat, lon);
    if (v.visibility === 'none') continue;
    lunar.push({
      body: 'lunar',
      kind: e.kind,
      date: e.peak,
      altitude: v.peakAltitude,
      totalSeconds: e.total ? Math.round((e.total.end.getTime() - e.total.start.getTime()) / 1000) : null,
      visibility: v.visibility as PastLunar['visibility'],
    });
  }
  return [...solar, ...lunar].sort((a, b) => b.date.getTime() - a.date.getTime());
}

/** "4 minutes 9 seconds", "52 seconds", "1 hour 25 minutes". */
export function spoken(seconds: number): string {
  const h = Math.floor(seconds / 3600), m = Math.floor((seconds % 3600) / 60), s = seconds % 60;
  const unit = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
  if (h) return m ? `${unit(h, 'hour')} ${unit(m, 'minute')}` : unit(h, 'hour');
  if (m) return s ? `${unit(m, 'minute')} ${unit(s, 'second')}` : unit(m, 'minute');
  return unit(s, 'second');
}

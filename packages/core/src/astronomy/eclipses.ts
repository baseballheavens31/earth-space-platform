/**
 * Solar and lunar eclipses, computed with astronomy-engine (MIT). No network: every result is a
 * calculation, checked in tests against NASA's eclipse catalogue (Espenak) to within two minutes.
 *
 * NASA lists times in Terrestrial Dynamical Time (TD); astronomy-engine works in UT. They differ by
 * Delta T, about 69 to 70 seconds in the 2020s.
 */
import * as A from 'astronomy-engine';

export type SolarKind = 'partial' | 'annular' | 'total' | 'hybrid';
export type LunarKind = 'penumbral' | 'partial' | 'total';

const kindOf = (k: A.EclipseKind) => String(k).toLowerCase() as SolarKind & LunarKind;

export interface SolarEclipse {
  kind: SolarKind;
  /** Time of greatest eclipse. */
  peak: Date;
  /** Where on Earth the eclipse is greatest; null for partial eclipses, whose shadow axis misses Earth. */
  latitude: number | null;
  longitude: number | null;
}

export interface LunarEclipse {
  kind: LunarKind;
  peak: Date;
  /** Fraction of the Moon's disc in the dark umbra at peak (1 when total, 0 when penumbral). */
  obscuration: number;
  /** Phase start and end. Penumbral is always present; partial and total only if reached. */
  penumbral: { start: Date; end: Date };
  partial: { start: Date; end: Date } | null;
  total: { start: Date; end: Date } | null;
}

const around = (peak: A.AstroTime, halfMinutes: number) =>
  halfMinutes > 0 ? { start: peak.AddDays(-halfMinutes / 1440).date, end: peak.AddDays(halfMinutes / 1440).date } : null;

export function upcomingSolarEclipses(from: Date, count = 6): SolarEclipse[] {
  const out: SolarEclipse[] = [];
  let e = A.SearchGlobalSolarEclipse(from);
  while (out.length < count) {
    const central = e.kind !== A.EclipseKind.Partial;
    out.push({
      kind: kindOf(e.kind),
      peak: e.peak.date,
      latitude: central ? (e.latitude ?? null) : null,
      longitude: central ? (e.longitude ?? null) : null,
    });
    e = A.NextGlobalSolarEclipse(e.peak);
  }
  return out;
}

export function upcomingLunarEclipses(from: Date, count = 6): LunarEclipse[] {
  const out: LunarEclipse[] = [];
  let e = A.SearchLunarEclipse(from);
  while (out.length < count) {
    out.push({
      kind: kindOf(e.kind),
      peak: e.peak.date,
      obscuration: e.obscuration,
      penumbral: around(e.peak, e.sd_penum)!,
      partial: around(e.peak, e.sd_partial),
      total: around(e.peak, e.sd_total),
    });
    e = A.NextLunarEclipse(e.peak);
  }
  return out;
}

export type Visibility = 'all' | 'part' | 'none';

export interface LunarView {
  visibility: Visibility;
  /** Moon's altitude in degrees at greatest eclipse. */
  peakAltitude: number;
}

/**
 * How much of a lunar eclipse can be seen from a place: the Moon must be above the horizon. For
 * penumbral eclipses (barely noticeable) the penumbral phase counts; otherwise the umbral phases.
 */
export function lunarEclipseView(e: LunarEclipse, lat: number, lon: number): LunarView {
  const obs = new A.Observer(lat, lon, 0);
  const alt = (t: Date) => {
    const eq = A.Equator(A.Body.Moon, t, obs, true, true);
    return A.Horizon(t, obs, eq.ra, eq.dec, 'normal').altitude;
  };
  const span = e.partial ?? e.penumbral;
  const samples: number[] = [];
  const steps = 24;
  for (let i = 0; i <= steps; i += 1)
    samples.push(alt(new Date(span.start.getTime() + ((span.end.getTime() - span.start.getTime()) * i) / steps)));
  const up = samples.filter((a) => a > 0).length;
  return { visibility: up === 0 ? 'none' : up === samples.length ? 'all' : 'part', peakAltitude: alt(e.peak) };
}

export interface LocalSolarEclipse {
  kind: 'partial' | 'annular' | 'total';
  /** Fraction of the Sun's disc covered at the local peak (0 to 1). */
  obscuration: number;
  start: { time: Date; sunAltitude: number };
  peak: { time: Date; sunAltitude: number };
  end: { time: Date; sunAltitude: number };
  /** Total or annular phase, if the place is inside the central path. */
  central: { start: Date; end: Date } | null;
  /** Whether the Sun is up for all, part or none of the eclipse. */
  visibility: Visibility;
}

const ev = (e: A.EclipseEvent) => ({ time: e.time.date, sunAltitude: e.altitude });

/**
 * The next solar eclipses that can be seen from a place (Sun above the horizon for at least part of
 * the eclipse), searching up to `maxYears` ahead.
 */
export function localSolarEclipses(from: Date, lat: number, lon: number, count = 3, maxYears = 25): LocalSolarEclipse[] {
  const obs = new A.Observer(lat, lon, 0);
  const limit = from.getTime() + maxYears * 365.25 * 86_400_000;
  const out: LocalSolarEclipse[] = [];
  let e = A.SearchLocalSolarEclipse(from, obs);
  while (out.length < count && e.peak.time.date.getTime() < limit) {
    const alts = [e.partial_begin.altitude, e.peak.altitude, e.partial_end.altitude];
    // Start, peak and end are enough: within a few hours the Sun crosses the horizon at most once.
    const up = alts.filter((a) => a > 0).length;
    const visibility: Visibility = up === 0 ? 'none' : up === alts.length ? 'all' : 'part';
    if (visibility !== 'none') {
      out.push({
        kind: kindOf(e.kind) as LocalSolarEclipse['kind'],
        obscuration: e.obscuration,
        start: ev(e.partial_begin),
        peak: ev(e.peak),
        end: ev(e.partial_end),
        central: e.total_begin && e.total_end ? { start: e.total_begin.time.date, end: e.total_end.time.date } : null,
        visibility,
      });
    }
    e = A.NextLocalSolarEclipse(e.peak.time, obs);
  }
  return out;
}

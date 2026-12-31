/**
 * "Night sky this month" for a place: which planets are up in the evening and before dawn, the Moon's
 * phases and its close passes by bright planets, meteor shower peaks, oppositions and elongations,
 * eclipses and solstices or equinoxes. All computed with astronomy-engine; nothing is fetched.
 */
import * as A from 'astronomy-engine';
import { seasonsOf } from './calendar';
import { upcomingLunarEclipses, upcomingSolarEclipses } from './eclipses';
import { upcomingShowerPeaks } from './meteors';
import { nextQuarters, sunDay, type QuarterName } from './sky';
import { nextBestViewing, type PlanetName } from './solarsystem';

const BRIGHT: PlanetName[] = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];

export interface PlanetMonth {
  name: PlanetName;
  /** Highest point in the evening window (1–4 h after sunset) and the morning window (4–1 h before sunrise), if well up. */
  evening: { altitude: number; azimuth: number } | null;
  morning: { altitude: number; azimuth: number } | null;
  magnitude: number;
  constellation: string;
}

export type MonthEventKind = 'quarter' | 'moon-near' | 'meteors' | 'opposition' | 'elongation' | 'solar-eclipse' | 'lunar-eclipse' | 'season';
/** The facts behind an event's English title and detail, so other languages can word it themselves. */
export type MonthEventInfo =
  | { kind: 'quarter'; quarter: QuarterName; km?: number; closest?: boolean; year?: number }
  | { kind: 'moon-near'; planet: PlanetName; degrees: number }
  | { kind: 'meteors'; shower: string; moonInterference: 'little' | 'some' | 'strong'; moonPercent: number }
  | { kind: 'opposition'; planet: PlanetName }
  | { kind: 'elongation'; planet: PlanetName; side: 'evening' | 'morning'; degrees: number }
  | { kind: 'solar-eclipse' | 'lunar-eclipse'; eclipseKind: string }
  | { kind: 'season'; season: 'march-equinox' | 'june-solstice' | 'september-equinox' | 'december-solstice' | 'perihelion' | 'aphelion'; north: boolean; km?: number };
export interface MonthEvent {
  time: Date;
  kind: MonthEventKind;
  title: string;
  detail: string;
  info: MonthEventInfo;
}

export interface NightSkyMonth {
  planets: PlanetMonth[];
  events: MonthEvent[];
}

const QUARTER_WORDS: Record<QuarterName, string> = { new: 'New Moon', first: 'First quarter Moon', full: 'Full Moon', last: 'Last quarter Moon' };
const separation = (a: A.EquatorialCoordinates, b: A.EquatorialCoordinates) => {
  const r = Math.PI / 180;
  const c = Math.sin(a.dec * r) * Math.sin(b.dec * r) + Math.cos(a.dec * r) * Math.cos(b.dec * r) * Math.cos((a.ra - b.ra) * 15 * r);
  return Math.acos(Math.min(1, Math.max(-1, c))) / r;
};

/**
 * Everything worth knowing about the sky in the month that starts at `start` and ends at `end` (pass local
 * midnights), for an observer at lat/lon. Planet positions are checked near the middle of the month.
 */
/** Distance of a full Moon, and whether it is the closest full Moon of its calendar year (UTC). */
export function fullMoonDistance(t: Date): { km: number; closest: boolean } {
  const dist = (d: Date) => A.GeoMoon(d).Length() * A.KM_PER_AU;
  const y = t.getUTCFullYear();
  let q = A.SearchMoonQuarter(new Date(Date.UTC(y, 0, 1)));
  let best = Infinity;
  while (q.time.date.getUTCFullYear() === y) {
    if (q.quarter === 2) best = Math.min(best, dist(q.time.date));
    q = A.NextMoonQuarter(q);
  }
  const d = dist(t);
  return { km: Math.round(d / 100) * 100, closest: Math.abs(d - best) < 1 };
}

export function nightSkyMonth(lat: number, lon: number, start: Date, end: Date): NightSkyMonth {
  const obs = new A.Observer(lat, lon, 0);
  const mid = new Date((start.getTime() + end.getTime()) / 2);
  const midDayStart = new Date(mid.getTime() - 12 * 3_600_000);
  const sun = sunDay(lat, lon, midDayStart);
  const nextSun = sunDay(lat, lon, new Date(midDayStart.getTime() + 86_400_000));
  // Evening: from an hour to four hours after sunset. Morning: from four hours to an hour before sunrise.
  const hr = 3_600_000;
  const eveningW = sun.sunset ? ([sun.sunset.getTime() + hr, sun.sunset.getTime() + 4 * hr] as const) : null;
  const morningW = nextSun.sunrise ? ([nextSun.sunrise.getTime() - 4 * hr, nextSun.sunrise.getTime() - hr] as const) : null;
  const at = (body: A.Body, w: readonly [number, number] | null) => {
    if (!w) return null;
    let best: { altitude: number; azimuth: number } | null = null;
    for (let t = w[0]; t <= w[1]; t += hr / 2) {
      const d = new Date(t);
      const eq = A.Equator(body, d, obs, true, true);
      const h = A.Horizon(d, obs, eq.ra, eq.dec, 'normal');
      if (!best || h.altitude > best.altitude) best = { altitude: h.altitude, azimuth: h.azimuth };
    }
    // Up by 8° or more at its best in the window, and far enough from the Sun not to be lost in twilight.
    return best && best.altitude >= 8 && A.AngleFromSun(body, new Date(w[0])) >= 12 ? best : null;
  };
  const planets: PlanetMonth[] = BRIGHT.map((name) => {
    const body = A.Body[name];
    const eq = A.Equator(body, mid, obs, true, true);
    return {
      name,
      evening: at(body, eveningW),
      morning: at(body, morningW),
      magnitude: A.Illumination(body, mid).mag,
      constellation: A.Constellation(eq.ra, eq.dec).name,
    };
  });

  const inMonth = (t: Date) => t >= start && t < end;
  const events: MonthEvent[] = [];

  for (const q of nextQuarters(new Date(start.getTime() - 1), 6).filter((x) => inMonth(x.time))) {
    if (q.quarter === 'full') {
      const f = fullMoonDistance(q.time);
      const word = f.closest ? `The closest full Moon of ${q.time.getUTCFullYear()} (a “supermoon”): ` : '';
      events.push({ time: q.time, kind: 'quarter', title: QUARTER_WORDS.full, detail: `${word}${f.km.toLocaleString('en-US')} km from Earth.`, info: { kind: 'quarter', quarter: 'full', km: f.km, closest: f.closest, year: q.time.getUTCFullYear() } });
    } else events.push({ time: q.time, kind: 'quarter', title: QUARTER_WORDS[q.quarter], detail: q.quarter === 'new' ? 'Darkest nights of the month.' : '', info: { kind: 'quarter', quarter: q.quarter } });
  }

  // Moon passing within 4° of a bright planet: scan every 2 hours for the closest approach.
  for (const name of BRIGHT) {
    const body = A.Body[name];
    let best: { t: Date; d: number } | null = null;
    for (let t = start.getTime(); t < end.getTime(); t += 2 * 3_600_000) {
      const d = separation(A.Equator(A.Body.Moon, new Date(t), obs, true, true), A.Equator(body, new Date(t), obs, true, true));
      if (d < 4 && (!best || d < best.d)) best = { t: new Date(t), d };
      if (best && d > 6) {
        if (A.AngleFromSun(body, best.t) >= 15) events.push({ time: best.t, kind: 'moon-near', title: `Moon near ${name}`, detail: `About ${best.d.toFixed(1)}° apart at the closest.`, info: { kind: 'moon-near', planet: name, degrees: best.d } });
        best = null;
      }
    }
    if (best && A.AngleFromSun(body, best.t) >= 15) events.push({ time: best.t, kind: 'moon-near', title: `Moon near ${name}`, detail: `About ${best.d.toFixed(1)}° apart at the closest.`, info: { kind: 'moon-near', planet: name, degrees: best.d } });
  }

  for (const p of upcomingShowerPeaks(new Date(start.getTime() - 40 * 86_400_000)).filter((x) => inMonth(x.peak)))
    events.push({
      time: p.peak,
      kind: 'meteors',
      title: `${p.shower.name} meteor shower peaks`,
      detail: `Moonlight interference: ${p.moonInterference} (${Math.round(p.moonFraction * 100)}% lit).`,
      info: { kind: 'meteors', shower: p.shower.name, moonInterference: p.moonInterference, moonPercent: Math.round(p.moonFraction * 100) },
    });

  for (const name of ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'] as PlanetName[]) {
    const v = nextBestViewing(name, new Date(start.getTime() - 1));
    if (!inMonth(v.time)) continue;
    events.push(
      v.kind === 'opposition'
        ? { time: v.time, kind: 'opposition', title: `${name} at opposition`, detail: 'Opposite the Sun: up all night and at its brightest for the year.', info: { kind: 'opposition', planet: name } }
        : {
            time: v.time,
            kind: 'elongation',
            title: `${name} at greatest ${v.kind === 'evening elongation' ? 'evening' : 'morning'} elongation`,
            detail: `${Math.round(v.elongation ?? 0)}° from the Sun: best seen ${v.kind === 'evening elongation' ? 'after sunset' : 'before sunrise'}.`,
            info: { kind: 'elongation', planet: name, side: v.kind === 'evening elongation' ? 'evening' : 'morning', degrees: Math.round(v.elongation ?? 0) },
          },
    );
  }

  for (const e of upcomingSolarEclipses(new Date(start.getTime() - 1), 3).filter((x) => inMonth(x.peak)))
    events.push({ time: e.peak, kind: 'solar-eclipse', title: `${e.kind[0]!.toUpperCase()}${e.kind.slice(1)} solar eclipse`, detail: '', info: { kind: 'solar-eclipse', eclipseKind: e.kind } });
  for (const e of upcomingLunarEclipses(new Date(start.getTime() - 1), 3).filter((x) => inMonth(x.peak)))
    events.push({ time: e.peak, kind: 'lunar-eclipse', title: `${e.kind[0]!.toUpperCase()}${e.kind.slice(1)} lunar eclipse`, detail: '', info: { kind: 'lunar-eclipse', eclipseKind: e.kind } });

  const yr = new Date(mid).getUTCFullYear();
  const s = seasonsOf(yr);
  const north = lat >= 0;
  type Season = 'march-equinox' | 'june-solstice' | 'september-equinox' | 'december-solstice';
  for (const [t, nm, season] of [
    [s.marchEquinox, 'March equinox', 'march-equinox'],
    [s.juneSolstice, `June solstice: ${north ? 'longest' : 'shortest'} day`, 'june-solstice'],
    [s.septemberEquinox, 'September equinox', 'september-equinox'],
    [s.decemberSolstice, `December solstice: ${north ? 'shortest' : 'longest'} day`, 'december-solstice'],
  ] as [Date, string, Season][])
    if (inMonth(t)) events.push({ time: t, kind: 'season', title: nm, detail: '', info: { kind: 'season', season, north } });
  for (let ap = A.SearchPlanetApsis(A.Body.Earth, new Date(start.getTime() - 200 * 86400e3)); ap.time.date < end; ap = A.NextPlanetApsis(A.Body.Earth, ap))
    if (inMonth(ap.time.date)) {
      const km = Math.round(ap.dist_km / 1000) * 1000;
      const peri = ap.kind === A.ApsisKind.Pericenter;
      events.push({
        time: ap.time.date,
        kind: 'season',
        title: peri ? 'Earth closest to the Sun (perihelion)' : 'Earth farthest from the Sun (aphelion)',
        detail: `${km.toLocaleString('en-US')} km away. It is not what causes the seasons.`,
        info: { kind: 'season', season: peri ? 'perihelion' : 'aphelion', north, km },
      });
    }

  events.sort((a, b) => a.time.getTime() - b.time.getTime());
  return { planets, events };
}

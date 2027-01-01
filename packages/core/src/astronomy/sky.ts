/**
 * Sky calculations for a place and time, using astronomy-engine (MIT, Don Cross), which implements
 * the VSOP87 and NOVAS-derived models. No provider and no network: these are computed, not fetched.
 *
 * Checked against published values for 16 Dec 2026 (see test/sky.test.ts): the Moon's quarters match
 * U.S. Naval Observatory times to within 1 minute; New York sunrise and sunset match published
 * tables to within about 2 minutes (refraction, elevation and rounding account for the rest).
 */
import * as A from 'astronomy-engine';

export type QuarterName = 'new' | 'first' | 'full' | 'last';
const QUARTERS: QuarterName[] = ['new', 'first', 'full', 'last'];
export const SYNODIC_MONTH_DAYS = 29.530588;

export interface MoonState {
  /** 0 = new, 90 = first quarter, 180 = full, 270 = last quarter. */
  phaseAngleDeg: number;
  illuminatedFraction: number;
  phaseName: string;
  waxing: boolean;
  /** Days since the previous new Moon. */
  ageDays: number;
  distanceKm: number;
}

export function moonPhaseName(angle: number): string {
  const a = ((angle % 360) + 360) % 360;
  if (a < 6 || a >= 354) return 'New Moon';
  if (a < 84) return 'Waxing crescent';
  if (a < 96) return 'First quarter';
  if (a < 174) return 'Waxing gibbous';
  if (a < 186) return 'Full Moon';
  if (a < 264) return 'Waning gibbous';
  if (a < 276) return 'Last quarter';
  return 'Waning crescent';
}

export function moonState(at: Date): MoonState {
  const angle = A.MoonPhase(at);
  const illum = A.Illumination(A.Body.Moon, at);
  const prevNew = A.SearchMoonPhase(0, new Date(at.getTime() - 31 * 86_400_000), 31);
  return {
    phaseAngleDeg: angle,
    illuminatedFraction: illum.phase_fraction,
    phaseName: moonPhaseName(angle),
    waxing: angle < 180,
    ageDays: prevNew ? (at.getTime() - prevNew.date.getTime()) / 86_400_000 : (angle / 360) * SYNODIC_MONTH_DAYS,
    distanceKm: A.GeoMoon(at).Length() * A.KM_PER_AU,
  };
}

export function nextQuarters(from: Date, count = 4): { quarter: QuarterName; time: Date }[] {
  const out: { quarter: QuarterName; time: Date }[] = [];
  let q = A.SearchMoonQuarter(from);
  for (let i = 0; i < count; i += 1) {
    out.push({ quarter: QUARTERS[q.quarter]!, time: q.time.date });
    q = A.NextMoonQuarter(q);
  }
  return out;
}

const observer = (lat: number, lon: number) => new A.Observer(lat, lon, 0);

function riseSet(body: A.Body, lat: number, lon: number, dir: 1 | -1, start: Date, days = 1): Date | null {
  return A.SearchRiseSet(body, observer(lat, lon), dir, start, days)?.date ?? null;
}

function altitudeCrossing(lat: number, lon: number, dir: 1 | -1, start: Date, altitude: number): Date | null {
  return A.SearchAltitude(A.Body.Sun, observer(lat, lon), dir, start, 1, altitude)?.date ?? null;
}

export interface SunDay {
  sunrise: Date | null;
  sunset: Date | null;
  solarNoon: Date | null;
  civilDawn: Date | null;
  civilDusk: Date | null;
  nauticalDawn: Date | null;
  nauticalDusk: Date | null;
  astronomicalDawn: Date | null;
  astronomicalDusk: Date | null;
  /** Minutes the Sun is above the horizon between sunrise and sunset; null if it does not both rise and set. */
  dayLengthMin: number | null;
  /** 'normal', or polar day / polar night when the Sun does not rise or set in this 24 hours. */
  regime: 'normal' | 'polar-day' | 'polar-night';
}

/** Sun events in the 24 hours starting at `dayStart` (pass local midnight for "today"). */
export function sunDay(lat: number, lon: number, dayStart: Date): SunDay {
  const sunrise = riseSet(A.Body.Sun, lat, lon, 1, dayStart);
  let sunset = riseSet(A.Body.Sun, lat, lon, -1, dayStart);
  // Near the polar circles in summer the Sun can set just after midnight (Reykjavík, about 00:04 in late June):
  // the first sunset of the day is then the previous evening's. Take the one that ends this day's daylight,
  // as almanacs do ("00:04, next day"), so the day length is not lost.
  if (sunrise && sunset && sunset < sunrise) sunset = riseSet(A.Body.Sun, lat, lon, -1, sunrise) ?? sunset;
  const noon = A.SearchHourAngle(A.Body.Sun, observer(lat, lon), 0, dayStart, 1)?.time.date ?? null;
  let regime: SunDay['regime'] = 'normal';
  if (!sunrise && !sunset && noon) {
    const alt = A.Horizon(noon, observer(lat, lon), ...equ(noon, lat, lon), 'normal').altitude;
    regime = alt > 0 ? 'polar-day' : 'polar-night';
  }
  // Twilight times cost six more searches; many callers only need sunrise, sunset and day length, so they are
  // worked out the first time they are read (and kept).
  const once = (f: () => Date | null) => {
    let done = false;
    let v: Date | null = null;
    return () => {
      if (!done) {
        v = f();
        done = true;
      }
      return v;
    };
  };
  const cDawn = once(() => altitudeCrossing(lat, lon, 1, dayStart, -6));
  const cDusk = once(() => altitudeCrossing(lat, lon, -1, dayStart, -6));
  const nDawn = once(() => altitudeCrossing(lat, lon, 1, dayStart, -12));
  const nDusk = once(() => altitudeCrossing(lat, lon, -1, dayStart, -12));
  const aDawn = once(() => altitudeCrossing(lat, lon, 1, dayStart, -18));
  const aDusk = once(() => altitudeCrossing(lat, lon, -1, dayStart, -18));
  return {
    sunrise,
    sunset,
    solarNoon: noon,
    get civilDawn() {
      return cDawn();
    },
    get civilDusk() {
      return cDusk();
    },
    get nauticalDawn() {
      return nDawn();
    },
    get nauticalDusk() {
      return nDusk();
    },
    get astronomicalDawn() {
      return aDawn();
    },
    get astronomicalDusk() {
      return aDusk();
    },
    dayLengthMin: sunrise && sunset && sunset > sunrise ? (sunset.getTime() - sunrise.getTime()) / 60_000 : null,
    regime,
  };
}

function equ(at: Date, lat: number, lon: number, body: A.Body = A.Body.Sun): [number, number] {
  const e = A.Equator(body, at, observer(lat, lon), true, true);
  return [e.ra, e.dec];
}

export function moonRiseSet(lat: number, lon: number, dayStart: Date): { moonrise: Date | null; moonset: Date | null } {
  return { moonrise: riseSet(A.Body.Moon, lat, lon, 1, dayStart), moonset: riseSet(A.Body.Moon, lat, lon, -1, dayStart) };
}

export interface SkyPosition {
  altitudeDeg: number;
  azimuthDeg: number;
}

export function position(body: A.Body, lat: number, lon: number, at: Date): SkyPosition {
  const [ra, dec] = equ(at, lat, lon, body);
  const h = A.Horizon(at, observer(lat, lon), ra, dec, 'normal');
  return { altitudeDeg: h.altitude, azimuthDeg: h.azimuth };
}

/** Altitude samples for charting a day; `stepMin` minutes apart. */
export function altitudeTrack(body: 'Sun' | 'Moon', lat: number, lon: number, start: Date, hours = 24, stepMin = 10) {
  const b = body === 'Sun' ? A.Body.Sun : A.Body.Moon;
  const out: { time: Date; altitudeDeg: number }[] = [];
  for (let m = 0; m <= hours * 60; m += stepMin) {
    const t = new Date(start.getTime() + m * 60_000);
    out.push({ time: t, altitudeDeg: position(b, lat, lon, t).altitudeDeg });
  }
  return out;
}

export const NAKED_EYE_PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'] as const;
export type PlanetName = (typeof NAKED_EYE_PLANETS)[number];

export interface PlanetTonight extends SkyPosition {
  name: PlanetName;
  /** Visual magnitude: lower is brighter. */
  magnitude: number;
  /** Angle from the Sun, in degrees. Planets close to the Sun are lost in twilight. */
  elongationDeg: number;
  /** Next rise and set after `at`. */
  rise: Date | null;
  set: Date | null;
  /** Above the horizon by at least 5 degrees at `at`, with the Sun at least 6 degrees below. */
  visible: boolean;
}

export function planetsAt(lat: number, lon: number, at: Date): PlanetTonight[] {
  const sunAlt = position(A.Body.Sun, lat, lon, at).altitudeDeg;
  return NAKED_EYE_PLANETS.map((name) => {
    const body = A.Body[name];
    const pos = position(body, lat, lon, at);
    return {
      name,
      ...pos,
      magnitude: A.Illumination(body, at).mag,
      elongationDeg: A.AngleFromSun(body, at),
      rise: riseSet(body, lat, lon, 1, at),
      set: riseSet(body, lat, lon, -1, at),
      visible: pos.altitudeDeg >= 5 && sunAlt <= -6,
    };
  });
}

export function compassPoint(azimuthDeg: number): string {
  const names = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  return names[Math.round((((azimuthDeg % 360) + 360) % 360) / 45) % 8]!;
}

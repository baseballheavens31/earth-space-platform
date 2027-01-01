/**
 * "What to look for" in a month's sky, for the month pages (/month/2027-01) and the full moon pages
 * (/full-moons/january): where each bright planet is, the darkest nights, the month's main event and the
 * full Moon's name; and, for one full Moon, how high it rides and how big it looks. Everything is computed with
 * astronomy-engine for the whole Earth (no place, no fetch), so the pages carry it in their prerendered HTML.
 */
import * as A from 'astronomy-engine';
import { nightSkyMonth, type MonthEvent } from '@esi/core/month';
import type { PlanetName } from '@esi/core/solarsystem';
import { constellations, type Constellation } from './constellations';
import { monthBounds, type MonthRef } from './monthRoundup';
import { namedFullMoons } from './fullMoonPages';

/** The planets bright enough to find without a chart. */
export const BRIGHT_PLANETS: PlanetName[] = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];

/**
 * Where a planet is in the night: west of the Sun it rises before it and is a morning object; east of it, it
 * sets after the Sun and is an evening object; nearly opposite the Sun it is up from dusk to dawn; too close to
 * the Sun it is lost in the glare.
 */
export type PlanetWhere = 'evening' | 'morning' | 'all-night' | 'sun';
export interface PlanetView {
  planet: PlanetName;
  where: PlanetWhere;
  /** Angle from the Sun, degrees. */
  elongation: number;
  magnitude: number;
  constellation: Constellation | null;
}

/** Below these angles from the Sun a planet sets or rises in twilight (Mercury is fainter, so needs more). */
const GLARE_DEG: Record<PlanetName, number> = { Mercury: 18, Venus: 10, Mars: 15, Jupiter: 15, Saturn: 15, Uranus: 15, Neptune: 15 };
/** From this angle on, an outer planet rises around sunset and sets around sunrise. */
const ALL_NIGHT_DEG = 150;

const BY_ABBR = new Map(constellations().map((c) => [c.abbr, c]));
const geo = new A.Observer(0, 0, 0);

export function planetView(planet: PlanetName, t: Date): PlanetView {
  const body = A.Body[planet];
  const e = A.Elongation(body, t);
  const eq = A.Equator(body, t, geo, true, true);
  const where: PlanetWhere =
    e.elongation < GLARE_DEG[planet] ? 'sun' : e.elongation >= ALL_NIGHT_DEG ? 'all-night' : e.visibility === 'evening' ? 'evening' : 'morning';
  return {
    planet,
    where,
    elongation: e.elongation,
    magnitude: A.Illumination(body, t).mag,
    constellation: BY_ABBR.get(A.Constellation(eq.ra, eq.dec).symbol) ?? null,
  };
}

export interface MonthLookFor {
  /** The five bright planets at mid-month. */
  planets: PlanetView[];
  /** The month's first new Moon (UTC), if it has one. */
  newMoon: Date | null;
  /** The month's first full Moon and its almanac name ("Wolf Moon"). */
  fullMoon: { time: Date; name: string } | null;
  /** The one event most worth going out for: an eclipse, a meteor shower without much moonlight, an opposition… */
  main: MonthEvent | null;
}

/** Ranks the events that are the same for everyone; lower is better, null is not a "main event". */
function rank(e: MonthEvent): number | null {
  const i = e.info;
  if (i.kind === 'solar-eclipse') return 0;
  if (i.kind === 'lunar-eclipse') return i.eclipseKind === 'penumbral' ? 5 : 1;
  if (i.kind === 'meteors') return i.moonInterference === 'little' ? 2 : i.moonInterference === 'some' ? 3 : 7;
  if (i.kind === 'opposition') return ['Mars', 'Jupiter', 'Saturn'].includes(i.planet) ? 4 : 8;
  if (i.kind === 'elongation') return ['Mercury', 'Venus'].includes(i.planet) ? 6 : null;
  return null;
}

/**
 * `events` may be passed when the page has already run nightSkyMonth for this month; otherwise it is computed.
 * Event times are UTC, so the month is the UTC month.
 */
export function monthLookFor(ref: MonthRef, events?: MonthEvent[]): MonthLookFor {
  const [start, end] = monthBounds(ref);
  const list = (events ?? nightSkyMonth(0, 0, start, end).events).filter((e) => e.time >= start && e.time < end);
  const mid = new Date((start.getTime() + end.getTime()) / 2);
  const quarter = (q: string) => list.find((e) => e.info.kind === 'quarter' && e.info.quarter === q)?.time ?? null;
  const full = quarter('full');
  const named = full ? namedFullMoons(new Date(full.getTime() - 86_400_000), 2).find((m) => Math.abs(m.time.getTime() - full.getTime()) < 3_600_000) : undefined;
  const main =
    list
      .map((e) => ({ e, r: rank(e) }))
      .filter((x): x is { e: MonthEvent; r: number } => x.r !== null)
      .sort((a, b) => a.r - b.r || a.e.time.getTime() - b.e.time.getTime())[0]?.e ?? null;
  return {
    planets: BRIGHT_PLANETS.map((p) => planetView(p, mid)),
    newMoon: quarter('new'),
    fullMoon: full ? { time: full, name: named?.name ?? '' } : null,
    main,
  };
}

/** Average Earth–Moon distance, km (the "lunar distance"). */
export const MEAN_MOON_KM = 384_400;

export interface FullMoonSky {
  /** The Moon's declination at full, degrees north (+) or south (−) of the celestial equator. */
  declination: number;
  /** Highest it climbs above the horizon at 40° N and at 35° S, degrees (90 − |latitude − declination|). */
  highNorth: number;
  highSouth: number;
  /** How much wider it looks than a full Moon at the average distance, percent (negative: smaller). */
  sizeVsAverage: number;
  /** Bright planets within 15° of it at the moment of full, closest first. */
  near: { planet: PlanetName; degrees: number; magnitude: number }[];
}

const sep = (a: A.EquatorialCoordinates, b: A.EquatorialCoordinates) => {
  const r = Math.PI / 180;
  const c = Math.sin(a.dec * r) * Math.sin(b.dec * r) + Math.cos(a.dec * r) * Math.cos(b.dec * r) * Math.cos((a.ra - b.ra) * 15 * r);
  return Math.acos(Math.min(1, Math.max(-1, c))) / r;
};

export function fullMoonSky(t: Date, distanceKm: number): FullMoonSky {
  const moon = A.Equator(A.Body.Moon, t, geo, true, true);
  const high = (lat: number) => 90 - Math.abs(lat - moon.dec);
  const near = BRIGHT_PLANETS.map((planet) => ({
    planet,
    degrees: sep(moon, A.Equator(A.Body[planet], t, geo, true, true)),
    magnitude: A.Illumination(A.Body[planet], t).mag,
  }))
    .filter((p) => p.degrees < 15)
    .sort((a, b) => a.degrees - b.degrees);
  return {
    declination: moon.dec,
    highNorth: high(40),
    highSouth: high(-35),
    sizeVsAverage: (MEAN_MOON_KM / distanceKm - 1) * 100,
    near,
  };
}

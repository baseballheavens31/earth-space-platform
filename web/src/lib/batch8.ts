import * as A from 'astronomy-engine';

const DAY = 86_400_000;
const D2R = Math.PI / 180;

export const PLANETS: { id: string; name: string; body: A.Body }[] = [
  { id: 'mercury', name: 'Mercury', body: A.Body.Mercury },
  { id: 'venus', name: 'Venus', body: A.Body.Venus },
  { id: 'mars', name: 'Mars', body: A.Body.Mars },
  { id: 'jupiter', name: 'Jupiter', body: A.Body.Jupiter },
  { id: 'saturn', name: 'Saturn', body: A.Body.Saturn },
  { id: 'uranus', name: 'Uranus', body: A.Body.Uranus },
  { id: 'neptune', name: 'Neptune', body: A.Body.Neptune },
];

const geoVec = (b: A.Body, t: Date) => A.GeoVector(b, t, true);
const sep = (a: A.Body, b: A.Body, t: Date) => A.AngleBetween(geoVec(a, t), geoVec(b, t));
const elong = (b: A.Body, t: Date) => A.AngleBetween(geoVec(b, t), geoVec(A.Body.Sun, t));

// ---------- Conjunctions ----------

export interface Conjunction {
  date: Date;
  a: string;
  b: string;
  sepDeg: number;
  /** Angle from the Sun; under about 15° the pair is lost in twilight. */
  sunDeg: number;
}

/** Close approaches between bright planets, and the Moon with them, scanning day by day. */
export function conjunctions(from: Date, days: number, maxSep = 3): Conjunction[] {
  const bright = PLANETS.filter((p) => ['mercury', 'venus', 'mars', 'jupiter', 'saturn'].includes(p.id));
  const pairs: [string, A.Body, string, A.Body][] = [];
  for (let i = 0; i < bright.length; i++) for (let j = i + 1; j < bright.length; j++) pairs.push([bright[i]!.name, bright[i]!.body, bright[j]!.name, bright[j]!.body]);
  const out: Conjunction[] = [];
  for (const [na, ba, nb, bb] of pairs) {
    let prev2 = Infinity, prev1 = Infinity;
    for (let d = 0; d <= days; d++) {
      const t = new Date(from.getTime() + d * DAY);
      const s = sep(ba, bb, t);
      if (d >= 2 && prev1 < prev2 && prev1 <= s && prev1 <= maxSep) {
        // Refine the closest moment to the hour.
        const t0 = new Date(from.getTime() + (d - 1) * DAY);
        let best = { t: t0, s: prev1 };
        for (let h = -24; h <= 24; h++) {
          const th = new Date(t0.getTime() + h * 3_600_000);
          const sh = sep(ba, bb, th);
          if (sh < best.s) best = { t: th, s: sh };
        }
        out.push({ date: best.t, a: na, b: nb, sepDeg: best.s, sunDeg: elong(ba, best.t) });
      }
      prev2 = prev1;
      prev1 = s;
    }
  }
  return out.sort((x, y) => x.date.getTime() - y.date.getTime());
}

// ---------- Retrograde ----------

export interface Retrograde {
  planet: string;
  start: Date;
  end: Date;
}

const geoLon = (b: A.Body, t: Date) => A.Ecliptic(geoVec(b, t)).elon;

/** Periods when a planet appears to move backwards (westward) against the stars. */
export function retrogrades(from: Date, days: number): Retrograde[] {
  const out: Retrograde[] = [];
  for (const p of PLANETS) {
    let inRetro = false, start: Date | null = null;
    let prev = geoLon(p.body, new Date(from.getTime() - DAY));
    for (let d = 0; d <= days; d++) {
      const t = new Date(from.getTime() + d * DAY);
      const lon = geoLon(p.body, t);
      let delta = lon - prev;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      const back = delta < 0;
      if (back && !inRetro) { inRetro = true; start = t; }
      if (!back && inRetro) { inRetro = false; out.push({ planet: p.name, start: start ?? from, end: t }); }
      prev = lon;
    }
    if (inRetro && start) out.push({ planet: p.name, start, end: new Date(from.getTime() + days * DAY) });
  }
  return out.sort((a, b) => a.start.getTime() - b.start.getTime());
}

// ---------- Milky Way core ----------

/** Galactic centre (Sagittarius A*), J2000. */
const CORE = { raH: 17.7611, dec: -29.0078 };

export interface MilkyWayNight {
  date: Date;
  /** Minutes the core is at least 10° up during astronomical darkness. */
  minutes: number;
  /** Minutes of that with the Moon down or under 25% lit. */
  moonFree: number;
  /** Highest moment of the core in moon-free darkness (or in any darkness when the Moon is always in the way). */
  bestTime: Date | null;
  bestAlt: number;
  /** Compass bearing of the core at `bestTime`, degrees. */
  bestAz: number;
  /** First and last moon-free dark moments with the core up (to the 20-minute step). */
  start: Date | null;
  end: Date | null;
}

/** Each night from `from` for `nights` nights, sampled every 20 minutes from 6 pm to 6 am local solar time. */
export function milkyWayNights(lat: number, lon: number, from: Date, nights: number): MilkyWayNight[] {
  const obs = new A.Observer(lat, lon, 0);
  const out: MilkyWayNight[] = [];
  const solarOffset = (lon / 15) * 3_600_000;
  for (let n = 0; n < nights; n++) {
    const noon = Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate() + n, 12) - solarOffset;
    let minutes = 0, moonFree = 0;
    let best = { t: null as Date | null, alt: -90, az: 0 }, bestFree = { t: null as Date | null, alt: -90, az: 0 };
    let start: Date | null = null, end: Date | null = null;
    for (let m = 360; m <= 1080; m += 20) {
      const t = new Date(noon + m * 60_000);
      const se = A.Equator(A.Body.Sun, t, obs, true, true);
      const sunAlt = A.Horizon(t, obs, se.ra, se.dec, 'normal').altitude;
      if (sunAlt > -18) continue;
      const h = A.Horizon(t, obs, CORE.raH, CORE.dec, 'normal');
      if (h.altitude < 10) continue;
      minutes += 20;
      if (h.altitude > best.alt) best = { t, alt: h.altitude, az: h.azimuth };
      const me = A.Equator(A.Body.Moon, t, obs, true, true);
      const moonAlt = A.Horizon(t, obs, me.ra, me.dec, 'normal').altitude;
      const lit = A.Illumination(A.Body.Moon, t).phase_fraction;
      if (moonAlt < 0 || lit < 0.25) {
        moonFree += 20;
        start ??= t;
        end = t;
        if (h.altitude > bestFree.alt) bestFree = { t, alt: h.altitude, az: h.azimuth };
      }
    }
    const b = bestFree.t ? bestFree : best;
    out.push({ date: new Date(noon), minutes, moonFree, bestTime: b.t, bestAlt: b.alt, bestAz: b.az, start, end });
  }
  return out;
}

/**
 * The core's seasons from a place: runs of nights with at least an hour of it in full darkness (Moon or not), joining runs split by
 * fewer than 15 nights. Over a year there is usually one run, or two when the year starts mid-season.
 */
export function milkyWaySeasons(nights: MilkyWayNight[]): { from: MilkyWayNight; to: MilkyWayNight }[] {
  const out: { from: MilkyWayNight; to: MilkyWayNight; i: number }[] = [];
  nights.forEach((n, i) => {
    if (n.minutes < 60) return;
    const last = out[out.length - 1];
    if (last && i - last.i < 15) {
      last.to = n;
      last.i = i;
    } else out.push({ from: n, to: n, i });
  });
  return out.map(({ from, to }) => ({ from, to }));
}

// ---------- Moon distance ----------

export const MOON_KM_AVG = 384_400;

export function moonDistanceKm(t: Date): number {
  return A.GeoMoon(t).Length() * 149_597_870.7;
}

export interface Apsis {
  kind: 'perigee' | 'apogee';
  date: Date;
  km: number;
}

export function nextApsides(from: Date, count: number): Apsis[] {
  const out: Apsis[] = [];
  let a = A.SearchLunarApsis(from);
  for (let i = 0; i < count; i++) {
    out.push({ kind: a.kind === A.ApsisKind.Pericenter ? 'perigee' : 'apogee', date: a.time.date, km: a.dist_km });
    a = A.NextLunarApsis(a);
  }
  return out;
}

export interface FullMoon {
  date: Date;
  km: number;
  supermoon: boolean;
  micromoon: boolean;
}

/** Full moons ahead with their distance; "supermoon" here means within 362,000 km, a common popular cut-off. */
export function fullMoons(from: Date, count: number): FullMoon[] {
  const out: FullMoon[] = [];
  let t = from;
  for (let i = 0; i < count; i++) {
    const q = A.SearchMoonPhase(180, t, 40);
    if (!q) break;
    const km = moonDistanceKm(q.date);
    out.push({ date: q.date, km, supermoon: km < 362_000, micromoon: km > 405_000 });
    t = new Date(q.date.getTime() + DAY);
  }
  return out;
}

// ---------- The Sun from other planets ----------

const SUN_RADIUS_KM = 695_700;

/** The Sun's apparent diameter from each planet at its average distance, in degrees, and as a share of what we see. */
export function sunFrom(au: number): { deg: number; vsEarth: number; brightness: number } {
  const deg = (2 * Math.atan(SUN_RADIUS_KM / (au * 149_597_870.7))) / D2R;
  return { deg, vsEarth: 1 / au, brightness: 1 / (au * au) };
}

// ---------- Telescope ----------

export interface Scope {
  magnification: number;
  trueFovDeg: number;
  exitPupilMm: number;
  maxUseful: number;
  limitingMag: number;
  dawesArcsec: number;
  focalRatio: number;
}

/** Standard rules of thumb: max useful power 2× aperture in mm; limiting magnitude 7.7 + 5 log10(aperture in cm); Dawes limit 116 ÷ aperture in mm. */
export function scope(apertureMm: number, focalMm: number, eyepieceMm: number, eyepieceAfov: number): Scope {
  const magnification = focalMm / eyepieceMm;
  return {
    magnification,
    trueFovDeg: eyepieceAfov / magnification,
    exitPupilMm: apertureMm / magnification,
    maxUseful: apertureMm * 2,
    limitingMag: 7.7 + 5 * Math.log10(apertureMm / 10),
    dawesArcsec: 116 / apertureMm,
    focalRatio: focalMm / apertureMm,
  };
}

// ---------- Asteroid impact ----------

export interface Impact {
  massKg: number;
  energyMt: number;
  /** Rough expectation: small stony bodies break up in the air. */
  airburst: boolean;
  craterKm: number | null;
}

const MT = 4.184e15;

/**
 * Energy and crater size for an impactor on land, after Collins, Melosh and Marcus (2005), Earth Impact Effects Program:
 * transient crater D_tc = 1.161 (ρi/ρt)^(1/3) L^0.78 v^0.44 g^-0.22 sin^(1/3)θ, final crater 1.25 D_tc (simple) or
 * 1.17 D_tc^1.13 / D_c^0.13 (complex, D_c = 3.2 km). Airburst rule of thumb: stony under ~50 m, iron under ~10 m.
 */
export function impact(diameterM: number, speedKms: number, density: number, angleDeg: number): Impact {
  const massKg = density * (Math.PI / 6) * diameterM ** 3;
  const energyMt = (0.5 * massKg * (speedKms * 1000) ** 2) / MT;
  const airburst = density < 5000 ? diameterM < 50 : diameterM < 10;
  if (airburst) return { massKg, energyMt, airburst, craterKm: null };
  const dtc = 1.161 * (density / 2500) ** (1 / 3) * diameterM ** 0.78 * (speedKms * 1000) ** 0.44 * 9.81 ** -0.22 * Math.sin(angleDeg * D2R) ** (1 / 3);
  const dtcKm = dtc / 1000;
  const craterKm = dtcKm * 1.25 < 3.2 ? dtcKm * 1.25 : (1.17 * dtcKm ** 1.13) / 3.2 ** 0.13;
  return { massKg, energyMt, airburst, craterKm };
}

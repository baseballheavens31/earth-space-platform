/**
 * The path of a total, annular or hybrid solar eclipse across the Earth, from the geometry of the Moon's shadow
 * cone (the same idea as the Besselian elements NASA publishes). Computed with astronomy-engine (MIT).
 *
 * At each minute the umbra (or antumbra) is a cone along the Sun-Moon line. Where its axis meets the Earth is the
 * centre line; where the cone's surface meets the ground, either side of the track, are the path limits.
 * Accuracy is a few kilometres, which is enough to draw the path; city times on the page come from a full
 * local calculation.
 */
import * as A from 'astronomy-engine';

const SUN_RADIUS_KM = 695_700;
// The Moon's mean radius scaled to its profile (k = 0.2725076, as NASA uses) times the Earth's equatorial radius.
const MOON_RADIUS_KM = 0.2725076 * 6378.137;
const EARTH_A_KM = 6378.137;
const EARTH_B_KM = 6356.752;

type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: V3) => Math.sqrt(dot(a, a));
const unit = (a: V3) => mul(a, 1 / norm(a));
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

interface Shadow {
  time: A.AstroTime;
  /** Moon centre, km, Earth-fixed-axis frame (equator of date). */
  moon: V3;
  /** Unit vector of the shadow axis, from the Sun through the Moon. */
  axis: V3;
  /** tan of the umbral cone's half-angle (the umbra narrows with distance behind the Moon). */
  tanU: number;
}

function shadowAt(t: A.AstroTime): Shadow {
  const rot = A.Rotation_EQJ_EQD(t);
  const toKm = (v: A.Vector): V3 => {
    const r = A.RotateVector(rot, v);
    return [r.x * A.KM_PER_AU, r.y * A.KM_PER_AU, r.z * A.KM_PER_AU];
  };
  const moon = toKm(A.GeoMoon(t));
  const sun = toKm(A.GeoVector(A.Body.Sun, t, true));
  const sm = sub(moon, sun);
  const d = norm(sm);
  const sinU = (SUN_RADIUS_KM - MOON_RADIUS_KM) / d;
  return { time: t, moon, axis: mul(sm, 1 / d), tanU: sinU / Math.sqrt(1 - sinU * sinU) };
}

/** Where a line from `p` along unit vector `u` first meets the ellipsoid, or null. */
function hitEarth(p: V3, u: V3): V3 | null {
  const k = EARTH_A_KM / EARTH_B_KM;
  // Stretch z so the ellipsoid becomes a sphere of radius a.
  const ps: V3 = [p[0], p[1], p[2] * k];
  const us: V3 = [u[0], u[1], u[2] * k];
  const a = dot(us, us);
  const b = 2 * dot(ps, us);
  const c = dot(ps, ps) - EARTH_A_KM * EARTH_A_KM;
  const disc = b * b - 4 * a * c;
  if (disc < 0) return null;
  const s = (-b - Math.sqrt(disc)) / (2 * a);
  if (s < 0) return null;
  return add(p, mul(u, s));
}

function toLatLon(v: V3, t: A.AstroTime): [number, number] {
  const o = A.VectorObserver(new A.Vector(v[0] / A.KM_PER_AU, v[1] / A.KM_PER_AU, v[2] / A.KM_PER_AU, t), true);
  return [o.latitude, ((o.longitude + 540) % 360) - 180];
}

/**
 * Signed umbra test for a point on the ground: positive inside the umbra or antumbra (central eclipse), negative
 * outside. Units: km.
 */
function inside(sh: Shadow, p: V3): number {
  const rel = sub(p, sh.moon);
  const s = dot(rel, sh.axis); // distance behind the Moon along the axis
  const rho = norm(sub(rel, mul(sh.axis, s))); // distance from the axis
  const r = MOON_RADIUS_KM - s * sh.tanU; // umbra radius there; negative means antumbra (annular)
  return Math.abs(r) - rho;
}

/** A point on the ground `km` from `c` in the direction `dir` (tangent), projected back onto the ellipsoid. */
function offsetOnGround(c: V3, dir: V3, km: number): V3 | null {
  const p = add(c, mul(dir, km));
  // Drop it back to the surface along the local vertical (radial is close enough at these distances).
  return hitEarth(mul(unit(p), EARTH_A_KM * 2), mul(unit(p), -1));
}

export interface EclipsePath {
  /** [lon, lat] points, west to east in time order. */
  centre: [number, number][];
  north: [number, number][];
  south: [number, number][];
  /** When the shadow first and last touches the Earth. */
  start: Date;
  end: Date;
  /** Path width where the eclipse is greatest, km. */
  widthKm: number;
}

/**
 * The central path of the solar eclipse whose greatest eclipse is at `peak`, or null if it is partial only.
 * `stepMin` is the sampling interval along the track.
 */
export function solarEclipsePath(peak: Date, stepMin = 1): EclipsePath | null {
  const centre: [number, number][] = [];
  const north: [number, number][] = [];
  const south: [number, number][] = [];
  let start: Date | null = null;
  let end: Date | null = null;
  let widthKm = 0;
  let bestGap = Infinity;
  const t0 = A.MakeTime(peak);
  const points: { t: A.AstroTime; c: V3; sh: Shadow }[] = [];
  for (let m = -240; m <= 240; m += stepMin) {
    const t = t0.AddDays(m / 1440);
    const sh = shadowAt(t);
    const c = hitEarth(sh.moon, sh.axis);
    if (!c) continue;
    // The centre point must itself be in the umbra/antumbra (it always is unless the cone ends above the ground
    // and the eclipse is annular there, which `inside` handles with |r|).
    if (inside(sh, c) <= 0) continue;
    points.push({ t, c, sh });
  }
  if (points.length < 2) return null;
  for (let i = 0; i < points.length; i += 1) {
    const { t, c, sh } = points[i]!;
    const prev = points[Math.max(0, i - 1)]!.c;
    const next = points[Math.min(points.length - 1, i + 1)]!.c;
    const up = unit(c); // local vertical (close enough)
    const along = unit(sub(next, prev));
    // Horizontal direction across the track, pointing roughly north.
    let across = unit(cross(up, along));
    if (across[2] < 0) across = mul(across, -1);
    const edge = (sign: 1 | -1): V3 | null => {
      let lo = 0;
      let hi = 50;
      // Grow until outside the shadow (paths are under 600 km wide).
      while (hi < 2000) {
        const p = offsetOnGround(c, mul(across, sign), hi);
        if (!p || inside(sh, p) < 0) break;
        lo = hi;
        hi *= 2;
      }
      for (let k = 0; k < 24; k += 1) {
        const mid = (lo + hi) / 2;
        const p = offsetOnGround(c, mul(across, sign), mid);
        if (p && inside(sh, p) > 0) lo = mid;
        else hi = mid;
      }
      return offsetOnGround(c, mul(across, sign), lo);
    };
    const n = edge(1);
    const s = edge(-1);
    centre.push(toLatLon(c, t).reverse() as [number, number]);
    if (n) north.push(toLatLon(n, t).reverse() as [number, number]);
    if (s) south.push(toLatLon(s, t).reverse() as [number, number]);
    const gap = Math.abs(t.date.getTime() - peak.getTime());
    if (gap < bestGap && n && s) {
      bestGap = gap;
      widthKm = norm(sub(n, s));
    }
    start ??= t.date;
    end = t.date;
  }
  return { centre: unwrap(centre), north: unwrap(north), south: unwrap(south), start: start!, end: end!, widthKm };
}

/** Make longitudes continuous (e.g. 179 then 181, not -179) so a path over the date line draws as one piece. */
function unwrap(line: [number, number][]): [number, number][] {
  const out: [number, number][] = [];
  for (const [lon, lat] of line) {
    const prev = out[out.length - 1];
    let l = lon;
    if (prev) while (l - prev[0] > 180) l -= 360;
    if (prev) while (prev[0] - l > 180) l += 360;
    out.push([l, lat]);
  }
  return out;
}

/**
 * Earth's main magnetic field from the World Magnetic Model 2025 (NOAA NCEI and the British Geological
 * Survey; public domain), valid November 2024 to November 2029. Spherical-harmonic sum to degree 12
 * following the WMM technical report. Checked against the official WMM2025 test values.
 */
import model from './wmm2025.json';

const A = 6378.137; // WGS 84 semi-major axis, km
const F = 1 / 298.257223563;
const E2 = F * (2 - F);
const RE = 6371.2; // geomagnetic reference radius, km
const RAD = Math.PI / 180;

export interface MagneticField {
  /** North, east and down components, nT. */
  x: number;
  y: number;
  z: number;
  /** Horizontal and total intensity, nT. */
  h: number;
  f: number;
  /** Declination (compass east of true north, degrees; negative is west). */
  declination: number;
  /** Inclination (dip below horizontal, degrees; negative points up). */
  inclination: number;
  /** Yearly change in declination, degrees per year. */
  declinationPerYear: number;
}

export const WMM_VALID_FROM = new Date(model.startDate);
export const WMM_VALID_TO = new Date(model.endDate);

const idx = (n: number, m: number) => (n * (n + 1)) / 2 + m;
const fact = (k: number) => {
  let r = 1;
  for (let i = 2; i <= k; i += 1) r *= i;
  return r;
};

/** Decimal year of a date (2025.5 is about 2 July 2025). */
export function decimalYear(d: Date): number {
  const y = d.getUTCFullYear();
  const start = Date.UTC(y, 0, 1);
  return y + (d.getTime() - start) / (Date.UTC(y + 1, 0, 1) - start);
}

function components(latDeg: number, lonDeg: number, altKm: number, year: number) {
  const nMax = model.nMax;
  const dt = year - model.epoch;
  // Geodetic to geocentric spherical coordinates.
  const phi = latDeg * RAD;
  const lam = lonDeg * RAD;
  const rc = A / Math.sqrt(1 - E2 * Math.sin(phi) ** 2);
  const p = (rc + altKm) * Math.cos(phi);
  const zc = (rc * (1 - E2) + altKm) * Math.sin(phi);
  const r = Math.hypot(p, zc);
  const phiC = Math.asin(zc / r);
  const x = Math.sin(phiC); // cos(colatitude)
  const s = Math.cos(phiC); // sin(colatitude)

  // Unnormalised associated Legendre functions P[n][m](x) without the Condon-Shortley phase,
  // then Schmidt semi-normalisation; derivative with respect to colatitude.
  const P: number[][] = Array.from({ length: nMax + 1 }, () => new Array(nMax + 1).fill(0));
  for (let m = 0; m <= nMax; m += 1) {
    let pmm = 1;
    for (let k = 1; k <= m; k += 1) pmm *= (2 * k - 1) * s;
    P[m]![m] = pmm;
    if (m < nMax) P[m + 1]![m] = x * (2 * m + 1) * pmm;
    for (let n = m + 2; n <= nMax; n += 1) P[n]![m] = ((2 * n - 1) * x * P[n - 1]![m]! - (n + m - 1) * P[n - 2]![m]!) / (n - m);
  }

  let Xp = 0;
  let Yp = 0;
  let Zp = 0;
  for (let n = 1; n <= nMax; n += 1) {
    const ar = (RE / r) ** (n + 2);
    for (let m = 0; m <= n; m += 1) {
      const k = idx(n, m);
      const g = model.g[k]! + dt * model.gDot[k]!;
      const h = model.h[k]! + dt * model.hDot[k]!;
      const schmidt = m === 0 ? 1 : Math.sqrt((2 * fact(n - m)) / fact(n + m));
      const pnm = P[n]![m]! * schmidt;
      const pn1m = (n - 1 >= m ? P[n - 1]![m]! : 0) * schmidt;
      const dpdTheta = (n * x * pnm - (n + m) * pn1m) / s;
      const cm = Math.cos(m * lam);
      const sm = Math.sin(m * lam);
      Xp += ar * (g * cm + h * sm) * dpdTheta;
      Yp += ar * m * (g * sm - h * cm) * pnm;
      Zp -= ar * (n + 1) * (g * cm + h * sm) * pnm;
    }
  }
  Yp /= s;
  // Rotate from geocentric to geodetic axes.
  const psi = phiC - phi;
  const X = Xp * Math.cos(psi) - Zp * Math.sin(psi);
  const Z = Xp * Math.sin(psi) + Zp * Math.cos(psi);
  return { x: X, y: Yp, z: Z };
}

/** Magnetic field at a place (geodetic latitude and longitude in degrees, height in km above the WGS 84 ellipsoid). */
export function magneticField(latDeg: number, lonDeg: number, altKm: number, when: Date | number): MagneticField {
  const year = typeof when === 'number' ? when : decimalYear(when);
  const lat = Math.max(-89.999, Math.min(89.999, latDeg)); // the formula is singular exactly at the poles
  const c = components(lat, lonDeg, altKm, year);
  const h = Math.hypot(c.x, c.y);
  const later = components(lat, lonDeg, altKm, year + 1);
  const decl = Math.atan2(c.y, c.x) / RAD;
  const declLater = Math.atan2(later.y, later.x) / RAD;
  return {
    ...c,
    h,
    f: Math.hypot(h, c.z),
    declination: decl,
    inclination: Math.atan2(c.z, h) / RAD,
    declinationPerYear: ((declLater - decl + 540) % 360) - 180,
  };
}

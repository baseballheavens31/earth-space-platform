import { npf, pixelPitch, rule500 } from './batch5';

const D2R = Math.PI / 180;

/** The sky turns 360° in one sidereal day (86,164 s): 15.04 arcseconds a second at the celestial equator. */
export const SIDEREAL_ARCSEC_PER_S = (360 * 3600) / 86_164.0905;

/** How much sky one pixel covers, arcseconds: 206.265 × pixel pitch (µm) ÷ focal length (mm). */
export const pixelScale = (pixelUm: number, focalMm: number) => (206.265 * pixelUm) / focalMm;

/**
 * How far a star drifts during an exposure on a fixed tripod, in pixels.
 * Drift is slower near the celestial poles by cos(declination).
 */
export function trailPixels(seconds: number, focalMm: number, pixelUm: number, decDeg = 0): number {
  const drift = SIDEREAL_ARCSEC_PER_S * Math.cos(Math.min(90, Math.abs(decDeg)) * D2R) * seconds;
  return drift / pixelScale(pixelUm, focalMm);
}

/** Targets people aim at, with their declination (rounded, J2000). */
export const TARGETS = [
  { id: 'eq', label: 'Celestial equator, Orion’s belt (0°)', dec: 0 },
  { id: 'mw', label: 'Milky Way core, Sagittarius (−29°)', dec: -29 },
  { id: 'cross', label: 'Southern Cross (−60°)', dec: -60 },
  { id: 'pleiades', label: 'Pleiades (+24°)', dec: 24 },
  { id: 'm31', label: 'Andromeda Galaxy (+41°)', dec: 41 },
  { id: 'dipper', label: 'Big Dipper (+55°)', dec: 55 },
  { id: 'polaris', label: 'Pole star, for star trails (+89°)', dec: 89 },
] as const;

export const COMMON_FOCALS = [14, 16, 20, 24, 35, 50, 85, 135, 200];

export interface ExposureRow {
  focalMm: number;
  npfS: number;
  rule500S: number;
  /** Trail length, pixels, if you follow the 500 rule. */
  trail500Px: number;
}

/** Longest exposures for a row of common lenses on one camera. */
export function exposureTable(sensor: { crop: number; widthMm: number }, megapixels: number, fNumber: number, decDeg: number, focals = COMMON_FOCALS): ExposureRow[] {
  const p = pixelPitch(sensor.widthMm, megapixels);
  return focals.map((f) => {
    const r = rule500(f, sensor.crop);
    return { focalMm: f, npfS: npf(f, fNumber, p, decDeg), rule500S: r, trail500Px: trailPixels(r, f, p, decDeg) };
  });
}

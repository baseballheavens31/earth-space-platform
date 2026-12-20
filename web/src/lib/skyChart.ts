/**
 * Star chart geometry: equatorial coordinates (J2000 degrees) to altitude/azimuth for a place and time, and
 * the zenith-centred stereographic projection used to draw the whole sky in a circle. Precession since 2000
 * (about 0.35°) is ignored, which is invisible at chart scale.
 */
const RAD = Math.PI / 180;

/** Greenwich mean sidereal time in degrees. */
export function gmstDeg(t: Date): number {
  const d = (t.getTime() - Date.UTC(2000, 0, 1, 12)) / 86_400_000;
  return (((280.46061837 + 360.98564736629 * d) % 360) + 360) % 360;
}

export function altAz(raDeg: number, decDeg: number, lat: number, lon: number, t: Date): { alt: number; az: number } {
  const ha = (gmstDeg(t) + lon - raDeg) * RAD;
  const dec = decDeg * RAD;
  const la = lat * RAD;
  const sinAlt = Math.sin(dec) * Math.sin(la) + Math.cos(dec) * Math.cos(la) * Math.cos(ha);
  const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const az = Math.atan2(-Math.sin(ha) * Math.cos(dec), Math.sin(dec) * Math.cos(la) - Math.cos(dec) * Math.sin(la) * Math.cos(ha));
  return { alt: alt / RAD, az: ((az / RAD) % 360 + 360) % 360 };
}

/**
 * Project altitude/azimuth into a circle of radius R: zenith at the centre, horizon at the edge, the chosen
 * direction (`facing`, degrees) at the bottom, as if lying on your back with your feet that way. East is to
 * the left when facing south, as on printed star charts.
 */
export function project(alt: number, az: number, R: number, facing = 180): { x: number; y: number } {
  const z = (90 - alt) * RAD;
  const r = R * Math.tan(z / 2) / Math.tan(Math.PI / 4);
  const a = (az - facing) * RAD;
  return { x: r * Math.sin(a), y: r * Math.cos(a) };
}

/** Star colour from B−V index (blue-white to orange-red). */
export function starColor(bv: number): string {
  if (bv < 0) return '#aac4ff';
  if (bv < 0.3) return '#dfe8ff';
  if (bv < 0.6) return '#fff8ec';
  if (bv < 1.0) return '#ffe2b0';
  if (bv < 1.4) return '#ffc37a';
  return '#ff9d5c';
}

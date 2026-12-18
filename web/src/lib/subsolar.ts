const RAD = Math.PI / 180;

/** The point where the Sun is overhead (degrees), from the standard low-precision formulas (about 1° accurate). */
export function subsolarPoint(t: Date): { lat: number; lon: number } {
  const d = (t.getTime() - Date.UTC(2000, 0, 1, 12)) / 86_400_000;
  const g = (357.529 + 0.98560028 * d) * RAD;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const e = (23.439 - 0.00000036 * d) * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / RAD;
  const dec = Math.asin(Math.sin(e) * Math.sin(L)) / RAD;
  const gmst = (280.46061837 + 360.98564736629 * d) % 360;
  return { lat: dec, lon: ((((ra - gmst) % 360) + 540) % 360) - 180 };
}

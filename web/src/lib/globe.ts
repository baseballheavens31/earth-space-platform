import { subsolarPoint } from './subsolar';

/** Point opposite the Sun: the middle of the night side. */
export function antisolarPoint(t: Date): { lat: number; lon: number } {
  const s = subsolarPoint(t);
  return { lat: -s.lat, lon: s.lon > 0 ? s.lon - 180 : s.lon + 180 };
}

/** Dot radius (in a 400-wide globe) for an earthquake magnitude: grows with energy but stays readable. */
export function quakeRadius(mag: number | null): number {
  const m = Math.max(4.5, Math.min(9, mag ?? 4.5));
  return 3 + (m - 4.5) * 2.2;
}

/** Keep the tilt between -60° and 60° so the globe never flips over while dragging. */
export const clampTilt = (deg: number) => Math.max(-60, Math.min(60, deg));

/** Wrap a longitude-style rotation into -180..180. */
export const wrap180 = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;

/** Starting view: centred on the visitor's longitude when known, otherwise on the largest recent earthquake, otherwise the Atlantic. */
export function startRotation(viewerLon: number | null, biggest: { lat: number; lon: number } | null): [number, number] {
  if (viewerLon !== null) return [wrap180(-viewerLon), -20];
  if (biggest) return [wrap180(-biggest.lon), clampTilt(-biggest.lat * 0.6)];
  return [30, -20];
}

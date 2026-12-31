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

const D = Math.PI / 180;
/** Geomagnetic dipole poles (IGRF-14, 2025), the same as lib/kIndex.ts. */
const NORTH_POLE = { lat: 80.8, lon: -72.7 };
const SOUTH_POLE = { lat: -80.8, lon: 107.3 };

/** Point at angular distance `dist` (degrees) from `from`, on compass bearing `bearing` (degrees). */
export function destination(from: { lat: number; lon: number }, dist: number, bearing: number): [number, number] {
  const p1 = from.lat * D;
  const l1 = from.lon * D;
  const d = dist * D;
  const b = bearing * D;
  const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b));
  const l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
  return [wrap180(l2 / D), p2 / D];
}

/**
 * The aurora zone for a Kp value, as two closed rings (north and south) of [lon, lat] at the middle of the oval.
 * The overhead edge follows the usual rule (66.5° geomagnetic at Kp 0, about 2° nearer the equator per Kp step);
 * the oval is drawn about 8° wide, centred 4° poleward of that edge.
 */
export function auroraRings(kp: number): { north: [number, number][]; south: [number, number][]; edge: number } {
  const edge = 66.5 - 2.04 * Math.max(0, Math.min(9, kp));
  const mid = 90 - (edge + 4);
  const ring = (pole: { lat: number; lon: number }) => Array.from({ length: 73 }, (_, i) => destination(pole, mid, i * 5));
  return { north: ring(NORTH_POLE), south: ring(SOUTH_POLE), edge };
}

export interface GlobeStorm {
  id: string;
  name: string;
  lat: number;
  lon: number;
  windKt: number | null;
}

/** "Hurricane Milton, 105 mph" style label for a storm marker. */
export function stormLabel(s: GlobeStorm): string {
  const mph = s.windKt !== null ? Math.round(s.windKt * 1.15078) : null;
  return `${s.name}${mph !== null ? `, winds ${mph} mph` : ''}`;
}

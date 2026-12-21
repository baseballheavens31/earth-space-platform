/**
 * Tectonic plates from Peter Bird's PB2002 model (built into data/plates.json by tools/build-plates.py).
 * Boundary classes follow Bird (2003).
 */
import { distanceKm, inRings, type Ring } from './geo';

export interface Plate {
  code: string;
  name: string;
  rings: Ring[];
}
export interface Boundary {
  /** Plate pair as "PA-NA" (left-right along the line). */
  pair: string;
  cls: BoundaryClass;
  /** Relative speed of the two plates, mm per year. */
  mm: number;
  open: number;
  pts: Ring;
}
export interface PlatesData {
  source: string;
  plates: Plate[];
  bounds: Boundary[];
}

export type BoundaryClass = 'SUB' | 'OCB' | 'CCB' | 'OSR' | 'CRB' | 'OTF' | 'CTF';
export type Motion = 'converging' | 'spreading' | 'sliding';

export const CLASS_INFO: Record<BoundaryClass, { name: string; motion: Motion; text: string }> = {
  SUB: { name: 'Subduction zone', motion: 'converging', text: 'One plate dives beneath the other. These make the biggest earthquakes, tsunamis and chains of explosive volcanoes.' },
  OCB: { name: 'Ocean convergent boundary', motion: 'converging', text: 'Two plates push together under the sea without a clear subduction zone.' },
  CCB: { name: 'Continental collision', motion: 'converging', text: 'Continents push together and crumple upward, building mountain ranges like the Himalayas.' },
  OSR: { name: 'Mid-ocean ridge', motion: 'spreading', text: 'Plates pull apart under the sea and new ocean floor forms from rising magma.' },
  CRB: { name: 'Continental rift', motion: 'spreading', text: 'A continent is being stretched and pulled apart, like East Africa’s Rift Valley.' },
  OTF: { name: 'Ocean transform fault', motion: 'sliding', text: 'Plates slide past each other sideways, offsetting mid-ocean ridges.' },
  CTF: { name: 'Continental transform fault', motion: 'sliding', text: 'Plates grind past each other on land, like the San Andreas Fault.' },
};
export const MOTION_COLORS: Record<Motion, string> = { converging: '#d7263d', spreading: '#2a9d8f', sliding: '#e9a23b' };

export function plateAt(data: PlatesData, lat: number, lon: number): Plate | null {
  return data.plates.find((p) => inRings(lon, lat, p.rings)) ?? null;
}

/** Distance from a point to a polyline, in km, sampling each segment (good enough at boundary scales). */
function distToLine(lat: number, lon: number, pts: Ring): number {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i]!;
    const [x1, y1] = pts[i + 1]!;
    for (let k = 0; k <= 4; k++) {
      const f = k / 4;
      // Lines may run past ±180; the haversine distance is the same for longitudes a whole turn apart.
      const d = distanceKm(lat, lon, y0 + (y1 - y0) * f, x0 + (x1 - x0) * f);
      if (d < best) best = d;
    }
  }
  return best;
}

export function nearestBoundary(data: PlatesData, lat: number, lon: number): { b: Boundary; km: number } | null {
  let best: { b: Boundary; km: number } | null = null;
  for (const b of data.bounds) {
    // Cheap reject: skip lines whose first point is far away (lines are under 60 short steps long).
    const [x, y] = b.pts[0]!;
    if (Math.abs(y - lat) > 30) continue;
    const d = distToLine(lat, lon, b.pts);
    if (!best || d < best.km) best = { b, km: d };
  }
  return best;
}

export const plateName = (data: PlatesData, code: string) => data.plates.find((p) => p.code === code)?.name ?? code;

/**
 * A plate outline ready to draw: longitudes made continuous across the date line, and outlines that circle a
 * pole (North America, Antarctica…) closed through that pole, so the map shows no streaks across the world.
 */
export function drawableRing(ring: Ring): Ring {
  const out: Ring = [];
  for (const [lon0, lat0] of ring) {
    let lon = lon0;
    // Web maps cannot draw the poles themselves; cap at ±85° like the closing edge below.
    const lat = Math.max(-85, Math.min(85, lat0));
    if (out.length) {
      const prev = out[out.length - 1]![0];
      while (lon - prev > 180) lon -= 360;
      while (lon - prev < -180) lon += 360;
    }
    out.push([lon, lat]);
  }
  const drift = out[out.length - 1]![0] - out[0]![0];
  if (Math.abs(drift) > 180) {
    const pole = out.reduce((a, p) => a + p[1], 0) / out.length >= 0 ? 85 : -85;
    out.push([out[out.length - 1]![0], pole], [out[0]![0], pole], [out[0]![0], out[0]![1]]);
  }
  return out;
}

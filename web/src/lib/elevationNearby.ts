// The land around a place: highest and lowest ground nearby from a grid of terrain heights.
import { bearingDeg, compassWord, distanceKm } from './darkSkySearch';

export interface GridPoint {
  lat: number;
  lon: number;
}

/** Points on a regular grid within `radiusKm` of a place, the place itself first (at most 100, Open-Meteo's limit per request). */
export function nearbyGrid(lat: number, lon: number, radiusKm = 5, steps = 4): GridPoint[] {
  const dLat = radiusKm / steps / 111.32;
  const dLon = dLat / Math.max(0.05, Math.cos((lat * Math.PI) / 180));
  const out: GridPoint[] = [{ lat, lon }];
  for (let i = -steps; i <= steps; i++)
    for (let j = -steps; j <= steps; j++) {
      if (i === 0 && j === 0) continue;
      if (Math.hypot(i, j) > steps + 1e-9) continue;
      out.push({ lat: +(lat + i * dLat).toFixed(5), lon: +(lon + j * dLon).toFixed(5) });
    }
  return out.slice(0, 100);
}

export interface Spot {
  m: number;
  km: number;
  direction: string;
}

export interface Surroundings {
  highest: Spot;
  lowest: Spot;
  /** Share of the surrounding points lower than the place, 0 to 1. */
  higherThan: number;
  /** Highest minus lowest, metres. */
  reliefM: number;
  count: number;
}

/** Summarise terrain heights (metres, same order as the grid) around the first point. */
export function surroundings(grid: GridPoint[], heights: unknown[]): Surroundings | null {
  const c = grid[0];
  const num = (v: unknown) => (typeof v === 'number' ? v : NaN);
  const h0 = num(heights[0]);
  if (!c || !Number.isFinite(h0) || heights.length !== grid.length) return null;
  const pts = grid
    .map((p, i) => ({ ...p, m: num(heights[i]) }))
    // Open-Meteo gives sea surface as 0 or negative fill; keep real numbers only.
    .filter((p) => Number.isFinite(p.m) && p.m > -500);
  if (pts.length < 10) return null;
  const spot = (p: { lat: number; lon: number; m: number }): Spot => {
    const km = distanceKm(c.lat, c.lon, p.lat, p.lon);
    return { m: p.m, km, direction: km < 0.05 ? 'here' : compassWord(bearingDeg(c.lat, c.lon, p.lat, p.lon)) };
  };
  let hi = pts[0]!, lo = pts[0]!;
  for (const p of pts) {
    if (p.m > hi.m) hi = p;
    if (p.m < lo.m) lo = p;
  }
  const others = pts.slice(1);
  return {
    highest: spot(hi),
    lowest: spot(lo),
    higherThan: others.filter((p) => p.m < h0).length / Math.max(1, others.length),
    reliefM: hi.m - lo.m,
    count: pts.length,
  };
}

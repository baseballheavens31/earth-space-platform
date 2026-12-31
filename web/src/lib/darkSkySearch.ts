/**
 * Finding the nearest darker sky from NASA Black Marble night-light tiles (zoom 8, 256 px).
 * Sky glow spreads well beyond a lit pixel, so each pixel is judged by the average light in a window around it,
 * not by itself. Water is dark too, so the caller passes a land test.
 */
export const Z = 8;
const SIZE = 256 * 2 ** Z;

export function toGlobalPx(lat: number, lon: number): { gx: number; gy: number } {
  const r = (lat * Math.PI) / 180;
  return { gx: ((lon + 180) / 360) * SIZE, gy: ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * SIZE };
}
export function fromGlobalPx(gx: number, gy: number): { lat: number; lon: number } {
  const lon = (gx / SIZE) * 360 - 180;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * gy) / SIZE))) * 180) / Math.PI;
  return { lat, lon };
}
/** Ground size of one pixel at this latitude, km. */
export const pxKm = (lat: number) => (40075 * Math.cos((lat * Math.PI) / 180)) / SIZE;

export function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((bLat - aLat) * rad) / 2) ** 2 + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(((bLon - aLon) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}
export function bearingDeg(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const rad = Math.PI / 180;
  const y = Math.sin((bLon - aLon) * rad) * Math.cos(bLat * rad);
  const x = Math.cos(aLat * rad) * Math.sin(bLat * rad) - Math.sin(aLat * rad) * Math.cos(bLat * rad) * Math.cos((bLon - aLon) * rad);
  return (Math.atan2(y, x) / rad + 360) % 360;
}
const POINTS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
export const compassWord = (deg: number) => POINTS[Math.round(deg / 45) % 8]!;

/** A square of tiles around a point, stitched into one grid of artificial light (see artificialLight). */
export interface Grid {
  x0: number; // first tile column
  y0: number; // first tile row
  w: number; // pixels
  h: number;
  lum: Float32Array;
}
export function tilesAround(lat: number, lon: number, span = 3): { x0: number; y0: number; tiles: { x: number; y: number }[] } {
  const { gx, gy } = toGlobalPx(lat, lon);
  const half = Math.floor(span / 2);
  const x0 = Math.floor(gx / 256) - half;
  const y0 = Math.floor(gy / 256) - half;
  const n = 2 ** Z;
  const tiles: { x: number; y: number }[] = [];
  for (let j = 0; j < span; j++)
    for (let i = 0; i < span; i++) tiles.push({ x: (((x0 + i) % n) + n) % n, y: Math.min(n - 1, Math.max(0, y0 + j)) });
  return { x0, y0, tiles };
}

/** Mean of each pixel's (2r+1)² window, from a summed-area table. */
export function smooth(g: Grid, r: number): Float32Array {
  const { w, h, lum } = g;
  const S = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++) {
      row += lum[y * w + x]!;
      S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1]! + row;
    }
  }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const ya = Math.max(0, y - r);
    const yb = Math.min(h, y + r + 1);
    for (let x = 0; x < w; x++) {
      const xa = Math.max(0, x - r);
      const xb = Math.min(w, x + r + 1);
      const sum = S[yb * (w + 1) + xb]! - S[ya * (w + 1) + xb]! - S[yb * (w + 1) + xa]! + S[ya * (w + 1) + xa]!;
      out[y * w + x] = sum / ((yb - ya) * (xb - xa));
    }
  }
  return out;
}

export interface DarkSpot {
  lat: number;
  lon: number;
  km: number;
  direction: string;
  level: number;
}

/**
 * Nearest point whose smoothed light is below `below`, on land, within what the grid covers.
 * Returns null when there is none in reach; `searchedKm` says how far that was.
 */
export function nearestDark(
  g: Grid,
  smoothed: Float32Array,
  lat: number,
  lon: number,
  below: number,
  isLand: (lat: number, lon: number) => boolean,
  margin: number,
): { spot: DarkSpot | null; searchedKm: number } {
  const { gx, gy } = toGlobalPx(lat, lon);
  const cx = gx - g.x0 * 256;
  const cy = gy - g.y0 * 256;
  const reachPx = Math.min(cx, cy, g.w - cx, g.h - cy) - margin;
  const searchedKm = Math.max(0, reachPx * pxKm(lat));
  const cand: { d2: number; x: number; y: number }[] = [];
  for (let y = margin; y < g.h - margin; y += 2) {
    for (let x = margin; x < g.w - margin; x += 2) {
      const d2 = (x - cx) ** 2 + (y - cy) ** 2;
      if (d2 > reachPx * reachPx) continue;
      if (smoothed[y * g.w + x]! < below) cand.push({ d2, x, y });
    }
  }
  cand.sort((a, b) => a.d2 - b.d2);
  let tests = 0;
  for (const c of cand) {
    const p = fromGlobalPx(g.x0 * 256 + c.x + 0.5, g.y0 * 256 + c.y + 0.5);
    if (++tests > 4000) break;
    if (!isLand(p.lat, p.lon)) continue;
    const km = distanceKm(lat, lon, p.lat, p.lon);
    return {
      spot: { lat: p.lat, lon: p.lon, km, direction: compassWord(bearingDeg(lat, lon, p.lat, p.lon)), level: smoothed[c.y * g.w + c.x]! },
      searchedKm,
    };
  }
  return { spot: null, searchedKm };
}


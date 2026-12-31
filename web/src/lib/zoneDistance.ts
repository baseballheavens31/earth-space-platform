import { outerRings } from './geo';
import { directionWord } from './precipTotals';

/**
 * How far a place is from the edge of a forecast zone (GeoJSON Polygon or MultiPolygon, [lon, lat]), in km, and in which
 * direction that nearest edge point lies. Each edge is measured in a flat projection around the place, which is within
 * about 1% out to several hundred kilometres: plenty for "about 120 miles north".
 */
export function distanceToZone(lat: number, lon: number, g: { type: string; coordinates: unknown }): { km: number; direction: string } | null {
  const kx = 111.32 * Math.cos((lat * Math.PI) / 180);
  const ky = 110.57;
  let best: { d2: number; lat: number; lon: number } | null = null;
  for (const ring of outerRings(g)) {
    for (let i = 0; i + 1 < ring.length; i++) {
      // Shift by whole turns so a ring drawn past ±180 is measured the short way round.
      const shift = (x: number) => x - 360 * Math.round((x - lon) / 360);
      const ax = (shift(ring[i]![0]) - lon) * kx, ay = (ring[i]![1] - lat) * ky;
      const bx = (shift(ring[i + 1]![0]) - lon) * kx, by = (ring[i + 1]![1] - lat) * ky;
      const dx = bx - ax, dy = by - ay;
      const len2 = dx * dx + dy * dy;
      const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2));
      const px = ax + t * dx, py = ay + t * dy;
      const d2 = px * px + py * py;
      if (!best || d2 < best.d2) best = { d2, lat: lat + py / ky, lon: lon + px / kx };
    }
  }
  return best ? { km: Math.sqrt(best.d2), direction: directionWord(lat, lon, best.lat, best.lon) } : null;
}

/** The `n` zones nearest a place (by edge), nearest first. */
export function nearestZones<Z extends { geometry: { type: string; coordinates: unknown } }>(zones: Z[], lat: number, lon: number, n = 3): (Z & { km: number; direction: string })[] {
  return zones
    .map((z) => {
      const d = distanceToZone(lat, lon, z.geometry);
      return d && { ...z, ...d };
    })
    .filter((z): z is Z & { km: number; direction: string } => z !== null)
    .sort((a, b) => a.km - b.km)
    .slice(0, n);
}

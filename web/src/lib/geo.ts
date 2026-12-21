/** Small geometry helpers for the plate and avalanche pages. Coordinates are [lon, lat] in degrees. */
export type Ring = [number, number][];

/** Ray-casting point-in-polygon on plain lon/lat (fine at these scales). */
export function inRing(lon: number, lat: number, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** True if the point is in any outer ring. Rings may run past ±180 (drawn continuously across the date line), so the point is also tried shifted by whole turns. */
export function inRings(lon: number, lat: number, rings: Ring[]): boolean {
  return rings.some((r) => [-720, -360, 0, 360, 720].some((k) => inRing(lon + k, lat, r)));
}

/** Outer rings of a GeoJSON Polygon or MultiPolygon. */
export function outerRings(g: { type: string; coordinates: unknown }): Ring[] {
  if (g.type === 'Polygon') return [(g.coordinates as Ring[])[0]!];
  if (g.type === 'MultiPolygon') return (g.coordinates as Ring[][]).map((p) => p[0]!);
  return [];
}

export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lon2 - lon1) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, a)));
}

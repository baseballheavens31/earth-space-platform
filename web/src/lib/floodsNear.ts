import type { FloodGauge } from '@esi/core';
import { distanceKm } from './geo';

const RANK = { major: 4, moderate: 3, minor: 2, action: 1 } as const;

/** Gauges flooding or near flood stage within `maxKm` of a place, worst first, then nearest. */
export function floodsNear(gauges: FloodGauge[], lat: number, lon: number, maxKm = 250, limit = 12): (FloodGauge & { km: number })[] {
  return gauges
    .map((g) => ({ ...g, km: distanceKm(lat, lon, g.lat, g.lon) }))
    .filter((g) => g.km <= maxKm)
    .sort((a, b) => RANK[b.status] - RANK[a.status] || a.km - b.km)
    .slice(0, limit);
}

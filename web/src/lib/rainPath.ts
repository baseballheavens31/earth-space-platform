import { haversineKm } from '@esi/core';

type Coords = [number, number][];

// Same pattern as riversAlong (batch6): a river word at the start of a USGS gauge name.
const RIVER = /^(?:\([^)]*\)\s*)?([A-Z][A-Z.' -]*?\b(?:RIVER|CREEK|BROOK|BAYOU|STREAM|KILL|RUN))\b/i;

export interface RiverLeg {
  name: string;
  /** Distance along the path, from the start, to the first gauge named for this river. */
  km: number;
}

/** Distance along the path from its first point to each point, km. */
export function cumulativeKm(points: Coords): number[] {
  const out = [0];
  for (let i = 1; i < points.length; i++) out.push(out[i - 1]! + haversineKm(points[i - 1]![1], points[i - 1]![0], points[i]![1], points[i]![0]));
  return out;
}

/**
 * Each river on the way, in downstream order, with how far down the path its first USGS gauge sits.
 * A gauge is placed at the nearest point of the path; that is a little below where the water joins the river.
 */
export function riverLegs(sites: unknown, points: Coords): RiverLeg[] {
  const feats = (sites as { features?: unknown })?.features;
  if (!Array.isArray(feats) || points.length === 0) return [];
  const along = cumulativeKm(points);
  const step = Math.max(1, Math.floor(points.length / 2000));
  const first = new Map<string, number>();
  for (const f of feats as { properties?: { name?: unknown }; geometry?: { coordinates?: unknown } }[]) {
    const nm = typeof f.properties?.name === 'string' ? f.properties.name : '';
    const c = f.geometry?.coordinates;
    const m = RIVER.exec(nm.trim());
    if (!m || !Array.isArray(c) || typeof c[0] !== 'number' || typeof c[1] !== 'number') continue;
    let best = 0, bd = Infinity;
    for (let i = 0; i < points.length; i += step) {
      const d = (points[i]![0] - (c[0] as number)) ** 2 + (points[i]![1] - (c[1] as number)) ** 2;
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    const name = m[1]!.toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase()).replace(/\s+/g, ' ').trim();
    if (!first.has(name) || best < first.get(name)!) first.set(name, best);
  }
  return [...first.entries()].sort((a, b) => a[1] - b[1]).map(([name, i]) => ({ name, km: along[i]! }));
}

/** Days to travel a distance at a typical river speed of 2.5 miles an hour. */
export function travelDays(km: number): number {
  return (km * 0.621371) / 2.5 / 24;
}

/** "under a day", "about 1 day", "about 12 days". */
export function daysWords(km: number): string {
  const d = travelDays(km);
  if (d < 0.75) return 'under a day';
  const n = Math.max(1, Math.round(d));
  return `about ${n} ${n === 1 ? 'day' : 'days'}`;
}

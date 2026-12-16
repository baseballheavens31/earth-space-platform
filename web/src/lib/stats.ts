import type { EarthquakeEvent } from '@esi/core';

export interface MagBucket {
  label: string;
  min: number;
  max: number | null;
  count: number;
}

const EDGES: { label: string; min: number; max: number | null }[] = [
  { label: 'below 1', min: -Infinity, max: 1 },
  { label: '1 to 1.9', min: 1, max: 2 },
  { label: '2 to 2.9', min: 2, max: 3 },
  { label: '3 to 3.9', min: 3, max: 4 },
  { label: '4 to 4.9', min: 4, max: 5 },
  { label: '5 to 5.9', min: 5, max: 6 },
  { label: '6 and above', min: 6, max: null },
];

export function magnitudeBuckets(events: EarthquakeEvent[]): { buckets: MagBucket[]; unreported: number } {
  const buckets: MagBucket[] = EDGES.map((e) => ({ ...e, count: 0 }));
  let unreported = 0;
  for (const ev of events) {
    const m = ev.ext.magnitude;
    if (m === null) {
      unreported += 1;
      continue;
    }
    const b = buckets.find((x) => m >= x.min && (x.max === null || m < x.max));
    if (b) b.count += 1;
  }
  return { buckets, unreported };
}

export function strongest(events: EarthquakeEvent[]): EarthquakeEvent | null {
  let best: EarthquakeEvent | null = null;
  for (const e of events) {
    if (e.ext.magnitude === null) continue;
    if (best === null || (e.ext.magnitude > (best.ext.magnitude ?? -Infinity))) best = e;
  }
  return best;
}

import { describe, expect, it } from 'vitest';
import type { EarthquakeEvent } from '@esi/core';
import { dayStats, nearby, regionOf, topRegions } from './quakeContext';

const ev = (hoursAgo: number, place: string, mag = 5, lat = 0, lon = 0) =>
  ({
    occurredAt: new Date(NOW - hoursAgo * 3_600_000).toISOString(),
    place,
    ext: { magnitude: mag },
    location: { lat, lon, depthKm: 10 },
  }) as unknown as EarthquakeEvent;
const NOW = Date.UTC(2027, 0, 31, 12);

describe('earthquake context', () => {
  it('compares the last day with the 30-day average', () => {
    const month = Array.from({ length: 300 }, (_, i) => ev(i * 2.4, 'x, Japan')); // 10 a day
    expect(dayStats(month, NOW).avg).toBeCloseTo(10, 0);
    expect(dayStats(month, NOW).verdict).toBe('normal');
    const busy = [...month, ...Array.from({ length: 20 }, () => ev(1, 'x, Chile'))];
    expect(dayStats(busy, NOW).verdict).toBe('busy');
  });
  it('reads regions from USGS place names', () => {
    expect(regionOf("247 km SSE of Severo-Kuril'sk, Russia")).toBe('Russia');
    expect(regionOf('21 km NW of Alder Springs, CA')).toBe('United States');
    expect(regionOf('south of the Fiji Islands')).toBe('Fiji Islands');
    expect(regionOf('Kermadec Islands region')).toBe('Kermadec Islands');
    expect(topRegions([ev(1, 'a, Japan'), ev(2, 'b, Japan', 6), ev(3, 'c, Chile')])[0]).toEqual({ region: 'Japan', count: 2, max: 6 });
  });
  it('finds nearby quakes, nearest first', () => {
    const n = nearby([ev(1, 'a', 3, 35.7, 139.7), ev(1, 'b', 3, 34.7, 135.5), ev(1, 'c', 3, 0, 0)], 35.68, 139.69, 500);
    expect(n.map((x) => x.e.place)).toEqual(['a', 'b']);
  });
});

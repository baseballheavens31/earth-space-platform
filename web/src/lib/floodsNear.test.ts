import { describe, expect, it } from 'vitest';
import type { FloodGauge } from '@esi/core';
import { floodsNear } from './floodsNear';

const g = (id: string, status: FloodGauge['status'], lat: number, lon: number): FloodGauge => ({
  id,
  name: id,
  state: 'NY',
  status,
  time: null,
  units: 'ft',
  observed: null,
  thresholds: null,
  lat,
  lon,
  url: '',
});

describe('floods near a place', () => {
  // New York City, 40.7128 N, 74.0060 W.
  const gauges = [
    g('FAR', 'major', 34.05, -118.24), // Los Angeles, about 3,940 km
    g('ALB', 'action', 42.65, -73.75), // Albany, about 216 km
    g('TRE', 'minor', 40.22, -74.76), // Trenton, about 84 km
    g('NEW', 'action', 40.73, -74.17), // Newark, about 14 km
  ];
  it('keeps gauges in range, worst first, then nearest', () => {
    const near = floodsNear(gauges, 40.7128, -74.006, 250);
    expect(near.map((x) => x.id)).toEqual(['TRE', 'NEW', 'ALB']);
    expect(near[1]!.km).toBeGreaterThan(13);
    expect(near[1]!.km).toBeLessThan(15);
    expect(near[2]!.km).toBeGreaterThan(205);
    expect(near[2]!.km).toBeLessThan(225);
  });
  it('drops gauges beyond the range and honours the limit', () => {
    expect(floodsNear(gauges, 40.7128, -74.006, 100).map((x) => x.id)).toEqual(['TRE', 'NEW']);
    expect(floodsNear(gauges, 40.7128, -74.006, 5000, 1).map((x) => x.id)).toEqual(['FAR']);
  });
});

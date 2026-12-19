import { describe, expect, it } from 'vitest';
import { onRingOfFire } from '../src/geo/ringOfFire';

describe('Ring of Fire test', () => {
  it('counts places on the Pacific rim', () => {
    const on: [string, number, number][] = [
      ['Tokyo', 35.68, 139.69], ['Santiago', -33.45, -70.67], ['Anchorage', 61.22, -149.9], ['Manila', 14.6, 120.98],
      ['Wellington', -41.29, 174.78], ['Lima', -12.05, -77.04], ['Mexico City', 19.43, -99.13], ['Seattle', 47.6, -122.33],
      ['Jakarta', -6.2, 106.85], ['Tonga', -21.2, -175.2], ['Aleutians (Adak)', 51.88, -176.65], ['Hokkaido quake', 44.03, 147.61],
    ];
    for (const [name, lat, lon] of on) expect(onRingOfFire(lat, lon), name).toBe(true);
  });
  it('leaves out places far from it', () => {
    const off: [string, number, number][] = [
      ['Honolulu (hotspot, mid-plate)', 21.31, -157.86], ['Reykjavik', 64.15, -21.94], ['Istanbul', 41.01, 28.98],
      ['Kathmandu', 27.72, 85.32], ['Denver', 39.74, -104.99], ['Sydney', -33.87, 151.21], ['Mid-Atlantic Ridge', 0, -25],
    ];
    for (const [name, lat, lon] of off) expect(onRingOfFire(lat, lon), name).toBe(false);
  });
});

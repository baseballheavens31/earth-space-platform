import { describe, expect, it } from 'vitest';
import { heightByRatio, heightFromShadow, shadowTable, solarNoon } from './shadowDay';
import { localMidnight } from './localDate';

describe('shadow day', () => {
  it('finds solar noon and its height', () => {
    // New York, June solstice 2026: Sun crosses the meridian near 12:57 EDT (16:57 UTC), about 72.6° up (90 − 40.71 + 23.44).
    const start = localMidnight(2026, 6, 21, 'America/New_York');
    const n = solarNoon(40.7128, -74.006, start);
    expect(n.time.getTime()).toBeGreaterThan(Date.UTC(2026, 5, 21, 16, 53));
    expect(n.time.getTime()).toBeLessThan(Date.UTC(2026, 5, 21, 17, 1));
    expect(n.alt).toBeGreaterThan(72.4);
    expect(n.alt).toBeLessThan(72.9);
  });

  it('lists the day hour by hour', () => {
    const start = localMidnight(2026, 12, 21, 'America/New_York');
    const rows = shadowTable(40.7128, -74.006, start);
    expect(rows).toHaveLength(24);
    expect(rows[0]!.ratio).toBeNull(); // midnight
    const noonRow = rows[12]!;
    // Winter solstice noon height about 25.9°: shadow about 2.06 times the height.
    expect(noonRow.ratio!).toBeGreaterThan(1.95);
    expect(noonRow.ratio!).toBeLessThan(2.2);
    expect(noonRow.az).toBeGreaterThan(170);
    expect(noonRow.az).toBeLessThan(190);
  });

  it('works out heights from shadows', () => {
    expect(heightFromShadow(10, 45)).toBeCloseTo(10, 6);
    expect(heightFromShadow(10, 30)).toBeCloseTo(5.7735, 3);
    expect(heightFromShadow(10, 0)).toBeNull();
    // 6 ft person, 4 ft shadow; tree shadow 30 ft → 45 ft tree.
    expect(heightByRatio(30, 6, 4)).toBeCloseTo(45, 6);
    expect(heightByRatio(30, 6, 0)).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { alertsByMonth, detectorCount, GW_CATALOGS, significantByGroup } from './gwStats';
import type { GwEvent } from './serverCopies';

const ev = (id: string, iso: string, significant: boolean, retracted = false, group = 'CBC'): GwEvent => ({
  id, time: new Date(iso), farPerYear: 1, group, instruments: 'H1,L1', significant, retracted, url: '',
});

const LIST = [
  ev('S251118cm', '2025-11-18T12:00:00Z', false),
  ev('S251020ab', '2025-10-20T03:00:00Z', true),
  ev('S251001a', '2025-10-01T00:00:00Z', false, false, 'Burst'),
  ev('S250901x', '2025-09-01T00:00:00Z', true, true), // retracted
  ev('S250801b', '2025-08-31T23:59:00Z', true, false, 'Burst'),
];

describe('gravitational-wave alert counts', () => {
  it('counts per month with empty months filled and retractions left out', () => {
    expect(alertsByMonth(LIST)).toEqual([
      { month: '2025-08', significant: 1, low: 0 },
      { month: '2025-09', significant: 0, low: 0 },
      { month: '2025-10', significant: 1, low: 1 },
      { month: '2025-11', significant: 0, low: 1 },
    ]);
    expect(alertsByMonth([])).toEqual([]);
  });

  it('crosses a year end', () => {
    const m = alertsByMonth([ev('a', '2024-12-15T00:00:00Z', true), ev('b', '2025-02-01T00:00:00Z', false)]);
    expect(m.map((x) => x.month)).toEqual(['2024-12', '2025-01', '2025-02']);
  });

  it('splits significant alerts by kind and counts detectors', () => {
    expect(significantByGroup(LIST)).toEqual({ cbc: 1, burst: 1 });
    expect(detectorCount('H1,L1,V1')).toBe(3);
    expect(detectorCount('H1')).toBe(1);
    expect(detectorCount('')).toBe(0);
  });

  it('keeps catalogue totals consistent where both are given', () => {
    expect(GW_CATALOGS[0]!.total).toBe(11);
    expect(GW_CATALOGS[0]!.total! + GW_CATALOGS[1]!.added).toBe(GW_CATALOGS[1]!.total);
    expect(GW_CATALOGS[3]!.total! + GW_CATALOGS[4]!.added).toBe(GW_CATALOGS[4]!.total);
  });
});

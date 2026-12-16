import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { classToFlux, flareClass, parseFlares, parseXrays, rScale } from '../src/providers/swpc';
import { completedMinimums, minimumRank, parseSeaIce, seaIceVsAverage } from '../src/providers/climate';

const rec = (f: string) => JSON.parse(readFileSync(resolve(__dirname, 'recorded', f), 'utf8'));
const ctx = { fetchedAt: '2026-12-16T17:00:00Z', sourceUrl: 'test' };

describe('flare classes', () => {
  it('converts flux to class and back', () => {
    expect(flareClass(5.228525310485566e-7)).toBe('B5.2');
    expect(flareClass(9.7e-6)).toBe('C9.7');
    expect(flareClass(2.5e-5)).toBe('M2.5');
    expect(flareClass(1e-4)).toBe('X1');
    expect(flareClass(2.8e-3)).toBe('X28');
    expect(flareClass(5e-9)).toBeNull();
    expect(classToFlux('C9.7')).toBeCloseTo(9.7e-6, 12);
    expect(classToFlux('x10')).toBeCloseTo(1e-3, 9);
    expect(classToFlux('Q1')).toBeNull();
  });
  it('maps peak flux to the NOAA R scale', () => {
    expect(rScale(9.9e-6).level).toBe(0);
    expect(rScale(1e-5).level).toBe(1);
    expect(rScale(5e-5).level).toBe(2);
    expect(rScale(1e-4).level).toBe(3);
    expect(rScale(1.2e-3).level).toBe(4);
    expect(rScale(2e-3).level).toBe(5);
  });
});

describe('GOES X-rays (recorded)', () => {
  it('keeps only the 0.1-0.8 nm band, sorted', () => {
    const r = parseXrays(rec('swpc-xrays-1-day.json'), ctx);
    expect(r.points).toHaveLength(14);
    expect(r.rejected).toHaveLength(0);
    expect(r.points.at(-1)).toEqual({ time: '2026-12-16T16:55:00.000Z', fluxWm2: 5.228525310485566e-7 });
  });
  it('rejects bad rows instead of plotting them', () => {
    const r = parseXrays(
      [
        { time_tag: 'nope', flux: 1e-6, energy: '0.1-0.8nm' },
        { time_tag: '2026-12-16T00:00:00Z', flux: -1, energy: '0.1-0.8nm' },
      ],
      ctx,
    );
    expect(r.points).toHaveLength(0);
    expect(r.rejected).toHaveLength(2);
  });
  it('parses flares, including one still in progress', () => {
    const r = parseFlares(rec('swpc-xray-flares-7-day.json'), ctx);
    expect(r.points).toHaveLength(5);
    expect(r.points[2]).toMatchObject({ peakClass: 'C1.4', ongoing: false, peak: '2026-12-10T05:21:00.000Z' });
    const live = parseFlares([{ begin_time: '2026-12-16T17:00:00Z', max_class: null, end_time: null, max_xrlong: null }], ctx);
    expect(live.points[0]).toMatchObject({ ongoing: true, peakClass: null, peakFluxWm2: null });
  });
});

describe('sea ice summary (recorded)', () => {
  const s = parseSeaIce(rec('nsidc-sea-ice-summary.json'));
  it('reads both hemispheres', () => {
    expect(s.north.lastDate).toBe('2026-12-15');
    expect(s.south.recent.at(-1)).toEqual({ date: '2026-12-15', extent: 8.95 });
  });
  it('compares the latest day with the 1981-2010 average for that date', () => {
    const n = seaIceVsAverage(s.north);
    expect(n.average).toBe(12.799);
    expect(n.difference).toBeCloseTo(11.026 - 12.799, 6);
  });
  it('counts a year only once its minimum season is over', () => {
    expect(completedMinimums(s.north, 'north').at(-1)!.year).toBe(2026);
    const july = { ...s.north, lastDate: '2026-07-01' };
    expect(completedMinimums(july, 'north').at(-1)!.year).toBe(2025);
    const southMins = completedMinimums(s.south, 'south');
    expect(minimumRank(southMins, 2023)).toBe(1);
  });
  it('rejects a malformed summary', () => {
    expect(() => parseSeaIce({ north: {} })).toThrow(/Arctic/);
  });
});

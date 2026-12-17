import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { aboveFloodStage, countFloods, gaugeTitle, parseFloodGauges } from '../src/providers/floods';

const body = JSON.parse(readFileSync(resolve(__dirname, 'recorded/nwps-floods-compact.json'), 'utf8'));

describe('US flood gauges (recorded database copy)', () => {
  const g = parseFloodGauges(body);
  it('orders by severity, then state and name', () => {
    expect(g.map((x) => x.id)).toEqual(['KWGA2', 'SNFF1', 'DCBN8', 'CNJC1', 'NOCF1', 'NSBT2', 'SRPW1']);
    expect(countFloods(g)).toEqual({ major: 3, moderate: 2, minor: 0, action: 2 });
  });
  it('names gauges by water body and place, reads UTC times and links to the gauge page', () => {
    const s = g.find((x) => x.id === 'SNFF1')!;
    expect(s).toMatchObject({
      name: 'St. Johns River at Sanford',
      state: 'FL',
      time: '2026-12-17T06:30:00.000Z',
      url: 'https://water.noaa.gov/gauges/snff1',
    });
    expect(aboveFloodStage(s)).toBeCloseTo(3.15, 5);
    expect(g.find((x) => x.id === 'NOCF1')!.name).toBe('Joshua Creek');
    expect(g.find((x) => x.id === 'DCBN8')!.name).toBe('Devils Lake');
  });
  it('hides thresholds that are on a different datum from the reading', () => {
    const d = g.find((x) => x.id === 'DCBN8')!;
    expect(d.thresholds).toBeNull();
    expect(aboveFloodStage(d)).toBeNull();
    expect(g.find((x) => x.id === 'KWGA2')!.thresholds).toMatchObject({ flood: 0.6, major: 3.4 });
  });
  it('rejects malformed data', () => {
    expect(() => parseFloodGauges({})).toThrow();
    expect(parseFloodGauges({ gauges: [{ id: 'X', status: 'unknown', lat: 1, lon: 1 }] })).toEqual([]);
  });
});

describe('gauge titles', () => {
  it('drops datum notes and repeated names', () => {
    expect(gaugeTitle('New River', 'Lake Butler (in NAVD88)')).toBe('New River at Lake Butler');
    expect(gaugeTitle('Kwigillingok Tide Gauge', 'Kwigillingok Tidal Gage')).toBe('Kwigillingok Tidal Gage');
    expect(gaugeTitle(null, null)).toBe('Unnamed gauge');
  });
});

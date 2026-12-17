import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buoysNear, cToF, inHurricaneSeason, parseBuoys, parseStorms, saffirSimpson, seaState } from '../src/providers/oceans';

const read = (f: string) => JSON.parse(readFileSync(resolve(__dirname, 'recorded', f), 'utf8'));

describe('NDBC buoys (recorded compact copy)', () => {
  const buoys = parseBuoys(read('ndbc-latest-obs-compact.json'));
  it('reads every station with values', () => {
    expect(buoys).toHaveLength(9);
    expect(buoys.find((b) => b.id === '44013')).toMatchObject({
      windDir: 280,
      windMs: 15,
      gustMs: 19,
      airC: 4.2,
      waterC: 9.8,
      pressureHpa: 1011.8,
      waveM: null,
    });
    expect(buoys.find((b) => b.id === '46237')).toMatchObject({ waveM: 1.5, wavePeriodS: 13, windMs: null });
    expect(buoys[0]!.time).toBe('2026-12-17T06:00:00.000Z');
  });
  it('finds the nearest buoys to San Francisco, closest first', () => {
    const near = buoysNear(buoys, 37.7749, -122.4194);
    expect(near.map((b) => b.id)).toEqual(['46237', '46026', '46042']);
    expect(near[0]!.distanceKm).toBeGreaterThan(15);
    expect(near[0]!.distanceKm).toBeLessThan(25);
  });
  it('finds nothing far from the sea', () => {
    expect(buoysNear(buoys, 39.74, -104.99)).toEqual([]);
  });
  it('rejects malformed data', () => {
    expect(() => parseBuoys({ rows: [] })).toThrow();
  });
});

describe('sea state and units', () => {
  it('names sea states by wave height', () => {
    expect(seaState(0.05)).toBe('calm');
    expect(seaState(1.5)).toBe('moderate');
    expect(seaState(2.5)).toBe('rough');
    expect(seaState(7)).toBe('high');
  });
  it('converts temperature', () => {
    expect(cToF(9.8)).toBeCloseTo(49.64, 2);
  });
});

describe('NHC active storms (official sample, compacted by the database)', () => {
  const storms = parseStorms(read('nhc-sample-compact.json'));
  it('reads every storm, strongest first, with kind and basin', () => {
    expect(storms.map((s) => s.name)).toEqual(['Franklin', 'Nine', 'Gert', 'Hilary']);
    expect(storms[0]).toMatchObject({
      kind: 'Tropical storm',
      basin: 'Atlantic',
      windKt: 45,
      pressureMb: 1002,
      advisoryNumber: '6',
      hasWatchesWarnings: true,
      category: null,
    });
    expect(storms[3]).toMatchObject({ kind: 'Post-tropical cyclone', basin: 'Eastern Pacific' });
  });
  it('drops links that do not point at the hurricane center', () => {
    const s = parseStorms({
      storms: [
        { id: 'al012027', name: 'Test', lat: 20, lon: -60, classification: 'HU', windKt: 100, advisoryUrl: 'https://evil.example/x' },
      ],
    });
    expect(s[0]).toMatchObject({ advisoryUrl: null, category: 3, kind: 'Hurricane' });
  });
  it('reads an empty list', () => {
    expect(parseStorms({ storms: [] })).toEqual([]);
  });
});

describe('Saffir-Simpson and season', () => {
  it('uses the category thresholds in knots', () => {
    expect([63, 64, 82, 83, 95, 96, 112, 113, 136, 137].map(saffirSimpson)).toEqual([null, 1, 1, 2, 2, 3, 3, 4, 4, 5]);
  });
  it('knows the seasons', () => {
    expect(inHurricaneSeason(new Date('2026-12-17T00:00Z'), 'Atlantic')).toBe(false);
    expect(inHurricaneSeason(new Date('2027-06-01T00:00Z'), 'Atlantic')).toBe(true);
    expect(inHurricaneSeason(new Date('2027-05-20T00:00Z'), 'Eastern Pacific')).toBe(true);
    expect(inHurricaneSeason(new Date('2027-05-20T00:00Z'), 'Atlantic')).toBe(false);
  });
});

import { SST_LEGEND, sstTileTemplate } from '../src/providers/gibs';
describe('sea surface temperature layer', () => {
  it('builds a level-7 PNG tile template for a day', () => {
    expect(sstTileTemplate('2026-12-15', 'https://x')).toBe(
      'https://x/GHRSST_L4_MUR_Sea_Surface_Temperature/default/2026-12-15/GoogleMapsCompatible_Level7/{z}/{y}/{x}.png',
    );
    expect(() => sstTileTemplate('15/12/2026')).toThrow();
  });
  it('has legend stops in order', () => {
    const v = SST_LEGEND.map(([t]) => t);
    expect([...v].sort((a, b) => a - b)).toEqual(v);
  });
});

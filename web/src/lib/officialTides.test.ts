import { describe, expect, it } from 'vitest';
import { inBox, nearestStation, parseStations, regionFor, stationName, TIDE_REGIONS } from './officialTides';

const body = {
  stations: [
    {
      name: 'Galway_Port',
      lat: 53.269,
      lon: -9.048,
      datum: 'OD Malin',
      turns: [
        ['2026-12-31T04:10:00Z', 'low', -1.9],
        ['2026-12-31T10:20:00Z', 'high', 2.1],
        ['bad', 'high', 1],
        ['2026-12-31T16:30:00Z', 'middle', 1],
      ],
    },
    { name: 'Dublin_Port', lat: 53.345, lon: -6.221, datum: 'OD Malin', turns: [['2026-12-31T01:00:00Z', 'high', 1.8]] },
    { name: 'Broken', lat: 'x', lon: 0, turns: [] },
  ],
};

describe('official tides', () => {
  it('finds the region for a place, including across 180°', () => {
    expect(regionFor(53.27, -9.05)?.dataset).toBe('ie-tide-highlow');
    expect(regionFor(60.39, 5.32)?.dataset).toBe('no-tide-highlow');
    expect(regionFor(-36.85, 174.77)?.dataset).toBe('nz-tide-highlow');
    expect(regionFor(-43.95, -176.56)?.dataset).toBe('nz-tide-highlow'); // Chatham Islands
    expect(regionFor(51.5, -0.12)).toBeNull(); // London: no open official source
    expect(inBox(0, 179, TIDE_REGIONS[2]!.box)).toBe(false);
  });
  it('parses stations and drops bad rows', () => {
    const st = parseStations(body);
    expect(st).toHaveLength(2);
    expect(st[0]!.name).toBe('Galway Port');
    expect(st[0]!.turns).toHaveLength(2);
    expect(st[0]!.turns[1]).toEqual({ at: Date.parse('2026-12-31T10:20:00Z'), kind: 'high', height: 2.1 });
    expect(parseStations(null)).toEqual([]);
    expect(stationName('Ōmokoroa')).toBe('Ōmokoroa');
  });
  it('picks the nearest station within range', () => {
    const st = parseStations(body);
    expect(nearestStation(st, 53.27, -9.1, 35)?.station.name).toBe('Galway Port');
    expect(nearestStation(st, 53.27, -9.1, 35)!.km).toBeLessThan(5);
    expect(nearestStation(st, 52.0, -10.5, 35)).toBeNull();
  });
});

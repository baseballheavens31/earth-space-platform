import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exactTime, parseLaunches, upcomingLaunches } from '../src/providers/launches';
import { parseWildfires, wildfiresNear } from '../src/providers/wildfires';

const rec = (f: string) => JSON.parse(readFileSync(resolve(__dirname, 'recorded', f), 'utf8'));

describe('NIFC wildfires (recorded)', () => {
  const fires = parseWildfires(rec('nifc-wildfires-sample.geojson'));
  it('reads name, state, size, containment and dates', () => {
    expect(fires).toHaveLength(3);
    expect(fires[0]).toEqual({
      id: '2026-COCUX-001160',
      name: 'Aspen Acres Fire',
      state: 'CO',
      lat: 38.0193211711361,
      lon: -105.0712779393,
      acres: 102007,
      containment: 96,
      discovered: '2026-06-29T12:04:46.000Z',
      updated: '2026-12-10T15:23:06.093Z',
    });
    expect(fires[1]!.name).toBe('Porcupine Ridge Fire');
    expect(fires[2]).toMatchObject({ name: 'Canyon Fire', acres: null, containment: null });
  });
  it('finds fires near a place, nearest first', () => {
    const pueblo = wildfiresNear(fires, 38.25, -104.61, 100);
    expect(pueblo.map((f) => f.name)).toEqual(['Aspen Acres Fire']);
    expect(pueblo[0]!.distanceKm).toBeGreaterThan(40);
    expect(pueblo[0]!.distanceKm).toBeLessThan(55);
    expect(wildfiresNear(fires, 40.71, -74.01, 100)).toEqual([]);
  });
});

describe('Launch Library 2 (recorded compact list)', () => {
  const launches = parseLaunches(rec('ll2-launches-compact.json'));
  it('reads launches in time order', () => {
    expect(launches.map((l) => l.name)).toEqual(['HASTE | Blizzard', 'Falcon 9 Block 5 | USSF-491']);
    expect(launches[1]).toMatchObject({
      provider: 'SpaceX',
      rocket: 'Falcon 9 Block 5',
      location: 'Vandenberg SFB, CA, USA',
      status: 'Go',
      precision: 'Second',
    });
    expect(exactTime(launches[1]!)).toBe(true);
  });
  it('hides launches that have already flown', () => {
    const up = upcomingLaunches(launches, Date.parse('2026-12-17T04:40:00Z'));
    expect(up.map((l) => l.id)).toEqual(['05ffd064-8ad7-417e-a36c-905f046c602f']);
    expect(upcomingLaunches(launches, Date.parse('2026-12-17T09:00:00Z'))).toEqual([]);
  });
});

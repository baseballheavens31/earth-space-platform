import { describe, expect, it } from 'vitest';
import type { Astronaut } from './batch1';
import { groupByStation, parseExpeditions } from './stationCrews';

const person = (id: number, name: string): Astronaut => ({
  id,
  name,
  agency: null,
  agencyAbbrev: null,
  nationality: null,
  flights: 1,
  spacewalks: 0,
  daysInSpace: 10,
  lastFlight: null,
  wiki: null,
});

describe('station crews', () => {
  it('parses expeditions', () => {
    const e = parseExpeditions({
      expeditions: [
        {
          name: 'Expedition 75',
          start: '2026-07-26T07:02:00Z',
          station: 'International Space Station',
          crew: [{ id: 1, name: 'A', role: 'Flight Engineer' }, { bad: true }],
        },
        { name: 'x' },
      ],
    });
    expect(e).toEqual([
      {
        name: 'Expedition 75',
        start: '2026-07-26T07:02:00Z',
        station: 'International Space Station',
        crew: [{ id: 1, name: 'A', role: 'Flight Engineer' }],
      },
    ]);
    expect(parseExpeditions(null)).toEqual([]);
  });
  it('groups people by station with commanders first and the rest elsewhere', () => {
    const people = [person(1, 'A'), person(2, 'B'), person(3, 'C'), person(4, 'D')];
    const g = groupByStation(people, [
      {
        name: 'Expedition 75',
        start: null,
        station: 'International Space Station',
        crew: [
          { id: 1, name: 'A', role: 'Flight Engineer' },
          { id: 2, name: 'B', role: 'Commander' },
        ],
      },
      {
        name: 'Shenzhou 24',
        start: null,
        station: 'Tiangong space station',
        crew: [
          { id: 3, name: 'C', role: 'Commander' },
          { id: 99, name: 'Z', role: 'Operator' },
        ],
      },
    ]);
    expect(g.map((x) => [x.station, x.people.map((p) => p.name)])).toEqual([
      ['International Space Station', ['B', 'A']],
      ['Tiangong space station', ['C']],
      ['Elsewhere in orbit', ['D']],
    ]);
  });
});

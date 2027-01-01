import { describe, expect, it } from 'vitest';
import zones from '../data/country-zones.json';
import { dstGroups, ownZones } from './dstGroups';

const Z = zones as Record<string, string[]>;

describe('dstGroups', () => {
  it('puts every US zone that changes in one group, with Arizona and Hawaii apart', () => {
    const g = dstGroups(Z.US!, 2027);
    const changing = g.filter((x) => x.changes.length);
    expect(changing).toHaveLength(1);
    expect(changing[0]!.zones).toContain('America/New_York');
    expect(changing[0]!.zones).toContain('America/Los_Angeles');
    // Second Sunday in March 2027 is the 14th; first Sunday in November is the 7th (Uniform Time Act, 2007 rules).
    const first = changing[0]!.changes[0]!;
    expect(first.direction).toBe('forward');
    expect(new Date(first.at.getTime() + first.from * 60_000).toISOString().slice(0, 16)).toBe('2027-03-14T02:00');
    const still = g.find((x) => !x.changes.length)!;
    expect(still.zones.sort()).toEqual(['America/Phoenix', 'Pacific/Honolulu']);
  });

  it('keeps zones with different local dates apart', () => {
    // Chile's mainland and Easter Island change at different local times (Easter Island at 22:00 the evening before).
    const g = dstGroups(['America/Santiago', 'Pacific/Easter'], 2027);
    expect(g.filter((x) => x.changes.length)).toHaveLength(2);
  });
});

describe('ownZones', () => {
  it('names only a country’s own zones', () => {
    const us = ownZones('US', Z);
    expect(us('America/Phoenix')).toBe(true);
    expect(ownZones('CA', Z)('America/Phoenix')).toBe(false);
    expect(ownZones('AU', Z)('Asia/Tokyo')).toBe(false);
    expect(ownZones('AU', Z)('Australia/Brisbane')).toBe(true);
  });
});

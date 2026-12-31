import { describe, expect, it } from 'vitest';
import { constellations } from './constellations';
import { constellationsTonight, tonightMoment } from './constellationsTonight';

describe('constellations up tonight', () => {
  const list = constellations();
  it('uses 90 minutes after sunset in daytime, and now once it is dark', () => {
    const noon = tonightMoment(40.71, -74.01, new Date('2027-01-15T17:00:00Z'));
    expect(noon.now).toBe(false);
    expect(noon.at.toISOString().slice(0, 13)).toBe('2027-01-15T23');
    expect(tonightMoment(40.71, -74.01, new Date('2027-01-16T03:00:00Z')).now).toBe(true);
  });
  it('a January evening in New York has Orion up in the south-east and Ursa Minor never setting', () => {
    const t = constellationsTonight(list, 40.71, -74.01, new Date('2027-01-16T02:00:00Z'));
    const ori = t.up.find((u) => u.c.abbr === 'Ori')!;
    expect(ori.az).toBeGreaterThan(110);
    expect(ori.az).toBeLessThan(180);
    expect(t.up.find((u) => u.c.abbr === 'UMi')!.sets).toBeNull();
    expect(t.up.some((u) => u.c.abbr === 'Sco')).toBe(false);
    expect(t.up.every((u, i) => i === 0 || u.alt <= t.up[i - 1]!.alt)).toBe(true);
  });
  it('from Sydney the Southern Cross is up on a March night', () => {
    const t = constellationsTonight(list, -33.87, 151.21, new Date('2027-03-15T12:00:00Z'));
    expect(t.up.some((u) => u.c.abbr === 'Cru')).toBe(true);
  });
});

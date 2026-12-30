import { describe, expect, it } from 'vitest';
import { apsidesBetween, supermoons } from './moonApsis';

describe('lunar apsides', () => {
  it('finds a perigee and an apogee each month', () => {
    const a = apsidesBetween(new Date('2027-01-01T00:00:00Z'), new Date('2027-02-01T00:00:00Z'));
    expect(a.filter((x) => x.kind === 'perigee').length).toBeGreaterThanOrEqual(1);
    expect(a.filter((x) => x.kind === 'apogee').length).toBeGreaterThanOrEqual(1);
    for (const x of a) {
      if (x.kind === 'perigee') expect(x.km).toBeLessThan(372_000);
      else expect(x.km).toBeGreaterThan(400_000);
    }
  });
  it('flags supermoons only near perigee', () => {
    const per = [{ kind: 'perigee' as const, time: new Date('2027-01-21T12:00:00Z'), km: 357_000 }];
    expect(supermoons([new Date('2027-01-22T10:00:00Z'), new Date('2027-02-20T10:00:00Z')], per)).toHaveLength(1);
  });
});

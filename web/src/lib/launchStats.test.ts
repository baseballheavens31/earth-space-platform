import { describe, expect, it } from 'vitest';
import { launchPace, successRate, tallyOutcomes } from './launchStats';
import type { Launch } from './serverCopies';

const l = (net: string, rocket: string, provider: string, status: string): Launch => ({
  net, name: `${rocket} | x`, rocket, mission: null, type: null, orbit: null, provider, providerAbbrev: null, site: '', country: '', status, failreason: null, designator: null, yearCount: null,
});

const LIST = [
  l('2026-12-30T00:00:00Z', 'Falcon 9', 'SpaceX', 'Success'),
  l('2026-12-29T00:00:00Z', 'Falcon 9', 'SpaceX', 'Success'),
  l('2026-12-27T00:00:00Z', 'Long March 2D', 'CASC', 'Success'),
  l('2026-12-23T00:00:00Z', 'Electron', 'Rocket Lab', 'Failure'),
  l('2026-12-20T00:00:00Z', 'Long March 2D', 'CASC', 'Partial Failure'),
  l('2026-12-16T00:00:00Z', 'Falcon 9', 'SpaceX', 'Success'),
];

describe('launch tallies', () => {
  it('groups by rocket with outcomes, busiest first', () => {
    expect(tallyOutcomes(LIST, (x) => x.rocket)).toEqual([
      { name: 'Falcon 9', launches: 3, successes: 3, failures: 0 },
      { name: 'Long March 2D', launches: 2, successes: 1, failures: 1 },
      { name: 'Electron', launches: 1, successes: 0, failures: 1 },
    ]);
  });

  it('gives the success rate of known outcomes', () => {
    const [f9, lm, el] = tallyOutcomes(LIST, (x) => x.rocket);
    expect(successRate(f9!)).toBe(1);
    expect(successRate(lm!)).toBe(0.5);
    expect(successRate(el!)).toBe(0);
    expect(successRate({ name: 'x', launches: 1, successes: 0, failures: 0 })).toBeNull();
  });

  it('works out the pace: 6 launches over 14 days is 5 gaps, 2.5 a week', () => {
    const p = launchPace(LIST)!;
    expect(p.days).toBe(14);
    expect(p.perWeek).toBeCloseTo(2.5, 9);
    expect(launchPace(LIST.slice(0, 1))).toBeNull();
  });
});

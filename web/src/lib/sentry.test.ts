import { describe, expect, it } from 'vitest';
import { oddsWords, parseSentry, sizeWords, yearsWords } from './sentry';

const body = {
  count: 2284, over1km: 2, over140m: 21, torinoAbove0: 0,
  highest: [{ d: 1.3, n: 1, ip: 0.0003307, ps: -0.99, ts: null, des: '29075', rng: '2880-2880', fullname: '29075 (1950 DA)', last_obs: '2026-12-07' }],
  largest: [{ d: '0.49', n: '157', ip: '0.0005717', ps: '-1.40', ts: '0', des: '101955', rng: '2178-2290', fullname: '101955 Bennu (1999 RQ36)', last_obs: '2020-10-3.80160' }],
  soonest: [{ d: 0.00173, n: 16, ip: 3.4571684e-5, ps: -6.72, ts: 0, des: '2013 YB', rng: '2027-2054', fullname: '(2013 YB)', last_obs: '2013-12-23' }, { nope: 1 }],
};

describe('Sentry summary', () => {
  it('parses numbers given as numbers or strings and drops bad rows', () => {
    const s = parseSentry(body)!;
    expect(s.count).toBe(2284);
    expect(s.highest[0]).toMatchObject({ name: '29075 (1950 DA)', firstYear: 2880, lastYear: 2880, torino: null, palermo: -0.99 });
    expect(s.largest[0]).toMatchObject({ diameterKm: 0.49, impacts: 157, torino: 0, firstYear: 2178, lastYear: 2290, lastObs: '2020-10-3.' });
    expect(s.soonest).toHaveLength(1);
    expect(s.soonest[0]!.name).toBe('2013 YB');
    expect(parseSentry({})).toBeNull();
  });
  it('words', () => {
    expect(oddsWords(0.0003307)).toBe('1 in 3,000');
    expect(oddsWords(3.4571684e-5)).toBe('1 in 29,000');
    expect(oddsWords(1.2046e-9)).toBe('1 in 830 million');
    expect(oddsWords(0.031)).toBe('3.1%');
    expect(oddsWords(0)).toBe('no known chance');
    expect(sizeWords(1.3)).toBe('about 1.3 km');
    expect(sizeWords(0.49)).toBe('about 490 m');
    expect(sizeWords(0.00173)).toBe('about 2 m');
    expect(yearsWords(parseSentry(body)!.highest[0]!)).toBe('2880');
    expect(yearsWords(parseSentry(body)!.largest[0]!)).toBe('2178 to 2290');
  });
});

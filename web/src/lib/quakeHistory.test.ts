import { describe, expect, it } from 'vitest';
import { chanceWords, sortHistory, yearlyChance } from './quakeHistory';

const d = (y: number) => new Date(Date.UTC(y, 0, 1));
const items = [
  { id: 'a', mag: 5.2, km: 40, t: d(1990) },
  { id: 'b', mag: 7.1, km: 220, t: d(1950) },
  { id: 'c', mag: 6.0, km: 12, t: d(2020) },
  { id: 'd', mag: 6.0, km: 300, t: d(2001) },
];

describe('sortHistory', () => {
  it('sorts newest, biggest and closest first without changing the input', () => {
    expect(sortHistory(items, 'newest').map((x) => x.id)).toEqual(['c', 'd', 'a', 'b']);
    expect(sortHistory(items, 'biggest').map((x) => x.id)).toEqual(['b', 'c', 'd', 'a']);
    expect(sortHistory(items, 'closest').map((x) => x.id)).toEqual(['c', 'a', 'b', 'd']);
    expect(items.map((x) => x.id)).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('yearlyChance', () => {
  it('follows the Poisson rule', () => {
    // 52 quakes in 52 years: rate 1 a year, chance 1 - 1/e = 63.2%.
    expect(yearlyChance(52, 52)).toBeCloseTo(0.6321, 4);
    // 5 in 50 years: 1 - e^-0.1 = 9.52%.
    expect(yearlyChance(5, 50)).toBeCloseTo(0.0952, 4);
    expect(yearlyChance(0, 50)).toBe(0);
  });
  it('words', () => {
    expect(chanceWords(0.6321)).toBe('about 63%');
    expect(chanceWords(0.0952)).toBe('about 1 in 11');
    expect(chanceWords(0.99)).toBe('almost every year');
    expect(chanceWords(0)).toBe('none on record');
  });
});

import { describe, expect, it } from 'vitest';
import { chanceInYears, oddsWords, yearsBetween } from './quakeOdds';

describe('earthquake odds', () => {
  it('turns a past rate into a chance over years', () => {
    expect(chanceInYears(0, 50, 30)).toBe(0);
    expect(chanceInYears(10, 50, 30)).toBeCloseTo(1 - Math.exp(-6), 6);
    expect(chanceInYears(1, 100, 30)).toBeCloseTo(0.259, 3);
  });
  it('says the odds in words', () => {
    expect(oddsWords(0.259)).toBe('about 1 in 4');
    expect(oddsWords(0.005)).toBe('less than 1 in 100');
    expect(oddsWords(0.63)).toBe('about 63%');
    expect(oddsWords(0.99)).toBe('very likely (more than 95%)');
  });
  it('gives the average gap', () => {
    expect(yearsBetween(4, 54)).toBe(13.5);
    expect(yearsBetween(0, 54)).toBeNull();
  });
});

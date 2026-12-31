import { describe, expect, it } from 'vitest';
import { frequencyWords, hiroshimas, hiroshimaWords, magKey, parseMagKey, perYearAtLeast } from './quakeCompare';

describe('magnitude keys', () => {
  it('reads typed magnitudes from the URL', () => {
    expect(parseMagKey('m7')).toBe(7);
    expect(parseMagKey('m6.4')).toBe(6.4);
    expect(parseMagKey('m10')).toBe(10);
    expect(parseMagKey('m0.5')).toBeNull();
    expect(parseMagKey('m11')).toBeNull();
    expect(parseMagKey('m6.45')).toBeNull();
    expect(parseMagKey('us7000abcd')).toBeNull();
    expect(parseMagKey(null)).toBeNull();
    expect(magKey(6.4)).toBe('m6.4');
    expect(magKey(7)).toBe('m7');
  });
});

describe('Hiroshima comparison', () => {
  it('matches the moment-magnitude energy (10^(1.5M+4.8) J, 4.184e9 J per ton)', () => {
    // M6: 10^13.8 J = 6.31e13 J = 15,080 t of TNT, one Hiroshima bomb.
    expect(hiroshimas(6)).toBeCloseTo(1.005, 2);
    expect(hiroshimaWords(6)).toBe('about one Hiroshima bomb');
    expect(hiroshimaWords(7)).toBe('about 32 Hiroshima bombs');
    expect(hiroshimaWords(9)).toBe('about 31,800 Hiroshima bombs');
    expect(hiroshimaWords(10)).toBe('about 1.0 million Hiroshima bombs');
    expect(hiroshimaWords(5)).toBe('about 1/31 of the Hiroshima bomb');
  });
});

describe('how often worldwide', () => {
  it('hits the USGS yearly averages at whole magnitudes', () => {
    expect(perYearAtLeast(8)).toBeCloseTo(1, 6);
    expect(perYearAtLeast(7)).toBeCloseTo(16, 6);
    expect(perYearAtLeast(6)).toBeCloseTo(150, 6);
    expect(perYearAtLeast(5)).toBeCloseTo(1469, 3);
    expect(perYearAtLeast(9)).toBeCloseTo(0.04, 6);
  });
  it('interpolates on a log scale and extrapolates', () => {
    expect(perYearAtLeast(6.5)).toBeCloseTo(Math.sqrt(150 * 16), 6);
    expect(perYearAtLeast(9.5)).toBeCloseTo(0.04 / Math.sqrt(10), 6);
    expect(perYearAtLeast(2)).toBeCloseTo(1_444_690, 0);
  });
  it('words', () => {
    expect(frequencyWords(perYearAtLeast(6))).toBe('about 150 a year');
    expect(frequencyWords(perYearAtLeast(5))).toBe('about 1,000 a year');
    expect(frequencyWords(perYearAtLeast(7))).toBe('about 16 a year');
    expect(frequencyWords(perYearAtLeast(8))).toBe('about once a year');
    expect(frequencyWords(perYearAtLeast(9))).toBe('about once every 25 years');
    expect(frequencyWords(perYearAtLeast(9.5))).toBe('about once every 80 years');
  });
});

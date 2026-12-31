import { describe, expect, it } from 'vitest';
import { dewPointC, relativeHumidity } from './dewCalc';
import { cToF, dewComfort } from './batch7';

const fToC = (f: number) => ((f - 32) * 5) / 9;

describe('dew point calculator', () => {
  it('72°F at 50% gives a dew point of about 52°F', () => {
    expect(Math.round(cToF(dewPointC(fToC(72), 50)))).toBe(52);
  });
  it('saturated air has its dew point at the air temperature', () => {
    expect(dewPointC(20, 100)).toBeCloseTo(20, 5);
  });
  it('a 60°F dew point is about 43% on an 85°F afternoon and 71% in a 70°F room', () => {
    expect(Math.round(relativeHumidity(fToC(85), fToC(60)))).toBe(43);
    expect(Math.round(relativeHumidity(fToC(70), fToC(60)))).toBe(71);
    expect(dewComfort(60).label).toBe('Sticky');
  });
});

describe('comfort chart', () => {
  it('matches the comfort labels used for live readings', async () => {
    const { COMFORT_BANDS } = await import('./dewCalc');
    let lo = 20;
    for (const b of COMFORT_BANDS) {
      expect(dewComfort(lo).label).toBe(b.label);
      if (b.below !== null) expect(dewComfort(b.below - 1).label).toBe(b.label);
      lo = b.below ?? 80;
    }
  });
});

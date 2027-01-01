import { describe, expect, it } from 'vitest';
import { cToF, coldLevel, fToC, heatIndexF, heatLevel, windChill } from './feelsLike';

describe('feels like', () => {
  it('matches the NWS wind chill chart', () => {
    // 0 °F with a 15 mph wind feels like -19 °F; 30 °F at 10 mph feels like 21 °F.
    expect(Math.round(cToF(windChill(fToC(0), 15 * 1.609344)!))).toBe(-19);
    expect(Math.round(cToF(windChill(fToC(30), 10 * 1.609344)!))).toBe(21);
    expect(windChill(15, 30)).toBeNull();
    expect(windChill(-5, 3)).toBeNull();
  });
  it('matches the NWS heat index chart', () => {
    expect(Math.round(heatIndexF(90, 70)!)).toBe(106);
    expect(Math.round(heatIndexF(100, 50)!)).toBe(118);
    expect(Math.round(heatIndexF(80, 40)!)).toBe(80);
    expect(heatIndexF(75, 90)).toBeNull();
  });
  it('bands', () => {
    expect(heatLevel(106)).toBe('danger');
    expect(heatLevel(92)).toBe('extremeCaution');
    expect(coldLevel(fToC(0), 15 * 1.609344)).toBe('frost30');
    expect(coldLevel(fToC(-10), 30 * 1.609344)).toBe('frost10');
    expect(coldLevel(-12, 10)).toBe('cold');
    expect(coldLevel(0, 10)).toBeNull();
  });
});

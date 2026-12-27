import { describe, expect, it } from 'vitest';
import { soundSpeed, strikeKm, thunderRisk } from './thunder';

describe('thunder distance', () => {
  it('uses the speed of sound for the temperature', () => {
    expect(Math.round(soundSpeed(20))).toBe(343);
    expect(Math.round(soundSpeed(0))).toBe(331);
    // The rule of thumb: 3 seconds per kilometre, 5 seconds per mile.
    expect(strikeKm(3)).toBeCloseTo(1.02, 1);
    expect(strikeKm(5) / 1.609344).toBeCloseTo(1.06, 1);
  });
  it('bands', () => {
    expect([4, 20, 45].map(thunderRisk)).toEqual(['close', 'near', 'far']);
  });
});

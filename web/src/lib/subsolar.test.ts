import { describe, expect, it } from 'vitest';
import { subsolarPoint } from './subsolar';

describe('subsolar point', () => {
  it('is near the Tropic of Capricorn at the December solstice and the equator at the March equinox', () => {
    expect(subsolarPoint(new Date('2026-12-21T20:50Z')).lat).toBeCloseTo(-23.44, 0);
    expect(Math.abs(subsolarPoint(new Date('2027-03-20T20:25Z')).lat)).toBeLessThan(0.1);
  });
  it('is near Greenwich at about 12:00 UTC', () => {
    expect(Math.abs(subsolarPoint(new Date('2027-03-20T12:07Z')).lon)).toBeLessThan(1.5);
  });
});

import { describe, expect, it } from 'vitest';
import { airCarbon, CO2_PER_C, GTC_PER_PPM, ppmToGtC, PROCESSES } from './carbonCycle';

describe('carbon in the air', () => {
  it('converts ppm to billions of tonnes of carbon', () => {
    // 1 ppm = 2.124 GtC: the air's 1.77e20 moles times 1e-6 times 12.011 g.
    expect((1.768e20 * 1e-6 * 12.011) / 1e15).toBeCloseTo(GTC_PER_PPM, 2);
    expect(ppmToGtC(280)).toBeCloseTo(594.7, 1);
    expect(ppmToGtC(420)).toBeCloseTo(892.1, 1);
  });
  it('compares now with before industry', () => {
    const a = airCarbon(427, 2.5);
    expect(a.gtc).toBeCloseTo(906.9, 1);
    expect(a.extraGtc).toBeCloseTo(312.2, 1);
    expect(a.extraPct).toBeCloseTo(52.5, 1);
    expect(a.addedGtc).toBeCloseTo(5.31, 2);
    expect(airCarbon(427, null).addedGtc).toBeNull();
  });
  it('uses the molar mass ratio for CO2', () => {
    expect(CO2_PER_C).toBeCloseTo(3.664, 3);
  });
  it('lists the natural processes', () => {
    expect(PROCESSES.map((p) => p[0])).toContain('Photosynthesis on land');
    expect(PROCESSES).toHaveLength(7);
  });
});

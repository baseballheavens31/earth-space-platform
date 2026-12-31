import { describe, expect, it } from 'vitest';
import { atDepth, densityAt, EARTH_MASS_KG, layerShares } from './earthInterior';

// Reference values: PREM table (Dziewonski and Anderson 1981), as tabulated in the University of Hawaii GG631 PREM problem set.
describe('PREM interior', () => {
  it('matches the published densities either side of the big boundaries', () => {
    expect(densityAt(0)).toBeCloseTo(13.09, 2); // centre
    expect(densityAt(1221.5)).toBeCloseTo(12.76, 2); // inner core side of the inner-core boundary
    expect(densityAt(1221.6)).toBeCloseTo(12.17, 2); // outer core side
    expect(densityAt(3479.9)).toBeCloseTo(9.9, 2); // bottom of the mantle, core side
    expect(densityAt(3480.1)).toBeCloseTo(5.57, 2); // mantle side
    expect(densityAt(5701)).toBeCloseTo(4.38, 2); // 670 km
    expect(densityAt(5971)).toBeCloseTo(3.72, 2); // 400 km
  });
  it('adds up to the mass of the Earth and its surface gravity', () => {
    expect(EARTH_MASS_KG / 1e24).toBeCloseTo(5.97, 1);
    expect(atDepth(0).gravityMs2).toBeCloseTo(9.82, 1);
  });
  it('integrates the published pressures', () => {
    expect(atDepth(400).pressureGPa).toBeCloseTo(13.4, 0);
    expect(atDepth(670).pressureGPa).toBeCloseTo(23.8, 0);
    expect(Math.abs(atDepth(2891).pressureGPa - 135.8)).toBeLessThan(1);
    expect(Math.abs(atDepth(5149.5).pressureGPa - 329)).toBeLessThan(1.5);
    expect(Math.abs(atDepth(6371).pressureGPa - 364)).toBeLessThan(1.5);
  });
  it('has gravity peaking at the core and falling to zero at the centre', () => {
    expect(atDepth(2891).gravityMs2).toBeGreaterThan(10.5);
    expect(atDepth(2891).gravityMs2).toBeLessThan(10.8);
    expect(atDepth(6371).gravityMs2).toBeLessThan(0.01);
  });
  it('names the layer at a depth, with the outer core liquid', () => {
    expect(atDepth(10).layer.name).toBe('Crust');
    expect(atDepth(3000).layer.state).toBe('liquid');
    expect(atDepth(6000).layer.name).toBe('Inner core');
  });
  it('splits volume and mass: the core is about a sixth of the volume and a third of the mass', () => {
    const s = layerShares();
    const core = s.filter((x) => x.id.endsWith('core'));
    expect(core.reduce((a, x) => a + x.volume, 0)).toBeCloseTo(0.162, 2);
    expect(core.reduce((a, x) => a + x.mass, 0)).toBeCloseTo(0.325, 2);
    expect(s.reduce((a, x) => a + x.mass, 0)).toBeCloseTo(1, 6);
  });
});

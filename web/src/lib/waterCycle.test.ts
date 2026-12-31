import { describe, expect, it } from 'vitest';
import { ATMOSPHERE_KM3, EARTH_AREA_KM2, FLOWS, LAND_AREA_KM2, OCEAN_AREA_KM2, RESIDENCE, residenceDays, spreadDepthM } from './waterCycle';

describe('water budget', () => {
  it('balances: what the sea loses the land returns', () => {
    expect(FLOWS.oceanEvaporation - FLOWS.oceanPrecipitation).toBe(FLOWS.runoff);
    expect(FLOWS.landPrecipitation - FLOWS.landEvapotranspiration).toBe(FLOWS.runoff);
    // Evaporation equals precipitation worldwide.
    expect(FLOWS.oceanEvaporation + FLOWS.landEvapotranspiration).toBe(FLOWS.oceanPrecipitation + FLOWS.landPrecipitation);
  });
  it('turns a year of rain and snow into about a metre over the whole planet', () => {
    const total = (FLOWS.oceanPrecipitation + FLOWS.landPrecipitation) * 1000;
    expect(total).toBe(486_000);
    expect(spreadDepthM(total)).toBeCloseTo(0.953, 3);
    // Land gets about 76 cm, the ocean about 1.03 m.
    expect(spreadDepthM(FLOWS.landPrecipitation * 1000, LAND_AREA_KM2)).toBeCloseTo(0.759, 3);
    expect(spreadDepthM(FLOWS.oceanPrecipitation * 1000, OCEAN_AREA_KM2)).toBeCloseTo(1.033, 3);
    expect(LAND_AREA_KM2 / EARTH_AREA_KM2).toBeCloseTo(0.292, 3);
  });
  it('gives the nine-day stay in the air from the store and the flow', () => {
    expect(residenceDays(ATMOSPHERE_KM3, 486_000)).toBeCloseTo(9.69, 2);
  });
  it('lists residence times from shortest to longest, starting with the air', () => {
    expect(RESIDENCE[0]).toEqual({ store: 'Atmosphere', time: '9 days' });
    expect(RESIDENCE.at(-1)!.store).toBe('Antarctic ice');
  });
});

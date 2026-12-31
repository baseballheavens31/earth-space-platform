/** Earth's surface area, km² (about 510.1 million). */
export const EARTH_AREA_KM2 = 510.07e6;
/** Land and ocean areas, km² (about 29% and 71%). */
export const LAND_AREA_KM2 = 148.9e6;
export const OCEAN_AREA_KM2 = EARTH_AREA_KM2 - LAND_AREA_KM2;

/** Depth, in metres, that a volume of water (km³) would make if spread evenly over an area (km²). */
export function spreadDepthM(volumeKm3: number, areaKm2: number = EARTH_AREA_KM2): number {
  return (volumeKm3 / areaKm2) * 1000;
}

/**
 * Yearly global flows, thousand km³ a year, from Trenberth et al. (2007), "Estimates of the global water budget",
 * Journal of Hydrometeorology 8: 758-769 (1979-2000 averages).
 */
export const FLOWS = {
  oceanEvaporation: 413,
  oceanPrecipitation: 373,
  landPrecipitation: 113,
  landEvapotranspiration: 73,
  /** Moisture blown from sea to land, which returns as river and groundwater flow. */
  runoff: 40,
} as const;

/** How long water typically stays in each store (average residence times, as given by Wikipedia's Water cycle article). */
export const RESIDENCE = [
  { store: 'Atmosphere', time: '9 days' },
  { store: 'Soil moisture', time: '1 to 2 months' },
  { store: 'Rivers', time: '2 to 6 months' },
  { store: 'Seasonal snow cover', time: '2 to 6 months' },
  { store: 'Glaciers', time: '20 to 100 years' },
  { store: 'Lakes', time: '50 to 100 years' },
  { store: 'Shallow groundwater', time: '100 to 200 years' },
  { store: 'Oceans', time: '3,200 years' },
  { store: 'Deep groundwater', time: '10,000 years' },
  { store: 'Antarctic ice', time: '20,000 years' },
] as const;

/** Water vapour and cloud water in the air at any moment, km³ (USGS Water Science School). */
export const ATMOSPHERE_KM3 = 12_900;

/** Average days a molecule stays in a store: how much it holds divided by how much flows through it each year. */
export function residenceDays(storeKm3: number, flowKm3PerYear: number): number {
  return (storeKm3 / flowKm3PerYear) * 365.25;
}

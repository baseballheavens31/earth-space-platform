/** Billions of tonnes of carbon (GtC) per part per million of CO₂ in the air (Global Carbon Project conversion). */
export const GTC_PER_PPM = 2.124;
/** Tonnes of CO₂ per tonne of carbon: the molar masses 44.01 / 12.011. */
export const CO2_PER_C = 44.01 / 12.011;
/** CO₂ in the air before industry, ppm. */
export const PREINDUSTRIAL_PPM = 280;

/** Carbon held in the atmosphere as CO₂, GtC. */
export function ppmToGtC(ppm: number): number {
  return ppm * GTC_PER_PPM;
}

/** The carbon in the air now against before industry, and what a year's rise in ppm adds. */
export function airCarbon(ppm: number, risePpmPerYear: number | null): { gtc: number; extraGtc: number; extraPct: number; addedGtc: number | null } {
  const gtc = ppmToGtC(ppm);
  const before = ppmToGtC(PREINDUSTRIAL_PPM);
  return { gtc, extraGtc: gtc - before, extraPct: ((gtc - before) / before) * 100, addedGtc: risePpmPerYear === null ? null : ppmToGtC(risePpmPerYear) };
}

/** Natural ways carbon moves, rounded from IPCC AR5 Figure 6.1 and AR6 Figure 5.12 (GtC a year). */
export const PROCESSES = [
  ['Photosynthesis on land', 'about 120 to 140 GtC a year out of the air', 'Plants turn CO₂ and water into sugar using sunlight. Plankton do the same at sea, as part of the ocean exchange below.'],
  ['Respiration, decay and fire', 'almost as much back', 'Plants, animals and soil microbes break sugars down again for energy, and wildfires burn them, returning CO₂ to the air.'],
  ['Ocean exchange', 'about 80 GtC a year each way', 'CO₂ dissolves into cold surface water and bubbles out of warm water. Sinking water and dead plankton carry carbon into the deep ocean.'],
  ['Rivers', 'about 1 GtC a year to the sea', 'Rain washes carbon from soils and rock into streams and on to the ocean.'],
  ['Rock weathering', 'about 0.3 GtC a year out of the air', 'Rain, slightly acidic from CO₂, slowly dissolves rock; the carbon ends up as limestone on the sea floor.'],
  ['Burial in sediments', 'about 0.2 GtC a year', 'Shells and dead plankton settle on the sea floor and, over millions of years, become limestone, coal, oil and gas.'],
  ['Volcanoes', 'about 0.1 GtC a year into the air', 'Carbon from deep inside Earth comes back out: around 1% of what people now emit.'],
] as const;

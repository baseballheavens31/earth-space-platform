/**
 * Effects of a ground impact, after Collins, Melosh and Marcus (2005), "Earth Impact Effects Program",
 * Meteoritics & Planetary Science 40, 817–840. Rough figures for teaching, on flat land, not a hazard assessment.
 */

export const J_PER_MT = 4.184e15;

/** Average years between impacts of at least this energy anywhere on Earth: T ≈ 109 × E_Mt^0.78 (their eq. 3). */
export const recurrenceYears = (energyMt: number) => 109 * energyMt ** 0.78;

/** Richter magnitude of the ground shaking at the impact site, seismic efficiency 1 in 10,000: M = 0.67 log10 E − 5.87 (eq. 40). */
export const seismicMagnitude = (energyJ: number) => 0.67 * Math.log10(energyJ) - 5.87;

/** Radius of the fireball when its glow peaks, metres: 0.002 E^(1/3), E in joules (eq. 32). */
export const fireballRadiusM = (energyJ: number) => 0.002 * Math.cbrt(energyJ);

/** Peak blast overpressure (Pa) at a scaled distance r1 (m) from a 1-kiloton surface burst (eq. 54). */
const overpressure1kt = (r1: number) => ((75_000 * 290) / (4 * r1)) * (1 + 3 * (290 / r1) ** 1.3);

/** Distance, km, at which the air blast falls to `pascals`, scaling from 1 kt by the cube root of the energy (eq. 57). */
export function blastRadiusKm(energyMt: number, pascals: number): number {
  let lo = 1, hi = 1e7;
  for (let i = 0; i < 100; i++) {
    const mid = Math.sqrt(lo * hi);
    if (overpressure1kt(mid) > pascals) lo = mid;
    else hi = mid;
  }
  return (lo * Math.cbrt(energyMt * 1000)) / 1000;
}

/** Damage thresholds from the paper's table 4 (after Glasstone and Dolan, 1977), in our words. */
export const BLAST_LEVELS = [
  { pa: 273_000, label: 'Steel-framed office buildings badly distorted, close to collapse' },
  { pa: 42_600, label: 'Multistory brick and concrete buildings collapse' },
  { pa: 26_800, label: 'Wood-frame houses almost completely collapse' },
  { pa: 6_900, label: 'Windows shatter' },
] as const;

export const blastRings = (energyMt: number) => BLAST_LEVELS.map((l) => ({ ...l, km: blastRadiusKm(energyMt, l.pa) }));

/** Plain words for how often: "every 650 years", "every 2.1 million years". */
export function everyWords(years: number): string {
  if (years < 1) return 'several times a year';
  if (years < 1.5) return 'about once a year';
  if (years < 1e6) {
    const r = years < 100 ? Math.round(years) : years < 10_000 ? Math.round(years / 10) * 10 : Math.round(years / 1000) * 1000;
    return `about once every ${r.toLocaleString('en-US')} years`;
  }
  if (years < 1e9) return `about once every ${(years / 1e6).toFixed(years < 1e7 ? 1 : 0)} million years`;
  return `about once every ${(years / 1e9).toFixed(1)} billion years`;
}

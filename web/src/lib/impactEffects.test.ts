import { describe, expect, it } from 'vitest';
import { impact } from './batch8';
import { blastRadiusKm, blastRings, everyWords, fireballRadiusM, J_PER_MT, recurrenceYears, seismicMagnitude } from './impactEffects';

describe('impact effects (Collins, Melosh and Marcus 2005)', () => {
  it('matches the paper’s table 4 distances for 1 kiloton', () => {
    // Table 4: windows shatter at 1,160 m (6,900 Pa), wood-frame buildings collapse at 502 m (26,800 Pa), multistory at 389 m.
    expect(blastRadiusKm(0.001, 6_900) * 1000).toBeGreaterThan(1120);
    expect(blastRadiusKm(0.001, 6_900) * 1000).toBeLessThan(1200);
    expect(blastRadiusKm(0.001, 26_800) * 1000).toBeGreaterThan(485);
    expect(blastRadiusKm(0.001, 26_800) * 1000).toBeLessThan(520);
    expect(blastRadiusKm(0.001, 42_600) * 1000).toBeGreaterThan(370);
    expect(blastRadiusKm(0.001, 42_600) * 1000).toBeLessThan(410);
  });

  it('scales with the cube root of energy', () => {
    // 1 Mt is 1,000 kt: ten times the distance.
    expect(blastRadiusKm(1, 6_900) / blastRadiusKm(0.001, 6_900)).toBeCloseTo(10, 6);
    const rings = blastRings(1);
    expect(rings).toHaveLength(4);
    expect(rings[0]!.km).toBeLessThan(rings[3]!.km);
  });

  it('matches the paper’s 1.75 km stony example (20 km/s, 45°)', () => {
    const r = impact(1750, 20, 3000, 45);
    // Paper: final crater 23.7 km, fireball radius 23 km, magnitude 8.3 (felt 200 km away). Their target rock density
    // is not given in the example; with ours (2,500 kg/m³, sedimentary rock) the crater comes out 8% larger.
    expect(r.craterKm!).toBeGreaterThan(22.5);
    expect(r.craterKm!).toBeLessThan(26);
    const j = r.energyMt * J_PER_MT;
    expect(fireballRadiusM(j) / 1000).toBeGreaterThan(22);
    expect(fireballRadiusM(j) / 1000).toBeLessThan(25);
    expect(seismicMagnitude(j)).toBeCloseTo(8.35, 1);
  });

  it('gives how often impacts this big happen', () => {
    // 10 Mt (Tunguska-like): 109 × 10^0.78 ≈ 657 years.
    expect(recurrenceYears(10)).toBeCloseTo(656.8, 0);
    expect(everyWords(recurrenceYears(10))).toBe('about once every 660 years');
    expect(everyWords(2.1e6)).toBe('about once every 2.1 million years');
    expect(everyWords(0.5)).toBe('several times a year');
  });
});

import { describe, expect, it } from 'vitest';
import { ageContext, countByPeriod, periodOf, rockKind } from './deepTime';

describe('geologic periods', () => {
  it('uses the ICS boundaries', () => {
    expect(periodOf(1)?.name).toBe('Quaternary');
    expect(periodOf(66.5)?.name).toBe('Cretaceous');
    expect(periodOf(65.9)?.name).toBe('Paleogene');
    expect(periodOf(449)?.name).toBe('Ordovician'); // Katian
    expect(periodOf(540)?.name).toBe('Precambrian');
    expect(periodOf(5000)).toBeNull();
  });
  it('counts fossils by the middle of their age range, youngest period first', () => {
    const c = countByPeriod([
      { earlyMa: 72.2, lateMa: 66 }, // Maastrichtian → Cretaceous
      { earlyMa: 83.6, lateMa: 72.1 }, // Campanian
      { earlyMa: 453, lateMa: 445 }, // Katian → Ordovician
      { earlyMa: 47.8, lateMa: 41.2 }, // Lutetian → Paleogene
      { earlyMa: null, lateMa: null },
    ]);
    expect(c.map((x) => [x.name, x.n])).toEqual([['Paleogene', 1], ['Cretaceous', 2], ['Ordovician', 1]]);
  });
});

describe('rock kinds', () => {
  it('reads the first rock word in a lithology', () => {
    expect(rockKind('schist, gneiss')).toBe('metamorphic');
    expect(rockKind('sandstone, shale, limestone')).toBe('sedimentary');
    expect(rockKind('till')).toBe('sediment');
    expect(rockKind('Granite')).toBe('plutonic');
    expect(rockKind('basalt, tuff')).toBe('volcanic');
    expect(rockKind('claystone, sandstone')).toBe('sedimentary');
    expect(rockKind('shale, basalt')).toBe('sedimentary');
    expect(rockKind('')).toBeNull();
  });
});

describe('age in context', () => {
  it('places rock ages among the milestones', () => {
    expect(ageContext(470)).toBe('Formed after the first plants reached land and before the first dinosaurs, about 10% of the way back to Earth’s beginning.');
    expect(ageContext(150)).toBe('Formed while dinosaurs lived, about 3% of the way back to Earth’s beginning.');
    expect(ageContext(1100)).toBe('Formed before animals with shells appeared, about 24% of the way back to Earth’s beginning.');
    expect(ageContext(0.01)).toBe('Formed after modern humans appeared.');
  });
});

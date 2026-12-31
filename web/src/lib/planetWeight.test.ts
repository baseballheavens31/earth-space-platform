import { describe, expect, it } from 'vitest';
import { ageOn, weightOn, WORLDS } from './batch4';
import { EXTRA_WORLDS, formatJump, gravityVsEarth, jumpThere } from './planetWeight';

const x = (id: string) => EXTRA_WORLDS.find((w) => w.id === id)!;
const w = (id: string) => WORLDS.find((v) => v.id === id)!;

describe('more worlds', () => {
  it('weighs you on the Sun and the big moons', () => {
    // 274.0 / 9.8 = 27.96: a 150 lb person would read about 4,194 lb at the Sun's visible surface
    expect(Math.round(weightOn(150, x('sun')))).toBe(4194);
    // Titan 1.352 m/s², a little less than the Moon's 1.62: 150 lb reads about 21 lb
    expect(Math.round(weightOn(150, x('titan')))).toBe(21);
    expect(Math.round(weightOn(70, x('io')))).toBe(13);
    expect(weightOn(100, x('ceres'))).toBeCloseTo(2.86, 2);
  });
  it('gives Ceres its own 4.6-year orbit and moons none of their own', () => {
    const birth = new Date('2000-01-01T12:00:00Z');
    const now = new Date('2026-12-31T12:00:00Z');
    expect(ageOn(birth, now, x('ceres'))!.years).toBeCloseTo(9861 / 1680, 3);
    expect(ageOn(birth, now, x('europa'))).toBeNull();
    expect(x('europa').parent).toBe('Jupiter');
  });
  it('keeps ids apart from the main list', () => {
    const ids = new Set(WORLDS.map((v) => v.id));
    expect(EXTRA_WORLDS.every((v) => !ids.has(v.id))).toBe(true);
  });
});

describe('gravity and jumps', () => {
  it('compares gravity with Earth', () => {
    expect(gravityVsEarth(w('mars').gravity)).toBeCloseTo(0.378, 3);
    expect(gravityVsEarth(w('jupiter').gravity)).toBeCloseTo(2.357, 3);
  });
  it('scales jump height with 1/g (same take-off speed)', () => {
    // v² = 2gh: 50 cm on Earth needs 3.13 m/s, which lifts you 3.06 m on the Moon (1.6 m/s²)
    const v = Math.sqrt(2 * 9.8 * 0.5);
    expect(jumpThere(50, w('moon').gravity)).toBeCloseTo(((v * v) / (2 * 1.6)) * 100, 6);
    expect(jumpThere(50, w('moon').gravity)).toBeCloseTo(306.25, 2);
    expect(jumpThere(20, w('earth').gravity)).toBe(20);
  });
  it('formats jump heights', () => {
    expect(formatJump(306.25, 'cm')).toBe('3.1 m');
    expect(formatJump(21.6, 'cm')).toBe('22 cm');
    expect(formatJump(0.36, 'cm')).toBe('0.4 cm');
    expect(formatJump(20, 'in')).toBe('1 ft 8 in');
    expect(formatJump(122.5, 'in')).toBe('10 ft');
    expect(formatJump(8.5, 'in')).toBe('9 in');
    expect(formatJump(24, 'in')).toBe('2 ft');
    expect(formatJump(35.8, 'in')).toBe('3 ft');
  });
});

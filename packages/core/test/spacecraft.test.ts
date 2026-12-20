import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lightSeconds, parseSpacecraft, spacecraftAt } from '../src/providers/spacecraft';

const body = JSON.parse(readFileSync(new URL('./fixtures/jpl-spacecraft.json', import.meta.url), 'utf8'));

describe('spacecraft distances', () => {
  const craft = parseSpacecraft(body);
  it('reads every craft from the JPL copy', () => {
    expect(craft.length).toBe(16);
    expect(craft.map((c) => c.name)).toContain('Voyager 1');
  });
  it('puts Voyager 1 about 173 au from Earth with light taking about a day', () => {
    const v1 = craft.find((c) => c.name === 'Voyager 1')!;
    const at = spacecraftAt(v1, Date.parse('2026-12-20T12:00:00Z'));
    expect(at.earthAu).toBeGreaterThan(173.47);
    expect(at.earthAu).toBeLessThan(173.49);
    expect(lightSeconds(at.earthAu) / 3600).toBeCloseTo(24.0, 0);
  });
  it('interpolates between days', () => {
    const v1 = craft.find((c) => c.name === 'Voyager 1')!;
    const [a, b] = [v1.rows[1]!, v1.rows[2]!];
    const mid = spacecraftAt(v1, (a.t + b.t) / 2);
    expect(mid.sunAu).toBeCloseTo((a.sunAu + b.sunAu) / 2, 9);
  });
  it('skips malformed entries', () => {
    expect(parseSpacecraft({ craft: [{ id: '-1', name: 'x', rows: [['bad', 1, 2, 3, 4]] }] })).toEqual([]);
    expect(parseSpacecraft(null)).toEqual([]);
  });
});

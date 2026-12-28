import { describe, expect, it } from 'vitest';
import { cloudsIn, cloudWord, darkWindow } from './darkSky';

describe('dark sky window', () => {
  it('London in December gets fully dark; Tromsø in June never does', () => {
    const w = darkWindow(51.5, -0.13, new Date(Date.UTC(2026, 11, 28)), new Date(Date.UTC(2026, 11, 29)));
    expect(w.kind).toBe('astro');
    expect([17, 18]).toContain(w.from!.getUTCHours()); // astronomical dusk around 18:00 UTC
    const t = darkWindow(69.65, 18.96, new Date(Date.UTC(2027, 5, 21)), new Date(Date.UTC(2027, 5, 22)));
    expect(t.kind).toBe('none');
  });
  it('averages cloud in the dark hours only', () => {
    const w = { kind: 'astro' as const, from: new Date(10_000), to: new Date(30_000) };
    const c = cloudsIn([0, 10_000, 20_000, 30_000, 40_000], [100, 80, 20, 50, 100], w)!;
    expect(c.mean).toBe(50);
    expect(c.clearest).toEqual({ at: 20_000, pct: 20 });
    expect([10, 40, 70, 95].map(cloudWord)).toEqual(['clear', 'partly', 'mostly', 'overcast']);
  });
});

import { describe, expect, it } from 'vitest';
import { T04_NAV, T04_TWINS } from './t04';
import { T04_MESSAGES } from './t04Messages';

const LANGS = ['es', 'pt', 'de', 'fr'] as const;
/** Proper names and catalogue words that stay the same in every language. */
const SAME = new Set(['NASA Exoplanet Archive', 'NASA/JPL CNEOS', 'GraceDB', 'NSIDC']);

/** Sample arguments for message functions, so their output can be compared with English. */
const SAMPLES: unknown[][] = [['X', 'Y', 'Z', 'W', 'V'], [3, 3, 3, 3, 3], [['X', 'Y'], true, 'Z', 1, 2]];
const call = (fn: (...a: unknown[]) => unknown, i: number): unknown => {
  try {
    return fn(...SAMPLES[i]!);
  } catch {
    return null;
  }
};

describe('translation batch t04', () => {
  it('no English left in the translations', () => {
    const leftovers: string[] = [];
    const walk = (en: unknown, other: unknown, key: string, loc: string) => {
      if (typeof en === 'string' && typeof other === 'string') {
        if (en.length > 20 && en === other && !SAME.has(en) && !/^\/|^\[/.test(en)) leftovers.push(`${loc}.${key}`);
      } else if (typeof en === 'function' && typeof other === 'function') {
        for (const i of [0, 1, 2]) {
          const a = call(en as (...a: unknown[]) => unknown, i);
          const b = call(other as (...a: unknown[]) => unknown, i);
          if (typeof a === 'string' && a.length > 20 && a === b) leftovers.push(`${loc}.${key}()`);
        }
      } else if (en && typeof en === 'object' && other && typeof other === 'object') {
        for (const k of Object.keys(en)) walk((en as Record<string, unknown>)[k], (other as Record<string, unknown>)[k], `${key}.${k}`, loc);
      }
    };
    for (const [name, msgs] of Object.entries(T04_MESSAGES)) for (const l of LANGS) walk(msgs.en, msgs[l], name, l);
    expect(leftovers).toEqual([]);
  });

  it('every translated page has its own FAQ, path and menu label', () => {
    for (const [name, msgs] of Object.entries(T04_MESSAGES))
      for (const l of LANGS) {
        const m = msgs[l] as { faq?: unknown[]; path: string };
        expect(m.faq?.length, `${name} ${l} faq`).toBeGreaterThan(0);
        expect(m.path.startsWith(`/${l}/`), `${name} ${l} path`).toBe(true);
        expect(m.path, `${name} ${l} slug`).toMatch(/^\/[a-z]{2}\/[a-z0-9-]+$/);
        expect(T04_NAV[l][m.path], `${name} ${l} nav`).toBeTruthy();
      }
    const all = T04_TWINS.flatMap((t) => Object.values(t));
    expect(new Set(all).size).toBe(all.length);
  });
});

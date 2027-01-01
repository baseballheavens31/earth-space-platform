import { describe, expect, it } from 'vitest';
import { alternates } from '../twins';
import { T05_DONE, T05_PATHS, T05_NAV, T05_HUB } from './t05';
import { T05_FAQ_NAMES, T05_MESSAGES, T05_SAMPLES } from './t05Pages';

const OTHERS = ['es', 'pt', 'de', 'fr'] as const;

describe('translation batch t05', () => {
  it('no English left in the translated text', () => {
    const leftovers: string[] = [];
    const walk = (en: unknown, other: unknown, key: string, loc: string) => {
      if (typeof en === 'string' && typeof other === 'string') {
        if (en.length > 20 && en === other && !T05_FAQ_NAMES.has(en)) leftovers.push(`${loc}.${key}`);
      } else if (en && typeof en === 'object' && other && typeof other === 'object') {
        for (const k of Object.keys(en)) walk((en as Record<string, unknown>)[k], (other as Record<string, unknown>)[k], `${key}.${k}`, loc);
      }
    };
    for (const [name, msgs] of Object.entries(T05_MESSAGES)) for (const l of OTHERS) walk(msgs.en, msgs[l], name, l);
    // Sentences built by functions: none may come out the same as the English one.
    for (const [name, sample] of Object.entries(T05_SAMPLES))
      for (const l of OTHERS) {
        const en = sample('en');
        sample(l).forEach((s, i) => {
          if (s.length > 12 && s === en[i]) leftovers.push(`${l}.${name}() #${i}: ${s}`);
          expect(s, `${l}.${name}() #${i}`).not.toMatch(/undefined|NaN|\bnull\b/);
        });
      }
    expect(leftovers).toEqual([]);
  });

  it('every translated page has a FAQ, a menu name and a home-page entry, and points at its twins', () => {
    for (const twin of T05_DONE.map((k) => T05_PATHS[k]))
      for (const l of OTHERS) {
        const p = (twin as Partial<Record<string, string>>)[l];
        if (!p) continue;
        expect(alternates(p).en, p).toBe(twin.en);
        expect(T05_NAV[l][p], `nav ${p}`).toBeTruthy();
        expect(T05_HUB[l].some((h) => h.to === p), `hub ${p}`).toBe(true);
        expect(p).toMatch(/^\/(es|pt|de|fr)\/[a-z0-9-]+$/);
      }
    for (const [name, msgs] of Object.entries(T05_MESSAGES))
      for (const l of OTHERS) {
        const faq = (msgs[l] as { faq?: unknown[] } | undefined)?.faq;
        if (msgs[l]) expect(faq?.length ?? 0, `${l} ${name} FAQ`).toBeGreaterThan(0);
      }
  });
});

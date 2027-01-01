import { describe, expect, it } from 'vitest';
import { T03_MESSAGES } from './t03Meta';
import { T03_TWINS } from './t03';
import { T03_ROUTES } from './t03Routes';

/** Strings under 20 characters, or proper names, may match English. */
const NAMES = new Set<string>([]);

describe('batch t03 translations', () => {
  it('leave no English behind', () => {
    const leftovers: string[] = [];
    const walk = (en: unknown, other: unknown, key: string) => {
      if (typeof en === 'string' && typeof other === 'string') {
        if (en.length > 20 && en === other && !NAMES.has(en)) leftovers.push(key);
      } else if (Array.isArray(en) && Array.isArray(other)) {
        en.forEach((v, i) => walk(v, other[i], `${key}.${i}`));
      } else if (en && typeof en === 'object' && other && typeof other === 'object') {
        for (const k of Object.keys(en)) walk((en as Record<string, unknown>)[k], (other as Record<string, unknown>)[k], `${key}.${k}`);
      }
    };
    for (const [name, msgs] of Object.entries(T03_MESSAGES))
      for (const loc of ['es', 'pt', 'de', 'fr'] as const) walk(msgs.en, msgs[loc], `${loc}.${name}`);
    expect(leftovers).toEqual([]);
  });

  it('give every translated page a FAQ', () => {
    for (const [name, msgs] of Object.entries(T03_MESSAGES))
      for (const loc of ['es', 'pt', 'de', 'fr'] as const) {
        const m = msgs[loc] as { faq?: unknown[] } | undefined;
        if (m) expect(m.faq?.length ?? 0, `${loc}.${name}`).toBeGreaterThan(1);
      }
  });

  it('route every translated address', () => {
    const routed = new Set(T03_ROUTES.map(([p]) => `/${p}`));
    const missing = T03_TWINS.flatMap((t) => Object.entries(t).filter(([l]) => l !== 'en').map(([, p]) => p!)).filter((p) => !routed.has(p));
    expect(missing).toEqual([]);
  });
});

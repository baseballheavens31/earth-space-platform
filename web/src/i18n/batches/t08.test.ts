import { describe, expect, it } from 'vitest';
import { T08_TWINS } from './t08';
import { T08_PAGES } from './t08Meta';
import { T08_FAQS } from './t08Faqs';
import { T08_ROUTES } from './t08Routes';
import { FAQS } from '../../lib/faqs';
import { PLANET_WEIGHT_MESSAGES } from '../messages/planetWeight';
import { MNEMONIC_MESSAGES } from '../messages/mnemonic';
import { ALIGNMENT_MESSAGES } from '../messages/alignment';
import { PLANETS_NOW_MESSAGES } from '../messages/planetsNow';
import { K_INDEX_MESSAGES } from '../messages/kIndex';
import type { Locale } from '../locales';

const LOCS = ['es', 'pt', 'de', 'fr'] as const;
// Every message file of this batch, by name.
const FILES: Record<string, Record<Locale, unknown>> = {
  planetWeight: PLANET_WEIGHT_MESSAGES,
  mnemonic: MNEMONIC_MESSAGES,
  alignment: ALIGNMENT_MESSAGES,
  planetsNow: PLANETS_NOW_MESSAGES,
  kIndex: K_INDEX_MESSAGES,
};

/** Strings and the output of functions (called with sample arguments) that must not be left in English. */
function leftovers(en: unknown, other: unknown, key: string, out: string[]) {
  if (typeof en === 'function' && typeof other === 'function') {
    const args = ['1', '2', '3', '4', '5'];
    // Functions that want other arguments (lists, flags) are checked by their own tests.
    let a: unknown, b: unknown;
    try {
      a = (en as (...x: unknown[]) => unknown)(...args);
      b = (other as (...x: unknown[]) => unknown)(...args);
    } catch {
      return;
    }
    if (typeof a === 'string' && a.length > 20 && a === b) out.push(`${key}()`);
  } else if (typeof en === 'string' && typeof other === 'string') {
    if (en.length > 20 && en === other) out.push(key);
  } else if (en && typeof en === 'object' && other && typeof other === 'object') {
    for (const k of Object.keys(en))
      leftovers((en as Record<string, unknown>)[k], (other as Record<string, unknown>)[k], `${key}.${k}`, out);
  }
}

describe('translation batch t08', () => {
  it('leaves no English in the translations', () => {
    const out: string[] = [];
    for (const [name, msgs] of Object.entries(FILES)) for (const l of LOCS) leftovers(msgs.en, msgs[l], `${l}.${name}`, out);
    expect(out).toEqual([]);
  });

  it('lists each page under the address its messages use, with a route and questions in every language', () => {
    const routes = new Set(T08_ROUTES.map(([p]) => `/${p}`));
    for (const [msgs] of T08_PAGES) {
      const twin = T08_TWINS.find((t) => t.en === msgs.en.path);
      expect(twin, msgs.en.path).toBeDefined();
      for (const l of LOCS) {
        expect(twin![l]).toBe(msgs[l].path);
        expect(routes.has(msgs[l].path), msgs[l].path).toBe(true);
        // Pages with their own questions section (the K-index page) carry them in their messages instead.
        const own = (msgs[l] as { faq?: unknown[] }).faq;
        if (own) expect(own.length, `${msgs[l].path} questions`).toBeGreaterThanOrEqual(2);
        else {
          expect(T08_FAQS[msgs[l].path]?.length ?? 0, `${msgs[l].path} questions`).toBeGreaterThanOrEqual(2);
          expect(FAQS[msgs[l].path]).toBe(T08_FAQS[msgs[l].path]);
        }
      }
    }
    // Every twin has its messages (so its title and description are prerendered).
    expect(T08_TWINS.map((t) => t.en).sort()).toEqual(T08_PAGES.map(([m]) => m.en.path).sort());
  });

  it('gives each language mnemonics that fit its own planet names', () => {
    for (const l of ['en', ...LOCS] as const) {
      const m = MNEMONIC_MESSAGES[l];
      const letters = m.names.map((n) => n[0]!.toUpperCase());
      expect(m.names).toHaveLength(8);
      m.bank.forEach((list, i) => list.forEach((w) => expect(w[0]!.toUpperCase(), `${l} ${w}`).toBe(letters[i])));
      for (const c of m.classics) {
        const words = c.text.split(/\s+/).filter((w) => w !== 'e'); // “…Nozes e Pão”
        expect(words.length, `${l} ${c.text}`).toBe(c.pluto ? 9 : 8);
        words.slice(0, 8).forEach((w, i) => expect(w[0]!.toUpperCase(), `${l} ${c.text}`).toBe(letters[i]));
      }
      const dwarf = m.dwarf
        .split(/\s+/)
        .map((w) => w[0]!.toUpperCase())
        .join('')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      expect(dwarf, l).toBe([...letters.slice(0, 4), 'C', ...letters.slice(4), 'P', 'H', 'M', 'E'].join(''));
    }
    expect(MNEMONIC_MESSAGES.de.names.map((n) => n[0]).join('')).toBe('MVEMJSUN');
  });

  it('keeps questions and answers short enough to read, and in the right language', () => {
    for (const [path, items] of Object.entries(T08_FAQS))
      for (const { q, a } of items) {
        expect(q.length, path).toBeLessThan(120);
        expect(a.length, path).toBeLessThan(600);
        expect(a, path).not.toMatch(/\b(the|and|with)\b/);
      }
  });
});

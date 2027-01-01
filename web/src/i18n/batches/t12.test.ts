import { describe, expect, it } from 'vitest';
import { formats } from '../format';
import type { Locale } from '../locales';
import { alternates } from '../twins';
import { faqFor, FAQS } from '../../lib/faqs';
import { simpleRoutes } from '../../lib/simpleRoutes';
import { T12_CARDS, T12_FAQS, T12_NAV, T12_TWINS } from './t12';
import { T12_MESSAGES, T12_PAGES } from './t12.meta';
import { T12_ROUTES } from './t12.routes';
import { T12_REVIEW } from './t12.review';

const LANGS = ['es', 'pt', 'de', 'fr'] as const;
const ALL = Object.values(T12_MESSAGES) as unknown as Record<Locale, Record<string, unknown>>[];

describe('translation batch t12', () => {
  it('every translated page has a route, a search entry, a menu label, a home card and questions', () => {
    const paths = new Set(simpleRoutes().map((r) => r.path));
    const routed = new Set(T12_ROUTES.map(([p]) => `/${p}`));
    for (const t of T12_TWINS)
      for (const l of LANGS) {
        const p = t[l]!;
        expect(p, `${t.en} ${l}`).toMatch(new RegExp(`^/${l}/[a-z0-9]+(-[a-z0-9]+)*$`));
        expect(paths.has(p), `${p} in simpleRoutes`).toBe(true);
        expect(routed.has(p), `${p} routed`).toBe(true);
        expect(T12_NAV[l][p], `${p} menu`).toBeTruthy();
        expect(T12_CARDS[l].some((c) => c.to === p), `${p} card`).toBe(true);
        expect(alternates(p)).toEqual(t);
        if (faqFor(t.en).length) expect(faqFor(p).length, `${p} FAQ`).toBe(faqFor(t.en).length);
      }
    for (const p of Object.keys(T12_FAQS)) expect(FAQS[p]).toBe(T12_FAQS[p]);
  });

  it('message paths match the twins table', () => {
    for (const [msgs] of T12_PAGES) {
      const t = T12_TWINS.find((x) => x.en === msgs.en.path)!;
      expect(t, msgs.en.path).toBeTruthy();
      for (const l of LANGS) expect(msgs[l].path).toBe(t[l]);
    }
  });

  it('search titles and descriptions fit', () => {
    for (const [msgs] of T12_PAGES)
      for (const l of LANGS) {
        expect(msgs[l].metaTitle.length, `${msgs[l].path} title`).toBeLessThanOrEqual(65);
        expect(msgs[l].description.length, `${msgs[l].path} description`).toBeGreaterThanOrEqual(70);
        expect(msgs[l].description.length, `${msgs[l].path} description`).toBeLessThanOrEqual(165);
      }
  });

  it('no English left in the translations, including sentences built from values', () => {
    const left: string[] = [];
    const walk = (en: unknown, other: unknown, key: string) => {
      if (typeof en === 'string' && typeof other === 'string') {
        if (en.length > 20 && en === other) left.push(key);
      } else if (typeof en === 'function' && typeof other === 'function') {
        const args = ['7', '8', (x: unknown) => String(x), null, '11'];
        const a = (en as (...x: unknown[]) => unknown)(...args);
        const b = (other as (...x: unknown[]) => unknown)(...args);
        if (typeof a === 'string' && a === b && a.length > 20) left.push(`${key}()`);
      } else if (en && typeof en === 'object' && other && typeof other === 'object') {
        for (const k of Object.keys(en)) walk((en as Record<string, unknown>)[k], (other as Record<string, unknown>)[k], `${key}.${k}`);
      }
    };
    for (const m of ALL) for (const l of LANGS) walk(m.en, m[l], `${String(m.en.path)} ${l}`);
    expect(left).toEqual([]);
  });

  it('computed sentences read right for their values', () => {
    const { yellowstone: y, windForecast: w, webbImages: wb } = T12_MESSAGES;
    const n = formats('es').int;
    expect(y.es.summary(1, 0, n, null)).toMatch(/^1 sismo en los últimos 30 días \(0 en la última semana\)\./);
    expect(y.es.summary(1234, 56, n, { mag: '2,1', ago: 'hace 3 horas' })).toContain('1234 sismos');
    expect(y.pt.summary(1234, 56, formats('pt').int, null)).toContain('1.234 tremores');
    expect(y.fr.summary(0, 0, formats('fr').int, null)).toMatch(/^0 séisme ces/);
    expect(y.de.summary(2, 1, formats('de').int, { mag: '2,1', ago: 'vor 3 Stunden' })).toContain('das stärkste mit Magnitude 2,1 vor 3 Stunden');
    expect(w.de.from(null, 'Sturm', 9)).toBe('Wechselnde Windrichtung: Sturm (Windstärke 9 Beaufort).');
    expect(w.fr.windiest('lun. 15 h', '40', '65')).toBe('Le plus venteux : lun. 15 h, 40 km/h, rafales à 65');
    expect(wb.es.filtered(1, 'MIRI')).toBe('1 publicación con MIRI');
    expect(wb.pt.filtered(3, 'MIRI')).toBe('3 divulgações com MIRI');
    for (const l of LANGS) {
      expect(w[l].beaufort).toHaveLength(13);
      expect(w[l].compass).toHaveLength(16);
      expect(T12_MESSAGES.waterCycle[l].residence).toHaveLength(T12_MESSAGES.waterCycle.en.residence.length);
      expect(T12_MESSAGES.waterCycle[l].steps).toHaveLength(6);
    }
  });

  it('safety texts are in the review pack for every language', () => {
    for (const it of T12_REVIEW) for (const l of LANGS) expect(it.get(l), `${it.what} ${l}`).toBeTruthy();
  });
});

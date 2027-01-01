import { describe, expect, it } from 'vitest';
import type { Locale } from '../locales';
import { alternates } from '../twins';
import { faqFor, FAQS } from '../../lib/faqs';
import { simpleRoutes } from '../../lib/simpleRoutes';
import { STATIC_ROUTES } from '../../lib/allRoutes';
import { astroCalendar, calendarFile, CAL_TYPES } from '../../lib/astroCalendar';
import { T13_CARDS, T13_FAQS, T13_NAV, T13_TWINS } from './t13';
import { T13_MESSAGES, T13_PAGES } from './t13Pages';
import { T13_ROUTES } from './t13Routes';
import { T13_REVIEW } from './t13Review';
import { COMMON_MESSAGES } from '../messages/common';

const LANGS = ['es', 'pt', 'de', 'fr'] as const;
const ALL = Object.values(T13_MESSAGES) as unknown as Record<Locale, Record<string, unknown>>[];

describe('translation batch t13', () => {
  it('every translated page has a route, a search entry, a menu label, a home card and questions', () => {
    const paths = new Set(simpleRoutes().map((r) => r.path));
    const routed = new Set(T13_ROUTES.map(([p]) => `/${p}`));
    for (const t of T13_TWINS)
      for (const l of LANGS) {
        const p = t[l]!;
        expect(p, `${t.en} ${l}`).toMatch(new RegExp(`^/${l}/[a-z0-9]+(-[a-z0-9]+)*$`));
        expect(paths.has(p), `${p} in simpleRoutes`).toBe(true);
        expect(routed.has(p), `${p} routed`).toBe(true);
        expect(T13_NAV[l][p], `${p} menu`).toBeTruthy();
        expect(alternates(p)).toEqual(t);
        expect(faqFor(p).length, `${p} FAQ`).toBe(faqFor(t.en).length);
      }
    for (const l of LANGS) expect(T13_CARDS[l].map((c) => c.to)).toEqual(T13_TWINS.map((t) => t[l]));
    for (const p of Object.keys(T13_FAQS)) expect(FAQS[p]).toBe(T13_FAQS[p]);
  });

  it('My places is noindex in every language, the calendar is not', () => {
    for (const t of T13_TWINS)
      for (const l of ['en', ...LANGS] as const) {
        const r = STATIC_ROUTES.find((x) => x.path === t[l]);
        expect(r, t[l]).toBeTruthy();
        expect(!!r!.noindex, `${t[l]} noindex`).toBe(t.en === '/my-places');
      }
  });

  it('message paths match the twins table; titles and descriptions fit', () => {
    for (const [msgs] of T13_PAGES) {
      const t = T13_TWINS.find((x) => x.en === msgs.en.path)!;
      for (const l of LANGS) {
        expect(msgs[l].path).toBe(t[l]);
        expect(msgs[l].metaTitle.length, `${msgs[l].path} title`).toBeLessThanOrEqual(65);
        expect(msgs[l].description.length, `${msgs[l].path} description`).toBeGreaterThanOrEqual(70);
        expect(msgs[l].description.length, `${msgs[l].path} description`).toBeLessThanOrEqual(165);
      }
    }
  });

  it('no English left in the translations, including sentences built from values', () => {
    const left: string[] = [];
    const walk = (en: unknown, other: unknown, key: string) => {
      if (typeof en === 'string' && typeof other === 'string') {
        if (en.length > 20 && en === other) left.push(key);
      } else if (typeof en === 'function' && typeof other === 'function') {
        // Link-building messages take the link function first.
        const args = /^(how[23]|about2)$/.test(key.split('.').pop()!)
          ? [(_: string, t: string) => t, '7', 8, 9, 10]
          : ['7', '8', (x: unknown) => String(x), null, '11'];
        const a = (en as (...x: unknown[]) => unknown)(...args);
        const b = (other as (...x: unknown[]) => unknown)(...args);
        if (typeof a === 'string' && a === b && a.length > 20) left.push(`${key}()`);
      } else if (en && typeof en === 'object' && other && typeof other === 'object') {
        for (const k of Object.keys(en)) walk((en as Record<string, unknown>)[k], (other as Record<string, unknown>)[k], `${key}.${k}`);
      }
    };
    for (const m of ALL) for (const l of LANGS) walk(m.en, m[l], `${String(m.en.path)} ${l}`);
    expect(left).toEqual([]);
    for (const l of LANGS) expect(COMMON_MESSAGES[l].picker.seeAll).not.toMatch(/ingl|Englisch|anglais/);
  });

  it('the calendar reads in each language, and English is unchanged', () => {
    const enEv = astroCalendar(2027, 'Europe/London');
    expect(enEv.some((e) => e.title === 'March equinox')).toBe(true);
    expect(enEv.some((e) => /^Full Moon: Wolf Moon/.test(e.title))).toBe(true);
    expect(enEv.some((e) => e.title === 'Perseids meteor shower peaks')).toBe(true);
    expect(enEv.find((e) => e.type === 'eclipse' && /solar/.test(e.title))!.detail).toMatch(
      /^Time of greatest eclipse\. Of the \d+ big cities/,
    );
    const es = astroCalendar(2027, 'Europe/Madrid', CAL_TYPES, { locale: 'es' });
    expect(es.some((e) => e.title === 'Equinoccio de marzo')).toBe(true);
    expect(es.some((e) => /^Luna llena: Luna del Lobo/.test(e.title))).toBe(true);
    expect(es.some((e) => e.title === 'Lluvia de estrellas: máximo de las Perseidas')).toBe(true);
    expect(es.some((e) => e.title === 'Eclipse total de Sol')).toBe(true);
    const de = astroCalendar(2027, 'Europe/Berlin', CAL_TYPES, { locale: 'de' });
    expect(de.some((e) => e.title === 'Totale Sonnenfinsternis')).toBe(true);
    expect(de.find((e) => e.title.startsWith('Vollmond'))!.detail).toMatch(/^\d{3}\.\d{3} km von der Erde entfernt/);
    const fr = astroCalendar(2027, 'Europe/Paris', CAL_TYPES, { locale: 'fr' });
    expect(fr.some((e) => e.title === 'Étoiles filantes : maximum des Perséides')).toBe(true);
    // Same IDs in every language, so a calendar file from any language updates the same entries.
    expect(es.map((e) => e.id).sort()).toEqual(
      astroCalendar(2027, 'Europe/Madrid')
        .map((e) => e.id)
        .sort(),
    );
    const pt = astroCalendar(2027, 'America/Sao_Paulo', ['eclipse'], { locale: 'pt' });
    const ics = calendarFile(pt, new Date('2027-01-01T00:00Z'), 'Calendário astronômico 2027', 'pt');
    expect(ics).toContain('/pt/eclipses/2027-08-02');
    expect(ics).toContain('Mais informações:');
    for (const l of LANGS)
      for (const e of astroCalendar(2027, 'UTC', ['moon', 'eclipse', 'meteors', 'seasons', 'planets'], { locale: l, whereSeen: false }))
        expect(e.title + e.detail, l).not.toMatch(/undefined|\bthe\b/);
    for (const e of fr) expect(e.title + e.detail).not.toMatch(/undefined| the | in the /);
  }, 60_000);

  it('safety texts are in the review pack for every language', () => {
    for (const it of T13_REVIEW) for (const l of LANGS) expect(it.get(l), `${it.what} ${l}`).toBeTruthy();
  });
});

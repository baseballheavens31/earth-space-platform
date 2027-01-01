import { describe, expect, it } from 'vitest';
import { LOCALE_LIST, localeOfPath, type Locale } from '../locales';
import { alternates } from '../twins';
import { simpleRoutes } from '../../lib/simpleRoutes';
import { T07_TWINS } from './t07';
import { T07_MESSAGES } from './t07.meta';
import { T07_ROUTES } from './t07.routes';
import { T07_DATA_MESSAGES } from './T07Data';
import { atTime, dirWord, listOf, longDate } from './t07Format';
import { constellationLabel } from './t07Sky';

const OTHERS = ['es', 'pt', 'de', 'fr'] as const;

describe('translation batch t07', () => {
  it('addresses in the twin table match each page’s messages, and every one is routed and prerendered', () => {
    const routes = new Set(T07_ROUTES.map(([p]) => `/${p}`));
    const meta = new Set(simpleRoutes().map((r) => r.path));
    for (const msgs of Object.values(T07_MESSAGES)) {
      const twin = T07_TWINS.find((t) => t.en === msgs.en.path);
      expect(twin, msgs.en.path).toBeTruthy();
      for (const l of LOCALE_LIST) {
        expect(twin![l]).toBe(msgs[l].path);
        expect(localeOfPath(msgs[l].path)).toBe(l);
        if (l !== 'en') {
          expect(routes.has(msgs[l].path), msgs[l].path).toBe(true);
          expect(meta.has(msgs[l].path), msgs[l].path).toBe(true);
        }
      }
      expect(Object.keys(alternates(msgs.es.path)).sort()).toEqual(['de', 'en', 'es', 'fr', 'pt']);
    }
  });

  it('addresses are lowercase, hyphenated and without accents', () => {
    for (const t of T07_TWINS) for (const l of OTHERS) expect(t[l]).toMatch(/^\/(es|pt|de|fr)\/[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('titles and descriptions fit a search result', () => {
    const bad: string[] = [];
    for (const msgs of Object.values(T07_MESSAGES))
      for (const l of OTHERS) {
        const m = msgs[l];
        if (m.metaTitle.length > 65) bad.push(`${m.path}: title ${m.metaTitle.length}`);
        if (m.description.length < 70 || m.description.length > 165) bad.push(`${m.path}: description ${m.description.length}`);
      }
    expect(bad).toEqual([]);
  });

  it('no English left in the translations, in plain strings or in sentences built from values', () => {
    const leftovers: string[] = [];
    const sample = [0, 1, 2, 3, 7, 12, 'X', 'Y'];
    const walk = (en: unknown, other: unknown, key: string, loc: Locale) => {
      if (typeof en === 'string' && typeof other === 'string') {
        if (en.length > 20 && en === other) leftovers.push(`${loc}.${key}`);
      } else if (typeof en === 'function' && typeof other === 'function') {
        try {
          const args = sample.slice(0, en.length).map((v, i) => (typeof v === 'number' && i > 0 ? String(v) : v));
          const a = (en as (...x: unknown[]) => unknown)(...args);
          const b = (other as (...x: unknown[]) => unknown)(...args);
          if (typeof a === 'string' && a.length > 20 && a === b) leftovers.push(`${loc}.${key}()`);
        } catch {
          /* functions that need structured values are checked below */
        }
      } else if (en && typeof en === 'object' && other && typeof other === 'object') {
        for (const k of Object.keys(en))
          walk((en as Record<string, unknown>)[k], (other as Record<string, unknown>)[k], `${key}.${k}`, loc);
      }
    };
    for (const [name, msgs] of Object.entries(T07_MESSAGES)) for (const l of OTHERS) walk(msgs.en, msgs[l], name, l);
    for (const l of OTHERS) walk(T07_DATA_MESSAGES.en, T07_DATA_MESSAGES[l], 'data', l);
    expect(leftovers).toEqual([]);
  });

  it('every translated page has its FAQ, and the keyed lists are complete', () => {
    for (const msgs of Object.values(T07_MESSAGES))
      for (const l of OTHERS) {
        expect(msgs[l].faq.length, `${msgs[l].path} FAQ`).toBeGreaterThan(0);
        expect(msgs[l].faq.length).toBe(msgs.en.faq.length);
      }
    const ns = T07_MESSAGES.nearestStars;
    for (const l of OTHERS) expect(Object.keys(ns[l].kinds).length).toBe(27);
  });

  it('computed sentences agree with their values', () => {
    const mb = T07_MESSAGES.moonBirthday;
    expect(mb.es.around({ days: -1, kind: 'new', date: 'A' }, { days: 0.2, kind: 'full', date: 'B' })).toBe(
      'Esta fecha cae 1 día después de la luna nueva del A y el mismo día de la luna llena del B.',
    );
    expect(mb.de.around({ days: -3, kind: 'full', date: 'A' }, { days: 12, kind: 'new', date: 'B' })).toBe(
      'Das Datum fällt 3 Tage nach dem Vollmond vom A und 12 Tage vor dem Neumond vom B.',
    );
    expect(mb.fr.since(1, '1')).toBe('Depuis, il y a eu environ 1 pleine lune.');
    const pe = T07_MESSAGES.pastEclipses;
    expect(pe.es.spoken(249)).toBe('4 minutos y 9 segundos');
    expect(pe.de.spoken(3600)).toBe('1 Stunde');
    expect(pe.en.spoken(249)).toBe('4 minutes 9 seconds');
    expect(pe.pt.solarTimes(null, { time: '7:10', alt: 3 }, '8:00')).toBe(
      'O Sol nasceu já eclipsado, máximo às 7:10, com o Sol a 3° de altura, fim às 8:00.',
    );
    expect(pe.fr.heading(1, 2, 'Paris', 1950)).toBe('Paris : 1 éclipse de Soleil et 2 éclipses de Lune depuis 1950');
    expect(atTime('1:05', 'es')).toBe('a la 1:05');
    expect(atTime('13:05', 'pt')).toBe('às 13:05');
    expect(dirWord(90, 'pt')).toBe('leste');
    expect(listOf(['a', 'b', 'c'], 'es')).toBe('a, b y c');
    expect(longDate(new Date(Date.UTC(2000, 2, 1, 12)), 'fr', 'UTC')).toBe('1er mars 2000');
    expect(constellationLabel('Sagittarius', 'de')).toBe('Schütze');
    expect(constellationLabel('Sgr', 'en')).toBe('Sagittarius');
    const ns = T07_MESSAGES.nearestStars;
    expect(ns.fr.best('avril', null)).toBe('oui, au mieux les soirs d’avril');
    expect(ns.es.summary('Madrid', 1, 'Sirio', 26, null)).toBe(
      'Desde Madrid puedes ver 1 de ellos sin telescopio: Sirio. Los otros 26 son demasiado débiles para el ojo; casi todos son enanas rojas.',
    );
    const oz = T07_MESSAGES.ozone;
    expect(oz.es.rankHeading(2025, 1, 46)).toBe('2025: el mayor agujero de ozono en 46 años de registros');
    expect(oz.fr.rankHeading(2025, 5, 46)).toBe('2025 : le 5e plus grand trou d’ozone en 46 ans de mesures');
  });
});

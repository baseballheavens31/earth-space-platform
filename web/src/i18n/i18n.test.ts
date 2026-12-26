import { describe, expect, it } from 'vitest';
import { STATIC_ROUTES as BASE_ROUTES, documentTitle } from '../lib/routeMeta';
import { eclipseRoutes } from '../lib/eclipseRoutes';
import { LOCALE_LIST, LOCALES, localeOfPath, type Locale } from './locales';
import { alternates, TWINS } from './twins';
import { COMMON_MESSAGES } from './messages/common';
import { ECLIPSE_MESSAGES } from './messages/eclipse';
import { WIDGET_MESSAGES } from './messages/widgets';
import { METEOR_MESSAGES } from './messages/meteors';
import { SUN_MESSAGES } from './messages/sun';
import { MOON_CALENDAR_MESSAGES } from './messages/moonCalendar';
import { formats } from './format';

const from = new Date('2026-12-26T00:00:00Z');
const ROUTES = [...BASE_ROUTES, ...LOCALE_LIST.flatMap((l) => eclipseRoutes(from, 5, l))];
const PATHS = new Set(ROUTES.map((r) => r.path));

describe('translated pages', () => {
  it('every listed translation is a real, prerendered page', () => {
    const missing = TWINS.flatMap((t) => Object.values(t)).filter((p) => !PATHS.has(p));
    expect(missing).toEqual([]);
  });

  it('language versions point at each other both ways', () => {
    const broken: string[] = [];
    for (const r of ROUTES) {
      const alt = alternates(r.path);
      for (const p of Object.values(alt)) {
        if (JSON.stringify(alternates(p!)) !== JSON.stringify(alt)) broken.push(`${r.path} -> ${p}`);
        if (!PATHS.has(p!)) broken.push(`${r.path} -> ${p} (not prerendered)`);
      }
    }
    expect(broken).toEqual([]);
  });

  it('each eclipse page exists in every language', () => {
    const en = eclipseRoutes(from, 5, 'en').map((r) => r.path);
    for (const p of en) {
      const alt = alternates(p);
      expect(Object.keys(alt).sort()).toEqual(['de', 'en', 'es', 'fr', 'pt']);
    }
  });

  it('translated pages carry their language and fit in a search result', () => {
    const bad: string[] = [];
    for (const r of ROUTES) {
      const loc = localeOfPath(r.path);
      if (loc !== 'en' && r.lang !== loc) bad.push(`${r.path}: lang ${r.lang}`);
      if (loc === 'en') continue;
      if (r.title.length > 65) bad.push(`${r.path}: title ${r.title.length}`);
      if (r.description.length < 70 || r.description.length > 165) bad.push(`${r.path}: description ${r.description.length}`);
      expect(documentTitle(r.title).length).toBeGreaterThan(0);
    }
    expect(bad).toEqual([]);
  });

  it('translations are not English text left untranslated', () => {
    // Every Spanish or Portuguese string longer than a few words must differ from the English one.
    const leftovers: string[] = [];
    // Proper names that readers in every language see in English.
    const NAMES = new Set(['International Meteor Organization']);
    const walk = (en: unknown, other: unknown, key: string, loc: Locale) => {
      if (typeof en === 'string' && typeof other === 'string') {
        if (en.length > 20 && en === other && !NAMES.has(en)) leftovers.push(`${loc}.${key}`);
      } else if (en && typeof en === 'object' && other && typeof other === 'object') {
        for (const k of Object.keys(en)) walk((en as Record<string, unknown>)[k], (other as Record<string, unknown>)[k], `${key}.${k}`, loc);
      }
    };
    for (const loc of ['es', 'pt', 'de', 'fr'] as const) {
      walk(COMMON_MESSAGES.en, COMMON_MESSAGES[loc], 'common', loc);
      walk(ECLIPSE_MESSAGES.en, ECLIPSE_MESSAGES[loc], 'eclipse', loc);
      walk(WIDGET_MESSAGES.en, WIDGET_MESSAGES[loc], 'widgets', loc);
      walk(METEOR_MESSAGES.en, METEOR_MESSAGES[loc], 'meteors', loc);
      walk(SUN_MESSAGES.en, SUN_MESSAGES[loc], 'sun', loc);
      walk(MOON_CALENDAR_MESSAGES.en, MOON_CALENDAR_MESSAGES[loc], 'moonCalendar', loc);
      expect(Object.keys(METEOR_MESSAGES[loc].parents)).toHaveLength(9);
      expect(Object.keys(WIDGET_MESSAGES[loc].showers)).toHaveLength(10);
      expect(Object.keys(WIDGET_MESSAGES[loc].phases)).toEqual(Object.keys(WIDGET_MESSAGES.en.phases));
      // Function messages: compare their output for sample arguments.
      const sample = (m: typeof ECLIPSE_MESSAGES.en) => [m.fromPlace('X'), m.localTimes('1', '2', '3', '4'), m.notVisible('X'), m.mapCentral(true)];
      sample(ECLIPSE_MESSAGES[loc]).forEach((s, i) => {
        if (s === sample(ECLIPSE_MESSAGES.en)[i]) leftovers.push(`${loc}.eclipse fn ${i}`);
      });
    }
    expect(leftovers).toEqual([]);
  });

  it('formats dates, times and numbers in each language', () => {
    const d = new Date('2027-02-06T15:59:00Z');
    expect(formats('en').utcDate(d)).toMatch(/^Saturday,? 6 February 2027$/);
    expect(formats('es').utcDate(d)).toBe('Sábado, 6 de febrero de 2027');
    expect(formats('pt').utcDate(d)).toBe('Sábado, 6 de fevereiro de 2027');
    expect(formats('es').time(d, 'America/Argentina/Buenos_Aires')).toBe('12:59');
    expect(formats('pt').time(d, 'America/Sao_Paulo')).toBe('12:59');
    expect(formats('en').time(d, 'America/New_York')).toBe('10:59 AM');
    expect(formats('pt').int(1234)).toBe('1.234');
    expect(formats('es').pct(0.82)).toMatch(/^82\s?%$/);
    expect(formats('de').utcDate(d)).toBe('Samstag, 6. Februar 2027');
    expect(formats('fr').utcDate(new Date('2027-03-01T12:00:00Z'))).toBe('Lundi 1er mars 2027');
    expect(formats('fr').utcDate(d)).toBe('Samedi 6 février 2027');
    expect(formats('de').time(d, 'Europe/Berlin')).toBe('16:59');
    expect(formats('fr').time(d, 'Europe/Paris')).toBe('16:59');
    expect(eclipseRoutes(from, 5, 'fr').some((r) => r.title.startsWith('Éclipse solaire annulaire du 6 février 2027'))).toBe(true);
    expect(eclipseRoutes(from, 5, 'de').some((r) => r.path === '/de/finsternisse/2027-08-02' && r.title.startsWith('Totale Sonnenfinsternis am 2. August 2027'))).toBe(true);
  });

  it('every translated fixed page has a menu label in its language', () => {
    const missing = TWINS.flatMap((t) => (['es', 'pt', 'de', 'fr'] as const).filter((l) => t[l] && !COMMON_MESSAGES[l].chrome.nav[t[l]!]).map((l) => t[l]));
    expect(missing).toEqual([]);
  });

  it('each language home lists every page in that language', async () => {
    const { HUB_MESSAGES } = await import('./messages/hub');
    for (const l of ['pt', 'de', 'fr'] as const) {
      const listed = HUB_MESSAGES[l].pages.map((p) => p.to).sort();
      const all = Object.keys(COMMON_MESSAGES[l].chrome.nav).filter((p) => p !== LOCALES[l].prefix).sort();
      expect(listed).toEqual(all);
    }
  });

  it('translates USGS place descriptions', async () => {
    const { QUAKE_MESSAGES, quakePlace } = await import('./messages/quakes');
    expect(quakePlace('12 km SSW of Ojai, CA', QUAKE_MESSAGES.de)).toBe('12 km SSW von Ojai, CA');
    expect(quakePlace('5 km ENE of Lima, Peru', QUAKE_MESSAGES.pt)).toBe('a 5 km LNL de Lima, Peru');
    expect(quakePlace('30 km W of Nice, France', QUAKE_MESSAGES.fr)).toBe('à 30 km O de Nice, France');
    expect(quakePlace('Fiji region', QUAKE_MESSAGES.fr)).toBe('Fiji region');
  });

  it('every language has its address prefix and tags', () => {
    expect(LOCALES.pt.hreflang).toEqual(['pt-BR', 'pt']);
    expect(localeOfPath('/pt/eclipses/2027-02-06')).toBe('pt');
    expect(localeOfPath('/espresso')).toBe('en');
  });
});

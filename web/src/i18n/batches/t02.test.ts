import { describe, expect, it } from 'vitest';
import { CLOUDS } from '../../lib/batch9';
import { COSMIC_EVENTS } from '../../lib/batch4';
import { turningPoints } from '../../lib/dayNight';
import { COMFORT_BANDS } from '../../lib/dewCalc';
import { cometBrightnessWords } from '@esi/core/comets';
import data from '../../data/dark-sky-places.json';
import catalog from '../../data/messier.json';
import { simpleRoutes } from '../../lib/simpleRoutes';
import { alternates } from '../twins';
import { COMMON_MESSAGES } from '../messages/common';
import { agoAfterVerb, agoIn, calendarIn } from '../messages/cosmicTimeline';
import { DARK_SKY_COUNTRIES } from '../messages/darkSky';
import { quakePlaceEs } from '../messages/feltIt';
import { T02_HUB, T02_NAV, T02_TWINS } from './t02';
import { T02_MESSAGES } from './t02Meta';
import { T02_ROUTES } from './t02Routes';
import { conIn } from './t02Shared';

const LANGS = ['es', 'pt', 'de', 'fr'] as const;

describe('translation batch t02', () => {
  it('every page is listed, routed, prerendered and in the menu in all four languages', () => {
    const routes = new Set(simpleRoutes().map((r) => r.path));
    const app = new Set(T02_ROUTES.map(([p]) => `/${p}`));
    for (const t of T02_TWINS)
      for (const l of LANGS) {
        const p = t[l]!;
        expect(routes.has(p), p).toBe(true);
        expect(app.has(p), p).toBe(true);
        expect(COMMON_MESSAGES[l].chrome.nav[p], p).toBeTruthy();
        expect(T02_HUB[l].some((h) => h.to === p), p).toBe(true);
        expect(T02_NAV[l][p], p).toBeTruthy();
        expect(alternates(p).en).toBe(t.en);
      }
  });

  it('message paths match the twins table, and every language has its FAQ', () => {
    for (const msgs of Object.values(T02_MESSAGES)) {
      const twin = T02_TWINS.find((t) => t.en === msgs.en.path)!;
      expect(twin, msgs.en.path).toBeTruthy();
      for (const l of LANGS) {
        expect(msgs[l].path).toBe(twin[l]);
        expect((msgs[l] as { faq: unknown[] }).faq.length, `${l} ${msgs.en.path}`).toBeGreaterThan(0);
      }
    }
  });

  it('no English left in translated strings', () => {
    const leftovers: string[] = [];
    const OK = new Set(['NOAA Coral Reef Watch', 'NASA/JPL Small-Body Database']);
    const walk = (en: unknown, other: unknown, key: string) => {
      if (typeof en === 'string' && typeof other === 'string') {
        if (en.length > 20 && en === other && !OK.has(en)) leftovers.push(key);
      } else if (typeof en === 'function' && typeof other === 'function') {
        const a = ['X', 'Y', 'Z', 'W'];
        try {
          const out = (en as (...x: unknown[]) => unknown)(...a);
          if (typeof out === 'string' && out.length > 20 && out === (other as (...x: unknown[]) => unknown)(...a)) leftovers.push(`${key}()`);
        } catch {
          // Functions that need real arguments are checked by the page tests.
        }
      } else if (en && typeof en === 'object' && other && typeof other === 'object') {
        for (const k of Object.keys(en)) walk((en as Record<string, unknown>)[k], (other as Record<string, unknown>)[k], `${key}.${k}`);
      }
    };
    for (const [name, msgs] of Object.entries(T02_MESSAGES)) for (const l of LANGS) walk(msgs.en, msgs[l], `${l}.${name}`);
    expect(leftovers).toEqual([]);
  });

  it('data the pages show has words in every language', () => {
    const types = [...new Set((catalog as { objects: { type: string }[] }).objects.map((o) => o.type))];
    const countries = new Set((data as { places: (string | number)[][] }).places.flatMap((p) => String(p[2]).split(', ')));
    const brightness = [null, 3, 5, 8, 11, 14].map((m) => cometBrightnessWords(m));
    for (const l of LANGS) {
      const M = T02_MESSAGES;
      const m = <K extends keyof typeof M>(k: K): (typeof M)[K]['en'] => M[k][l];
      for (const c of CLOUDS) expect(m('cloudTypes').clouds[c.id], `${l} ${c.id}`).toBeTruthy();
      for (const e of COSMIC_EVENTS) expect(m('cosmic').events[e.label], `${l} ${e.label}`).toBeTruthy();
      for (const s of turningPoints(2027)) expect(m('dayNight').seasons[s.label], `${l} ${s.label}`).toBeTruthy();
      for (const b of COMFORT_BANDS) expect(m('dewPoint').comfort[b.label], `${l} ${b.label}`).toBeTruthy();
      for (const t of types) expect(m('deepSky').types[t], `${l} ${t}`).toBeTruthy();
      for (const w of brightness) expect(m('comets').brightness[w], `${l} ${w}`).toBeTruthy();
      expect(m('feltIt').mmi).toHaveLength(10);
      expect(m('coral').levels).toHaveLength(8);
      for (const o of (catalog as { objects: { m: number; name: string | null }[] }).objects)
        if (o.name) expect(m('deepSky').names[o.m], `${l} M${o.m}`).toBeTruthy();
    }
    for (const c of countries) expect(c === 'Channel Islands' || !!DARK_SKY_COUNTRIES[c], c).toBe(true);
  });

  it('words dates and amounts in each language', () => {
    expect(agoIn('es', 66e6)).toBe('hace 66 millones de años');
    expect(agoIn('es', 13.8e9)).toBe('hace 13.800 millones de años');
    expect(agoIn('pt', 13.8e9)).toBe('há 13,8 bilhões de anos');
    expect(agoIn('pt', 1.5e6)).toBe('há 1,5 milhão de anos');
    expect(agoIn('de', 66e6)).toBe('vor 66 Millionen Jahren');
    expect(agoIn('de', 5200)).toBe('vor 5.200 Jahren');
    expect(agoIn('fr', 1e6)).toBe('il y a 1 million d’années');
    expect(agoAfterVerb('de', 66e6)).toBe('vor 66 Millionen Jahren');
    expect(agoAfterVerb('es', 66e6)).toBe('66 millones de años atrás');
    const d = new Date(Date.UTC(2026, 11, 31, 23, 52));
    expect(calendarIn('de', d, 480)).toBe('31. Dezember um 23:52 Uhr');
    expect(calendarIn('fr', d, 12)).toBe('31 décembre, 12 secondes avant minuit');
    expect(calendarIn('fr', d, 0.5)).toBe('31 décembre, 0,5 seconde avant minuit');
    expect(calendarIn('es', d, 1)).toBe('31 de diciembre, a 1 segundo de la medianoche');
    expect(calendarIn('fr', new Date(Date.UTC(2026, 8, 1)), 1e7)).toBe('1er septembre');
    expect(quakePlaceEs('12 km SSW of Ojai, CA')).toBe('a 12 km al SSO de Ojai, CA');
    expect(conIn('Ursa Major', 'es')).toBe('Osa Mayor');
    expect(conIn('Bootes', 'de')).toBe('Bärenhüter');
    expect(conIn('Se2', 'fr')).toBe('Serpent');
  });
});

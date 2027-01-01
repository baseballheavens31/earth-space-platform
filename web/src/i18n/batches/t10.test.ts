import { describe, expect, it } from 'vitest';
import { STATIC_ROUTES } from '../../lib/allRoutes';
import { faqFor } from '../../lib/faqs';
import { BREAKUPS, ESA_SIZES, LIFETIMES } from '../../lib/spaceJunk';
import { alternates } from '../twins';
import { COMMON_MESSAGES } from '../messages/common';
import { frDe, dirIn } from '../messages/t10Shared';
import { SKY_TONIGHT_MESSAGES } from '../messages/skyTonight';
import { SKY_CHART_MESSAGES } from '../messages/skyChart';
import { STARGAZING_MESSAGES } from '../messages/stargazing';
import { SUN_PATH_MESSAGES } from '../messages/sunPath';
import { SOLAR_CYCLE_MESSAGES } from '../messages/solarCycle';
import { STARLINK_MESSAGES } from '../messages/starlink';
import { SPACE_JUNK_MESSAGES } from '../messages/spaceJunk';
import { SPACECRAFT_MESSAGES } from '../messages/spacecraft';
import { VOYAGER_INSTRUMENTS } from '../../lib/spacecraftView';
import { T10_ALIASES, T10_HUB } from './t10';
import { T10_PAGES } from './t10Messages';

const LANGS = ['es', 'pt', 'de', 'fr'] as const;
const ALL = {
  skyTonight: SKY_TONIGHT_MESSAGES,
  skyChart: SKY_CHART_MESSAGES,
  stargazing: STARGAZING_MESSAGES,
  sunPath: SUN_PATH_MESSAGES,
  solarCycle: SOLAR_CYCLE_MESSAGES,
  starlink: STARLINK_MESSAGES,
  spaceJunk: SPACE_JUNK_MESSAGES,
  spacecraft: SPACECRAFT_MESSAGES,
} as Record<string, Record<string, unknown>>;

// Sample arguments for message functions: strings, numbers and booleans in turn.
const ARGS: unknown[] = ['Lima', 3, 'X', 'Y', 'Z', 'W'];

describe('batch t10 translations', () => {
  it('leaves no English text and no English sentence from a function', () => {
    const left: string[] = [];
    const walk = (en: unknown, other: unknown, key: string) => {
      if (typeof en === 'string' && typeof other === 'string') {
        if (en.length > 20 && en === other) left.push(key);
      } else if (typeof en === 'function' && typeof other === 'function') {
        const a = (en as (...x: unknown[]) => unknown)(...ARGS);
        const b = (other as (...x: unknown[]) => unknown)(...ARGS);
        if (typeof a === 'string' && a.length > 20 && a === b) left.push(`${key}()`);
      } else if (en && typeof en === 'object' && other && typeof other === 'object') {
        for (const k of Object.keys(en)) walk((en as Record<string, unknown>)[k], (other as Record<string, unknown>)[k], `${key}.${k}`);
      }
    };
    for (const [name, msgs] of Object.entries(ALL)) for (const l of LANGS) walk(msgs.en, msgs[l], `${l}.${name}`);
    expect(left).toEqual([]);
  });

  it('every translated page is prerendered, linked both ways, in the menu and on its home page', () => {
    const paths = new Set(STATIC_ROUTES.map((r) => r.path));
    for (const msgs of T10_PAGES)
      for (const l of LANGS) {
        expect(paths.has(msgs[l].path), msgs[l].path).toBe(true);
        expect(alternates(msgs[l].path).en).toBe(msgs.en.path);
        expect(alternates(msgs.en.path)[l]).toBe(msgs[l].path);
        expect(COMMON_MESSAGES[l].chrome.nav[msgs[l].path], msgs[l].path).toBeTruthy();
        expect(T10_HUB[l].some((h) => h.to === msgs[l].path)).toBe(true);
        expect(T10_ALIASES).toContainEqual([msgs[l].path.slice(1), msgs.en.path.slice(1)]);
        expect(msgs[l].path).toMatch(/^\/(es|pt|de|fr)\/[a-z0-9-]+$/);
      }
  });

  it('gives every translated page its own questions, with links to real pages', () => {
    const paths = new Set(STATIC_ROUTES.map((r) => r.path));
    for (const msgs of T10_PAGES)
      for (const l of LANGS) {
        const faqs = faqFor(msgs[l].path);
        expect(faqs.length, msgs[l].path).toBe(faqFor(msgs.en.path).length);
        for (const f of faqs)
          for (const [, href] of f.a.matchAll(/\]\((\/[^)]*)\)/g)) expect(paths.has(href!) || href === '/iss-tracker', href).toBe(true);
      }
  });

  it('translates every row of the space junk tables', () => {
    for (const l of LANGS) {
      expect(SPACE_JUNK_MESSAGES[l].sizes).toHaveLength(ESA_SIZES.length);
      expect(SPACE_JUNK_MESSAGES[l].lifetimes).toHaveLength(LIFETIMES.length);
      expect(SPACE_JUNK_MESSAGES[l].breakups).toHaveLength(BREAKUPS.length);
      for (const i of VOYAGER_INSTRUMENTS) expect(SPACECRAFT_MESSAGES[l].instrNames[i.name], `${l} ${i.name}`).toBeTruthy();
      for (const i of VOYAGER_INSTRUMENTS)
        for (const v of [i.v1, i.v2]) expect(v, 'instrument states must stay in the three worded forms').toMatch(/^(On|Off to save power, ([A-Z][a-z]{2} )?\d{4}|Off, failed \d{4})$/);
      expect(Object.keys(SPACECRAFT_MESSAGES[l].blurbs)).toHaveLength(16);
    }
  });

  it('words directions and place names with the right grammar', () => {
    expect(dirIn(90, 'fr')).toBe('à l’est');
    expect(dirIn(0, 'fr')).toBe('au nord');
    expect(dirIn(270, 'de')).toBe('im Westen');
    expect(dirIn(45, 'es')).toBe('al noreste');
    expect(dirIn(90, 'pt')).toBe('ao leste');
    expect(dirIn(135, 'en')).toBe('in the south-east');
    expect(frDe('Amsterdam')).toBe('d’Amsterdam');
    expect(frDe('Paris')).toBe('de Paris');
    expect(STARLINK_MESSAGES.fr.passesHeading('Oslo')).toBe('Au-dessus d’Oslo dans les deux prochains jours');
    expect(SKY_TONIGHT_MESSAGES.es.riseSet('21:00', null)).toBe('Hoy sale a las 21:00 y no se pone.');
    expect(SKY_TONIGHT_MESSAGES.en.riseSet('9:00 PM', null)).toBe('Today it rises at 9:00 PM and sets at none.');
    expect(STARLINK_MESSAGES.de.train(1, 'im Westen', 40, 'im Süden', '19:42', 'im Osten')).toBe(
      'Ein Satellit: taucht im Westen auf, steht am höchsten mit 40° im Süden und ist gegen 19:42 im Osten verschwunden.',
    );
  });
});

import { describe, expect, it } from 'vitest';
import { formats } from '../format';
import { alternates } from '../twins';
import { COMMON_MESSAGES } from '../messages/common';
import { T11_HOME, T11_NAV, T11_TWINS } from './t11';
import { T11_MESSAGES } from './t11Routes';
import { plateIn } from '../messages/plates';
import { uvBand } from '../messages/uvIndex';

const LANGS = ['es', 'pt', 'de', 'fr'] as const;

describe('translation batch t11', () => {
  it('has all four languages for every page, each with a menu label and a home page entry', () => {
    for (const t of T11_TWINS)
      for (const l of LANGS) {
        expect(t[l], `${t.en} ${l}`).toMatch(/^\/(es|pt|de|fr)\/[a-z0-9-]+$/);
        expect(T11_NAV[l][t[l]!], `${t[l]} menu`).toBeTruthy();
        expect(COMMON_MESSAGES[l].chrome.nav[t[l]!]).toBe(T11_NAV[l][t[l]!]);
        expect(T11_HOME[l].some((h) => h.to === t[l])).toBe(true);
        expect(Object.keys(alternates(t[l]!)).sort()).toEqual(['de', 'en', 'es', 'fr', 'pt']);
      }
  });

  it('message paths match the twins table', () => {
    for (const msgs of Object.values(T11_MESSAGES)) {
      const twin = T11_TWINS.find((t) => t.en === msgs.en.path)!;
      expect(twin, msgs.en.path).toBeTruthy();
      for (const l of LANGS) expect(msgs[l].path).toBe(twin[l]);
    }
  });

  it('leaves no English text in the translations', () => {
    const leftovers: string[] = [];
    // Proper names and source titles that every language keeps as they are.
    const KEEP = /^(Hunga Tonga–Hunga Haʻapai, Tonga|Joint Australian Tsunami Warning Centre \(Bureau of Meteorology\)|National Emergency Management Agency|Santorini \(Thera\), Grecia|Eyjafjallajökull, Iceland|Source: Bird|Fuente: NOAA|Fonte: NOAA|Quelle: NOAA|Source : NOAA|Tsunamis|PHIVOLCS)/;
    const walk = (en: unknown, other: unknown, key: string) => {
      if (typeof en === 'string' && typeof other === 'string') {
        if (en.length > 20 && en === other && !KEEP.test(en)) leftovers.push(key);
      } else if (en && typeof en === 'object' && other && typeof other === 'object')
        for (const k of Object.keys(en)) walk((en as Record<string, unknown>)[k], (other as Record<string, unknown>)[k], `${key}.${k}`);
    };
    for (const [name, msgs] of Object.entries(T11_MESSAGES)) for (const l of LANGS) walk(msgs.en, msgs[l], `${l}.${name}`);
    expect(leftovers).toEqual([]);
  });

  it('words computed sentences in each language', () => {
    for (const l of LANGS) {
      const f = formats(l);
      const m = T11_MESSAGES;
      expect(m.sunToday[l].flares.count(1)).not.toMatch(/flare\b/);
      expect(m.sunToday[l].flares.levelRest('x', 'C1.0', 'y')).not.toMatch(/measured|highest/);
      expect(m.planetSunrise[l].span(30, f.num)).not.toMatch(/seconds?\b/);
      expect(m.planetSunrise[l].hours(4222.6, f.num)).not.toMatch(/Earth days/);
      expect(m.telescope[l].cards.fov[1](f.num(1.5, 1))).toContain(f.num(1.5, 1));
      expect(m.vei[l].times({ name: 'A', when: '1' }, 7, f.int(1000), { name: 'B', when: '2' }, 4)).toContain(f.int(1000));
      expect(m.plates[l].nearest(f.int(1234), 'SUB', 'PA', 'NZ', m.plates[l].speed(70, f.num))).not.toMatch(/Pacific|plates|undefined/);
      expect(m.uvIndex[l].burn(9, 15)).toContain('15');
      expect(m.uvIndex[l].bands[uvBand(11)].label).not.toBe('Extreme');
      expect(m.tsunamis[l].recentSummary(12, 2016, 1)).not.toMatch(/undefined|caused deaths/);
      expect(m.tsunamis[l].wave(3.25, f.num)).toBe(`${f.num(3.3, 1)} m`);
    }
    expect(plateIn('es', 'PA')).toBe('placa del Pacífico');
    expect(plateIn('de', 'NZ')).toBe('Nazca-Platte');
    expect(T11_MESSAGES.plates.de.nearest('120', 'SUB', 'PA', 'NZ', '7 cm')).toContain('zwischen der Pazifischen Platte und der Nazca-Platte');
    expect(plateIn('fr', 'NA')).toBe('plaque nord-américaine');
    expect(formats('de').num(3.25, 1)).toBe('3,3');
  });
});

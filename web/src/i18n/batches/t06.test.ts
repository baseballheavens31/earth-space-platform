import { describe, expect, it } from 'vitest';
import { LOCALE_LIST, type Locale } from '../locales';
import { T06_HUB, T06_NAV, T06_TWINS } from './t06';
import { T06_MESSAGES } from './t06Routes';
import { MOON_DISTANCE_MESSAGES } from '../messages/moonDistance';
import { LIGHT_TIME_MESSAGES } from '../messages/lightTime';
import { MILKY_WAY_MESSAGES } from '../messages/milkyWay';
import { MAG_DECLINATION_MESSAGES } from '../messages/magDeclination';
import { METHANE_MESSAGES } from '../messages/methane';
import { MARS_PHOTOS_MESSAGES } from '../messages/marsPhotos';
import { LIGHT_POLLUTION_MESSAGES } from '../messages/lightPollution';
import { LANDING_SITES_MESSAGES } from '../messages/landingSites';
import { MOON_MAP_MESSAGES } from '../messages/moonMap';
import { atClock, longDay } from './t06Format';

const OTHER = ['es', 'pt', 'de', 'fr'] as const;

describe('translation batch t06', () => {
  it('every listed page has a message file whose paths match the twin table', () => {
    const byEn = new Map(Object.values(T06_MESSAGES).map((m) => [m.en.path, m]));
    for (const t of T06_TWINS) {
      const m = byEn.get(t.en);
      expect(m, t.en).toBeDefined();
      for (const l of LOCALE_LIST) expect(m![l].path, `${t.en} ${l}`).toBe(t[l]);
    }
    expect(byEn.size).toBe(T06_TWINS.length);
  });

  it('titles and descriptions fit a search result', () => {
    for (const m of Object.values(T06_MESSAGES))
      for (const l of OTHER) {
        expect(m[l].metaTitle.length, `${m[l].path} title`).toBeLessThanOrEqual(65);
        expect(m[l].description.length, `${m[l].path} description`).toBeGreaterThanOrEqual(70);
        expect(m[l].description.length, `${m[l].path} description`).toBeLessThanOrEqual(165);
      }
  });

  it('no English text is left in the translations', () => {
    const leftovers: string[] = [];
    const walk = (en: unknown, other: unknown, key: string) => {
      if (typeof en === 'string' && typeof other === 'string') {
        if (en.length > 20 && en === other && !/^World Magnetic Model/.test(en)) leftovers.push(key);
      } else if (Array.isArray(en) && Array.isArray(other)) {
        en.forEach((x, i) => walk(x, other[i], `${key}.${i}`));
      } else if (en && typeof en === 'object' && other && typeof other === 'object') {
        for (const k of Object.keys(en)) walk((en as Record<string, unknown>)[k], (other as Record<string, unknown>)[k], `${key}.${k}`);
      }
    };
    for (const [name, m] of Object.entries(T06_MESSAGES)) for (const l of OTHER) walk(m.en, m[l], `${l}.${name}`);
    expect(leftovers).toEqual([]);
  });

  it('every translated page has questions in its language, a menu label and a home card', () => {
    for (const m of Object.values(T06_MESSAGES))
      for (const l of OTHER) {
        expect((m[l].faq as unknown[]).length, `${m[l].path} faq`).toBeGreaterThan(0);
        expect(T06_NAV[l][m[l].path], `${m[l].path} nav`).toBeTruthy();
        expect(T06_HUB[l].some((c) => c.to === m[l].path)).toBe(true);
      }
  });

  it('computed sentences come out in the language, with the right grammar', () => {
    const d = new Date('2027-03-01T13:05:00Z');
    const one = new Date('2027-03-01T01:05:00Z');
    expect(atClock('es', one, 'UTC')).toBe('a la 1:05');
    expect(atClock('es', d, 'UTC')).toBe('a las 13:05');
    expect(atClock('pt', d, 'UTC')).toBe('às 13:05');
    expect(longDay('fr', d, 'UTC')).toBe('1er mars 2027');
    // Light time: plural and singular units, German dative after "vor".
    expect(LIGHT_TIME_MESSAGES.es.lt(499)).toBe('8 minutos y 19 segundos');
    expect(LIGHT_TIME_MESSAGES.pt.lt(61)).toBe('1 minuto e 1 segundo');
    expect(LIGHT_TIME_MESSAGES.de.lt(4.24 * 365.25 * 86_400, true)).toBe('4,2 Jahren');
    expect(LIGHT_TIME_MESSAGES.de.lt(4.24 * 365.25 * 86_400)).toBe('4,2 Jahre');
    expect(LIGHT_TIME_MESSAGES.fr.lt(3600 * 2 + 60 * 40)).toBe('2 heures 40 minutes');
    expect(LIGHT_TIME_MESSAGES.es.dist(1.5e8, 'km')).toBe('150 millones de km');
    expect(MOON_DISTANCE_MESSAGES.de.big(384_400)).toBe('384.400 km');
    expect(MOON_DISTANCE_MESSAGES.fr.vsAverage(12_000, true)).toMatch(/^12\s000 km plus près que la moyenne\.$/);
    expect(MILKY_WAY_MESSAGES.es.hoursLong(60)).toBe('1 hora');
    expect(MILKY_WAY_MESSAGES.fr.hoursLong(150)).toBe('2,5 heures');
    expect(MILKY_WAY_MESSAGES.pt.span('23:00', '1:20')).toBe('das 23:00 à 1:20');
    expect(MAG_DECLINATION_MESSAGES.es.dir(-3.24)).toBe('3,2° al oeste');
    expect(MAG_DECLINATION_MESSAGES.de.dir(2.5)).toBe('2,5° östlich');
    expect(METHANE_MESSAGES.fr.signed(-0.4)).toBe('−0,4');
    expect(METHANE_MESSAGES.de.headline(1934.25, 2026, 5)).toBe('1.934,3 ppb (Milliardstel) im Mai 2026');
    expect(MARS_PHOTOS_MESSAGES.es.cam('Navigation camera, left')).toBe('Cámara de navegación, izquierda');
    expect(LIGHT_POLLUTION_MESSAGES.pt.away(42, 'northeast')).toBe('cerca de 40 km a nordeste');
    expect(LANDING_SITES_MESSAGES.es.mission('Apollo 11')).toBe('Apolo 11');
    expect(LANDING_SITES_MESSAGES.fr.note('Luna 9', 'x')).not.toBe('x');
    expect(MOON_MAP_MESSAGES.de.sea('Sea of Tranquility')).toBe('Meer der Ruhe');
    expect(MOON_MAP_MESSAGES.pt.phase('Waxing gibbous')).not.toBe('Waxing gibbous');
    // No function message produces "undefined" or falls back to English.
    const samples = (l: Locale) => [
      MOON_DISTANCE_MESSAGES[l].heading('perigee', d, 360_000),
      MOON_DISTANCE_MESSAGES[l].pickedMore(40, true, { kind: 'apogee', date: d, km: 405_000 }, { kind: 'perigee', date: d, km: 360_000 }),
      LIGHT_TIME_MESSAGES[l].sunNow('8'),
      MILKY_WAY_MESSAGES[l].nextLine('x', '1:00', 30, MILKY_WAY_MESSAGES[l].toward(180), '2'),
      MAG_DECLINATION_MESSAGES[l].drift(0.1, 60, 48_000),
      METHANE_MESSAGES[l].versus(2.6, 722, { year: 2025, rise: 9 }, { year: 2021, rise: 17.9 }),
      MARS_PHOTOS_MESSAGES[l].latest('Curiosity', 4000, 'x'),
      LIGHT_POLLUTION_MESSAGES[l].legend('X', true),
      LANDING_SITES_MESSAGES[l].bestTime(d),
      MOON_MAP_MESSAGES[l].best(true, 'Tycho'),
    ];
    const en = samples('en');
    for (const l of OTHER)
      samples(l).forEach((s, i) => {
        expect(s, `${l} ${i}`).not.toMatch(/undefined|NaN/);
        expect(s, `${l} ${i}`).not.toBe(en[i]);
      });
  });
});

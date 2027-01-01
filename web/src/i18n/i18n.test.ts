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
import { CITY_MESSAGES } from './messages/city';
import { LEGAL_MESSAGES } from './messages/legal';
import { formats } from './format';
import { MONTH_MESSAGES } from './messages/month';
import { monthRoutes } from '../lib/monthRoundup';
import { cityListRoute, cityRoutes, countryRoutes } from '../lib/cityRoutes';
import { legalRoutes } from '../lib/legalRoutes';
import { simpleRoutes } from '../lib/simpleRoutes';
import { ECLIPSE_2027_MESSAGES } from './messages/eclipse2027';
import { FROST_MESSAGES } from './messages/frost';
import { DST_MESSAGES } from './messages/dst';
import { POLLEN_MESSAGES } from './messages/pollen';
import { MOON_TODAY_MESSAGES } from './messages/moonToday';
import { WORLD_TIDES_MESSAGES } from './messages/worldTides';
import { WORLD_AIR_MESSAGES } from './messages/worldAir';
import { WORLD_WEATHER_MESSAGES } from './messages/worldWeather';
import { BEST_MONTH_MESSAGES } from './messages/bestMonth';
import { SNOW_CHANCE_MESSAGES } from './messages/snowChance';
import { RAINBOW_MESSAGES } from './messages/rainbow';
import { THUNDER_MESSAGES } from './messages/thunder';
import { FEELS_LIKE_MESSAGES } from './messages/feelsLike';
import { LAUNDRY_MESSAGES } from './messages/laundry';
import { SEA_TEMP_MESSAGES } from './messages/seaTemp';
import { BRIGHT_LIGHTS_MESSAGES } from './messages/brightLights';
import { MOON_TIMES_MESSAGES } from './messages/moonTimes';
import { SUNSET_MESSAGES } from './messages/sunset';
import { HAZARD_RISK_MESSAGES } from './messages/hazardRisk';
import { LOCAL_CLIMATE_MESSAGES } from './messages/localClimate';
import { constellationListRoute, constellationRoutes } from '../lib/constellationRoutes';
import { CONSTELLATION_MESSAGES } from './messages/constellation';
import { CONSTELLATION_NAME_COUNT } from './constellationNames';
import { nightSkyMonth } from '@esi/core/month';
import { T09_MESSAGES } from './batches/t09';
import { T14_MESSAGES } from './batches/t14.meta';
import { T09_MESSAGES } from './batches/t09Messages';

const from = new Date('2026-12-26T00:00:00Z');
const ROUTES = [
  ...BASE_ROUTES,
  ...simpleRoutes(),
  ...LOCALE_LIST.flatMap((l) => [...eclipseRoutes(from, 5, l), ...monthRoutes(from, l), ...cityRoutes(l), ...countryRoutes(l), ...constellationRoutes(l)]),
  ...(['es', 'pt', 'de', 'fr'] as const).flatMap((l) => [cityListRoute(l), constellationListRoute(l), ...legalRoutes(l)]),
];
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
        for (const k of Object.keys(en))
          walk((en as Record<string, unknown>)[k], (other as Record<string, unknown>)[k], `${key}.${k}`, loc);
      }
    };
    for (const loc of ['es', 'pt', 'de', 'fr'] as const) {
      walk(COMMON_MESSAGES.en, COMMON_MESSAGES[loc], 'common', loc);
      walk(ECLIPSE_MESSAGES.en, ECLIPSE_MESSAGES[loc], 'eclipse', loc);
      walk(WIDGET_MESSAGES.en, WIDGET_MESSAGES[loc], 'widgets', loc);
      walk(METEOR_MESSAGES.en, METEOR_MESSAGES[loc], 'meteors', loc);
      walk(SUN_MESSAGES.en, SUN_MESSAGES[loc], 'sun', loc);
      walk(MOON_CALENDAR_MESSAGES.en, MOON_CALENDAR_MESSAGES[loc], 'moonCalendar', loc);
      walk(CITY_MESSAGES.en, CITY_MESSAGES[loc], 'city', loc);
      walk(LEGAL_MESSAGES.en, LEGAL_MESSAGES[loc], 'legal', loc);
      walk(ECLIPSE_2027_MESSAGES.en, ECLIPSE_2027_MESSAGES[loc], 'eclipse2027', loc);
      walk(FROST_MESSAGES.en, FROST_MESSAGES[loc], 'frost', loc);
      walk(DST_MESSAGES.en, DST_MESSAGES[loc], 'dst', loc);
      walk(POLLEN_MESSAGES.en, POLLEN_MESSAGES[loc], 'pollen', loc);
      walk(MOON_TODAY_MESSAGES.en, MOON_TODAY_MESSAGES[loc], 'moonToday', loc);
      walk(WORLD_TIDES_MESSAGES.en, WORLD_TIDES_MESSAGES[loc], 'worldTides', loc);
      walk(WORLD_AIR_MESSAGES.en, WORLD_AIR_MESSAGES[loc], 'worldAir', loc);
      walk(WORLD_WEATHER_MESSAGES.en, WORLD_WEATHER_MESSAGES[loc], 'worldWeather', loc);
      walk(BEST_MONTH_MESSAGES.en, BEST_MONTH_MESSAGES[loc], 'bestMonth', loc);
      walk(SNOW_CHANCE_MESSAGES.en, SNOW_CHANCE_MESSAGES[loc], 'snowChance', loc);
      walk(RAINBOW_MESSAGES.en, RAINBOW_MESSAGES[loc], 'rainbow', loc);
      walk(THUNDER_MESSAGES.en, THUNDER_MESSAGES[loc], 'thunder', loc);
      walk(FEELS_LIKE_MESSAGES.en, FEELS_LIKE_MESSAGES[loc], 'feelsLike', loc);
      walk(LAUNDRY_MESSAGES.en, LAUNDRY_MESSAGES[loc], 'laundry', loc);
      walk(SEA_TEMP_MESSAGES.en, SEA_TEMP_MESSAGES[loc], 'seaTemp', loc);
      walk(BRIGHT_LIGHTS_MESSAGES.en, BRIGHT_LIGHTS_MESSAGES[loc], 'brightLights', loc);
      walk(MOON_TIMES_MESSAGES.en, MOON_TIMES_MESSAGES[loc], 'moonTimes', loc);
      walk(SUNSET_MESSAGES.en, SUNSET_MESSAGES[loc], 'sunset', loc);
      walk(HAZARD_RISK_MESSAGES.en, HAZARD_RISK_MESSAGES[loc], 'hazardRisk', loc);
      walk(LOCAL_CLIMATE_MESSAGES.en, LOCAL_CLIMATE_MESSAGES[loc], 'localClimate', loc);
      walk(CONSTELLATION_MESSAGES.en, CONSTELLATION_MESSAGES[loc], 'constellation', loc);
      // translation batches
      for (const [name, msgs] of Object.entries(T14_MESSAGES)) walk(msgs.en, msgs[loc], name, loc);
      for (const [name, msgs] of T09_MESSAGES) walk(msgs.en, msgs[loc], name, loc);
      expect(CONSTELLATION_NAME_COUNT).toBe(88);
      // City page sentences built from functions: none may come out in English.
      const c = CITY_MESSAGES[loc];
      for (const [k, out] of Object.entries({
        title: c.title('X', true),
        lede: c.lede('X', 'Y'),
        daylight: c.daylight('X'),
        solstice: c.solstice('1', '2', '3'),
        listLede: c.listLede(9),
      }))
        if (out === (CITY_MESSAGES.en as unknown as Record<string, (...a: unknown[]) => string>)[k]!('X', true, 'Y', '1', '2', '3'))
          leftovers.push(`${loc}.city.${k}()`);
      expect(Object.keys(METEOR_MESSAGES[loc].parents)).toHaveLength(9);
      expect(Object.keys(WIDGET_MESSAGES[loc].showers)).toHaveLength(10);
      expect(Object.keys(WIDGET_MESSAGES[loc].phases)).toEqual(Object.keys(WIDGET_MESSAGES.en.phases));
      // Function messages: compare their output for sample arguments.
      const sample = (m: typeof ECLIPSE_MESSAGES.en) => [
        m.fromPlace('X'),
        m.localTimes('1', '2', '3', '4'),
        m.notVisible('X'),
        m.mapCentral(true),
      ];
      sample(ECLIPSE_MESSAGES[loc]).forEach((s, i) => {
        if (s === sample(ECLIPSE_MESSAGES.en)[i]) leftovers.push(`${loc}.eclipse fn ${i}`);
      });
    }
    expect(leftovers).toEqual([]);
  });

  it('each month page exists in every language, with every sky event worded', () => {
    for (const r of monthRoutes(from, 'en').filter((x) => x.path !== '/month'))
      expect(Object.keys(alternates(r.path)).sort()).toEqual(['de', 'en', 'es', 'fr', 'pt']);
    // A year of events covers every kind: quarters, showers, eclipses, oppositions, elongations, seasons.
    const events = nightSkyMonth(0, 0, new Date('2027-01-01T00:00Z'), new Date('2028-01-01T00:00Z')).events;
    expect(new Set(events.map((e) => e.kind)).size).toBeGreaterThanOrEqual(7);
    const f = formats('de');
    for (const loc of ['es', 'pt', 'de', 'fr'] as const)
      for (const e of events) {
        const w = MONTH_MESSAGES[loc].event(e.info, f.pct, f.num);
        expect(w, `${loc} ${e.title}`).not.toBeNull();
        expect(w!.title, `${loc} ${e.title}`).not.toMatch(
          /undefined|Quadrantids|Perseids|Geminids|Mercury| at | peaks|solar eclipse|lunar eclipse|solstice:/,
        );
      }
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
    expect(
      eclipseRoutes(from, 5, 'de').some(
        (r) => r.path === '/de/finsternisse/2027-08-02' && r.title.startsWith('Totale Sonnenfinsternis am 2. August 2027'),
      ),
    ).toBe(true);
  });

  it('every translated fixed page has a menu label in its language', () => {
    // Privacy, terms and about are linked from the footer, not the menu.
    const FOOTER_ONLY = new Set(['/privacy', '/terms', '/about']);
    const missing = TWINS.filter((t) => !FOOTER_ONLY.has(t.en!)).flatMap((t) =>
      (['es', 'pt', 'de', 'fr'] as const).filter((l) => t[l] && !COMMON_MESSAGES[l].chrome.nav[t[l]!]).map((l) => t[l]),
    );
    expect(missing).toEqual([]);
  });

  it('each language home lists every page in that language', async () => {
    const { HUB_MESSAGES } = await import('./messages/hub');
    for (const l of ['pt', 'de', 'fr'] as const) {
      const listed = HUB_MESSAGES[l].pages.map((p) => p.to).sort();
      const all = Object.keys(COMMON_MESSAGES[l].chrome.nav)
        .filter((p) => p !== LOCALES[l].prefix)
        .sort();
      // Every menu page is on the home page; the home page may list more (this month's page).
      expect(all.filter((p) => !listed.includes(p))).toEqual([]);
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

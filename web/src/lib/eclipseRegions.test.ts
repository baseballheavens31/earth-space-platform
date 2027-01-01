import { describe, expect, it } from 'vitest';
import { ECLIPSE_CITIES, eclipseSlug, solarEclipseAt, upcomingLunarEclipses, upcomingSolarEclipses } from '@esi/core/eclipses';
import { ECLIPSE_REGIONS, eclipseRegion, regionText } from './eclipseRegions';
import { eclipseRoutes } from './eclipseRoutes';
import { REGION_KEYS, REGION_WORDS } from '../i18n/messages/eclipseRegions';
import { LOCALE_LIST } from '../i18n/locales';

const listed = (from: Date, years = 5) => {
  const until = from.getTime() + years * 365.25 * 86_400_000;
  return [
    ...upcomingSolarEclipses(from, 20).map((e) => ({ date: eclipseSlug(e.peak), body: 'solar' as const, at: e.peak })),
    ...upcomingLunarEclipses(from, 20).map((e) => ({ date: eclipseSlug(e.peak), body: 'lunar' as const, at: e.peak })),
  ].filter((e) => e.at.getTime() < until);
};

describe('where in the world each eclipse can be seen', () => {
  it('has a region for every eclipse the site lists now (the five-year list and the eclipse pages)', () => {
    const now = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00Z');
    for (const e of listed(now)) expect(eclipseRegion(e.date), `${e.date}: add it from NASA's decade tables`).not.toBeNull();
    for (const r of eclipseRoutes(now)) expect(eclipseRegion(r.path.slice('/eclipses/'.length)), r.path).not.toBeNull();
  });

  it('matches the site’s own eclipse list date for date, 2027 to 2033, with the same body', () => {
    const ours = listed(new Date('2027-01-01T00:00:00Z'), 7).filter((e) => e.date < '2034');
    expect(ECLIPSE_REGIONS.map((r) => `${r.date} ${r.body}`)).toEqual(ours.sort((a, b) => a.at.getTime() - b.at.getTime()).map((e) => `${e.date} ${e.body}`));
    // Type agrees with the calculator, except 14 Nov 2031, which NASA lists as hybrid (the calculator says total).
    for (const r of ECLIPSE_REGIONS.filter((x) => x.date !== '2031-11-14')) {
      const kind = (r.body === 'solar' ? upcomingSolarEclipses : upcomingLunarEclipses)(new Date(`${r.date}T00:00:00Z`), 1)[0]!.kind;
      expect(kind, r.date).toBe(r.kind);
    }
  });

  it('gives central eclipses their path and partial or lunar ones none', () => {
    for (const r of ECLIPSE_REGIONS) {
      expect(r.seen.length, r.date).toBeGreaterThan(0);
      expect(!!r.path, r.date).toBe(r.body === 'solar' && r.kind !== 'partial');
    }
  });

  it('agrees with our own calculator where it can be checked: cities that see it are inside the regions', () => {
    // 2 Aug 2027: Cairo sees most of the Sun covered, and the cities inside the path are in the listed countries; 11 Jul 2029 and 5 Dec 2029: none of our cities do, the regions are far south.
    const at = (date: string, name: string) => {
      const c = ECLIPSE_CITIES.find((x) => x.name === name)!;
      return solarEclipseAt(upcomingSolarEclipses(new Date(`${date}T00:00:00Z`), 1)[0]!.peak, c.lat, c.lon);
    };
    expect(at('2027-08-02', 'Cairo')?.obscuration).toBeGreaterThan(0.9);
    const e27 = upcomingSolarEclipses(new Date('2027-08-01T00:00:00Z'), 1)[0]!;
    const total = ECLIPSE_CITIES.filter((c) => solarEclipseAt(e27.peak, c.lat, c.lon)?.central).map((c) => c.country);
    expect(total.length).toBeGreaterThan(0);
    for (const c of total) expect(['Spain', 'Morocco', 'Egypt', 'Saudi Arabia', 'Libya', 'Tunisia', 'Algeria', 'Yemen', 'Somalia', 'Gibraltar']).toContain(c);
    expect(eclipseRegion('2027-08-02')!.path!.land).toContain('EG');
    for (const d of ['2029-07-11', '2029-12-05']) {
      const e = upcomingSolarEclipses(new Date(`${d}T00:00:00Z`), 1)[0]!;
      expect(ECLIPSE_CITIES.every((c) => solarEclipseAt(e.peak, c.lat, c.lon) === null), d).toBe(true);
      expect(eclipseRegion(d)!.seen).toContain('far-south-chile-argentina');
    }
  });

  it('reads as a sentence in every language, with every region and country named', () => {
    for (const l of LOCALE_LIST) {
      for (const k of REGION_KEYS) expect(REGION_WORDS[l].regions[k], `${l} ${k}`).toBeTruthy();
      for (const r of ECLIPSE_REGIONS) {
        const t = regionText(r, l);
        expect(t.seen.length, `${l} ${r.date}`).toBeGreaterThan(3);
        if (r.path) expect(t.path, `${l} ${r.date}`).not.toMatch(/(^|, )[A-Z]{2}(,|$| and| y| e| und| et)/);
      }
    }
    const en = regionText(eclipseRegion('2029-12-05')!, 'en');
    expect(`${en.seenLabel} ${en.seen}.`).toBe('Seen, at least as a partial eclipse, from the far south of Chile and Argentina and Antarctica.');
    expect(regionText(eclipseRegion('2027-08-02')!, 'es').path).toBe('España, Gibraltar, Marruecos, Argelia, Túnez, Libia, Egipto, Arabia Saudí, Yemen y Somalia');
    expect(regionText(eclipseRegion('2032-05-09')!, 'en')).toMatchObject({ pathLabel: '', path: 'The ring of fire is seen only over the South Atlantic: no land is inside its path' });
  });
});

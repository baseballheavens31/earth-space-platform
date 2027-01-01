import { describe, expect, it } from 'vitest';
import { eclipseFaq, fullMoonFaq, meteorShowerFaq, monthFaq } from './skyEventFaq';
import { eclipseRoutes } from './eclipseRoutes';
import { meteorShowerRoutes } from './meteorShowerPages';
import { fullMoonMonthRoutes } from './fullMoonPages';
import { monthRoutes } from './monthRoundup';
import { LOCALE_LIST, type Locale } from '../i18n/locales';
import { MONTHS } from '../i18n/twins';

const NOW = new Date('2027-01-01T12:00:00Z');
const last = (p: string) => p.slice(p.lastIndexOf('/') + 1);
/** English words that must not survive in a translated answer. */
const ENGLISH = /\b(the|and|with|when|where|eclipse of|peak|full moon|hour|Moon is)\b/;
const text = (f: { q: string; a: string }[]) => f.map((x) => `${x.q} ${x.a}`).join(' ');

/** Every generated page of the four families, in every language, and its questions. */
function pages(l: Locale): { path: string; faq: { q: string; a: string }[] }[] {
  return [
    ...eclipseRoutes(NOW, 5, l).map((r) => ({ path: r.path, faq: eclipseFaq(last(r.path), l, NOW) })),
    ...meteorShowerRoutes(NOW, l).map((r) => ({ path: r.path, faq: meteorShowerFaq(last(r.path), NOW, l) })),
    ...fullMoonMonthRoutes(NOW, l).map((r) => ({ path: r.path, faq: fullMoonFaq(last(r.path), NOW, l) })),
    ...monthRoutes(NOW, l)
      .filter((r) => r.path.startsWith(`${MONTHS[l]}/`))
      .map((r) => ({ path: r.path, faq: monthFaq(last(r.path), l, NOW) })),
  ];
}

describe('eclipse, meteor shower, month and full moon pages have questions, like every other page', () => {
  it('every page of the four families has 3 to 5 questions in its own language, each question once', () => {
    for (const l of LOCALE_LIST) {
      const all = pages(l);
      expect(all.length, l).toBeGreaterThan(25 + 10 + 12 + 14 - 1);
      for (const { path, faq } of all) {
        expect(faq.length, path).toBeGreaterThanOrEqual(3);
        expect(faq.length, path).toBeLessThanOrEqual(5);
        expect(new Set(faq.map((x) => x.q)).size, path).toBe(faq.length);
        for (const x of faq) expect(x.a, `${path}: ${x.q}`).not.toMatch(/undefined|NaN|null|\$\{/);
        if (l !== 'en') expect(text(faq), path).not.toMatch(ENGLISH);
      }
    }
  }, 120_000);

  it('links only to pages that are built', () => {
    for (const l of LOCALE_LIST) {
      const all = pages(l);
      const built = new Set(all.map((p) => p.path));
      for (const { path, faq } of all)
        for (const [, to] of text(faq).matchAll(/\]\((\/[^)\s]*)\)/g)) expect(built.has(to!), `${path} links to ${to}`).toBe(true);
    }
  }, 120_000);

  it('eclipses: real times, the regions of the world, and cautious eye safety', () => {
    const f = eclipseFaq('2027-08-02');
    expect(f[0]!.a).toMatch(/^Greatest eclipse is at 10:0\d UTC on 2 August 2027\./);
    expect(f[1]!.a).toContain('Spain, Gibraltar, Morocco');
    expect(f[2]!.q).toBe('Is it safe to look at this eclipse?');
    expect(f[2]!.a).toMatch(/ISO 12312-2/);
    expect(f[2]!.a).toMatch(/Outside the path there is no safe moment/);
    // Annular and partial eclipses never have a moment without protection.
    expect(eclipseFaq('2027-02-06')[2]!.a).toMatch(/^Never without proper eye protection/);
    expect(eclipseFaq('2029-07-11')[2]!.a).toMatch(/^Never without proper eye protection/);
    expect(eclipseFaq('2029-07-11')[1]!.a).toContain('the far south of Chile and Argentina');
    expect(eclipseFaq('2028-12-31')[2]!.a).toMatch(/^Yes\. .*naked eye/);
    // The next one links to a page that exists.
    const paths = new Set(eclipseRoutes(NOW).map((r) => r.path));
    expect(f.at(-1)!.a).toContain('(/eclipses/2028-01-26)');
    expect(paths.has('/eclipses/2028-01-26')).toBe(true);
  });

  it('shallow penumbral eclipses say plainly that the dimming cannot be seen', () => {
    for (const d of ['2027-07-18', '2031-06-05']) {
      const f = eclipseFaq(d);
      expect(f.find((x) => x.q === 'Will I notice this eclipse?')!.a, d).toMatch(/^Almost certainly not by eye/);
    }
    expect(eclipseFaq('2027-02-20').some((x) => x.q === 'Will I notice this eclipse?')).toBe(false);
    // 18 July 2027 lasts about 25 minutes in the outer shadow (NASA: penumbral duration about 25 min).
    expect(eclipseFaq('2027-07-18')[0]!.a).toMatch(/lasts 2[4-6] min/);
  });

  it('meteor showers: peak, rate, hemisphere and parent from the shower’s data', () => {
    const f = meteorShowerFaq('perseids', NOW);
    expect(f[0]!.q).toBe('When do the Perseids peak in 2027?');
    expect(f[0]!.a).toMatch(/on 1[23] August 2027/);
    expect(f[1]!.a).toMatch(/^About 100 an hour at best/);
    expect(f[2]!.a).toMatch(/South of about 3\d° S the radiant never rises/);
    expect(f[3]!.a).toContain('comet Swift-Tuttle');
    expect(meteorShowerFaq('geminids', NOW)[3]!.a).toContain('3200 Phaethon');
  });

  it('full moons: January 2027 is at 12:17 UTC on 22 January (USNO), with its name and distance', () => {
    const f = fullMoonFaq('january', NOW);
    expect(f[0]!.a).toMatch(/^The Moon is exactly full at 12:17 UTC on 22 January 2027\./);
    expect(f[1]!.a).toMatch(/Wolf Moon/);
    expect(f[2]!.a).toMatch(/km from Earth/);
    expect(f[3]!.a.split('(').length).toBeGreaterThanOrEqual(5);
    expect(fullMoonFaq('january', NOW, 'es')[0]!.a).toMatch(/12:17 UTC del 22 de enero de 2027/);
  });

  it('months: the full moon, new moon and main events of the month; past months say so', () => {
    const jan = monthFaq('2027-01', 'en', NOW);
    expect(jan[0]!.a).toMatch(/Wolf Moon is full on 22 January at 12:17 UTC/);
    expect(jan[0]!.a).toContain('(/full-moons/january)');
    expect(jan.at(-1)!.a).toMatch(/Quadrantids/);
    expect(jan.some((x) => /as they happened/.test(x.a))).toBe(false);
    expect(monthFaq('2026-08', 'en', NOW).every((x) => /as they happened in August 2026/.test(x.a))).toBe(true);
  });
});

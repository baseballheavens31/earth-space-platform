/**
 * The questions people search for about one eclipse, meteor shower, month or full moon, answered from the page's
 * own numbers, in the page's language (like cityFaq and constellationFaq). Words are in
 * i18n/messages/skyEventFaq.ts; no React here, so tests and build scripts can import it.
 */
import { eclipseOnDate, eclipseSlug, upcomingLunarEclipses, upcomingSolarEclipses, type LunarEclipse } from '@esi/core/eclipses';
import { nightSkyMonth, type MonthEvent } from '@esi/core/month';
import type { Faq } from './faqs';
import { eclipseRegion, listIn, regionText } from './eclipseRegions';
import { eclipseTitle } from './eclipseRoutes';
import { constellations } from './constellations';
import { nextPeak, RADIANT_CONSTELLATION, showerBySlug } from './meteorShowerPages';
import { fullMoonBase, MONTH_SLUGS, monthOfSlug, namedFullMoons, nextInMonth } from './fullMoonPages';
import { monthBounds, monthLabelIn, monthNameIn, parseYm, type MonthRef } from './monthRoundup';
import { conName } from '../i18n/constellationLocale';
import { ECLIPSE_MESSAGES } from '../i18n/messages/eclipse';
import { FULL_MOON_MONTH_MESSAGES } from '../i18n/messages/fullMoonMonth';
import { METEOR_MESSAGES, showerName } from '../i18n/messages/meteors';
import { MONTH_MESSAGES } from '../i18n/messages/month';
import { SKY_FAQ_WORDS } from '../i18n/messages/skyEventFaq';
import { eclipseBase } from '../i18n/twins';
import { formats } from '../i18n/format';
import { LOCALES, type Locale } from '../i18n/locales';

const intlOf = (l: Locale) => (l === 'en' ? 'en-GB' : LOCALES[l].intl);
const dayMonth = (d: Date, l: Locale) => {
  const s = new Intl.DateTimeFormat(intlOf(l), { timeZone: 'UTC', day: 'numeric', month: 'long' }).format(d);
  return l === 'fr' ? s.replace(/^1 /, '1er ') : s;
};
const dayMonthYear = (d: Date, l: Locale) => {
  const s = new Intl.DateTimeFormat(intlOf(l), { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  return l === 'fr' ? s.replace(/^1 /, '1er ') : s;
};
const utcTime = (d: Date, l: Locale) => formats(l).utcTime(d);
const span = (l: Locale, a: Date, b: Date) => {
  const s = Math.round((b.getTime() - a.getTime()) / 1000);
  return ECLIPSE_MESSAGES[l].duration(Math.floor(s / 3600), s >= 3600 ? Math.round((s % 3600) / 60) : Math.floor(s / 60), s % 60);
};

/** Language-independent work, done once per page whatever the language (the month sky takes about 0.3 s). */
const memo = <T,>(f: (k: string) => T) => {
  const m = new Map<string, T>();
  return (k: string) => {
    if (!m.has(k)) m.set(k, f(k));
    return m.get(k)!;
  };
};
const monthEvents = memo((ym: string) => {
  const [start, end] = monthBounds(parseYm(ym)!);
  return nightSkyMonth(0, 0, start, end).events.filter((e) => e.time >= start && e.time < end);
});
/** `${month}|${ISO start}` → the named full moons of that month, for nextInMonth. */
const moonsIn = memo((k: string) => {
  const [mo, iso] = k.split('|');
  return nextInMonth(Number(mo), new Date(iso!));
});

/** Shallow penumbral eclipses (under two hours in the outer shadow): nothing to see by eye. Same rule as the page. */
export const isShallowPenumbral = (e: LunarEclipse) =>
  e.kind === 'penumbral' && e.penumbral.end.getTime() - e.penumbral.start.getTime() < 2 * 3_600_000;

/** Eclipse page questions: when, where in the world, eye safety, (shallow ones) whether it can be noticed, and the next one. */
export function eclipseFaq(date: string, locale: Locale = 'en', now = new Date()): Faq[] {
  const found = eclipseOnDate(date);
  if (!found) return [];
  const w = SKY_FAQ_WORDS[locale];
  const m = ECLIPSE_MESSAGES[locale];
  const e = found.eclipse;
  const solar = found.body === 'solar';
  const title = eclipseTitle(found.body, e.kind, e.peak, locale);
  const lunar = solar ? null : (e as LunarEclipse);
  const out: Faq[] = [
    {
      q: w.eWhenQ(title),
      a: w.eWhenA(
        m.titleDate(e.peak),
        utcTime(e.peak, locale),
        !solar,
        lunar?.total ? span(locale, lunar.total.start, lunar.total.end) : null,
        lunar ? span(locale, lunar.penumbral.start, lunar.penumbral.end) : null,
      ),
    },
  ];
  const region = eclipseRegion(date);
  if (region) {
    const r = regionText(region, locale);
    const path = r.path ? ` ${r.pathLabel ? `${r.pathLabel} ` : ''}${r.path}.` : '';
    out.push({ q: w.eWhereQ(solar), a: `${r.seenLabel} ${r.seen}.${path} ${w.eWhereTail(solar, !!region.path)}` });
  }
  out.push({ q: w.eSafeQ(solar), a: w.eSafeA(solar ? (e.kind as 'total' | 'annular' | 'hybrid' | 'partial') : 'lunar') });
  if (lunar && isShallowPenumbral(lunar)) {
    out.push({ q: w.eNoticeQ, a: w.eNoticeA(Math.round((lunar.penumbral.end.getTime() - lunar.penumbral.start.getTime()) / 60_000)) });
  }
  const after = new Date(e.peak.getTime() + 86_400_000);
  const next = solar ? upcomingSolarEclipses(after, 1)[0] : upcomingLunarEclipses(after, 1)[0];
  if (next) {
    out.push({
      q: w.eNextQ(solar),
      // Eclipse pages exist for the next five years only (eclipseRoutes); later ones are named without a link.
      a: w.eNextA(
        eclipseTitle(found.body, next.kind, next.peak, locale),
        m.titleDate(next.peak),
        next.peak.getTime() < Date.parse(now.toISOString().slice(0, 10)) + 5 * 365.25 * 86_400_000 ? `${eclipseBase(locale)}/${eclipseSlug(next.peak)}` : null,
      ),
    });
  }
  return out;
}

const CONS = new Map(constellations().map((c) => [c.slug, c]));

/** Meteor shower questions: when it peaks this year, how many per hour, where in the world, and what causes it. */
export function meteorShowerFaq(slug: string, from: Date, locale: Locale = 'en'): Faq[] {
  const s = showerBySlug(slug);
  if (!s) return [];
  const p = nextPeak(s, new Date(from.toISOString().slice(0, 10) + 'T00:00:00Z'));
  if (!p) return [];
  const w = SKY_FAQ_WORDS[locale];
  const f = formats(locale);
  const name = showerName(s.name, locale);
  const year = p.peak.getUTCFullYear();
  const md = (x: string) => dayMonth(new Date(`2001-${x}T12:00:00Z`), locale);
  const con = CONS.get(RADIANT_CONSTELLATION[s.code] ?? '');
  const conLabel = con ? (locale === 'en' ? con.latin : conName(con, locale)) : '';
  const out: Faq[] = [
    { q: w.mWhenQ(name, year), a: w.mWhenA(name, dayMonthYear(p.peak, locale), utcTime(p.peak, locale), md(s.activity[0]), md(s.activity[1])) },
    { q: w.mHowManyQ(name), a: w.mHowManyA(f.int(s.zhr), f.pct(p.moonFraction), p.moonFraction >= 0.4) },
  ];
  if (conLabel) out.push({ q: w.mWhereQ(name), a: w.mWhereA(name, s.decDeg >= 0, Math.abs(s.decDeg) < 15 ? 90 : Math.round(90 - Math.abs(s.decDeg)), conLabel) });
  const parent = METEOR_MESSAGES[locale].parents[s.parent] ?? s.parent;
  out.push({ q: w.mCauseQ(name), a: w.mCauseA(name, parent) });
  return out;
}

const moonName = (en: string, l: Locale) => FULL_MOON_MONTH_MESSAGES[l].names[en] ?? en;

/** Month page questions: full moon, new moon and the month's main sky events, from the same list the page shows. */
export function monthFaq(ym: string, locale: Locale = 'en', now = new Date(), sky?: MonthEvent[]): Faq[] {
  const ref = parseYm(ym);
  if (!ref) return [];
  const w = SKY_FAQ_WORDS[locale];
  const f = formats(locale);
  const label = monthLabelIn(ref, locale);
  const [start, end] = monthBounds(ref);
  const past = end.getTime() <= now.getTime();
  // The page passes the list it already worked out (the same call, filtered to the same kinds we use here).
  const events = sky ?? monthEvents(ym);
  const full = namedFullMoons(new Date(start.getTime() - 86_400_000), 3).filter((x) => x.time >= start && x.time < end);
  const news = events.filter((e) => e.info.kind === 'quarter' && e.info.quarter === 'new');
  const tail = past ? ` ${w.moPast(label)}` : '';
  const out: Faq[] = [];
  if (full.length) {
    out.push({
      q: w.moFullQ(label),
      a:
        w.moFullA(
          full.map((x) => w.moFullItem(dayMonth(x.time, locale), utcTime(x.time, locale), moonName(x.name, locale))).join(' '),
          `${fullMoonBase(locale)}/${MONTH_SLUGS[ref.month - 1]}`,
        ) + tail,
    });
  }
  if (news.length) out.push({ q: w.moNewQ(label), a: w.moNewA(listIn(news.map((e) => dayMonth(e.time, locale)), locale)) + tail });
  const mm = MONTH_MESSAGES[locale];
  const KINDS = new Set(['meteors', 'opposition', 'elongation', 'solar-eclipse', 'lunar-eclipse', 'season']);
  const main = events.filter((e) => KINDS.has(e.kind));
  const items = main.map((e) => w.moEventItem((mm.event(e.info, f.pct, f.num) ?? { title: e.title }).title, dayMonth(e.time, locale)));
  out.push({ q: w.moEventsQ(label), a: (items.length ? w.moEventsA(listIn(items, locale)) : w.moEventsNone) + tail });
  return out;
}

/** Full moon page questions: when, its name, whether it is a supermoon (and eclipsed), and the next five years. */
export function fullMoonFaq(slug: string, from: Date, locale: Locale = 'en'): Faq[] {
  const mo = monthOfSlug(slug);
  if (mo < 0) return [];
  const day = new Date(from.toISOString().slice(0, 10) + 'T00:00:00Z');
  const moons = moonsIn(`${mo}|${day.toISOString()}`);
  const first = moons[0];
  if (!first) return [];
  const w = SKY_FAQ_WORDS[locale];
  const f = formats(locale);
  const fm = FULL_MOON_MONTH_MESSAGES[locale];
  const month = monthNameIn(mo + 1, locale);
  const year = first.time.getUTCFullYear();
  const name = moonName(first.name, locale);
  const meaning = (fm.meanings as Record<string, string>)[first.name] ?? '';
  const eclipse = upcomingLunarEclipses(new Date(first.time.getTime() - 2 * 86_400_000), 1).find(
    (e) => Math.abs(e.peak.getTime() - first.time.getTime()) < 86_400_000,
  );
  const years = Array.from({ length: 5 }, (_, k) => moonsIn(`${mo}|${new Date(Date.UTC(year + k, mo, 1)).toISOString()}`)[0]).filter(
    (x): x is NonNullable<typeof x> => !!x,
  );
  const out: Faq[] = [
    { q: w.fWhenQ(month, year), a: w.fWhenA(dayMonthYear(first.time, locale), utcTime(first.time, locale), moons[1] ? dayMonth(moons[1].time, locale) : null) },
  ];
  if (meaning) out.push({ q: w.fNameQ(month), a: w.fNameA(name, meaning) });
  out.push({
    q: w.fSuperQ(month, year),
    a: w.fSuperA(
      f.int(Math.round(first.distanceKm / 100) * 100),
      first.size,
      eclipse ? `[${eclipseTitle('lunar', eclipse.kind, eclipse.peak, locale)}](${eclipseBase(locale)}/${eclipseSlug(eclipse.peak)})` : null,
    ),
  });
  if (years.length > 1) {
    out.push({ q: w.fYearsQ(month), a: w.fYearsA(listIn(years.map((y) => `${dayMonthYear(y.time, locale)} (${moonName(y.name, locale)})`), locale)) });
  }
  return out;
}

export type { MonthRef };

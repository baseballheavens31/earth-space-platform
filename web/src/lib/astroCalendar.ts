/**
 * Every astronomy event of a calendar year, for /astronomy-calendar: Moon phases with the site's full moon names and
 * supermoons, meteor shower peaks, eclipses, solstices and equinoxes, Earth's perihelion and aphelion, oppositions and
 * greatest elongations, retrograde stations and close conjunctions. Nothing is fetched and nothing is typed in by hand:
 * everything comes from the same calculations as the month, full moon, eclipse, meteor and conjunction pages
 * (astronomy-engine, MIT). The year runs from local midnight on 1 January to local midnight on 1 January in `tz`.
 */
import * as A from 'astronomy-engine';
import { fullMoonNames, fullMoons, seasonsOf } from '@esi/core/calendar';
import {
  ECLIPSE_CITIES,
  eclipseSlug,
  lunarEclipseView,
  solarEclipseAt,
  upcomingLunarEclipses,
  upcomingSolarEclipses,
} from '@esi/core/eclipses';
import { upcomingShowerPeaks } from '@esi/core/meteors';
import { moonPhaseName, nextQuarters } from '@esi/core/sky';
import { nextBestViewing, type PlanetName } from '@esi/core/solarsystem';
import { MONTH_SLUGS } from './fullMoonPages';
import { icsCalendar, type IcsEvent } from './ics';
import { localMidnight } from './localDate';
import { showerSlug } from './meteorShowerPages';
import { retrogradeLoops } from './retrogradeLoops';
import { moonPasses, NAKED_EYE, planetPairings, sepWords } from './skyPairs';
import type { Locale } from '../i18n/locales';
import { formats } from '../i18n/format';
import { ASTRO_CALENDAR_MESSAGES } from '../i18n/messages/astroCalendar';
import { FULL_MOON_MONTH_MESSAGES } from '../i18n/messages/fullMoonMonth';
import { showerName } from '../i18n/messages/meteors';
import { WIDGET_MESSAGES } from '../i18n/messages/widgets';
import { CONJUNCTIONS_MESSAGES } from '../i18n/messages/conjunctions';
import { countryName } from '../i18n/places';
import { twinFor } from '../i18n/twins';
import { constellationLabel } from '../i18n/batches/t07Sky';
import { listWords as localList, planetName } from '../i18n/batches/t09Words';

const DAY = 86_400_000;
/** The Moon-pass scan's grid (moonPasses in skyPairs.ts). */
const MOON_STEP = 3 * 3_600_000;

/** The filter groups on the page, in the order the checkboxes show. */
export const CAL_TYPES = ['moon', 'eclipse', 'meteors', 'seasons', 'planets', 'conjunctions'] as const;
export type CalType = (typeof CAL_TYPES)[number];
export const CAL_TYPE_LABEL: Record<CalType, string> = ASTRO_CALENDAR_MESSAGES.en.words.types;

export interface CalEvent {
  /** Stable across rebuilds and time zones: UTC date, what happened and to what. Used as the calendar file's UID. */
  id: string;
  type: CalType;
  time: Date;
  /** Only for events with a real length (a lunar eclipse, first to last contact with the penumbra). */
  span?: { start: Date; end: Date };
  title: string;
  detail: string;
  /** The site page with more about it. */
  path: string;
  /** Eclipses only: the time of greatest eclipse and which of the site's eclipse cities (by country) see any of it. */
  eclipse?: { body: 'solar' | 'lunar'; peak: Date; countries: string[] };
}

/** Under this angle from the Sun a pairing is lost in the glare everywhere (as on /planet-conjunctions). */
export const GLARE_DEG = 10;
/** Thresholds of the conjunction finder on /planet-conjunctions: planets within 5°, the Moon within 3° of a planet. */
export const PLANET_PAIR_DEG = 5;
export const MOON_PASS_DEG = 3;

const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
const utcDay = (d: Date) => d.toISOString().slice(0, 10);
const slugOf = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const uid = (d: Date, what: string) => `${utcDay(d)}-${slugOf(what)}@planetarynow.com`;
const km = (n: number) => `${Math.round(n).toLocaleString('en-US')} km`;

/** Calendar month (0–11) and year of an instant in a time zone. */
function localParts(t: Date, tz: string): { month: number; year: number } {
  const [y, m] = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit' }).format(t).split('-');
  return { year: +y!, month: +m! - 1 };
}

/** Countries of the site's eclipse cities, in list order, that see some of an eclipse. */
function eclipseCountries(body: 'solar' | 'lunar', peak: Date): string[] {
  const lunar = body === 'lunar' ? upcomingLunarEclipses(new Date(peak.getTime() - DAY), 1)[0]! : null;
  const seen = ECLIPSE_CITIES.filter((c) =>
    lunar ? lunarEclipseView(lunar, c.lat, c.lon).visibility !== 'none' : solarEclipseAt(peak, c.lat, c.lon) !== null,
  );
  return [...new Set(seen.map((c) => c.country))];
}

const listWords = (xs: string[]) => (xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

/** Start and end of a calendar year in a time zone. */
export function yearBounds(year: number, tz: string): [Date, Date] {
  return [localMidnight(year, 1, 1, tz), localMidnight(year + 1, 1, 1, tz)];
}

/** Soonest first; ids break ties, so the order never depends on how the events were gathered. */
export const byTime = (a: CalEvent, b: CalEvent) => a.time.getTime() - b.time.getTime() || a.id.localeCompare(b.id);

/** The groups quick enough to work out while the page first draws (well under a tenth of a second together). */
export const QUICK_TYPES: CalType[] = ['moon', 'eclipse', 'meteors', 'seasons', 'planets'];

/**
 * Every event of `year` in time zone `tz`, soonest first. `types` leaves out groups that are not wanted; the
 * conjunction scan and the eclipse cities (`whereSeen`) are the slow parts, a few tenths of a second each.
 */
export function astroCalendar(
  year: number,
  tz: string,
  types: readonly CalType[] = CAL_TYPES,
  opts: { whereSeen?: boolean; locale?: Locale; countries?: (body: 'solar' | 'lunar', peak: Date) => string[] } = {},
): CalEvent[] {
  const whereSeen = opts.whereSeen ?? true;
  const locale = opts.locale ?? 'en';
  const countriesOf = opts.countries ?? eclipseCountries;
  const w = ASTRO_CALENDAR_MESSAGES[locale].words;
  const f = formats(locale);
  const en = locale === 'en';
  const kmL = (n: number) => (en ? km(n) : `${f.int(Math.round(n))} km`);
  const pctL = (p: number) => (en ? `${p}%` : f.pct(p / 100));
  const planet = (n: string) => planetName(n, locale);
  const moonName = (n: string) => (en ? n : (FULL_MOON_MONTH_MESSAGES[locale].names[n] ?? n));
  const countries = (xs: string[]) =>
    en
      ? listWords(xs)
      : localList(
          locale,
          xs.map((c) => countryName(c, locale)),
        );
  const sepL = (d: number) => (en ? sepWords(d) : CONJUNCTIONS_MESSAGES[locale].sep(d, f.num));
  const [start, end] = yearBounds(year, tz);
  const inYear = (t: Date) => t >= start && t < end;
  const want = new Set(types);
  const out: CalEvent[] = [];
  const days = Math.ceil((end.getTime() - start.getTime()) / DAY);

  if (want.has('moon')) {
    // A month early, so a Blue Moon on 1 January and names that depend on the previous full moon come out right.
    const moons = fullMoons(new Date(start.getTime() - 35 * DAY), 16);
    const names = fullMoonNames(moons.map((m) => ({ time: m.time, ...localParts(m.time, tz) })));
    const inYr = moons.map((m, i) => ({ ...m, name: names[i]! })).filter((m) => inYear(m.time));
    const closest = inYr.reduce<(typeof inYr)[number] | null>((a, b) => (!a || b.distanceKm < a.distanceKm ? b : a), null);
    for (const m of inYr) {
      const size = m.size === 'supermoon' ? (m === closest ? 'closest' : 'super') : m.size === 'micromoon' ? 'micro' : null;
      const title = w.fullMoon(moonName(m.name), size);
      out.push({
        id: uid(m.time, 'full-moon'),
        type: 'moon',
        time: m.time,
        title,
        detail: w.fullMoonDetail(kmL(m.distanceKm), m === closest),
        path: `/full-moons/${MONTH_SLUGS[localParts(m.time, tz).month]}`,
      });
    }
    for (const q of nextQuarters(new Date(start.getTime() - 1), 56).filter((x) => x.quarter === 'new' && inYear(x.time)))
      out.push({
        id: uid(q.time, 'new-moon'),
        type: 'moon',
        time: q.time,
        title: w.newMoon,
        detail: w.newMoonDetail,
        path: '/moon-calendar',
      });
  }

  if (want.has('meteors')) {
    for (const p of upcomingShowerPeaks(new Date(start.getTime() - 1)).filter((x) => inYear(x.peak))) {
      const pct = Math.round(p.moonFraction * 100);
      const rawPhase = moonPhaseName(A.MoonPhase(p.peak));
      const phase = w.phaseInline(
        en ? rawPhase : (WIDGET_MESSAGES[locale].phases[rawPhase as keyof (typeof WIDGET_MESSAGES)['en']['phases']] ?? rawPhase),
      );
      out.push({
        id: uid(p.peak, `${p.shower.code}-meteors`),
        type: 'meteors',
        time: p.peak,
        title: w.shower(showerName(p.shower.name, locale)),
        detail: w.showerDetail(phase, pctL(pct), p.moonInterference, p.shower.zhr),
        path: `/meteor-showers/${showerSlug(p.shower)}`,
      });
    }
  }

  if (want.has('eclipse')) {
    for (const e of upcomingSolarEclipses(new Date(start.getTime() - 1), 4).filter((x) => inYear(x.peak))) {
      const seenIn = whereSeen ? countriesOf('solar', e.peak) : [];
      const seen = !whereSeen ? '' : w.solarSeen(ECLIPSE_CITIES.length, seenIn.length ? countries(seenIn) : null);
      out.push({
        id: uid(e.peak, `${e.kind}-solar-eclipse`),
        type: 'eclipse',
        time: e.peak,
        title: w.solar(e.kind),
        detail: w.solarDetail(seen),
        path: `/eclipses/${eclipseSlug(e.peak)}`,
        eclipse: { body: 'solar', peak: e.peak, countries: seenIn },
      });
    }
    for (const e of upcomingLunarEclipses(new Date(start.getTime() - 1), 4).filter((x) => inYear(x.peak))) {
      const seenIn = whereSeen ? countriesOf('lunar', e.peak) : [];
      const seen = !whereSeen ? w.lunarSeenQuick : w.lunarSeen(ECLIPSE_CITIES.length, seenIn.length ? countries(seenIn) : null);
      out.push({
        id: uid(e.peak, `${e.kind}-lunar-eclipse`),
        type: 'eclipse',
        time: e.peak,
        span: e.penumbral,
        title: w.lunar(e.kind),
        detail: w.lunarDetail(e.kind === 'penumbral', seen),
        path: `/eclipses/${eclipseSlug(e.peak)}`,
        eclipse: { body: 'lunar', peak: e.peak, countries: seenIn },
      });
    }
  }

  if (want.has('seasons')) {
    const words = w.seasons;
    // Event IDs stay in English, so a calendar file from any language updates the same entries.
    const idWords = ASTRO_CALENDAR_MESSAGES.en.words.seasons;
    for (const y of [year - 1, year, year + 1]) {
      const s = seasonsOf(y);
      for (const k of Object.keys(words) as (keyof typeof words)[]) {
        const t = s[k as 'marchEquinox'];
        if (inYear(t))
          out.push({ id: uid(t, idWords[k][0]), type: 'seasons', time: t, title: words[k][0], detail: words[k][1], path: '/seasons' });
      }
    }
    for (
      let ap = A.SearchPlanetApsis(A.Body.Earth, new Date(start.getTime() - 200 * DAY));
      ap.time.date < end;
      ap = A.NextPlanetApsis(A.Body.Earth, ap)
    ) {
      if (!inYear(ap.time.date)) continue;
      const peri = ap.kind === A.ApsisKind.Pericenter;
      out.push({
        id: uid(ap.time.date, peri ? 'perihelion' : 'aphelion'),
        type: 'seasons',
        time: ap.time.date,
        title: w.apsis(peri),
        detail: w.apsisDetail(kmL(Math.round(ap.dist_km / 1000) * 1000)),
        path: en ? '/earth-sun-distance' : '/seasons',
      });
    }
  }

  if (want.has('planets')) {
    for (const name of ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'] as PlanetName[]) {
      for (
        let v = nextBestViewing(name, new Date(start.getTime() - 1));
        v.time < end;
        v = nextBestViewing(name, new Date(v.time.getTime() + DAY))
      ) {
        if (!inYear(v.time)) continue;
        const opp = v.kind === 'opposition';
        const side = v.kind === 'evening elongation' ? 'evening' : 'morning';
        out.push({
          id: uid(v.time, `${name}-${opp ? 'opposition' : `${side}-elongation`}`),
          type: 'planets',
          time: v.time,
          title: opp ? w.opposition(planet(name)) : w.elongation(planet(name), side),
          detail: opp ? w.oppositionDetail(name === 'Uranus' || name === 'Neptune') : w.elongationDetail(v.elongation ?? 0, side),
          path: '/planets',
        });
      }
    }
    for (const l of retrogradeLoops(start, days)) {
      if (inYear(l.start))
        out.push({
          id: uid(l.start, `${l.planet}-retrograde-starts`),
          type: 'planets',
          time: l.start,
          title: w.retroStart(planet(l.planet)),
          detail: w.retroStartDetail(l.days, en ? l.constellation : constellationLabel(l.constellation, locale)),
          path: '/retrograde',
        });
      if (inYear(l.end))
        out.push({
          id: uid(l.end, `${l.planet}-retrograde-ends`),
          type: 'planets',
          time: l.end,
          title: w.retroEnd(planet(l.planet)),
          detail: w.retroEndDetail(en ? l.backDeg.toFixed(1) : f.num(l.backDeg, 1)),
          path: '/retrograde',
        });
    }
  }

  if (want.has('conjunctions')) out.push(...conjunctionEvents(start, end, days, locale));

  return out.sort(byTime);
}
/**
 * Close conjunctions in [start, end): every planet pair and every Moon pass, or only one pair (`part.pair`, two
 * NAKED_EYE ids), or only the Moon passing one planet (`part.moon`) over one stretch of the scan (`part.window`), so
 * the scan can be split into small jobs that together give exactly the same events.
 */
function conjunctionEvents(
  start: Date,
  end: Date,
  days: number,
  locale: Locale,
  part?: { pair?: string[]; moon?: string; window?: [stepFrom: number, stepTo: number] },
): CalEvent[] {
  const w = ASTRO_CALENDAR_MESSAGES[locale].words;
  const f = formats(locale);
  const en = locale === 'en';
  const planet = (n: string) => planetName(n, locale);
  const sepL = (d: number) => (en ? sepWords(d) : CONJUNCTIONS_MESSAGES[locale].sep(d, f.num));
  const inYear = (t: Date) => t >= start && t < end;
  const out: CalEvent[] = [];
  const from = new Date(start.getTime() - 2 * DAY);
  // A stretch [a, b] of the Moon scan's three-hour grid finds the passes whose closest grid step is a + 1 … b − 1
  // (moonPasses needs a step on each side), so slowCalendar overlaps stretches by one step. Steps are whole eighths
  // of a day, so the scan lands on exactly the same instants as the whole-year scan.
  const win = part?.window;
  const moonFrom = win ? new Date(from.getTime() + win[0] * MOON_STEP) : from;
  const moonDays = win ? (win[1] - win[0]) / 8 : days + 4;
  if (!part?.moon)
    for (const c of planetPairings(from, days + 4, PLANET_PAIR_DEG, part?.pair).filter((x) => inYear(x.date) && x.sunDeg >= GLARE_DEG))
      out.push({
        id: uid(c.date, `${c.a}-${c.b}-conjunction`),
        type: 'conjunctions',
        time: c.date,
        title: w.conjunction(planet(c.a), planet(c.b)),
        detail: en
          ? `${cap(sepWords(c.sepDeg))}, in the ${c.sky} sky, in ${c.constellation}.`
          : cap(CONJUNCTIONS_MESSAGES[locale].rowLine(sepL(c.sepDeg), false, c.sky, constellationLabel(c.constellation, locale)).slice(2)),
        path: '/planet-conjunctions',
      });
  if (!part?.pair)
    for (const c of moonPasses(moonFrom, moonDays, MOON_PASS_DEG, part?.moon ? [part.moon] : undefined).filter(
      (x) => inYear(x.date) && x.sunDeg >= GLARE_DEG,
    ))
      out.push({
        id: uid(c.date, `moon-${c.b}`),
        type: 'conjunctions',
        time: c.date,
        title: w.moonPass(planet(c.b)),
        detail: w.moonPassDetail(sepL(c.sepDeg), c.sky),
        path: '/planet-conjunctions',
      });
  return out;
}

/** One piece of slow work: calendar events, or one eclipse city that sees an eclipse (`seen` is body and peak time). */
export type SlowPiece = CalEvent | { seen: string; country: string };

/** How many stretches the Moon scan of each planet is cut into (about two months each). */
const MOON_STRETCHES = 6;

/**
 * The slow part of astroCalendar (which of the eclipse cities see each eclipse, and the conjunction scan) as small
 * jobs of a few milliseconds each (one eclipse city, one planet pair, the Moon and one planet over a stretch of the
 * year), for runChunked, so a phone stays responsive while they run. `finish` turns all the jobs' pieces, in job
 * order, and `quick` (astroCalendar(year, tz, QUICK_TYPES, { whereSeen: false, locale }), which the page already has)
 * into exactly astroCalendar(year, tz, CAL_TYPES, { locale }).
 */
export function slowCalendar(
  year: number,
  tz: string,
  locale: Locale = 'en',
): { jobs: (() => SlowPiece[])[]; finish: (pieces: SlowPiece[], quick: CalEvent[]) => CalEvent[] } {
  const [start, end] = yearBounds(year, tz);
  const days = Math.ceil((end.getTime() - start.getTime()) / DAY);
  const inYear = (t: Date) => t >= start && t < end;
  const keyOf = (body: string, peak: Date) => `${body}|${peak.getTime()}`;
  const eclipses: { body: 'solar' | 'lunar'; peak: Date }[] = [
    ...upcomingSolarEclipses(new Date(start.getTime() - 1), 4)
      .filter((x) => inYear(x.peak))
      .map((e) => ({ body: 'solar' as const, peak: e.peak })),
    ...upcomingLunarEclipses(new Date(start.getTime() - 1), 4)
      .filter((x) => inYear(x.peak))
      .map((e) => ({ body: 'lunar' as const, peak: e.peak })),
  ];
  const cityJobs = eclipses.flatMap(({ body, peak }) => {
    let lunar: ReturnType<typeof upcomingLunarEclipses>[number] | undefined;
    return ECLIPSE_CITIES.map((c) => (): SlowPiece[] => {
      // The same lunar eclipse record as eclipseCountries uses, found once per eclipse.
      if (body === 'lunar') lunar ??= upcomingLunarEclipses(new Date(peak.getTime() - DAY), 1)[0]!;
      const sees = lunar ? lunarEclipseView(lunar, c.lat, c.lon).visibility !== 'none' : solarEclipseAt(peak, c.lat, c.lon) !== null;
      return sees ? [{ seen: keyOf(body, peak), country: c.country }] : [];
    });
  });
  const pairs = NAKED_EYE.flatMap((a, i) => NAKED_EYE.slice(i + 1).map((b) => [a, b]));
  // The whole scan's steps 0 … n (moonPasses), cut at c1 < c2 < …; stretch i runs from one step before its cut, so
  // together the stretches find the passes on steps 1 … n − 1 exactly once each, like the whole scan.
  const n = (days + 4) * 8;
  const cuts = Array.from({ length: MOON_STRETCHES + 1 }, (_, i) => Math.round((n * i) / MOON_STRETCHES));
  const windows = cuts.slice(0, -1).map((a, i): [number, number] => [Math.max(0, a - 1), cuts[i + 1]!]);
  const jobs: (() => SlowPiece[])[] = [
    ...cityJobs,
    ...pairs.map((pair) => (): SlowPiece[] => conjunctionEvents(start, end, days, locale, { pair })),
    ...NAKED_EYE.flatMap((moon) => windows.map((window) => (): SlowPiece[] => conjunctionEvents(start, end, days, locale, { moon, window }))),
  ];
  const finish = (pieces: SlowPiece[], quick: CalEvent[]): CalEvent[] => {
    const seen = new Map<string, string[]>();
    const events: CalEvent[] = [];
    for (const p of pieces) {
      if ('seen' in p) seen.set(p.seen, [...(seen.get(p.seen) ?? []), p.country]);
      else events.push(p);
    }
    const countries = (body: 'solar' | 'lunar', peak: Date) => [...new Set(seen.get(keyOf(body, peak)) ?? [])];
    const eclipseEvents = astroCalendar(year, tz, ['eclipse'], { countries, locale });
    return [...quick.filter((e) => e.type !== 'eclipse'), ...eclipseEvents, ...events].sort(byTime);
  };
  return { jobs, finish };
}



/**
 * Where an event links: eclipse pages are built for the next five years only, so an eclipse already past links to the
 * list of past eclipses instead.
 */
export function eventPath(e: CalEvent, now: Date): string {
  if (e.type === 'eclipse' && e.time.getTime() < now.getTime() - DAY) return '/past-eclipses';
  return e.path;
}

/** The same address in the page's language when it has been translated; `english` says the link stays in English. */
export function localPath(enPath: string, locale: Locale): { to: string; english: boolean } {
  if (locale === 'en') return { to: enPath, english: false };
  const t = twinFor(enPath, locale);
  return t && t !== enPath ? { to: t, english: false } : { to: enPath, english: true };
}

/** The next `n` events at or after `now`. */
export const nextUp = (events: CalEvent[], now: Date, n = 3) => events.filter((e) => e.time.getTime() >= now.getTime()).slice(0, n);

/** Events grouped by calendar month in `tz` (0–11), in order; empty months are left out. */
export function byMonth(events: CalEvent[], tz: string): { month: number; events: CalEvent[] }[] {
  const out: { month: number; events: CalEvent[] }[] = [];
  for (const e of events) {
    const m = localParts(e.time, tz).month;
    const last = out[out.length - 1];
    if (last && last.month === m) last.events.push(e);
    else out.push({ month: m, events: [e] });
  }
  return out;
}

/** The site's address, for links inside calendar files (which open outside the site). */
export const SITE_URL = 'https://planetarynow.com';

/** One event as a calendar entry: an instant in UTC (or its real span), with a link to the page about it. */
export function toIcsEvent(e: CalEvent, now: Date, locale: Locale = 'en'): IcsEvent {
  const w = ASTRO_CALENDAR_MESSAGES[locale].words;
  const url = `${SITE_URL}${localPath(eventPath(e, now), locale).to}`;
  const at = e.span ? w.greatestAt(e.time.toISOString().slice(11, 16)) : '';
  return {
    uid: e.id,
    start: e.span?.start ?? e.time,
    end: e.span?.end,
    title: e.title,
    description: `${e.detail}${at}\n${w.more}: ${url}`,
    url,
  };
}

/** A calendar file of events, for one event or a whole (filtered) year. */
export const calendarFile = (events: CalEvent[], now: Date, name?: string, locale: Locale = 'en') =>
  icsCalendar(
    events.map((e) => toIcsEvent(e, now, locale)),
    { name, now },
  );

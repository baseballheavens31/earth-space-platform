/**
 * Every astronomy event of a calendar year, for /astronomy-calendar: Moon phases with the site's full moon names and
 * supermoons, meteor shower peaks, eclipses, solstices and equinoxes, Earth's perihelion and aphelion, oppositions and
 * greatest elongations, retrograde stations and close conjunctions. Nothing is fetched and nothing is typed in by hand:
 * everything comes from the same calculations as the month, full moon, eclipse, meteor and conjunction pages
 * (astronomy-engine, MIT). The year runs from local midnight on 1 January to local midnight on 1 January in `tz`.
 */
import * as A from 'astronomy-engine';
import { fullMoonNames, fullMoons, seasonsOf } from '@esi/core/calendar';
import { ECLIPSE_CITIES, eclipseSlug, lunarEclipseView, solarEclipseAt, upcomingLunarEclipses, upcomingSolarEclipses } from '@esi/core/eclipses';
import { upcomingShowerPeaks } from '@esi/core/meteors';
import { moonPhaseName, nextQuarters } from '@esi/core/sky';
import { nextBestViewing, type PlanetName } from '@esi/core/solarsystem';
import { MONTH_SLUGS } from './fullMoonPages';
import { icsCalendar, type IcsEvent } from './ics';
import { localMidnight } from './localDate';
import { showerSlug } from './meteorShowerPages';
import { retrogradeLoops } from './retrogradeLoops';
import { moonPasses, NAKED_EYE, planetPairings, sepWords } from './skyPairs';

const DAY = 86_400_000;
/** The Moon-pass scan's grid (moonPasses in skyPairs.ts). */
const MOON_STEP = 3 * 3_600_000;

/** The filter groups on the page, in the order the checkboxes show. */
export const CAL_TYPES = ['moon', 'eclipse', 'meteors', 'seasons', 'planets', 'conjunctions'] as const;
export type CalType = (typeof CAL_TYPES)[number];
export const CAL_TYPE_LABEL: Record<CalType, string> = {
  moon: 'Full and new moons',
  eclipse: 'Eclipses',
  meteors: 'Meteor showers',
  seasons: 'Solstices, equinoxes and Earth’s orbit',
  planets: 'Planets: oppositions, elongations, retrograde',
  conjunctions: 'Conjunctions',
};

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
  const seen = ECLIPSE_CITIES.filter((c) => (lunar ? lunarEclipseView(lunar, c.lat, c.lon).visibility !== 'none' : solarEclipseAt(peak, c.lat, c.lon) !== null));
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
  opts: { whereSeen?: boolean; countries?: (body: 'solar' | 'lunar', peak: Date) => string[] } = {},
): CalEvent[] {
  const whereSeen = opts.whereSeen ?? true;
  const countriesOf = opts.countries ?? eclipseCountries;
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
      const superWord = m.size === 'supermoon' ? (m === closest ? ', supermoon (closest of the year)' : ', supermoon') : m.size === 'micromoon' ? ', micromoon' : '';
      const title = `Full Moon: ${m.name}${superWord}`;
      out.push({
        id: uid(m.time, 'full-moon'),
        type: 'moon',
        time: m.time,
        title,
        detail: `${km(m.distanceKm)} from Earth${m === closest ? ', the nearest full Moon of the year' : ''}.`,
        path: `/full-moons/${MONTH_SLUGS[localParts(m.time, tz).month]}`,
      });
    }
    for (const q of nextQuarters(new Date(start.getTime() - 1), 56).filter((x) => x.quarter === 'new' && inYear(x.time)))
      out.push({ id: uid(q.time, 'new-moon'), type: 'moon', time: q.time, title: 'New Moon', detail: 'The darkest nights of the month for stars, galaxies and meteors.', path: '/moon-calendar' });
  }

  if (want.has('meteors')) {
    for (const p of upcomingShowerPeaks(new Date(start.getTime() - 1)).filter((x) => inYear(x.peak))) {
      const pct = Math.round(p.moonFraction * 100);
      const phase = moonPhaseName(A.MoonPhase(p.peak)).toLowerCase();
      out.push({
        id: uid(p.peak, `${p.shower.code}-meteors`),
        type: 'meteors',
        time: p.peak,
        title: `${p.shower.name} meteor shower peaks`,
        detail: `Moon that night: ${phase}, ${pct}% lit (${p.moonInterference} moonlight). Up to about ${p.shower.zhr} meteors an hour in a perfectly dark sky with the radiant overhead.`,
        path: `/meteor-showers/${showerSlug(p.shower)}`,
      });
    }
  }

  if (want.has('eclipse')) {
    for (const e of upcomingSolarEclipses(new Date(start.getTime() - 1), 4).filter((x) => inYear(x.peak))) {
      const countries = whereSeen ? countriesOf('solar', e.peak) : [];
      const seen = !whereSeen ? '' : countries.length ? ` Of the ${ECLIPSE_CITIES.length} big cities the site checks, seen at least in part from ones in ${listWords(countries)}.` : ` Seen from none of the ${ECLIPSE_CITIES.length} big cities the site checks.`;
      out.push({
        id: uid(e.peak, `${e.kind}-solar-eclipse`),
        type: 'eclipse',
        time: e.peak,
        title: `${cap(e.kind)} solar eclipse`,
        detail: `Time of greatest eclipse.${seen} Never look at the Sun without eclipse glasses.`,
        path: `/eclipses/${eclipseSlug(e.peak)}`,
        eclipse: { body: 'solar', peak: e.peak, countries },
      });
    }
    for (const e of upcomingLunarEclipses(new Date(start.getTime() - 1), 4).filter((x) => inYear(x.peak))) {
      const countries = whereSeen ? countriesOf('lunar', e.peak) : [];
      const seen = !whereSeen
        ? ' Seen wherever the Moon is up at the time.'
        : ` Seen wherever the Moon is up at the time, ${countries.length ? `including cities in ${listWords(countries)}` : `but from none of the ${ECLIPSE_CITIES.length} big cities the site checks`}.`;
      out.push({
        id: uid(e.peak, `${e.kind}-lunar-eclipse`),
        type: 'eclipse',
        time: e.peak,
        span: e.penumbral,
        title: `${cap(e.kind)} lunar eclipse`,
        detail: `Time of greatest eclipse${e.kind === 'penumbral' ? '; a penumbral eclipse only dims the Moon slightly' : ''}.${seen}`,
        path: `/eclipses/${eclipseSlug(e.peak)}`,
        eclipse: { body: 'lunar', peak: e.peak, countries },
      });
    }
  }

  if (want.has('seasons')) {
    const words: Record<string, [string, string]> = {
      marchEquinox: ['March equinox', 'Day and night about equal everywhere: spring begins in the Northern Hemisphere, autumn in the Southern.'],
      juneSolstice: ['June solstice', 'Longest day in the Northern Hemisphere, shortest in the Southern.'],
      septemberEquinox: ['September equinox', 'Day and night about equal everywhere: autumn begins in the Northern Hemisphere, spring in the Southern.'],
      decemberSolstice: ['December solstice', 'Shortest day in the Northern Hemisphere, longest in the Southern.'],
    };
    for (const y of [year - 1, year, year + 1]) {
      const s = seasonsOf(y);
      for (const k of Object.keys(words) as (keyof typeof words)[]) {
        const t = s[k as 'marchEquinox'];
        if (inYear(t)) out.push({ id: uid(t, words[k]![0]), type: 'seasons', time: t, title: words[k]![0], detail: words[k]![1], path: '/seasons' });
      }
    }
    for (let ap = A.SearchPlanetApsis(A.Body.Earth, new Date(start.getTime() - 200 * DAY)); ap.time.date < end; ap = A.NextPlanetApsis(A.Body.Earth, ap)) {
      if (!inYear(ap.time.date)) continue;
      const peri = ap.kind === A.ApsisKind.Pericenter;
      out.push({
        id: uid(ap.time.date, peri ? 'perihelion' : 'aphelion'),
        type: 'seasons',
        time: ap.time.date,
        title: peri ? 'Earth at perihelion (closest to the Sun)' : 'Earth at aphelion (farthest from the Sun)',
        detail: `${km(Math.round(ap.dist_km / 1000) * 1000)} from the Sun. The distance is not what causes the seasons.`,
        path: '/seasons',
      });
    }
  }

  if (want.has('planets')) {
    for (const name of ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'] as PlanetName[]) {
      for (let v = nextBestViewing(name, new Date(start.getTime() - 1)); v.time < end; v = nextBestViewing(name, new Date(v.time.getTime() + DAY))) {
        if (!inYear(v.time)) continue;
        const opp = v.kind === 'opposition';
        const side = v.kind === 'evening elongation' ? 'evening' : 'morning';
        out.push({
          id: uid(v.time, `${name}-${opp ? 'opposition' : `${side}-elongation`}`),
          type: 'planets',
          time: v.time,
          title: opp ? `${name} at opposition` : `${name} at greatest ${side} elongation`,
          detail: opp
            ? `Opposite the Sun: up all night and at its brightest for the year${name === 'Uranus' || name === 'Neptune' ? ' (binoculars or a telescope needed)' : ''}.`
            : `${Math.round(v.elongation ?? 0)}° from the Sun: best seen ${side === 'evening' ? 'low in the west after sunset' : 'low in the east before sunrise'}.`,
          path: '/planets',
        });
      }
    }
    for (const l of retrogradeLoops(start, days)) {
      if (inYear(l.start))
        out.push({ id: uid(l.start, `${l.planet}-retrograde-starts`), type: 'planets', time: l.start, title: `${l.planet} turns retrograde`, detail: `It stops and seems to drift westward against the stars for ${l.days} days, in ${l.constellation}.`, path: '/retrograde' });
      if (inYear(l.end))
        out.push({ id: uid(l.end, `${l.planet}-retrograde-ends`), type: 'planets', time: l.end, title: `${l.planet} ends retrograde`, detail: `It stops again and resumes its usual eastward motion, ${l.backDeg.toFixed(1)}° back from where it turned.`, path: '/retrograde' });
    }
  }

  if (want.has('conjunctions')) out.push(...conjunctionEvents(start, end, days));

  return out.sort(byTime);
}

/**
 * Close conjunctions in [start, end): every planet pair and every Moon pass, or only one pair (`part.pair`, two
 * NAKED_EYE ids) or only the Moon passing one planet (`part.moon`), so the scan can be split into small jobs.
 */
function conjunctionEvents(
  start: Date,
  end: Date,
  days: number,
  part?: { pair?: string[]; moon?: string; window?: [stepFrom: number, stepTo: number] },
): CalEvent[] {
  const inYear = (t: Date) => t >= start && t < end;
  const out: CalEvent[] = [];
  const from = new Date(start.getTime() - 2 * DAY);
  // A stretch of the Moon scan's three-hour grid: it finds the passes on steps stepFrom + 1 … stepTo − 1, so
  // windows [0, a], [a, b], …, [y, n] find each pass of the whole scan exactly once, at the same instant.
  const w = part?.window;
  const moonFrom = w ? new Date(from.getTime() + w[0] * MOON_STEP) : from;
  const moonDays = w ? ((w[1] - w[0]) * MOON_STEP) / DAY : days + 4;
  if (!part?.moon)
    for (const c of planetPairings(from, days + 4, PLANET_PAIR_DEG, part?.pair).filter((x) => inYear(x.date) && x.sunDeg >= GLARE_DEG))
      out.push({
        id: uid(c.date, `${c.a}-${c.b}-conjunction`),
        type: 'conjunctions',
        time: c.date,
        title: `${c.a} and ${c.b} in conjunction`,
        detail: `${cap(sepWords(c.sepDeg))}, in the ${c.sky} sky, in ${c.constellation}.`,
        path: '/planet-conjunctions',
      });
  if (!part?.pair)
    for (const c of moonPasses(moonFrom, moonDays, MOON_PASS_DEG, part?.moon ? [part.moon] : undefined).filter((x) => inYear(x.date) && x.sunDeg >= GLARE_DEG))
      out.push({
        id: uid(c.date, `moon-${c.b}`),
        type: 'conjunctions',
        time: c.date,
        title: `Moon passes ${c.b}`,
        detail: `${cap(sepWords(c.sepDeg))} as seen from Earth’s centre (it can differ by about a degree from your place), in the ${c.sky} sky.`,
        path: '/planet-conjunctions',
      });
  return out;
}

/** One piece of slow work: calendar events, or one eclipse city that sees an eclipse (`key` is body and peak time). */
export type SlowPiece = CalEvent | { seen: string; country: string };

/**
 * The slow part of astroCalendar (which cities see each eclipse, and the conjunction scan) as small jobs of a few
 * milliseconds each (one eclipse city, one planet pair, the Moon and one planet), for runChunked, so a phone stays
 * responsive while they run. `finish` turns all the jobs' pieces, in job order, and the quick groups into exactly astroCalendar(year, tz).
 */
export function slowCalendar(
  year: number,
  tz: string,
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
      if (body === 'lunar') lunar ??= upcomingLunarEclipses(new Date(peak.getTime() - DAY), 1)[0]!;
      const sees = lunar ? lunarEclipseView(lunar, c.lat, c.lon).visibility !== 'none' : solarEclipseAt(peak, c.lat, c.lon) !== null;
      return sees ? [{ seen: keyOf(body, peak), country: c.country }] : [];
    });
  });
  const pairs = NAKED_EYE.flatMap((a, i) => NAKED_EYE.slice(i + 1).map((b) => [a, b]));
  // The Moon scan of each planet in six stretches (about two months each).
  const steps = Math.ceil(((days + 4) * DAY) / MOON_STEP);
  const cuts = Array.from({ length: 7 }, (_, i) => Math.round((steps * i) / 6));
  const windows = cuts.slice(0, -1).map((a, i): [number, number] => [a, cuts[i + 1]!]);
  const jobs = [
    ...cityJobs,
    ...pairs.map((pair) => (): SlowPiece[] => conjunctionEvents(start, end, days, { pair })),
    ...NAKED_EYE.flatMap((moon) =>
      windows.map((window) => (): SlowPiece[] => conjunctionEvents(start, end, days, { moon, window })),
    ),
  ];
  /** `quick`: astroCalendar(year, tz, QUICK_TYPES, { whereSeen: false }), which the page already has. */
  const finish = (pieces: SlowPiece[], quick: CalEvent[]): CalEvent[] => {
    const seen = new Map<string, string[]>();
    const events: CalEvent[] = [];
    for (const p of pieces) {
      if ('seen' in p) seen.set(p.seen, [...(seen.get(p.seen) ?? []), p.country]);
      else events.push(p);
    }
    const countries = (body: 'solar' | 'lunar', peak: Date) => [...new Set(seen.get(keyOf(body, peak)) ?? [])];
    const eclipseEvents = astroCalendar(year, tz, ['eclipse'], { countries });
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
export function toIcsEvent(e: CalEvent, now: Date): IcsEvent {
  const url = `${SITE_URL}${eventPath(e, now)}`;
  const at = e.span ? ` Greatest eclipse at ${e.time.toISOString().slice(11, 16)} UTC.` : '';
  return { uid: e.id, start: e.span?.start ?? e.time, end: e.span?.end, title: e.title, description: `${e.detail}${at}\nMore: ${url}`, url };
}

/** A calendar file of events, for one event or a whole (filtered) year. */
export const calendarFile = (events: CalEvent[], now: Date, name?: string) =>
  icsCalendar(
    events.map((e) => toIcsEvent(e, now)),
    { name, now },
  );

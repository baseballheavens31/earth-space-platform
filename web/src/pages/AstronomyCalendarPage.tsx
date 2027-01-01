import { Y as META_YEAR } from '../lib/routeMeta';
import { useEffect, useId, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { richText } from '../components/PageFaq';
import { useI18n } from '../i18n/useLocale';
import { cityName } from '../i18n/places';
import { ASTRO_CALENDAR_MESSAGES } from '../i18n/messages/astroCalendar';
import { LOCALES } from '../i18n/locales';
import { dateFormat } from '../i18n/batches/t09Words';
import { SUPERMOON_KM } from '@esi/core/calendar';
import { lunarEclipseView, solarEclipseAt, upcomingLunarEclipses } from '@esi/core/eclipses';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import {
  astroCalendar,
  byMonth,
  CAL_TYPES,
  calendarFile,
  eventPath,
  GLARE_DEG,
  localPath,
  MOON_PASS_DEG,
  PLANET_PAIR_DEG,
  nextUp,
  QUICK_TYPES,
  slowCalendar,
  type CalEvent,
  type CalType,
} from '../lib/astroCalendar';
import { runChunked } from '../lib/chunked';
import { downloadIcs } from '../lib/ics';
import { localYearMonth } from '../lib/localDate';
import { useReady } from '../lib/prerender';

const KIND_COLOR: Record<CalType, string> = {
  moon: '#8a94a6',
  eclipse: '#7b2d8b',
  meteors: '#3a86ff',
  seasons: '#2a9d8f',
  planets: '#e4572e',
  conjunctions: '#c8a46e',
};
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
type Msg = (typeof ASTRO_CALENDAR_MESSAGES)['en'];
const viewerZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
};
const fileSlug = (e: CalEvent) => e.id.replace(/@.*$/, '');

/** What an eclipse looks like from the chosen place, in a few words. */
function fromHere(e: CalEvent, lat: number, lon: number, placeName: string, m: Msg, pctOf: (p: number) => string): string | null {
  if (!e.eclipse) return null;
  if (e.eclipse.body === 'solar') {
    const v = solarEclipseAt(e.eclipse.peak, lat, lon);
    if (!v) return m.fromSolarNone(placeName);
    const pct = Math.round(v.obscuration * 100);
    return m.fromSolar(placeName, v.central ? (v.kind as 'total' | 'annular' | 'hybrid') : null, pctOf(pct), v.visibility === 'part');
  }
  const lunar = upcomingLunarEclipses(new Date(e.eclipse.peak.getTime() - 86_400_000), 1)[0]!;
  const v = lunarEclipseView(lunar, lat, lon);
  return v.visibility === 'none' ? m.fromLunarNone(placeName) : m.fromLunar(placeName, v.visibility === 'all');
}

export default function AstronomyCalendarPage() {
  const { locale, f } = useI18n();
  const m = ASTRO_CALENDAR_MESSAGES[locale];
  const en = locale === 'en';
  const intl = en ? 'en-US' : LOCALES[locale].intl;
  const pctOf = (p: number) => (en ? `${p}%` : f.pct(p / 100));
  const nowMs = useNow(10 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  // In the prerendered HTML too: for New York (or the address's place) on the build day (lib/prerender.ts).
  const mounted = useReady();
  const { place, setPlace } = usePlace();
  // The place's zone (New York's in the prerendered HTML); UTC only for the browser's first, empty render.
  const tz = mounted ? (place.tz ?? viewerZone()) : 'UTC';
  const thisYear = localYearMonth(now, tz).year;
  const [params, setParams] = useSearchParams();
  const asked = Number(params.get('year'));
  // Opens on the same year as the search title (routeMeta's Y): from mid-December that is next year.
  const defaultYear = META_YEAR;
  const year = Number.isInteger(asked) && Math.abs(asked - thisYear) <= 1 ? asked : defaultYear;
  const goYear = (y: number) => {
    const p = new URLSearchParams(params);
    if (y === defaultYear) p.delete('year');
    else p.set('year', String(y));
    setParams(p, { replace: true });
  };
  usePageTitle(m.title(year));

  // The quick groups draw at once (and are in the prerendered page); conjunctions and where each eclipse is seen follow.
  const quick = useMemo(() => astroCalendar(year, tz, QUICK_TYPES, { whereSeen: false, locale }), [year, tz, locale]);
  const [full, setFull] = useState<{ key: string; events: CalEvent[] } | null>(null);
  const key = `${year}|${tz}|${locale}`;
  useEffect(() => {
    if (!mounted) return;
    // In slices of about 30 ms between frames (a second or more of work on a phone), so taps and scrolling are
    // answered while it runs; the result is exactly astroCalendar(year, tz, CAL_TYPES, { locale }).
    let cancel = () => {};
    const id = setTimeout(() => {
      const { jobs, finish } = slowCalendar(year, tz, locale);
      cancel = runChunked(jobs, (pieces) => setFull({ key, events: finish(pieces, quick) }));
    }, 30);
    return () => {
      clearTimeout(id);
      cancel();
    };
  }, [mounted, key, year, tz, locale, quick]);
  const ready = full?.key === key;
  const events = ready ? full.events : quick;

  const [shown, setShown] = useState<Record<CalType, boolean>>(
    () => Object.fromEntries(CAL_TYPES.map((t) => [t, true])) as Record<CalType, boolean>,
  );
  const filtered = events.filter((e) => shown[e.type]);
  const months = byMonth(filtered, tz);
  const counts = Object.fromEntries(CAL_TYPES.map((t) => [t, events.filter((e) => e.type === t).length])) as Record<CalType, number>;

  // Next up: from now, whatever year is on screen (this year, running into next year in late December).
  const soon = useMemo(() => {
    if (!mounted) return [];
    const cur = year === thisYear ? events : astroCalendar(thisYear, tz, QUICK_TYPES, { whereSeen: false, locale });
    const list = nextUp(
      cur.filter((e) => shown[e.type]),
      now,
    );
    return list.length >= 3
      ? list
      : [
          ...list,
          ...nextUp(
            astroCalendar(thisYear + 1, tz, QUICK_TYPES, { whereSeen: false, locale }).filter((e) => shown[e.type]),
            now,
          ),
        ].slice(0, 3);
  }, [mounted, year, thisYear, tz, events, shown, now, locale]);

  const fmtDay = en
    ? (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', month: 'short', day: 'numeric' }).format(d)
    : dateFormat(locale, { timeZone: tz, weekday: 'short', month: 'short', day: 'numeric' });
  const fmtClock = en
    ? (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(d)
    : (d: Date) => f.time(d, tz);
  const zoneName = new Intl.DateTimeFormat(intl, { timeZone: tz, timeZoneName: 'long' })
    .formatToParts(new Date(Date.UTC(year, 0, 15)))
    .find((p) => p.type === 'timeZoneName')?.value;
  const placeName = en || place.id === 'custom' ? place.name : cityName(place.name, locale);
  const monthName = (i: number) =>
    en ? MONTHS[i]! : new Intl.DateTimeFormat(intl, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2001, i, 15)));
  /** A site link in the page's markup: to the translated page, or to the English one with the "(in English)" marker. */
  const href = (enPath: string, text: string) => {
    const l = localPath(enPath, locale);
    return `[${text}](${l.to})${l.english ? m.inEnglish : ''}`;
  };
  const filterId = useId();

  const addOne = (e: CalEvent) => downloadIcs(calendarFile([e], new Date(), undefined, locale), fileSlug(e));
  const addAll = () =>
    downloadIcs(
      calendarFile(filtered, new Date(), m.fileName(year), locale),
      en ? `astronomy-calendar-${year}` : `${m.path.split('/').pop()}-${year}`,
    );
  const eventLink = (e: CalEvent, className: string) => {
    const l = localPath(eventPath(e, now), locale);
    return (
      <>
        <Link to={l.to} className={className}>
          {e.title}
        </Link>
        {l.english && <span className="text-sm text-muted">{m.inEnglish}</span>}
      </>
    );
  };

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: en ? '/' : `/${locale}` },
          { label: m.sky, to: localPath('/sky-tonight', locale).to },
          { label: m.crumb },
        ]}
        title={m.title(year)}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {mounted && soon.length > 0 && (
        <section aria-labelledby="next-heading" className="mt-6 border-l-4 border-trace bg-surface px-5 py-5">
          <h2 id="next-heading" className="text-sm font-medium text-muted">
            {m.nextUp}
          </h2>
          <ol className="mt-2 list-none space-y-2 p-0">
            {soon.map((e) => (
              <li key={e.id}>
                <span className="font-display text-xl">{fmtDay(e.time)}</span>
                <span className="text-muted">, {fmtClock(e.time)}: </span>
                {eventLink(e, 'underline-offset-4 hover:underline')}
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3" role="group" aria-label={m.chooseYear}>
        <button
          type="button"
          onClick={() => goYear(year - 1)}
          aria-label={m.prevYear(thisYear - 1)}
          disabled={year <= thisYear - 1}
          className="rounded-lg border border-border px-3 py-2 hover:border-accent disabled:opacity-50"
        >
          {thisYear - 1}
        </button>
        <p className="min-w-[6rem] text-center font-display text-2xl" aria-live="polite">
          {year}
        </p>
        <button
          type="button"
          onClick={() => goYear(year + 1)}
          aria-label={m.nextYear(thisYear + 1)}
          disabled={year >= thisYear + 1}
          className="rounded-lg border border-border px-3 py-2 hover:border-accent disabled:opacity-50"
        >
          {thisYear + 1}
        </button>
        {year !== thisYear && (
          <button type="button" onClick={() => goYear(thisYear)} className="rounded-lg px-3 py-2 underline underline-offset-4">
            {m.backTo(thisYear)}
          </button>
        )}
      </div>
      <p className="mt-3 text-sm text-muted">
        {mounted && tz !== 'UTC' ? m.tzNote(placeName, tz.replace(/_/g, ' '), zoneName ?? null) : m.utcNote}
        {m.changeNote}
      </p>

      <section aria-labelledby={`${filterId}-h`} className="mt-10">
        <h2 id={`${filterId}-h`} className="text-2xl">
          {m.eventsIn(year)}
        </h2>
        <fieldset className="mt-4">
          <legend className="text-sm font-medium">{m.show}</legend>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            {CAL_TYPES.map((t) => (
              <label key={t} className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={shown[t]}
                  onChange={(ev) => setShown((s) => ({ ...s, [t]: ev.target.checked }))}
                  className="h-4 w-4"
                />
                <span className="mr-0.5 inline-block h-2.5 w-2.5 rounded-full" style={{ background: KIND_COLOR[t] }} aria-hidden="true" />
                <span>
                  {m.words.types[t]} <span className="text-muted">({t === 'conjunctions' && !ready ? m.working : counts[t]})</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={addAll}
            disabled={!ready || filtered.length === 0}
            className="rounded-lg border border-border px-4 py-2 font-medium hover:border-accent disabled:opacity-50"
          >
            {ready ? m.download(filtered.length) : m.downloadYear}
          </button>
          <p className="text-sm text-muted" aria-live="polite">
            {ready ? m.showing(filtered.length, events.length) : m.finding}
          </p>
        </div>
        <p className="mt-2 text-sm text-muted">{m.fileNote}</p>

        {months.map((g) => (
          <section key={g.month} aria-labelledby={`m-${g.month}`} className="mt-10">
            <h3 id={`m-${g.month}`} className="text-xl">
              {m.monthHeading(monthName(g.month), year)}
            </h3>
            <ol className="mt-3 list-none p-0">
              {g.events.map((e) => {
                const local = mounted && e.eclipse ? fromHere(e, place.lat, place.lon, placeName, m, pctOf) : null;
                return (
                  <li key={e.id} className="grid grid-cols-[7.5rem_1fr] gap-4 border-t border-border py-3 sm:grid-cols-[10rem_1fr_auto]">
                    <span>
                      <span className="block font-medium">{fmtDay(e.time)}</span>
                      <span className="block text-sm text-muted">{fmtClock(e.time)}</span>
                    </span>
                    <span>
                      <span
                        className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle"
                        style={{ background: KIND_COLOR[e.type] }}
                        aria-hidden="true"
                      />
                      {eventLink(e, 'font-medium underline-offset-4 hover:underline')}
                      <span className="block text-sm text-muted">{e.detail}</span>
                      {local && <span className="block text-sm">{local}</span>}
                    </span>
                    <span className="col-start-2 sm:col-start-auto">
                      <button
                        type="button"
                        onClick={() => addOne(e)}
                        aria-label={m.addAria(e.title, fmtDay(e.time))}
                        className="rounded-lg border border-border px-3 py-1.5 text-sm hover:border-accent"
                      >
                        {m.add}
                      </button>
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
        {filtered.length === 0 && <p className="mt-6 text-muted">{m.empty}</p>}
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.howHeading}</h2>
        <p className="mt-3">{m.how1}</p>
        <p className="mt-3">
          {richText(
            m.how2(href, en ? SUPERMOON_KM.toLocaleString('en-US') : f.int(SUPERMOON_KM), PLANET_PAIR_DEG, MOON_PASS_DEG, GLARE_DEG),
            locale,
          )}
        </p>
        <p className="mt-3">{richText(m.how3(href), locale)}</p>
      </section>
    </div>
  );
}

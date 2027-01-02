import { useCallback, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { parseUsgsFeed } from '@esi/core';
import { nightSkyMonth, type MonthEvent } from '@esi/core/month';
import { eclipseSlug } from '@esi/core/eclipses';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { loadGlobalTemp } from '../lib/batch13';
import { USGS_BASE } from '../lib/config';
import { formatMag } from '../lib/format';
import { monthLookFor } from '../lib/monthLookFor';
import { MonthLookFor, MonthPlanets } from '../components/MonthLookFor';
import { LOOK_FOR_MESSAGES } from '../i18n/messages/lookFor';
import {
  monthBounds,
  monthLabel,
  monthOfDate,
  monthStatus,
  monthTemperature,
  monthLabelIn,
  monthNameIn,
  monthPath,
  monthTitle,
  parseYm,
  shiftMonth,
  ymOf,
  type MonthRef,
} from '../lib/monthRoundup';
import NotFound from './NotFound';
import { FaqSection } from '../components/PageFaq';
import { monthFaq } from '../lib/skyEventFaq';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { eclipseBase, twinFor } from '../i18n/twins';
import { MONTH_MESSAGES } from '../i18n/messages/month';
import { QUAKE_MESSAGES, quakePlace } from '../i18n/messages/quakes';
import { placeEs } from '../lib/es';
import type { Locale } from '../i18n/locales';
import { quakeHref } from '../lib/quakeSlug';

const dayFmts = new Map<string, Intl.DateTimeFormat>();
const dayFmt = (intl: string) => {
  let f = dayFmts.get(intl);
  if (!f) dayFmts.set(intl, (f = new Intl.DateTimeFormat(intl, { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' })));
  return f;
};
const longDays = new Map<string, Intl.DateTimeFormat>();
/** "3 January", "3 de enero", "3. Januar": for dates inside a sentence. */
const longDay = (intl: string) => {
  let f = longDays.get(intl);
  if (!f) longDays.set(intl, (f = new Intl.DateTimeFormat(intl, { timeZone: 'UTC', day: 'numeric', month: 'long' })));
  return f;
};
const timeFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
/** The page in this language when it has been translated, otherwise the English one. */
const local = (path: string, locale: Locale) => (locale === 'en' ? path : (twinFor(path, locale) ?? path));

/** Sky events that are the same for everyone (planet-near-Moon passes depend on where you are, so they stay on the night-sky page). */
const GLOBAL_KINDS = new Set<MonthEvent['kind']>([
  'quarter',
  'meteors',
  'opposition',
  'elongation',
  'solar-eclipse',
  'lunar-eclipse',
  'season',
]);

function linkFor(e: MonthEvent, locale: Locale): string | null {
  // Eclipse pages exist for eclipses still to come; past ones are on the past-eclipses page.
  if (e.kind === 'solar-eclipse' || e.kind === 'lunar-eclipse')
    return e.time.getTime() > Date.now() ? `${eclipseBase(locale)}/${eclipseSlug(e.time)}` : '/past-eclipses';
  if (e.kind === 'meteors') return local('/meteor-showers', locale);
  if (e.kind === 'season') return '/seasons';
  if (e.kind === 'quarter') return local('/moon-calendar', locale);
  return '/planets';
}

async function loadQuakes(r: MonthRef, signal: AbortSignal) {
  const [start, end] = monthBounds(r);
  const qs = new URLSearchParams({
    format: 'geojson',
    starttime: start.toISOString().slice(0, 10),
    endtime: end.toISOString().slice(0, 10),
    minmagnitude: '6',
    orderby: 'magnitude',
    limit: '50',
  });
  const url = `${USGS_BASE}/fdsnws/event/1/query?${qs.toString()}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`The USGS earthquake catalogue did not answer (HTTP ${res.status}).`);
  return parseUsgsFeed(await res.json(), { fetchedAt: new Date().toISOString(), sourceUrl: url }).events.filter((e) => {
    const t = new Date(e.occurredAt).getTime();
    return t >= start.getTime() && t < end.getTime() && (e.ext.magnitude ?? 0) >= 6;
  });
}

export default function MonthRoundupPage() {
  const params = useParams();
  const { locale, f } = useI18n();
  const m = MONTH_MESSAGES[locale];
  const intl = locale === 'en' ? 'en-GB' : LOCALES[locale].intl;
  const days = dayFmt(intl);
  const word = (e: MonthEvent) => m.event(e.info, f.pct, f.num) ?? { title: e.title, detail: e.detail };
  const place = (p: string | null, fallback: string) =>
    locale === 'en' ? (p ?? fallback) : locale === 'es' ? placeEs(p) : quakePlace(p, QUAKE_MESSAGES[locale]);
  const enOnly = (to: string) => (locale !== 'en' && !to.startsWith(`/${locale}`) ? m.inEnglish : '');
  // /month on its own shows the current month (its canonical address is the dated one).
  const ym = params.ym ?? ymOf(monthOfDate(new Date()));
  const ref = parseYm(ym);
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  usePageTitle(ref ? monthTitle(ref, locale) : 'Page not found');

  const sky = useMemo(() => {
    if (!ref) return null;
    const [start, end] = monthBounds(ref);
    return nightSkyMonth(0, 0, start, end)
      .events.filter((e) => GLOBAL_KINDS.has(e.kind) && e.time >= start && e.time < end)
      .sort((a, b) => a.time.getTime() - b.time.getTime());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ym]);

  const look = useMemo(() => (ref && sky ? monthLookFor(ref, sky) : null), [ym, sky]); // eslint-disable-line react-hooks/exhaustive-deps

  const status = ref ? monthStatus(ref, now) : 'future';
  const quakes = usePolled(
    useCallback((s: AbortSignal) => (ref && status !== 'future' ? loadQuakes(ref, s) : Promise.resolve(null)), [ym, status]), // eslint-disable-line react-hooks/exhaustive-deps
    60 * 60_000,
    'earthquakes',
  );
  const temps = usePolled(
    useCallback((s: AbortSignal) => (status === 'future' ? Promise.resolve(null) : loadGlobalTemp(s)), [status]),
    24 * 3_600_000,
    'temperature record',
  );

  if (!ref || !sky || !look) return <NotFound />;
  const prev = shiftMonth(ref, -1);
  const next = shiftMonth(ref, 1);
  const temp = temps.data ? monthTemperature(temps.data, ref) : null;
  const list = quakes.data ?? [];
  const m7 = list.filter((e) => (e.ext.magnitude ?? 0) >= 7).length;
  const highlights = sky.filter((e) => e.kind !== 'quarter');
  const quarters = sky.filter((e) => e.kind === 'quarter');
  const label = monthLabelIn(ref, locale);
  const inRange = (r: MonthRef) => ymOf(r) >= ymOf(shiftMonth(monthOfDate(now), -12)) && ymOf(r) <= ymOf(shiftMonth(monthOfDate(now), 1));
  const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }, { label: cap(label) }]}
        title={m.heading(label)}
        lede={m.lede(label, status)}
      />

      <MonthLookFor
        look={look}
        locale={locale}
        date={(d) => longDay(intl).format(d)}
        eventTitle={(e) => word(e).title}
        heading={LOOK_FOR_MESSAGES[locale].heading}
        withFullMoon
      />

      <section aria-labelledby="sky-heading" className="mt-12">
        <h2 id="sky-heading" className="text-3xl">
          {m.skyHeading}
        </h2>
        {highlights.length > 0 ? (
          <ul className="mt-4 list-none divide-y divide-border p-0">
            {highlights.map((e) => {
              const to = linkFor(e, locale);
              const w = word(e);
              return (
                <li key={`${e.kind}${e.time.getTime()}`} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr]">
                  <span className="tabular-nums text-muted">{days.format(e.time)}</span>
                  <span>
                    {to ? <Link to={to}>{w.title}</Link> : w.title}
                    {to && enOnly(to) && <span className="text-sm text-muted">{enOnly(to)}</span>}
                    {w.detail && <span className="block text-sm text-muted">{w.detail}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3">{m.noHighlights}</p>
        )}
        <h3 className="mt-8 font-display text-xl">{m.phasesHeading}</h3>
        <ul className="mt-3 grid list-none gap-x-8 gap-y-2 p-0 sm:grid-cols-2">
          {quarters.map((q) => (
            <li key={q.time.getTime()} className="flex justify-between gap-4 border-t border-border pt-2">
              <span>
                {word(q).title}
                {q.info.kind === 'quarter' && q.info.closest && <span className="block text-sm text-muted">{word(q).detail}</span>}
              </span>
              <span className="shrink-0 tabular-nums text-muted">
                {days.format(q.time)}, {timeFmt.format(q.time)} UTC
              </span>
            </li>
          ))}
        </ul>
        <MonthPlanets look={look} locale={locale} month={monthNameIn(ref.month, locale)} />
        <p className="mt-3 text-sm text-muted">
          {m.utcNote} <Link to={`/night-sky?month=${ymOf(ref)}`}>{m.nightSkyLink}</Link>
          {m.inEnglish}.
        </p>
      </section>

      <section aria-labelledby="earth-heading" className="mt-14">
        <h2 id="earth-heading" className="text-3xl">
          {m.earthHeading}
        </h2>
        {status === 'future' ? (
          <p className="mt-3">{m.earthLater(label)}</p>
        ) : (
          <>
            <h3 className="mt-6 font-display text-xl">{m.quakesHeading}</h3>
            {quakes.loading && !quakes.data ? (
              <LoadingBlock label={m.quakesLoading} />
            ) : quakes.error && !quakes.data ? (
              <ErrorState title={m.quakesUnavailable} message={quakes.error.message} onRetry={quakes.refresh} />
            ) : list.length === 0 ? (
              <p className="mt-2">{m.noQuakes(label, status)}</p>
            ) : (
              <>
                <p className="mt-2">{m.quakeCount(list.length, m7, status)}</p>
                <ol className="mt-3 list-none divide-y divide-border p-0">
                  {list.slice(0, 8).map((e) => (
                    <li key={e.providerEventId} className="grid gap-1 py-2 sm:grid-cols-[5rem_1fr_8rem]">
                      <span className="font-display text-lg tabular-nums">
                        M{locale === 'en' ? formatMag(e.ext.magnitude) : f.num(e.ext.magnitude ?? 0, 1)}
                      </span>
                      <Link to={quakeHref(e)}>{place(e.place, e.title)}</Link>
                      <span className="tabular-nums text-muted">{days.format(new Date(e.occurredAt))}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}

            <h3 className="mt-8 font-display text-xl">{m.tempHeading}</h3>
            {temps.loading && !temps.data ? (
              <LoadingBlock label={m.tempLoading} />
            ) : temps.error && !temps.data ? (
              <ErrorState title={m.tempUnavailable} message={temps.error.message} onRetry={temps.refresh} />
            ) : temp ? (
              <p className="mt-2">
                {m.temp(
                  label,
                  `${temp.vsPreindustrial >= 0 ? '+' : '−'}${locale === 'en' ? Math.abs(temp.vsPreindustrial).toFixed(2) : f.num(Math.abs(temp.vsPreindustrial), 2)} °C`,
                  monthNameIn(ref.month, locale),
                  temp.rank,
                  temp.of,
                )}{' '}
                <Link to="/global-temperature">{m.tempLink}</Link>
                {m.inEnglish}.
              </p>
            ) : (
              <p className="mt-2">
                {m.tempPending} <Link to="/global-temperature">{m.tempSoFar}</Link>
                {m.inEnglish}.
              </p>
            )}
          </>
        )}
      </section>

      <nav aria-label={m.otherMonths} className="mt-14 flex flex-wrap justify-between gap-4 border-t border-border pt-6">
        {/* Links stay within the months that have pages: the last 12, this one and the next. */}
        {inRange(prev) ? <Link to={monthPath(prev, locale)}>← {cap(monthLabelIn(prev, locale))}</Link> : <span />}
        {inRange(next) ? <Link to={monthPath(next, locale)}>{cap(monthLabelIn(next, locale))} →</Link> : <span />}
      </nav>

      <FaqSection items={monthFaq(ymOf(ref), locale, now, sky)} locale={locale} />

      <p className="mt-10 max-w-3xl text-sm text-muted">{m.sources}</p>
      <LocaleNote />
    </article>
  );
}

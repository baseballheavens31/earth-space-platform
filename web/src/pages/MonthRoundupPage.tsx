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
import {
  monthBounds,
  monthLabel,
  monthOfDate,
  monthStatus,
  monthTemperature,
  monthTitle,
  ordinal,
  parseYm,
  shiftMonth,
  ymOf,
  MONTH_NAMES,
  type MonthRef,
} from '../lib/monthRoundup';
import NotFound from './NotFound';

const dayFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' });
const timeFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

/** Sky events that are the same for everyone (planet-near-Moon passes depend on where you are, so they stay on the night-sky page). */
const GLOBAL_KINDS = new Set<MonthEvent['kind']>(['quarter', 'meteors', 'opposition', 'elongation', 'solar-eclipse', 'lunar-eclipse', 'season']);

function linkFor(e: MonthEvent): string | null {
  // Eclipse pages exist for eclipses still to come; past ones are on the past-eclipses page.
  if (e.kind === 'solar-eclipse' || e.kind === 'lunar-eclipse') return e.time.getTime() > Date.now() ? `/eclipses/${eclipseSlug(e.time)}` : '/past-eclipses';
  if (e.kind === 'meteors') return '/meteor-showers';
  if (e.kind === 'season') return '/seasons';
  if (e.kind === 'quarter') return '/moon-calendar';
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
  // /month on its own shows the current month (its canonical address is the dated one).
  const ym = params.ym ?? ymOf(monthOfDate(new Date()));
  const ref = parseYm(ym);
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  usePageTitle(ref ? monthTitle(ref) : 'Page not found');

  const sky = useMemo(() => {
    if (!ref) return null;
    const [start, end] = monthBounds(ref);
    return nightSkyMonth(0, 0, start, end)
      .events.filter((e) => GLOBAL_KINDS.has(e.kind) && e.time >= start && e.time < end)
      .sort((a, b) => a.time.getTime() - b.time.getTime());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ym]);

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

  if (!ref || !sky) return <NotFound />;
  const prev = shiftMonth(ref, -1);
  const next = shiftMonth(ref, 1);
  const temp = temps.data ? monthTemperature(temps.data, ref) : null;
  const list = quakes.data ?? [];
  const m7 = list.filter((e) => (e.ext.magnitude ?? 0) >= 7).length;
  const highlights = sky.filter((e) => e.kind !== 'quarter');
  const quarters = sky.filter((e) => e.kind === 'quarter');
  const label = monthLabel(ref);

  return (
    <article>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Month by month' }, { label }]}
        title={`${label} on Earth and in the sky`}
        lede={
          status === 'future'
            ? `What to look out for in ${label}: the Moon’s phases, meteor showers, eclipses and planets. The Earth half fills in once the month starts.`
            : status === 'current'
              ? `${label} so far: the sky events of the month, the strongest earthquakes until now, and how warm the world is running.`
              : `Looking back at ${label}: what happened in the sky, the strongest earthquakes, and how warm the world was.`
        }
      />

      <section aria-labelledby="sky-heading">
        <h2 id="sky-heading" className="text-3xl">
          In the sky
        </h2>
        {highlights.length > 0 ? (
          <ul className="mt-4 list-none divide-y divide-border p-0">
            {highlights.map((e) => {
              const to = linkFor(e);
              return (
                <li key={`${e.kind}${e.time.getTime()}`} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr]">
                  <span className="tabular-nums text-muted">{dayFmt.format(e.time)}</span>
                  <span>
                    {to ? <Link to={to}>{e.title}</Link> : e.title}
                    {e.detail && <span className="block text-sm text-muted">{e.detail}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3">No eclipses, major meteor showers, solstices or planet oppositions this month.</p>
        )}
        <h3 className="mt-8 font-display text-xl">The Moon’s phases</h3>
        <ul className="mt-3 grid list-none gap-x-8 gap-y-2 p-0 sm:grid-cols-2">
          {quarters.map((q) => (
            <li key={q.time.getTime()} className="flex justify-between gap-4 border-t border-border pt-2">
              <span>{q.title}</span>
              <span className="tabular-nums text-muted">
                {dayFmt.format(q.time)}, {timeFmt.format(q.time)} UTC
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">
          Times in UTC. For which planets are up and when the Moon passes them from where you are, see{' '}
          <Link to={`/night-sky?month=${ymOf(ref)}`}>the night sky this month</Link>.
        </p>
      </section>

      <section aria-labelledby="earth-heading" className="mt-14">
        <h2 id="earth-heading" className="text-3xl">
          On Earth
        </h2>
        {status === 'future' ? (
          <p className="mt-3">This part fills in once {label} begins: the strongest earthquakes and the month’s global temperature.</p>
        ) : (
          <>
            <h3 className="mt-6 font-display text-xl">Strongest earthquakes</h3>
            {quakes.loading && !quakes.data ? (
              <LoadingBlock label="Loading earthquakes…" />
            ) : quakes.error && !quakes.data ? (
              <ErrorState title="Earthquakes are unavailable" message={quakes.error.message} onRetry={quakes.refresh} />
            ) : list.length === 0 ? (
              <p className="mt-2">No earthquakes of magnitude 6 or more {status === 'current' ? 'so far this month' : `in ${label}`}.</p>
            ) : (
              <>
                <p className="mt-2">
                  {list.length} earthquake{list.length === 1 ? '' : 's'} of magnitude 6 or more{m7 ? `, ${m7} of them 7 or more` : ''}
                  {status === 'current' ? ' so far' : ''}. The world averages about 12 to 13 a month.
                </p>
                <ol className="mt-3 list-none divide-y divide-border p-0">
                  {list.slice(0, 8).map((e) => (
                    <li key={e.providerEventId} className="grid gap-1 py-2 sm:grid-cols-[5rem_1fr_8rem]">
                      <span className="font-display text-lg tabular-nums">M{formatMag(e.ext.magnitude)}</span>
                      <Link to={`/earthquakes/${e.providerEventId}`}>{e.place ?? e.title}</Link>
                      <span className="tabular-nums text-muted">{dayFmt.format(new Date(e.occurredAt))}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}

            <h3 className="mt-8 font-display text-xl">Global temperature</h3>
            {temps.loading && !temps.data ? (
              <LoadingBlock label="Loading the temperature record…" />
            ) : temps.error && !temps.data ? (
              <ErrorState title="The temperature record is unavailable" message={temps.error.message} onRetry={temps.refresh} />
            ) : temp ? (
              <p className="mt-2">
                {label} was {temp.vsPreindustrial >= 0 ? '+' : '−'}
                {Math.abs(temp.vsPreindustrial).toFixed(2)} °C compared with the late 1800s,
                {temp.rank === 1 ? ` the warmest ${MONTH_NAMES[ref.month - 1]} on record` : ` the ${ordinal(temp.rank)} warmest ${MONTH_NAMES[ref.month - 1]}`} in {temp.of} years of
                NOAA’s record. <Link to="/global-temperature">The full record</Link>.
              </p>
            ) : (
              <p className="mt-2">
                NOAA publishes each month’s global temperature around the middle of the next month; it will appear here then.{' '}
                <Link to="/global-temperature">The record so far</Link>.
              </p>
            )}
          </>
        )}
      </section>

      <nav aria-label="Other months" className="mt-14 flex flex-wrap justify-between gap-4 border-t border-border pt-6">
        {/* Links stay within the months that have pages: the last 12, this one and the next. */}
        {ymOf(prev) >= ymOf(shiftMonth(monthOfDate(now), -12)) ? <Link to={`/month/${ymOf(prev)}`}>← {monthLabel(prev)}</Link> : <span />}
        {ymOf(next) <= ymOf(shiftMonth(monthOfDate(now), 1)) ? <Link to={`/month/${ymOf(next)}`}>{monthLabel(next)} →</Link> : <span />}
      </nav>

      <p className="mt-10 max-w-3xl text-sm text-muted">
        Sky events calculated with astronomy-engine. Earthquakes: USGS ComCat, magnitude 6 and above. Temperature: NOAA NCEI global land and ocean
        record, compared with its 1850–1900 average.
      </p>
    </article>
  );
}

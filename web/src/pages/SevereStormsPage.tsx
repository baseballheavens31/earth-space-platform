import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { countByKind, fetchNwsAlerts, fetchNwsAlertsByEvent, inNwsCoverage, fetchStormReports, SEVERE_EVENTS, type StormReport } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { STORM_COLORS } from '../components/StormMap';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { NWS_BASE, SPC_BASE } from '../lib/config';

const StormMap = lazy(() => import('../components/StormMap'));
const fmtDay = (yymmdd: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' }).format(
    new Date(Date.UTC(2000 + Number(yymmdd.slice(0, 2)), Number(yymmdd.slice(2, 4)) - 1, Number(yymmdd.slice(4, 6)))),
  );
const fmtTime = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(
    new Date(iso),
  );
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function ReportList({ reports, kind, limit }: { reports: StormReport[]; kind: StormReport['kind']; limit: number }) {
  const list = reports.filter((r) => r.kind === kind);
  if (list.length === 0) return null;
  const sorted = kind === 'tornado' ? list : [...list].sort((a, b) => (b.magnitude ?? 0) - (a.magnitude ?? 0));
  return (
    <ul className="mt-3 list-none space-y-2 p-0">
      {sorted.slice(0, limit).map((r) => (
        <li key={`${r.time}-${r.place}-${r.lat}`} className="border-t border-border pt-2">
          <span className="font-medium">
            {r.place}, {r.state}
          </span>
          {r.magnitude !== null && (
            <span className="ml-2 text-sm">{kind === 'hail' ? `${r.magnitude.toFixed(2)} in hail` : `${r.magnitude} mph gust`}</span>
          )}
          <span className="block text-sm text-muted">
            {fmtTime(r.time)}. {r.comment}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function SevereStormsPage() {
  usePageTitle('Tornadoes and severe storms today');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const here = usePolled(
    useCallback((s: AbortSignal) => fetchNwsAlerts(place.lat, place.lon, s, NWS_BASE), [place.lat, place.lon]),
    2 * 60_000,
    'alerts for your place',
  );
  const hereSevere = (here.data ?? []).filter((a) => (SEVERE_EVENTS as readonly string[]).includes(a.event));
  const hereOther = (here.data ?? []).filter((a) => !(SEVERE_EVENTS as readonly string[]).includes(a.event));
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const alerts = usePolled(
    useCallback((s: AbortSignal) => fetchNwsAlertsByEvent(SEVERE_EVENTS, s, NWS_BASE), []),
    2 * 60_000,
    'severe weather alerts',
  );
  const today = usePolled(
    useCallback((s: AbortSignal) => fetchStormReports('today', new Date(), s, SPC_BASE), []),
    5 * 60_000,
    "today's storm reports",
  );
  const yday = usePolled(
    useCallback((s: AbortSignal) => fetchStormReports('yesterday', new Date(), s, SPC_BASE), []),
    30 * 60_000,
    "yesterday's storm reports",
  );
  const [which, setWhich] = useState<'today' | 'yesterday'>('today');
  const shown = which === 'today' ? today : yday;
  const counts = useMemo(() => (shown.data ? countByKind(shown.data.reports) : null), [shown.data]);
  const byEvent = useMemo(() => {
    const m = new Map<string, number>();
    for (const a of alerts.data ?? []) m.set(a.event, (m.get(a.event) ?? 0) + 1);
    return m;
  }, [alerts.data]);
  const tornadoWarnings = (alerts.data ?? []).filter((a) => a.event === 'Tornado Warning');

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Severe storms' }]}
        title="Tornado warnings and severe storms"
        lede="Whether a tornado warning is in force where you are, every tornado and severe thunderstorm watch and warning across the US right now, and every tornado, damaging wind and large hail report from today and yesterday."
      />
      <p className="max-w-3xl border-l-4 border-trace-soft pl-5 text-muted">
        If a tornado warning is issued for your area, take shelter now: go to the lowest floor, into an interior room away from windows.
        This page repeats official information and can lag behind it; follow your local National Weather Service office, emergency alerts
        and local officials.
      </p>

      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="here-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5" id="here">
        <h2 id="here-heading" className="text-sm font-medium text-muted">
          Tornado warnings for {place.name}
        </h2>
        {here.loading && !here.data && <p className="mt-2 text-muted">Checking the National Weather Service for {place.name}…</p>}
        {!inNwsCoverage(place.lat, place.lon) && (
          <p className="mt-2">
            The National Weather Service issues warnings only for the United States and its territories, so there is nothing to show for{' '}
            {place.name}. Outside the US, follow your national weather service.
          </p>
        )}
        {here.error && !here.data && !here.loading && inNwsCoverage(place.lat, place.lon) && (
          <p className="mt-2">Alerts for {place.name} didn’t load. Check weather.gov or your local news.</p>
        )}
        {here.data && mounted && inNwsCoverage(place.lat, place.lon) && (
          <>
            <p className="mt-1 font-display text-2xl leading-snug" id="here-answer">
              {hereSevere.length === 0
                ? `No tornado or severe thunderstorm warning or watch for ${place.name} right now.`
                : hereSevere.map((a) => a.event).filter((e, i, xs) => xs.indexOf(e) === i).join(' and ') + ` in force for ${place.name}.`}
            </p>
            {hereSevere.map((a) => (
              <div key={a.id} className="mt-3">
                <p className="font-medium">
                  {a.event}
                  {(a.ends ?? a.expires) ? `, until ${fmtTime((a.ends ?? a.expires)!)}` : ''}
                </p>
                {a.instruction && <p className="mt-1">{a.instruction}</p>}
              </div>
            ))}
            {hereOther.length > 0 && (
              <p className="mt-2 text-sm">
                Other alerts here: {hereOther.map((a) => a.event).filter((e, i, xs) => xs.indexOf(e) === i).join(', ')}. See them in full on the{' '}
                <Link to="/weather">US weather forecast</Link>.
              </p>
            )}
          </>
        )}
      </section>

      <section aria-labelledby="active-heading" className="mt-12">
        <h2 id="active-heading" className="text-3xl">
          In force across the US right now
        </h2>
        {alerts.loading && <LoadingBlock className="mt-4" label="Loading active alerts…" />}
        {!alerts.data && alerts.error && !alerts.loading && (
          <div className="mt-4">
            <ErrorState title="Alerts are unavailable" message={alerts.error.message} onRetry={alerts.refresh} />
          </div>
        )}
        {alerts.data && mounted && (
          <>
            <p className="mt-4 font-display text-2xl leading-snug sm:text-3xl" style={{ fontWeight: 420 }}>
              {alerts.data.length === 0
                ? 'No tornado or severe thunderstorm watches or warnings are in force in the US.'
                : SEVERE_EVENTS.filter((e) => byEvent.get(e))
                    .map((e) => plural(byEvent.get(e)!, e.toLowerCase(), `${e.toLowerCase()}s`))
                    .join(', ') + ' in force.'}
            </p>
            {tornadoWarnings.length > 0 && (
              <ul className="mt-4 list-none space-y-3 p-0">
                {tornadoWarnings.map((a) => (
                  <li key={a.id} className="border-l-4 border-[#b3261e] bg-surface px-4 py-3">
                    <p className="font-medium">{a.area}</p>
                    <p className="text-sm text-muted">
                      {a.sender}
                      {(a.ends ?? a.expires) ? `, until ${fmtTime((a.ends ?? a.expires)!)}` : ''}.
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-sm text-muted">
              Check your own place for alerts and the forecast on <Link to="/place">Your place</Link>.
            </p>
          </>
        )}
      </section>

      <section aria-labelledby="reports-heading" className="mt-16">
        <h2 id="reports-heading" className="text-3xl">
          Storm reports
        </h2>
        <div className="mt-3 flex gap-2" role="group" aria-label="Report day">
          {(['today', 'yesterday'] as const).map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={which === w}
              onClick={() => setWhich(w)}
              className={`rounded-md border px-3 py-1.5 text-sm ${which === w ? 'border-trace bg-surface-2 font-medium' : 'border-border'}`}
            >
              {w === 'today' ? 'Today' : 'Yesterday'}
            </button>
          ))}
        </div>
        {shown.loading && <LoadingBlock className="mt-4" label="Loading storm reports…" />}
        {!shown.data && shown.error && !shown.loading && (
          <div className="mt-4">
            <ErrorState title="Storm reports are unavailable" message={shown.error.message} onRetry={shown.refresh} />
          </div>
        )}
        {shown.data && counts && mounted && (
          <>
            <p className="mt-4 text-lg">
              {fmtDay(shown.data.day)} (report day from 12:00 UTC): {plural(counts.tornado, 'tornado report', 'tornado reports')},{' '}
              {plural(counts.wind, 'damaging wind report', 'damaging wind reports')} and{' '}
              {plural(counts.hail, 'large hail report', 'large hail reports')}.
            </p>
            <p className="mt-1 flex flex-wrap gap-x-5 text-sm text-muted" aria-hidden="true">
              {(Object.keys(STORM_COLORS) as (keyof typeof STORM_COLORS)[]).map((k) => (
                <span key={k} className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded-full" style={{ background: STORM_COLORS[k] }} />{' '}
                  {k === 'tornado' ? 'Tornado' : k === 'wind' ? 'Wind' : 'Hail'}
                </span>
              ))}
            </p>
            <div className="mt-4">
              <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
                <StormMap
                  reports={shown.data.reports}
                  ariaLabel={`Map of ${shown.data.reports.length} storm reports across the US. The lists below give every tornado report and the strongest wind and hail.`}
                />
              </Suspense>
            </div>
            <div className="mt-8 grid gap-10 lg:grid-cols-3">
              <div>
                <h3 className="font-display text-xl">Tornadoes</h3>
                {counts.tornado === 0 ? (
                  <p className="mt-2 text-muted">None reported.</p>
                ) : (
                  <ReportList reports={shown.data.reports} kind="tornado" limit={30} />
                )}
              </div>
              <div>
                <h3 className="font-display text-xl">Strongest wind</h3>
                {counts.wind === 0 ? (
                  <p className="mt-2 text-muted">None reported.</p>
                ) : (
                  <ReportList reports={shown.data.reports} kind="wind" limit={8} />
                )}
              </div>
              <div>
                <h3 className="font-display text-xl">Largest hail</h3>
                {counts.hail === 0 ? (
                  <p className="mt-2 text-muted">None reported.</p>
                ) : (
                  <ReportList reports={shown.data.reports} kind="hail" limit={8} />
                )}
              </div>
            </div>
          </>
        )}
      </section>

      <section aria-labelledby="terms-heading" className="mt-16">
        <h2 id="terms-heading" className="text-3xl">
          How to read this
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Watch or warning?</dt>
            <dd className="mt-1 text-muted">
              A <strong>watch</strong> means conditions could produce tornadoes or severe storms in the next few hours: be ready. A{' '}
              <strong>warning</strong> means one is happening or about to, near you: act now.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">What counts as severe</dt>
            <dd className="mt-1 text-muted">
              The National Weather Service calls a thunderstorm severe when it brings hail of 1 inch or more, winds of 58 mph or more, or a
              tornado.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Reports are preliminary</dt>
            <dd className="mt-1 text-muted">
              Reports come from spotters, the public, emergency managers and instruments, and arrive within minutes. One tornado can be
              reported several times, and some are later reclassified after damage surveys.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Tornado ratings</dt>
            <dd className="mt-1 text-muted">
              Tornadoes are rated EF0 to EF5 on the Enhanced Fujita scale after a survey of the damage, usually a day or more later, so new
              reports show no rating.
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="ef-heading" className="mt-16">
        <h2 id="ef-heading" className="text-3xl">
          The Enhanced Fujita (EF) scale
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          Survey teams rate a tornado by the worst damage it did, then estimate the wind that damage takes. The winds are 3-second gusts.
        </p>
        <div className="mt-6 overflow-x-auto" role="region" aria-label="EF scale table, scrolls sideways on small screens" tabIndex={0}>
          <table className="w-full min-w-[36rem] text-left">
            <caption className="sr-only">Enhanced Fujita tornado ratings, estimated wind gusts and typical damage</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">Rating</th>
                <th scope="col" className="py-2 pr-4 font-medium">Wind gusts</th>
                <th scope="col" className="py-2 font-medium">Typical damage</th>
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ['EF0', '65–85 mph (105–137 km/h)', 'Light: shingles and gutters off, branches broken, shallow-rooted trees pushed over.'],
                  ['EF1', '86–110 mph (138–177 km/h)', 'Moderate: roofs badly stripped, mobile homes overturned, windows and doors blown in.'],
                  ['EF2', '111–135 mph (178–217 km/h)', 'Considerable: roofs torn off well-built houses, mobile homes destroyed, large trees snapped.'],
                  ['EF3', '136–165 mph (218–266 km/h)', 'Severe: whole storeys of well-built houses destroyed, heavy cars lifted, trains overturned.'],
                  ['EF4', '166–200 mph (267–322 km/h)', 'Devastating: well-built houses levelled, cars thrown.'],
                  ['EF5', 'Over 200 mph (over 322 km/h)', 'Incredible: strong frame houses swept off their foundations, concrete buildings badly damaged.'],
                ] as const
              ).map(([r, w, d]) => (
                <tr key={r} className="border-t border-border">
                  <th scope="row" className="py-2 pr-4 text-left font-display text-xl">{r}</th>
                  <td className="py-2 pr-4 tabular-nums">{w}</td>
                  <td className="py-2">{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-muted">
          The scale replaced the original Fujita (F) scale in the US in 2007. A tornado that hits only open fields can be rated low because
          there was little to damage.
        </p>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Reports from the{' '}
        <a href="https://www.spc.noaa.gov/climo/reports/" target="_blank" rel="noreferrer">
          NOAA Storm Prediction Center
        </a>
        ; watches and warnings from the National Weather Service. Both read directly in your browser.
      </p>
    </div>
  );
}

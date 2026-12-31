import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { parseLaunches, ProviderError, upcomingLaunches } from '@esi/core';
import { compassPoint } from '@esi/core/sky';
import { parseStarlink, STARLINK_WORKING_ALT_KM, starlinkTrains, type StarlinkTrain } from '@esi/core/starlink';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCachedMany } from '../lib/cache';

const fmtWhen = (d: Date, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);
const fmtClock = (d: Date, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, hour: 'numeric', minute: '2-digit' }).format(d);
const thousands = (n: number) => n.toLocaleString('en-US');

function TrainItem({ t, tz }: { t: StarlinkTrain; tz: string | null }) {
  return (
    <li className="border-t border-border py-3">
      <p className="font-display text-xl">{fmtWhen(t.start.time, tz)}</p>
      <p className="mt-1">
        {t.count === 1 ? 'One satellite' : `${t.count} satellites in a line`}, appearing in the {compassPoint(t.start.azimuthDeg)}, highest at{' '}
        {Math.round(t.peak.altitudeDeg)}° in the {compassPoint(t.peak.azimuthDeg)}, gone by {fmtClock(t.end.time, tz)} in the{' '}
        {compassPoint(t.end.azimuthDeg)}.
      </p>
    </li>
  );
}

export default function StarlinkPage() {
  usePageTitle('Starlink satellites');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const q = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const m = await fetchCachedMany(['celestrak-starlink', 'll2-launches-upcoming'], signal);
      const s = m.get('celestrak-starlink');
      if (!s) throw new ProviderError('not-found', 'Our server has not made its first copy of the Starlink data yet. It updates every 6 hours; check back later today.');
      return {
        fetchedAt: s.fetchedAt,
        summary: parseStarlink(s.body),
        launches: parseLaunches(m.get('ll2-launches-upcoming')?.body ?? null),
      };
    }, []),
    60 * 60_000,
    'the Starlink data',
  );

  // Pass prediction takes a moment for a few dozen satellites, so it runs after the page has drawn.
  const [trains, setTrains] = useState<StarlinkTrain[] | null>(null);
  const hour = Math.floor(nowMs / 3_600_000);
  useEffect(() => {
    if (!mounted || !q.data) return;
    setTrains(null);
    const id = window.setTimeout(() => {
      setTrains(starlinkTrains(q.data!.summary.newest, place.lat, place.lon, new Date(hour * 3_600_000), 48));
    }, 30);
    return () => window.clearTimeout(id);
  }, [mounted, q.data, place.lat, place.lon, hour]);

  const d = q.data;
  const newestBatch = d?.summary.batches[0];
  const climbing = newestBatch ? newestBatch.altKm < STARLINK_WORKING_ALT_KM : false;
  const nextStarlink = useMemo(
    () => (d ? upcomingLaunches(d.launches, nowMs).filter((l) => /starlink/i.test(`${l.name} ${l.mission ?? ''}`)).slice(0, 3) : []),
    [d, nowMs],
  );

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Starlink' }]}
        title="Starlink satellites"
        lede="When the newest Starlink satellites pass over you, when the next batch launches, and how many are up there."
      />

      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !d && <LoadingBlock className="mt-8" label="Loading Starlink data…" />}
      {!d && q.error && !q.loading && (
        <div className="mt-8">
          <ErrorState title="The Starlink data is unavailable" message={q.error.message} onRetry={q.refresh} />
        </div>
      )}

      {d && (
        <>
          <section aria-labelledby="passes-heading" className="mt-10">
            <h2 id="passes-heading" className="text-3xl">
              Over {mounted ? place.name : 'your place'} in the next two days
            </h2>
            <div className="mt-3">
              <DataFreshness
                fetchedAt={d.fetchedAt}
                generatedAt={null}
                sourceName="CelesTrak (US Space Force elements, copied every 6 hours)"
                copyStaleAfterMinutes={13 * 60}
                refreshing={q.refreshing}
                onRefresh={q.refresh}
              />
            </div>
            {newestBatch && (
              <p className="mt-4 max-w-3xl">
                {climbing
                  ? `The newest batch (${newestBatch.count} satellites) is still climbing at about ${newestBatch.altKm} km, so it can still look like a line of moving stars: the "Starlink train".`
                  : `The newest batches have reached their working altitude of about ${newestBatch.altKm} km and spread out. Each satellite is now faint, about as bright as the dimmest stars you can see from a dark place, so you need a dark sky and a little luck.`}
              </p>
            )}
            {!mounted || trains === null ? (
              <LoadingBlock className="mt-4" label="Working out passes…" />
            ) : trains.length === 0 ? (
              <p className="mt-4 max-w-3xl font-display text-2xl leading-snug">
                No visible passes of the newest batches over {place.name} in the next two days.
              </p>
            ) : (
              <ul className="mt-4 max-w-3xl list-none p-0">
                {trains.slice(0, 8).map((t) => (
                  <TrainItem key={`${t.launch}-${t.start.time.getTime()}`} t={t} tz={place.tz} />
                ))}
              </ul>
            )}
            <p className="mt-3 max-w-3xl text-sm text-muted">
              Only passes you can see: the satellites lit by the Sun while your sky is dark, at least 10° up. Times are local; predictions for
              a new batch can be off by a minute or more.
            </p>
          </section>

          <section aria-labelledby="launch-heading" className="mt-14">
            <h2 id="launch-heading" className="text-3xl">
              Next Starlink launches
            </h2>
            {nextStarlink.length === 0 ? (
              <p className="mt-3 max-w-3xl">No Starlink launch is scheduled in the launch list right now.</p>
            ) : (
              <ul className="mt-4 max-w-3xl list-none p-0">
                {nextStarlink.map((l) => (
                  <li key={l.id} className="border-t border-border py-3">
                    <p className="font-display text-xl">{l.name}</p>
                    <p className="mt-1 text-muted">
                      {fmtWhen(new Date(l.net), mounted ? place.tz : 'UTC')}
                      {l.precision && !['Second', 'Minute'].includes(l.precision) ? ' (date not yet exact)' : ''}
                      {l.location ? `, ${l.location}` : ''}. {l.statusName}.
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 max-w-3xl text-sm text-muted">
              A new batch is easiest to see as a train in the first few nights after launch, an hour or two after sunset or before sunrise.
              Come back here after a launch for its passes. All launches: <Link to="/rocket-launch-schedule">rocket launch schedule</Link>.
            </p>
          </section>

          <section aria-labelledby="numbers-heading" className="mt-14">
            <h2 id="numbers-heading" className="text-3xl">
              Starlink in numbers
            </h2>
            <p className="mt-3 font-display text-3xl">{thousands(d.summary.total)} Starlink satellites tracked</p>
            <p className="mt-1 text-sm text-muted">Every Starlink object with a public orbit, including some no longer in service.</p>
            {d.summary.batches.length > 0 && (
              <div className="mt-6 overflow-x-auto" role="region" aria-label="Newest Starlink batches, scrolls sideways on small screens" tabIndex={0}>
                <table className="w-full min-w-[30rem] text-left">
                  <caption className="sr-only">The newest Starlink launch batches, with how many satellites are tracked and their altitude</caption>
                  <thead className="text-sm text-muted">
                    <tr>
                      <th scope="col" className="py-2 pr-4 font-medium">Launch</th>
                      <th scope="col" className="py-2 pr-4 font-medium">Satellites</th>
                      <th scope="col" className="py-2 pr-4 font-medium">Average height</th>
                      <th scope="col" className="py-2 font-medium">Stage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.summary.batches.slice(0, 8).map((b) => (
                      <tr key={b.launch} className="border-t border-border">
                        <th scope="row" className="py-2 pr-4 text-left font-medium">
                          {b.launch.slice(0, 4)} launch no. {Number(b.launch.slice(5))}
                        </th>
                        <td className="py-2 pr-4 tabular-nums">{b.count}</td>
                        <td className="py-2 pr-4 tabular-nums">{thousands(b.altKm)} km</td>
                        <td className="py-2">{b.altKm < STARLINK_WORKING_ALT_KM ? 'Climbing' : 'At working height'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-3 max-w-3xl text-sm text-muted">
              “Launch no.” is the international designator: the launch’s number among all orbital launches worldwide that year.
            </p>
          </section>
        </>
      )}

      <section aria-labelledby="why-heading" className="mt-16 max-w-3xl">
        <h2 id="why-heading" className="text-3xl">
          Why Starlink looks like a train
        </h2>
        <p className="mt-3">
          Each rocket releases a few dozen satellites together in a low orbit. For the first days they travel one behind another, so sunlight
          catching them makes a string of evenly spaced moving points. Over the following weeks each satellite raises its own orbit to about
          550 km and turns its panels to reflect less light, and the line spreads out and fades.
        </p>
        <h3 className="mt-8 font-display text-2xl">How to see them</h3>
        <p className="mt-3">
          Look at the time and in the direction given above. Satellites are only visible when the sky is dark but the satellite, much higher
          up, is still in sunlight, which is why passes come in the hour or two after sunset and before sunrise. They move steadily, do not
          blink (unlike planes) and fade out when they enter Earth’s shadow. No telescope needed; binoculars help with fainter ones.
        </p>
        <p className="mt-3">
          For the much brighter International Space Station, see <Link to="/iss-tracker">ISS passes over your place</Link>.
        </p>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Orbits from <a href="https://celestrak.org/" target="_blank" rel="noreferrer">CelesTrak</a> (US Space Force data); launch schedule
        from Launch Library 2 by The Space Devs. Passes calculated with SGP4 in your browser.
      </p>
    </div>
  );
}

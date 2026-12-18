import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { exactTime, parseLaunches, upcomingLaunches, type Launch } from '@esi/core';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';

const VISIBLE_KM = 500;
const km = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const r = (d: number) => (d * Math.PI) / 180;
  const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lon2 - lon1) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
};

function when(l: Launch, tz: string | null) {
  const d = new Date(l.net);
  if (exactTime(l)) {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: tz ?? undefined,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
    }).format(d);
  }
  if (l.precision === 'Hour' || l.precision === 'Day') {
    return `No earlier than ${new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'short', month: 'short', day: 'numeric' }).format(d)}`;
  }
  return `No earlier than ${new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(d)}`;
}

function countdown(ms: number) {
  if (ms <= 0) return 'any moment';
  const m = Math.floor(ms / 60_000);
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  return d > 0 ? `in ${d} d ${h} h` : h > 0 ? `in ${h} h ${m % 60} min` : `in ${m} min`;
}

export default function LaunchesPage() {
  usePageTitle('Rocket launches: what is going up next');
  const nowMs = useNow(30_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const q = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const c = await fetchCached('ll2-launches-upcoming', signal);
      return { fetchedAt: c.fetchedAt, launches: parseLaunches(c.body) };
    }, []),
    15 * 60_000,
    'the launch list',
  );
  const list = useMemo(() => (q.data && mounted ? upcomingLaunches(q.data.launches, nowMs) : []), [q.data, mounted, nowMs]);
  const nearby = list.filter((l) => l.lat !== null && l.lon !== null && km(place.lat, place.lon, l.lat, l.lon) <= VISIBLE_KM);
  const next = list[0];
  const tz = place.tz;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Rocket launches' }]}
        title="Rocket launches"
        lede="The next launches worldwide: who is flying, what they are carrying and when, with countdowns and launches close enough to your place to see."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && <LoadingBlock className="mt-6" label="Loading the launch list…" />}
      {!q.data && q.error && !q.loading && (
        <div className="mt-6">
          <ErrorState title="The launch list is unavailable" message={q.error.message} onRetry={q.refresh} />
        </div>
      )}
      {q.data && mounted && (
        <>
          <div className="mt-6">
            <DataFreshness
              fetchedAt={q.data.fetchedAt}
              generatedAt={null}
              sourceName="Launch Library 2 by The Space Devs (copied hourly)" copyStaleAfterMinutes={150}
              refreshing={q.refreshing}
              onRefresh={q.refresh}
            />
          </div>
          {next && (
            <p
              className="mt-6 max-w-3xl border-l-4 border-trace-soft pl-5 font-display text-2xl leading-snug sm:text-3xl"
              style={{ fontWeight: 420 }}
            >
              Next: {next.name},{' '}
              {exactTime(next) ? countdown(Date.parse(next.net) - nowMs) : when(next, tz).replace('No earlier than', 'no earlier than')}
              {next.location ? ` from ${next.location}` : ''}.
            </p>
          )}

          <section aria-labelledby="near-heading" className="mt-12">
            <h2 id="near-heading" className="text-3xl">
              Launches you might see from {place.name}
            </h2>
            {nearby.length === 0 ? (
              <p className="mt-2 text-muted">
                None of the next {list.length} launches is from a site within {VISIBLE_KM} km. Launches can be seen from several hundred
                kilometres away in clear skies, especially just before sunrise or after sunset.
              </p>
            ) : (
              <p className="mt-2">
                {nearby.length} of the next {list.length} {list.length === 1 ? 'launch' : 'launches'} {nearby.length === 1 ? 'is' : 'are'}{' '}
                from a site within {VISIBLE_KM} km: {nearby.map((l) => `${l.name} (${when(l, tz)})`).join('; ')}. A rocket is easiest to
                spot in twilight, when its exhaust is still lit by the Sun.
              </p>
            )}
          </section>

          <section aria-labelledby="list-heading" className="mt-12">
            <h2 id="list-heading" className="text-3xl">
              Coming up
            </h2>
            <ol className="mt-6 list-none space-y-5 p-0">
              {list.map((l) => (
                <li key={l.id} className="grid gap-1 border-t border-border pt-4 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-6">
                  <div>
                    <p className="font-medium">{when(l, tz)}</p>
                    {exactTime(l) && <p className="text-sm text-muted">{countdown(Date.parse(l.net) - nowMs)}</p>}
                    <p className="mt-1 text-sm">
                      <span className="rounded-sm bg-surface-2 px-1.5 py-0.5">{l.statusName}</span>
                    </p>
                  </div>
                  <div>
                    <h3 className="font-display text-xl">{l.name}</h3>
                    <p className="text-sm text-muted">{[l.provider, l.rocket, l.orbit, l.location].filter(Boolean).join(', ')}</p>
                    {l.description && (
                      <details className="mt-1">
                        <summary className="cursor-pointer text-accent">About the mission</summary>
                        <p className="mt-1 max-w-3xl whitespace-pre-line">{l.description}</p>
                      </details>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Launch data from{' '}
        <a href="https://thespacedevs.com/llapi" target="_blank" rel="noreferrer">
          Launch Library 2 by The Space Devs
        </a>
        , copied once an hour. Launch times slip often: check the launch provider before travelling to watch. Satellites already in orbit
        are on <Link to="/satellites">space stations</Link>.
      </p>
    </div>
  );
}

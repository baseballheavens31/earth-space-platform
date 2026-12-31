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
import { icsEvent } from '../lib/ics';
import { compass, distanceBearing, launchLight, launchRegion, windowMinutes } from '../lib/launchViewing';

const VISIBLE_KM = 500;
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

const ordinal = (n: number) => {
  const t = n % 100;
  return `${n}${t >= 11 && t <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`;
};

function windowText(l: Launch, tz: string | null) {
  const m = windowMinutes(l);
  if (m === null || !exactTime(l)) return null;
  if (m === 0) return 'Instantaneous window: a delay means another day';
  const t = (iso: string) =>
    new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
  return `Window ${t(l.windowStart!)} to ${t(l.windowEnd!)} (${m >= 120 ? `${Math.round(m / 6) / 10} h` : `${m} min`})`;
}

function downloadIcs(l: Launch) {
  const start = new Date(l.net);
  const ics = icsEvent({
    uid: `${l.id}@earth-space-launches`,
    start,
    end: new Date(start.getTime() + 30 * 60_000),
    title: `Launch: ${l.name}`,
    description: [l.provider, l.rocket, l.location, 'Launch times often slip; check before you go.'].filter(Boolean).join('\n'),
  });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = `${(l.slug ?? l.id).slice(0, 60)}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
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
  const nearby = list
    .filter((l) => l.lat !== null && l.lon !== null)
    .map((l) => ({ l, ...distanceBearing(place.lat, place.lon, l.lat!, l.lon!) }))
    .filter((x) => x.km <= VISIBLE_KM);
  const [region, setRegion] = useState('All');
  const regions = useMemo(() => {
    const m = new Map<string, number>();
    for (const l of list) m.set(launchRegion(l), (m.get(launchRegion(l)) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [list]);
  const shown = region === 'All' ? list : list.filter((l) => launchRegion(l) === region);
  const next = list[0];
  const tz = place.tz;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Rocket launches' }]}
        title="Rocket launches"
        lede="The next 50 launches worldwide: who is flying, what they are carrying and when, with countdowns, launch windows, calendar reminders, and which launches you can see from your place and where to look."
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
              sourceName="Launch Library 2 by The Space Devs (copied hourly)"
              copyStaleAfterMinutes={150}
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
                from a site within {VISIBLE_KM} km. A rocket is easiest to spot in twilight, when its exhaust is still lit by the Sun.
              </p>
            )}
            {nearby.length > 0 && (
              <ul className="mt-4 list-none space-y-3 p-0" id="nearby-launches">
                {nearby.map(({ l, km, bearing }) => {
                  const light = launchLight(l);
                  return (
                    <li key={l.id} className="border-l-4 border-trace-soft bg-surface px-4 py-3">
                      <p className="font-medium">{l.name}</p>
                      <p className="text-sm">
                        {when(l, tz)}. The pad is about {Math.round(km)} km ({Math.round(km / 1.609)} mi) to the {compass(bearing)}: look{' '}
                        {compass(bearing)} and low; the rocket climbs into view{' '}
                        {km > 150 ? 'a minute or two after liftoff' : 'within seconds'}.
                        {light === 'twilight' && ' Twilight launch: a glowing, spreading plume is likely if the sky is clear.'}
                        {light === 'night' && ' Night launch: a bright moving point, visible from far away.'}
                        {light === 'day' && ' Daytime launch: look for the white trail; harder to spot from far away.'}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section aria-labelledby="list-heading" className="mt-12">
            <h2 id="list-heading" className="text-3xl">
              Coming up
            </h2>
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by launch region">
              {[['All', list.length] as [string, number], ...regions].map(([r, n]) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={region === r}
                  onClick={() => setRegion(r)}
                  className={`rounded-full border px-3 py-1.5 text-sm ${region === r ? 'border-accent bg-surface font-medium' : 'border-border'}`}
                >
                  {r} ({n})
                </button>
              ))}
            </div>
            <ol className="mt-6 list-none space-y-5 p-0" id="launch-list">
              {shown.map((l) => (
                <li key={l.id} className="grid gap-1 border-t border-border pt-4 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-6">
                  <div>
                    <p className="font-medium">{when(l, tz)}</p>
                    {exactTime(l) && <p className="text-sm text-muted">{countdown(Date.parse(l.net) - nowMs)}</p>}
                    <p className="mt-1 flex flex-wrap gap-1.5 text-sm">
                      <span className="rounded-sm bg-surface-2 px-1.5 py-0.5">{l.statusName}</span>
                      {l.webcastLive && (
                        <span className="rounded-sm bg-[#b3261e] px-1.5 py-0.5 font-medium text-white">Webcast live now</span>
                      )}
                    </p>
                    {windowText(l, tz) && <p className="mt-1 text-sm text-muted">{windowText(l, tz)}</p>}
                    {exactTime(l) && Date.parse(l.net) > nowMs && (
                      <button type="button" className="mt-1 text-sm text-accent underline" onClick={() => downloadIcs(l)}>
                        Add to calendar
                      </button>
                    )}
                  </div>
                  <div>
                    <h3 className="font-display text-xl">{l.name}</h3>
                    <p className="text-sm text-muted">{[l.provider, l.rocket, l.orbit, l.location].filter(Boolean).join(', ')}</p>
                    {(() => {
                      const notes: string[] = [];
                      if (exactTime(l) && launchLight(l) === 'twilight')
                        notes.push('Twilight launch: from far away, look for a glowing plume lit by the Sun.');
                      if (l.probability != null)
                        notes.push(
                          `Launch weather: ${l.probability}% chance of acceptable conditions${l.weatherConcerns ? ` (concerns: ${l.weatherConcerns.replace(/\.$/, '')})` : ''}.`,
                        );
                      if (l.provider && l.providerYearCount && l.providerYearCount > 1)
                        notes.push(
                          `${l.provider}${l.provider.endsWith('s') ? '’' : '’s'} ${ordinal(l.providerYearCount)} launch attempt of ${new Date(l.net).getUTCFullYear()}.`,
                        );
                      return notes.length ? <p className="mt-1 text-sm">{notes.join(' ')}</p> : null;
                    })()}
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
        are on <Link to="/iss-tracker">space stations</Link>.
      </p>
    </div>
  );
}

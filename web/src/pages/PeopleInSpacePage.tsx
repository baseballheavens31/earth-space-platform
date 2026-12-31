import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { parseAstronauts } from '../lib/batch1';
import { fetchCachedMany } from '../lib/cache';
import { groupByStation, parseExpeditions } from '../lib/stationCrews';
import { exactTime, parseLaunches, upcomingLaunches } from '@esi/core';

const CREWED = /\b(Crew|Soyuz MS|Shenzhou|Axiom|Ax-\d|Starliner|Gaganyaan|Polaris|Inspiration|Fram2|Vast)\b/i;

const days = (n: number) => (n >= 365 ? `${(n / 365.25).toFixed(1)} years` : `${Math.round(n)} days`);

export default function PeopleInSpacePage() {
  usePageTitle('How many people are in space right now?');
  const nowMs = useNow(60 * 60_000);
  const q = usePolled(
    useCallback(async (s: AbortSignal) => {
      const m = await fetchCachedMany(['ll2-in-space', 'll2-expeditions-active', 'll2-launches-upcoming'], s);
      const c = m.get('ll2-in-space');
      if (!c) throw new Error('The list of people in space has not been loaded yet.');
      const ex = m.get('ll2-expeditions-active');
      const ln = m.get('ll2-launches-upcoming');
      let launches: ReturnType<typeof parseLaunches> = [];
      try {
        launches = ln ? parseLaunches(ln.body) : [];
      } catch {
        launches = [];
      }
      return { fetchedAt: c.fetchedAt, people: parseAstronauts(c.body), expeditions: ex ? parseExpeditions(ex.body) : [], launches };
    }, []),
    30 * 60_000,
    'people in space',
  );
  const people = useMemo(() => q.data?.people ?? [], [q.data]);
  const byAgency = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of people) m.set(p.agency ?? 'Other', (m.get(p.agency ?? 'Other') ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [people]);
  const groups = useMemo(() => groupByStation(people, q.data?.expeditions ?? []), [people, q.data]);
  const nextCrew = useMemo(
    () =>
      upcomingLaunches(q.data?.launches ?? [], nowMs).find(
        (l) => l.missionType === 'Human Exploration' || l.missionType === 'Tourism' || CREWED.test(l.name),
      ) ?? null,
    [q.data, nowMs],
  );
  const totalDays = people.reduce((a, p) => a + (p.daysInSpace ?? 0), 0);
  const date = (iso: string) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(iso));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Space', to: '/rocket-launch-schedule' }, { label: 'People in space' }]}
        title="How many people are in space right now?"
        lede="Everyone in orbit at this moment, which space station they are on and their role, who they fly for, how long they have been up, and the next crewed launch."
      />

      {q.loading && !q.data && <LoadingBlock label="Counting people in space…" />}
      {q.error && !q.data && <ErrorState title="The list is unavailable" message={q.error.message} onRetry={q.refresh} />}

      {q.data && (
        <>
          <section aria-labelledby="count-heading" className="border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="count-heading" className="text-sm font-medium text-muted">
              In space right now
            </h2>
            <p className="mt-1 font-display text-5xl tabular-nums">{people.length}</p>
            <p className="mt-2">{byAgency.map(([a, n]) => `${n} from ${a}`).join(', ')}.</p>
            {groups.length > 0 && groups[0]!.station !== 'Elsewhere in orbit' && (
              <p className="mt-1" id="station-summary">
                {groups
                  .map(
                    (g) =>
                      `${g.people.length} ${g.station === 'Elsewhere in orbit' ? 'elsewhere in orbit' : `on the ${g.station.replace(/ space station$/, '')}`}`,
                  )
                  .join(', ')}
                .
              </p>
            )}
            {totalDays > 0 && (
              <p className="mt-1 text-sm text-muted">
                Between them, about {Math.round(totalDays / 365.25)} years in space over their careers.
              </p>
            )}
          </section>

          {nextCrew && (
            <p className="mt-6 max-w-3xl" id="next-crew">
              Next crewed launch: <span className="font-medium">{nextCrew.name}</span>,{' '}
              {exactTime(nextCrew)
                ? new Intl.DateTimeFormat('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                    timeZoneName: 'short',
                  }).format(new Date(nextCrew.net))
                : `no earlier than ${new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(nextCrew.net))}`}
              {nextCrew.location ? ` from ${nextCrew.location}` : ''}. <Link to="/rocket-launch-schedule">All upcoming launches</Link>.
            </p>
          )}

          {groups.map((g, gi) => (
            <section key={g.station} aria-labelledby={`station-${gi}`} className="mt-10">
              <h2 id={`station-${gi}`} className="text-2xl">
                {g.station}
                <span className="text-muted"> · {g.people.length}</span>
              </h2>
              {g.expedition && <p className="mt-1 text-sm text-muted">{g.expedition}</p>}
            {!g.expedition && (
              <p className="mt-1 text-sm text-muted">
                In orbit but on no active station expedition in the data: a short flight, or a crew change not yet recorded.
              </p>
            )}
              <ul className="mt-3 grid list-none gap-x-10 gap-y-2 p-0 md:grid-cols-2">
                {g.people.map((p) => {
                  const up = p.lastFlight ? Math.max(0, Math.floor((nowMs - Date.parse(p.lastFlight)) / 86_400_000)) : null;
                  return (
                    <li key={p.id} className="border-t border-border py-3">
                      <p className="font-display text-xl">
                        {p.wiki ? (
                          <a href={p.wiki} rel="noopener" className="underline-offset-4 hover:underline">
                            {p.name}
                          </a>
                        ) : (
                          p.name
                        )}
                      </p>
                      <p className="text-sm text-muted">{[p.role, p.agency, p.nationality].filter(Boolean).join(' · ')}</p>
                      <p className="mt-1 text-sm">
                        {p.lastFlight && `Launched ${date(p.lastFlight)}${up !== null ? `, day ${up + 1} of this flight` : ''}. `}
                        {p.flights != null && `${p.flights} ${p.flights === 1 ? 'flight' : 'flights'}`}
                        {p.spacewalks ? `, ${p.spacewalks} ${p.spacewalks === 1 ? 'spacewalk' : 'spacewalks'}` : ''}
                        {p.daysInSpace ? `, ${days(p.daysInSpace)} in space in all` : ''}.
                      </p>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          <div className="mt-6">
            <DataFreshness
              fetchedAt={q.data.fetchedAt}
              generatedAt={null}
              sourceName="Launch Library 2 (The Space Devs)"
              copyStaleAfterMinutes={240}
              refreshing={q.refreshing}
              onRefresh={q.refresh}
            />
          </div>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Where they are</h2>
        <p className="mt-3">
          Almost everyone in orbit is on one of two space stations: the International Space Station, run by the US, Russia, Europe, Japan
          and Canada, and China’s Tiangong. Both circle Earth about 16 times a day, roughly 250 miles up. Short private flights can briefly
          add a few more.
        </p>
        <p className="mt-3">
          Find out <Link to="/iss-tracker">when you can see the space station</Link> pass over, or see{' '}
          <Link to="/rocket-launch-schedule">upcoming launches</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Source: Launch Library 2 by The Space Devs, copied hourly. Totals in space are each person’s whole career, as last updated there.
        </p>
      </section>
    </div>
  );
}

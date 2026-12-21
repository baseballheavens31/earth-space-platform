import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { parseAstronauts } from '../lib/batch1';
import { fetchCached } from '../lib/cache';

const days = (n: number) => (n >= 365 ? `${(n / 365.25).toFixed(1)} years` : `${Math.round(n)} days`);

export default function PeopleInSpacePage() {
  usePageTitle('How many people are in space right now?');
  const nowMs = useNow(60 * 60_000);
  const q = usePolled(
    useCallback(async (s: AbortSignal) => {
      const c = await fetchCached('ll2-in-space', s);
      return { fetchedAt: c.fetchedAt, people: parseAstronauts(c.body) };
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
  const date = (iso: string) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(iso));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Space', to: '/launches' }, { label: 'People in space' }]}
        title="How many people are in space right now?"
        lede="Everyone in orbit at this moment, who they fly for, when they launched and how long each has spent in space over their careers."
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
          </section>

          <section aria-labelledby="list-heading" className="mt-10">
            <h2 id="list-heading" className="text-2xl">
              Who they are, longest in orbit first
            </h2>
            <ul className="mt-3 grid list-none gap-x-10 gap-y-2 p-0 md:grid-cols-2">
              {people.map((p) => {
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
                    <p className="text-sm text-muted">
                      {[p.agency, p.nationality].filter(Boolean).join(' · ')}
                    </p>
                    <p className="mt-1 text-sm">
                      {p.lastFlight && `Launched ${date(p.lastFlight)}${up !== null ? `, ${up} days ago` : ''}. `}
                      {p.flights != null && `${p.flights} ${p.flights === 1 ? 'flight' : 'flights'}`}
                      {p.spacewalks ? `, ${p.spacewalks} ${p.spacewalks === 1 ? 'spacewalk' : 'spacewalks'}` : ''}
                      {p.daysInSpace ? `, ${days(p.daysInSpace)} in space in all` : ''}.
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>
          <div className="mt-6">
            <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName="Launch Library 2 (The Space Devs)" copyStaleAfterMinutes={240} refreshing={q.refreshing} onRefresh={q.refresh} />
          </div>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Where they are</h2>
        <p className="mt-3">
          Almost everyone in orbit is on one of two space stations: the International Space Station, run by the US, Russia, Europe, Japan and Canada, and China’s
          Tiangong. Both circle Earth about 16 times a day, roughly 250 miles up. Short private flights can briefly add a few more.
        </p>
        <p className="mt-3">
          Find out <Link to="/satellites">when you can see the space station</Link> pass over, or see <Link to="/launches">upcoming launches</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Source: Launch Library 2 by The Space Devs, copied hourly. Totals in space are each person’s whole career, as last updated there.</p>
      </section>
    </div>
  );
}

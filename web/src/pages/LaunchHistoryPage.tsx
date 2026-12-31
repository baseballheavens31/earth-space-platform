import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { parseLaunches, tally, type Launch } from '../lib/serverCopies';

const fmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short' });
const OUTCOME: Record<string, string> = { Success: 'Success', Failure: 'Failure', 'Partial Failure': 'Partial failure' };

export default function LaunchHistoryPage() {
  usePageTitle('Recent rocket launches worldwide and how they went');
  const q = usePolled(useCallback((s: AbortSignal) => fetchCached('ll2-launches-previous', s), []), 3_600_000, 'launch history');
  const data = useMemo(() => (q.data ? parseLaunches(q.data.body) : null), [q.data]);
  const [country, setCountry] = useState('all');
  const list: Launch[] = data?.launches ?? [];
  const thisYear = new Date().getUTCFullYear();
  const yearLaunches = list.filter((l) => l.net.startsWith(String(thisYear)));
  const yearCount = list.find((l) => l.net.startsWith(String(thisYear)) && l.yearCount !== null)?.yearCount ?? null;
  const countries = useMemo(() => tally(list, (l) => l.country), [list]);
  const providers = useMemo(() => tally(list, (l) => l.providerAbbrev ?? l.provider).slice(0, 6), [list]);
  const failures = list.filter((l) => l.status === 'Failure' || l.status === 'Partial Failure');
  const shown = country === 'all' ? list : list.filter((l) => l.country === country);
  const span = list.length ? `${fmt.format(new Date(list[list.length - 1]!.net)).split(',').slice(0, 2).join(',')} to ${fmt.format(new Date(list[0]!.net)).split(',').slice(0, 2).join(',')}` : '';

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Launches', to: '/rocket-launch-schedule' }, { label: 'Launch history' }]}
        title="Recent rocket launches"
        lede="The last 100 orbital launch attempts around the world: which rocket, who launched it, from where, what it carried and whether it reached orbit."
      />
      {q.loading && !q.data && <LoadingBlock label="Loading recent launches…" />}
      {q.error && !q.data && <ErrorState title="Launch history is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {data && list.length > 0 && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">{yearCount !== null ? `${yearCount} orbital launch attempts so far in ${thisYear}` : `${yearLaunches.length} launches listed for ${thisYear}`}</h2>
            <p className="mt-2">
              Of the last {list.length} attempts ({span}), {list.length - failures.length} reached orbit{failures.length ? ` and ${failures.length} failed or only partly succeeded` : ''}.
              The busiest launchers were {providers.slice(0, 3).map(([p, k]) => `${p} (${k})`).join(', ')}.
            </p>
            {q.data && <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName="Launch Library 2" copyStaleAfterMinutes={24 * 60} />}
          </section>

          <div className="mt-8 max-w-xs">
            <label htmlFor="launch-country" className="block text-sm font-medium">Launched from</label>
            <select id="launch-country" value={country} onChange={(e) => setCountry(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2">
              <option value="all">All countries ({list.length})</option>
              {countries.map(([c, k]) => <option key={c} value={c}>{c} ({k})</option>)}
            </select>
          </div>

          <ol className="mt-6 max-w-4xl list-none space-y-3 p-0">
            {shown.map((l) => (
              <li key={`${l.net}${l.name}`} className="border-t border-border pt-3">
                <p>
                  <span className="font-medium">{l.rocket}</span>
                  {l.mission ? `: ${l.mission}` : ''}{' '}
                  <span className={`ml-1 rounded px-1.5 py-0.5 text-xs font-medium ${l.status === 'Success' ? 'bg-ok/20' : l.status.includes('Failure') ? 'bg-danger/20' : 'bg-surface-2'}`}>{OUTCOME[l.status] ?? l.status}</span>
                </p>
                <p className="text-sm text-muted">
                  {fmt.format(new Date(l.net))}, {l.provider}, {l.site}{l.orbit ? `, to ${l.orbit}` : ''}{l.type ? `, ${l.type.toLowerCase()} mission` : ''}.
                  {l.failreason ? ` What went wrong: ${l.failreason}` : ''}
                </p>
              </li>
            ))}
          </ol>
        </>
      )}
      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About the list</h2>
        <p className="mt-3">
          Launch rates have soared: the world now attempts several orbital launches a week, most of them SpaceX Falcon 9 flights carrying Starlink
          satellites, followed by China’s Long March rockets. For what is coming up next, see <Link to="/rocket-launch-schedule">upcoming launches</Link>, and for what is
          in orbit now, <Link to="/space-junk">how crowded orbit is</Link>.
        </p>
        <p className="mt-4 text-sm text-muted">Data: Launch Library 2 by The Space Devs, a community-maintained launch database, copied every 6 hours. Outcomes can be updated after a launch.</p>
      </section>
    </div>
  );
}

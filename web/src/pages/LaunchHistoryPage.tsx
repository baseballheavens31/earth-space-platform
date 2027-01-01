import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { failureUpperBound, isFailure, launchPace, successRate, tallyOutcomes, type LaunchTally } from '../lib/launchStats';
import { parseLaunches, tally, type Launch } from '../lib/serverCopies';

const fmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short' });
const OUTCOME: Record<string, string> = { Success: 'Success', Failure: 'Failure', 'Partial Failure': 'Partial failure' };
/** The orbits Launch Library names, lowest energy first. */
const ORBITS: { name: string; height: string; what: string }[] = [
  { name: 'Low Earth Orbit (LEO)', height: 'About 160 to 2,000 km up; one lap in about 90 minutes at 400 km', what: 'The space stations, Starlink and most other satellite constellations' },
  { name: 'Sun-Synchronous Orbit (SSO)', height: 'About 500 to 800 km, tilted about 98° so it passes near both poles', what: 'Earth-imaging and weather satellites: each place is passed over at the same local time every day' },
  { name: 'Polar Orbit (PO)', height: 'Low orbits crossing both poles', what: 'Satellites that need to see the whole globe, including some spy and science satellites' },
  { name: 'Medium Earth Orbit (MEO)', height: '2,000 to 35,786 km; GPS flies at about 20,200 km, two laps a day', what: 'Navigation satellites: GPS, Galileo, GLONASS and BeiDou' },
  { name: 'Geostationary Transfer Orbit (GTO)', height: 'A long ellipse from a few hundred km up to about 35,786 km', what: 'A drop-off point: the satellite fires its own engine to circle at the top and become geostationary' },
  { name: 'Geostationary Orbit (GEO)', height: '35,786 km above the equator, one lap per day, so it hangs over one spot', what: 'Television, communications and weather satellites such as GOES' },
  { name: 'Lunar and heliocentric', height: 'Leaving Earth for the Moon or an orbit around the Sun', what: 'Moon landers and probes to planets and asteroids' },
];
const pct = (t: LaunchTally) => {
  const r = successRate(t);
  return r === null ? '–' : `${Math.round(r * 100)}%`;
};

function TallyTable({ id, title, first, rows }: { id: string; title: string; first: string; rows: LaunchTally[] }) {
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="text-xl">{title}</h3>
      <div className="mt-2 overflow-x-auto" role="region" aria-label={`${title}, scrollable`} tabIndex={0}>
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{title}: launches, how many reached orbit, failures and success rate</caption>
          <thead className="text-muted">
            <tr>
              <th scope="col" className="py-1 pr-3 font-medium">{first}</th>
              <th scope="col" className="py-1 pr-3 font-medium">Launches</th>
              <th scope="col" className="py-1 pr-3 font-medium">Reached orbit</th>
              <th scope="col" className="py-1 pr-3 font-medium">Failed</th>
              <th scope="col" className="py-1 font-medium">Success</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.name} className="border-t border-border">
                <th scope="row" className="py-1.5 pr-3 font-medium">{t.name}</th>
                <td className="py-1.5 pr-3 tabular-nums">{t.launches}</td>
                <td className="py-1.5 pr-3 tabular-nums">{t.successes}</td>
                <td className="py-1.5 pr-3 tabular-nums">{t.failures}</td>
                <td className="py-1.5 tabular-nums">{pct(t)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function LaunchHistoryPage() {
  usePageTitle('Recent rocket launches worldwide and how they went');
  const q = usePolled(useCallback((s: AbortSignal) => fetchCached('ll2-launches-previous', s), []), 3_600_000, 'launch history');
  const data = useMemo(() => (q.data ? parseLaunches(q.data.body) : null), [q.data]);
  const [country, setCountry] = useState('all');
  const [company, setCompany] = useState('all');
  const [outcome, setOutcome] = useState('all');
  const list: Launch[] = data?.launches ?? [];
  const thisYear = new Date().getUTCFullYear();
  const yearLaunches = list.filter((l) => l.net.startsWith(String(thisYear)));
  const yearCount = list.find((l) => l.net.startsWith(String(thisYear)) && l.yearCount !== null)?.yearCount ?? null;
  const countries = useMemo(() => tally(list, (l) => l.country), [list]);
  const providers = useMemo(() => tally(list, (l) => l.providerAbbrev ?? l.provider).slice(0, 6), [list]);
  const failures = list.filter(isFailure);
  const companies = useMemo(() => tally(list, (l) => l.provider), [list]);
  const byRocket = useMemo(() => tallyOutcomes(list, (l) => l.rocket).slice(0, 10), [list]);
  const byCompany = useMemo(() => tallyOutcomes(list, (l) => l.provider).slice(0, 10), [list]);
  const bySite = useMemo(() => tally(list, (l) => l.site || 'Unknown site').slice(0, 8), [list]);
  const pace = useMemo(() => launchPace(list), [list]);
  const shown = list.filter(
    (l) => (country === 'all' || l.country === country) && (company === 'all' || l.provider === company) && (outcome === 'all' || (outcome === 'failed' ? isFailure(l) : l.status === 'Success')),
  );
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
              {pace ? ` That is about ${pace.perWeek.toFixed(1)} launches a week, or one every ${pace.perWeek >= 7 ? `${Math.round((24 * 7) / pace.perWeek)} hours` : `${(7 / pace.perWeek).toFixed(1)} days`}.` : ''}
            </p>
            {q.data && <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName="Launch Library 2" copyStaleAfterMinutes={24 * 60} />}
          </section>

          <section aria-labelledby="who-heading" className="mt-10">
            <h2 id="who-heading" className="text-2xl">Who launched, and how reliably</h2>
            <p className="mt-2 max-w-prose text-sm text-muted">Over the last {list.length} launches. A partial failure counts as a failure.</p>
            <div className="mt-4 grid gap-8 lg:grid-cols-2">
              <TallyTable id="rocket-heading" title="By rocket" first="Rocket" rows={byRocket} />
              <TallyTable id="company-heading" title="By launch company" first="Company" rows={byCompany} />
            </div>
            <section aria-labelledby="site-heading" className="mt-8">
              <h3 id="site-heading" className="text-xl">Busiest launch sites</h3>
              <ol className="mt-2 max-w-3xl list-decimal space-y-1 pl-6 text-sm">
                {bySite.map(([site, k]) => <li key={site}>{site}: <span className="tabular-nums">{k}</span></li>)}
              </ol>
            </section>
          </section>

          <h2 className="mt-12 text-2xl">Every launch</h2>
          <div className="mt-4 flex flex-wrap gap-4">
            <div className="min-w-[12rem]">
              <label htmlFor="launch-country" className="block text-sm font-medium">Launched from</label>
              <select id="launch-country" value={country} onChange={(e) => setCountry(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2">
                <option value="all">All countries ({list.length})</option>
                {countries.map(([c, k]) => <option key={c} value={c}>{c} ({k})</option>)}
              </select>
            </div>
            <div className="min-w-[12rem]">
              <label htmlFor="launch-company" className="block text-sm font-medium">Launch company</label>
              <select id="launch-company" value={company} onChange={(e) => setCompany(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2">
                <option value="all">All companies</option>
                {companies.map(([c, k]) => <option key={c} value={c}>{c} ({k})</option>)}
              </select>
            </div>
            <div className="min-w-[10rem]">
              <label htmlFor="launch-outcome" className="block text-sm font-medium">Outcome</label>
              <select id="launch-outcome" value={outcome} onChange={(e) => setOutcome(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2">
                <option value="all">Any outcome</option>
                <option value="success">Reached orbit</option>
                <option value="failed">Failed or partly failed ({failures.length})</option>
              </select>
            </div>
          </div>
          <p className="mt-3 text-sm" aria-live="polite">{shown.length === 0 ? 'No launches match these choices.' : `${shown.length} ${shown.length === 1 ? 'launch' : 'launches'} shown.`}</p>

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
      <section aria-labelledby="orbits-heading" className="mt-12">
        <h2 id="orbits-heading" className="text-2xl">Where the rockets go: orbit types</h2>
        <p className="mt-2 max-w-prose">
          Each launch in the list gives its target orbit. Higher orbits take much more energy: a Falcon 9 can lift about 22.8 tonnes to low
          Earth orbit but about 8.3 tonnes to geostationary transfer orbit (both without recovering the booster), so the same rocket counts as a
          very different job depending on where it is going.
        </p>
        <div className="mt-4 overflow-x-auto" role="region" aria-labelledby="orbits-heading" tabIndex={0}>
          <table className="w-full min-w-[40rem] max-w-4xl text-left text-sm" id="orbit-types">
            <caption className="sr-only">Orbit types: how high they are and what uses them</caption>
            <thead className="text-muted">
              <tr>
                <th scope="col" className="py-1 pr-3 font-medium">Orbit</th>
                <th scope="col" className="py-1 pr-3 font-medium">Where it is</th>
                <th scope="col" className="py-1 font-medium">Used by</th>
              </tr>
            </thead>
            <tbody>
              {ORBITS.map((o) => (
                <tr key={o.name} className="border-t border-border align-top">
                  <th scope="row" className="py-1.5 pr-3 font-medium">{o.name}</th>
                  <td className="py-1.5 pr-3">{o.height}</td>
                  <td className="py-1.5">{o.what}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="rates-heading" className="mt-12 max-w-prose">
        <h2 id="rates-heading" className="text-2xl">What a success rate tells you</h2>
        <p className="mt-3">
          A launch counts as a success when the payload reaches the orbit it was meant for. A partial failure is a rocket that reaches space but
          leaves its payload in a lower or different orbit than planned, and it counts as a failure in the tables here. A failed booster landing
          does not count against a launch: the landing happens after the payload is on its way.
        </p>
        <p className="mt-3">
          A perfect record over a few flights says less than it seems. If a rocket has flown 10 times without a failure, its true failure rate
          could still be as high as {Math.round(failureUpperBound(10) * 100)}% at 95% confidence; after 50 clean flights, as high as{' '}
          {(failureUpperBound(50) * 100).toFixed(1)}%; after 300, about {(failureUpperBound(300) * 100).toFixed(0)}%. A rough rule: divide 3 by
          the number of flights. New rockets also fail most often on their first few flights, so a young rocket’s record is best judged over
          its latest launches.
        </p>
      </section>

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

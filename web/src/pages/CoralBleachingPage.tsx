import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { CORAL_ALERTS, parseReefs, type ReefStation } from '../lib/batch2';
import { fetchCached } from '../lib/cache';

function Level({ a }: { a: number }) {
  const c = CORAL_ALERTS[a] ?? CORAL_ALERTS[0];
  return (
    <span className="inline-block whitespace-nowrap rounded px-2 py-0.5 text-sm font-medium" style={{ background: c.color, color: c.text }}>
      {c.label}
    </span>
  );
}

function ReefRow({ r }: { r: ReefStation }) {
  return (
    <li className="border-t border-border py-3">
      <p className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{r.name}</span> <Level a={r.alert} />
      </p>
      <p className="mt-1 text-sm text-muted">
        Water {r.sst.toFixed(1)}°C ({r.ssta >= 0 ? '+' : ''}
        {r.ssta.toFixed(1)}° from normal), {r.dhw.toFixed(1)} degree heating weeks.{' '}
        {r.page && (
          <a href={`https://coralreefwatch.noaa.gov/product/vs/gauges/${r.page}`} rel="noopener">
            NOAA chart
          </a>
        )}
      </p>
    </li>
  );
}

const REGIONS: { id: string; label: string; test: (r: ReefStation) => boolean }[] = [
  { id: 'all', label: 'Everywhere', test: () => true },
  { id: 'us', label: 'US reefs', test: (r) => /Florida|Hawaii|Puerto Rico|Virgin Islands|Guam|Samoa|Marianas|Flower Garden|Wake|Johnston|Palmyra|Howland|Jarvis|Kingman/i.test(r.name) },
  { id: 'caribbean', label: 'Caribbean', test: (r) => r.lon > -100 && r.lon < -55 && r.lat > 5 && r.lat < 32 },
  { id: 'gbr', label: 'Great Barrier Reef', test: (r) => /Great Barrier Reef|Coral Sea|Torres/i.test(r.name) || (r.lon > 142 && r.lon < 155 && r.lat < -9 && r.lat > -25) },
  { id: 'indian', label: 'Indian Ocean and Red Sea', test: (r) => r.lon > 30 && r.lon < 100 },
];

export default function CoralBleachingPage() {
  usePageTitle('Coral bleaching alerts today');
  const [region, setRegion] = useState('all');
  const q = usePolled(
    useCallback(async (s: AbortSignal) => {
      const c = await fetchCached('crw-virtual-stations', s);
      return { fetchedAt: c.fetchedAt, reefs: parseReefs(c.body) };
    }, []),
    3 * 3_600_000,
    'coral heat stress',
  );
  const reefs = useMemo(() => q.data?.reefs ?? [], [q.data]);
  const shown = useMemo(() => reefs.filter(REGIONS.find((r) => r.id === region)!.test).sort((a, b) => b.alert - a.alert || b.dhw - a.dhw), [reefs, region]);
  const counts = useMemo(() => CORAL_ALERTS.map((_, i) => reefs.filter((r) => r.alert === i).length), [reefs]);
  const atRisk = reefs.filter((r) => r.alert >= 3).length;
  const date = reefs[0]?.date;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Oceans', to: '/oceans' }, { label: 'Coral bleaching' }]}
        title="Coral bleaching alerts today"
        lede="Heat stress on the world’s coral reefs right now, from NOAA Coral Reef Watch satellites: which reef regions are hot enough for bleaching, and how bad it could get."
      />

      {q.loading && !q.data && <LoadingBlock label="Checking reef heat stress…" />}
      {q.error && !q.data && <ErrorState title="Reef data is unavailable" message={q.error.message} onRetry={q.refresh} />}

      {q.data && reefs.length > 0 && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {atRisk} of {reefs.length} reef regions are at bleaching alert level 1 or higher
            </h2>
            <p className="mt-2">Satellite data for {date ? new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(date)) : 'the latest day'}.</p>
            <ul className="mt-4 grid list-none gap-2 p-0 sm:grid-cols-2">
              {CORAL_ALERTS.map((c, i) => (
                <li key={c.label} className="flex items-center gap-2">
                  <span className="w-10 text-right font-display text-xl tabular-nums">{counts[i]}</span> <Level a={i} />
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="list-heading" className="mt-10">
            <h2 id="list-heading" className="text-2xl">
              Reef regions, most stressed first
            </h2>
            <div role="group" aria-label="Region" className="mt-3 flex flex-wrap gap-2">
              {REGIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={region === r.id}
                  onClick={() => setRegion(r.id)}
                  className={`rounded-lg border px-3 py-1.5 ${region === r.id ? 'border-accent bg-surface font-medium' : 'border-border'}`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <ul className="mt-3 list-none p-0">
              {shown.slice(0, 40).map((r) => (
                <ReefRow key={r.name + r.lat} r={r} />
              ))}
            </ul>
            {shown.length > 40 && <p className="mt-2 text-sm text-muted">Showing the 40 most stressed of {shown.length}.</p>}
          </section>

          <div className="mt-6">
            <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName="NOAA Coral Reef Watch" copyStaleAfterMinutes={3 * 24 * 60} refreshing={q.refreshing} onRefresh={q.refresh} />
          </div>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What the alert levels mean</h2>
        <ul className="mt-3 list-none p-0">
          {CORAL_ALERTS.map((c, i) => (
            <li key={c.label} className="border-t border-border py-2">
              <Level a={i} /> <span className="ml-1">{c.meaning}</span> <span className="text-sm text-muted">({c.rule})</span>
            </li>
          ))}
        </ul>
        <p className="mt-4">
          Corals bleach when water stays too warm for too long: they push out the algae that feed them and turn white. A bleached coral is not dead, and can recover if
          the water cools in time. Degree heating weeks add up how far, and for how long, the water has been above the reef’s usual warmest month over the last 12
          weeks. Four is enough for widespread bleaching; eight or more and corals start to die.
        </p>
        <p className="mt-3">
          See sea temperatures and ocean conditions on the <Link to="/oceans">oceans page</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Data: NOAA Coral Reef Watch 5 km regional virtual stations, copied every 6 hours. Satellite heat stress, not bleaching seen by divers; each region shows its most
          stressed spot.
        </p>
      </section>
    </div>
  );
}

import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { describeMagnitude, parseEonet, type EonetCategory, type NaturalEvent } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { DataFreshness } from '../components/DataFreshness';
import { ErrorState, LoadingBlock } from '../components/States';
import { CATEGORY_STYLE } from '../lib/naturalEvents';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { formatRelative } from '../lib/format';

const NaturalEventsMap = lazy(() => import('../components/NaturalEventsMap'));
const ORDER: EonetCategory[] = ['wildfires', 'volcanoes', 'severeStorms', 'seaLakeIce', 'other'];

const SOURCE_NAMES: Record<string, string> = {
  IRWIN: 'U.S. wildfire incident reports (IRWIN)',
  InciWeb: 'InciWeb',
  SIVolcano: 'Smithsonian Global Volcanism Program',
  JTWC: 'Joint Typhoon Warning Center',
  NATICE: 'U.S. National Ice Center',
  GDACS: 'GDACS',
  NOAA_NHC: 'NOAA National Hurricane Center',
};

function EventRow({ e, nowMs }: { e: NaturalEvent; nowMs: number }) {
  const size = describeMagnitude(e.latest);
  return (
    <li className="grid gap-1 border-t border-border py-4 sm:grid-cols-[minmax(0,1fr)_14rem]">
      <div>
        <span className="block font-display text-xl">{e.title}</span>
        <span className="text-sm text-muted">
          {e.description ? `${e.description}. ` : ''}
          {size ? `Latest reported size: ${size}. ` : ''}
          {e.track.length > 1
            ? `${e.track.length} positions since ${new Date(e.track[0]!.time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}. `
            : ''}
          Source:{' '}
          {e.sources.map((s, i) => (
            <span key={s.id}>
              {i > 0 && ', '}
              <a href={s.url} target="_blank" rel="noreferrer">
                {SOURCE_NAMES[s.id] ?? s.id}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </span>
          ))}
        </span>
      </div>
      <span className="text-sm text-muted sm:text-right">Last update {formatRelative(e.latest.time, nowMs)}</span>
    </li>
  );
}

export default function EventsPage() {
  usePageTitle('Natural events');
  const nowMs = useNow(60_000);
  const q = usePolled(
    useCallback((signal: AbortSignal) => fetchCached('eonet-open-30d', signal), []),
    30 * 60_000,
    'natural events',
  );
  const parsed = useMemo(() => {
    if (!q.data) return null;
    try {
      return { ...parseEonet(q.data.body), error: null as string | null };
    } catch (err) {
      return { events: [] as NaturalEvent[], rejected: [], error: err instanceof Error ? err.message : 'Unreadable data.' };
    }
  }, [q.data]);
  const [filter, setFilter] = useState<EonetCategory | 'all'>('all');
  const events = (parsed?.events ?? []).filter((e) => filter === 'all' || e.category === filter);
  const counts = ORDER.map((c) => ({ c, n: (parsed?.events ?? []).filter((e) => e.category === c).length })).filter((x) => x.n > 0);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Natural events' }]}
        title="Natural events"
        lede="Wildfires, erupting volcanoes, tropical storms and large icebergs that are active now, gathered by NASA's Earth Observatory Natural Event Tracker from the agencies that monitor them."
      />

      {q.loading && <LoadingBlock label="Loading natural events…" />}
      {!q.data && q.error && !q.loading && (
        <ErrorState title="Natural events are unavailable" message={q.error.message} onRetry={q.refresh} />
      )}
      {parsed?.error && <ErrorState title="Natural events could not be read" message={parsed.error} />}

      {q.data && parsed && !parsed.error && (
        <>
          <p className="font-display text-2xl leading-snug sm:text-3xl" style={{ fontWeight: 420 }}>
            {parsed.events.length} {parsed.events.length === 1 ? 'event is' : 'events are'} open now:{' '}
            {counts.map((x) => `${x.n} ${x.n === 1 ? CATEGORY_STYLE[x.c].one : CATEGORY_STYLE[x.c].many}`).join(', ')}.
          </p>
          <div className="mt-4">
            <DataFreshness
              fetchedAt={q.data.fetchedAt}
              generatedAt={null}
              sourceName="NASA EONET" copyStaleAfterMinutes={150}
              refreshing={q.refreshing}
              onRefresh={q.refresh}
            />
          </div>

          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Show events of one kind">
            {[{ c: 'all' as const, n: parsed.events.length }, ...counts].map((x) => (
              <button
                key={x.c}
                type="button"
                aria-pressed={filter === x.c}
                onClick={() => setFilter(x.c)}
                className={`rounded-md border px-3 py-1.5 text-sm ${filter === x.c ? 'border-accent bg-surface-2 text-text' : 'border-border bg-surface text-muted'}`}
              >
                {x.c === 'all' ? 'All' : CATEGORY_STYLE[x.c].label} ({x.n})
              </button>
            ))}
          </div>

          <div className="mt-6">
            <Suspense fallback={<LoadingBlock label="Loading map…" className="h-[420px]" />}>
              <NaturalEventsMap events={events} ariaLabel={`Map of ${events.length} natural events. The same events are listed below.`} />
            </Suspense>
          </div>

          {ORDER.filter((c) => events.some((e) => e.category === c)).map((c) => (
            <section key={c} aria-labelledby={`cat-${c}`} className="mt-12">
              <h2 id={`cat-${c}`} className="text-3xl">
                {CATEGORY_STYLE[c].label}
              </h2>
              <ul className="mt-3">
                {events
                  .filter((e) => e.category === c)
                  .map((e) => (
                    <EventRow key={e.id} e={e} nowMs={nowMs} />
                  ))}
              </ul>
            </section>
          ))}

          <p className="mt-12 max-w-3xl text-sm text-muted">
            Data:{' '}
            <a href="https://eonet.gsfc.nasa.gov/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
              NASA EONET <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            , refreshed hourly. EONET is a curated index, not a complete record of every hazard, and positions are single points, not the
            area affected. For warnings and evacuation orders, follow your local authorities. For the official alert level of each US
            volcano, see <Link to="/volcanoes">US volcano alert levels</Link>.
          </p>
        </>
      )}
    </div>
  );
}

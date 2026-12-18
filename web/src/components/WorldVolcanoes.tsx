import { lazy, Suspense, useCallback } from 'react';
import { ExternalLink } from 'lucide-react';
import { parseWeeklyVolcanoes } from '@esi/core';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { LoadingBlock } from './States';

const StormMap = lazy(() => import('./StormMap'));
const COLORS = { new: '#c8241b', continuing: '#d4881b' };

/** Volcanoes in the latest Smithsonian / USGS weekly report. Renders nothing if the copy is unavailable. */
export function WorldVolcanoes() {
  const q = usePolled(
    useCallback(async (signal: AbortSignal) => parseWeeklyVolcanoes((await fetchCached('gvp-weekly', signal)).body), []),
    6 * 60 * 60_000,
    'the weekly volcano report',
  );
  if (q.loading) return <LoadingBlock className="mt-12" label="Loading the weekly volcano report…" />;
  if (!q.data || q.data.length === 0) return null;
  const list = q.data;
  const fresh = list.filter((v) => v.isNew).length;
  const period = list[0]!.period;
  return (
    <section aria-labelledby="world-heading" className="mt-16">
      <h2 id="world-heading" className="text-3xl">
        Erupting around the world
      </h2>
      <p className="mt-2 max-w-3xl text-muted">
        {list.length} volcanoes in the Smithsonian and USGS weekly report for {period}
        {fresh > 0 ? `, ${fresh} of them with new activity` : ''}. The report covers notable activity, not every eruption, and some weeks it
        comes late.
      </p>
      <p className="mt-1 flex flex-wrap gap-x-5 text-sm text-muted" aria-hidden="true">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-full" style={{ background: COLORS.new }} /> New activity
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-full" style={{ background: COLORS.continuing }} /> Continuing
        </span>
      </p>
      <div className="mt-3">
        <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
          <StormMap
            reports={list.map((v) => ({ lat: v.lat, lon: v.lon, kind: v.isNew ? 'new' : 'continuing' }))}
            colors={COLORS}
            large={['new']}
            center={[160, 15]}
            zoom={0.6}
            ariaLabel={`World map of ${list.length} volcanoes in this week's report. The list below names each one.`}
          />
        </Suspense>
      </div>
      <ul className="mt-4 grid list-none gap-x-8 p-0 sm:grid-cols-2">
        {list.map((v) => (
          <li key={`${v.name}-${v.country}`} className="border-t border-border py-2">
            <span className="font-medium">{v.name}</span>, {v.country}
            <span className="block text-sm text-muted">{v.isNew ? 'New eruptive activity' : 'Continuing eruption'}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm">
        <a
          href="https://volcano.si.edu/reports_weekly.cfm"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 py-1"
        >
          Read the full weekly report <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">(Smithsonian Global Volcanism Program, opens in a new tab)</span>
        </a>
      </p>
    </section>
  );
}

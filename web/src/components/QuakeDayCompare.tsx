import { useCallback } from 'react';
import { compareDay, parseQuakeBaseline, type DayVerdict } from '@esi/core';
import { useEarthquakeFeed } from '../hooks/useEarthquakeFeed';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';

const WORDS: Record<DayVerdict, string> = { quieter: 'Quieter than usual', normal: 'About normal', busier: 'Busier than usual' };

/** "Is today normal?": the last 24 hours of quakes against a typical day over the past year. */
export function QuakeDayCompare() {
  const feed = useEarthquakeFeed('4.5', 'day');
  const base = usePolled(
    useCallback(async (s: AbortSignal) => parseQuakeBaseline((await fetchCached('usgs-quake-baseline', s)).body), []),
    24 * 3_600_000,
    'the yearly earthquake counts',
  );
  const events = feed.data?.events;
  const b = base.data;
  // While loading, hold the box's place so the filters below do not jump when it arrives (layout shift).
  const failed = (feed.error && !feed.data) || (base.error && !base.data);
  if (!events || !b)
    return failed ? null : <div aria-hidden="true" className="mb-8 min-h-[18rem] border-l-4 border-trace-soft bg-surface md:min-h-[13.5rem] lg:min-h-[9.5rem]" />;
  const count = (m: number) => events.filter((e) => (e.ext.magnitude ?? 0) >= m).length;
  const rows = ([4.5, 6] as const)
    .filter((m) => b.perYear[String(m)] != null)
    .map((m) => ({ m, n: count(m), ...compareDay(count(m), b.perYear[String(m)]!, b.days) }));
  const main = rows[0];
  if (!main) return null;
  const every = (expected: number) => (expected >= 1 ? `about ${Math.round(expected)} a day` : `about one every ${(1 / expected).toFixed(1)} days`);

  return (
    <section aria-labelledby="normal-heading" className="mb-8 border-l-4 border-trace-soft bg-surface px-5 py-4">
      <h2 id="normal-heading" className="text-xl">
        Is today normal? {WORDS[main.verdict]}
      </h2>
      <ul className="mt-2 list-none space-y-1 p-0">
        {rows.map((r) => (
          <li key={r.m}>
            <span className="font-medium">
              {r.n} {r.n === 1 ? 'earthquake' : 'earthquakes'} of magnitude {r.m}+
            </span>{' '}
            in the last 24 hours; over the past year there were {every(r.expected)}.
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-muted">
        Worldwide, from the USGS. Earthquakes cluster, so a busy day often follows one large quake as aftershocks; it doesn’t mean a bigger one is coming.
      </p>
    </section>
  );
}

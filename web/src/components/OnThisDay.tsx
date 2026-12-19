import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { onThisDay, parseQuakeHistory } from '@esi/core/history';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';

/**
 * Earth and space milestones on today's date, plus the strongest earthquakes recorded on it since 1900. The
 * date is the visitor's own, so it is picked after the page loads (the prerendered page shows nothing here).
 */
export default function OnThisDay() {
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);
  const q = usePolled(
    useCallback(async (signal: AbortSignal) => parseQuakeHistory((await fetchCached('usgs-m7-history', signal)).body), []),
    24 * 3_600_000,
    'earthquake history',
  );
  const items = useMemo(() => (today ? onThisDay(today.getMonth() + 1, today.getDate(), q.data ?? []) : null), [today, q.data]);
  if (!today || !items || (items.milestones.length === 0 && items.quakes.length === 0)) return null;
  const dateWords = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric' }).format(today);
  return (
    <section aria-labelledby="otd-heading" className="mt-16">
      <h2 id="otd-heading" className="text-3xl">
        On this day, {dateWords}
      </h2>
      <ul className="mt-5 grid list-none gap-x-10 gap-y-4 p-0 sm:grid-cols-2">
        {items.milestones.map((m) => (
          <li key={`${m.year}${m.text.slice(0, 10)}`} className="border-t border-border pt-3">
            <p className="font-display text-2xl">{m.year}</p>
            <p className="mt-1">
              {m.text}
              {m.link && (
                <>
                  {' '}
                  <Link to={m.link} className="whitespace-nowrap">
                    More
                  </Link>
                </>
              )}
            </p>
          </li>
        ))}
        {items.quakes.map((e) => (
          <li key={e.id} className="border-t border-border pt-3">
            <p className="font-display text-2xl">{e.t.slice(0, 4)}</p>
            <p className="mt-1">
              A magnitude {e.m.toFixed(1)} earthquake: {e.p}.{' '}
              <Link to={`/earthquakes/${e.id}`} className="whitespace-nowrap">
                Details
              </Link>
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted">Earthquakes of magnitude 7 or more on this date since 1900 (UTC), from the USGS catalogue.</p>
    </section>
  );
}

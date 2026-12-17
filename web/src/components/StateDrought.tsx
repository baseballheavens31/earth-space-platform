import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { parseDrought, worstLevel } from '@esi/core';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';

const pct = (v: number) => (v >= 10 ? `${Math.round(v)}%` : `${v.toFixed(1)}%`);

/** One line on drought in a US state, from the U.S. Drought Monitor copy. Renders nothing if unavailable. */
export function StateDrought({ state }: { state: string }) {
  const q = usePolled(
    useCallback(async (signal: AbortSignal) => parseDrought((await fetchCached('usdm-drought', signal)).body), []),
    6 * 60 * 60_000,
    'drought statistics',
  );
  const s = q.data?.states.find((x) => x.state === state);
  if (!s) return null;
  const worst = worstLevel(s.latest);
  return (
    <p className="mt-4">
      <span className="font-medium">Drought:</span>{' '}
      {s.latest.d1 < 0.5
        ? `${s.name} has no drought this week${s.latest.d0 >= 1 ? `, though ${pct(s.latest.d0)} is abnormally dry` : ''}.`
        : `${pct(s.latest.d1)} of ${s.name} is in drought${worst ? `, worst ${worst.code} (${worst.name.toLowerCase()})` : ''}.`}{' '}
      <Link to="/drought">All states</Link>
    </p>
  );
}

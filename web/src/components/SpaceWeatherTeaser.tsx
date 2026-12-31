import { useCallback } from 'react';
import { useNow } from '../hooks/useNow';
import { Link } from 'react-router-dom';
import { fetchKpForecast } from '@esi/core';
import { usePolled } from '../hooks/usePolled';
import { SWPC_BASE, SWPC_REFRESH_MS } from '../lib/config';
import { activityWord, forecastPeak, kpThirds, latestKp } from '../lib/spaceWeather';

/** One sentence of live space weather for the home page. Says nothing when data is missing. */
export function SpaceWeatherTeaser() {
  const fc = usePolled(
    useCallback((signal: AbortSignal) => fetchKpForecast({ baseUrl: SWPC_BASE, signal }), []),
    SWPC_REFRESH_MS,
    'the Kp forecast',
  );
  const nowMs = useNow(60_000);
  const pts = fc.data?.points ?? [];
  const now = latestKp(pts, nowMs);
  const peak = forecastPeak(pts, nowMs);
  return (
    <section aria-labelledby="sw-heading" className="mt-14 border-t border-border pt-8">
      <h2 id="sw-heading" className="text-2xl sm:text-3xl">
        Above the atmosphere
      </h2>
      {now ? (
        <p className="mt-3 max-w-3xl text-lg text-muted">
          Earth's magnetic field is <span className="text-text">{activityWord(now.kp)}</span> (Kp {kpThirds(now.kp)})
          {peak ? <>, with a forecast peak of Kp {kpThirds(peak.kp)} in the next three days</> : null}. Source: NOAA Space Weather
          Prediction Center.
        </p>
      ) : (
        <p className="mt-3 max-w-3xl text-lg text-muted">
          {fc.loading ? 'Loading geomagnetic conditions from NOAA…' : 'Geomagnetic conditions could not be loaded just now.'}
        </p>
      )}
      <p className="mt-3">
        <Link to="/aurora-forecast" className="font-medium">
          See space weather now
        </Link>
      </p>
    </section>
  );
}

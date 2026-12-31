import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { findTransits, parseGp, type OmmRecord, type Transit } from '@esi/core/passes';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { compass8 } from '../lib/batch12';
import { fetchCached } from '../lib/cache';

const RADII_MI = [10, 30, 60] as const;
const DAYS = 7;

export default function IssTransitsPage() {
  usePageTitle('ISS transits of the Sun and Moon near me');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [sp, setSp] = useSearchParams();
  const rParam = Number(sp.get('r'));
  const radiusMi = (RADII_MI as readonly number[]).includes(rParam) ? rParam : 30;

  const gp = usePolled(useCallback((signal: AbortSignal) => fetchCached('celestrak-stations', signal), []), 60 * 60_000, 'orbital elements');
  const iss = useMemo<OmmRecord | undefined>(() => (gp.data ? parseGp(gp.data.body).find((r) => r.NORAD_CAT_ID === 25544) : undefined), [gp.data]);

  // The search takes a moment, so run it after the page has painted, and only when the place, elements or hour change.
  const hourKey = Math.floor(nowMs / 3_600_000);
  const [found, setFound] = useState<{ key: string; list: Transit[] } | null>(null);
  const key = `${iss?.EPOCH ?? ''}|${place.lat}|${place.lon}|${radiusMi}|${hourKey}`;
  useEffect(() => {
    if (!iss) return;
    const id = window.setTimeout(() => {
      setFound({ key, list: findTransits(iss, place.lat, place.lon, new Date(hourKey * 3_600_000), DAYS, radiusMi * 1.609344) });
    }, 30);
    return () => window.clearTimeout(id);
  }, [iss, key, place.lat, place.lon, radiusMi, hourKey]);
  const list = found?.key === key ? found.list.filter((t) => t.time.getTime() > nowMs - 60_000) : null;

  const tz = place.tz ?? undefined;
  const fmt = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit', timeZone: tz, timeZoneName: 'short' });

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Space stations', to: '/iss-tracker' }, { label: 'ISS transits' }]}
        title="ISS transits of the Sun and Moon"
        lede="Times in the next week when the International Space Station crosses in front of the Sun or the Moon, seen from your place or a short drive away. Each crossing lasts about a second."
      />
      <p className="mb-6 mt-6 max-w-prose border-l-4 border-warn bg-surface px-5 py-4 font-medium">
        Never look at the Sun, or point binoculars, a telescope or a camera at it, without a certified solar filter over the front. Unfiltered sunlight
        through optics blinds in an instant. The Moon is safe to watch.
      </p>
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <div role="group" aria-label="How far you would travel" className="mt-6 flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted">Within</span>
        {RADII_MI.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={radiusMi === r}
            onClick={() => setSp((p) => { const n = new URLSearchParams(p); if (r === 30) n.delete('r'); else n.set('r', String(r)); return n; }, { replace: true })}
            className={`rounded-lg border px-3 py-1.5 ${radiusMi === r ? 'border-accent bg-surface font-medium' : 'border-border'}`}
          >
            {r} miles
          </button>
        ))}
      </div>

      {gp.loading && !gp.data && <LoadingBlock label="Loading the space station’s orbit…" />}
      {gp.error && !gp.data && <ErrorState title="Orbit data is unavailable" message={gp.error.message} onRetry={gp.refresh} />}
      {gp.data && !iss && <ErrorState title="Orbit data is unavailable" message="CelesTrak’s list did not include the International Space Station." onRetry={gp.refresh} />}
      {iss && !list && <LoadingBlock label="Working out the next week of transits…" />}

      {list && (
        <section aria-labelledby="sum-heading" className="mt-8">
          <h2 id="sum-heading" className="text-2xl">
            {list.length === 0 ? `No transits within ${radiusMi} miles of ${place.name} in the next ${DAYS} days` : `${list.length} transit${list.length === 1 ? '' : 's'} within ${radiusMi} miles of ${place.name} in the next ${DAYS} days`}
          </h2>
          {list.length === 0 && <p className="mt-2 max-w-prose">Transits happen along narrow paths a few miles wide, so most weeks none pass close to any one place. Try a wider distance, or check back in a few days.</p>}
          <ol className="mt-4 max-w-4xl list-none space-y-4 p-0">
            {list.map((t) => {
              const mi = t.distanceKm / 1.609344;
              const here = mi < 2;
              return (
                <li key={`${t.body}${t.time.getTime()}`} className="rounded-2xl border border-border bg-surface px-5 py-4">
                  <h3 className="text-lg font-medium">
                    {t.body === 'Sun' ? 'Across the Sun' : 'Across the Moon'}, {fmt.format(t.time)}
                  </h3>
                  <p className="mt-1">
                    {here
                      ? `The path runs within ${mi < 1 ? 'a mile' : '2 miles'} of ${place.name}.`
                      : `The centre of the path is about ${mi.toFixed(0)} miles ${compass8(t.bearingDeg)} of ${place.name}`}
                    {!here && (
                      <>
                        {' '}(<a href={`https://www.openstreetmap.org/?mlat=${t.lat.toFixed(4)}&mlon=${t.lon.toFixed(4)}#map=11/${t.lat.toFixed(4)}/${t.lon.toFixed(4)}`} rel="noopener" target="_blank">
                          {t.lat.toFixed(3)}°, {t.lon.toFixed(3)}° on a map
                        </a>).
                      </>
                    )}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {t.body} {Math.round(t.bodyAltitudeDeg)}° above the horizon. The station is {Math.round(t.rangeKm * 0.621371)} miles away and crosses the disc in about {t.crossingSeconds.toFixed(1)} seconds.
                    {!here ? ` From ${place.name} itself it passes ${(t.separationDeg).toFixed(1)}° from the ${t.body === 'Sun' ? 'Sun' : 'Moon'}’s centre (the disc is about 0.5° across).` : ''}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">How to catch one</h2>
        <p className="mt-3">
          A transit is visible only along a path a few miles wide, the line on the ground where the station sits exactly between you and the Sun or
          Moon. Get to the centre of the path, set up a few minutes early, and record video or a fast burst of photos: the station is a tiny silhouette,
          under an arcminute across, and it is gone in about a second. Near the edges of the path it clips the side of the disc or misses.
        </p>
        <p className="mt-3">
          Predictions use the latest orbit from CelesTrak. The station’s orbit changes with drag and engine burns, so times can shift by seconds and paths by
          a mile or more; check again the day before. For ordinary passes across the night sky see <Link to="/iss-tracker">space station passes</Link>.
        </p>
        <p className="mt-4 text-sm text-muted">
          Computed in your browser: SGP4 orbit propagation (satellite.js) with CelesTrak elements, and Sun and Moon positions from astronomy-engine. The path
          is where the line from the Sun or Moon through the station meets the ground.
        </p>
      </section>
    </div>
  );
}

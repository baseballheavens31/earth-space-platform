import { useCallback, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { buoysNear, cToF, mToFt, parseBuoys, seaState, type BuoyObs } from '@esi/core';
import { BuoyList } from '../components/BuoyList';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { SEA_TEMP_MESSAGES } from '../i18n/messages/seaTemp';
import { wetsuitFor } from '../lib/seaTemp';

const FRESH_MS = 3 * 3_600_000;

export default function OceanBuoysPage() {
  usePageTitle('Ocean buoys near me: waves, wind and water temperature');
  const nowMs = useNow(5 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [lookup, setLookup] = useState('');
  const [found, setFound] = useState<BuoyObs | null | undefined>(undefined);
  const inputId = useId();
  const q = usePolled(
    useCallback(async (s: AbortSignal) => {
      const c = await fetchCached('ndbc-latest-obs', s);
      return { fetchedAt: c.fetchedAt, buoys: parseBuoys(c.body) };
    }, []),
    30 * 60_000,
    'buoy observations',
  );
  const fresh = useMemo(() => (q.data?.buoys ?? []).filter((b) => nowMs - Date.parse(b.time) < FRESH_MS), [q.data, nowMs]);
  const near = useMemo(() => buoysNear(fresh, place.lat, place.lon, 500, 8), [fresh, place.lat, place.lon]);
  const waves = useMemo(
    () =>
      fresh
        .filter((b) => b.waveM !== null)
        .sort((a, b) => b.waveM! - a.waveM!)
        .slice(0, 5),
    [fresh],
  );
  const nearestWave = near.find((b) => b.waveM !== null);
  const nearestWater = near.find((b) => b.waterC !== null);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Oceans', to: '/oceans' }, { label: 'Ocean buoys' }]}
        title="Ocean buoys near me"
        lede="Waves, wind, water temperature and pressure from the weather buoys and coastal stations nearest you, reported in the last three hours to NOAA’s National Data Buoy Center."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Reading the buoys…" />}
      {q.error && !q.data && <ErrorState title="Buoy readings are unavailable" message={q.error.message} onRetry={q.refresh} />}

      {q.data && (
        <>
          <section aria-labelledby="summary-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="summary-heading" className="text-2xl">
              {near.length === 0 ? `No buoys within 310 miles of ${place.name}` : `Off ${place.name} right now`}
            </h2>
            {near.length === 0 ? (
              <p className="mt-2">Pick a coastal city, or see the biggest waves anywhere below.</p>
            ) : (
              <>
                <p className="mt-2">
                  {nearestWave
                    ? `Waves ${mToFt(nearestWave.waveM!).toFixed(1)} ft, ${seaState(nearestWave.waveM!)}, at station ${nearestWave.id.toUpperCase()} (${Math.round(nearestWave.distanceKm * 0.621371)} mi). `
                    : 'The nearby stations are not reporting waves. '}
                  {nearestWater &&
                    `Water ${Math.round(cToF(nearestWater.waterC!))}°F at ${nearestWater.id.toUpperCase()}. Wetsuit: ${SEA_TEMP_MESSAGES.en.wetsuit[wetsuitFor(nearestWater.waterC!)].toLowerCase()}.`}
                </p>
                {nearestWater && (
                  <p className="mt-2 text-sm text-muted">
                    Wetsuit by water temperature: see the full guide on the <Link to="/oceans">ocean conditions page</Link>.
                  </p>
                )}
              </>
            )}
          </section>

          {near.length > 0 && (
            <section aria-labelledby="near-heading" className="mt-10">
              <h2 id="near-heading" className="text-2xl">
                Nearest stations
              </h2>
              <BuoyList buoys={near} nowMs={nowMs} />
            </section>
          )}

          <section aria-labelledby="find-heading" className="mt-10">
            <h2 id="find-heading" className="text-2xl">
              Look up a station
            </h2>
            <form
              className="mt-3 flex flex-wrap items-end gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const id = lookup.trim().toLowerCase();
                setFound(fresh.find((b) => b.id.toLowerCase() === id) ?? null);
              }}
            >
              <div>
                <label htmlFor={inputId} className="block text-sm font-medium">
                  NDBC station ID, for example 44025
                </label>
                <input
                  id={inputId}
                  value={lookup}
                  onChange={(e) => setLookup(e.target.value)}
                  className="mt-1 w-40 rounded-lg border border-border bg-transparent px-3 py-2"
                  maxLength={8}
                />
              </div>
              <button type="submit" className="rounded-lg border border-border px-4 py-2 hover:border-accent">
                Find station
              </button>
            </form>
            {found === null && <p className="mt-3">That station has not reported in the last three hours, or the ID is not right.</p>}
            {found && <BuoyList buoys={[found]} nowMs={nowMs} />}
          </section>

          {waves.length > 0 && (
            <section aria-labelledby="waves-heading" className="mt-10">
              <h2 id="waves-heading" className="text-2xl">
                Biggest waves reported anywhere
              </h2>
              <BuoyList buoys={waves} nowMs={nowMs} />
            </section>
          )}

          <div className="mt-6">
            <DataFreshness
              fetchedAt={q.data.fetchedAt}
              generatedAt={null}
              sourceName="NOAA National Data Buoy Center"
              copyStaleAfterMinutes={90}
              refreshing={q.refreshing}
              onRefresh={q.refresh}
            />
          </div>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Reading buoy numbers</h2>
        <p className="mt-3">
          Wave height is the significant wave height: the average of the biggest third of waves. About one wave in a hundred is roughly half
          again as tall. The period is the time between big waves; a long period, 12 seconds or more, means swell from a distant storm that
          breaks harder at the beach than short, choppy wind waves.
        </p>
        <p className="mt-3">
          Buoys sit offshore, often miles out, so waves at the beach can be smaller or bigger depending on the shape of the sea floor. Water
          temperature is measured near the surface.
        </p>
        <p className="mt-3">
          For tides at the shore see <Link to="/tide-times">tide times</Link>, and for the bigger picture the{' '}
          <Link to="/oceans">ocean conditions page</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Data: NOAA National Data Buoy Center latest observations, copied every 30 minutes. Not a marine forecast; check NWS marine
          forecasts before boating.
        </p>
      </section>
    </div>
  );
}

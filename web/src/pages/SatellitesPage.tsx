import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { compassPoint } from '@esi/core/sky';
import { parseGp, predictPasses, satelliteAltitudeKm, type OmmRecord, type Pass } from '@esi/core/passes';
import { PageHeader } from '../components/PageHeader';
import { DataFreshness } from '../components/DataFreshness';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { formatClock, formatDayTime } from '../lib/places';
import { formatRelative } from '../lib/format';

const IssLiveMap = lazy(() => import('../components/IssLiveMap'));

const STATIONS = [
  { id: 25544, label: 'International Space Station' },
  { id: 48274, label: 'Tiangong space station' },
];

export default function SatellitesPage() {
  usePageTitle('See the space stations');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const tz = place.tz;
  const [showAll, setShowAll] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const gp = usePolled(
    useCallback((signal: AbortSignal) => fetchCached('celestrak-stations', signal), []),
    30 * 60_000,
    'orbital elements',
  );
  const records = useMemo<OmmRecord[]>(() => (gp.data ? parseGp(gp.data.body) : []), [gp.data]);
  // Recompute passes when the place, the elements or the hour change, not every minute.
  const hourKey = Math.floor(nowMs / 3_600_000);
  const results = useMemo(() => {
    if (!mounted) return [];
    const start = new Date(hourKey * 3_600_000);
    return STATIONS.map((s) => {
      const omm = records.find((r) => r.NORAD_CAT_ID === s.id);
      return { ...s, omm, passes: omm ? predictPasses(omm, place.lat, place.lon, start, 72) : [] };
    });
  }, [records, place.lat, place.lon, hourKey, mounted]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Space stations' }]}
        title="See the space stations"
        lede="When the International Space Station and China's Tiangong station cross your sky in the next three days, and which passes you can see with your own eyes."
      />

      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {gp.loading && <LoadingBlock className="mt-8" label="Loading orbital elements…" />}
      {!gp.data && gp.error && !gp.loading && (
        <div className="mt-8">
          <ErrorState title="Orbital elements are unavailable" message={gp.error.message} onRetry={gp.refresh} />
        </div>
      )}

      {gp.data && mounted && (
        <>
          <div className="mt-6">
            <DataFreshness
              fetchedAt={gp.data.fetchedAt}
              generatedAt={null}
              sourceName="CelesTrak (US Space Force elements)" copyStaleAfterMinutes={300}
              refreshing={gp.refreshing}
              onRefresh={gp.refresh}
            />
          </div>

          <label className="mt-6 inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
            Also show passes you cannot see (daylight, or the station is in Earth's shadow)
          </label>

          {results.map((r) => {
            const list: Pass[] = showAll ? r.passes : r.passes.filter((p) => p.visible);
            const altKm = r.omm ? satelliteAltitudeKm(r.omm, now) : null;
            const ageH = r.omm ? (nowMs - Date.parse(r.omm.EPOCH + (r.omm.EPOCH.endsWith('Z') ? '' : 'Z'))) / 3_600_000 : null;
            return (
              <section key={r.id} aria-labelledby={`st-${r.id}`} className="mt-14">
                <h2 id={`st-${r.id}`} className="text-3xl">
                  {r.label}
                </h2>
                {!r.omm ? (
                  <p className="mt-2 text-muted">No current orbital elements for this station in our copy of the CelesTrak data.</p>
                ) : (
                  <>
                    {r.id === results[0]?.id && mounted && (
                      <div className="mt-4">
                        <Suspense fallback={<LoadingBlock label="Loading the live map…" />}>
                          <IssLiveMap omm={r.omm} name={r.label} place={place} />
                        </Suspense>
                      </div>
                    )}
                    <p className="mt-2 text-muted">
                      Orbiting about {altKm !== null ? Math.round(altKm) : '?'} km up, once every {Math.round(1440 / r.omm.MEAN_MOTION)}{' '}
                      minutes. Orbit data is {ageH !== null ? `${Math.round(ageH)} hours` : 'of unknown'} old
                      {ageH !== null && ageH > 72 ? ', so times below may be off by several minutes' : ''}.
                    </p>
                    {list.length === 0 ? (
                      <p className="mt-5 text-lg">
                        {r.passes.length === 0
                          ? `It does not rise more than 10° above the horizon in ${place.name} in the next three days.`
                          : `No visible passes in ${place.name} in the next three days. It does fly over, but in daylight or in Earth's shadow.`}
                      </p>
                    ) : (
                      <ol className="mt-5">
                        {list.map((p) => (
                          <li
                            key={p.start.time.toISOString()}
                            className={`grid gap-1 border-t border-border py-4 sm:grid-cols-[14rem_minmax(0,1fr)] ${p.visible ? '' : 'text-muted'}`}
                          >
                            <span className="font-display text-xl">{formatDayTime((p.visibleFrom ?? p.start).time, tz)}</span>
                            <span>
                              {p.visible && p.visibleFrom && p.visiblePeak && p.visibleUntil ? (
                                <>
                                  <strong className="font-semibold">Visible. </strong>
                                  Appears in the {compassPoint(p.visibleFrom.azimuthDeg)}, highest at{' '}
                                  {Math.round(p.visiblePeak.altitudeDeg)}° in the {compassPoint(p.visiblePeak.azimuthDeg)} at{' '}
                                  {formatClock(p.visiblePeak.time, tz)},{' '}
                                  {p.endReason === 'shadow'
                                    ? "then fades into Earth's shadow"
                                    : p.endReason === 'daylight'
                                      ? 'then is lost in the brightening sky'
                                      : 'then sets'}{' '}
                                  in the {compassPoint(p.visibleUntil.azimuthDeg)} by {formatClock(p.visibleUntil.time, tz)}.
                                  {p.visiblePeak.altitudeDeg >= 40 ? ' A high pass: easy to spot.' : ''}
                                </>
                              ) : (
                                <>
                                  Not visible. Rises in the {compassPoint(p.start.azimuthDeg)}, highest at {Math.round(p.peak.altitudeDeg)}°
                                  at {formatClock(p.peak.time, tz)}, sets in the {compassPoint(p.end.azimuthDeg)} by{' '}
                                  {formatClock(p.end.time, tz)}.
                                </>
                              )}
                            </span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </>
                )}
              </section>
            );
          })}

          <section aria-labelledby="how-heading" className="mt-14">
            <h2 id="how-heading" className="text-3xl">
              How to see one
            </h2>
            <p className="mt-3 max-w-3xl text-[1.05rem] leading-relaxed text-muted">
              Stations look like a bright, steady star moving smoothly across the sky, with no blinking lights. You can only see them
              shortly after sunset or before sunrise, when your sky is dark but the station, 400 km up, is still in sunlight. Start looking
              a minute before the time shown, in the direction it appears. Higher passes are brighter and easier.
            </p>
            <p className="mt-4 max-w-3xl text-sm text-muted">
              Calculated here with the SGP4 orbit model (satellite.js) from CelesTrak elements, refreshed every 2 hours. Checked against
              Heavens-Above for London: start times within a minute, highest points within 3°. Hills, buildings and clouds are not taken
              into account. Stations change orbit to avoid debris or raise altitude, so check again close to the time. Our copy was
              refreshed {formatRelative(gp.data.fetchedAt, nowMs)}.
            </p>
          </section>
        </>
      )}
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { findTransits, parseGp, type OmmRecord, type Transit } from '@esi/core/passes';
import { moonState } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { compass8 } from '../lib/batch12';
import { fetchCached } from '../lib/cache';
import { runChunked } from '../lib/chunked';
import { OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { angularSizeArcsec, cloudAtHour, ISS_SPAN_M, mergeTransits, searchPieces } from '../lib/transitExtras';

const RADII_MI = [10, 30, 60, 100] as const;
const DAYS = 7;
/** The two crewed stations: the ISS and China's Tiangong (its core module Tianhe carries the catalogue number). */
const STATIONS = [
  { id: 25544, name: 'ISS' },
  { id: 48274, name: 'Tiangong' },
] as const;
type Found = Transit & { sat: (typeof STATIONS)[number]['name'] };

export default function IssTransitsPage() {
  usePageTitle('ISS transits of the Sun and Moon near me');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [sp, setSp] = useSearchParams();
  const rParam = Number(sp.get('r'));
  const radiusMi = (RADII_MI as readonly number[]).includes(rParam) ? rParam : 30;

  const gp = usePolled(useCallback((signal: AbortSignal) => fetchCached('celestrak-stations', signal), []), 60 * 60_000, 'orbital elements');
  const orbits = useMemo(() => {
    if (!gp.data) return [];
    const all = parseGp(gp.data.body);
    return STATIONS.flatMap((st) => {
      const o = all.find((r) => r.NORAD_CAT_ID === st.id);
      return o ? [{ ...st, o }] : [];
    });
  }, [gp.data]);
  const iss: OmmRecord | undefined = orbits.find((x) => x.id === 25544)?.o;

  // The week's search takes a few seconds, so it runs in day-long pieces between frames, after the page has painted,
  // and only again when the place, elements, distance or hour change.
  const hourKey = Math.floor(nowMs / 3_600_000);
  const [found, setFound] = useState<{ key: string; list: Found[] } | null>(null);
  const [progress, setProgress] = useState(0);
  const key = `${orbits.map((x) => x.o.EPOCH).join(',')}|${place.lat}|${place.lon}|${radiusMi}|${hourKey}`;
  useEffect(() => {
    if (!orbits.length) return;
    setProgress(0);
    const pieces = searchPieces(new Date(hourKey * 3_600_000), DAYS);
    const jobs = orbits.flatMap((st) =>
      pieces.map((pc) => () => findTransits(st.o, place.lat, place.lon, pc.from, pc.days, radiusMi * 1.609344).map((t): Found => ({ ...t, sat: st.name }))),
    );
    return runChunked(jobs, (all) => setFound({ key, list: mergeTransits(all) }), (done, total) => setProgress(Math.round((done / total) * 100)));
  }, [orbits, key, place.lat, place.lon, radiusMi, hourKey]);
  const list = found?.key === key ? found.list.filter((t) => t.time.getTime() > nowMs - 60_000) : null;

  // Cloud forecast for the hour of each transit, at your place (Open-Meteo, about a week ahead).
  const [cloud, setCloud] = useState<{ at: string; hourly: { time: string[]; cloud_cover: (number | null)[] } } | null>(null);
  const cloudAt = `${place.lat.toFixed(2)},${place.lon.toFixed(2)}`;
  const wantCloud = !!list && list.length > 0;
  useEffect(() => {
    if (!wantCloud || cloud?.at === cloudAt) return;
    const ctl = new AbortController();
    fetch(`${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&hourly=cloud_cover&forecast_days=8&timezone=GMT`, { signal: ctl.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const j = (await r.json()) as { hourly?: { time: string[]; cloud_cover: (number | null)[] } };
        if (j.hourly?.time) setCloud({ at: cloudAt, hourly: j.hourly });
      })
      .catch(() => undefined); // The forecast is extra: without it the list simply has no cloud line.
    return () => ctl.abort();
  }, [wantCloud, cloudAt]); // eslint-disable-line react-hooks/exhaustive-deps
  const hourly = cloud?.at === cloudAt ? cloud.hourly : undefined;

  const tz = place.tz ?? undefined;
  const fmt = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit', timeZone: tz, timeZoneName: 'short' });

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Space stations', to: '/iss-tracker' }, { label: 'ISS transits' }]}
        title="ISS transits of the Sun and Moon"
        lede="Times in the next week when the International Space Station or China’s Tiangong station crosses in front of the Sun or the Moon, seen from your place or a short drive away. Each crossing lasts about a second."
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
      {orbits.length > 0 && !list && <LoadingBlock label={`Working out the next week of transits… ${progress}%`} />}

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
                <li key={`${t.sat}${t.body}${t.time.getTime()}`} className="rounded-2xl border border-border bg-surface px-5 py-4">
                  <h3 className="text-lg font-medium">
                    {t.sat === 'ISS' ? 'ISS' : 'Tiangong'} across the {t.body}, {fmt.format(t.time)}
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
                    {t.sat === 'ISS' ? ` It looks about ${Math.round(angularSizeArcsec(ISS_SPAN_M, t.rangeKm))}″ across, against a disc of about 1,900″.` : ''}
                    {t.body === 'Moon' ? ` The Moon is ${Math.round(moonState(t.time).illuminatedFraction * 100)}% lit${moonState(t.time).illuminatedFraction < 0.15 ? ', so the station’s silhouette will be hard to see against it' : ''}.` : ''}
                    {!here ? ` From ${place.name} itself it passes ${(t.separationDeg).toFixed(1)}° from the ${t.body === 'Sun' ? 'Sun' : 'Moon'}’s centre (the disc is about 0.5° across).` : ''}
                  </p>
                  {cloudAtHour(hourly, t.time) !== null && (
                    <p className="mt-1 text-sm">
                      Cloud forecast for {place.name} that hour: {cloudAtHour(hourly, t.time)}% of the sky
                      {cloudAtHour(hourly, t.time)! >= 70 ? ', so the disc may well be hidden' : cloudAtHour(hourly, t.time)! <= 25 ? ', mostly clear' : ''}.
                    </p>
                  )}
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
          Predictions use the latest orbits from CelesTrak. A station’s orbit changes with drag and engine burns, so times can shift by seconds and paths by
          a mile or more; check again the day before. Tiangong is smaller than the ISS, so its silhouette is harder to pick out; a telescope or long lens helps
          with both. The cloud line is the forecast for your place, not for the path, so check the forecast where you will stand too. For ordinary passes across the night sky see <Link to="/iss-tracker">space station passes</Link>.
        </p>
        <p className="mt-4 text-sm text-muted">
          Computed in your browser: SGP4 orbit propagation (satellite.js) with CelesTrak elements, and Sun and Moon positions from astronomy-engine. The path
          is where the line from the Sun or Moon through the station meets the ground. Cloud forecast: Open-Meteo.
        </p>
      </section>
    </div>
  );
}

import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { inNwsCoverage, ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { EPQS_BASE, OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { nearbyGrid, surroundings } from '../lib/elevationNearby';

// For scale: well-known heights in feet.
const COMPARE: [string, number][] = [
  ['Death Valley, lowest point in North America', -282],
  ['Denver, the Mile High City', 5280],
  ['Mount Washington, New Hampshire', 6288],
  ['Pikes Peak, Colorado', 14115],
  ['Denali, Alaska, highest in North America', 20310],
];

export default function ElevationPage() {
  usePageTitle('Elevation: how high am I?');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const covered = inNwsCoverage(place.lat, place.lon);
  const q = usePolled(
    useCallback(
      async (signal: AbortSignal) => {
        if (!covered) {
          // Outside the US: Open-Meteo's elevation service (Copernicus 90 m terrain model, CC BY 4.0).
          const r = await fetch(`${OPEN_METEO_FORECAST_BASE}/v1/elevation?latitude=${place.lat.toFixed(5)}&longitude=${place.lon.toFixed(5)}`, { signal });
          if (!r.ok) throw new ProviderError('http', `The elevation service responded with an error (HTTP ${r.status}).`, r.status);
          const m = Number(((await r.json()) as { elevation?: unknown[] }).elevation?.[0]);
          return Number.isFinite(m) && m > -500 ? { ft: m / 0.3048, resolution: 90, source: 'copernicus' as const } : null;
        }
        let res: Response;
        try {
          res = await fetch(`${EPQS_BASE}/json?x=${place.lon.toFixed(5)}&y=${place.lat.toFixed(5)}&units=Feet&wkid=4326`, { signal });
        } catch {
          throw new ProviderError('network', 'Could not reach the USGS elevation service.');
        }
        if (!res.ok) throw new ProviderError('http', `The USGS elevation service responded with an error (HTTP ${res.status}).`, res.status);
        const j = (await res.json()) as { value?: unknown; resolution?: unknown };
        const ft = Number(j.value);
        return Number.isFinite(ft) && ft > -1000 ? { ft, resolution: Number(j.resolution) || null, source: 'usgs' as const } : null;
      },
      [place.lat, place.lon, covered],
    ),
    24 * 3_600_000,
    'elevation',
    `${place.lat},${place.lon}`,
  );
  const around = usePolled(
    useCallback(
      async (signal: AbortSignal) => {
        // The land within 5 km, from the Copernicus 90 m terrain model (Open-Meteo, CC BY 4.0), so all points come from one source.
        const grid = nearbyGrid(place.lat, place.lon);
        const lat = grid.map((p) => p.lat.toFixed(5)).join(',');
        const lon = grid.map((p) => p.lon.toFixed(5)).join(',');
        let r: Response;
        try {
          r = await fetch(`${OPEN_METEO_FORECAST_BASE}/v1/elevation?latitude=${lat}&longitude=${lon}`, { signal });
        } catch (e) {
          if ((e as Error).name === 'AbortError') throw e;
          throw new ProviderError('network', 'Could not reach the elevation service.');
        }
        if (!r.ok) throw new ProviderError('http', `The elevation service responded with an error (HTTP ${r.status}).`, r.status);
        return surroundings(grid, ((await r.json()) as { elevation?: unknown[] }).elevation ?? []);
      },
      [place.lat, place.lon],
    ),
    24 * 3_600_000,
    'nearby elevation',
    `${place.lat},${place.lon}`,
  );
  const land = around.data ?? null;
  const ftOf = (m: number) => `${Math.round(m / 0.3048).toLocaleString('en-US')} ft (${Math.round(m).toLocaleString('en-US')} m)`;
  const where = (km: number, dir: string) => (dir === 'here' ? 'right here' : `${(km * 0.621371).toFixed(1)} miles (${km.toFixed(1)} km) ${dir}`);
  const ft = q.data?.ft ?? null;
  const air = ft === null ? null : Math.round(100 * Math.pow(1 - 2.25577e-5 * ft * 0.3048, 5.25588)); // % of sea-level air pressure
  const boil = ft === null ? null : Math.round(212 - ft / 500); // about 1 °F lower per 500 ft

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Your place', to: '/place' }, { label: 'Elevation' }]}
        title="Elevation: how high am I?"
        lede="The height above sea level of any spot in the world, from the US Geological Survey’s national elevation data in the US and the Copernicus terrain model elsewhere, with what that height means for air, cooking and weather."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Looking up the elevation…" />}
      {q.error && !q.data && <ErrorState title="Elevation is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {q.data === null && !q.loading && !q.error && <p className="mt-8 text-muted">No elevation for this exact spot (it may be over water).</p>}

      {ft !== null && (
        <>
          <section aria-labelledby="el-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="el-heading" className="text-sm font-medium text-muted">
              Elevation at {place.name}
            </h2>
            <p className="mt-1 font-display text-4xl tabular-nums">
              {Math.round(ft).toLocaleString('en-US')} ft <span className="text-2xl text-muted">({Math.round(ft * 0.3048).toLocaleString('en-US')} m)</span>
            </p>
            <p className="mt-2">{ft < 0 ? 'Below sea level.' : ft < 20 ? 'Close to sea level: low enough to watch for coastal flooding and sea level rise.' : ''}</p>
          </section>

          <dl className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-3">
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Air pressure</dt>
              <dd className="mt-1 font-display text-2xl">{air}% of sea level</dd>
              <dd className="text-sm text-muted">Each breath has about this share of the oxygen it would at the beach.</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Water boils at about</dt>
              <dd className="mt-1 font-display text-2xl">
                {boil}°F ({Math.round(((boil! - 32) * 5) / 9)}°C)
              </dd>
              <dd className="text-sm text-muted">Pasta and eggs take a little longer the higher you are.</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Temperature</dt>
              <dd className="mt-1 font-display text-2xl">About {Math.max(0, Math.round((ft / 1000) * 3.5))}°F cooler</dd>
              <dd className="text-sm text-muted">than sea level would be, on average (about 3.5°F per 1,000 ft).</dd>
            </div>
          </dl>

          {land && (
            <section aria-labelledby="around-heading" className="mt-10">
              <h2 id="around-heading" className="text-2xl">
                The land around you
              </h2>
              <p className="mt-1 text-sm text-muted">Within about 3 miles (5 km), from {land.count} points of the Copernicus terrain model.</p>
              <dl id="around" className="mt-4 grid gap-x-10 gap-y-5 sm:grid-cols-3">
                <div className="border-t border-border pt-3">
                  <dt className="text-sm text-muted">Highest ground nearby</dt>
                  <dd className="mt-1 font-display text-2xl tabular-nums">{ftOf(land.highest.m)}</dd>
                  <dd className="text-sm text-muted">{where(land.highest.km, land.highest.direction)}</dd>
                </div>
                <div className="border-t border-border pt-3">
                  <dt className="text-sm text-muted">Lowest ground nearby</dt>
                  <dd className="mt-1 font-display text-2xl tabular-nums">{ftOf(land.lowest.m)}</dd>
                  <dd className="text-sm text-muted">
                    {where(land.lowest.km, land.lowest.direction)}
                    {land.lowest.m <= 0 ? '; sea level, probably open water' : ''}
                  </dd>
                </div>
                <div className="border-t border-border pt-3">
                  <dt className="text-sm text-muted">Your spot is higher than</dt>
                  <dd className="mt-1 font-display text-2xl tabular-nums">{Math.round(land.higherThan * 100)}% of the land around</dd>
                  <dd className="text-sm text-muted">
                    {land.reliefM < 15 ? 'The ground here is nearly flat.' : `A difference of ${ftOf(land.reliefM)} between the highest and lowest points.`}
                  </dd>
                </div>
              </dl>
              <p className="mt-3 max-w-prose text-sm text-muted">
                Useful for judging where water drains and which way is uphill. Points are about 0.8 miles apart, so a small hill or a building between them will not show.
              </p>
            </section>
          )}

          <section aria-labelledby="cmp-heading" className="mt-10">
            <h2 id="cmp-heading" className="text-2xl">
              For comparison
            </h2>
            <ul className="mt-3 list-none p-0">
              {[...COMPARE, [`${place.name} (you)`, Math.round(ft)] as [string, number]]
                .sort((a, b) => a[1] - b[1])
                .map(([n, h]) => (
                  <li key={n} className={`flex justify-between gap-4 border-t border-border py-2 ${n.endsWith('(you)') ? 'font-semibold' : ''}`}>
                    <span>{n}</span>
                    <span className="tabular-nums">{h.toLocaleString('en-US')} ft</span>
                  </li>
                ))}
            </ul>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About the numbers</h2>
        <p className="mt-3">
          {q.data?.source === 'copernicus'
            ? 'Elevation is the ground height above mean sea level from the Copernicus 90 m terrain model, made from satellite radar; in cities and forests it can include some of the height of buildings or trees, so it may be off by a few metres.'
            : 'Elevation is the ground height above mean sea level (NAVD 88), from the USGS 3D Elevation Program, mostly from aircraft laser scans accurate to within a foot or two.'}{' '}
          Air pressure and boiling point are standard-atmosphere estimates; weather changes them a little day to day.
        </p>
        <p className="mt-3">
          Near the coast, see the <Link to="/sea-level-rise-map">sea level rise map</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Sources: US Geological Survey, Elevation Point Query Service (3D Elevation Program), in the US; elsewhere, and for the land around you everywhere, the Copernicus DEM (90 m) via Open-Meteo (CC BY 4.0).
        </p>
      </section>
    </div>
  );
}

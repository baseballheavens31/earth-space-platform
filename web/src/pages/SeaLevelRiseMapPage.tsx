import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { parseSeaLevelTrends } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { SLR_BASE } from '../lib/config';
import { distanceKm } from '../lib/geo';
import { firstListedYear, mToFeet, SCENARIO_YEARS, SCENARIOS, US_RISE_M, whenSummary, yearsAtPace } from '../lib/seaLevelScenarios';

const RasterMap = lazy(() => import('../components/RasterMap'));
const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function SeaLevelRiseMapPage() {
  usePageTitle('Sea level rise map');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [ft, setFt] = useState(3);
  const q = usePolled(
    useCallback(async (sig: AbortSignal) => parseSeaLevelTrends((await fetchCached('noaa-sea-level-trends', sig)).body), []),
    24 * 3_600_000,
    'sea level trends',
  );
  const gauge = useMemo(() => {
    const all = (q.data ?? []).map((g) => ({ ...g, km: distanceKm(place.lat, place.lon, g.lat, g.lon) })).sort((a, b) => a.km - b.km);
    return all[0] && all[0].km < 300 ? all[0] : null;
  }, [q.data, place.lat, place.lon]);
  const pace = gauge ? yearsAtPace(ft, gauge.inchesPerDecade) : null;
  const layers = useMemo(() => LEVELS.map((n) => ({ id: `rl-slr-${n}`, tiles: [`${SLR_BASE}/slr_${n}ft/MapServer/tile/{z}/{y}/{x}`], attribution: 'Sea level rise: NOAA Office for Coastal Management' })), []);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Oceans', to: '/oceans' }, { label: 'Sea level rise map' }]}
        title="Sea level rise map"
        lede="See which low-lying coastal land would be under water at high tide if the sea rose by 1 to 10 feet, from NOAA’s Sea Level Rise Viewer data for the US coast."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <label className="flex flex-1 items-center gap-3">
          <span className="whitespace-nowrap font-medium">Sea level rise</span>
          <input type="range" min={1} max={10} step={1} value={ft} onChange={(e) => setFt(Number(e.target.value))} className="w-full" aria-valuetext={`${ft} feet`} />
        </label>
        <span className="font-display text-2xl tabular-nums">
          {ft} ft <span className="text-base text-muted">({(ft * 0.3048).toFixed(1)} m)</span>
        </span>
      </div>
      <div className="mt-3">
        <Suspense fallback={<div className="h-[30rem] rounded-md bg-surface" />}>
          <RasterMap layers={layers} visible={`rl-slr-${ft}`} opacity={0.7} center={[place.lon, place.lat]} zoom={10} marker={[place.lon, place.lat]} className="h-[30rem]" ariaLabel={`Map of land flooded at high tide with ${ft} feet of sea level rise`} />
        </Suspense>
      </div>
      <p className="mt-2 text-sm text-muted">Blue shows land below the high-tide line at that sea level. Zoom in to street level near the coast; inland and in Alaska there is nothing to show.</p>

      <section aria-labelledby="when-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="when-heading" className="text-2xl">
          When could the sea be {ft} {ft === 1 ? 'foot' : 'feet'} higher?
        </h2>
        <p className="mt-2" aria-live="polite">
          On average along the contiguous US coast: {whenSummary(ft).replace(/^By/, 'by')}
        </p>
        {gauge && (
          <p className="mt-2" aria-live="polite">
            {pace === null
              ? `At the nearest long-term tide gauge, ${gauge.name} (${Math.round(gauge.km * 0.621)} miles away), the sea has been falling, most likely because the land there is rising; the map still shows what each level would cover.`
              : `At the nearest long-term tide gauge, ${gauge.name} (${Math.round(gauge.km * 0.621)} miles away), the sea has risen ${gauge.inchesPerDecade.toFixed(2)} inches per decade. If that past pace simply carried on, ${ft} ${ft === 1 ? 'foot' : 'feet'} would take about ${Math.round(pace / 10) * 10} years. The rise is speeding up, so NOAA's scenarios get there sooner.`}
          </p>
        )}
        <p className="mt-2 text-sm text-muted">
          Measured from the sea level of about the year 2000, close to the starting point of the map. Only the years NOAA lists are used, so “by 2100” means some time
          between 2050 and 2100.
        </p>
      </section>

      <section aria-labelledby="table-heading" className="mt-10">
        <h2 id="table-heading" className="text-2xl">
          NOAA’s scenarios for the US coast
        </h2>
        <p className="mt-2 max-w-prose text-muted">
          Middle estimates of the rise above the 2000 level, averaged over the contiguous US coast, from NOAA’s 2022 Sea Level Rise Technical Report. Bold cells reach the{' '}
          {ft} ft on the slider.
        </p>
        <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Sea level rise scenarios table, scrolls sideways">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="text-muted">
              <tr className="border-b border-border">
                <th scope="col" className="py-2 pr-3 font-normal">Scenario</th>
                {SCENARIO_YEARS.map((y) => (
                  <th key={y} scope="col" className="py-2 pr-3 font-normal tabular-nums">
                    {y}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SCENARIOS.map((sc) => {
                const first = firstListedYear(sc, ft);
                return (
                  <tr key={sc} className="border-b border-border/60">
                    <th scope="row" className="py-2 pr-3 text-left font-normal">
                      {sc}
                    </th>
                    {SCENARIO_YEARS.map((y) => {
                      const m = US_RISE_M[sc][y];
                      const hit = first !== null && y >= first;
                      return (
                        <td key={y} className={`py-2 pr-3 tabular-nums ${hit ? 'font-semibold' : 'text-muted'}`}>
                          {mToFeet(m).toFixed(1)} ft <span className="text-xs">({m.toFixed(2)} m)</span>
                          {hit && <span className="sr-only"> (reaches {ft} ft)</span>}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10 max-w-prose">
        <h2 className="text-2xl">How much, and when?</h2>
        <p className="mt-3">
          NOAA’s 2022 report expects 10 to 12 inches of rise along the US coast on average between 2020 and 2050, about as much as in the whole century from 1920 to
          2020. By 2100 its scenarios for the US coast range from about 2 feet to about 7 feet above the 2000 level (worldwide, 1 to 6.6 feet), depending on emissions and how
          fast the ice sheets melt, with more along the Gulf and East coasts where land is sinking. See the trend at your coast on{' '}
          <Link to="/sea-level">sea level rise near me</Link>.
        </p>
        <p className="mt-3">
          The map shows the average daily high tide at each level, not storms. Storm surge and king tides push water much higher, and some areas behind levees or
          low areas not connected to the sea are shown separately in NOAA’s own viewer.
        </p>
        <p className="mt-3 text-sm text-muted">Source: NOAA Office for Coastal Management, Sea Level Rise Viewer inundation data (mean higher high water).</p>
      </section>
    </div>
  );
}

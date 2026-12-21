import { lazy, Suspense, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { SLR_BASE } from '../lib/config';

const RasterMap = lazy(() => import('../components/RasterMap'));
const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function SeaLevelRiseMapPage() {
  usePageTitle('Sea level rise map');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [ft, setFt] = useState(3);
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

      <section className="mt-10 max-w-prose">
        <h2 className="text-2xl">How much, and when?</h2>
        <p className="mt-3">
          NOAA’s 2022 report expects 10 to 12 inches of rise along the US coast on average between 2020 and 2050. By 2100 its scenarios range from about 1 foot to
          about 6.5 feet, depending on emissions and how fast the ice sheets melt, with more along the Gulf and East coasts where land is sinking. See the trend at your coast on{' '}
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

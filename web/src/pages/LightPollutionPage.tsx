import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { nightLightClass, tilePixel } from '../lib/batch11';
import { GIBS_BASE } from '../lib/config';

const RasterMap = lazy(() => import('../components/RasterMap'));
const LAYER = 'VIIRS_Black_Marble';
const tileUrl = (z: number | string, y: number | string, x: number | string) => `${GIBS_BASE}/wmts/epsg3857/best/${LAYER}/default/2016-01-01/GoogleMapsCompatible_Level8/${z}/${y}/${x}.png`;

/** Average brightness of the Black Marble pixels around a point (0–255), read from a map tile in the browser. */
function useBrightness(lat: number, lon: number): number | null | 'error' {
  const [v, setV] = useState<number | null | 'error'>(null);
  useEffect(() => {
    setV(null);
    const t = tilePixel(lat, lon, 8);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const ctx = c.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        const r = 2;
        const d = ctx.getImageData(Math.max(0, t.px - r), Math.max(0, t.py - r), 2 * r + 1, 2 * r + 1).data;
        let sum = 0;
        for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!;
        setV(sum / (d.length / 4));
      } catch {
        setV('error');
      }
    };
    img.onerror = () => setV('error');
    img.src = tileUrl(8, t.y, t.x);
  }, [lat, lon]);
  return v;
}

export default function LightPollutionPage() {
  usePageTitle('Light pollution near me: how dark is my sky?');
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const v = useBrightness(place.lat, place.lon);
  const cls = typeof v === 'number' ? nightLightClass(v) : null;
  const layers = useMemo(() => [{ id: 'rl-night', tiles: [tileUrl('{z}', '{y}', '{x}')], attribution: 'NASA Black Marble', maxzoom: 8 }], []);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Stargazing', to: '/stargazing' }, { label: 'Light pollution' }]}
        title="How dark is my sky?"
        lede="Light from towns and cities near you, seen from space by NASA’s Black Marble satellite images, and a rough guide to how many stars you can expect to see."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="sum-heading" className="text-2xl">
          {cls ? `${cls.label} sky, ${cls.bortle}` : v === 'error' ? 'Could not read the night-lights image' : 'Measuring night lights…'}
        </h2>
        {cls && <p className="mt-2">{cls.advice}</p>}
        <p className="mt-2 text-sm text-muted">A rough estimate from light seen from space within about a mile of {place.name}; the sky overhead also depends on glow from cities over the horizon.</p>
      </section>

      <div className="mt-8">
        <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
          <RasterMap layers={layers} visible="rl-night" opacity={1} center={[place.lon, place.lat]} zoom={6} marker={[place.lon, place.lat]} className="h-[30rem]" ariaLabel={`Night lights around ${place.name} seen from space`} />
        </Suspense>
      </div>
      <p className="mt-2 text-sm text-muted">Bright yellow and white: cities and towns. Black: little or no artificial light.</p>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Finding darker skies</h2>
        <p className="mt-3">
          Light pollution hides the Milky Way from about 80% of people in North America and Europe. Even driving 30 to 60 miles away from a city, away from its glow,
          makes a big difference. Parks and public lands with little development are often the darkest places within reach. The Bortle scale rates skies from 1 (pristine)
          to 9 (inner city).
        </p>
        <p className="mt-3">
          Plan a night out with the <Link to="/stargazing">stargazing forecast</Link> and the <Link to="/milky-way-calendar">Milky Way calendar</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Imagery: NASA Black Marble 2016 (VIIRS Day/Night Band), via NASA GIBS. Brightness classes are approximate and not a measurement of sky brightness.</p>
      </section>
    </div>
  );
}

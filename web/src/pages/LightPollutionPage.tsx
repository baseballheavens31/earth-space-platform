import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { artificialLight, nightLightClass } from '../lib/batch11';
import { GIBS_BASE } from '../lib/config';
import { nearestDark, smooth, tilesAround, toGlobalPx, Z, type DarkSpot, type Grid } from '../lib/darkSkySearch';

const RasterMap = lazy(() => import('../components/RasterMap'));
const LAYER = 'VIIRS_Black_Marble';
const tileUrl = (z: number | string, y: number | string, x: number | string) =>
  `${GIBS_BASE}/${LAYER}/default/2016-01-01/GoogleMapsCompatible_Level8/${z}/${y}/${x}.png`;

/** Thresholds on the smoothed artificial-light measure, matching nightLightClass. */
const RURAL = 25;
const VERY_DARK = 6;
/** Window radius for sky glow, in pixels (about 4 to 6 km). */
const GLOW = 10;

type Land = (lat: number, lon: number) => boolean;
let landPromise: Promise<Land> | null = null;
function loadLand(): Promise<Land> {
  landPromise ??= Promise.all([import('world-atlas/land-110m.json'), import('topojson-client'), import('d3-geo')]).then(
    ([topo, tj, d3]) => {
      const t = (topo as { default?: unknown }).default ?? topo;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const land = tj.feature(t as any, (t as any).objects.land) as unknown as GeoJSON.FeatureCollection;
      return (lat: number, lon: number) => land.features.some((f) => d3.geoContains(f, [lon, lat]));
    },
  );
  return landPromise;
}

function loadTile(x: number, y: number): Promise<ImageData> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const ctx = c.getContext('2d')!;
        ctx.drawImage(img, 0, 0, 256, 256);
        resolve(ctx.getImageData(0, 0, 256, 256));
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = () => reject(new Error('tile'));
    img.src = tileUrl(Z, y, x);
  });
}

interface Result {
  here: number;
  rural: DarkSpot | null;
  veryDark: DarkSpot | null;
  searchedKm: number;
}

function useDarkSky(lat: number, lon: number): Result | null | 'error' {
  const [r, setR] = useState<Result | null | 'error'>(null);
  useEffect(() => {
    let live = true;
    setR(null);
    (async () => {
      const { x0, y0, tiles } = tilesAround(lat, lon, 3);
      const images = await Promise.all(tiles.map((t) => loadTile(t.x, t.y)));
      const w = 768;
      const lum = new Float32Array(w * w);
      images.forEach((img, k) => {
        const ox = (k % 3) * 256;
        const oy = Math.floor(k / 3) * 256;
        const d = img.data;
        for (let y = 0; y < 256; y++)
          for (let x = 0; x < 256; x++) {
            const i = (y * 256 + x) * 4;
            lum[(oy + y) * w + ox + x] = artificialLight(d[i]!, d[i + 1]!, d[i + 2]!);
          }
      });
      const g: Grid = { x0, y0, w, h: w, lum };
      const { gx, gy } = toGlobalPx(lat, lon);
      const cx = Math.floor(gx - x0 * 256);
      const cy = Math.floor(gy - y0 * 256);
      let sum = 0;
      let n = 0;
      for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) ((sum += lum[y * w + x] ?? 0), n++);
      const here = sum / n;
      const s = smooth(g, GLOW);
      const isLand = await loadLand();
      const rural = nearestDark(g, s, lat, lon, RURAL, isLand, GLOW);
      const veryDark = nearestDark(g, s, lat, lon, VERY_DARK, isLand, GLOW);
      if (live) setR({ here, rural: rural.spot, veryDark: veryDark.spot, searchedKm: rural.searchedKm });
    })().catch(() => live && setR('error'));
    return () => {
      live = false;
    };
  }, [lat, lon]);
  return r;
}

const distWords = (km: number) => {
  if (km < 3) return 'right where you are';
  const step = km < 50 ? 5 : 10;
  const k = Math.max(step, Math.round(km / step) * step);
  return `about ${k} km (${Math.max(5, Math.round((k * 0.6214) / 5) * 5)} miles)`;
};
const mapsLink = (s: DarkSpot) =>
  `https://www.openstreetmap.org/?mlat=${s.lat.toFixed(4)}&mlon=${s.lon.toFixed(4)}#map=10/${s.lat.toFixed(4)}/${s.lon.toFixed(4)}`;

const BORTLE: { cls: string; name: string; see: string }[] = [
  { cls: '1–2', name: 'Excellent, truly dark', see: 'The Milky Way casts shadows; the zodiacal light is obvious; thousands of stars.' },
  { cls: '3', name: 'Rural', see: 'The Milky Way is detailed; some glow low on the horizon from distant towns.' },
  {
    cls: '4',
    name: 'Rural to suburban edge',
    see: 'The Milky Way is clear overhead but washed out near the horizon; towns glow in several directions.',
  },
  { cls: '5', name: 'Suburban', see: 'The Milky Way is faint and only overhead; the sky is grey near the horizon.' },
  { cls: '6–7', name: 'Bright suburb, town', see: 'No Milky Way; the sky glows grey or orange; a few hundred stars at most.' },
  { cls: '8–9', name: 'City', see: 'Only the Moon, planets and a few dozen bright stars; you could read a newspaper by the sky.' },
];

export default function LightPollutionPage() {
  usePageTitle('Light pollution near me: how dark is my sky?');
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const r = useDarkSky(place.lat, place.lon);
  const res = r && r !== 'error' ? r : null;
  const cls = res ? nightLightClass(res.here) : null;
  const layers = useMemo(
    () => [{ id: 'rl-night', tiles: [tileUrl('{z}', '{y}', '{x}')], attribution: 'NASA Black Marble', maxzoom: 8 }],
    [],
  );
  const markers = useMemo(() => {
    const m: { at: [number, number]; color: string; label: string }[] = [];
    if (res?.rural && res.rural.km >= 3) m.push({ at: [res.rural.lon, res.rural.lat], color: '#ffd23f', label: 'Nearest rural sky' });
    if (res?.veryDark && res.veryDark.km >= 3)
      m.push({ at: [res.veryDark.lon, res.veryDark.lat], color: '#5fbf7a', label: 'Nearest very dark sky' });
    return m;
  }, [res]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Stargazing', to: '/stargazing-forecast' }, { label: 'Light pollution' }]}
        title="How dark is my sky?"
        lede="How much light pollution there is where you are, seen from space by NASA’s Black Marble images, and how far you need to go for a rural or truly dark sky."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5" id="sky-summary">
        <h2 id="sum-heading" className="text-2xl">
          {cls ? `${cls.label} sky, ${cls.bortle}` : r === 'error' ? 'Could not read the night-lights images' : 'Measuring night lights…'}
        </h2>
        {cls && <p className="mt-2">{cls.advice}</p>}
        <p className="mt-2 text-sm text-muted">
          A rough estimate from light seen from space within about a mile of {place.name}; the sky overhead also depends on glow from cities
          over the horizon.
        </p>
      </section>

      <section aria-labelledby="dark-heading" className="mt-10" id="nearest-dark">
        <h2 id="dark-heading" className="text-3xl">
          Nearest darker skies
        </h2>
        {!res && r !== 'error' && <p className="mt-3 text-muted">Searching the night-lights images around {place.name}…</p>}
        {r === 'error' && (
          <p className="mt-3">The night-lights images didn’t load, so the search couldn’t run. Try again later or use the map below.</p>
        )}
        {res && (
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            {(
              [
                ['Rural sky', 'about Bortle 3 to 4: the Milky Way is visible', res.rural, '#ffd23f', 'dark-rural'],
                ['Very dark sky', 'about Bortle 1 to 3: the Milky Way shows detail', res.veryDark, '#5fbf7a', 'dark-very'],
              ] as const
            ).map(([title, what, spot, colour, id]) => (
              <div key={id} className="border-t-4 bg-surface px-5 py-4" style={{ borderTopColor: colour }} id={id}>
                <h3 className="font-display text-xl">{title}</h3>
                <p className="text-sm text-muted">{what}</p>
                {spot ? (
                  spot.km < 3 ? (
                    <p className="mt-2 text-lg">You’re already under one.</p>
                  ) : (
                    <>
                      <p className="mt-2 text-lg">
                        {distWords(spot.km)} to the {spot.direction}
                      </p>
                      <p className="mt-1 text-sm">
                        <a href={mapsLink(spot)} target="_blank" rel="noreferrer">
                          See that spot on OpenStreetMap<span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      </p>
                    </>
                  )
                ) : (
                  <p className="mt-2 text-lg">None within about {Math.round(res.searchedKm / 10) * 10} km on land.</p>
                )}
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 max-w-3xl text-sm text-muted">
          Straight-line distance to the nearest point on land where the light within about 5 km is low enough, from 2016 satellite images.
          Check the spot before you go: it may be private land, a lake or have no road, and new lighting since 2016 won’t show. Pick a place
          a little farther in the same direction, away from any town’s glow.
        </p>
      </section>

      <div className="mt-8">
        <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
          <RasterMap
            layers={layers}
            visible="rl-night"
            opacity={1}
            center={[place.lon, place.lat]}
            zoom={6}
            marker={[place.lon, place.lat]}
            extraMarkers={markers}
            className="h-[30rem]"
            ariaLabel={`Night lights around ${place.name} seen from space${markers.length ? ', with the nearest darker skies marked' : ''}`}
          />
        </Suspense>
      </div>
      <p className="mt-2 text-sm text-muted">
        Bright yellow and white: cities and towns. Black: little or no artificial light. Red pin: {place.name}
        {markers.length ? '; yellow pin: nearest rural sky; green pin: nearest very dark sky' : ''}.
      </p>

      <section aria-labelledby="bortle-heading" className="mt-12">
        <h2 id="bortle-heading" className="text-3xl">
          What you can see under each kind of sky
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          The Bortle scale rates the night sky from 1 (pristine) to 9 (inner city) by what the eye can see.
        </p>
        <div className="mt-4 overflow-x-auto" role="region" aria-label="Bortle scale, scrollable" tabIndex={0}>
          <table className="w-full min-w-[560px] border-collapse text-left text-sm" id="bortle-table">
            <caption className="sr-only">Bortle classes and what you can see</caption>
            <thead>
              <tr className="border-b border-border text-muted">
                <th scope="col" className="py-2 pr-3 font-normal">
                  Bortle class
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Sky
                </th>
                <th scope="col" className="py-2 font-normal">
                  What you can see
                </th>
              </tr>
            </thead>
            <tbody>
              {BORTLE.map((b) => (
                <tr key={b.cls} className="border-b border-border/60">
                  <th scope="row" className="py-2 pr-3 text-left font-medium tabular-nums">
                    {b.cls}
                  </th>
                  <td className="py-2 pr-3">{b.name}</td>
                  <td className="py-2">{b.see}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12 max-w-prose" aria-labelledby="finding-heading">
        <h2 id="finding-heading" className="text-2xl">
          Getting the most from a dark sky
        </h2>
        <p className="mt-3">
          Light pollution hides the Milky Way from about 80% of people in North America and Europe. Distance matters most, but so does
          timing: go when the Moon is down, and give your eyes 20 to 30 minutes in the dark without looking at a phone screen. Use a red
          light if you need one.
        </p>
        <p className="mt-3">
          Plan a night out with the <Link to="/stargazing-forecast">stargazing forecast</Link>, the{' '}
          <Link to="/milky-way-calendar">Milky Way calendar</Link> and the <Link to="/moon-phase-today">Moon phase today</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Imagery: NASA Black Marble 2016 (VIIRS Day/Night Band), via NASA GIBS. Land outline: Natural Earth. Brightness classes are
          approximate and not a measurement of sky brightness.
        </p>
      </section>
    </div>
  );
}

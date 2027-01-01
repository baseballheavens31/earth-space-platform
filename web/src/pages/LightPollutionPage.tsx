import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { artificialLight, nightLightClass } from '../lib/batch11';
import { GIBS_BASE } from '../lib/config';
import { nearestDark, smooth, tilesAround, toGlobalPx, Z, type DarkSpot, type Grid } from '../lib/darkSkySearch';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { LIGHT_POLLUTION_MESSAGES } from '../i18n/messages/lightPollution';
import { Rich, T06Faq, t06Crumbs } from '../i18n/batches/t06Ui';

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

const mapsLink = (s: DarkSpot) =>
  `https://www.openstreetmap.org/?mlat=${s.lat.toFixed(4)}&mlon=${s.lon.toFixed(4)}#map=10/${s.lat.toFixed(4)}/${s.lon.toFixed(4)}`;


export default function LightPollutionPage() {
  const { locale } = useI18n();
  const t = LIGHT_POLLUTION_MESSAGES[locale];
  usePageTitle(t.metaTitle);
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const r = useDarkSky(place.lat, place.lon);
  const res = r && r !== 'error' ? r : null;
  const rawCls = res ? nightLightClass(res.here) : null;
  const cls = rawCls ? t.cls(rawCls.label, rawCls) : null;
  const layers = useMemo(
    () => [{ id: 'rl-night', tiles: [tileUrl('{z}', '{y}', '{x}')], attribution: 'NASA Black Marble', maxzoom: 8 }],
    [],
  );
  const markers = useMemo(() => {
    const m: { at: [number, number]; color: string; label: string }[] = [];
    if (res?.rural && res.rural.km >= 3) m.push({ at: [res.rural.lon, res.rural.lat], color: '#ffd23f', label: t.markerRural });
    if (res?.veryDark && res.veryDark.km >= 3)
      m.push({ at: [res.veryDark.lon, res.veryDark.lat], color: '#5fbf7a', label: t.markerVeryDark });
    return m;
  }, [res, t]);

  return (
    <div>
      <PageHeader
        crumbs={t06Crumbs(locale, [{ label: 'Home', to: '/' }, { label: 'Stargazing', to: '/stargazing-forecast' }, { label: 'Light pollution' }], t.crumb)}
        title={t.title}
        lede={t.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby={cls ? 'sum-heading' : undefined} className="mt-8 border-l-4 border-trace bg-surface px-5 py-5" id="sky-summary">
        {/* The answer is a heading; while it loads (and in the prerendered HTML) the status line is not. */}
        {cls ? (
          <h2 id="sum-heading" className="text-2xl">
            {t.summary(cls.label, cls.bortle)}
          </h2>
        ) : (
          <p className="text-2xl" role="status">
            {r === 'error' ? t.readError : t.measuring}
          </p>
        )}
        {cls && <p className="mt-2">{cls.advice}</p>}
        <p className="mt-2 text-sm text-muted">{t.roughNote(placeName)}</p>
      </section>

      <section aria-labelledby="dark-heading" className="mt-10" id="nearest-dark">
        <h2 id="dark-heading" className="text-3xl">
          {t.darkHeading}
        </h2>
        {!res && r !== 'error' && <p className="mt-3 text-muted">{t.searching(placeName)}</p>}
        {r === 'error' && <p className="mt-3">{t.searchError}</p>}
        {res && (
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            {(
              [
                [t.rural[0], t.rural[1], res.rural, '#ffd23f', 'dark-rural'],
                [t.veryDark[0], t.veryDark[1], res.veryDark, '#5fbf7a', 'dark-very'],
              ] as const
            ).map(([title, what, spot, colour, id]) => (
              <div key={id} className="border-t-4 bg-surface px-5 py-4" style={{ borderTopColor: colour }} id={id}>
                <h3 className="font-display text-xl">{title}</h3>
                <p className="text-sm text-muted">{what}</p>
                {spot ? (
                  spot.km < 3 ? (
                    <p className="mt-2 text-lg">{t.already}</p>
                  ) : (
                    <>
                      <p className="mt-2 text-lg">{t.away(spot.km, spot.direction)}</p>
                      <p className="mt-1 text-sm">
                        <a href={mapsLink(spot)} target="_blank" rel="noreferrer">
                          {t.seeSpot}
                          <span className="sr-only">{t.newTab}</span>
                        </a>
                      </p>
                    </>
                  )
                ) : (
                  <p className="mt-2 text-lg">{t.none(res.searchedKm)}</p>
                )}
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 max-w-3xl text-sm text-muted">{t.straightNote}</p>
      </section>

      <div className="mt-8">
        <Suspense fallback={<LoadingBlock label={t.loadingMap} />}>
          <RasterMap
            layers={layers}
            visible="rl-night"
            opacity={1}
            center={[place.lon, place.lat]}
            zoom={6}
            marker={[place.lon, place.lat]}
            extraMarkers={markers}
            className="h-[30rem]"
            ariaLabel={t.mapLabel(placeName, markers.length > 0)}
          />
        </Suspense>
      </div>
      <p className="mt-2 text-sm text-muted">{t.legend(placeName, markers.length > 0)}</p>

      <section aria-labelledby="bortle-heading" className="mt-12">
        <h2 id="bortle-heading" className="text-3xl">
          {t.bortleHeading}
        </h2>
        <p className="mt-2 max-w-3xl text-muted">{t.bortleIntro}</p>
        <div className="mt-4 overflow-x-auto" role="region" aria-label={t.bortleRegion} tabIndex={0}>
          <table className="w-full min-w-[560px] border-collapse text-left text-sm" id="bortle-table">
            <caption className="sr-only">{t.bortleCaption}</caption>
            <thead>
              <tr className="border-b border-border text-muted">
                <th scope="col" className="py-2 pr-3 font-normal">
                  {t.bortleCols.cls}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {t.bortleCols.sky}
                </th>
                <th scope="col" className="py-2 font-normal">
                  {t.bortleCols.see}
                </th>
              </tr>
            </thead>
            <tbody>
              {t.bortle.map((b) => (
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
          {t.tipsHeading}
        </h2>
        <p className="mt-3">{t.tips1}</p>
        <p className="mt-3">
          <Rich text={t.tips2} />
        </p>
        <p className="mt-3 text-sm text-muted">{t.credit}</p>
      </section>
      <T06Faq locale={locale} items={t.faq} />
      <LocaleNote />
    </div>
  );
}

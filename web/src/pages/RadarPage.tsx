import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { inNwsCoverage, ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { WhenVisible } from '../components/WhenVisible';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { parseRadarTimes, pickFrames } from '../lib/batch1';
import { RADAR_BASE } from '../lib/config';
import { bandRate, RADAR_BANDS } from '../lib/radarScale';

const loadRasterMap = () => import('../components/RasterMap');
const RasterMap = lazy(loadRasterMap);
const LAYER = 'conus/conus_bref_qcd';

const wmsUrl = (time: string) =>
  `${RADAR_BASE}/${LAYER.split('/')[0]}/${LAYER.split('/')[1]}/ows?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&FORMAT=image/png&TRANSPARENT=true&LAYERS=${LAYER.split('/')[1]}&CRS=EPSG:3857&STYLES=&WIDTH=256&HEIGHT=256&BBOX={bbox-epsg-3857}&TIME=${encodeURIComponent(time)}`;

export default function RadarPage() {
  usePageTitle('Weather radar near me');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const covered = inNwsCoverage(place.lat, place.lon);
  const [i, setI] = useState<number | null>(null);
  const [playing, setPlaying] = useState(true);
  const q = usePolled(
    useCallback(async (signal: AbortSignal) => {
      let res: Response;
      try {
        res = await fetch(`${RADAR_BASE}/${LAYER.split('/')[0]}/${LAYER.split('/')[1]}/ows?SERVICE=WMS&REQUEST=GetCapabilities&VERSION=1.3.0`, { signal });
      } catch {
        throw new ProviderError('network', 'Could not reach the NOAA radar service.');
      }
      if (!res.ok) throw new ProviderError('http', `The NOAA radar service responded with an error (HTTP ${res.status}).`, res.status);
      return pickFrames(parseRadarTimes(await res.text()), 60, 10);
    }, []),
    5 * 60_000,
    'radar frames',
  );
  const frames = useMemo(() => q.data ?? [], [q.data]);
  const layers = useMemo(() => frames.map((t) => ({ id: `rl-${t}`, tiles: [wmsUrl(t)], attribution: 'Radar: NOAA/NWS' })), [frames]);
  const shown = i === null ? frames.length - 1 : Math.min(i, frames.length - 1);

  // Loop through the frames, pausing on the newest.
  useEffect(() => {
    if (!playing || frames.length < 2) return;
    const id = window.setTimeout(() => setI((v) => ((v ?? frames.length - 1) + 1) % frames.length), shown === frames.length - 1 ? 1800 : 700);
    return () => window.clearTimeout(id);
  }, [playing, frames.length, shown]);

  const clock = (iso: string) => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: place.tz ?? undefined, timeZoneName: 'short' }).format(new Date(iso));
  const center: [number, number] = covered ? [place.lon, place.lat] : [-97, 38.5];

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Radar' }]}
        title="Weather radar near me"
        lede="Live rain, snow and storm radar for the US over the last hour, from the National Weather Service’s nationwide radar mosaic, updated every few minutes."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />
      {!covered && <p className="mt-4 text-muted">This radar covers the lower 48 US states. Showing the whole country.</p>}

      {q.loading && !q.data && <LoadingBlock label="Loading radar…" />}
      {q.error && !q.data && <ErrorState title="Radar is unavailable" message={q.error.message} onRetry={q.refresh} />}

      {frames.length > 0 && (
        <section aria-labelledby="radar-heading" className="mt-6">
          <h2 id="radar-heading" className="sr-only">
            Radar loop
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setPlaying((p) => !p)} className="rounded-lg border border-border px-4 py-2 hover:border-accent" aria-pressed={playing}>
              {playing ? 'Pause' : 'Play'}
            </button>
            <label className="flex flex-1 items-center gap-3 text-sm">
              <span className="sr-only">Radar time</span>
              <input
                type="range"
                min={0}
                max={frames.length - 1}
                value={shown}
                onChange={(e) => {
                  setPlaying(false);
                  setI(Number(e.target.value));
                }}
                className="w-full"
                aria-valuetext={clock(frames[shown]!)}
              />
            </label>
            <span className="min-w-[7rem] text-right font-medium tabular-nums" aria-live="off">
              {clock(frames[shown]!)}
              {shown === frames.length - 1 ? ' (latest)' : ''}
            </span>
          </div>
          <div className="mt-3">
            {/* Just below the fold on phones: mount the map when it scrolls into view (its code loads at idle). */}
            <WhenVisible
              margin="0px"
              prefetch={loadRasterMap}
              placeholder={
                <div role="region" aria-label="Weather radar map, last hour">
                  <LoadingBlock label="Loading the map…" className="h-[28rem]" />
                </div>
              }
            >
              <Suspense fallback={<div className="h-[28rem] rounded-md bg-surface" />}>
                <RasterMap layers={layers} visible={layers[shown]?.id ?? null} center={center} zoom={covered ? 6.5 : 3.4} marker={covered ? [place.lon, place.lat] : null} ariaLabel="Weather radar map, last hour" />
              </Suspense>
            </WhenVisible>
          </div>
          <ul className="mt-3 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-sm" aria-label="Radar colours, light to heavy">
            {RADAR_BANDS.map((b) => (
              <li key={b.colour} className="flex items-center gap-1.5">
                <span className="inline-flex overflow-hidden rounded-sm" aria-hidden="true">
                  {b.swatches.map((c) => (
                    <span key={c} className="inline-block h-3 w-2.5" style={{ background: c }} />
                  ))}
                </span>
                {b.colour}: {b.to === null ? `${b.from}+` : b.to === b.from ? b.from : `${b.from}–${b.to}`} dBZ
              </li>
            ))}
          </ul>
          <p className="mt-1 text-sm">
            <a href="#radar-key">What the colours mean</a>
          </p>
        </section>
      )}

      <section aria-labelledby="radar-key" className="mt-12">
        <h2 id="radar-key" className="text-2xl">
          Radar colours: what they mean
        </h2>
        <p className="mt-3 max-w-prose">
          The colours are reflectivity in dBZ, on the standard National Weather Service scale: each step of 5 dBZ is one shade. The rain rates are rough (they
          assume ordinary raindrops) and are rates while it lasts, not totals.
        </p>
        <div className="mt-4 overflow-x-auto" role="region" tabIndex={0} aria-label="Radar colour key">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <caption className="sr-only">Radar colour key: colour, reflectivity, what it usually means and the rain rate</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="py-2 pr-3">
                  Colour
                </th>
                <th scope="col" className="py-2 pr-3">
                  Reflectivity
                </th>
                <th scope="col" className="py-2 pr-3">
                  What it usually is
                </th>
                <th scope="col" className="py-2">
                  Rain rate
                </th>
              </tr>
            </thead>
            <tbody>
              {RADAR_BANDS.map((b) => (
                <tr key={b.colour} className="border-b border-border align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">
                    <span className="flex items-center gap-2">
                      <span className="inline-flex shrink-0 overflow-hidden rounded-sm border border-border" aria-hidden="true">
                        {b.swatches.map((c) => (
                          <span key={c} className="inline-block h-4 w-3" style={{ background: c }} />
                        ))}
                      </span>
                      {b.colour}
                    </span>
                  </th>
                  <td className="py-2 pr-3 tabular-nums">{b.to === null ? `${b.from} dBZ and over` : b.to === b.from ? `${b.from} dBZ` : `${b.from} to ${b.to} dBZ`}</td>
                  <td className="py-2 pr-3">{b.meaning}</td>
                  <td className="py-2">{bandRate(b)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 max-w-prose text-sm text-muted">
          Rates from the Marshall–Palmer relation that NOAA’s JetStream guide uses for its reflectivity table. Big drops, hail and wet snow make the radar read
          high; dry snow and drizzle make it read low.
        </p>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Reading the radar</h2>
        <p className="mt-3">
          Radar shows how strongly rain, snow or hail reflects the beam (reflectivity). The key above gives each colour. Greens are light rain or snow, yellows and oranges heavier rain, reds very
          heavy rain and storms, and pinks often hail. Light drizzle and snow far from a radar can be missed, and the beam can pick up birds, bugs or dust as faint
          speckles on clear days.
        </p>
        <p className="mt-3">
          For warnings see <Link to="/tornado-warnings">tornadoes and storms</Link>; for the forecast, <Link to="/weather">your weather</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Source: NOAA National Weather Service, MRMS base reflectivity mosaic (quality controlled), via NOAA’s nowCOAST map service.</p>
      </section>
    </div>
  );
}

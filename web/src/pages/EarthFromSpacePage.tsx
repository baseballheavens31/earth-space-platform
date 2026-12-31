import { lazy, Suspense, useEffect, useId, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { GIBS_SATELLITES, gibsTileTemplate, recentImageryDays, type GibsSatellite } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { GIBS_BASE } from '../lib/config';

const ImageryMap = lazy(() => import('../components/ImageryMap'));
/** Earliest day offered for each satellite: kept well inside each layer's archive on NASA GIBS. */
const FIRST_DAY: Record<GibsSatellite, string> = { 'noaa-20': '2020-01-01', 'noaa-21': '2025-01-01' };
const dayLabel = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' }).format(
    new Date(`${iso}T12:00:00Z`),
  );

export default function EarthFromSpacePage() {
  usePageTitle('Earth from space: yesterday’s satellite view of your place');
  const nowMs = useNow(30 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const days = useMemo(() => recentImageryDays(now, 7), [now]);
  const [sp, setSp] = useSearchParams();
  const dateId = useId();
  const [sat, setSat] = useState<GibsSatellite>('noaa-20');
  const asked = sp.get('d') ?? '';
  // Any day from the satellite's first to yesterday; ISO dates compare correctly as text.
  const chosen = /^\d{4}-\d{2}-\d{2}$/.test(asked) && asked >= FIRST_DAY[sat] && asked <= days[0]! ? asked : days[0]!;
  const setDay = (d: string | null) => {
    const next = new URLSearchParams(sp);
    if (d && d !== days[0]) next.set('d', d);
    else next.delete('d');
    setSp(next, { replace: true });
  };

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Earth from space' }]}
        title="Earth from space"
        lede="A true-colour picture of your part of the world, taken by weather satellites yesterday, in the last week or on any day back to 2020. Clouds, snow, smoke, dust, flooding and blooms all show up."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="view-heading" className="mt-10">
        <h2 id="view-heading" className="text-3xl">
          {mounted ? `${place.name} on ${dayLabel(chosen)}${days.includes(chosen) ? '' : `, ${chosen.slice(0, 4)}`}` : 'Your place from space'}
        </h2>
        <div className="mt-4 flex flex-wrap items-end gap-6">
          <fieldset>
            <legend className="text-sm text-muted">Day (UTC)</legend>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {days.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={d === chosen}
                  onClick={() => setDay(d)}
                  className={`rounded-md border px-2.5 py-1.5 text-sm ${d === chosen ? 'border-trace bg-surface-2 font-medium' : 'border-border'}`}
                >
                  {dayLabel(d)}
                </button>
              ))}
            </div>
          </fieldset>
          <label htmlFor={dateId} className="text-sm">
            <span className="block text-muted">Or any date (UTC)</span>
            <input
              id={dateId}
              type="date"
              min={FIRST_DAY[sat]}
              max={days[0]}
              value={mounted ? chosen : ''}
              onChange={(e) => setDay(e.target.value || null)}
              className="mt-1 rounded-md border border-border bg-surface px-2 py-1.5"
            />
          </label>
          <label className="text-sm">
            <span className="block text-muted">Satellite</span>
            <select
              value={sat}
              onChange={(e) => setSat(e.target.value as GibsSatellite)}
              className="mt-1 rounded-md border border-border bg-surface px-2 py-1.5"
            >
              {Object.entries(GIBS_SATELLITES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-4">
          {mounted ? (
            <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
              <ImageryMap
                tiles={gibsTileTemplate(sat, chosen, GIBS_BASE)}
                lat={place.lat}
                lon={place.lon}
                ariaLabel={`Satellite image around ${place.name} on ${dayLabel(chosen)}, with ${place.name} circled in red. Zoom and pan with the controls.`}
              />
            </Suspense>
          ) : (
            <div className="h-[28rem] rounded-md border border-border" />
          )}
        </div>
        <p className="mt-3 max-w-3xl text-sm text-muted">
          Each picture is stitched from passes of the VIIRS instrument on {GIBS_SATELLITES[sat].label}, which crosses most places once a day
          around {GIBS_SATELLITES[sat].passLocal} local time. Black wedges near the equator are gaps between orbits; try the other satellite
          or another day. Sharpest at about 375 metres per pixel, enough for weather systems, coastlines and large fire scars, not
          buildings.
        </p>
      </section>

      <section aria-labelledby="read-heading" className="mt-16">
        <h2 id="read-heading" className="text-3xl">
          What you are looking at
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Clouds or snow?</dt>
            <dd className="mt-1 text-muted">
              Both are white. Snow stays put from day to day and follows valleys and mountains; clouds move and cast shadows.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Smoke and dust</dt>
            <dd className="mt-1 text-muted">
              Wildfire smoke shows as grey-brown haze streaming downwind of a fire; desert dust is tan. Compare with{' '}
              <Link to="/events">natural events</Link>.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Water colour</dt>
            <dd className="mt-1 text-muted">
              Brown plumes off river mouths are sediment after heavy rain; green swirls in lakes and seas can be algae blooms.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Why not today?</dt>
            <dd className="mt-1 text-muted">
              Satellites cover the planet strip by strip through the day, so the newest complete picture is usually yesterday's.
            </dd>
          </div>
        </dl>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Imagery from{' '}
        <a href="https://earthdata.nasa.gov/gibs" target="_blank" rel="noreferrer">
          NASA's Global Imagery Browse Services (GIBS)
        </a>
        , part of NASA's Earth Science Data and Information System, loaded directly from NASA in your browser.
      </p>
    </div>
  );
}

import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { inNwsCoverage } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { callRpc } from '../lib/cache';

type Zone = { zip: string; zone: string; trange: string; km?: number };
const ZONE_COLORS: Record<string, string> = {
  '1': '#d6d6ff', '2': '#a8a8ff', '3': '#c97ef0', '4': '#7a6ff0', '5': '#4fa3e8', '6': '#43c9b0', '7': '#68c25a', '8': '#c8d84a', '9': '#f2c94c', '10': '#f2994a', '11': '#eb5757', '12': '#d63a5a', '13': '#b02a5e',
};
const zoneNum = (z: string) => z.replace(/[ab]$/, '');
const celsius = (r: string) =>
  r
    .split(' to ')
    .map((n) => Math.round(((Number(n) - 32) * 5) / 9))
    .join(' to ');

export default function HardinessZonePage() {
  usePageTitle('Plant hardiness zone');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [zipInput, setZipInput] = useState('');
  const [zip, setZip] = useState<string | null>(null);
  const covered = inNwsCoverage(place.lat, place.lon);
  const q = usePolled(
    useCallback(
      async (signal: AbortSignal) => {
        if (zip) return (await callRpc<Zone[]>('hardiness_for_zip', { p_zip: zip }, signal))[0] ?? null;
        if (!covered) return null;
        return (await callRpc<Zone[]>('hardiness_at', { p_lat: place.lat, p_lon: place.lon }, signal))[0] ?? null;
      },
      [zip, place.lat, place.lon, covered],
    ),
    7 * 86_400_000,
    'hardiness zone',
    `${zip ?? ''}|${place.lat},${place.lon}`,
  );
  const z = q.data;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Climate', to: '/climate' }, { label: 'Hardiness zone' }]}
        title="What is my plant hardiness zone?"
        lede="Your USDA plant hardiness zone from the official 2023 map, by place or ZIP code: the coldest winter night to expect, which decides which perennials, shrubs and trees will survive."
      />
      <PlacePicker
        place={place}
        setPlace={(p) => {
          setZip(null);
          setPlace(p);
        }}
        now={now}
      />
      <form
        className="mt-4 flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const v = zipInput.trim();
          if (/^\d{5}$/.test(v)) setZip(v);
        }}
      >
        <label className="flex flex-col text-sm">
          <span className="text-muted">Or enter a US ZIP code</span>
          <input value={zipInput} onChange={(e) => setZipInput(e.target.value)} inputMode="numeric" pattern="\d{5}" maxLength={5} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
        </label>
        <button type="submit" className="rounded-lg border border-border px-4 py-2 hover:border-accent">
          Look up
        </button>
      </form>

      {!zip && !covered && <p className="mt-8 text-muted">The USDA map covers the US and Puerto Rico. Choose a US place or enter a ZIP code.</p>}
      {q.loading && !q.data && (zip || covered) && <LoadingBlock label="Looking up your zone…" />}
      {q.error && !q.data && <ErrorState title="Hardiness zones are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && q.data === null && (zip || covered) && <p className="mt-8 text-muted">{zip ? `No zone found for ZIP code ${zip}.` : 'No ZIP code area found near this place.'}</p>}

      {z && (
        <section aria-labelledby="zone-heading" className="mt-8 border-l-8 bg-surface px-5 py-5" style={{ borderColor: ZONE_COLORS[zoneNum(z.zone)] ?? '#888888' }}>
          <h2 id="zone-heading" className="text-sm font-medium text-muted">
            {zip ? `ZIP code ${z.zip}` : `${place.name} (ZIP code ${z.zip})`}
          </h2>
          <p className="mt-1 font-display text-5xl">Zone {z.zone}</p>
          <p className="mt-2 text-lg">
            Coldest winter night, on average: {z.trange}°F ({celsius(z.trange)}°C)
          </p>
          <p className="mt-2 max-w-prose">
            Plants labelled hardy to zone {zoneNum(z.zone)} or lower (colder) should survive a typical winter here. Zone {zoneNum(z.zone)}
            {z.zone.endsWith('a') ? 'a is the colder half' : z.zone.endsWith('b') ? 'b is the warmer half' : ''} of the zone.
          </p>
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What the zone means</h2>
        <p className="mt-3">
          Each zone is a 10°F band of the average coldest night of the year, measured over 1991 to 2020, split into a colder “a” and warmer “b” half of 5°F
          each. Zone 1 (below −50°F) is interior Alaska; zone 13 (above 60°F) is parts of Puerto Rico and Hawaii. The 2023 map moved about half the country
          half a zone warmer than the 2012 map.
        </p>
        <p className="mt-3">
          The zone says what survives winter, not when to plant: for that see your <Link to="/frost-dates">frost dates</Link>. Heat, rain and soil matter too.
        </p>
        <p className="mt-3 text-sm text-muted">
          Source: 2023 USDA Plant Hardiness Zone Map, USDA Agricultural Research Service and the PRISM Climate Group, Oregon State University. A place uses the
          zone of its nearest ZIP code; zones can vary within a ZIP code in hilly areas.
        </p>
      </section>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { inNwsCoverage } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { callRpc } from '../lib/cache';
import { cToF, meanAnnualExtremeMin, plantsFor, ZONE_TABLE, zoneFromF, zoneNumber } from '../lib/hardinessZones';
import { loadSeries } from './FrostDatesGlobalPage';

function ZoneScale({ zone }: { zone: string }) {
  return (
    <div className="mt-5">
      <ol className="flex list-none gap-px p-0" aria-label={`Hardiness zone scale from 1a to 13b, with zone ${zone} marked`}>
        {ZONE_TABLE.map((z) => (
          <li
            key={z.zone}
            className={`h-6 flex-1 ${z.zone === zone ? 'ring-2 ring-[#0a1020] ring-offset-1' : ''}`}
            style={{ background: ZONE_COLORS[String(zoneNumber(z.zone))] ?? '#888' }}
            title={`Zone ${z.zone}: ${z.loF} to ${z.hiF}°F`}
          >
            <span className="sr-only">
              Zone {z.zone}: {z.loF} to {z.hiF}°F{z.zone === zone ? ' (yours)' : ''}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-1 flex justify-between text-xs text-muted" aria-hidden="true">
        <span>1a · −60°F</span>
        <span>7a · 0°F</span>
        <span>13b · 70°F</span>
      </div>
    </div>
  );
}

function PlantList({ zone }: { zone: string }) {
  const p = plantsFor(zone);
  return (
    <section aria-labelledby="plants-heading" className="mt-10 max-w-4xl">
      <h2 id="plants-heading" className="text-2xl">
        What grows in zone {zoneNumber(zone)}
      </h2>
      <p className="mt-1 text-sm text-muted">General nursery ranges for common plants; varieties differ, so check the label.</p>
      <div className="mt-4 grid gap-6 sm:grid-cols-3">
        <div>
          <h3 className="font-medium">Usually thrives</h3>
          <ul className="mt-2 list-none space-y-1 p-0 text-sm" id="plants-good">
            {p.good.map((x) => (
              <li key={x.name}>
                {x.name}{' '}
                <span className="text-muted">
                  · {x.kind.toLowerCase()}, zones {x.min}–{x.max}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-medium">Too cold here (needs shelter or a pot)</h3>
          <ul className="mt-2 list-none space-y-1 p-0 text-sm" id="plants-cold">
            {p.tooCold.length === 0 && <li className="text-muted">None on this list.</li>}
            {p.tooCold.map((x) => (
              <li key={x.name}>
                {x.name} <span className="text-muted">· from zone {x.min}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-medium">Winters too mild</h3>
          <ul className="mt-2 list-none space-y-1 p-0 text-sm" id="plants-warm">
            {p.tooWarm.length === 0 && <li className="text-muted">None on this list.</li>}
            {p.tooWarm.map((x) => (
              <li key={x.name}>
                {x.name} <span className="text-muted">· up to zone {x.max}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted">
        “Winters too mild” mostly means not enough winter chill for flowers or fruit, or summers too hot; such plants can still grow, but
        often poorly.
      </p>
    </section>
  );
}

type Zone = { zip: string; zone: string; trange: string; km?: number };
const ZONE_COLORS: Record<string, string> = {
  '1': '#d6d6ff',
  '2': '#a8a8ff',
  '3': '#c97ef0',
  '4': '#7a6ff0',
  '5': '#4fa3e8',
  '6': '#43c9b0',
  '7': '#68c25a',
  '8': '#c8d84a',
  '9': '#f2c94c',
  '10': '#f2994a',
  '11': '#eb5757',
  '12': '#d63a5a',
  '13': '#b02a5e',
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
  const [est, setEst] = useState<{ zone: string; f: number; years: number } | null | 'loading' | 'error'>(null);
  useEffect(() => {
    if (zip || covered) {
      setEst(null);
      return;
    }
    let live = true;
    setEst('loading');
    loadSeries(place.lat, place.lon)
      .then((sr) => {
        const m = meanAnnualExtremeMin(sr.dates, sr.tmin);
        if (live) setEst(m ? { zone: zoneFromF(cToF(m.c)), f: cToF(m.c), years: m.years } : 'error');
      })
      .catch(() => live && setEst('error'));
    return () => {
      live = false;
    };
  }, [zip, covered, place.lat, place.lon]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Climate', to: '/climate' }, { label: 'Hardiness zone' }]}
        title="What is my plant hardiness zone?"
        lede="Your USDA plant hardiness zone from the official 2023 map, by place or ZIP code, or estimated for anywhere in the world: the coldest winter night to expect, and which common plants will survive it."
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
          <input
            value={zipInput}
            onChange={(e) => setZipInput(e.target.value)}
            inputMode="numeric"
            pattern="\d{5}"
            maxLength={5}
            className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2"
          />
        </label>
        <button type="submit" className="rounded-lg border border-border px-4 py-2 hover:border-accent">
          Look up
        </button>
      </form>

      {!zip && !covered && (
        <>
          <p className="mt-8 max-w-3xl text-muted">
            The USDA map covers the US and Puerto Rico. For {place.name}, the zone is estimated the same way from 30 years of reanalysis
            data (ERA5 via Open-Meteo).
          </p>
          {est === 'loading' && <LoadingBlock label="Working out the zone from 30 years of winters…" />}
          {est === 'error' && <p className="mt-4 text-muted">The climate record for this place could not be loaded. Try again later.</p>}
          {est && typeof est === 'object' && (
            <>
              <section
                aria-labelledby="est-heading"
                className="mt-6 border-l-8 bg-surface px-5 py-5"
                style={{ borderColor: ZONE_COLORS[String(zoneNumber(est.zone))] ?? '#888888' }}
              >
                <h2 id="est-heading" className="text-sm font-medium text-muted">
                  {place.name}, estimated from {est.years} winters
                </h2>
                <p className="mt-1 font-display text-5xl">Zone {est.zone}</p>
                <p className="mt-2 text-lg">
                  Coldest night of the year, on average: about {Math.round(est.f)}°F ({Math.round(((est.f - 32) * 5) / 9)}°C)
                </p>
                <p className="mt-2 max-w-prose text-sm">
                  Reanalysis averages over a few kilometres, so it can miss the coldest hollows and the mildest town centres: treat this as
                  half a zone either way. Plant labels in Europe and Australia often use the same USDA zones.
                </p>
                <ZoneScale zone={est.zone} />
              </section>
              <PlantList zone={est.zone} />
            </>
          )}
        </>
      )}
      {q.loading && !q.data && (zip || covered) && <LoadingBlock label="Looking up your zone…" />}
      {q.error && !q.data && <ErrorState title="Hardiness zones are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && q.data === null && (zip || covered) && (
        <p className="mt-8 text-muted">{zip ? `No zone found for ZIP code ${zip}.` : 'No ZIP code area found near this place.'}</p>
      )}

      {z && (
        <section
          aria-labelledby="zone-heading"
          className="mt-8 border-l-8 bg-surface px-5 py-5"
          style={{ borderColor: ZONE_COLORS[zoneNum(z.zone)] ?? '#888888' }}
        >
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
          <ZoneScale zone={z.zone} />
        </section>
      )}
      {z && <PlantList zone={z.zone} />}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What the zone means</h2>
        <p className="mt-3">
          Each zone is a 10°F band of the average coldest night of the year, measured over 1991 to 2020, split into a colder “a” and warmer
          “b” half of 5°F each. Zone 1 (below −50°F) is interior Alaska; zone 13 (above 60°F) is parts of Puerto Rico and Hawaii. The 2023
          map moved about half the country half a zone warmer than the 2012 map.
        </p>
        <p className="mt-3">
          The zone says what survives winter, not when to plant: for that see your <Link to="/frost-dates">frost dates</Link>. Heat, rain
          and soil matter too.
        </p>
        <p className="mt-3 text-sm text-muted">
          Source: 2023 USDA Plant Hardiness Zone Map, USDA Agricultural Research Service and the PRISM Climate Group, Oregon State
          University. A place uses the zone of its nearest ZIP code; zones can vary within a ZIP code in hilly areas.
        </p>
      </section>
    </div>
  );
}

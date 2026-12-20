import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AU_KM, lightSeconds, parseSpacecraft, spacecraftAt } from '@esi/core';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';

/** Hand-written notes; keep to facts that won't go stale. */
const NOTES: Record<string, { blurb: string; launched: number; color: string; prediction?: boolean }> = {
  'Voyager 1': { launched: 1977, color: '#e4572e', blurb: 'The farthest object people have made. Flew past Jupiter and Saturn, and left the heliosphere for interstellar space in 2012.' },
  'Voyager 2': { launched: 1977, color: '#f28c28', blurb: 'The only spacecraft to visit Uranus and Neptune. Crossed into interstellar space in 2018.' },
  'Pioneer 10': { launched: 1972, color: '#8a94a6', prediction: true, blurb: 'First to cross the asteroid belt and fly past Jupiter. Its last signal reached Earth in 2003; this is where it should be now.' },
  'Pioneer 11': { launched: 1973, color: '#8a94a6', prediction: true, blurb: 'First to fly past Saturn, in 1979. Contact ended in 1995; this is where it should be now.' },
  'New Horizons': { launched: 2006, color: '#7c3aed', blurb: 'Flew past Pluto in 2015 and the Kuiper Belt object Arrokoth in 2019, and is still heading out.' },
  Juno: { launched: 2011, color: '#c8a46e', blurb: 'In orbit around Jupiter since 2016, studying its storms, interior and moons.' },
  Lucy: { launched: 2021, color: '#2a9d8f', blurb: 'On a tour of asteroids, including the Trojans that share Jupiter’s orbit around the Sun.' },
  'Europa Clipper': { launched: 2024, color: '#3a86ff', blurb: 'On its way to Jupiter to study the icy moon Europa and the ocean under its crust.' },
  Juice: { launched: 2023, color: '#5aa9e6', blurb: 'European mission on its way to Jupiter’s icy moons Ganymede, Callisto and Europa.' },
  Psyche: { launched: 2023, color: '#b5838d', blurb: 'On its way to Psyche, an asteroid that may be the exposed metal core of a broken planet.' },
  'OSIRIS-APEX': { launched: 2016, color: '#6d597a', blurb: 'As OSIRIS-REx it brought a sample of asteroid Bennu to Earth in 2023; now heading for asteroid Apophis.' },
  Hera: { launched: 2024, color: '#457b9d', blurb: 'European mission to the asteroid pair Didymos and Dimorphos, which NASA’s DART spacecraft hit in 2022.' },
  BepiColombo: { launched: 2018, color: '#e9c46a', blurb: 'European and Japanese mission to Mercury, the planet closest to the Sun.' },
  'Solar Orbiter': { launched: 2020, color: '#f4a261', blurb: 'Loops around the Sun, tilting its orbit to take the first pictures of the Sun’s poles.' },
  'Parker Solar Probe': { launched: 2018, color: '#d7263d', blurb: 'Dives through the Sun’s outer atmosphere; at its closest it is the fastest object people have made.' },
  'James Webb Space Telescope': { launched: 2021, color: '#2b9348', blurb: 'The largest space telescope, orbiting the Sun near a balance point about 1.5 million km beyond the Moon’s orbit.' },
};
const MI_PER_KM = 0.621371;

function duration(sec: number): string {
  if (sec < 60) return `${sec.toFixed(1)} seconds`;
  if (sec < 3600) return `${Math.round(sec / 60)} minutes`;
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  return `${h} hour${h === 1 ? '' : 's'} ${m} min`;
}

export default function SpacecraftPage() {
  usePageTitle('Where are Voyager 1 and 2 now?');
  const now = useNow(1000);
  const [miles, setMiles] = useState(false);
  const data = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const c = await fetchCached('jpl-spacecraft', signal);
      return { craft: parseSpacecraft(c.body), fetchedAt: c.fetchedAt };
    }, []),
    6 * 3_600_000,
    'spacecraft distances',
  );

  const rows = useMemo(
    () =>
      (data.data?.craft ?? [])
        .map((c) => ({ c, at: spacecraftAt(c, now), note: NOTES[c.name] }))
        .sort((a, b) => b.at.earthAu - a.at.earthAu),
    [data.data, now],
  );
  const dist = (au: number) => {
    const km = au * AU_KM;
    const v = miles ? km * MI_PER_KM : km;
    return `${Math.round(v).toLocaleString('en-US')} ${miles ? 'miles' : 'km'}`;
  };
  const speed = (kms: number) => (miles ? `${Math.round(Math.abs(kms) * MI_PER_KM * 3600).toLocaleString('en-US')} mph` : `${Math.abs(kms).toFixed(1)} km/s`);
  const v1 = rows.find((r) => r.c.name === 'Voyager 1');
  const maxLog = Math.log10(Math.max(200, ...rows.map((r) => r.at.earthAu)));
  const minLog = -2.5;
  const pos = (au: number) => ((Math.log10(Math.max(au, 10 ** minLog)) - minLog) / (maxLog - minLog)) * 100;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Planets', to: '/planets' }, { label: 'Spacecraft' }]}
        title="Where are Voyager 1 and 2 now?"
        lede="Live distances of Voyager, New Horizons, Webb and 13 more spacecraft from Earth and the Sun, worked out from NASA JPL’s trajectories, with how long their signals take to reach us."
      />

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Units">
        {[false, true].map((m) => (
          <button
            key={String(m)}
            type="button"
            aria-pressed={miles === m}
            onClick={() => setMiles(m)}
            className={`rounded-full border px-4 py-1.5 text-sm ${miles === m ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
          >
            {m ? 'Miles' : 'Kilometres'}
          </button>
        ))}
      </div>

      {data.loading && !data.data && <LoadingBlock label="Loading spacecraft positions…" />}
      {data.error && !data.data && <ErrorState title="Spacecraft distances are unavailable" message={data.error.message} onRetry={data.refresh} />}

      {v1 && (
        <section aria-labelledby="v1-heading" className="mt-8 border-l-4 bg-surface px-5 py-5" style={{ borderColor: NOTES['Voyager 1']!.color }}>
          <h2 id="v1-heading" className="text-sm font-medium text-muted">
            Voyager 1 is now
          </h2>
          <p className="mt-1 font-display text-3xl tabular-nums sm:text-4xl">{dist(v1.at.earthAu)}</p>
          <p className="mt-1 text-muted">from Earth, {v1.at.earthAu.toFixed(2)} times as far as the Sun</p>
          <p className="mt-3 max-w-prose">
            A radio signal from it takes {duration(lightSeconds(v1.at.earthAu))} to reach us. It moves away from the Sun at {speed(v1.at.sunKmS)}; its distance from Earth
            changes faster or slower through the year as Earth circles the Sun.
          </p>
        </section>
      )}

      {rows.length > 0 && (
        <>
          <section aria-labelledby="scale-heading" className="mt-12">
            <h2 id="scale-heading" className="font-display text-2xl">
              How far, on one scale
            </h2>
            <p className="mt-2 max-w-prose text-sm text-muted">
              Distance from Earth on a logarithmic scale: each step along the line is ten times farther than the last. Planets are marked for comparison at their
              average distance from the Sun.
            </p>
            <div className="relative mt-6 h-[22rem] overflow-hidden">
              <div className="absolute left-0 right-0 top-6 border-t border-border" aria-hidden="true" />
              {[
                ['Moon', 0.00257],
                ['Mars', 1.52],
                ['Jupiter', 5.2],
                ['Saturn', 9.5],
                ['Neptune', 30.1],
              ].map(([n, au]) => {
                const x = pos(au as number);
                // Keep edge labels inside the box.
                const shift = x < 5 ? 'translate-x-0' : x > 95 ? '-translate-x-full' : '-translate-x-1/2';
                return (
                  <span key={n} className={`absolute top-0 text-xs text-muted ${shift}`} style={{ left: `${Math.max(0, x)}%` }}>
                    {n}
                  </span>
                );
              })}
              <ul className="absolute inset-x-0 top-9 bottom-0 list-none p-0">
                {[...rows].reverse().map((r, i) => {
                  const left = pos(r.at.earthAu);
                  const right = left > 60;
                  return (
                    <li key={r.c.id} className="absolute flex items-center gap-1.5 whitespace-nowrap text-xs" style={{ top: `${i * 1.25}rem`, ...(right ? { right: `${100 - left}%`, flexDirection: 'row-reverse' } : { left: `${left}%` }) }}>
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: r.note?.color ?? '#8a94a6' }} aria-hidden="true" />
                      {r.c.name}
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          <section aria-labelledby="list-heading" className="mt-12">
            <h2 id="list-heading" className="font-display text-2xl">
              Every spacecraft, farthest first
            </h2>
            <ul className="mt-6 grid list-none gap-x-10 gap-y-8 p-0 md:grid-cols-2">
              {rows.map(({ c, at, note }) => (
                <li key={c.id} className="border-t-4 pt-3" style={{ borderColor: note?.color ?? '#8a94a6' }}>
                  <h3 className="font-display text-xl">{c.name}</h3>
                  {note && (
                    <p className="mt-1 text-sm text-muted">
                      Launched {note.launched}. {note.blurb}
                    </p>
                  )}
                  <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                    <dt className="text-muted">From Earth</dt>
                    <dd className="tabular-nums">{dist(at.earthAu)}</dd>
                    <dt className="text-muted">From the Sun</dt>
                    <dd className="tabular-nums">
                      {dist(at.sunAu)} ({at.sunAu.toFixed(at.sunAu < 10 ? 2 : 1)} au)
                    </dd>
                    <dt className="text-muted">Signal time</dt>
                    <dd>{duration(lightSeconds(at.earthAu))} one way</dd>
                    <dt className="text-muted">Relative to the Sun</dt>
                    <dd>
                      {Math.abs(at.sunKmS) < 0.05 ? 'Holding its distance' : `${at.sunKmS > 0 ? 'Moving away' : 'Moving closer'} at ${speed(at.sunKmS)}`}
                    </dd>
                  </dl>
                  {note?.prediction && <p className="mt-2 text-xs text-muted">No longer in contact: position is JPL’s prediction.</p>}
                </li>
              ))}
            </ul>
          </section>
          {data.data && <div className="mt-8"><DataFreshness fetchedAt={data.data.fetchedAt} generatedAt={null} sourceName="NASA JPL Horizons (copied daily)" copyStaleAfterMinutes={36 * 60} refreshing={data.refreshing} onRefresh={data.refresh} /></div>}
        </>
      )}

      <section aria-labelledby="about-heading" className="mt-14 max-w-prose">
        <h2 id="about-heading" className="font-display text-2xl">
          About these numbers
        </h2>
        <p className="mt-3">
          Positions come from NASA JPL’s Horizons system, which holds the reconstructed and planned paths of each spacecraft. We copy them once a day and fill in
          between, so the counters move as the spacecraft do. An au (astronomical unit) is the average distance from Earth to the Sun, about 150 million km or 93
          million miles.
        </p>
        <p className="mt-3">
          The distance from Earth to Voyager 1 rises and falls a little through the year: for part of the year Earth moves toward it faster than Voyager moves away.
          See where the planets are on the <Link to="/planets">planets page</Link>, or the <Link to="/sky-chart">star chart</Link> for what’s in your sky tonight.
        </p>
      </section>
    </div>
  );
}

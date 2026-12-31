import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { moonState } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { compass8, darkWindow, gear, placeObjects, type DeepSky } from '../lib/batch5';
import catalog from '../data/messier.json';

const OBJECTS = (catalog as { objects: DeepSky[] }).objects;
const GEARS = ['All', 'Eyes in a dark sky', 'Binoculars', 'Small telescope', 'Telescope'] as const;

export default function DeepSkyTonightPage() {
  usePageTitle('Deep-sky objects to see tonight: Messier list for your sky');
  const nowMs = useNow(30 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [filter, setFilter] = useState<(typeof GEARS)[number]>('All');
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dayKey = Math.floor(nowMs / 3_600_000);
  const result = useMemo(() => {
    if (!mounted) return null;
    // Start the search at local noon today, so "tonight" means the coming night even after midnight.
    const from = new Date(dayKey * 3_600_000 - 12 * 3_600_000);
    const w = darkWindow(place.lat, place.lon, from);
    if (!w) return { w: null, list: [] };
    const list = placeObjects(OBJECTS, place.lat, place.lon, w).filter((p) => p.bestAlt >= 20).sort((a, b) => (a.obj.mag ?? 99) - (b.obj.mag ?? 99));
    return { w, list };
  }, [mounted, place.lat, place.lon, dayKey]);
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: place.tz ?? undefined }).format(d);
  const moon = result?.w ? moonState(new Date((result.w.start.getTime() + result.w.end.getTime()) / 2)) : null;
  const shown = (result?.list ?? []).filter((p) => filter === 'All' || gear(p.obj.mag) === filter);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Tonight’s sky', to: '/night-sky' }, { label: 'Deep-sky objects tonight' }]}
        title="Deep-sky objects to see tonight"
        lede="Which of the 110 Messier objects (galaxies, star clusters and nebulae) climb high in your dark sky tonight, when each is best placed, where to look and whether you need binoculars or a telescope."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {result && !result.w && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">The sky never gets fully dark in {place.name} tonight, so faint objects will be hard to see. Try again later in the season.</p>
      )}

      {result?.w && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {result.list.length} of 110 are well placed tonight
            </h2>
            <p className="mt-2">
              Full darkness from {fmt(result.w.start)} to {fmt(result.w.end)}.{' '}
              {moon && moon.illuminatedFraction > 0.5 ? `The Moon is ${Math.round(moon.illuminatedFraction * 100)}% lit, so faint galaxies and nebulae will be washed out; clusters still show well.` : moon ? `The Moon is ${Math.round(moon.illuminatedFraction * 100)}% lit: a good night for faint objects.` : ''}
            </p>
          </section>

          <div role="group" aria-label="Show objects for" className="mt-8 flex flex-wrap gap-2">
            {GEARS.map((g) => (
              <button key={g} type="button" aria-pressed={filter === g} onClick={() => setFilter(g)} className={`rounded-lg border px-3 py-1.5 ${filter === g ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
                {g}
              </button>
            ))}
          </div>

          <div className="mt-4 overflow-x-auto" role="region" aria-label="Objects tonight, scrolls sideways on small screens" tabIndex={0}>
            <table className="w-full min-w-[42rem] text-left">
              <caption className="sr-only">Messier objects above 20 degrees tonight, brightest first</caption>
              <thead className="text-sm text-muted">
                <tr>
                  <th scope="col" className="py-2 pr-3 font-medium">Object</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Type</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Brightness</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Best seen</th>
                  <th scope="col" className="py-2 font-medium">You need</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((p) => (
                  <tr key={p.obj.m} className="border-t border-border">
                    <th scope="row" className="py-2 pr-3 font-normal">
                      <span className="font-medium">M{p.obj.m}</span>
                      {p.obj.name ? ` ${p.obj.name}` : ''}
                      <span className="block text-sm text-muted">{p.obj.ngc?.replace(/^(NGC|IC)0*/, '$1 ') ?? ''}{p.obj.const ? ` in ${p.obj.const}` : ''}</span>
                    </th>
                    <td className="py-2 pr-3">{p.obj.type}</td>
                    <td className="py-2 pr-3 tabular-nums">{p.obj.mag !== null ? `mag ${p.obj.mag.toFixed(1)}` : '—'}</td>
                    <td className="py-2 pr-3">{fmt(p.bestTime)}, {Math.round(p.bestAlt)}° up in the {compass8(p.bestAz)}</td>
                    <td className="py-2">{gear(p.obj.mag)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {shown.length === 0 && <p className="mt-3">None in this group tonight.</p>}
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Tips for finding them</h2>
        <p className="mt-3">
          Brightness is in magnitudes: smaller numbers are brighter, and each step is about 2.5 times fainter. Under a dark country sky your eyes reach about
          magnitude 6; in a city, perhaps 3 or 4. Big objects like the Andromeda Galaxy spread their light out, so they look fainter than their magnitude suggests.
        </p>
        <p className="mt-3">
          Give your eyes 20 minutes to adjust, use a red light, and look slightly to one side of a faint object: the edge of your vision is more sensitive. Charles
          Messier made this list in the 1700s of fuzzy things that were not comets, which is why it is full of the sky’s best sights.
        </p>
        <p className="mt-3">
          For a full map of tonight’s sky see the <Link to="/sky-chart">star chart</Link>, and for clouds and moonlight the <Link to="/stargazing-forecast">stargazing forecast</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Catalogue: OpenNGC by Mattia Verga (CC BY-SA 4.0). M102 is disputed; we use NGC 5866. Positions computed in your browser; “best seen” is the highest point during full darkness.</p>
      </section>
    </div>
  );
}

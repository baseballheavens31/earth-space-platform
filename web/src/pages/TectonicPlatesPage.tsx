import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import type { ShapeFeature } from '../components/ShapesMap';
import { LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { CLASS_INFO, drawableRing, MOTION_COLORS, nearestBoundary, plateAt, plateName, type BoundaryClass, type PlatesData } from '../lib/plates';

const ShapesMap = lazy(() => import('../components/ShapesMap'));
// Soft, distinct fills so neighbouring plates read apart without competing with the boundary colours.
const FILLS = ['#c9d6ea', '#d8e2c5', '#eadbc8', '#d6cfe6', '#cfe3e0', '#ead1d6', '#e6e2bf'];
const cmYear = (mm: number) => `${(mm / 10).toFixed(1)} cm (${(mm / 25.4).toFixed(1)} in) a year`;

export default function TectonicPlatesPage() {
  usePageTitle('Tectonic plates map');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [data, setData] = useState<PlatesData | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  // About 90 kB compressed, so it loads only on this page.
  useEffect(() => {
    let live = true;
    void import('../data/plates.json').then((m) => live && setData(m.default as unknown as PlatesData));
    return () => {
      live = false;
    };
  }, []);

  const here = useMemo(() => (data ? { plate: plateAt(data, place.lat, place.lon), near: nearestBoundary(data, place.lat, place.lon) } : null), [data, place.lat, place.lon]);
  const areas: ShapeFeature[] = useMemo(
    () =>
      data?.plates.map((p, i) => ({
        type: 'Feature' as const,
        properties: { fill: FILLS[i % FILLS.length], stroke: '#6b7280', pick: `plate:${p.code}` },
        geometry: { type: 'MultiPolygon', coordinates: p.rings.map((r) => [drawableRing(r)]) },
      })) ?? [],
    [data],
  );
  const lines: ShapeFeature[] = useMemo(
    () =>
      data?.bounds.map((b, i) => ({
        type: 'Feature' as const,
        properties: { stroke: MOTION_COLORS[CLASS_INFO[b.cls].motion], width: b.cls === 'SUB' ? 3 : 2, pick: `b:${i}` },
        geometry: { type: 'LineString', coordinates: b.pts },
      })) ?? [],
    [data],
  );
  const fastest = useMemo(() => {
    if (!data) return [];
    const best = new Map<string, (typeof data.bounds)[number]>();
    for (const b of data.bounds) {
      const k = [...b.pair.split('-')].sort().join('-') + b.cls;
      if (!best.has(k) || best.get(k)!.mm < b.mm) best.set(k, b);
    }
    return [...best.values()].sort((a, b) => b.mm - a.mm).slice(0, 10);
  }, [data]);
  const pickedInfo = useMemo(() => {
    if (!data || !picked) return null;
    if (picked.startsWith('plate:')) {
      const code = picked.slice(6);
      return { title: `${plateName(data, code)} plate`, text: 'Tap a coloured boundary line to see how this plate meets its neighbour.' };
    }
    const b = data.bounds[Number(picked.slice(2))];
    if (!b) return null;
    const [a, c] = b.pair.split('-');
    return { title: `${CLASS_INFO[b.cls].name}: ${plateName(data, a!)} and ${plateName(data, c!)}`, text: `${CLASS_INFO[b.cls].text} Here the plates move about ${cmYear(b.mm)} relative to each other.` };
  }, [data, picked]);
  const pairNames = (pair: string) => pair.split('-').map((c) => plateName(data!, c)).join(' and ');

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Earthquakes', to: '/earthquakes' }, { label: 'Tectonic plates' }]}
        title="Tectonic plates map"
        lede="All 52 of Earth’s plates in Peter Bird’s PB2002 model, where they meet, whether they are pulling apart, pushing together or sliding past, and how fast. Find the plate under your feet."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!data && <LoadingBlock label="Loading the plate map…" />}

      {data && here && (
        <>
          <section aria-labelledby="here-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="here-heading" className="text-sm font-medium text-muted">
              Under {place.name}
            </h2>
            <p className="mt-1 font-display text-3xl">{here.plate ? `The ${here.plate.name} plate` : 'Plate not found'}</p>
            {here.near && (
              <p className="mt-2 max-w-prose">
                The nearest plate boundary is about {Math.round(here.near.km * 0.621).toLocaleString('en-US')} miles ({Math.round(here.near.km).toLocaleString('en-US')} km) away: a{' '}
                {CLASS_INFO[here.near.b.cls].name.toLowerCase()} between the {pairNames(here.near.b.pair)} plates, which move about {cmYear(here.near.b.mm)} relative to
                each other. {CLASS_INFO[here.near.b.cls].text}
              </p>
            )}
          </section>

          <section aria-labelledby="map-heading" className="mt-10">
            <h2 id="map-heading" className="text-2xl">
              The map
            </h2>
            <ul className="mt-2 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-sm">
              {(
                [
                  ['converging', 'Pushing together (subduction zones are thicker)'],
                  ['spreading', 'Pulling apart'],
                  ['sliding', 'Sliding past'],
                ] as const
              ).map(([m, label]) => (
                <li key={m} className="flex items-center gap-2">
                  <span className="inline-block h-1 w-6 rounded" style={{ background: MOTION_COLORS[m] }} aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
            <div className="mt-3">
              <Suspense fallback={<div className="h-[30rem] rounded-md bg-surface" />}>
                <ShapesMap
                  areas={areas}
                  lines={lines}
                  fillOpacity={0.45}
                  edgeOpacity={0}
                  center={[place.lon, Math.max(-60, Math.min(60, place.lat))]}
                  zoom={1.3}
                  className="h-[30rem]"
                  ariaLabel="World map of tectonic plates and their boundaries, coloured by how the plates move"
                  onPick={setPicked}
                />
              </Suspense>
            </div>
            <div aria-live="polite" className="mt-3 min-h-[3rem]">
              {pickedInfo ? (
                <p className="max-w-prose">
                  <span className="font-medium">{pickedInfo.title}.</span> {pickedInfo.text}
                </p>
              ) : (
                <p className="text-sm text-muted">Tap a plate or a boundary for details.</p>
              )}
            </div>
          </section>

          <section aria-labelledby="types-heading" className="mt-10">
            <h2 id="types-heading" className="text-2xl">
              How plates meet
            </h2>
            <dl className="mt-3 grid gap-x-10 gap-y-4 sm:grid-cols-2">
              {(Object.keys(CLASS_INFO) as BoundaryClass[]).map((c) => (
                <div key={c} className="border-t border-border pt-3">
                  <dt className="flex items-center gap-2 font-medium">
                    <span className="inline-block h-1 w-6 rounded" style={{ background: MOTION_COLORS[CLASS_INFO[c].motion] }} aria-hidden="true" />
                    {CLASS_INFO[c].name}
                  </dt>
                  <dd className="mt-1 text-sm">{CLASS_INFO[c].text}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="fast-heading" className="mt-10">
            <h2 id="fast-heading" className="text-2xl">
              The fastest boundaries
            </h2>
            <ol className="mt-3 list-none p-0">
              {fastest.map((b) => (
                <li key={`${b.pair}${b.cls}`} className="flex flex-wrap justify-between gap-2 border-t border-border py-2.5">
                  <span>
                    {pairNames(b.pair)} <span className="text-muted">· {CLASS_INFO[b.cls].name.toLowerCase()}</span>
                  </span>
                  <span className="tabular-nums">{cmYear(b.mm)}</span>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-sm text-muted">For scale, fingernails grow about 3 to 4 cm a year.</p>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why it matters</h2>
        <p className="mt-3">
          Earth’s outer shell is broken into plates that drift a few centimetres a year on the hot, slowly flowing rock beneath. Almost all earthquakes and most
          volcanoes happen where plates meet, which is why they trace the boundaries on the <Link to="/earthquakes">earthquake map</Link>, the{' '}
          <Link to="/ring-of-fire">Ring of Fire</Link> and the <Link to="/volcanoes">volcano list</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Source: Bird, P. (2003), An updated digital model of plate boundaries, Geochemistry Geophysics Geosystems 4(3); digitised by Hugo Ahlenius (Open Data
          Commons Attribution License). Speeds are relative motion between the two plates at each boundary.
        </p>
      </section>
    </div>
  );
}

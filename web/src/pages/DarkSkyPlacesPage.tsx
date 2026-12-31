import { lazy, Suspense, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import type { ShapeFeature } from '../components/ShapesMap';
import { LoadingBlock } from '../components/States';
import data from '../data/dark-sky-places.json';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { compass8, nearestDarkSky, parseDarkSky, type DarkSkyType } from '../lib/batch12';

const ShapesMap = lazy(() => import('../components/ShapesMap'));
const ALL = parseDarkSky(data);
const TYPES: { id: DarkSkyType; label: string; what: string; color: string }[] = [
  { id: 'Park', label: 'Parks', what: 'Public land such as a national or state park with an exceptional night sky, protected for visitors.', color: '#1e7b3a' },
  { id: 'Reserve', label: 'Reserves', what: 'A dark core surrounded by towns and land that limit lighting to keep it dark.', color: '#4f8fc6' },
  { id: 'Sanctuary', label: 'Sanctuaries', what: 'The most remote places, often hard to reach, with the darkest skies of all.', color: '#6d1a4f' },
  { id: 'Community', label: 'Communities', what: 'Towns and cities that have adopted good lighting rules and teach about dark skies.', color: '#e07b28' },
  { id: 'Urban Night Sky Place', label: 'Urban night sky places', what: 'Parks in or near cities where the sky is not truly dark but planning keeps light low.', color: '#8a8f9c' },
];
const colorOf = (t: DarkSkyType) => TYPES.find((x) => x.id === t)!.color;
/** The stargazing forecast (cloud, Moon and darkness, night by night) for a dark sky place. */
const forecastAt = (p: { lat: number; lon: number; name: string }) =>
  `/stargazing-forecast?lat=${p.lat.toFixed(3)}&lon=${p.lon.toFixed(3)}&name=${encodeURIComponent(p.name)}`;

function dot(lat: number, lon: number): [number, number][] {
  const r = 0.12;
  return Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return [lon + (r / Math.cos((lat * Math.PI) / 180)) * Math.sin(a), lat + r * Math.cos(a)] as [number, number]; });
}

export default function DarkSkyPlacesPage() {
  usePageTitle('Dark sky places near me: certified parks and reserves');
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [sp, setSp] = useSearchParams();
  const typeParam = sp.get('type') as DarkSkyType | null;
  const type = TYPES.some((t) => t.id === typeParam) ? typeParam : null;
  const near = useMemo(() => nearestDarkSky(ALL, place.lat, place.lon, type ? [type] : null, 12), [place.lat, place.lon, type]);
  const darkest = useMemo(() => nearestDarkSky(ALL, place.lat, place.lon, ['Park', 'Reserve', 'Sanctuary'], 1)[0], [place.lat, place.lon]);
  const areas = useMemo<ShapeFeature[]>(() => ALL.filter((p) => !type || p.type === type).map((p) => ({ type: 'Feature', properties: { fill: colorOf(p.type) }, geometry: { type: 'Polygon', coordinates: [dot(p.lat, p.lon)] } })), [type]);
  const counts = useMemo(() => Object.fromEntries(TYPES.map((t) => [t.id, ALL.filter((p) => p.type === t.id).length])), []);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Stargazing', to: '/stargazing-forecast' }, { label: 'Dark sky places' }]}
        title="Dark sky places near you"
        lede="The nearest of the world’s certified International Dark Sky Places: parks, reserves, sanctuaries and towns recognised for protecting a starry night sky."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <div role="group" aria-label="Kind of place" className="mt-6 flex flex-wrap gap-2">
        <button type="button" aria-pressed={!type} onClick={() => setSp((p) => { const n = new URLSearchParams(p); n.delete('type'); return n; }, { replace: true })} className={`rounded-lg border px-3 py-1.5 ${!type ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
          All ({ALL.length})
        </button>
        {TYPES.map((t) => (
          <button key={t.id} type="button" aria-pressed={type === t.id} onClick={() => setSp((p) => { const n = new URLSearchParams(p); n.set('type', t.id); return n; }, { replace: true })} className={`rounded-lg border px-3 py-1.5 ${type === t.id ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
            {t.label} ({counts[t.id]})
          </button>
        ))}
      </div>

      {darkest && (
        <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
          <h2 id="sum-heading" className="text-2xl">
            Nearest dark sky park, reserve or sanctuary: {darkest.name}, {Math.round(darkest.distanceMi!).toLocaleString('en-US')} miles {compass8(bearing(place.lat, place.lon, darkest.lat, darkest.lon))}
          </h2>
          <p className="mt-2">
            {darkest.type === 'Sanctuary' ? 'A dark sky sanctuary, among the darkest and most remote places on Earth.' : darkest.type === 'Reserve' ? 'A dark sky reserve, with a protected dark core.' : 'A dark sky park, open to visitors after dark.'}{' '}
            Before you go, check <Link to={forecastAt(darkest)}>the stargazing forecast for {darkest.name}</Link>: cloud, Moon and the hours of full darkness
            for the next nights there.
          </p>
        </section>
      )}

      <section aria-labelledby="near-heading" className="mt-10">
        <h2 id="near-heading" className="text-2xl">Closest to {place.name}{type ? `: ${TYPES.find((t) => t.id === type)!.label.toLowerCase()}` : ''}</h2>
        <ol className="mt-3 max-w-4xl list-none space-y-3 p-0">
          {near.map((p) => (
            <li key={p.url} className="border-t border-border pt-3">
              <a href={p.url} rel="noopener" className="font-medium">{p.name}</a>{' '}
              <span className="text-sm text-muted">({p.type === 'Urban Night Sky Place' ? 'urban night sky place' : `dark sky ${p.type.toLowerCase()}`}, {p.country})</span>
              <p className="text-sm">
                {p.distanceMi! < 1.5
                  ? 'Right here.'
                  : `About ${Math.round(p.distanceMi!).toLocaleString('en-US')} miles ${compass8(bearing(place.lat, place.lon, p.lat, p.lon))}${p.approximate ? ', measured to the middle of the area' : ''}.`}{' '}
                <Link to={forecastAt(p)} aria-label={`Stargazing forecast for ${p.name}`}>Stargazing forecast</Link>
              </p>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-10">
        <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
          <ShapesMap key={`${place.lat},${place.lon}`} areas={areas} fillOpacity={0.85} edgeOpacity={0} center={[place.lon, place.lat]} zoom={4} ariaLabel={`Map of ${areas.length} certified dark sky places`} className="h-[28rem]" />
        </Suspense>
        <ul className="mt-2 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-sm" aria-label="Map key">
          {TYPES.map((t) => <li key={t.id} className="flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-3 w-3 rounded-full" style={{ background: t.color }} /> {t.label}</li>)}
        </ul>
      </div>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What the labels mean</h2>
        <dl className="mt-3 space-y-3">
          {TYPES.map((t) => (
            <div key={t.id}>
              <dt className="font-medium">{t.label}</dt>
              <dd>{t.what}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4">
          Places earn these titles from DarkSky International after measuring their skies and adopting lighting rules. See how bright the sky is where you
          are with the <Link to="/light-pollution">light pollution map</Link>.
        </p>
        <p className="mt-4 text-sm text-muted">
          List: DarkSky International’s International Dark Sky Places, checked 25 December 2026; new places are added several times a year. DarkSky-approved
          lodgings are not included. Locations: © OpenStreetMap contributors (ODbL), checked by hand; large areas are placed at their middle. Not affiliated
          with DarkSky International; check each place’s own page for access and opening hours.
        </p>
      </section>
    </div>
  );
}

function bearing(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = Math.PI / 180;
  const y = Math.sin((lon2 - lon1) * r) * Math.cos(lat2 * r);
  const x = Math.cos(lat1 * r) * Math.sin(lat2 * r) - Math.sin(lat1 * r) * Math.cos(lat2 * r) * Math.cos((lon2 - lon1) * r);
  return ((Math.atan2(y, x) / r) + 360) % 360;
}

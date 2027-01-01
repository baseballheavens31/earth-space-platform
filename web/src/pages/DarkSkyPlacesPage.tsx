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
import { LOCALES, type Locale } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import { CHANNEL_ISLANDS, DARK_SKY_COUNTRIES, DARK_SKY_MESSAGES } from '../i18n/messages/darkSky';
import { homeCrumb, LocalFaq, pointIndex } from '../i18n/batches/t02Shared';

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

/** "Canada, United States" in the page's language. */
function countryIn(list: string, locale: Locale): string {
  if (locale === 'en') return list;
  let names: Intl.DisplayNames | null = null;
  try {
    names = new Intl.DisplayNames([LOCALES[locale].intl], { type: 'region' });
  } catch {
    names = null;
  }
  return list
    .split(', ')
    .map((c) => (c === 'Channel Islands' ? CHANNEL_ISLANDS[locale] : DARK_SKY_COUNTRIES[c] && names ? (names.of(DARK_SKY_COUNTRIES[c]!) ?? c) : c))
    .join(', ');
}

function dot(lat: number, lon: number): [number, number][] {
  const r = 0.12;
  return Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return [lon + (r / Math.cos((lat * Math.PI) / 180)) * Math.sin(a), lat + r * Math.cos(a)] as [number, number]; });
}

export default function DarkSkyPlacesPage() {
  const { locale, f } = useI18n();
  const t = DARK_SKY_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(t.pageTitle);
  const label = (id: DarkSkyType) => (en ? TYPES.find((x) => x.id === id)!.label : t.types[id].label);
  /** Distance and direction from the place: miles in English, km elsewhere. */
  const away = (p: { distanceMi?: number; lat: number; lon: number }) => {
    const b = bearing(place.lat, place.lon, p.lat, p.lon);
    return en
      ? `${Math.round(p.distanceMi!).toLocaleString('en-US')} miles ${compass8(b)}`
      : t.away(`${f.int(Math.round(p.distanceMi! * 1.609344))} km`, pointIndex(b));
  };
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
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
        crumbs={en ? [{ label: 'Home', to: '/' }, { label: 'Stargazing', to: '/stargazing-forecast' }, { label: t.crumb }] : [homeCrumb(locale), { label: t.crumb }]}
        title={t.title}
        lede={t.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <div role="group" aria-label={t.kindGroup} className="mt-6 flex flex-wrap gap-2">
        <button type="button" aria-pressed={!type} onClick={() => setSp((p) => { const n = new URLSearchParams(p); n.delete('type'); return n; }, { replace: true })} className={`rounded-lg border px-3 py-1.5 ${!type ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
          {t.all(ALL.length)}
        </button>
        {TYPES.map((t) => (
          <button key={t.id} type="button" aria-pressed={type === t.id} onClick={() => setSp((p) => { const n = new URLSearchParams(p); n.set('type', t.id); return n; }, { replace: true })} className={`rounded-lg border px-3 py-1.5 ${type === t.id ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
            {label(t.id)} ({counts[t.id]})
          </button>
        ))}
      </div>

      {darkest && (
        <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
          <h2 id="sum-heading" className="text-2xl">
            {t.nearestHeading(darkest.name, away(darkest))}
          </h2>
          <p className="mt-2">
            {darkest.type === 'Sanctuary' ? t.sanctuary : darkest.type === 'Reserve' ? t.reserve : t.park}{' '}
            {t.forecast(darkest.name)[0]}
            <Link to={forecastAt(darkest)}>{t.forecast(darkest.name)[1]}</Link>
            {t.forecast(darkest.name)[2]}
          </p>
        </section>
      )}

      <section aria-labelledby="near-heading" className="mt-10">
        <h2 id="near-heading" className="text-2xl">{t.closestTo(placeName, type ? label(type) : null)}</h2>
        <ol className="mt-3 max-w-4xl list-none space-y-3 p-0">
          {near.map((p) => (
            <li key={p.url} className="border-t border-border pt-3">
              <a href={p.url} rel="noopener" className="font-medium">{p.name}</a>{' '}
              <span className="text-sm text-muted">
                ({t.types[p.type].one}, {countryIn(p.country, locale)})
              </span>
              <p className="text-sm">
                {p.distanceMi! < 1.5 ? t.rightHere : t.about(away(p), !!p.approximate)}{' '}
                <Link to={forecastAt(p)} aria-label={t.forecastLabel(p.name)}>
                  {t.forecastLink}
                </Link>
              </p>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-10">
        <Suspense fallback={<LoadingBlock label={t.mapLoading} />}>
          <ShapesMap key={`${place.lat},${place.lon}`} areas={areas} fillOpacity={0.85} edgeOpacity={0} center={[place.lon, place.lat]} zoom={4} ariaLabel={t.mapLabel(areas.length)} className="h-[28rem]" />
        </Suspense>
        <ul className="mt-2 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-sm" aria-label={t.mapKey}>
          {TYPES.map((x) => <li key={x.id} className="flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-3 w-3 rounded-full" style={{ background: x.color }} /> {label(x.id)}</li>)}
        </ul>
      </div>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{t.labelsHeading}</h2>
        <dl className="mt-3 space-y-3">
          {TYPES.map((x) => (
            <div key={x.id}>
              <dt className="font-medium">{label(x.id)}</dt>
              <dd>{en ? x.what : t.types[x.id].what}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4">
          {t.earn[0]}
          <Link to="/light-pollution">{t.earn[1]}</Link>
          {t.earn[2]}
        </p>
        <p className="mt-4 text-sm text-muted">{t.credit}</p>
      </section>
      <LocalFaq locale={locale} items={t.faq} />
      <LocaleNote />
    </div>
  );
}

function bearing(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = Math.PI / 180;
  const y = Math.sin((lon2 - lon1) * r) * Math.cos(lat2 * r);
  const x = Math.cos(lat1 * r) * Math.sin(lat2 * r) - Math.sin(lat1 * r) * Math.cos(lat2 * r) * Math.cos((lon2 - lon1) * r);
  return ((Math.atan2(y, x) / r) + 360) % 360;
}

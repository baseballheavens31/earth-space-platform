import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import type { ShapeFeature } from '../components/ShapesMap';
import { LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { CLASS_INFO, drawableRing, MOTION_COLORS, nearestBoundary, plateAt, plateName, type BoundaryClass, type PlatesData } from '../lib/plates';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { PLATES_MESSAGES } from '../i18n/messages/plates';
import { LocalFaq } from '../i18n/batches/t11Ui';
import { cityName } from '../i18n/places';

const ShapesMap = lazy(() => import('../components/ShapesMap'));
// Soft, distinct fills so neighbouring plates read apart without competing with the boundary colours.
const FILLS = ['#c9d6ea', '#d8e2c5', '#eadbc8', '#d6cfe6', '#cfe3e0', '#ead1d6', '#e6e2bf'];
const cmYear = (mm: number) => `${(mm / 10).toFixed(1)} cm (${(mm / 25.4).toFixed(1)} in) a year`;

export default function TectonicPlatesPage() {
  const { locale, f } = useI18n();
  const m = PLATES_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(en ? 'Tectonic plates map' : m.metaTitle);
  const speed = (mm: number) => (en ? cmYear(mm) : m.speed(mm, f.num));
  const cls = (c: BoundaryClass) => (en ? { ...CLASS_INFO[c], a: '' } : { ...CLASS_INFO[c], ...m.classes[c] });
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
      if (!en) return m.pickPlate(code);
      return { title: `${plateName(data, code)} plate`, text: 'Tap a coloured boundary line to see how this plate meets its neighbour.' };
    }
    const b = data.bounds[Number(picked.slice(2))];
    if (!b) return null;
    const [a, c] = b.pair.split('-');
    if (!en) return m.pickBoundary(b.cls, a!, c!, m.speed(b.mm, f.num));
    return { title: `${CLASS_INFO[b.cls].name}: ${plateName(data, a!)} and ${plateName(data, c!)}`, text: `${CLASS_INFO[b.cls].text} Here the plates move about ${cmYear(b.mm)} relative to each other.` };
  }, [data, picked, en, m, f]);
  const pairNames = (pair: string) => {
    const [a, b] = pair.split('-');
    return en ? [a, b].map((c) => plateName(data!, c!)).join(' and ') : m.pair(a!, b!);
  };
  const name = en || place.id === 'custom' ? place.name : cityName(place.name, locale);

  return (
    <div>
      <PageHeader
        crumbs={
          en
            ? [{ label: 'Home', to: '/' }, { label: 'Earthquakes', to: '/earthquakes' }, { label: 'Tectonic plates' }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!data && <LoadingBlock label={m.loading} />}

      {data && here && (
        <>
          <section aria-labelledby="here-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="here-heading" className="text-sm font-medium text-muted">
              {m.under(name)}
            </h2>
            <p className="mt-1 font-display text-3xl">{here.plate ? (en ? `The ${here.plate.name} plate` : m.plateTitle(here.plate.code)) : m.notFound}</p>
            {here.near && en && (
              <p className="mt-2 max-w-prose">
                The nearest plate boundary is about {Math.round(here.near.km * 0.621).toLocaleString('en-US')} miles ({Math.round(here.near.km).toLocaleString('en-US')} km) away: a{' '}
                {CLASS_INFO[here.near.b.cls].name.toLowerCase()} between the {pairNames(here.near.b.pair)} plates, which move about {cmYear(here.near.b.mm)} relative to
                each other. {CLASS_INFO[here.near.b.cls].text}
              </p>
            )}
            {here.near && !en && (
              <p className="mt-2 max-w-prose">
                {m.nearest(
                  f.int(Math.round(here.near.km)),
                  here.near.b.cls,
                  here.near.b.pair.split('-')[0]!,
                  here.near.b.pair.split('-')[1]!,
                  speed(here.near.b.mm),
                )}
              </p>
            )}
          </section>

          <section aria-labelledby="map-heading" className="mt-10">
            <h2 id="map-heading" className="text-2xl">
              {m.mapHeading}
            </h2>
            <ul className="mt-2 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-sm">
              {(['converging', 'spreading', 'sliding'] as const).map((mo) => (
                <li key={mo} className="flex items-center gap-2">
                  <span className="inline-block h-1 w-6 rounded" style={{ background: MOTION_COLORS[mo] }} aria-hidden="true" />
                  {m.legend[mo]}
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
                  ariaLabel={m.mapAria}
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
                <p className="text-sm text-muted">{m.tapHint}</p>
              )}
            </div>
          </section>

          <section aria-labelledby="types-heading" className="mt-10">
            <h2 id="types-heading" className="text-2xl">
              {m.typesHeading}
            </h2>
            <dl className="mt-3 grid gap-x-10 gap-y-4 sm:grid-cols-2">
              {(Object.keys(CLASS_INFO) as BoundaryClass[]).map((c) => (
                <div key={c} className="border-t border-border pt-3">
                  <dt className="flex items-center gap-2 font-medium">
                    <span className="inline-block h-1 w-6 rounded" style={{ background: MOTION_COLORS[CLASS_INFO[c].motion] }} aria-hidden="true" />
                    {cls(c).name}
                  </dt>
                  <dd className="mt-1 text-sm">{cls(c).text}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="fast-heading" className="mt-10">
            <h2 id="fast-heading" className="text-2xl">
              {m.fastHeading}
            </h2>
            <ol className="mt-3 list-none p-0">
              {fastest.map((b) => (
                <li key={`${b.pair}${b.cls}`} className="flex flex-wrap justify-between gap-2 border-t border-border py-2.5">
                  <span>
                    {pairNames(b.pair)} <span className="text-muted">· {locale === 'de' ? cls(b.cls).name : cls(b.cls).name.toLowerCase()}</span>
                  </span>
                  <span className="tabular-nums">{speed(b.mm)}</span>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-sm text-muted">{m.fingernails}</p>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whyHeading}</h2>
        {en ? (
          <p className="mt-3">
            Earth’s outer shell is broken into plates that drift a few centimetres a year on the hot, slowly flowing rock beneath. Almost all earthquakes and most
            volcanoes happen where plates meet, which is why they trace the boundaries on the <Link to="/earthquakes">earthquake map</Link>, the{' '}
            <Link to="/ring-of-fire">Ring of Fire</Link> and the <Link to="/volcanoes">volcano list</Link>.
          </p>
        ) : (
          <p className="mt-3">{m.why.map((x, i) => (x.to ? <Link key={i} to={x.to}>{x.text}</Link> : x.text))}</p>
        )}
        <p className="mt-3 text-sm text-muted">{m.source}</p>
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}

import { lazy, Suspense, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { parseUsgsFeed, parseWeeklyVolcanoes, ProviderError, type EarthquakeEvent } from '@esi/core';
import { onRingOfFire } from '@esi/core/ring-of-fire';
import { PageHeader } from '../components/PageHeader';
import { richText } from '../components/PageFaq';
import { ErrorState, LoadingBlock } from '../components/States';
import { useEarthquakeFeed } from '../hooks/useEarthquakeFeed';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { USGS_BASE } from '../lib/config';
import { tallyBySegment } from '../lib/ringSegments';
import { LocaleNote } from '../i18n/LocaleNote';
import { RING_OF_FIRE_MESSAGES } from '../i18n/messages/ringOfFire';
import { useI18n } from '../i18n/useLocale';
import { quakeHref } from '../lib/quakeSlug';

async function loadGreat(signal: AbortSignal): Promise<EarthquakeEvent[]> {
  const url = `${USGS_BASE}/fdsnws/event/1/query?format=geojson&starttime=1900-01-01&minmagnitude=8&orderby=magnitude&limit=400`;
  let r: Response;
  try {
    r = await fetch(url, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the USGS earthquake catalogue.');
  }
  if (!r.ok) throw new ProviderError('http', `The USGS catalogue responded with an error (HTTP ${r.status}).`, r.status);
  return parseUsgsFeed(await r.json(), { fetchedAt: new Date().toISOString(), sourceUrl: url }).events;
}
const year = (iso: string) => new Date(iso).getUTCFullYear();

const StormMap = lazy(() => import('../components/StormMap'));
const COLORS = { ring: '#e4572e', off: '#8a94a6', volcano: '#7c3aed' };

export default function RingOfFirePage() {
  const { locale, f } = useI18n();
  const m = RING_OF_FIRE_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const en = locale === 'en';
  const n = (x: number) => (en ? String(x) : f.int(x));
  const share = (a: number, b: number) => (en ? `${b ? Math.round((a / b) * 100) : 0}%` : f.pct(b ? a / b : 0));
  const quakes = useEarthquakeFeed('4.5', 'month', 15 * 60_000);
  const volcanoes = usePolled(
    useCallback(async (signal: AbortSignal) => parseWeeklyVolcanoes((await fetchCached('gvp-weekly', signal)).body), []),
    6 * 3_600_000,
    'this week’s volcanoes',
  );

  const great = usePolled(useCallback((signal: AbortSignal) => loadGreat(signal), []), 24 * 3_600_000, 'great earthquakes since 1900');

  const arcs = useMemo(() => {
    const pt = (e: EarthquakeEvent) => ({ lat: e.location.lat, lon: e.location.lon, mag: e.ext.magnitude ?? 0, e });
    const month = tallyBySegment((quakes.data?.events ?? []).map(pt));
    const vol = tallyBySegment((volcanoes.data ?? []).map((v) => ({ lat: v.lat, lon: v.lon, mag: 0 })));
    const big = tallyBySegment((great.data ?? []).filter((e) => e.ext.magnitude != null).map(pt));
    return month.map((m, i) => ({ ...m, volcanoes: vol[i]!.count, great: big[i]! }));
  }, [quakes.data, volcanoes.data, great.data]);

  const stats = useMemo(() => {
    const qs = quakes.data?.events ?? [];
    const ringQ = qs.filter((e) => onRingOfFire(e.location.lat, e.location.lon));
    const big = qs.filter((e) => (e.ext.magnitude ?? 0) >= 6);
    const vs = volcanoes.data ?? [];
    const ringV = vs.filter((v) => onRingOfFire(v.lat, v.lon));
    return { qs, ringQ, big, bigRing: big.filter((e) => onRingOfFire(e.location.lat, e.location.lon)), vs, ringV };
  }, [quakes.data, volcanoes.data]);

  const ready = quakes.data && volcanoes.data;
  return (
    <div>
      <PageHeader
        crumbs={
          en
            ? [{ label: 'Home', to: '/' }, { label: 'Earthquakes', to: '/earthquakes' }, { label: 'Ring of Fire' }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />

      {(quakes.loading || volcanoes.loading) && !ready && <LoadingBlock label={m.loading} />}
      {quakes.error && !quakes.data && (
        <ErrorState title={m.quakesError} message={en ? quakes.error.message : m.quakesErrorText} onRetry={quakes.refresh} retryLabel={m.retry} />
      )}

      {quakes.data && (
        <>
          <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-3">
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">{m.onRing}</dt>
              <dd className="mt-1 font-display text-3xl">
                {m.of(n(stats.ringQ.length), n(stats.qs.length), share(stats.ringQ.length, stats.qs.length))}
              </dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">{m.ofThose}</dt>
              <dd className="mt-1 font-display text-3xl">
                {stats.big.length ? m.of(n(stats.bigRing.length), n(stats.big.length), null) : m.noneThisMonth}
              </dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">{m.volcanoesOnRing}</dt>
              <dd className="mt-1 font-display text-3xl">
                {volcanoes.data ? m.of(n(stats.ringV.length), n(stats.vs.length), null) : '…'}
              </dd>
            </div>
          </dl>

          <section aria-labelledby="map-heading" className="mt-12">
            <h2 id="map-heading" className="text-3xl">
              {m.mapHeading}
            </h2>
            <div className="mt-5">
              <Suspense fallback={<LoadingBlock label={m.loadingMap} />}>
                <StormMap
                  reports={[
                    ...stats.qs.map((e) => ({ lat: e.location.lat, lon: e.location.lon, kind: onRingOfFire(e.location.lat, e.location.lon) ? 'ring' : 'off' })),
                    ...stats.vs.map((v) => ({ lat: v.lat, lon: v.lon, kind: 'volcano' })),
                  ]}
                  colors={COLORS}
                  large={['volcano']}
                  center={[-170, 5]}
                  zoom={0.9}
                  ariaLabel={m.mapLabel(n(stats.qs.length), n(stats.vs.length))}
                />
              </Suspense>
              <ul className="mt-3 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-sm" aria-label={m.legendLabel}>
                {(['ring', 'off', 'volcano'] as const).map((k) => (
                  <li key={k} className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-3 w-3 rounded-full border border-border" style={{ background: COLORS[k] }} aria-hidden="true" />
                    {m.legend[k]}
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-3 max-w-3xl text-sm text-muted">{richText(m.mapNote)}</p>
          </section>
        </>
      )}

      <section aria-labelledby="arcs-heading" className="mt-16">
        <h2 id="arcs-heading" className="text-3xl">
          {m.arcsHeading}
        </h2>
        <p className="mt-3 max-w-3xl">{m.arcsIntro}</p>
        <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label={m.tableRegion}>
          <table className="w-full min-w-[56rem] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-muted">
                <th scope="col" className="py-2 pr-4 font-normal">{m.cols.arc}</th>
                <th scope="col" className="py-2 pr-4 font-normal">{m.cols.countries}</th>
                <th scope="col" className="py-2 pr-4 font-normal">{m.cols.volcanoes}</th>
                <th scope="col" className="py-2 pr-4 text-right font-normal">{m.cols.quakes}</th>
                <th scope="col" className="py-2 pr-4 text-right font-normal">{m.cols.active}</th>
                <th scope="col" className="py-2 font-normal">{m.cols.largest}</th>
              </tr>
            </thead>
            <tbody>
              {arcs.map((a) => (
                <tr key={a.segment.id} className="border-b border-border align-top">
                  <th scope="row" className="py-2.5 pr-4 font-medium">{m.arcs?.[a.segment.id]?.name ?? a.segment.name}</th>
                  <td className="py-2.5 pr-4">{m.arcs?.[a.segment.id]?.countries ?? a.segment.countries}</td>
                  <td className="py-2.5 pr-4">{a.segment.volcanoes}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums">{quakes.data ? n(a.count) : '…'}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums">{volcanoes.data ? n(a.volcanoes) : '…'}</td>
                  <td className="py-2.5">
                    {!great.data ? (
                      great.error ? m.unavailable : '…'
                    ) : a.great.largest ? (
                      <>
                        <Link to={quakeHref(a.great.largest.e)} hrefLang={en ? undefined : 'en'}>
                          M {en ? a.great.largest.mag.toFixed(1) : f.num(a.great.largest.mag, 1)}, {year(a.great.largest.e.occurredAt)}
                          {en && a.great.largest.e.place ? ` (${a.great.largest.e.place})` : ''}
                        </Link>
                        {m.inEnglish}
                      </>
                    ) : (
                      m.noneGreat
                    )}
                    {great.data && a.great.count > 1 && <span className="block text-muted">{m.greatCount(n(a.great.count))}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-muted">{m.arcsNote}</p>
      </section>

      <section aria-labelledby="what-heading" className="mt-16 max-w-3xl">
        <h2 id="what-heading" className="text-3xl">
          {m.whyHeading}
        </h2>
        <p className="mt-3">{m.why}</p>
        <h3 className="mt-8 font-display text-2xl">{m.notAllHeading}</h3>
        <p className="mt-3">{m.notAll}</p>
        <h3 className="mt-8 font-display text-2xl">{m.tsunamiHeading}</h3>
        <p className="mt-3">{richText(m.tsunami)}</p>
      </section>
      <LocaleNote />
    </div>
  );
}

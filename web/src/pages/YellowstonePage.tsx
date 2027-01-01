import { lazy, Suspense, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { parseUsgsFeed, type EarthquakeEvent } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { richText } from '../components/PageFaq';
import type { ShapeFeature } from '../components/ShapesMap';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { volcanoStatus, YELLOWSTONE_BOX, type VolcanoStatus } from '../lib/batch13';
import { HANS_BASE, USGS_BASE } from '../lib/config';
import { formatMag, formatRelative } from '../lib/format';
import { LOCALES, type Locale } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { YELLOWSTONE_MESSAGES, type YellowstoneMessages } from '../i18n/messages/yellowstone';

const ShapesMap = lazy(() => import('../components/ShapesMap'));
const COLOR: Record<string, string> = { GREEN: '#1e7b3a', YELLOW: '#b8860b', ORANGE: '#d2691e', RED: '#c0271a' };

async function load(signal: AbortSignal): Promise<{ status: VolcanoStatus | null; quakes: EarthquakeEvent[] }> {
  const start = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 19);
  const qs = new URLSearchParams({ format: 'geojson', starttime: start, orderby: 'time', limit: '2000', ...Object.fromEntries(Object.entries(YELLOWSTONE_BOX).map(([k, v]) => [k, String(v)])) });
  const url = `${USGS_BASE}/fdsnws/event/1/query?${qs.toString()}`;
  const [vr, qr] = await Promise.all([
    fetch(`${HANS_BASE}/volcano/getMonitoredVolcanoes`, { signal }).then((r) => (r.ok ? r.json() : null)).catch((e: unknown) => { if (signal.aborted) throw e; return null; }),
    fetch(url, { signal }),
  ]);
  if (!qr.ok) throw new Error(`The USGS earthquake catalogue did not answer (HTTP ${qr.status}).`);
  const quakes = parseUsgsFeed(await qr.json(), { fetchedAt: new Date().toISOString(), sourceUrl: url }).events;
  return { status: volcanoStatus(vr, '325010'), quakes };
}

function dot(lat: number, lon: number, mag: number): [number, number][] {
  const r = 0.006 + Math.max(0, mag) * 0.006;
  return Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return [lon + (r / Math.cos((lat * Math.PI) / 180)) * Math.sin(a), lat + r * Math.cos(a)] as [number, number]; });
}

/** "3 h ago" in the page's language (English keeps the site's short form). */
function ago(iso: string, nowMs: number, locale: Locale): string {
  if (locale === 'en') return formatRelative(iso, nowMs);
  const s = Math.round((nowMs - new Date(iso).getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(LOCALES[locale].intl, { numeric: 'auto' });
  if (!Number.isFinite(s) || s < 60) return rtf.format(0, 'second');
  const min = Math.floor(s / 60);
  if (min < 60) return rtf.format(-min, 'minute');
  const h = Math.floor(min / 60);
  if (h < 48) return rtf.format(-h, 'hour');
  return rtf.format(-Math.floor(h / 24), 'day');
}

/** "12 km NE of West Yellowstone, Montana" in the page's language; other place names as the USGS gives them. */
function where(place: string | null, m: YellowstoneMessages): string {
  if (!place) return m.unnamed;
  const x = /^(\d+(?:\.\d+)?) km ([NSEW]{1,3}) of (.+)$/.exec(place);
  if (!x) return place;
  return m.near(x[1]!, x[2]!.replace(/[NSEW]/g, (c) => m.dirs[c]!), x[3]!);
}

export default function YellowstonePage() {
  const { locale, f } = useI18n();
  const m = YELLOWSTONE_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const mag = (x: number) => (locale === 'en' ? formatMag(x) : f.num(x, 1));
  const nowMs = useNow(60_000);
  const q = usePolled(useCallback((s: AbortSignal) => load(s), []), 10 * 60_000, 'Yellowstone data');
  const quakes = q.data?.quakes ?? [];
  const status = q.data?.status ?? null;
  const week = quakes.filter((e) => nowMs - new Date(e.occurredAt).getTime() < 7 * 86_400_000);
  const biggest = useMemo(() => [...quakes].sort((a, b) => (b.ext.magnitude ?? -9) - (a.ext.magnitude ?? -9))[0], [quakes]);
  const areas = useMemo<ShapeFeature[]>(() => quakes.map((e) => ({ type: 'Feature', properties: { fill: (e.ext.magnitude ?? 0) >= 2.5 ? '#c0271a' : '#e07b28' }, geometry: { type: 'Polygon', coordinates: [dot(e.location.lat, e.location.lon, e.ext.magnitude ?? 0)] } })), [quakes]);

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: 'Home', to: '/' }, { label: 'Volcanoes', to: '/volcanoes' }, { label: m.crumb }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />
      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && <ErrorState title={m.unavailable} message={locale === 'en' ? q.error.message : m.errorText} onRetry={q.refresh} />}

      {q.data && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 bg-surface px-5 py-5" style={{ borderColor: status ? COLOR[status.color] ?? '#8a8f9c' : '#8a8f9c' }}>
            <h2 id="sum-heading" className="text-2xl">
              {status
                ? m.alertHeading(m.levels[status.alertLevel] ?? status.alertLevel.toLowerCase(), m.colors[status.color] ?? status.color.toLowerCase())
                : m.noAlert}
            </h2>
            <p className="mt-2">
              {status ? `${m.alertWords[status.alertLevel] ?? ''} ` : `${m.noNotice} `}
              {m.summary(
                quakes.length,
                week.length,
                (x) => (locale === 'en' ? x.toLocaleString('en-US') : f.int(x)),
                biggest && biggest.ext.magnitude !== null ? { mag: mag(biggest.ext.magnitude), ago: ago(biggest.occurredAt, nowMs, locale) } : null,
              )}
            </p>
            {status?.sent && (
              <p className="mt-1 text-sm text-muted">
                {m.levelSet(
                  status.sent.toLocaleDateString(locale === 'en' ? 'en-US' : LOCALES[locale].intl, { month: 'long', day: 'numeric', year: 'numeric' }),
                )}
              </p>
            )}
          </section>

          <div className="mt-8">
            <Suspense fallback={<LoadingBlock label={m.loadingMap} />}>
              <ShapesMap areas={areas} fillOpacity={0.75} edgeOpacity={0} center={[-110.6, 44.6]} zoom={8} ariaLabel={m.mapLabel(f.int(quakes.length))} className="h-[26rem]" />
            </Suspense>
            <p className="mt-2 text-sm text-muted">{m.mapNote}</p>
          </div>

          {quakes.length > 0 && (
            <section aria-labelledby="recent-heading" className="mt-10">
              <h2 id="recent-heading" className="text-2xl">{m.latestHeading}</h2>
              {m.latestNote && <p className="mt-1 text-sm text-muted">{m.latestNote}</p>}
              <ul className="mt-3 max-w-3xl list-disc space-y-1.5 pl-5">
                {quakes.slice(0, 12).map((e) => (
                  <li key={e.id}>
                    <Link to={`/earthquakes/${e.id}`} {...(locale === 'en' ? {} : { hrefLang: 'en' })}>
                      {m.magnitude(e.ext.magnitude !== null ? mag(e.ext.magnitude) : '?')}
                    </Link>
                    , {locale === 'en' ? (e.place ?? 'Yellowstone') : where(e.place, m)}, {ago(e.occurredAt, nowMs, locale)}
                    {e.location.depthKm !== null ? `, ${m.depth(locale === 'en' ? e.location.depthKm.toFixed(0) : f.int(e.location.depthKm))}` : ''}.
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.geysersHeading}</h2>
        <p className="mt-3">
          {m.geysers[0]}
          <a href="https://www.nps.gov/yell/planyourvisit/geyser-activity.htm" rel="noopener" {...(locale === 'en' ? {} : { hrefLang: 'en' })}>
            {m.geysers[1]}
          </a>
          {m.geysers[2]}
        </p>
        <h2 className="mt-8 text-2xl">{m.eruptHeading}</h2>
        <p className="mt-3">{m.erupt}</p>
        <p className="mt-3">{richText(m.seeAlso)}</p>
        <p className="mt-4 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </div>
  );
}

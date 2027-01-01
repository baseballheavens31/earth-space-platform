import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { haversineKm, parseUsgsFeed, ProviderError, type EarthquakeEvent } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { intensity } from '../lib/batch2';
import { USGS_BASE } from '../lib/config';
import { feltWords, newerThanFelt } from '../lib/feltCheck';
import { formatMag, formatRelative } from '../lib/format';
import { LOCALES, type Locale } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { twinFor } from '../i18n/twins';
import { useI18n } from '../i18n/useLocale';
import { FELT_IT_MESSAGES, quakePlaceEs, type FeltItMessages } from '../i18n/messages/feltIt';
import { QUAKE_MESSAGES, quakePlace } from '../i18n/messages/quakes';
import { agoIn, fixed, homeCrumb, LocalFaq, RetryButton } from '../i18n/batches/t02Shared';

/** Words, numbers and places in the page's language. */
function tools(locale: Locale) {
  const en = locale === 'en';
  const m = FELT_IT_MESSAGES[locale];
  const nf = new Intl.NumberFormat(en ? 'en-US' : LOCALES[locale].intl);
  return {
    en,
    m,
    mag: (x: number | null | undefined) => (x == null ? '—' : en ? formatMag(x) : fixed(locale, x, 1)),
    ago: (iso: string, nowMs: number) => (en ? formatRelative(iso, nowMs) : agoIn(locale, iso, nowMs)),
    int: (n: number) => (en ? n.toLocaleString() : nf.format(n)),
    /** Distance from km: miles in English, km elsewhere. */
    dist: (km: number) => (en ? `${Math.round(km * 0.621371).toLocaleString()} miles` : `${nf.format(Math.round(km))} km`),
    place: (p: string | null) =>
      en || !p ? p : locale === 'es' ? quakePlaceEs(p) : quakePlace(p, QUAKE_MESSAGES[locale as 'pt' | 'de' | 'fr']),
    words: (i: { words: string; level: number }) => (en ? i.words : (m.mmi[i.level - 1] ?? i.words)),
    felt: (x: number | null) => {
      if (en) return feltWords(x);
      const w = (m as FeltItMessages).feltWords;
      return x === null ? w[4] : x < 2.5 ? w[0] : x < 4 ? w[1] : x < 5.5 ? w[2] : w[3];
    },
  };
}

async function query(params: Record<string, string>, signal: AbortSignal, felt = true): Promise<EarthquakeEvent[]> {
  const url = `${USGS_BASE}/fdsnws/event/1/query?${new URLSearchParams({ format: 'geojson', ...(felt ? { minfelt: '1' } : {}), ...params }).toString()}`;
  let r: Response;
  try {
    r = await fetch(url, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the USGS earthquake catalogue.');
  }
  if (!r.ok) throw new ProviderError('http', `The USGS catalogue responded with an error (HTTP ${r.status}).`, r.status);
  const events = parseUsgsFeed(await r.json(), { fetchedAt: new Date().toISOString(), sourceUrl: url }).events;
  return felt ? events.filter((e) => (e.ext.feltReports ?? 0) > 0) : events;
}

function Badge({ cdi, words }: { cdi: number | null; words?: (i: { words: string; level: number }) => string }) {
  if (cdi === null) return null;
  const i = intensity(cdi);
  const bg = ['#e8eef7', '#d6e6ff', '#b8dcf5', '#9ee6d5', '#fff27a', '#f7c043', '#ef7d2a', '#d7301f', '#a50f15', '#6e0a3c'][i.level - 1];
  return (
    <span className="inline-flex min-w-12 items-center justify-center rounded px-2 py-1 font-display text-lg" style={{ background: bg, color: i.level >= 8 ? '#fff' : '#1b2433' }} title={words ? words(i) : i.words}>
      {i.roman}
    </span>
  );
}

function Row({ e, nowMs, km, locale }: { e: EarthquakeEvent; nowMs: number; km?: number; locale: Locale }) {
  const i = e.ext.cdi !== null ? intensity(e.ext.cdi) : null;
  const x = tools(locale);
  return (
    <li className="flex gap-4 border-t border-border py-3">
      <Badge cdi={e.ext.cdi} words={x.words} />
      <div>
        <Link to={`/earthquakes/${e.providerEventId}`}>
          M {x.mag(e.ext.magnitude)} {x.place(e.place) ?? (x.en ? 'earthquake' : x.m.unnamed.toLowerCase())}
        </Link>
        <p className="text-sm text-muted">
          {x.ago(e.occurredAt, nowMs)}
          {km !== undefined && x.m.rowAway(x.dist(km))}. {x.m.rowFelt(x.int(e.ext.feltReports ?? 0), e.ext.feltReports ?? 0, i ? x.words(i) : null)}
        </p>
        <p className="text-sm">
          <a href={`https://earthquake.usgs.gov/earthquakes/eventpage/${e.providerEventId}/dyfi/intensity`} rel="noopener">
            {x.m.mapOfReports}
          </a>
          {' · '}
          <a href={`https://earthquake.usgs.gov/earthquakes/eventpage/${e.providerEventId}/tellus`} rel="noopener">
            {x.m.tellUsgs}
          </a>
        </p>
      </div>
    </li>
  );
}

export default function DidYouFeelItPage() {
  const { locale } = useI18n();
  const x = tools(locale);
  const { m, en } = x;
  usePageTitle(m.pageTitle);
  const nowMs = useNow(5 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const q = usePolled(
    useCallback(
      async (s: AbortSignal) => {
        const start = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 19);
        const weekStart = new Date(Date.now() - 7 * 86_400_000).toISOString().slice(0, 19);
        // USGS can only sort by time or magnitude, so fetch the week's widely felt quakes and sort by reports here.
        // The worldwide list is extra: if it fails, still show what was felt near the place.
        const dayStart = new Date(Date.now() - 86_400_000).toISOString().slice(0, 19);
        const soft = (e: unknown): EarthquakeEvent[] => {
          if (s.aborted) throw e;
          return [];
        };
        const [near, world, recorded] = await Promise.all([
          query({ latitude: place.lat.toFixed(3), longitude: place.lon.toFixed(3), maxradiuskm: '500', starttime: start, orderby: 'time', limit: '30' }, s),
          query({ starttime: weekStart, orderby: 'time', limit: '200', minfelt: '25' }, s).catch(soft),
          // Everything recorded nearby in the last day, felt reports or not: a quake from minutes ago has none yet.
          query({ latitude: place.lat.toFixed(3), longitude: place.lon.toFixed(3), maxradiuskm: '500', starttime: dayStart, orderby: 'time', limit: '20', minmagnitude: '1' }, s, false).catch(soft),
        ]);
        return { near, recorded, world: world.sort((a, b) => (b.ext.feltReports ?? 0) - (a.ext.feltReports ?? 0)).slice(0, 8) };
      },
      [place.lat, place.lon],
    ),
    5 * 60_000,
    'felt reports',
    `${place.lat},${place.lon}`,
  );
  const latest = q.data?.near[0];
  const fresh = q.data
    ? newerThanFelt(
        q.data.recorded.map((e) => ({ ...e, feltReports: e.ext.feltReports })),
        latest && { id: latest.id, occurredAt: latest.occurredAt, feltReports: latest.ext.feltReports },
      )
    : null;

  return (
    <div>
      <PageHeader
        crumbs={[
          en ? { label: 'Home', to: '/' } : homeCrumb(locale),
          { label: m.quakesCrumb, to: en ? '/earthquakes' : twinFor('/earthquakes', locale)! },
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data &&
        (en ? (
          <ErrorState title={m.errorTitle} message={q.error.message} onRetry={q.refresh} />
        ) : (
          <ErrorState title={m.errorTitle} message={m.errorText}>
            <RetryButton locale={locale} onRetry={q.refresh} />
          </ErrorState>
        ))}

      {q.data && (
        <>
          <section aria-labelledby="answer-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="answer-heading" className="text-2xl">
              {latest ? m.yes(placeName, x.ago(latest.occurredAt, nowMs)) : m.no(placeName)}
            </h2>
            {latest ? (
              <p className="mt-2">{m.latest(x.mag(latest.ext.magnitude), x.place(latest.place), x.int(latest.ext.feltReports ?? 0), latest.ext.feltReports ?? 0)}</p>
            ) : (
              <p className="mt-2">{m.maybeElse}</p>
            )}
          </section>

          {fresh && (
            <section aria-labelledby="fresh-heading" aria-live="polite" className="mt-6 max-w-prose border-l-4 border-border px-5 py-4">
              <h2 id="fresh-heading" className="text-xl">
                {m.freshHeading(x.mag(fresh.ext.magnitude), x.ago(fresh.occurredAt, nowMs))}
              </h2>
              <p className="mt-2">
                <Link to={`/earthquakes/${fresh.providerEventId}`}>{x.place(fresh.place) ?? m.unnamed}</Link>
                {m.freshWhere(
                  x.dist(haversineKm(place.lat, place.lon, fresh.location.lat, fresh.location.lon)),
                  placeName,
                  fresh.location.depthKm != null ? `${Math.round(fresh.location.depthKm)} km` : null,
                )}{' '}
                {(fresh.ext.feltReports ?? 0) > 0 ? m.reportsSoFar(x.int(fresh.ext.feltReports ?? 0), fresh.ext.feltReports ?? 0) : m.noReports}{' '}
                {x.felt(fresh.ext.magnitude)}
              </p>
              <p className="mt-2 text-sm">
                <a href={`https://earthquake.usgs.gov/earthquakes/eventpage/${fresh.providerEventId}/tellus`} rel="noopener">
                  {m.freshTell}
                </a>
              </p>
            </section>
          )}

          {q.data.near.length > 0 && (
            <section aria-labelledby="near-heading" className="mt-10">
              <h2 id="near-heading" className="text-2xl">
                {m.nearHeading}
              </h2>
              <ul className="mt-2 list-none p-0">
                {q.data.near.map((e) => (
                  <Row key={e.id} e={e} nowMs={nowMs} locale={locale} km={haversineKm(place.lat, place.lon, e.location.lat, e.location.lon)} />
                ))}
              </ul>
            </section>
          )}

          {q.data.world.length > 0 && (
            <section aria-labelledby="world-heading" className="mt-10">
              <h2 id="world-heading" className="text-2xl">
                {m.worldHeading}
              </h2>
              <ul className="mt-2 list-none p-0">
                {q.data.world.map((e) => (
                  <Row key={e.id} e={e} nowMs={nowMs} locale={locale} />
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.romanHeading}</h2>
        <p className="mt-3">{m.roman1}</p>
        <ul className="mt-3 list-none p-0">
          {[2, 3, 4, 5, 6, 7, 8].map((n) => {
            const i = intensity(n);
            return (
              <li key={n} className="flex items-center gap-3 py-1">
                <Badge cdi={n} words={x.words} /> {x.words(i)}
              </li>
            );
          })}
        </ul>
        <p className="mt-3">
          {m.roman2[0]}
          <Link to={en ? '/earthquakes' : twinFor('/earthquakes', locale)!}>{m.roman2[1]}</Link>
          {m.roman2[2]}
          <Link to="/seismograph">{m.roman2[3]}</Link>
          {m.roman2[4]}
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}

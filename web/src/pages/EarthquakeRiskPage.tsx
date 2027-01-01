import { Fragment, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { parseUsgsFeed, ProviderError, type EarthquakeEvent } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { intensity } from '../lib/batch2';
import { parseNehrp, pgaToMmi } from '../lib/batch7';
import { USGS_BASE } from '../lib/config';
import { chanceInYears, yearsBetween } from '../lib/quakeOdds';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import { QUAKE_RISK_MESSAGES } from '../i18n/messages/quakeRisk';
import { QUAKE_SIZE_MESSAGES } from '../i18n/messages/quakeSize';
import { LocalError, LocalFaq, pctFmt, Rich } from '../i18n/batches/t03Ui';

async function getJson(url: string, signal: AbortSignal): Promise<unknown> {
  let r: Response;
  try {
    r = await fetch(url, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the USGS.');
  }
  if (!r.ok) throw new ProviderError('http', `The USGS responded with an error (HTTP ${r.status}).`, r.status);
  return r.json();
}

const YEARS_M5 = new Date().getUTCFullYear() - 1973 + new Date().getUTCMonth() / 12;
const YEARS_M6 = new Date().getUTCFullYear() - 1900 + new Date().getUTCMonth() / 12;

async function loadRisk(lat: number, lon: number, signal: AbortSignal) {
  const usLike = lat > 17 && lat < 72 && lon > -180 && lon < -64;
  const near = `latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&maxradiuskm=160`;
  const count = (q: string) =>
    getJson(`${USGS_BASE}/fdsnws/event/1/count?format=geojson&${near}&${q}`, signal)
      .then((j) => (typeof (j as { count?: unknown })?.count === 'number' ? (j as { count: number }).count : null))
      .catch(() => null);
  const since30 = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 19);
  const [design, past, m5, m6, recent] = await Promise.all([
    usLike
      ? getJson(
          `${USGS_BASE}/ws/designmaps/nehrp-2020.json?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&riskCategory=II&siteClass=Default&title=esi`,
          signal,
        ).catch(() => null)
      : null,
    getJson(
      `${USGS_BASE}/fdsnws/event/1/query?format=geojson&latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&maxradiuskm=160&minmagnitude=4.5&starttime=1900-01-01&orderby=magnitude&limit=200`,
      signal,
    ),
    count('minmagnitude=5&starttime=1973-01-01'),
    count('minmagnitude=6&starttime=1900-01-01'),
    getJson(
      `${USGS_BASE}/fdsnws/event/1/query?format=geojson&${near}&minmagnitude=2.5&starttime=${since30}&orderby=time&limit=50`,
      signal,
    ).catch(() => null),
  ]);
  const events: EarthquakeEvent[] = parseUsgsFeed(past, { fetchedAt: new Date().toISOString(), sourceUrl: 'usgs' }).events;
  const recentEvents: EarthquakeEvent[] = recent
    ? parseUsgsFeed(recent, { fetchedAt: new Date().toISOString(), sourceUrl: 'usgs' }).events
    : [];
  return { design: parseNehrp(design), events, m5, m6, recent: recentEvents };
}

export default function EarthquakeRiskPage() {
  const { locale } = useI18n();
  const m = QUAKE_RISK_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const intl = LOCALES[locale].intl;
  const num = (n: number, d: number) => n.toLocaleString(intl, { minimumFractionDigits: d, maximumFractionDigits: d });
  const formatMag = (v: number | null | undefined) => (v == null ? '—' : num(v, 1));
  const usgsPlace = QUAKE_SIZE_MESSAGES[locale].place;
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const q = usePolled(
    useCallback((s: AbortSignal) => loadRisk(place.lat, place.lon, s), [place.lat, place.lon]),
    24 * 3_600_000,
    'earthquake hazard',
    `${place.lat},${place.lon}`,
  );
  const d = q.data;
  const mmi = d?.design ? intensity(pgaToMmi(d.design.pgaG)) : null;
  const biggest = d?.events[0];
  const m6 = d?.events.filter((e) => (e.ext.magnitude ?? 0) >= 6).length ?? 0;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, m.parent, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && <LocalError locale={locale} title={m.errorTitle} message={m.errorMessage ?? q.error.message} onRetry={q.refresh} />}

      {d && (
        <>
          {d.design && mmi ? (
            <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
              <h2 id="sum-heading" className="text-2xl">
                {d.design.sdc && m.sdc[d.design.sdc] ? m.sdcHeading(d.design.sdc, m.sdc[d.design.sdc]!.level) : m.hazardHeading}
              </h2>
              <p className="mt-2">{d.design.sdc ? (m.sdc[d.design.sdc]?.text ?? '') : ''}</p>
              <p className="mt-3">
                {m.design(pctFmt(intl, Math.round(d.design.pgaG * 100) / 100), mmi.roman, m.mmi[mmi.level - 1]!).map((part, i) => (
                  <Fragment key={i}>{part.bold ? <strong>{part.text}</strong> : part.text}</Fragment>
                ))}
              </p>
            </section>
          ) : (
            <p className="mt-8 max-w-prose border-l-4 border-border bg-surface px-5 py-4">{m.notUs(placeName)}</p>
          )}

          {(d.m5 !== null || d.m6 !== null) && (
            <section aria-labelledby="odds-heading" className="mt-10 max-w-3xl">
              <h2 id="odds-heading" className="text-2xl">
                {m.oddsHeading}
              </h2>
              <ul className="mt-3 list-none space-y-3 p-0" id="quake-odds">
                {d.m5 !== null && (
                  <li>
                    <span className="font-medium">{m.m5}</span>
                    {m.m5Note}
                    {d.m5 === 0
                      ? m.none(1973)
                      : m.rate(d.m5, 1973, num(Math.round(yearsBetween(d.m5, YEARS_M5)! * 10) / 10, Number.isInteger(Math.round(yearsBetween(d.m5, YEARS_M5)! * 10) / 10) ? 0 : 1), m.odds(chanceInYears(d.m5, YEARS_M5, 30), num))}
                  </li>
                )}
                {d.m6 !== null && (
                  <li>
                    <span className="font-medium">{m.m6}</span>
                    {m.m6Note}
                    {d.m6 === 0
                      ? m.none(1900)
                      : m.rate(d.m6, 1900, num(Math.round(yearsBetween(d.m6, YEARS_M6)!), 0), m.odds(chanceInYears(d.m6, YEARS_M6, 30), num))}
                  </li>
                )}
              </ul>
              <p className="mt-2 text-sm text-muted">
                {m.oddsNote}
              </p>
            </section>
          )}

          <section aria-labelledby="recent-heading" className="mt-10 max-w-3xl">
            <h2 id="recent-heading" className="text-2xl">
              {m.recentHeading}
            </h2>
            {d.recent.length === 0 ? (
              <p className="mt-2">{m.noRecent}</p>
            ) : (
              <>
                <p className="mt-2">
                  {m.recentCount(d.recent.length >= 50 ? m.atLeast(50) : String(d.recent.length), formatMag(Math.max(...d.recent.map((e) => e.ext.magnitude ?? 0))))}
                </p>
                <ul className="mt-2 list-none p-0" id="recent-quakes">
                  {d.recent.slice(0, 5).map((e) => (
                    <li key={e.id} className="border-t border-border py-2">
                      <Link to={`/earthquakes/${e.providerEventId}`}>
                        M {formatMag(e.ext.magnitude)} {e.place ? usgsPlace(e.place) : m.unnamed}
                      </Link>
                      <span className="text-sm text-muted">, {m.ago(e.occurredAt, nowMs)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section aria-labelledby="hist-heading" className="mt-10">
            <h2 id="hist-heading" className="text-2xl">
              {m.histHeading}
            </h2>
            {d.events.length === 0 ? (
              <p className="mt-2">{m.noHistory}</p>
            ) : (
              <>
                <p className="mt-2">
                  {m.histCount(
                    d.events.length >= 200 ? m.atLeast(200) : String(d.events.length),
                    m6,
                    formatMag(biggest!.ext.magnitude),
                    biggest!.place ? usgsPlace(biggest!.place) : '',
                    new Date(biggest!.occurredAt).getUTCFullYear(),
                  )}
                </p>
                <ul className="mt-3 max-w-3xl list-none p-0">
                  {d.events.slice(0, 8).map((e) => (
                    <li key={e.id} className="border-t border-border py-2">
                      <Link to={`/earthquakes/${e.providerEventId}`}>
                        M {formatMag(e.ext.magnitude)} {e.place ? usgsPlace(e.place) : m.unnamed}
                      </Link>
                      <span className="text-sm text-muted">, {new Date(e.occurredAt).getUTCFullYear()}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whatHeading}</h2>
        <p className="mt-3">{m.what}</p>
        <p className="mt-3">
          <Rich text={m.soil} />
        </p>
        <p className="mt-3 text-sm text-muted">{m.data}</p>
      </section>
      <LocalFaq locale={locale} heading={m.faqHeading} items={m.faq} />
      <LocaleNote />
    </div>
  );
}

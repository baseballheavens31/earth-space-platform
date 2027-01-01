import { useCallback, useMemo } from 'react';
import { PageHeader } from '../components/PageHeader';
import { richText } from '../components/PageFaq';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { beaufort, hourly, kmhToMph, loadNwsLocal } from '../lib/batch7';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import { WIND_FORECAST_MESSAGES } from '../i18n/messages/windForecast';

export default function WindForecastPage() {
  const { locale } = useI18n();
  const m = WIND_FORECAST_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const nowMs = useNow(15 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(useCallback((s: AbortSignal) => loadNwsLocal(place.lat, place.lon, s, false), [place.lat, place.lon]), 30 * 60_000, 'wind forecast', `${place.lat},${place.lon}`);
  const rows = useMemo(() => {
    if (!q.data) return [];
    const sp = hourly(q.data.grid.windSpeed ?? [], nowMs, 48), gu = hourly(q.data.grid.windGust ?? [], nowMs, 48), di = hourly(q.data.grid.windDirection ?? [], nowMs, 48);
    return sp.map((s, i) => ({ t: s.t, mph: s.v !== null ? kmhToMph(s.v) : null, gust: gu[i]!.v !== null ? kmhToMph(gu[i]!.v!) : null, dir: di[i]!.v }));
  }, [q.data, nowMs]);
  const valid = rows.filter((r) => r.mph !== null);
  const peak = valid.reduce<(typeof rows)[number] | null>((a, r) => ((r.gust ?? r.mph!) > (a ? a.gust ?? a.mph! : -1) ? r : a), null);
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const h23 = locale === 'en' ? {} : { hourCycle: 'h23' as const };
  const fmt = (t: number) => new Intl.DateTimeFormat(intl, { weekday: 'short', hour: 'numeric', ...h23, timeZone: place.tz ?? undefined }).format(new Date(t));
  const hourOnly = (t: number) => new Intl.DateTimeFormat(intl, { hour: 'numeric', ...h23, timeZone: place.tz ?? undefined }).format(new Date(t));
  // Speeds shown in mph in English and km/h elsewhere; the chart scales in the same unit.
  const show = (mph: number) => (locale === 'en' ? mph : mph * 1.609344);
  const speed = (mph: number) => new Intl.NumberFormat(intl).format(Math.round(show(mph)));
  const dirWord = (deg: number) => m.compass[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16]!;
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const maxV = Math.max(20, ...valid.map((r) => r.gust ?? r.mph!));

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: m.crumb }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && <ErrorState title={m.unavailable} message={locale === 'en' ? q.error.message : m.errorText} onRetry={q.refresh} />}
      {!q.loading && !q.error && (q.data === null || valid.length === 0) && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">{m.noForecast(placeName)}</p>
      )}

      {peak && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {m.windiest(fmt(peak.t), speed(peak.mph!), peak.gust ? speed(peak.gust) : null)}
            </h2>
            <p className="mt-2">
              {m.from(peak.dir !== null ? dirWord(peak.dir) : null, m.beaufort[beaufort(peak.mph!).force]!, beaufort(peak.mph!).force)}
              {(peak.gust ?? 0) >= 45 ? ` ${m.gustWarning}` : ''}
            </p>
          </section>

          <figure className="mt-8 overflow-x-auto" role="region" aria-label={m.chartRegion} tabIndex={0}>
            <svg viewBox={`0 0 ${rows.length * 18} 200`} className="h-52 min-w-[48rem]" role="img" aria-label={m.chartLabel}>
              {rows.map((r, i) => {
                if (r.mph === null) return null;
                const h = (v: number) => (show(v) / show(maxV)) * 150;
                return (
                  <g key={r.t} transform={`translate(${i * 18 + 9},0)`}>
                    {r.gust !== null && <rect x="-5" y={170 - h(r.gust)} width="10" height={h(r.gust)} fill="#1f6fb2" fillOpacity="0.25" />}
                    <rect x="-5" y={170 - h(r.mph)} width="10" height={h(r.mph)} fill="#1f6fb2" />
                    {r.dir !== null && i % 3 === 0 && (
                      <path d="M0,-6 L4,4 L0,1 L-4,4 Z" transform={`translate(0,${160 - h(r.gust ?? r.mph) - 8}) rotate(${r.dir + 180})`} className="fill-current" />
                    )}
                    {i % 6 === 0 && <text y="192" textAnchor="middle" className="fill-muted text-[11px]">{hourOnly(r.t)}</text>}
                  </g>
                );
              })}
            </svg>
          </figure>
          <p className="text-sm text-muted">{m.legend(speed(maxV))}</p>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.feelHeading}</h2>
        <ul className="mt-3 list-disc pl-5">
          {m.feel.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p className="mt-3">{richText(m.explain)}</p>
        <p className="mt-3 text-sm text-muted">{q.data?.source === 'model' ? m.sourceModel : m.sourceNws}</p>
      </section>
      <LocaleNote />
    </div>
  );
}

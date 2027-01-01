import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { alternates } from '../i18n/twins';
import { placeQuery } from '../lib/places';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { OPEN_METEO_ARCHIVE_BASE } from '../lib/config';
import { bestMonths, FROM, monthlyWeather, TO, type Taste } from '../lib/bestMonth';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import { BEST_MONTH_MESSAGES } from '../i18n/messages/bestMonth';

type Daily = Parameters<typeof monthlyWeather>[0];

export default function BestTimeToVisitPage() {
  const { locale, f } = useI18n();
  const m = BEST_MONTH_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const now = new Date(useNow(60_000));
  const { place, setPlace } = usePlace();
  const [daily, setDaily] = useState<Daily | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [taste, setTaste] = useState<Taste>('mild');

  useEffect(() => {
    const ctl = new AbortController();
    setDaily(null);
    setError(false);
    fetch(
      `${OPEN_METEO_ARCHIVE_BASE}/v1/archive?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&start_date=${FROM}&end_date=${TO}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,sunshine_duration,daylight_duration,dew_point_2m_mean&timezone=auto`,
      { signal: ctl.signal },
    )
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const j = (await r.json()) as { daily?: Daily };
        if (!j.daily?.time?.length) throw new Error('empty');
        setDaily(j.daily);
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setError(true);
      });
    return () => ctl.abort();
  }, [place.lat, place.lon, attempt]);

  const months = useMemo(() => (daily ? monthlyWeather(daily, taste) : null), [daily, taste]);
  const best = months ? bestMonths(months) : [];
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const monthName = (mo: number) =>
    new Intl.DateTimeFormat(intl, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, mo - 1, 15)));
  const list = new Intl.ListFormat(intl, { type: 'conjunction' }).format(best.map(monthName));
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const mm = (x: number) => (locale === 'en' ? `${f.int(Math.round(x))} mm (${f.num(x / 25.4, 1)} in)` : `${f.int(Math.round(x))} mm`);
  const hm = (h: number) => `${Math.floor(h)} h ${String(Math.round((h % 1) * 60) % 60).padStart(2, '0')}`;
  const wettest = months ? months.reduce((a, b) => (b.rain > a.rain ? b : a)) : null;
  const driest = months ? months.reduce((a, b) => (b.rain < a.rain ? b : a)) : null;
  const muggiest = months ? months.reduce((a, b) => ((b.muggy ?? 0) > (a.muggy ?? 0) ? b : a)) : null;
  const tMax = months ? Math.max(...months.map((x) => x.high)) : 0;
  const tMin = months ? Math.min(...months.map((x) => x.low)) : 0;
  const rMax = months ? Math.max(10, ...months.map((x) => x.rain)) : 10;
  const temp = (c: number) =>
    locale === 'en' ? `${f.int(Math.round(c))} °C (${f.int(Math.round((c * 9) / 5 + 32))} °F)` : `${f.int(Math.round(c))} °C`;

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <fieldset className="mt-6">
        <legend className="text-sm">{m.tasteLabel}</legend>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {(['cool', 'mild', 'warm'] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={taste === t}
              onClick={() => setTaste(t)}
              className={`rounded-full border px-3 py-1.5 text-sm ${taste === t ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
            >
              {m.tastes[t]}
            </button>
          ))}
        </div>
      </fieldset>

      {!daily && !error && <LoadingBlock label={m.loading} />}
      {error && <ErrorState title={m.unavailable} message={m.retry} onRetry={() => setAttempt((a) => a + 1)} />}
      {months && (
        <>
          <p id="best-months" className="mt-8 max-w-prose font-display text-2xl" aria-live="polite">
            {m.best(list, placeName || m.yourPlace)}
          </p>
          {wettest && driest && muggiest && (
            <p className="mt-3 max-w-prose" id="visit-summary">
              {m.wettest(monthName(wettest.month), mm(wettest.rain), f.int(Math.round(wettest.wetDays)))}{' '}
              {m.driest(monthName(driest.month), mm(driest.rain))}{' '}
              {muggiest.muggy != null && muggiest.muggy >= 0.1 ? m.muggiest(monthName(muggiest.month), f.pct(muggiest.muggy)) : m.muggyNone}
            </p>
          )}
          <figure className="mt-6 max-w-3xl">
            <div className="overflow-x-auto" tabIndex={0}>
              <svg viewBox="0 0 600 220" className="w-full min-w-[34rem]" role="img" aria-label={m.chartLabel(placeName || m.yourPlace)}>
                {months.map((x, k) => {
                  const h = (x.rain / rMax) * 150;
                  return <rect key={`r${x.month}`} x={k * 50 + 12} y={180 - h} width="26" height={h} fill="#5b8fd6" opacity="0.45" />;
                })}
                {(['high', 'low'] as const).map((key) => (
                  <polyline
                    key={key}
                    fill="none"
                    stroke={key === 'high' ? '#d0532c' : '#2f6db3'}
                    strokeWidth="2.5"
                    points={months.map((x, k) => `${k * 50 + 25},${180 - ((x[key] - tMin) / Math.max(1, tMax - tMin)) * 150}`).join(' ')}
                  />
                ))}
                {months.map((x, k) => (
                  <g key={`l${x.month}`} fontSize="12" textAnchor="middle" fill="currentColor">
                    <text x={k * 50 + 25} y={174 - ((x.high - tMin) / Math.max(1, tMax - tMin)) * 150}>
                      {f.int(Math.round(x.high))}°
                    </text>
                    <text x={k * 50 + 25} y={198}>
                      {new Intl.DateTimeFormat(intl, { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, x.month - 1, 15)))}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
            <figcaption className="mt-1 flex flex-wrap gap-4 text-sm text-muted">
              <span>
                <span aria-hidden="true" className="mr-1 inline-block h-0.5 w-4 bg-[#d0532c] align-middle" />
                {m.chartKey.high}
              </span>
              <span>
                <span aria-hidden="true" className="mr-1 inline-block h-0.5 w-4 bg-[#2f6db3] align-middle" />
                {m.chartKey.low}
              </span>
              <span>
                <span aria-hidden="true" className="mr-1 inline-block h-3 w-3 bg-[#5b8fd6] opacity-45 align-middle" />
                {m.chartKey.rain}
              </span>
            </figcaption>
          </figure>
          <section aria-labelledby="months" className="mt-8">
            <h2 id="months" className="text-xl">
              {m.tableHeading}
            </h2>
            <div className="mt-3 overflow-x-auto" tabIndex={0} aria-labelledby="months">
              <table className="min-w-[52rem] text-left tabular-nums">
                <thead>
                  <tr className="text-sm text-muted">
                    {(['month', 'high', 'low', 'wet', 'rain', 'sun', 'daylight', 'muggy', 'score'] as const).map((c) => (
                      <th key={c} scope="col" className="py-2 pr-4 font-normal">
                        {m.cols[c]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {months.map((mo) => {
                    const top = best.includes(mo.month);
                    return (
                      <tr key={mo.month} className={`border-t border-border ${top ? 'bg-surface-2 font-medium' : ''}`}>
                        <th scope="row" className="py-2 pr-4 font-medium">
                          {monthName(mo.month)}
                          {top && <span className="ml-2 rounded bg-accent px-1.5 py-0.5 text-xs text-on-accent">{m.bestBadge}</span>}
                        </th>
                        <td className="py-2 pr-4">{temp(mo.high)}</td>
                        <td className="py-2 pr-4">{temp(mo.low)}</td>
                        <td className="py-2 pr-4">{f.int(Math.round(mo.wetDays))}</td>
                        <td className="py-2 pr-4 whitespace-nowrap">{mm(mo.rain)}</td>
                        <td className="py-2 pr-4">{`${f.num(mo.sun, 1)} h`}</td>
                        <td className="py-2 pr-4">{mo.daylight == null ? '—' : hm(mo.daylight)}</td>
                        <td className="py-2 pr-4">{mo.muggy == null ? '—' : f.pct(mo.muggy)}</td>
                        <td className="py-2 pr-4">{f.num(mo.score, 1)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
          <p className="mt-4 max-w-prose">
            {m.seaPre}
            <Link to={(alternates('/sea-temperature')[locale] ?? '/sea-temperature') + `?${placeQuery(place)}`}>{m.seaLink}</Link>.
          </p>
        </>
      )}

      {/* True without the weather records, so it is in the prerendered HTML too. */}
      <section aria-labelledby="read" className="mt-12 max-w-prose" id="visit-read">
        <h2 id="read" className="text-xl">
          {m.readHeading}
        </h2>
        <p className="mt-3">{m.read}</p>
      </section>

      <section aria-labelledby="how" className="mt-10 max-w-prose">
        <h2 id="how" className="text-xl">
          {m.howHeading}
        </h2>
        <p className="mt-3">{m.how}</p>
        <p className="mt-3">{m.limits}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </article>
  );
}

import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { loadLongRecordStation, loadMonthly } from '../lib/acis';
import { tidyAcisName } from '../lib/batch3';
import { parseMonthly, type MonthClimate } from '../lib/batch6';
import { OPEN_METEO_ARCHIVE_BASE } from '../lib/config';
import { annualFromMonths, era5MonthlyNormals } from '../lib/era5Normals';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import { CLIMATE_NORMALS_MESSAGES } from '../i18n/messages/climateNormals';
import { homeCrumb, LocalFaq, RetryButton } from '../i18n/batches/t02Shared';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

type Source = { kind: 'station'; name: string; miles: number } | { kind: 'era5' };

/** ERA5 averages for 1991-2020 at the place, for anywhere without a US station. */
async function loadEra5(lat: number, lon: number, signal: AbortSignal): Promise<MonthClimate[]> {
  let r: Response;
  try {
    r = await fetch(
      `${OPEN_METEO_ARCHIVE_BASE}/v1/archive?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&start_date=1991-01-01&end_date=2020-12-31&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&temperature_unit=fahrenheit&precipitation_unit=inch&timezone=auto`,
      { signal },
    );
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new Error('Could not reach the Open-Meteo weather archive.');
  }
  if (!r.ok) throw new Error(`The Open-Meteo weather archive responded with an error (HTTP ${r.status}).`);
  return era5MonthlyNormals(await r.json());
}

export default function ClimateNormalsPage() {
  const { locale } = useI18n();
  const t = CLIMATE_NORMALS_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(t.pageTitle);
  const intl = en ? 'en-US' : LOCALES[locale].intl;
  const nf = (n: number, dp: number) => (en ? n.toFixed(dp) : new Intl.NumberFormat(intl, { minimumFractionDigits: dp, maximumFractionDigits: dp }).format(n));
  // Month names: the page's short English names, or the language's own ("jul.", "Juli").
  const monthShort = (i: number) => (en ? MONTHS[i]! : new Intl.DateTimeFormat(intl, { month: 'short', timeZone: 'UTC' }).format(Date.UTC(2001, i, 15)));
  const monthLong = (i: number) => (en ? MONTHS[i]! : new Intl.DateTimeFormat(intl, { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2001, i, 15)));
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(
    useCallback(
      async (s: AbortSignal): Promise<{ source: Source; months: MonthClimate[] }> => {
        // A US station's official normals first; ACIS errors fall through to the worldwide averages too.
        const st = await loadLongRecordStation(place.lat, place.lon, s).catch((e: Error) => {
          if (e.name === 'AbortError') throw e;
          return null;
        });
        if (st) {
          const months = parseMonthly(await loadMonthly(st.uid, new Date().getUTCFullYear() - 1, s));
          if (months.some((x) => x.highNormal !== null))
            return { source: { kind: 'station', name: tidyAcisName(st.name), miles: Math.round(st.km * 0.621371) }, months };
        }
        return { source: { kind: 'era5' }, months: await loadEra5(place.lat, place.lon, s) };
      },
      [place.lat, place.lon],
    ),
    24 * 3_600_000,
    'climate normals',
    `${place.lat},${place.lon}`,
  );
  const [unitPick, setUnitPick] = useState<'F' | 'C' | null>(null);
  const station = q.data?.source.kind === 'station';
  // Fahrenheit and inches for US stations, Celsius and millimetres elsewhere, unless the reader picks.
  const unit = unitPick ?? (!en || (q.data && !station) ? 'C' : 'F');
  const metric = unit === 'C';
  const tv = (f: number) => (metric ? ((f - 32) * 5) / 9 : f);
  const deg = (f: number | null, dp = 0) => (f !== null ? `${nf(tv(f), dp)}${en ? '' : ' '}°${unit}` : '—');
  const rainV = (inch: number | null, dpIn = 2) => (inch !== null ? (metric ? (en ? Math.round(inch * 25.4).toString() : nf(Math.round(inch * 25.4), 0)) : nf(inch, dpIn)) : '—');
  const snowV = (inch: number | null) => (inch !== null ? (metric ? nf(inch * 2.54, 0) : nf(inch, 1)) : '—');
  const rainUnit = metric ? 'mm' : 'in', snowUnit = metric ? 'cm' : 'in';

  const m = q.data?.months ?? [];
  const has = m.some((x) => x.highNormal !== null);
  const yr = annualFromMonths(m);
  const hot = m.reduce<MonthClimate | null>((a, x) => (x.highNormal !== null && (!a || x.highNormal > a.highNormal!) ? x : a), null);
  const cold = m.reduce<MonthClimate | null>((a, x) => (x.lowNormal !== null && (!a || x.lowNormal < a.lowNormal!) ? x : a), null);
  const wet = m.reduce<MonthClimate | null>((a, x) => (x.pcpnNormal !== null && (!a || x.pcpnNormal > a.pcpnNormal!) ? x : a), null);
  const tMax = Math.max(...m.map((x) => x.highNormal ?? -99)), tMin = Math.min(...m.map((x) => x.lowNormal ?? 199));
  const W = 600, H = 200;
  const y = (t: number) => H - ((t - tMin) / Math.max(1, tMax - tMin)) * (H - 20) - 10;
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const where = q.data?.source.kind === 'station' ? q.data.source.name : placeName;

  return (
    <div>
      <PageHeader
        crumbs={en ? [{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: t.crumb }] : [homeCrumb(locale), { label: t.crumb }]}
        title={t.title}
        lede={t.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label={t.loading} />}
      {q.error && !q.data &&
        (en ? (
          <ErrorState title={t.errorTitle} message={q.error.message} onRetry={q.refresh} />
        ) : (
          <ErrorState title={t.errorTitle} message={t.errorText}>
            <RetryButton locale={locale} onRetry={q.refresh} />
          </ErrorState>
        ))}
      {!q.loading && !q.error && q.data && !has && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">{t.none(placeName)}</p>
      )}

      {q.data && has && (
        <>
          <section aria-labelledby="sum-heading" aria-live="polite" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {t.yearAt(where)}
            </h2>
            <p className="mt-2">
              {t.summary({
                ...(hot ? { hot: { month: monthLong(hot.month - 1), deg: deg(hot.highNormal) } } : {}),
                ...(cold ? { cold: { month: monthLong(cold.month - 1), deg: deg(cold.lowNormal) } } : {}),
                ...(yr.pcpn !== null
                  ? {
                      pcpn: {
                        amount: metric ? Math.round(yr.pcpn * 25.4).toLocaleString(intl) : nf(yr.pcpn, 0),
                        unit: rainUnit,
                      },
                      ...(wet ? { wet: monthLong(wet.month - 1) } : {}),
                      ...(yr.snow !== null && yr.snow >= 1 ? { snow: { amount: snowV(yr.snow), unit: snowUnit } } : {}),
                    }
                  : {}),
              })}
            </p>
            <p className="mt-2 text-sm text-muted">
              {q.data.source.kind === 'station'
                ? t.stationNote(
                    en ? `${q.data.source.miles} miles` : `${Math.round(q.data.source.miles * 1.609344).toLocaleString(intl)} km`,
                    placeName,
                  )
                : t.era5Note(placeName)}
            </p>
          </section>

          <fieldset className="mt-6">
            <legend className="text-sm text-muted">{t.units}</legend>
            <div className="mt-1 flex gap-1.5">
              {(en ? (['F', 'C'] as const) : (['C', 'F'] as const)).map((u) => (
                <button
                  key={u}
                  type="button"
                  aria-pressed={unit === u}
                  onClick={() => setUnitPick(u)}
                  className={`rounded-md border px-2.5 py-1.5 text-sm ${unit === u ? 'border-trace bg-surface-2 font-medium' : 'border-border'}`}
                >
                  {u === 'F' ? t.imperial : t.metric}
                </button>
              ))}
            </div>
          </fieldset>

          <figure className="mt-6">
            <svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full max-w-2xl" role="img" aria-label={t.chartLabel(unit)}>
              {m.map((x, i) => {
                const cx = 25 + (i * (W - 50)) / 11;
                return x.highNormal !== null && x.lowNormal !== null ? (
                  <g key={x.month}>
                    <line x1={cx} x2={cx} y1={y(x.highNormal)} y2={y(x.lowNormal)} stroke="#e0a63a" strokeWidth="14" strokeLinecap="round" />
                    <text x={cx} y={y(x.highNormal) - 10} textAnchor="middle" className="fill-current text-[12px]">{Math.round(tv(x.highNormal))}°</text>
                    <text x={cx} y={y(x.lowNormal) + 20} textAnchor="middle" className="fill-muted text-[12px]">{Math.round(tv(x.lowNormal))}°</text>
                    <text x={cx} y={H + 20} textAnchor="middle" className="fill-muted text-[12px]">{monthShort(i)}</text>
                  </g>
                ) : null;
              })}
            </svg>
            <figcaption className="text-sm text-muted">{t.chartCaption}</figcaption>
          </figure>

          <div className="mt-8 overflow-x-auto" role="region" aria-label={t.tableRegion} tabIndex={0}>
            <table className="w-full min-w-[34rem] text-left">
              <caption className="sr-only">{t.tableCaption}</caption>
              <thead className="text-sm text-muted">
                <tr>
                  {[t.cols.month, t.cols.high, t.cols.low, t.cols.avg, t.cols.rain(rainUnit), ...(station ? [t.cols.snow(snowUnit)] : [])].map((h) => (
                    <th key={h} scope="col" className="py-2 pr-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {m.map((x) => (
                  <tr key={x.month} className="border-t border-border tabular-nums">
                    <th scope="row" className="py-2 pr-3 font-normal">{monthShort(x.month - 1)}</th>
                    <td className="py-2 pr-3">{deg(x.highNormal)}</td>
                    <td className="py-2 pr-3">{deg(x.lowNormal)}</td>
                    <td className="py-2 pr-3">{deg(x.avgNormal, 1)}</td>
                    <td className="py-2 pr-3">{rainV(x.pcpnNormal)}</td>
                    {station && <td className="py-2">{snowV(x.snowNormal)}</td>}
                  </tr>
                ))}
                <tr className="border-t-2 border-border font-medium tabular-nums">
                  <th scope="row" className="py-2 pr-3">{t.year}</th>
                  <td className="py-2 pr-3">{deg(yr.high)}</td>
                  <td className="py-2 pr-3">{deg(yr.low)}</td>
                  <td className="py-2 pr-3">{deg(yr.avg, 1)}</td>
                  <td className="py-2 pr-3">{rainV(yr.pcpn, 1)}</td>
                  {station && <td className="py-2">{snowV(yr.snow)}</td>}
                </tr>
              </tbody>
            </table>
          </div>
          {!station && <p className="mt-2 text-sm text-muted">{t.noSnow}</p>}
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{t.whatHeading}</h2>
        <p className="mt-3">{t.what1}</p>
        <p className="mt-3">{t.what2}</p>
        <p className="mt-3">
          {t.what3[0]}
          <Link to="/this-year-vs-normal">{t.what3[1]}</Link>
          {t.what3[2]}
          <Link to="/weather-records-today">{t.what3[3]}</Link>
          {t.what3[4]}
        </p>
        <p className="mt-3 text-sm text-muted">{t.credit}</p>
      </section>
      <LocalFaq locale={locale} items={t.faq} />
      <LocaleNote />
    </div>
  );
}

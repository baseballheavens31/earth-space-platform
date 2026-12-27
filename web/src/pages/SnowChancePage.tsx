import { useEffect, useId, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { OPEN_METEO_ARCHIVE_BASE } from '../lib/config';
import { FIRST_YEAR, isoFor, LAST_YEAR, ON_GROUND_M, parseMonthDay, snowOdds, snowYear, type SnowYear } from '../lib/snowChance';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { SNOW_CHANCE_MESSAGES } from '../i18n/messages/snowChance';

const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => LAST_YEAR - i);

export default function SnowChancePage() {
  const { locale, f } = useI18n();
  const m = SNOW_CHANCE_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const id = useId();
  const now = new Date(useNow(60_000));
  const { place, setPlace } = usePlace();
  const [params, setParams] = useSearchParams();
  const md = parseMonthDay(params.get('date')) ?? { month: 12, day: 25 };
  const [rows, setRows] = useState<SnowYear[]>([]);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;

  useEffect(() => {
    const ctl = new AbortController();
    setRows([]);
    setError(false);
    const got: SnowYear[] = [];
    let failed = 0;
    const one = async (year: number) => {
      const d = isoFor(year, md.month, md.day);
      const r = await fetch(
        `${OPEN_METEO_ARCHIVE_BASE}/v1/archive?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&start_date=${d}&end_date=${d}&hourly=snow_depth&daily=snowfall_sum&models=era5_land&timezone=auto`,
        { signal: ctl.signal },
      );
      if (!r.ok) throw new Error(String(r.status));
      got.push(snowYear(year, await r.json()));
      setRows([...got]);
    };
    // A few at a time, to stay well inside the free API's per-minute limit.
    (async () => {
      const queue = [...YEARS];
      const worker = async () => {
        while (queue.length && !ctl.signal.aborted) {
          const y = queue.shift()!;
          try {
            await one(y);
          } catch (e) {
            if ((e as Error).name === 'AbortError') return;
            failed++;
          }
        }
      };
      await Promise.all([worker(), worker(), worker(), worker()]);
      if (!ctl.signal.aborted && failed > 3) setError(true);
    })();
    return () => ctl.abort();
  }, [place.lat, place.lon, md.month, md.day, attempt]);

  const dateName = new Intl.DateTimeFormat(intl, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(2024, md.month - 1, md.day)),
  );
  const setDate = (month: number, day: number) => {
    const max = new Date(Date.UTC(2024, month, 0)).getUTCDate();
    const next = new URLSearchParams(params);
    next.set('date', `${String(month).padStart(2, '0')}-${String(Math.min(day, max)).padStart(2, '0')}`);
    setParams(next, { replace: true });
  };
  const done = rows.length === YEARS.length;
  const odds = snowOdds(rows);
  const sorted = [...rows].sort((a, b) => b.year - a.year);
  const cm = (metres: number) => `${f.int(Math.round(metres * 100))} cm`;
  const select = 'mt-1 rounded-lg border border-border bg-surface px-3 py-2 text-base';

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <fieldset className="mt-6">
        <legend className="text-sm">{m.dateLabel}</legend>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <label className="sr-only" htmlFor={`${id}-d`}>
            {m.dateLabel}
          </label>
          <select id={`${id}-d`} value={md.day} onChange={(e) => setDate(md.month, Number(e.target.value))} className={select}>
            {Array.from({ length: new Date(Date.UTC(2024, md.month, 0)).getUTCDate() }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor={`${id}-m`}>
            {m.dateLabel}
          </label>
          <select id={`${id}-m`} value={md.month} onChange={(e) => setDate(Number(e.target.value), md.day)} className={select}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((mo) => (
              <option key={mo} value={mo}>
                {new Intl.DateTimeFormat(intl, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, mo - 1, 15)))}
              </option>
            ))}
          </select>
          {!(md.month === 12 && md.day === 25) && (
            <button type="button" onClick={() => setDate(12, 25)} className="rounded-lg border border-border px-3 py-2 hover:border-accent">
              {m.christmas}
            </button>
          )}
        </div>
      </fieldset>

      {error && <ErrorState title={m.unavailable} message={m.retry} onRetry={() => setAttempt((a) => a + 1)} />}
      {!error && !done && (
        <p className="mt-8 text-muted" role="status">
          {m.loading(rows.length, YEARS.length)}
        </p>
      )}
      {!error && done && (
        <section id="snow-odds" className="mt-8 max-w-prose" aria-live="polite">
          <p className="font-display text-2xl">{m.odds(odds.onGround, odds.years, dateName)}</p>
          <p className="mt-2">
            {m.fell(odds.fell, odds.years)} {odds.lastWhite ? m.lastWhite(odds.lastWhite) : m.neverWhite}
          </p>
        </section>
      )}
      {!error && done && (
        <section aria-labelledby="years" className="mt-10">
          <h2 id="years" className="text-xl">
            {m.yearsHeading}
          </h2>
          <div className="mt-3 overflow-x-auto" tabIndex={0} aria-labelledby="years">
            <table className="min-w-[24rem] text-left tabular-nums">
              <thead>
                <tr className="text-sm text-muted">
                  <th scope="col" className="py-2 pr-6 font-normal">
                    {m.cols.year}
                  </th>
                  <th scope="col" className="py-2 pr-6 font-normal">
                    {m.cols.ground}
                  </th>
                  <th scope="col" className="py-2 font-normal">
                    {m.cols.fell}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((y) => (
                  <tr key={y.year} className={`border-t border-border ${(y.depth ?? 0) >= ON_GROUND_M ? 'font-medium' : ''}`}>
                    <th scope="row" className="py-1.5 pr-6 font-normal">
                      {y.year}
                    </th>
                    <td className="py-1.5 pr-6">{y.depth == null ? '—' : cm(y.depth)}</td>
                    <td className="py-1.5">{y.fell == null ? '—' : `${f.num(y.fell, 1)} cm`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section aria-labelledby="how" className="mt-12 max-w-prose">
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

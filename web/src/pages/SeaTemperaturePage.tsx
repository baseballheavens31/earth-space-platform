import { useEffect, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { OPEN_METEO_MARINE_BASE } from '../lib/config';
import {
  distanceKm,
  fromPoint,
  parseMarine,
  seaMonths,
  swimFeel,
  usualFor,
  wetsuitFor,
  type SeaHistory,
  type SeaReport,
} from '../lib/seaTemp';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { SEA_TEMP_MESSAGES } from '../i18n/messages/seaTemp';

type State = { kind: 'loading' } | { kind: 'error' } | { kind: 'none' } | { kind: 'ok'; sea: SeaReport };

export default function SeaTemperaturePage() {
  const { locale, f } = useI18n();
  const m = SEA_TEMP_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const now = new Date(useNow(60_000));
  const { place, setPlace } = usePlace();
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctl = new AbortController();
    setState({ kind: 'loading' });
    fetch(
      `${OPEN_METEO_MARINE_BASE}/v1/marine?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&current=sea_surface_temperature,wave_height,wave_direction,wave_period&hourly=sea_surface_temperature&daily=wave_height_max,wave_direction_dominant,wave_period_max&forecast_days=7&timezone=auto&cell_selection=sea`,
      { signal: ctl.signal },
    )
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const sea = parseMarine(await r.json());
        setState(sea ? { kind: 'ok', sea } : { kind: 'none' });
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setState({ kind: 'error' });
      });
    return () => ctl.abort();
  }, [place.lat, place.lon, attempt]);

  // Past daily means start in late 2022 in the marine API; whole years from 2023 to last year.
  const lastYear = now.getUTCFullYear() - 1;
  const years = `2023–${lastYear}`;
  const [hist, setHist] = useState<SeaHistory | null | 'loading' | 'error'>('loading');
  useEffect(() => {
    const ctl = new AbortController();
    setHist('loading');
    fetch(
      `${OPEN_METEO_MARINE_BASE}/v1/marine?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&daily=sea_surface_temperature_mean&start_date=2023-01-01&end_date=${lastYear}-12-31&timezone=GMT&cell_selection=sea`,
      { signal: ctl.signal },
    )
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const j = (await r.json()) as { daily?: { time: string[]; sea_surface_temperature_mean: (number | null)[] } };
        setHist(j.daily ? { time: j.daily.time, sst: j.daily.sea_surface_temperature_mean } : null);
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setHist('error');
      });
    return () => ctl.abort();
  }, [place.lat, place.lon, lastYear, attempt]);
  const months = hist && hist !== 'loading' && hist !== 'error' ? seaMonths(hist) : [];
  const lo = Math.min(...months.map((x) => x.mean));
  const hi = Math.max(...months.map((x) => x.mean));
  const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: place.tz ?? undefined }).format(now);
  const usual = hist && hist !== 'loading' && hist !== 'error' ? usualFor(hist, todayKey) : null;

  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const monthName = (mo: number) =>
    new Intl.DateTimeFormat(intl, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2001, mo - 1, 15)));
  const list = (xs: string[]) => new Intl.ListFormat(intl, { style: 'long', type: 'conjunction' }).format(xs);
  const temp = (c: number) => `${f.num(c, 1)} °C (${f.int(Math.round((c * 9) / 5 + 32))} °F)`;
  const metres = (h: number) => `${f.num(h, 1)} m`;
  const secs = (s: number) => `${f.int(Math.round(s))} s`;
  const day = (d: string) =>
    new Intl.DateTimeFormat(intl, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${d}T12:00:00Z`));
  const sea = state.kind === 'ok' ? state.sea : null;
  const away = sea && Number.isFinite(sea.lat) ? distanceKm([place.lat, place.lon], [sea.lat, sea.lon]) : 0;

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {state.kind === 'loading' && <LoadingBlock label={m.loading} />}
      {state.kind === 'error' && <ErrorState title={m.unavailable} message={m.retry} onRetry={() => setAttempt((a) => a + 1)} />}
      {state.kind === 'none' && <p className="mt-8 max-w-prose">{m.noSea}</p>}
      {sea && (
        <>
          <section aria-labelledby="now" className="mt-8">
            <h2 id="now" className="text-xl">
              {m.nowHeading}
            </h2>
            <dl className="mt-3 grid max-w-3xl gap-6 sm:grid-cols-2">
              {sea.sst != null && (
                <div>
                  <dt className="text-sm text-muted">{m.waterTemp}</dt>
                  <dd className="font-display text-3xl">{temp(sea.sst)}</dd>
                  <dd className="mt-1 max-w-prose">{m.feel[swimFeel(sea.sst)]}</dd>
                  {usual != null && (
                    <dd className="mt-1" id="sea-vs-usual">
                      {Math.abs(sea.sst - usual) < 0.5
                        ? m.usualSame
                        : m.vsUsual(`${f.num(Math.abs(sea.sst - usual), 1)} °C`, sea.sst > usual)}
                    </dd>
                  )}
                  <dd className="mt-2" id="sea-wetsuit">
                    <span className="text-sm text-muted">{m.wetsuitLabel}: </span>
                    {m.wetsuit[wetsuitFor(sea.sst)]}
                  </dd>
                </div>
              )}
              {sea.wave != null && (
                <div>
                  <dt className="text-sm text-muted">{m.waves}</dt>
                  <dd className="font-display text-3xl">{sea.wave < 0.1 ? m.calm : metres(sea.wave)}</dd>
                  {sea.wave >= 0.1 && sea.waveDir != null && sea.period != null && (
                    <dd className="mt-1">{m.waveLine(metres(sea.wave), m.from[fromPoint(sea.waveDir)], secs(sea.period))}</dd>
                  )}
                </div>
              )}
            </dl>
            {away >= 3 && <p className="mt-3 text-sm text-muted">{m.offshore(`${f.int(Math.round(away))} km`)}</p>}
          </section>

          <section aria-labelledby="week" className="mt-10">
            <h2 id="week" className="text-xl">
              {m.weekHeading}
            </h2>
            <div className="mt-3 overflow-x-auto" tabIndex={0} aria-labelledby="week">
              <table className="min-w-[32rem] text-left tabular-nums">
                <thead>
                  <tr className="text-sm text-muted">
                    <th scope="col" className="py-2 pr-4 font-normal">
                      {m.cols.day}
                    </th>
                    <th scope="col" className="py-2 pr-4 font-normal">
                      {m.cols.water}
                    </th>
                    <th scope="col" className="py-2 pr-4 font-normal">
                      {m.cols.waves}
                    </th>
                    <th scope="col" className="py-2 pr-4 font-normal">
                      {m.cols.from}
                    </th>
                    <th scope="col" className="py-2 font-normal">
                      {m.cols.period}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sea.days.map((d) => (
                    <tr key={d.date} className="border-t border-border">
                      <th scope="row" className="py-2 pr-4 font-medium">
                        {day(d.date)}
                      </th>
                      <td className="py-2 pr-4">{d.sst != null ? `${f.num(d.sst, 1)} °C` : '—'}</td>
                      <td className="py-2 pr-4">{d.waveMax != null ? metres(d.waveMax) : '—'}</td>
                      <td className="py-2 pr-4">{d.waveDir != null ? m.from[fromPoint(d.waveDir)] : '—'}</td>
                      <td className="py-2">{d.periodMax != null ? secs(d.periodMax) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {state.kind !== 'none' && state.kind !== 'error' && (
        <section aria-labelledby="months" className="mt-10" id="sea-months">
          <h2 id="months" className="text-xl">
            {m.monthsHeading}
          </h2>
          {hist === 'loading' ? (
            <p className="mt-2 text-muted">{m.monthsLoading}</p>
          ) : hist === 'error' ? (
            <p className="mt-2">{m.monthsUnavailable}</p>
          ) : months.length === 12 ? (
            <>
              <p className="mt-1 max-w-prose text-muted">{m.monthsLede(years)}</p>
              {(() => {
                const top = months.reduce((a, b) => (b.mean > a.mean ? b : a));
                const swim = months.filter((x) => x.mean >= 20).map((x) => monthName(x.month));
                return (
                  <p className="mt-3 max-w-prose font-medium" id="sea-months-summary">
                    {m.warmest(monthName(top.month), temp(top.mean))} {swim.length ? m.swimMonths(list(swim)) : m.swimNone}
                  </p>
                );
              })()}
              <div className="mt-3 overflow-x-auto" tabIndex={0} aria-labelledby="months">
                <table className="min-w-[30rem] text-left tabular-nums">
                  <thead>
                    <tr className="text-sm text-muted">
                      <th scope="col" className="py-2 pr-4 font-normal">
                        {m.monthsCols.month}
                      </th>
                      <th scope="col" className="py-2 pr-4 font-normal">
                        {m.monthsCols.usual}
                      </th>
                      <th scope="col" className="py-2 pr-4 font-normal">
                        {m.monthsCols.range}
                      </th>
                      <th scope="col" className="py-2 font-normal">
                        {m.monthsCols.feel}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {months.map((x) => (
                      <tr key={x.month} className="border-t border-border">
                        <th scope="row" className="py-2 pr-4 font-medium">
                          {monthName(x.month)}
                        </th>
                        <td className="py-2 pr-4">
                          <span className="inline-flex items-center gap-3">
                            <span className="w-28 tabular-nums">{temp(x.mean)}</span>
                            <span aria-hidden="true" className="hidden h-2 w-24 rounded-full bg-surface sm:inline-block">
                              <span
                                className="block h-2 rounded-full bg-accent"
                                style={{ width: `${Math.round(15 + (85 * (x.mean - lo)) / Math.max(0.5, hi - lo))}%` }}
                              />
                            </span>
                          </span>
                        </td>
                        <td className="whitespace-nowrap py-2 pr-4 text-sm">
                          {f.num(x.low, 1)}–{f.num(x.high, 1)} °C
                        </td>
                        <td className="py-2 text-sm">{m.feel[swimFeel(x.mean)].split(/\s?:/)[0]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}
        </section>
      )}

      <section aria-labelledby="safety" className="mt-12 max-w-prose">
        <h2 id="safety" className="text-xl">
          {m.safetyHeading}
        </h2>
        <p className="mt-3">{m.safety}</p>
      </section>
      <section aria-labelledby="how" className="mt-10 max-w-prose">
        <h2 id="how" className="text-xl">
          {m.howHeading}
        </h2>
        <p className="mt-3">{m.how}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </article>
  );
}

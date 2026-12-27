import { useEffect, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { OPEN_METEO_MARINE_BASE } from '../lib/config';
import { distanceKm, fromPoint, parseMarine, swimFeel, type SeaReport } from '../lib/seaTemp';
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

  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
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

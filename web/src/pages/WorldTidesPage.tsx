import { useEffect, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { COOPS_BASE, OPEN_METEO_MARINE_BASE } from '../lib/config';
import { distanceKm } from '../lib/seaTemp';
import { tidalRange, tideTurns, type TideTurn } from '../lib/worldTides';
import { fetchCached, fetchTideStationsNear } from '../lib/cache';
import { fetchTidePredictions, parseTideStations } from '@esi/core';
import { nearestStation, parseStations, regionFor, type OfficialStation, type TideRegion } from '../lib/officialTides';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { WORLD_TIDES_MESSAGES } from '../i18n/messages/worldTides';

interface Sea {
  lat: number;
  lon: number;
  offset: number;
  time: string[];
  level: number[];
  turns: TideTurn[];
}
type Official = { station: OfficialStation; km: number; region: TideRegion };
type State = { kind: 'loading' } | { kind: 'error' } | { kind: 'none' } | { kind: 'ok'; sea: Sea };

export default function WorldTidesPage() {
  const { locale, f } = useI18n();
  const m = WORLD_TIDES_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const nowMs = useNow(60_000);
  const { place, setPlace } = usePlace();
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [official, setOfficial] = useState<Official | null>(null);

  // Official predictions where an open national source covers this coast (Ireland, Norway, New Zealand, the US).
  useEffect(() => {
    const region = regionFor(place.lat, place.lon);
    setOfficial(null);
    const ctl = new AbortController();
    if (!region) {
      // US coasts: NOAA's own predictions at the nearest tide station, when there is one within 100 km.
      fetchTideStationsNear(place.lat, place.lon, ctl.signal, 100)
        .then(async (raw) => {
          const st = parseTideStations(raw).sort((a, b) => a.distanceKm - b.distanceKm)[0];
          if (!st) return;
          const ext = await fetchTidePredictions(st.id, new Date(), ctl.signal, COOPS_BASE);
          if (!ext.length) return;
          setOfficial({
            station: { name: st.state ? `${st.name}, ${st.state}` : st.name, lat: st.lat, lon: st.lon, datum: 'MLLW', turns: ext.map((e) => ({ at: Date.parse(e.time), kind: e.type, height: e.heightM })) },
            km: Number.isFinite(st.distanceKm) ? st.distanceKm : 0,
            region: { dataset: 'noaa-coops', source: 'NOAA Tides and Currents', sourceUrl: `https://tidesandcurrents.noaa.gov/stationhome.html?id=${st.id}`, box: [0, 0, 0, 0], maxKm: 100 },
          });
        })
        .catch(() => setOfficial(null));
      return () => ctl.abort();
    }
    fetchCached(region.dataset, ctl.signal)
      .then((c) => {
        const near = nearestStation(parseStations(c.body), place.lat, place.lon, region.maxKm);
        setOfficial(near ? { ...near, region } : null);
      })
      .catch(() => setOfficial(null));
    return () => ctl.abort();
  }, [place.lat, place.lon]);

  useEffect(() => {
    const ctl = new AbortController();
    setState({ kind: 'loading' });
    fetch(
      `${OPEN_METEO_MARINE_BASE}/v1/marine?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&hourly=sea_level_height_msl&forecast_days=4&timezone=auto&cell_selection=sea`,
      { signal: ctl.signal },
    )
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const j = (await r.json()) as {
          latitude?: number;
          longitude?: number;
          utc_offset_seconds?: number;
          hourly?: { time: string[]; sea_level_height_msl: (number | null)[] };
        };
        const h = j.hourly;
        if (!h?.time) throw new Error('empty');
        const pairs = h.time
          .map((t, i) => [t, h.sea_level_height_msl[i]] as const)
          .filter((p): p is readonly [string, number] => p[1] != null);
        if (pairs.length < 24) return setState({ kind: 'none' });
        const time = pairs.map((p) => p[0]),
          level = pairs.map((p) => p[1]);
        setState({
          kind: 'ok',
          sea: {
            lat: j.latitude ?? NaN,
            lon: j.longitude ?? NaN,
            offset: j.utc_offset_seconds ?? 0,
            time,
            level,
            turns: tideTurns(time, level),
          },
        });
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setState({ kind: 'error' });
      });
    return () => ctl.abort();
  }, [place.lat, place.lon, attempt]);

  const en = locale === 'en';
  const intl = en ? 'en-US' : LOCALES[locale].intl;
  const sea = state.kind === 'ok' ? state.sea : null;
  const localNow = sea ? nowMs + sea.offset * 1000 : 0;
  const turns = sea ? sea.turns.filter((t) => t.at >= localNow - 3 * 3_600_000).slice(0, 14) : [];
  const next = turns.find((t) => t.at > localNow);
  const clock = (ms: number) =>
    new Intl.DateTimeFormat(intl, {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'UTC',
      ...(en ? {} : { hourCycle: 'h23' as const }),
    }).format(new Date(ms));
  const dayKey = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  const dayName = (ms: number) =>
    dayKey(ms) === dayKey(localNow)
      ? m.today
      : new Intl.DateTimeFormat(intl, { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(ms));
  const height = (x: number) => (en ? `${f.num(x, 1)} m (${f.num(x * 3.28084, 1)} ft)` : `${f.num(x, 1)} m`);
  const tzOpt = place.tz ? { timeZone: place.tz } : {};
  const clockTz = (ms: number) =>
    new Intl.DateTimeFormat(intl, { hour: 'numeric', minute: '2-digit', ...tzOpt, ...(en ? {} : { hourCycle: 'h23' as const }) }).format(
      new Date(ms),
    );
  const dayTz = (ms: number) => new Intl.DateTimeFormat('en-CA', { ...tzOpt }).format(new Date(ms));
  const dayNameTz = (ms: number) =>
    dayTz(ms) === dayTz(nowMs)
      ? m.today
      : new Intl.DateTimeFormat(intl, { weekday: 'long', day: 'numeric', month: 'short', ...tzOpt }).format(new Date(ms));
  const offTurns = official ? official.station.turns.filter((t) => t.at >= nowMs - 3 * 3_600_000).slice(0, 12) : [];
  const offNext = offTurns.find((t) => t.at > nowMs);
  const datumText = (d: string) => (d === 'OD Malin' ? m.datumMalin : m.datumChart);
  const away = sea && Number.isFinite(sea.lat) ? distanceKm([place.lat, place.lon], [sea.lat, sea.lon]) : 0;

  // Curve for the next 72 hours.
  const chart = (() => {
    if (!sea) return null;
    const pts = sea.time
      .map((t, i) => [Date.parse(`${t}:00Z`), sea.level[i]!] as const)
      .filter(([t]) => t >= localNow - 3_600_000 && t <= localNow + 72 * 3_600_000);
    if (pts.length < 2) return null;
    const t0 = pts[0]![0],
      t1 = pts[pts.length - 1]![0];
    const lo = Math.min(...pts.map((p) => p[1])),
      hi = Math.max(...pts.map((p) => p[1]));
    const W = 720,
      H = 160,
      pad = 8;
    const x = (t: number) => ((t - t0) / (t1 - t0)) * W;
    const y = (v: number) => pad + (1 - (v - lo) / (hi - lo || 1)) * (H - 2 * pad);
    return {
      W,
      H,
      d: pts.map(([t, v], i) => `${i ? 'L' : 'M'}${x(t).toFixed(1)},${y(v).toFixed(1)}`).join(' '),
      nowX: x(localNow),
      t0,
      t1,
    };
  })();

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <p className="mt-4 max-w-prose rounded-lg border-l-4 border-[#e08a1e] bg-surface-2 px-4 py-3 font-medium">{official ? m.warningOfficial : m.warning}</p>
      <PlacePicker place={place} setPlace={setPlace} now={new Date(nowMs)} />

      {official && (
        <section aria-labelledby="official" className="mt-8">
          {offNext && (
            <p id="tide-now-official" className="max-w-prose font-display text-2xl">
              {offNext.kind === 'high'
                ? m.nowRising(`${clockTz(offNext.at)}, ${height(offNext.height)}`)
                : m.nowFalling(`${clockTz(offNext.at)}, ${height(offNext.height)}`)}
            </p>
          )}
          <h2 id="official" className="mt-6 text-xl">
            {m.officialHeading(official.station.name, `${f.int(Math.max(1, Math.round(official.km)))} km`)}
          </h2>
          <table id="official-turns" className="mt-3 min-w-[22rem] text-left tabular-nums">
            <tbody>
              {offTurns.map((t) => (
                <tr key={t.at} className={`border-t border-border ${t.at < nowMs ? 'text-muted' : ''}`}>
                  <th scope="row" className="py-1.5 pr-6 font-normal">
                    {dayNameTz(t.at)}
                  </th>
                  <td className="py-1.5 pr-6 font-medium">{t.kind === 'high' ? m.high : m.low}</td>
                  <td className="py-1.5 pr-6">{clockTz(t.at)}</td>
                  <td className="py-1.5">{height(t.height)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 max-w-prose text-sm text-muted">
            {m.officialNote(official.region.source, datumText(official.station.datum))}{' '}
            <a href={official.region.sourceUrl} rel="noopener">
              {official.region.source}
            </a>
          </p>
        </section>
      )}
      {state.kind === 'loading' && <LoadingBlock label={m.loading} />}
      {state.kind === 'error' && <ErrorState title={m.unavailable} message={m.retry} onRetry={() => setAttempt((a) => a + 1)} />}
      {state.kind === 'none' && <p className="mt-8 max-w-prose">{m.noSea}</p>}
      {sea && (
        <>
          {!official && (
            <p id="tide-now" className="mt-8 max-w-prose font-display text-2xl">
              {tidalRange(sea.turns) < 0.3
                ? m.small
                : next
                  ? next.kind === 'high'
                    ? m.nowRising(`${clock(next.at)}, ${height(next.height)}`)
                    : m.nowFalling(`${clock(next.at)}, ${height(next.height)}`)
                  : null}
            </p>
          )}
          {official && (
            <>
              <h2 className="mt-10 text-xl">{m.modelHeading}</h2>
              <p className="mt-1 max-w-prose text-sm text-muted">{m.modelNote}</p>
            </>
          )}
          {away >= 3 && <p className="mt-2 text-sm text-muted">{m.offshore(`${f.int(Math.round(away))} km`)}</p>}

          {chart && (
            <svg
              viewBox={`0 0 ${chart.W} ${chart.H}`}
              className="mt-6 h-40 w-full"
              role="img"
              aria-label={m.chartLabel(`${dayName(chart.t0)} ${clock(chart.t0)}`, `${dayName(chart.t1)} ${clock(chart.t1)}`)}
            >
              <path d={chart.d} fill="none" stroke="currentColor" strokeWidth="2.5" className="text-accent" />
              <line
                x1={chart.nowX}
                x2={chart.nowX}
                y1="0"
                y2={chart.H}
                stroke="currentColor"
                strokeDasharray="4 4"
                className="text-muted"
              />
            </svg>
          )}

          {!official && (
            <section aria-labelledby="turns" className="mt-8">
              <h2 id="turns" className="text-xl">
                {m.turnsHeading}
              </h2>
              <table id="tide-turns" className="mt-3 min-w-[22rem] text-left tabular-nums">
                <tbody>
                  {turns.map((t) => (
                    <tr key={t.at} className={`border-t border-border ${t.at < localNow ? 'text-muted' : ''}`}>
                      <th scope="row" className="py-1.5 pr-6 font-normal">
                        {dayName(t.at)}
                      </th>
                      <td className="py-1.5 pr-6 font-medium">{t.kind === 'high' ? m.high : m.low}</td>
                      <td className="py-1.5 pr-6">{clock(t.at)}</td>
                      <td className="py-1.5">{height(t.height)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </>
      )}

      <section aria-labelledby="how" className="mt-12 max-w-prose">
        <h2 id="how" className="text-xl">
          {m.howHeading}
        </h2>
        <p className="mt-3">{m.how}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
        <p className="mt-1 text-sm text-muted">{m.officialCredit}</p>
      </section>
      <LocaleNote />
    </article>
  );
}

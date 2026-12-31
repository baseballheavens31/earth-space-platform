import { useCallback, useMemo } from 'react';
import { fetchUsgsFeed, type TsunamiBulletin } from '@esi/core';
import { Link } from 'react-router-dom';
import { DataFreshness } from './DataFreshness';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { USGS_BASE } from '../lib/config';
import { formatRelative } from '../lib/format';
import {
  bulletinFor,
  dateWords,
  nceiUrl,
  parseTsunamiHistory,
  recordedFor,
  waveWords,
  type BigQuake,
  type TsunamiEvent,
} from '../lib/tsunamiHistory';

const LEVEL: Record<string, string> = {
  warning: 'a tsunami warning',
  advisory: 'a tsunami advisory',
  watch: 'a tsunami watch',
  threat: 'a tsunami threat message',
  information: 'an information statement (no tsunami threat, or a threat only for another area)',
  cancellation: 'a cancellation',
  other: 'a bulletin',
};

const ext = (label: string) => <span className="sr-only"> ({label}opens in a new tab)</span>;

function useHistory() {
  return usePolled(
    useCallback((s: AbortSignal) => fetchCached('ncei-tsunamis', s), []),
    6 * 3_600_000,
    'tsunami history',
  );
}

export function QuakeCheck({ bulletins, nowMs }: { bulletins: TsunamiBulletin[] | null; nowMs: number }) {
  const quakes = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const f = await fetchUsgsFeed('4.5', 'week', { baseUrl: USGS_BASE, signal });
      return f.events
        .filter((e) => e.ext.magnitude !== null && e.ext.magnitude >= 6.5)
        .map((e): BigQuake => ({
          id: e.id,
          title: e.place ?? e.title,
          occurredAt: e.occurredAt,
          magnitude: e.ext.magnitude!,
          lat: e.location.lat,
          lon: e.location.lon,
          depthKm: e.location.depthKm,
          undersea: e.ext.tsunamiFlag,
        }))
        .sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt));
    }, []),
    5 * 60_000,
    'big earthquakes this week',
  );
  const hist = useHistory();
  const recent = useMemo(() => (hist.data ? (parseTsunamiHistory(hist.data.body)?.recent ?? []) : []), [hist.data]);
  return (
    <section aria-labelledby="check-heading" className="mt-14" id="quake-check">
      <h2 id="check-heading" className="text-3xl">
        Did this week’s big earthquakes cause a tsunami?
      </h2>
      <p className="mt-2 max-w-3xl text-muted">
        Every earthquake of magnitude 6.5 or more in the past 7 days, with what the US warning centres said about it and whether NOAA has
        recorded a tsunami.
      </p>
      {quakes.loading && !quakes.data && <p className="mt-3 text-muted">Loading this week’s earthquakes…</p>}
      {quakes.error && !quakes.data && (
        <p className="mt-3">
          This week’s earthquakes didn’t load. They are also on the <Link to="/earthquakes">earthquakes page</Link>.
        </p>
      )}
      {quakes.data && quakes.data.length === 0 && (
        <p className="mt-4 font-display text-2xl" id="quake-check-none">
          No earthquake of magnitude 6.5 or more in the past 7 days.
        </p>
      )}
      {quakes.data && quakes.data.length > 0 && (
        <ul className="mt-4 list-none space-y-3 p-0" id="quake-check-list">
          {quakes.data.map((q) => {
            const b = bulletins ? bulletinFor(q, bulletins) : null;
            const rec = recordedFor(q, recent);
            return (
              <li key={q.id} className="border-l-4 border-border bg-surface px-5 py-4">
                <p className="font-display text-xl">
                  <Link to={`/earthquakes/${encodeURIComponent(q.id)}`}>
                    M{q.magnitude.toFixed(1)} {q.title}
                  </Link>
                </p>
                <p className="text-sm text-muted">
                  {formatRelative(q.occurredAt, nowMs)}
                  {q.depthKm !== null ? `, ${Math.round(q.depthKm)} km deep` : ''}
                  {q.undersea ? ', under the sea' : ', on land or near the coast'}
                </p>
                <p className="mt-2">
                  {b ? (
                    <>
                      {b.center} issued {LEVEL[b.level] ?? 'a bulletin'}.{' '}
                      {b.bulletinUrl && (
                        <a href={b.bulletinUrl} target="_blank" rel="noreferrer">
                          Read it{ext('')}
                        </a>
                      )}
                    </>
                  ) : (
                    'No US warning centre bulletin from the hours after it is on file here. The centres keep only their latest bulletin, so check the national agency for that coast (below).'
                  )}
                </p>
                {rec && (
                  <p className="mt-1 font-medium">
                    NOAA recorded a tsunami: highest wave {waveWords(rec.maxWaterM)}
                    {rec.deaths ? `, ${rec.deaths.toLocaleString('en-US')} deaths` : ''}.{' '}
                    <a href={nceiUrl(rec.id)} target="_blank" rel="noreferrer" className="font-normal">
                      NOAA record{ext('')}
                    </a>
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-3 max-w-3xl text-sm text-muted">
        “Under the sea” is the USGS tsunami flag: the quake was in an ocean region and big enough for warning centres to assess. It does not
        mean a tsunami happened. NOAA adds confirmed tsunamis after review, often days later.
      </p>
    </section>
  );
}

const CENTRES: { where: string; who: string; url: string }[] = [
  { where: 'Japan', who: 'Japan Meteorological Agency', url: 'https://www.jma.go.jp/jma/indexe.html' },
  { where: 'Indonesia', who: 'BMKG (Meteorology, Climatology and Geophysics Agency)', url: 'https://www.bmkg.go.id/' },
  { where: 'Philippines', who: 'PHIVOLCS', url: 'https://www.phivolcs.dost.gov.ph/' },
  { where: 'Australia', who: 'Joint Australian Tsunami Warning Centre (Bureau of Meteorology)', url: 'https://www.bom.gov.au/tsunami/' },
  { where: 'New Zealand', who: 'National Emergency Management Agency', url: 'https://www.civildefence.govt.nz/' },
  { where: 'India and the Indian Ocean', who: 'INCOIS (Indian Tsunami Early Warning Centre)', url: 'https://incois.gov.in/' },
  { where: 'Chile', who: 'SHOA (Navy Hydrographic and Oceanographic Service)', url: 'https://www.shoa.cl/' },
  { where: 'US, Canada and the Caribbean', who: 'US Tsunami Warning Centers', url: 'https://www.tsunami.gov/' },
];

export function TsunamiCentres() {
  return (
    <section aria-labelledby="centres-heading" className="mt-14" id="centres">
      <h2 id="centres-heading" className="text-3xl">
        Outside the US: the official warning centre for your coast
      </h2>
      <p className="mt-2 max-w-3xl text-muted">Warnings for other coasts come from national agencies. These are the ones to follow.</p>
      <ul className="mt-4 grid list-none gap-x-10 gap-y-4 p-0 sm:grid-cols-2">
        {CENTRES.map((c) => (
          <li key={c.where} className="border-t border-border pt-3">
            <span className="block text-sm text-muted">{c.where}</span>
            <a href={c.url} target="_blank" rel="noreferrer" className="font-medium">
              {c.who}
              {ext('')}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function HistoryTable({ id, caption, rows, showDeaths }: { id: string; caption: string; rows: TsunamiEvent[]; showDeaths: boolean }) {
  return (
    <div className="mt-4 overflow-x-auto" role="region" aria-label={`${caption}, scrollable`} tabIndex={0}>
      <table className="w-full min-w-[640px] border-collapse text-left text-sm tabular-nums" id={id}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-border text-muted">
            <th scope="col" className="py-2 pr-3 font-normal">
              Date
            </th>
            <th scope="col" className="py-2 pr-3 font-normal">
              Where
            </th>
            <th scope="col" className="py-2 pr-3 font-normal">
              Cause
            </th>
            <th scope="col" className="py-2 pr-3 font-normal">
              Highest wave
            </th>
            <th scope="col" className="py-2 font-normal">
              {showDeaths ? 'Deaths' : 'Deaths, if any'}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.id} className="border-b border-border/60">
              <td className="py-2 pr-3 whitespace-nowrap">{dateWords(e)}</td>
              <th scope="row" className="py-2 pr-3 text-left font-medium">
                <a href={nceiUrl(e.id)} target="_blank" rel="noreferrer">
                  {e.place || e.country}
                  {ext('NOAA record, ')}
                </a>
                {e.place && e.country && !e.place.includes(e.country) && (
                  <span className="block text-xs font-normal text-muted">{e.country}</span>
                )}
              </th>
              <td className="py-2 pr-3">
                {e.cause}
                {e.eqMagnitude !== null ? `, M${e.eqMagnitude.toFixed(1)}` : ''}
              </td>
              <td className="py-2 pr-3">{waveWords(e.maxWaterM)}</td>
              <td className="py-2">{e.deaths ? e.deaths.toLocaleString('en-US') : <span className="text-muted">none reported</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TsunamiRecords() {
  const hist = useHistory();
  const h = useMemo(() => (hist.data ? parseTsunamiHistory(hist.data.body) : null), [hist.data]);
  if (hist.loading && !h) return <p className="mt-14 text-muted">Loading NOAA’s tsunami records…</p>;
  if (!h) return null;
  const deadly = h.recent.filter((e) => (e.deaths ?? 0) > 0).length;
  const biggest = [...h.recent].sort((a, b) => (b.maxWaterM ?? 0) - (a.maxWaterM ?? 0))[0];
  return (
    <>
      <section aria-labelledby="recent-heading" className="mt-14" id="recent-tsunamis">
        <h2 id="recent-heading" className="text-3xl">
          Recent tsunamis worldwide
        </h2>
        <p className="mt-2 max-w-3xl" id="recent-summary">
          NOAA has recorded {h.recent.length} tsunamis since the start of {h.fromYear ?? 'the period'}.{' '}
          {deadly === 0 ? 'None caused deaths.' : `${deadly} caused deaths.`} Most are small: a few centimetres on tide gauges.
          {biggest && biggest.maxWaterM !== null
            ? ` The highest wave was ${waveWords(biggest.maxWaterM)}, at ${biggest.place || biggest.country} ${biggest.date.length === 10 ? 'on' : 'in'} ${dateWords(biggest)}.`
            : ''}
        </p>
        <HistoryTable
          id="recent-table"
          caption="Tsunamis recorded by NOAA in recent years, newest first"
          rows={h.recent.slice(0, 15)}
          showDeaths={false}
        />
        {hist.data && (
          <div className="mt-2">
            <DataFreshness
              fetchedAt={hist.data.fetchedAt}
              generatedAt={null}
              sourceName="NOAA NCEI Global Historical Tsunami Database"
              copyStaleAfterMinutes={3 * 24 * 60}
            />
          </div>
        )}
      </section>
      <section aria-labelledby="deadly-heading" className="mt-14" id="deadliest">
        <h2 id="deadly-heading" className="text-3xl">
          The deadliest tsunamis since 1900
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          Every tsunami since 1900 that killed 1,000 or more people, counting deaths from the waves rather than the earthquake. The 2004
          Indian Ocean tsunami is listed under Indonesia, where it began; its deaths were across 14 countries.
        </p>
        <HistoryTable id="deadliest-table" caption="Tsunamis since 1900 that killed 1,000 or more people" rows={h.deadliest} showDeaths />
        <p className="mt-3 max-w-3xl text-sm text-muted">
          Source: NOAA National Centers for Environmental Information, Global Historical Tsunami Database (doi:10.7289/V5PN93H7).
        </p>
      </section>
    </>
  );
}

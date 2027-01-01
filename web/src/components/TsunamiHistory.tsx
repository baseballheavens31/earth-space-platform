import { useCallback, useMemo } from 'react';
import { fetchUsgsFeed, type TsunamiBulletin } from '@esi/core';
import { Link } from 'react-router-dom';
import { DataFreshness } from './DataFreshness';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { USGS_BASE } from '../lib/config';
import { formatRelative } from '../lib/format';
import { useI18n } from '../i18n/useLocale';
import { LOCALES, type Locale } from '../i18n/locales';
import { TSUNAMI_MESSAGES } from '../i18n/messages/tsunamis';
import { QUAKE_MESSAGES, isQuakeLocale, quakePlace } from '../i18n/messages/quakes';
import { placeEs } from '../lib/es';
import { ago, LocalFreshness } from '../i18n/batches/t11Ui';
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

/** Words and formats for the tsunami page's language. English keeps lib/tsunamiHistory's own wording. */
function useWords() {
  const { locale, f } = useI18n();
  const m = TSUNAMI_MESSAGES[locale];
  const en = locale === 'en';
  const x = (label = '') => (en ? ext(label) : <span className="sr-only"> {m.newTab}</span>);
  const wave = (v: number | null) => (en ? waveWords(v) : v === null ? m.notMeasured : m.wave(v, f.num));
  const date = (e: TsunamiEvent) => (en ? dateWords(e) : dateIn(locale, e));
  const int = (n: number) => (en ? n.toLocaleString('en-US') : f.int(n));
  const when = (iso: string, nowMs: number) => (en ? formatRelative(iso, nowMs) : ago(locale, iso, nowMs));
  const num = (n: number, d: number) => (en ? n.toFixed(d) : f.num(n, d));
  return { locale, en, m, x, wave, date, int, num, when };
}

/** "6 de febrero de 2010", "Februar 2010", "1883" in the page's language. */
function dateIn(locale: Locale, e: TsunamiEvent): string {
  const [y, mo, d] = e.date.split('-').map(Number);
  if (!mo) return String(y);
  const t = Date.UTC(y!, mo - 1, d || 1);
  const opts: Intl.DateTimeFormatOptions = d ? { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' } : { month: 'long', year: 'numeric', timeZone: 'UTC' };
  const s = new Intl.DateTimeFormat(LOCALES[locale].intl, opts).format(t);
  return locale === 'fr' && d === 1 ? s.replace(/^1 /, '1er ') : s;
}

/** USGS place text in the page's language ("12 km SSW of Ojai, CA" and the like). */
function placeIn(locale: Locale, place: string): string {
  if (locale === 'es') return placeEs(place);
  return isQuakeLocale(locale) ? quakePlace(place, QUAKE_MESSAGES[locale]) : place;
}

function useHistory() {
  return usePolled(
    useCallback((s: AbortSignal) => fetchCached('ncei-tsunamis', s), []),
    6 * 3_600_000,
    'tsunami history',
  );
}

export function QuakeCheck({ bulletins, nowMs }: { bulletins: TsunamiBulletin[] | null; nowMs: number }) {
  const w = useWords();
  const { m, en } = w;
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
        {m.checkHeading}
      </h2>
      <p className="mt-2 max-w-3xl text-muted">{m.checkIntro}</p>
      {quakes.loading && !quakes.data && <p className="mt-3 text-muted">{m.loadingQuakes}</p>}
      {quakes.error && !quakes.data && (
        <p className="mt-3">
          {en ? (
            <>
              This week’s earthquakes didn’t load. They are also on the <Link to="/earthquakes">earthquakes page</Link>.
            </>
          ) : (
            <>
              {m.quakesFailed}
              <Link to={m.quakesLink.to}>{m.quakesLink.text}</Link>.
            </>
          )}
        </p>
      )}
      {quakes.data && quakes.data.length === 0 && (
        <p className="mt-4 font-display text-2xl" id="quake-check-none">
          {m.noQuakes}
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
                  {en ? (
                    <Link to={`/earthquakes/${encodeURIComponent(q.id)}`}>
                      M{q.magnitude.toFixed(1)} {q.title}
                    </Link>
                  ) : (
                    `M${w.num(q.magnitude, 1)} ${placeIn(w.locale, q.title)}`
                  )}
                </p>
                <p className="text-sm text-muted">
                  {w.when(q.occurredAt, nowMs)}
                  {q.depthKm !== null ? m.deep(Math.round(q.depthKm)) : ''}
                  {q.undersea ? m.undersea : m.onLand}
                </p>
                <p className="mt-2">
                  {b ? (
                    <>
                      {en ? `${b.center} issued ${LEVEL[b.level] ?? 'a bulletin'}.` : m.issuedBy(b.center, m.levelIn[b.level])}{' '}
                      {b.bulletinUrl && (
                        <a href={b.bulletinUrl} target="_blank" rel="noreferrer" hrefLang={en ? undefined : 'en'}>
                          {en ? 'Read it' : m.readIt}
                          {w.x()}
                        </a>
                      )}
                    </>
                  ) : (
                    m.noBulletin
                  )}
                </p>
                {rec && (
                  <p className="mt-1 font-medium">
                    {m.recorded(w.wave(rec.maxWaterM), rec.deaths ? w.int(rec.deaths) : null)}{' '}
                    <a href={nceiUrl(rec.id)} target="_blank" rel="noreferrer" className="font-normal" hrefLang={en ? undefined : 'en'}>
                      {m.noaaRecord}
                      {w.x()}
                    </a>
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-3 max-w-3xl text-sm text-muted">{m.flagNote}</p>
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
  const { m, en, x } = useWords();
  const list = en ? CENTRES : CENTRES.map((c, i) => ({ ...c, ...m.centres[i]! }));
  return (
    <section aria-labelledby="centres-heading" className="mt-14" id="centres">
      <h2 id="centres-heading" className="text-3xl">
        {m.centresHeading}
      </h2>
      <p className="mt-2 max-w-3xl text-muted">{m.centresIntro}</p>
      <ul className="mt-4 grid list-none gap-x-10 gap-y-4 p-0 sm:grid-cols-2">
        {list.map((c) => (
          <li key={c.url} className="border-t border-border pt-3">
            <span className="block text-sm text-muted">{c.where}</span>
            <a href={c.url} target="_blank" rel="noreferrer" className="font-medium">
              {c.who}
              {x()}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function HistoryTable({ id, caption, rows, showDeaths }: { id: string; caption: string; rows: TsunamiEvent[]; showDeaths: boolean }) {
  const { m, en, x, wave, date, int, num } = useWords();
  return (
    <div className="mt-4 overflow-x-auto" role="region" aria-label={m.scrollable(caption)} tabIndex={0}>
      <table className="w-full min-w-[640px] border-collapse text-left text-sm tabular-nums" id={id}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-border text-muted">
            <th scope="col" className="py-2 pr-3 font-normal">
              {m.cols.date}
            </th>
            <th scope="col" className="py-2 pr-3 font-normal">
              {m.cols.where}
            </th>
            <th scope="col" className="py-2 pr-3 font-normal">
              {m.cols.cause}
            </th>
            <th scope="col" className="py-2 pr-3 font-normal">
              {m.cols.wave}
            </th>
            <th scope="col" className="py-2 font-normal">
              {showDeaths ? m.cols.deaths : m.cols.deathsAny}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.id} className="border-b border-border/60">
              <td className="py-2 pr-3 whitespace-nowrap">{date(e)}</td>
              <th scope="row" className="py-2 pr-3 text-left font-medium">
                <a href={nceiUrl(e.id)} target="_blank" rel="noreferrer">
                  {e.place || e.country}
                  {x('NOAA record, ')}
                </a>
                {e.place && e.country && !e.place.includes(e.country) && (
                  <span className="block text-xs font-normal text-muted">{e.country}</span>
                )}
              </th>
              <td className="py-2 pr-3">
                {en ? e.cause : (m.causes[e.cause] ?? e.cause)}
                {e.eqMagnitude !== null ? `, M${num(e.eqMagnitude, 1)}` : ''}
              </td>
              <td className="py-2 pr-3">{wave(e.maxWaterM)}</td>
              <td className="py-2">{e.deaths ? int(e.deaths) : <span className="text-muted">{m.noneReported}</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TsunamiRecords() {
  const { m, en, wave, date, locale } = useWords();
  const hist = useHistory();
  const h = useMemo(() => (hist.data ? parseTsunamiHistory(hist.data.body) : null), [hist.data]);
  if (hist.loading && !h) return <p className="mt-14 text-muted">{m.loadingRecords}</p>;
  if (!h) return null;
  const deadly = h.recent.filter((e) => (e.deaths ?? 0) > 0).length;
  const biggest = [...h.recent].sort((a, b) => (b.maxWaterM ?? 0) - (a.maxWaterM ?? 0))[0];
  return (
    <>
      <section aria-labelledby="recent-heading" className="mt-14" id="recent-tsunamis">
        <h2 id="recent-heading" className="text-3xl">
          {m.recentHeading}
        </h2>
        {en ? (
          <p className="mt-2 max-w-3xl" id="recent-summary">
            NOAA has recorded {h.recent.length} tsunamis since the start of {h.fromYear ?? 'the period'}.{' '}
            {deadly === 0 ? 'None caused deaths.' : `${deadly} caused deaths.`} Most are small: a few centimetres on tide gauges.
            {biggest && biggest.maxWaterM !== null
              ? ` The highest wave was ${waveWords(biggest.maxWaterM)}, at ${biggest.place || biggest.country} ${biggest.date.length === 10 ? 'on' : 'in'} ${dateWords(biggest)}.`
              : ''}
          </p>
        ) : (
          <p className="mt-2 max-w-3xl" id="recent-summary">
            {m.recentSummary(h.recent.length, h.fromYear, deadly)}
            {biggest && biggest.maxWaterM !== null
              ? m.highest(wave(biggest.maxWaterM), biggest.place || biggest.country, date(biggest), biggest.date.length === 10)
              : ''}
          </p>
        )}
        <HistoryTable
          id="recent-table"
          caption={m.recentCaption}
          rows={h.recent.slice(0, 15)}
          showDeaths={false}
        />
        {hist.data && (
          <div className="mt-2">
            {locale === 'en' ? (
              <DataFreshness
                fetchedAt={hist.data.fetchedAt}
                generatedAt={null}
                sourceName="NOAA NCEI Global Historical Tsunami Database"
                copyStaleAfterMinutes={3 * 24 * 60}
              />
            ) : (
              <LocalFreshness locale={locale} fetchedAt={hist.data.fetchedAt} sourceName={m.historySource} copyStaleAfterMinutes={3 * 24 * 60} />
            )}
          </div>
        )}
      </section>
      <section aria-labelledby="deadly-heading" className="mt-14" id="deadliest">
        <h2 id="deadly-heading" className="text-3xl">
          {m.deadliestHeading}
        </h2>
        <p className="mt-2 max-w-3xl text-muted">{m.deadliestIntro}</p>
        <HistoryTable id="deadliest-table" caption={m.deadliestCaption} rows={h.deadliest} showDeaths />
        <p className="mt-3 max-w-3xl text-sm text-muted">
          {m.recordSource}
          {!en && ` ${m.placesNote}`}
        </p>
      </section>
    </>
  );
}

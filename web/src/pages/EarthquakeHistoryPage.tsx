import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchUsgsNearby, haversineKm } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { EmptyState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { USGS_BASE } from '../lib/config';
import { sortHistory, yearlyChance, type HistorySort } from '../lib/quakeHistory';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import { QUAKE_HISTORY_MESSAGES } from '../i18n/messages/quakeHistory';
import { QUAKE_SIZE_MESSAGES } from '../i18n/messages/quakeSize';
import { LocalError, LocalFaq, Rich } from '../i18n/batches/t03Ui';
import { quakeHref } from '../lib/quakeSlug';

const RADII = [100, 250, 500];
const MAGS = [5, 6, 7];
const SORTS: HistorySort[] = ['newest', 'biggest', 'closest'];
const LIMIT = 2000;
const magColor = (m: number) => (m >= 7 ? '#c81d25' : m >= 6 ? '#e4572e' : '#f28c28');

export default function EarthquakeHistoryPage() {
  const { locale } = useI18n();
  const m = QUAKE_HISTORY_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const intl = LOCALES[locale].intl;
  const num = (n: number, d: number) => n.toLocaleString(intl, { minimumFractionDigits: d, maximumFractionDigits: d });
  const int = (n: number) => Math.round(n).toLocaleString(intl);
  const usgsPlace = QUAKE_SIZE_MESSAGES[locale].place;
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const [km, setKm] = useState(250);
  const [minMag, setMinMag] = useState(5);
  const [showAll, setShowAll] = useState(false);
  const [sortBy, setSortBy] = useState<HistorySort>('newest');
  const days = Math.ceil((nowMs - Date.UTC(1900, 0, 1)) / 86_400_000);

  const q = usePolled(
    useCallback(
      (signal: AbortSignal) =>
        fetchUsgsNearby({ lat: place.lat, lon: place.lon, radiusKm: km, days, minMagnitude: minMag, limit: LIMIT }, { baseUrl: USGS_BASE, signal }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [place.lat, place.lon, km, minMag],
    ),
    24 * 3_600_000,
    'earthquake history',
    `${place.lat},${place.lon},${km},${minMag}`,
  );

  const s = useMemo(() => {
    const ev = (q.data?.events ?? [])
      .filter((e) => e.ext.magnitude != null)
      .map((e) => ({ e, km: haversineKm(place.lat, place.lon, e.location.lat, e.location.lon), mag: e.ext.magnitude!, t: new Date(e.occurredAt) }))
      .sort((a, b) => b.t.getTime() - a.t.getTime());
    const biggest = [...ev].sort((a, b) => b.mag - a.mag)[0];
    const closest = [...ev].filter((x) => x.mag >= Math.max(minMag, 6)).sort((a, b) => a.km - b.km)[0];
    const decades: { d: number; n: number }[] = [];
    for (let d = 1900; d <= now.getUTCFullYear(); d += 10) decades.push({ d, n: ev.filter((x) => x.t.getUTCFullYear() >= d && x.t.getUTCFullYear() < d + 10).length });
    const since1975 = ev.filter((x) => x.t.getUTCFullYear() >= 1975).length;
    return { ev, biggest, closest, decades, since1975, capped: ev.length >= LIMIT };
  }, [q.data, place.lat, place.lon, minMag, now]);

  const date = (d: Date, long = false) => {
    const s = new Intl.DateTimeFormat(intl, { year: 'numeric', month: locale === 'en' || !long ? 'short' : 'long', day: 'numeric', timeZone: 'UTC' }).format(d);
    return locale === 'fr' ? s.replace(/^1 /, '1er ') : s;
  };
  /** Distance in the page's units: miles in English, kilometres elsewhere. */
  const mi = (k: number) => int(m.miles ? k * 0.621 : k);
  const maxD = Math.max(1, ...s.decades.map((d) => d.n));
  const radius = m.radius(km);
  const sorted = useMemo(() => sortHistory(s.ev, sortBy), [s.ev, sortBy]);
  const list = showAll ? sorted : sorted.slice(0, 30);
  const years = now.getUTCFullYear() - 1975 + 1;
  const chance = yearlyChance(s.since1975, years);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, m.parent, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <fieldset>
          <legend className="mb-2 text-sm text-muted">{m.within}</legend>
          <div className="flex flex-wrap gap-2">
            {RADII.map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={km === r}
                onClick={() => setKm(r)}
                className={`rounded-full border px-4 py-1.5 text-sm ${km === r ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
              >
                {m.radius(r)}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm text-muted">{m.magAtLeast}</legend>
          <div className="flex flex-wrap gap-2">
            {MAGS.map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={minMag === v}
                onClick={() => setMinMag(v)}
                className={`rounded-full border px-4 py-1.5 text-sm ${minMag === v ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
              >
                {v}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && (
        <div className="mt-8">
          <LocalError locale={locale} title={m.errorTitle} message={m.errorMessage ?? q.error.message} onRetry={q.refresh} />
        </div>
      )}

      {q.data && s.ev.length === 0 && (
        <div className="mt-8">
          <EmptyState title={m.noneTitle(minMag, radius, placeName)}>{m.noneText}</EmptyState>
        </div>
      )}

      {s.ev.length > 0 && (
        <>
          <dl className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-3">
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">{m.countLabel(minMag, radius)}</dt>
              <dd className="mt-1 font-display text-3xl">
                {int(s.ev.length)}
                {s.capped ? '+' : ''}
              </dd>
              <dd className="text-sm text-muted">{m.since1975(s.since1975, num(s.since1975 / years, s.since1975 / years < 1 ? 2 : 1))}</dd>
              {s.since1975 > 0 && <dd className="text-sm text-muted">{m.chance(chance, num)}</dd>}
            </div>
            {s.biggest && (
              <div className="border-t border-border pt-3">
                <dt className="text-sm text-muted">{m.biggest}</dt>
                <dd className="mt-1 font-display text-3xl">{m.magnitude(num(s.biggest.mag, 1))}</dd>
                <dd className="text-sm text-muted">
                  {date(s.biggest.t)}, {m.away(mi(s.biggest.km))}
                  {s.biggest.e.place ? `: ${usgsPlace(s.biggest.e.place)}` : ''}
                </dd>
              </div>
            )}
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">{m.mostRecent}</dt>
              <dd className="mt-1 font-display text-3xl">{s.ev[0]!.t.getUTCFullYear()}</dd>
              <dd className="text-sm text-muted">
                {m.magnitude(num(s.ev[0]!.mag, 1))}, {m.away(mi(s.ev[0]!.km))}
              </dd>
            </div>
          </dl>
          {s.closest && (
            <p className="mt-6 max-w-prose">
              {m.closest(
                s.closest.mag >= 7 ? '7' : '6',
                num(s.closest.mag, 1),
                date(s.closest.t, true),
                mi(s.closest.km),
                int(s.closest.km),
                s.closest.e.location.depthKm != null ? int(s.closest.e.location.depthKm) : null,
              )}
            </p>
          )}
          {s.capped && <p className="mt-3 text-sm text-muted">{m.capped(int(LIMIT))}</p>}

          <section aria-labelledby="decade-heading" className="mt-12">
            <h2 id="decade-heading" className="text-2xl">
              {m.decadeHeading}
            </h2>
            <p className="mt-2 max-w-prose text-sm text-muted">{m.decadeNote}</p>
            <div
              className="mt-4 flex h-40 items-end gap-1 overflow-x-auto"
              role="img"
              tabIndex={0}
              aria-label={m.decadeLabel(placeName, s.decades.filter((d) => d.n).map((d) => `${m.decade(d.d)} ${d.n}`).join(', '))}
            >
              {s.decades.map((d) => (
                <div key={d.d} className="flex h-full min-w-[1.6rem] flex-1 flex-col items-center justify-end" title={`${m.decade(d.d)}: ${d.n}`}>
                  <div className="w-full rounded-t-sm bg-[#e4572e]" style={{ height: `${(d.n / maxD) * 100}%` }} />
                  <span className="mt-1 text-[0.65rem] text-muted">{d.d % 100 === 0 ? d.d : m.decadeTick(String(d.d).slice(2))}</span>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="eq-list-heading" className="mt-12">
            <h2 id="eq-list-heading" className="text-2xl">
              {m.listHeading(sortBy)}
            </h2>
            <div role="group" aria-label={m.sortGroup} className="mt-3 flex flex-wrap gap-2">
              {SORTS.map((o) => (
                <button
                  key={o}
                  type="button"
                  aria-pressed={sortBy === o}
                  onClick={() => setSortBy(o)}
                  className={`rounded-full border px-4 py-1.5 text-sm ${sortBy === o ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
                >
                  {m.sortButton(o)}
                </button>
              ))}
            </div>
            <ul className="mt-4 list-none divide-y divide-border p-0">
              {list.map(({ e, km: d, mag, t }) => (
                <li key={e.id} className="flex items-center gap-4 py-2.5">
                  <span className="w-12 shrink-0 rounded-md py-1 text-center font-display text-black" style={{ background: magColor(mag) }}>
                    {num(mag, 1)}
                  </span>
                  <span className="min-w-0">
                    <Link to={quakeHref(e)} className="block truncate underline-offset-4 hover:underline">
                      {e.place ? usgsPlace(e.place) : e.title}
                    </Link>
                    <span className="block text-sm text-muted">
                      {date(t)} · {m.away(mi(d))}
                      {e.location.depthKm != null ? ` · ${m.deep(int(e.location.depthKm))}` : ''}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            {s.ev.length > 30 && (
              <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-4 rounded-full border border-border px-4 py-1.5 text-sm hover:border-accent">
                {showAll ? m.showFirst : m.showAll(int(s.ev.length))}
              </button>
            )}
          </section>
        </>
      )}

      <section className="mt-14 max-w-prose">
        <h2 className="text-2xl">{m.aboutHeading}</h2>
        <p className="mt-3">{m.about}</p>
        <p className="mt-3">
          <Rich text={m.seeAlso} />
        </p>
        <p className="mt-3 text-sm text-muted">{m.source}</p>
      </section>
      <LocalFaq locale={locale} heading={m.faqHeading} items={m.faq} />
      <LocaleNote />
    </div>
  );
}

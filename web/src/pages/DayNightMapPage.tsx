import { useEffect, useId, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { subsolar, sunAltAt } from '../lib/batch9';
import { belowPath, lightPhase, localParts, PHASE_WORDS, turningPoints, zonedToUtc } from '../lib/dayNight';
import { PLACES } from '../lib/places';
import land from '../data/land-path.json';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { twinFor } from '../i18n/twins';
import { useI18n } from '../i18n/useLocale';
import { DAY_NIGHT_MESSAGES } from '../i18n/messages/dayNight';
import { fixed, homeCrumb, LocalFaq } from '../i18n/batches/t02Shared';

/** Each band darkens the one before: night, then civil, nautical and astronomical twilight ending. */
const BANDS = [0, -6, -12, -18];
const CITY_IDS = ['honolulu', 'anchorage', 'los-angeles', 'denver', 'chicago', 'new-york', 'sao-paulo', 'reykjavik', 'london', 'paris', 'cairo', 'nairobi', 'mumbai', 'singapore', 'tokyo', 'sydney', 'auckland'];
const CITIES = CITY_IDS.map((id) => PLACES.find((p) => p.id === id)!).filter(Boolean);

export default function DayNightMapPage() {
  const { locale } = useI18n();
  const m = DAY_NIGHT_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(m.pageTitle);
  const sunPage = en ? '/sunrise-sunset' : twinFor('/sunrise-sunset', locale)!;
  const d1 = (x: number) => fixed(locale, x, 1);
  const nowMs = useNow(60_000);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { place } = usePlace();
  const tz = place.tz;
  const [sp, setSp] = useSearchParams();
  const dateId = useId(), timeId = useId();
  const raw = sp.get('t') ?? '';
  const pm = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/.exec(raw);
  const picked = pm ? zonedToUtc(pm[1]!, pm[2]!, tz) : null;
  const now = useMemo(() => picked ?? new Date(nowMs), [picked?.getTime(), nowMs]); // eslint-disable-line react-hooks/exhaustive-deps
  const live = !picked;
  const local = localParts(now, tz);
  const setTime = (t: Date | null) => {
    const next = new URLSearchParams(sp);
    if (t) {
      const p = localParts(t, tz);
      next.set('t', `${p.ymd}T${p.hm}`);
    } else next.delete('t');
    setSp(next, { replace: true });
  };
  const setWall = (ymd: string, hm: string) => {
    const t = zonedToUtc(ymd, hm, tz);
    if (t) setTime(t);
  };

  const sun = subsolar(now);
  const bands = useMemo(() => BANDS.map((a) => belowPath(now, a)), [now]);
  const alt = sunAltAt(place.lat, place.lon, now);
  const fmt = (z: string | null, o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(en ? 'en-US' : LOCALES[locale].intl, { timeZone: z ?? undefined, ...o, ...(en || !('hour' in o) ? {} : { hourCycle: 'h23' as const }) }).format(now);
  const utc = fmt('UTC', { hour: 'numeric', minute: '2-digit', timeZoneName: 'short', ...(live ? {} : { month: 'short', day: 'numeric', year: 'numeric' }) });
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const seasons = turningPoints(Number(local.ymd.slice(0, 4)));
  const cities = CITIES.map((c) => ({ c, a: sunAltAt(c.lat, c.lon, now) }));
  const lit = cities.filter((x) => x.a > 0).length;

  return (
    <div>
      <PageHeader
        crumbs={[en ? { label: 'Home', to: '/' } : homeCrumb(locale), { label: m.sunCrumb, to: sunPage }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />

      <section aria-labelledby="when-heading" className="mt-6 rounded-md border border-border bg-surface px-4 py-4">
        <h2 id="when-heading" className="text-lg">
          {mounted
            ? live
              ? m.showingNow
              : m.showing(fmt(tz, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }), placeName)
            : m.showingNow}
        </h2>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label htmlFor={dateId} className="text-sm">
            <span className="block text-muted">{m.date}</span>
            <input
              id={dateId}
              type="date"
              value={mounted ? local.ymd : ''}
              onChange={(e) => e.target.value && setWall(e.target.value, local.hm)}
              className="mt-1 rounded-md border border-border bg-surface px-2 py-1.5"
            />
          </label>
          <label htmlFor={timeId} className="text-sm">
            <span className="block text-muted">{m.timeIn(placeName)}</span>
            <input
              id={timeId}
              type="time"
              value={mounted ? local.hm : ''}
              onChange={(e) => e.target.value && setWall(local.ymd, e.target.value)}
              className="mt-1 rounded-md border border-border bg-surface px-2 py-1.5"
            />
          </label>
          <button type="button" onClick={() => setTime(new Date(now.getTime() - 3_600_000))} className="rounded-md border border-border px-3 py-1.5 text-sm">
            {m.earlier}
          </button>
          <button type="button" onClick={() => setTime(new Date(now.getTime() + 3_600_000))} className="rounded-md border border-border px-3 py-1.5 text-sm">
            {m.later}
          </button>
          <button type="button" onClick={() => setTime(null)} disabled={live} aria-pressed={live} className="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-60">
            {m.now}
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">{m.jumpTo(mounted ? local.ymd.slice(0, 4) : null)}</span>
          {seasons.map((s) => (
            <button key={s.label} type="button" onClick={() => setTime(s.at)} className="rounded-md border border-border px-2.5 py-1">
              {m.seasons[s.label] ?? s.label}
            </button>
          ))}
        </div>
      </section>

      <figure className="mt-6">
        <svg viewBox="0 0 360 180" className="w-full rounded-2xl bg-[#1d4f7a]" role="img" aria-label={m.mapLabel(utc, d1(Math.abs(sun.lat)), sun.lat >= 0 ? 'N' : 'S', d1(Math.abs(sun.lon)), sun.lon >= 0 ? 'E' : 'W')}>
          <path d={(land as { d: string }).d} fill="#7fa36b" />
          {mounted && bands.map((d, i) => <path key={BANDS[i]} d={d} fill="#000814" fillOpacity="0.21" />)}
          {mounted && (
            <>
              <circle cx={sun.lon + 180} cy={90 - sun.lat} r="4" fill="#ffcf4d" stroke="#fff" strokeWidth="0.8" />
              <circle cx={place.lon + 180} cy={90 - place.lat} r="2" fill="#fff" stroke="#c0271a" strokeWidth="0.8" />
            </>
          )}
        </svg>
        <figcaption className="mt-2 text-sm text-muted">{m.caption(placeName)}</figcaption>
      </figure>

      {mounted && (
        <section aria-labelledby="sum-heading" aria-live="polite" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
          <h2 id="sum-heading" className="text-2xl">
            {m.state(placeName, live ? 'live' : now.getTime() < nowMs ? 'past' : 'future', lightPhase(alt))}
          </h2>
          <p className="mt-2">
            {m.sunLine(live, d1(Math.abs(alt)), alt >= 0, utc, d1(Math.abs(sun.lat)), sun.lat >= 0, d1(Math.abs(sun.lon)), sun.lon >= 0)}
          </p>
        </section>
      )}

      {mounted && (
        <section aria-labelledby="cities-heading" className="mt-10">
          <h2 id="cities-heading" className="text-2xl">{m.citiesHeading}</h2>
          <p className="mt-2 text-muted">{m.sunUp(lit, cities.length, live)}</p>
          <div className="mt-3 overflow-x-auto" role="region" aria-label={m.tableRegion} tabIndex={0}>
            <table className="w-full min-w-[28rem] max-w-3xl text-left">
              <caption className="sr-only">{m.tableCaption}</caption>
              <thead className="text-sm text-muted">
                <tr>
                  {m.cols.map((h) => (
                    <th key={h} scope="col" className="py-2 pr-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cities.map(({ c, a }) => (
                  <tr key={c.id} className="border-t border-border tabular-nums">
                    <th scope="row" className="py-2 pr-3 font-normal">
                      <Link to={`${sunPage}?place=${c.id}`}>{cityName(c.name, locale)}</Link>
                    </th>
                    <td className="py-2 pr-3">{fmt(c.tz, { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</td>
                    <td className="py-2 pr-3">{en ? PHASE_WORDS[lightPhase(a)] : m.phases[lightPhase(a)]}</td>
                    <td className="py-2">{a >= 0 ? '' : '−'}{Math.abs(a).toFixed(0)}°</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-sm text-muted">{m.heightNote}</p>
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.readHeading}</h2>
        <p className="mt-3">{m.read1}</p>
        <p className="mt-3">{m.read2}</p>
        <p className="mt-3">
          {m.read3[0]}
          <Link to={sunPage}>{m.read3[1]}</Link>
          {m.read3[2]}
          <Link to="/seasons">{m.read3[3]}</Link>
          {m.read3[4]}
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}

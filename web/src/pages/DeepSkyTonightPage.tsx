import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { moonState } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { compass8, darkWindow, gear, placeObjects, type DeepSky } from '../lib/batch5';
import { moonFreeDark, nextNewMoon, parseNightDate, sizeText } from '../lib/deepSkyNight';
import { instantFromLocal, localInputs } from '../lib/skyChartTime';
import catalog from '../data/messier.json';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import { DEEP_SKY_MESSAGES } from '../i18n/messages/deepSky';
import { conIn, fixed, homeCrumb, LocalFaq, pointIndex, POINTS } from '../i18n/batches/t02Shared';
import { useReady } from '../lib/prerender';

const OBJECTS = (catalog as { objects: DeepSky[] }).objects;
const GEARS = ['All', 'Eyes in a dark sky', 'Binoculars', 'Small telescope', 'Telescope'] as const;

export default function DeepSkyTonightPage() {
  const { locale } = useI18n();
  const t = DEEP_SKY_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(t.pageTitle);
  const intl = en ? 'en-US' : LOCALES[locale].intl;
  const nowMs = useNow(30 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [filter, setFilter] = useState<(typeof GEARS)[number]>('All');
  // In the prerendered HTML too: for New York (or the address's place) on the build day (lib/prerender.ts).
  const mounted = useReady();
  const [sp, setSp] = useSearchParams();
  // ?date=YYYY-MM-DD plans another night (the night that starts on that evening); without it, tonight.
  const night = parseNightDate(sp.get('date'));
  const setNight = (d: string | null) =>
    setSp((p) => { const n = new URLSearchParams(p); if (d) n.set('date', d); else n.delete('date'); return n; }, { replace: true });
  const dayKey = Math.floor(nowMs / 3_600_000);
  const result = useMemo(() => {
    if (!mounted) return null;
    // Tonight: search from 12 hours ago, so after midnight "tonight" is the night still under way. Another night: from noon that day.
    const from = night ? instantFromLocal(night, '12:00', place.tz) ?? new Date(dayKey * 3_600_000) : new Date(dayKey * 3_600_000 - 12 * 3_600_000);
    const w = darkWindow(place.lat, place.lon, from);
    if (!w || w.start.getTime() - from.getTime() > 36 * 3_600_000) return { w: null, list: [], free: null };
    const list = placeObjects(OBJECTS, place.lat, place.lon, w).filter((p) => p.bestAlt >= 20).sort((a, b) => (a.obj.mag ?? 99) - (b.obj.mag ?? 99));
    return { w, list, free: moonFreeDark(place.lat, place.lon, w) };
  }, [mounted, place.lat, place.lon, place.tz, dayKey, night]);
  const today = mounted ? localInputs(now, place.tz).date : '';
  const nightName = night
    ? new Intl.DateTimeFormat(intl, { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(`${night}T12:00:00Z`))
    : null;
  const when = t.when(nightName);
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const dir = (az: number) => (en ? compass8(az) : POINTS[locale][pointIndex(az)]!);
  const pct = (x: number) => String(Math.round(x * 100));
  // sizeText in lib/deepSkyNight.ts, in the page's words: "8′", "1.5° (3.0× the Moon)".
  const size = (arcmin: number | null) => {
    if (en) return sizeText(arcmin);
    if (arcmin === null || !(arcmin > 0)) return '—';
    const v = arcmin < 1 ? `${Math.round(arcmin * 60)}″` : arcmin < 60 ? `${Math.round(arcmin)}′` : `${fixed(locale, arcmin / 60, 1)}°`;
    if (arcmin < 31 * 0.75) return v;
    const x = arcmin / 31;
    return `${v} (${x < 1.25 ? t.moonWidth : t.timesMoon(fixed(locale, x, 1))})`;
  };
  const newMoon = useMemo(() => (result?.w ? nextNewMoon(result.w.start) : null), [result?.w]);
  const newMoonDate = newMoon ? localInputs(newMoon, place.tz).date : null;
  const fmt = (d: Date) =>
    new Intl.DateTimeFormat(intl, { hour: 'numeric', minute: '2-digit', timeZone: place.tz ?? undefined, ...(en ? {} : { hourCycle: 'h23' as const }) }).format(d);
  const moon = result?.w ? moonState(new Date((result.w.start.getTime() + result.w.end.getTime()) / 2)) : null;
  const shown = (result?.list ?? []).filter((p) => filter === 'All' || gear(p.obj.mag) === filter);
  const objName = (o: DeepSky) => (en ? o.name : (t.names[o.m] ?? o.name));

  return (
    <div>
      <PageHeader
        crumbs={en ? [{ label: 'Home', to: '/' }, { label: 'Tonight’s sky', to: '/night-sky' }, { label: t.crumb }] : [homeCrumb(locale), { label: t.crumb }]}
        title={t.title}
        lede={t.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2">
          <span>{t.nightOf}</span>
          <input
            type="date"
            className="rounded-md border border-border bg-surface px-2 py-1"
            value={night ?? today}
            min="1900-01-01"
            max="2100-12-31"
            onChange={(e) => setNight(e.target.value && e.target.value !== today ? e.target.value : null)}
          />
        </label>
        {night && (
          <button type="button" className="rounded-full border border-border px-3 py-1 text-sm" onClick={() => setNight(null)}>
            {t.tonightButton}
          </button>
        )}
      </div>

      {result && !result.w && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">{t.neverDark(placeName, when)}</p>
      )}

      {result?.w && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {t.heading(result.list.length, when)}
            </h2>
            <p className="mt-2" aria-live="polite">
              {t.darkness(fmt(result.w.start), fmt(result.w.end))}{' '}
              {moon && moon.illuminatedFraction > 0.5 ? t.moonBright(pct(moon.illuminatedFraction)) : moon ? t.moonLit(pct(moon.illuminatedFraction)) : ''}{' '}
              {result.free &&
                (result.free.minutes === 0
                  ? t.moonUpAll
                  : result.free.spans.length === 1 && result.free.spans[0]!.from.getTime() === result.w.start.getTime() && result.free.spans[0]!.to.getTime() === result.w.end.getTime()
                    ? t.moonDownAll
                    : t.moonFree(t.hm(result.free.minutes), result.free.spans.map((x) => t.span(fmt(x.from), fmt(x.to)))))}
            </p>
            {moon && moon.illuminatedFraction > 0.5 && newMoonDate && newMoonDate !== night && (
              <p className="mt-2">
                {t.nextNew(new Intl.DateTimeFormat(intl, { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' }).format(new Date(`${newMoonDate}T12:00:00Z`)))}{' '}
                <button type="button" className="text-accent underline" onClick={() => setNight(newMoonDate)}>
                  {t.showThatNight}
                </button>
              </p>
            )}
          </section>

          <div role="group" aria-label={t.showFor} className="mt-8 flex flex-wrap gap-2">
            {GEARS.map((g) => (
              <button key={g} type="button" aria-pressed={filter === g} onClick={() => setFilter(g)} className={`rounded-lg border px-3 py-1.5 ${filter === g ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
                {t.gears[g]}
              </button>
            ))}
          </div>

          <div className="mt-4 overflow-x-auto" role="region" aria-label={t.tableRegion} tabIndex={0}>
            <table className="w-full min-w-[48rem] text-left">
              <caption className="sr-only">{t.tableCaption(when)}</caption>
              <thead className="text-sm text-muted">
                <tr>
                  {t.cols.map((h, i) => (
                    <th key={h} scope="col" className={`py-2 font-medium ${i < 5 ? 'pr-3' : ''}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((p) => (
                  <tr key={p.obj.m} className="border-t border-border">
                    <th scope="row" className="py-2 pr-3 font-normal">
                      <span className="font-medium">M{p.obj.m}</span>
                      {objName(p.obj) ? ` ${objName(p.obj)}` : ''}
                      <span className="block text-sm text-muted">
                        {p.obj.ngc?.replace(/^(NGC|IC)0*/, '$1 ') ?? ''}
                        {p.obj.const ? t.inCon(conIn(p.obj.const, locale)) : ''}
                      </span>
                    </th>
                    <td className="py-2 pr-3">{en ? p.obj.type : (t.types[p.obj.type] ?? p.obj.type)}</td>
                    <td className="py-2 pr-3 tabular-nums">{p.obj.mag !== null ? t.magnitude(fixed(locale, p.obj.mag, 1)) : '—'}</td>
                    <td className="py-2 pr-3">{size(p.obj.sizeArcmin)}</td>
                    <td className="py-2 pr-3">{t.bestSeen(fmt(p.bestTime), Math.round(p.bestAlt), dir(p.bestAz))}</td>
                    <td className="py-2">{t.gears[gear(p.obj.mag)]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {shown.length === 0 && <p className="mt-3">{t.noneInGroup(when)}</p>}
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{t.tipsHeading}</h2>
        <p className="mt-3">{t.tips1}</p>
        <p className="mt-3">{t.tips2}</p>
        <p className="mt-3">
          {t.tips3[0]}
          <Link to="/sky-chart">{t.tips3[1]}</Link>
          {t.tips3[2]}
          <Link to="/stargazing-forecast">{t.tips3[3]}</Link>
          {t.tips3[4]}
        </p>
        <p className="mt-3 text-sm text-muted">{t.credit}</p>
      </section>
      <LocalFaq locale={locale} items={t.faq} />
      <LocaleNote />
    </div>
  );
}

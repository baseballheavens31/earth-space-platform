import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { sunDay } from '@esi/core/sky';
import { MonthNav, useMonthParam } from '../components/MonthNav';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { daysInMonth, localMidnight, localYearMonth } from '../lib/localDate';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { COMMON_MESSAGES } from '../i18n/messages/common';
import { SUN_MESSAGES } from '../i18n/messages/sun';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';

const hm = (min: number) => `${Math.floor(min / 60)}h ${String(Math.round(min % 60)).padStart(2, '0')}m`;

export default function SunriseSunsetPage() {
  const { locale } = useI18n();
  const m = SUN_MESSAGES[locale];
  const intl = LOCALES[locale].intl;
  usePageTitle(m.pageTitle);
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { place, setPlace } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const tz = mounted ? place.tz : 'UTC';
  const { year, month, go } = useMonthParam(localYearMonth(now, tz));

  const rows = useMemo(() => {
    // Rise and set times depend on the place, so they are worked out in the browser only.
    if (!mounted) return [];
    const n = daysInMonth(year, month);
    let prev: number | null = null;
    const prevStart = localMidnight(year, month, 0 + 1, tz);
    const before = sunDay(place.lat, place.lon, new Date(prevStart.getTime() - 86_400_000)).dayLengthMin;
    prev = before;
    return Array.from({ length: n }, (_, i) => {
      const start = localMidnight(year, month, i + 1, tz);
      const s = sunDay(place.lat, place.lon, start);
      const change = s.dayLengthMin !== null && prev !== null ? s.dayLengthMin - prev : null;
      prev = s.dayLengthMin;
      return { day: i + 1, start, s, change };
    });
  }, [mounted, year, month, tz, place.lat, place.lon]);

  const clock = (d: Date | null) =>
    d
      ? new Intl.DateTimeFormat(intl, {
          timeZone: tz ?? 'UTC',
          hour: 'numeric',
          minute: '2-digit',
          ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
        }).format(d)
      : '—';
  const weekday = (d: Date) => new Intl.DateTimeFormat(intl, { timeZone: tz ?? 'UTC', weekday: 'short' }).format(d);
  const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? 'UTC' }).format(now);
  const longest = rows.reduce<(typeof rows)[number] | null>((a, r) => ((r.s.dayLengthMin ?? -1) > (a?.s.dayLengthMin ?? -1) ? r : a), null);
  const shortest = rows.reduce<(typeof rows)[number] | null>(
    (a, r) => ((r.s.dayLengthMin ?? 1e9) < (a?.s.dayLengthMin ?? 1e9) ? r : a),
    null,
  );
  const first = rows[0]?.s.dayLengthMin;
  const last = rows[rows.length - 1]?.s.dayLengthMin;
  const monthName = new Intl.DateTimeFormat(intl, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month - 1, 15)),
  );

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky' }, { label: m.crumb }]
            : [{ label: Object.values(COMMON_MESSAGES[locale].chrome.nav)[0]!, to: LOCALES[locale].prefix }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />
      <div className="print:hidden">
        <PlacePicker place={place} setPlace={setPlace} now={now} />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="print:hidden">
          <MonthNav year={year} month={month} go={go} label={m.chooseMonth} prevLabel={m.prevMonth} nextLabel={m.nextMonth} intl={intl} />
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg border border-border px-4 py-2 hover:border-accent print:hidden"
        >
          {m.print}
        </button>
      </div>
      <h2 className="mt-6 text-2xl">{m.monthIn(monthName, mounted ? placeName : m.yourPlace)}</h2>

      {!mounted && <p className="mt-4 text-muted">{m.working}</p>}

      {mounted && first != null && last != null && (
        <p className="mt-2 max-w-prose">
          {m.trend(
            last > first,
            hm(Math.abs(last - first)),
            longest && shortest && longest !== shortest ? m.range(hm(shortest.s.dayLengthMin ?? 0), hm(longest.s.dayLengthMin ?? 0)) : null,
          )}
        </p>
      )}

      {mounted && (
        <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={m.tableRegion}>
          <table className="w-full min-w-[40rem] border-collapse text-left text-sm tabular-nums">
            <caption className="sr-only">{m.caption(monthName, placeName)}</caption>
            <thead className="text-muted">
              <tr className="border-b border-border">
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.cols.day}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.cols.firstLight}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.cols.sunrise}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.cols.noon}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.cols.sunset}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.cols.lastLight}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.cols.length}
                </th>
                <th scope="col" className="py-2 font-normal">
                  {m.cols.change}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const key = `${year}-${String(month).padStart(2, '0')}-${String(r.day).padStart(2, '0')}`;
                const today = key === todayKey;
                return (
                  <tr key={r.day} className={`border-b border-border/60 ${today ? 'bg-surface font-medium' : ''}`}>
                    <th scope="row" className="py-1.5 pr-3 text-left font-normal">
                      {weekday(new Date(r.start.getTime() + 12 * 3_600_000))} {r.day}
                      {today && <span className="ml-1 text-xs text-muted">{m.today}</span>}
                    </th>
                    <td className="py-1.5 pr-3">{clock(r.s.civilDawn)}</td>
                    <td className="py-1.5 pr-3">
                      {r.s.regime === 'polar-night' ? m.staysDown : r.s.regime === 'polar-day' ? m.staysUp : clock(r.s.sunrise)}
                    </td>
                    <td className="py-1.5 pr-3">{clock(r.s.solarNoon)}</td>
                    <td className="py-1.5 pr-3">{r.s.regime === 'normal' ? clock(r.s.sunset) : '—'}</td>
                    <td className="py-1.5 pr-3">{clock(r.s.civilDusk)}</td>
                    <td className="py-1.5 pr-3">
                      {r.s.dayLengthMin != null
                        ? hm(r.s.dayLengthMin)
                        : r.s.regime === 'polar-day'
                          ? '24 h'
                          : r.s.regime === 'polar-night'
                            ? '0 h'
                            : '—'}
                    </td>
                    <td className="py-1.5">
                      {r.change == null
                        ? '—'
                        : `${r.change >= 0 ? '+' : '−'}${Math.floor(Math.abs(r.change))}m ${String(Math.round((Math.abs(r.change) % 1) * 60)).padStart(2, '0')}s`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <section className="mt-12 max-w-prose print:hidden">
        <h2 className="text-2xl">{m.meaningHeading}</h2>
        <p className="mt-3">{m.meaning}</p>
        {locale === 'en' && (
          <p className="mt-3">
            For golden hour and blue hour see <Link to="/light">light and rainbows</Link>; for why days lengthen and shorten,{' '}
            <Link to="/seasons">the seasons</Link>.
          </p>
        )}
      </section>
      <LocaleNote />
    </div>
  );
}

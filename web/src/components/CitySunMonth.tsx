/**
 * A city's sunrise and sunset for every day of a month, with first and last light, solar noon, where on the
 * horizon the Sun rises and sets, and how the day length changes. Worked out in the browser (astronomy-engine).
 */
import { useMemo } from 'react';
import { useReady } from '../lib/prerender';
import { Link } from 'react-router-dom';
import { sunDay } from '@esi/core/sky';
import { MonthNav, useMonthParam } from './MonthNav';
import { changeText } from '../lib/citySky';
import { daysInMonth, localMidnight, localYearMonth } from '../lib/localDate';
import { sunAzAlt } from '../lib/sunExtras';
import { useI18n } from '../i18n/useLocale';
import { LOCALES } from '../i18n/locales';
import { CITY_MESSAGES } from '../i18n/messages/city';
import { SUN_MESSAGES } from '../i18n/messages/sun';

export function CitySunMonth({
  name,
  lat,
  lon,
  tz,
  now,
  sunrisePageLink,
}: {
  name: string;
  lat: number;
  lon: number;
  tz: string;
  now: Date;
  /** The sunrise page (in this language) opened on this city. */
  sunrisePageLink: string;
}) {
  const { locale } = useI18n();
  const m = CITY_MESSAGES[locale];
  const s = SUN_MESSAGES[locale];
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  // In the prerendered HTML too (lib/prerender.ts): the city's month is the same for every visitor.
  const mounted = useReady();
  const { year, month, go } = useMonthParam(localYearMonth(now, tz));

  const rows = useMemo(() => {
    if (!mounted) return [];
    let prev = sunDay(lat, lon, localMidnight(year, month, 0, tz)).dayLengthMin;
    return Array.from({ length: daysInMonth(year, month) }, (_, i) => {
      const start = localMidnight(year, month, i + 1, tz);
      const d = sunDay(lat, lon, start);
      const change = d.dayLengthMin !== null && prev !== null ? d.dayLengthMin - prev : null;
      prev = d.dayLengthMin;
      return { day: i + 1, start, s: d, change };
    });
  }, [mounted, year, month, tz, lat, lon]);

  const clock = (d: Date | null) =>
    d
      ? new Intl.DateTimeFormat(intl, {
          timeZone: tz,
          hour: 'numeric',
          minute: '2-digit',
          ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
        }).format(d)
      : '—';
  const weekday = (d: Date) => new Intl.DateTimeFormat(intl, { timeZone: tz, weekday: 'short' }).format(d);
  const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(now);
  const monthName = new Intl.DateTimeFormat(intl, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month - 1, 15)),
  );
  const az = (d: Date) => `${Math.round(sunAzAlt(lat, lon, d).az)}°`;
  const lens = rows.map((r) => r.s.dayLengthMin).filter((x): x is number => x !== null);
  const first = rows[0]?.s.dayLengthMin,
    last = rows[rows.length - 1]?.s.dayLengthMin;
  const th = 'py-2 pr-3 font-normal';

  return (
    <section aria-labelledby="month-heading" className="mt-14" id="city-month">
      <h2 id="month-heading" className="text-3xl">
        {m.monthHeading(name)}
      </h2>
      {/* The month shown depends on the visitor's day, so the buttons appear once the page has loaded. */}
      {mounted && (
        <div className="mt-4">
          <MonthNav year={year} month={month} go={go} label={s.chooseMonth} prevLabel={s.prevMonth} nextLabel={s.nextMonth} intl={intl} />
        </div>
      )}
      {!mounted ? (
        <p className="mt-4 text-muted">{m.working}</p>
      ) : (
        <>
          {first != null && last != null && lens.length > 1 && (
            <p className="mt-3 max-w-prose" aria-live="polite">
              {s.trend(last > first, m.hm(Math.abs(last - first)), s.range(m.hm(Math.min(...lens)), m.hm(Math.max(...lens))))}
            </p>
          )}
          <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={s.tableRegion}>
            <table className="w-full min-w-[40rem] border-collapse text-left text-sm tabular-nums">
              <caption className="sr-only">{s.caption(monthName, name)}</caption>
              <thead className="text-muted">
                <tr className="border-b border-border">
                  <th scope="col" className={th}>
                    {s.cols.day}
                  </th>
                  <th scope="col" className={th}>
                    {s.cols.firstLight}
                  </th>
                  <th scope="col" className={th}>
                    {s.cols.sunrise}
                  </th>
                  <th scope="col" className={th}>
                    {s.cols.noon}
                  </th>
                  <th scope="col" className={th}>
                    {s.cols.sunset}
                  </th>
                  <th scope="col" className={th}>
                    {s.cols.lastLight}
                  </th>
                  <th scope="col" className={th}>
                    {s.cols.length}
                  </th>
                  <th scope="col" className="py-2 font-normal">
                    {s.cols.change}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const key = `${year}-${String(month).padStart(2, '0')}-${String(r.day).padStart(2, '0')}`;
                  const isToday = key === todayKey;
                  return (
                    <tr
                      key={r.day}
                      className={`border-b border-border/60 ${isToday ? 'bg-surface font-medium' : ''}`}
                      aria-current={isToday ? 'date' : undefined}
                    >
                      <th scope="row" className="py-1.5 pr-3 text-left font-normal">
                        {weekday(new Date(r.start.getTime() + 12 * 3_600_000))} {r.day}
                        {isToday && <span className="ml-1 text-xs text-muted">{s.today}</span>}
                      </th>
                      <td className="py-1.5 pr-3">{clock(r.s.civilDawn)}</td>
                      <td className="py-1.5 pr-3">
                        {r.s.regime === 'polar-night'
                          ? s.staysDown
                          : r.s.regime === 'polar-day'
                            ? s.staysUp
                            : r.s.sunrise
                              ? `${clock(r.s.sunrise)} (${az(r.s.sunrise)})`
                              : '—'}
                      </td>
                      <td className="py-1.5 pr-3">{clock(r.s.solarNoon)}</td>
                      <td className="py-1.5 pr-3">
                        {r.s.regime === 'normal' && r.s.sunset ? `${clock(r.s.sunset)} (${az(r.s.sunset)})` : '—'}
                      </td>
                      <td className="py-1.5 pr-3">{clock(r.s.civilDusk)}</td>
                      <td className="py-1.5 pr-3">
                        {r.s.dayLengthMin != null
                          ? m.hm(r.s.dayLengthMin)
                          : r.s.regime === 'polar-day'
                            ? '24 h'
                            : r.s.regime === 'polar-night'
                              ? '0 h'
                              : '—'}
                      </td>
                      <td className="py-1.5">{r.change == null ? '—' : changeText(r.change)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 max-w-prose text-sm text-muted">
            {m.monthNote} <Link to={sunrisePageLink}>{m.monthMore}</Link>
          </p>
        </>
      )}
    </section>
  );
}

import { useMemo } from 'react';
import { MonthNav, useMonthParam } from '../components/MonthNav';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { daysInMonth, localMidnight, localYearMonth } from '../lib/localDate';
import { compass8, moonMonth, moonNext } from '../lib/moonTimes';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { MOON_TIMES_MESSAGES } from '../i18n/messages/moonTimes';
import { WIDGET_MESSAGES } from '../i18n/messages/widgets';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import { useReady } from '../lib/prerender';

export default function MoonriseMoonsetPage() {
  const { locale, f } = useI18n();
  const m = MOON_TIMES_MESSAGES[locale];
  const phases = WIDGET_MESSAGES[locale].phases;
  const intl = LOCALES[locale].intl;
  usePageTitle(m.metaTitle);
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  // In the prerendered HTML too: for New York (or the address's place) on the build day (lib/prerender.ts).
  const mounted = useReady();
  const { place, setPlace } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const tz = place.tz;
  const { year, month, go } = useMonthParam(localYearMonth(now, tz));

  const rows = useMemo(() => {
    // Depends on the place, so worked out in the browser only.
    if (!mounted) return [];
    const n = daysInMonth(year, month);
    const starts = Array.from({ length: n + 1 }, (_, i) => localMidnight(year, month, i + 1, tz));
    return moonMonth(place.lat, place.lon, starts);
  }, [mounted, year, month, tz, place.lat, place.lon]);

  const clock = (d: Date) =>
    new Intl.DateTimeFormat(intl, {
      timeZone: tz ?? 'UTC',
      hour: 'numeric',
      minute: '2-digit',
      ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
    }).format(d);
  const weekday = (d: Date) => new Intl.DateTimeFormat(intl, { timeZone: tz ?? 'UTC', weekday: 'short' }).format(d);
  const dayKey = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? 'UTC' }).format(d);
  const todayKey = dayKey(now);
  const today = rows.find((r) => dayKey(r.start) === todayKey);
  const monthName = new Intl.DateTimeFormat(intl, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month - 1, 15)),
  );
  const withDir = (t: Date | null, az: number | null) => (t && az != null ? `${clock(t)} (${m.compass[compass8(az)]})` : null);
  // Tomorrow's times say which day, so "next" reads right after midnight.
  const when = (t: Date) => (dayKey(t) === todayKey ? clock(t) : `${weekday(t)} ${clock(t)}`);
  const highWords = (t: Date, alt: number, az: number, withDay: boolean) =>
    `${withDay ? when(t) : clock(t)} (${f.int(Math.round(alt))}° ${m.compass[compass8(az)]})`;
  const nx = useMemo(() => (mounted ? moonNext(place.lat, place.lon, new Date(nowMs)) : null), [mounted, place.lat, place.lon, nowMs]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {nx && (
        <p className="mt-6 max-w-prose font-display text-2xl leading-snug" id="moon-next">
          {m.next(
            nx.up,
            nx.rise && nx.riseAz != null ? `${when(nx.rise)} (${m.compass[compass8(nx.riseAz)]})` : null,
            nx.high && nx.high.alt > 0 ? highWords(nx.high.at, nx.high.alt, nx.high.az, true) : null,
            nx.set && nx.setAz != null ? `${when(nx.set)} (${m.compass[compass8(nx.setAz)]})` : null,
          )}
        </p>
      )}
      {today && (
        <p className="mt-2 max-w-prose text-muted">
          {m.today(withDir(today.rise, today.riseAz), withDir(today.set, today.setAz))}
        </p>
      )}

      <div className="mt-8">
        <MonthNav year={year} month={month} go={go} label={m.chooseMonth} prevLabel={m.prevMonth} nextLabel={m.nextMonth} intl={intl} />
      </div>
      <h2 className="mt-6 text-2xl">{m.monthIn(monthName, mounted ? placeName : m.yourPlace)}</h2>
      {!mounted && <p className="mt-4 text-muted">{m.working}</p>}

      {mounted && (
        <div className="mt-4 overflow-x-auto" tabIndex={0} aria-label={m.tableRegion}>
          <table className="w-full min-w-[42rem] border-collapse text-left text-sm tabular-nums">
            <caption className="sr-only">{m.caption(monthName, placeName)}</caption>
            <thead className="text-muted">
              <tr className="border-b border-border">
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.cols.day}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.cols.rise}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.cols.set}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.cols.high}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.cols.phase}
                </th>
                <th scope="col" className="py-2 font-normal">
                  {m.cols.lit}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const isToday = dayKey(r.start) === todayKey;
                return (
                  <tr
                    key={r.day}
                    className={`border-b border-border ${isToday ? 'bg-surface-2 font-medium' : ''}`}
                    aria-current={isToday ? 'date' : undefined}
                  >
                    <th scope="row" className="py-1.5 pr-3 font-normal">
                      {weekday(r.start)} {r.day}
                    </th>
                    <td className="py-1.5 pr-3">{withDir(r.rise, r.riseAz) ?? <span aria-label={m.noRise}>—</span>}</td>
                    <td className="py-1.5 pr-3">{withDir(r.set, r.setAz) ?? <span aria-label={m.noSet}>—</span>}</td>
                    <td className="py-1.5 pr-3">
                      {r.high && r.highAlt != null && r.highAz != null && r.highAlt > 0 ? highWords(r.high, r.highAlt, r.highAz, false) : '—'}
                    </td>
                    <td className="py-1.5 pr-3">{phases[r.phase] ?? r.phase}</td>
                    <td className="py-1.5">{f.pct(r.illuminated)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {mounted && <p className="mt-2 text-sm text-muted">{m.compassNote}</p>}

      <section aria-labelledby="why" className="mt-12 max-w-prose">
        <h2 id="why" className="text-xl">
          {m.howHeading}
        </h2>
        <p className="mt-3">{m.how}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </div>
  );
}

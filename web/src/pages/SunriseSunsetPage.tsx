import { useMemo, useState } from 'react';
import { sunDay } from '@esi/core/sky';
import { MonthNav, useMonthParam } from '../components/MonthNav';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { daysInMonth, localMidnight, localYearMonth } from '../lib/localDate';
import { nextSeason, point8, solstices, sunAzAlt } from '../lib/sunExtras';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { COMMON_MESSAGES } from '../i18n/messages/common';
import { SUN_MESSAGES } from '../i18n/messages/sun';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import { TwinLink } from '../i18n/batches/t10Ui';
import { useReady } from '../lib/prerender';

const hm = (min: number) => `${Math.floor(min / 60)}h ${String(Math.round(min % 60)).padStart(2, '0')}m`;

export default function SunriseSunsetPage() {
  const { locale } = useI18n();
  const m = SUN_MESSAGES[locale];
  const intl = LOCALES[locale].intl;
  usePageTitle(m.pageTitle);
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  // In the prerendered HTML too: for New York (or the address's place) on the build day (lib/prerender.ts).
  const mounted = useReady();
  const { place, setPlace } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const tz = place.tz;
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

  const [allTwilight, setAllTwilight] = useState(false);
  const deg = (a: number) => `${Math.round(a)}°`;
  const dirOf = (az: number) => m.dirs[point8(az)];

  // Today, the year's shortest and longest days, and the next season, for the summary at the top.
  const today = useMemo(() => {
    if (!mounted) return null;
    const [y, mo, d] = todayKey.split('-').map(Number) as [number, number, number];
    const start = localMidnight(y, mo, d, tz);
    const s = sunDay(place.lat, place.lon, start);
    const before = sunDay(place.lat, place.lon, localMidnight(y, mo, d - 1, tz));
    const sol = solstices(y);
    const lenOn = (at: Date) => {
      const ym = new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? 'UTC' }).format(at).split('-').map(Number) as [number, number, number];
      return sunDay(place.lat, place.lon, localMidnight(ym[0], ym[1], ym[2], tz)).dayLengthMin;
    };
    const a = lenOn(sol.june),
      b = lenOn(sol.december);
    return {
      s,
      change: s.dayLengthMin != null && before.dayLengthMin != null ? s.dayLengthMin - before.dayLengthMin : null,
      shortest: a != null && b != null ? Math.min(a, b) : null,
      longest: a != null && b != null ? Math.max(a, b) : null,
      season: nextSeason(now),
    };
  }, [mounted, todayKey, tz, place.lat, place.lon, now]);

  // Day length every fourth day of this year, for the chart.
  const yearCurve = useMemo(() => {
    if (!mounted) return null;
    const pts: [number, number][] = [];
    for (let doy = 0; doy < 366; doy += 4) {
      const d = new Date(Date.UTC(year, 0, 1 + doy));
      if (d.getUTCFullYear() !== year) break;
      const s = sunDay(place.lat, place.lon, localMidnight(year, d.getUTCMonth() + 1, d.getUTCDate(), tz));
      pts.push([doy, s.dayLengthMin ?? (s.regime === 'polar-day' ? 1440 : 0)]);
    }
    return pts;
  }, [mounted, year, tz, place.lat, place.lon]);
  const changeText = (c: number) => `${Math.floor(Math.abs(c))}m ${String(Math.round((Math.abs(c) % 1) * 60)).padStart(2, '0')}s`;
  const longDate = (d: Date) =>
    new Intl.DateTimeFormat(intl, { timeZone: tz ?? 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(d);

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky-tonight' }, { label: m.crumb }]
            : [{ label: Object.values(COMMON_MESSAGES[locale].chrome.nav)[0]!, to: LOCALES[locale].prefix }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />
      <div className="print:hidden">
        <PlacePicker place={place} setPlace={setPlace} now={now} />
      </div>

      {today && (
        <section aria-labelledby="sun-today" id="sun-today-box" className="mt-6 max-w-prose print:hidden">
          <h2 id="sun-today" className="text-xl">
            {m.todayHeading}
          </h2>
          {today.s.regime === 'normal' && today.s.sunrise && today.s.sunset ? (
            <>
              <p className="mt-2 font-display text-2xl">
                {m.todayRise(
                  clock(today.s.sunrise),
                  dirOf(sunAzAlt(place.lat, place.lon, today.s.sunrise).az),
                  deg(sunAzAlt(place.lat, place.lon, today.s.sunrise).az),
                )}
              </p>
              <p className="font-display text-2xl">
                {m.todaySet(
                  clock(today.s.sunset),
                  dirOf(sunAzAlt(place.lat, place.lon, today.s.sunset).az),
                  deg(sunAzAlt(place.lat, place.lon, today.s.sunset).az),
                )}
              </p>
              {today.s.dayLengthMin != null && today.change != null && (
                <p className="mt-2">{m.todayLength(hm(today.s.dayLengthMin), changeText(today.change), today.change >= 0)}</p>
              )}
            </>
          ) : (
            <p className="mt-2 font-display text-2xl">{today.s.regime === 'polar-day' ? m.staysUp : m.staysDown}</p>
          )}
          {today.shortest != null && today.longest != null && <p className="mt-1">{m.solstices(hm(today.shortest), hm(today.longest))}</p>}
          <p className="mt-1">{m.nextSeason(m.seasons[today.season.key], longDate(today.season.at))}</p>
        </section>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="print:hidden">
          <MonthNav year={year} month={month} go={go} label={m.chooseMonth} prevLabel={m.prevMonth} nextLabel={m.nextMonth} intl={intl} />
        </div>
        <button
          type="button"
          aria-pressed={allTwilight}
          onClick={() => setAllTwilight((v) => !v)}
          className="rounded-lg border border-border px-4 py-2 hover:border-accent print:hidden"
        >
          {allTwilight ? m.hideTwilight : m.showTwilight}
        </button>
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
                {allTwilight && (
                  <>
                    <th scope="col" className="py-2 pr-3 font-normal">
                      {m.cols2.astroDawn}
                    </th>
                    <th scope="col" className="py-2 pr-3 font-normal">
                      {m.cols2.nauticalDawn}
                    </th>
                  </>
                )}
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
                {allTwilight && (
                  <>
                    <th scope="col" className="py-2 pr-3 font-normal">
                      {m.cols2.nauticalDusk}
                    </th>
                    <th scope="col" className="py-2 pr-3 font-normal">
                      {m.cols2.astroDusk}
                    </th>
                    <th scope="col" className="py-2 pr-3 font-normal">
                      {m.cols2.noonAlt}
                    </th>
                  </>
                )}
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
                const isToday = key === todayKey;
                return (
                  <tr key={r.day} className={`border-b border-border/60 ${isToday ? 'bg-surface font-medium' : ''}`}>
                    <th scope="row" className="py-1.5 pr-3 text-left font-normal">
                      {weekday(new Date(r.start.getTime() + 12 * 3_600_000))} {r.day}
                      {isToday && <span className="ml-1 text-xs text-muted">{m.today}</span>}
                    </th>
                    {allTwilight && (
                      <>
                        <td className="py-1.5 pr-3">{clock(r.s.astronomicalDawn)}</td>
                        <td className="py-1.5 pr-3">{clock(r.s.nauticalDawn)}</td>
                      </>
                    )}
                    <td className="py-1.5 pr-3">{clock(r.s.civilDawn)}</td>
                    <td className="py-1.5 pr-3">
                      {r.s.regime === 'polar-night'
                        ? m.staysDown
                        : r.s.regime === 'polar-day'
                          ? m.staysUp
                          : r.s.sunrise
                            ? `${clock(r.s.sunrise)} (${deg(sunAzAlt(place.lat, place.lon, r.s.sunrise).az)})`
                            : '—'}
                    </td>
                    <td className="py-1.5 pr-3">{clock(r.s.solarNoon)}</td>
                    <td className="py-1.5 pr-3">
                      {r.s.regime === 'normal' && r.s.sunset
                        ? `${clock(r.s.sunset)} (${deg(sunAzAlt(place.lat, place.lon, r.s.sunset).az)})`
                        : '—'}
                    </td>
                    <td className="py-1.5 pr-3">{clock(r.s.civilDusk)}</td>
                    {allTwilight && (
                      <>
                        <td className="py-1.5 pr-3">{clock(r.s.nauticalDusk)}</td>
                        <td className="py-1.5 pr-3">{clock(r.s.astronomicalDusk)}</td>
                        <td className="py-1.5 pr-3">{r.s.solarNoon ? deg(sunAzAlt(place.lat, place.lon, r.s.solarNoon).alt) : '—'}</td>
                      </>
                    )}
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

      {yearCurve &&
        yearCurve.length > 10 &&
        (() => {
          const W = 720,
            H = 180,
            pad = 10;
          const max = Math.max(...yearCurve.map((p) => p[1])),
            min = Math.min(...yearCurve.map((p) => p[1]));
          const x = (doy: number) => (doy / 365) * W;
          const y = (v: number) => pad + (1 - v / 1440) * (H - 2 * pad);
          const d = yearCurve.map(([doy, v], i) => `${i ? 'L' : 'M'}${x(doy).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
          const startOfYear = Date.UTC(year, 0, 1);
          const todayDoy = Math.floor((Date.parse(`${todayKey}T00:00:00Z`) - startOfYear) / 86_400_000);
          const months = Array.from({ length: 12 }, (_, i) => ({
            x: x(Math.floor((Date.UTC(year, i, 1) - startOfYear) / 86_400_000)),
            label: new Intl.DateTimeFormat(intl, { month: 'narrow', timeZone: 'UTC' }).format(new Date(Date.UTC(year, i, 15))),
          }));
          return (
            <section aria-labelledby="sun-year" className="mt-10 print:hidden">
              <h2 id="sun-year" className="text-xl">
                {m.yearHeading(placeName)}
              </h2>
              <svg viewBox={`0 0 ${W} ${H + 18}`} className="mt-3 w-full" role="img" aria-label={m.yearChart(hm(min), hm(max))}>
                {[6, 12, 18].map((h) => (
                  <g key={h}>
                    <line x1="0" x2={W} y1={y(h * 60)} y2={y(h * 60)} stroke="currentColor" className="text-border" />
                    <text x="2" y={y(h * 60) - 3} className="fill-current text-muted" fontSize="11">
                      {h} h
                    </text>
                  </g>
                ))}
                <path d={d} fill="none" stroke="currentColor" strokeWidth="2.5" className="text-accent" />
                {todayDoy >= 0 && todayDoy < 366 && (
                  <line
                    x1={x(todayDoy)}
                    x2={x(todayDoy)}
                    y1="0"
                    y2={H}
                    stroke="currentColor"
                    strokeDasharray="4 4"
                    className="text-muted"
                  />
                )}
                {months.map((mo, i) => (
                  <text key={i} x={mo.x + 4} y={H + 14} className="fill-current text-muted" fontSize="11">
                    {mo.label}
                  </text>
                ))}
              </svg>
            </section>
          );
        })()}

      <section className="mt-12 max-w-prose print:hidden">
        <h2 className="text-2xl">{m.meaningHeading}</h2>
        <p className="mt-3">{m.meaning}</p>
        <p className="mt-3">{m.twilightNote}</p>
        <p className="mt-3">
          {m.seeAlso[0]}
          <TwinLink to="/golden-hour" locale={locale}>
            {m.seeAlso[1]}
          </TwinLink>
          {m.seeAlso[2]}
          <TwinLink to="/seasons" locale={locale}>
            {m.seeAlso[3]}
          </TwinLink>
          {m.seeAlso[4]}
        </p>
      </section>
      <LocaleNote />
    </div>
  );
}

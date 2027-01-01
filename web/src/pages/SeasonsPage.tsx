import { useMemo } from 'react';
import { nextSeasonEvents, seasonsOf, SEASON_EVENT_KEYS, type SeasonEventKey } from '@esi/core/calendar';
import { sunDay } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { richText } from '../components/PageFaq';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import type { Place } from '../lib/places';
import { astronomicalSeason, dayLengthHours, meteorologicalSeason, noonAltitude } from '../lib/seasonInfo';
import { dateFormat, listWords } from '../i18n/batches/t09Words';
import { LOCALES, type Locale } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { SEASONS_MESSAGES } from '../i18n/messages/seasons';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import { isPrerender, useReady } from '../lib/prerender';

const DEC: Record<SeasonEventKey, number> = { marchEquinox: 0, juneSolstice: 23.44, septemberEquinox: 0, decemberSolstice: -23.44 };
const doyOf = (d: Date) =>
  Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86_400_000) + 1;

/** Day length through the year at a latitude, with today marked. */
function YearChart({ lat, today, name, locale }: { lat: number; today: number; name: string; locale: Locale }) {
  const m = SEASONS_MESSAGES[locale];
  const pts = Array.from({ length: 365 }, (_, i) => dayLengthHours(lat, i + 1));
  const W = 730;
  const H = 160;
  const y = (h: number) => H - 10 - (h / 24) * (H - 20);
  const path = pts.map((h, i) => `${i ? 'L' : 'M'}${(i * 2).toFixed(0)},${y(h).toFixed(1)}`).join('');
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const months =
    locale === 'en'
      ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      : Array.from({ length: 12 }, (_, i) =>
          new Intl.DateTimeFormat(LOCALES[locale].intl, { month: 'short', timeZone: 'UTC' }).format(Date.UTC(2001, i, 15)).replace(/\.$/, ''),
        );
  return (
    <figure className="mt-6 max-w-4xl">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-44 w-full"
        preserveAspectRatio="none"
        role="img"
        aria-label={m.chartLabel(name, hm(min * 60), hm(max * 60))}
      >
        {[6, 12, 18].map((h) => (
          <line key={h} x1="0" x2={W} y1={y(h)} y2={y(h)} stroke="currentColor" strokeOpacity="0.15" strokeWidth="0.6" />
        ))}
        <path d={`${path}L${W - 2},${H - 10}L0,${H - 10}Z`} fill="#f2c94c" fillOpacity="0.35" />
        <path d={path} fill="none" stroke="#c58a00" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        <line
          x1={(today - 1) * 2}
          x2={(today - 1) * 2}
          y1="0"
          y2={H}
          stroke="currentColor"
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <figcaption className="relative mt-1 h-5 text-xs text-muted" aria-hidden="true">
        {months.map((m, i) => (
          <span key={m} className="absolute" style={{ left: `${(i / 12) * 100}%` }}>
            {m}
          </span>
        ))}
      </figcaption>
      <p className="mt-1 text-sm text-muted">{m.chartNote}</p>
    </figure>
  );
}

/** The day near an equinox when day and night are closest to equal (the equilux) at a place. */
function equilux(place: Place, equinox: Date): Date | null {
  let best: { t: Date; diff: number } | null = null;
  for (let k = -10; k <= 10; k++) {
    const s = sunDay(place.lat, place.lon, dayStartAt(new Date(equinox.getTime() + k * 86_400_000), place.lon));
    if (s.dayLengthMin === null || !s.sunrise) continue;
    const diff = Math.abs(s.dayLengthMin - 720);
    if (!best || diff < best.diff) best = { t: s.sunrise, diff };
  }
  return best?.t ?? null;
}

/** Dates and times in the page's language. */
function formatsFor(locale: Locale) {
  return {
    /** "Sun, December 21, 2026" */
    full: (d: Date, tz: string | null) => {
      const s = dateFormat(locale, { timeZone: tz ?? 'UTC', weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })(d);
      return locale === 'en' ? s : s.charAt(0).toUpperCase() + s.slice(1);
    },
    /** "December 21, 2026" */
    dayYear: (d: Date, tz: string | null) => dateFormat(locale, { timeZone: tz ?? 'UTC', month: 'long', day: 'numeric', year: 'numeric' })(d),
    /** "December 21" */
    dayMonth: (d: Date, tz: string | null) => dateFormat(locale, { timeZone: tz ?? 'UTC', month: 'long', day: 'numeric' })(d),
    time: (d: Date, tz: string | null) => dateFormat(locale, { timeZone: tz ?? 'UTC', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })(d),
    clock: (d: Date, tz: string | null) => dateFormat(locale, { timeZone: tz ?? undefined, hour: 'numeric', minute: '2-digit' })(d),
  };
}
const hm = (min: number) => `${Math.floor(min / 60)} h ${Math.round(min % 60)} min`;
/** Local solar midnight for the UTC date of `d` at this longitude: close enough to start a "day" search. */
const dayStartAt = (d: Date, lon: number) => new Date(Date.parse(d.toISOString().slice(0, 10) + 'T00:00:00Z') - (lon / 15) * 3_600_000);

/** Minutes past local midnight, to the second, in the place's own time zone. */
const clockMinutes = (d: Date, tz: string | null) => {
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz ?? undefined,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(d);
  const n = (t: string) => Number(p.find((x) => x.type === t)!.value);
  return n('hour') * 60 + n('minute') + n('second') / 60;
};

function DarkestEvenings({ place, name, solstice, locale }: { place: Place; name: string; solstice: Date; locale: Locale }) {
  const fm = formatsFor(locale);
  // Scan five weeks either side of the solstice, day by day, for the earliest sunset and latest sunrise.
  const r = useMemo(() => {
    let early: Date | null = null;
    let late: Date | null = null;
    for (let k = -36; k <= 36; k += 1) {
      const s = sunDay(place.lat, place.lon, dayStartAt(new Date(solstice.getTime() + k * 86_400_000), place.lon));
      if (s.sunset && (!early || clockMinutes(s.sunset, place.tz) < clockMinutes(early, place.tz))) early = s.sunset;
      if (s.sunrise && (!late || clockMinutes(s.sunrise, place.tz) > clockMinutes(late, place.tz))) late = s.sunrise;
    }
    return { early, late };
  }, [place.lat, place.lon, place.tz, solstice]);
  if (!r.early || !r.late) return null;
  return (
    <p className="mt-3">
      {SEASONS_MESSAGES[locale].darkest(
        name,
        fm.dayMonth(r.early, place.tz),
        fm.clock(r.early, place.tz),
        fm.dayMonth(r.late, place.tz),
        fm.clock(r.late, place.tz),
      )}
    </p>
  );
}

export default function SeasonsPage() {
  const { locale, f } = useI18n();
  const m = SEASONS_MESSAGES[locale];
  const fm = useMemo(() => formatsFor(locale), [locale]);
  usePageTitle(m.metaTitle);
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  // In the prerendered HTML too: for New York (or the address's place) on the build day (lib/prerender.ts).
  const mounted = useReady();
  const tz = mounted ? place.tz : null;
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const NAME = m.event;

  const day = now.toISOString().slice(0, 10);
  const next = useMemo(() => nextSeasonEvents(new Date(`${day}T00:00:00Z`), 1)[0]!, [day]);
  const years = useMemo(() => {
    const y = next.time.getUTCFullYear();
    return [seasonsOf(y), seasonsOf(y + 1)] as const;
  }, [next]);
  const dayLengths = useMemo(
    () => (mounted ? SEASON_EVENT_KEYS.map((k) => ({ k, s: sunDay(place.lat, place.lon, dayStartAt(years[0][k], place.lon)) })) : []),
    [mounted, place.lat, place.lon, years],
  );
  const decSolstice = years[0].decemberSolstice;
  const season = useMemo(() => (mounted ? astronomicalSeason(now, place.lat) : null), [mounted, now, place.lat]);
  const todayInfo = useMemo(() => {
    if (!mounted) return null;
    const a = sunDay(place.lat, place.lon, dayStartAt(now, place.lon));
    const b = sunDay(place.lat, place.lon, dayStartAt(new Date(nowMs - 86_400_000), place.lon));
    return {
      len: a.dayLengthMin,
      change: a.dayLengthMin !== null && b.dayLengthMin !== null ? a.dayLengthMin - b.dayLengthMin : null,
      regime: a.regime,
    };
  }, [mounted, place.lat, place.lon, now, nowMs]);
  const eqx = useMemo(
    () => (mounted ? { march: equilux(place, years[0].marchEquinox), september: equilux(place, years[0].septemberEquinox) } : null),
    [mounted, place, years],
  );
  const until = next.time.getTime() - nowMs;
  const monthHere = Number(new Intl.DateTimeFormat('en-US', { timeZone: tz ?? 'UTC', month: 'numeric' }).format(now));

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky-tonight' }, { label: 'Solstices and equinoxes' }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />

      <section aria-labelledby="next-heading" className="border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="next-heading" className="text-sm font-medium text-muted">
          {m.next}
        </h2>
        <p className="mt-1 font-display text-3xl">
          {NAME[next.key]}: {fm.full(next.time, tz)}
        </p>
        <p className="mt-2">
          {m.at(fm.time(next.time, tz))}{' '}
          {next.key === 'decemberSolstice' ? m.about.december : next.key === 'juneSolstice' ? m.about.june : m.about.equinox}
        </p>
        {/* A countdown from the build's moment would be wrong by the time anyone reads it: browser only. */}
        {mounted && !isPrerender() && until > 0 && (
          <p className="mt-2 font-medium" id="season-countdown">
            {m.countdown(Math.floor(until / 86_400_000), Math.floor((until % 86_400_000) / 3_600_000))}
          </p>
        )}
      </section>

      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {season && todayInfo && (
        <section aria-labelledby="now-heading" className="mt-10 max-w-3xl">
          <h2 id="now-heading" className="text-3xl">
            {m.nowHeading(placeName)}
          </h2>
          <p className="mt-3 text-lg" id="season-now">
            {m.seasonNow(
              season.name,
              fm.dayYear(season.start, tz),
              fm.dayYear(season.end, tz),
              Math.round((nowMs - season.start.getTime()) / 86_400_000),
              Math.ceil((season.end.getTime() - nowMs) / 86_400_000),
              meteorologicalSeason(monthHere, place.lat),
            )}
          </p>
          <p className="mt-2" id="daylight-now">
            {todayInfo.len !== null
              ? m.daylight(
                  hm(todayInfo.len),
                  todayInfo.change !== null && Math.abs(todayInfo.change) >= 0.1
                    ? Math.abs(todayInfo.change) < 1
                      ? { seconds: Math.round(Math.abs(todayInfo.change) * 60) }
                      : { minutes: f.num(Math.abs(todayInfo.change), 1) }
                    : null,
                  (todayInfo.change ?? 0) > 0,
                )
              : todayInfo.regime === 'polar-day'
                ? m.polarDay
                : m.polarNight}
          </p>
          <YearChart lat={place.lat} today={doyOf(now)} name={placeName} locale={locale} />
        </section>
      )}

      <section aria-labelledby="dates-heading" className="mt-14">
        <h2 id="dates-heading" className="text-3xl">
          {m.datesHeading(years[0].year, years[1].year)}
        </h2>
        <p className="mt-2 text-muted">{m.timesIn(tz ? placeName : null)}</p>
        <div className="mt-6 overflow-x-auto" role="region" aria-label={m.tableRegion} tabIndex={0}>
          <table className="w-full min-w-[34rem] text-left">
            <caption className="sr-only">{m.caption}</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">
                  {m.eventCol}
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  {years[0].year}
                </th>
                <th scope="col" className="py-2 font-medium">
                  {years[1].year}
                </th>
              </tr>
            </thead>
            <tbody>
              {SEASON_EVENT_KEYS.map((k) => (
                <tr key={k} className="border-t border-border">
                  <th scope="row" className="py-2 pr-4 text-left font-medium">
                    {NAME[k]}
                  </th>
                  {years.map((y) => (
                    <td key={y.year} className="py-2 pr-4 tabular-nums">
                      {fm.dayYear(y[k], tz)}, {fm.time(y[k], tz)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="length-heading" className="mt-14">
        <h2 id="length-heading" className="text-3xl">
          {m.lengthHeading(mounted ? placeName : null)}
        </h2>
        {!mounted ? (
          <p className="mt-2 text-muted">{m.calculating}</p>
        ) : (
          <ul className="mt-6 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {dayLengths.map(({ k, s }) => (
              <li key={k} className="border-t border-border pt-3">
                <p className="text-sm text-muted">{NAME[k]}</p>
                <p className="mt-1 font-display text-2xl">
                  {s.dayLengthMin !== null ? hm(s.dayLengthMin) : s.regime === 'polar-day' ? m.allDay : m.noSunrise}
                </p>
                {s.sunrise && s.sunset && <p className="text-sm text-muted">{m.riseSet(fm.clock(s.sunrise, place.tz), fm.clock(s.sunset, place.tz))}</p>}
                <p className="text-sm text-muted">
                  {m.noonSun(Math.max(0, Math.round(noonAltitude(place.lat, DEC[k]))), noonAltitude(place.lat, DEC[k]) <= 0)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="why-heading" className="mt-16 max-w-3xl">
        <h2 id="why-heading" className="text-3xl">
          {m.whyHeading}
        </h2>
        <p className="mt-3">{m.why}</p>
        <h3 className="mt-8 font-display text-2xl">{m.darkHeading}</h3>
        <p className="mt-3">{m.dark}</p>
        {mounted && <DarkestEvenings place={place} name={placeName} solstice={decSolstice} locale={locale} />}
        <h3 className="mt-8 font-display text-2xl">{m.equalHeading}</h3>
        <p className="mt-3">{m.equal}</p>
        {eqx && (eqx.march || eqx.september) && (
          <p className="mt-3" id="equilux">
            {m.equilux(
              placeName,
              listWords(
                locale,
                [eqx.march, eqx.september].filter((d): d is Date => !!d).map((d) => fm.dayMonth(d, place.tz)),
                ' and ',
              ),
            )}
          </p>
        )}
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">{richText(m.credit)}</p>
      <LocaleNote />
    </div>
  );
}

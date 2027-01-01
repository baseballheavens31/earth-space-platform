import { Y as META_YEAR } from '../lib/routeMeta';
import { useEffect, useId, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SUPERMOON_KM } from '@esi/core/calendar';
import { lunarEclipseView, solarEclipseAt, upcomingLunarEclipses } from '@esi/core/eclipses';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import {
  astroCalendar,
  slowCalendar,
  byMonth,
  CAL_TYPE_LABEL,
  CAL_TYPES,
  calendarFile,
  eventPath,
  GLARE_DEG,
  MOON_PASS_DEG,
  PLANET_PAIR_DEG,
  nextUp,
  QUICK_TYPES,
  type CalEvent,
  type CalType,
} from '../lib/astroCalendar';
import { runChunked } from '../lib/chunked';
import { downloadIcs } from '../lib/ics';
import { localYearMonth } from '../lib/localDate';

const KIND_COLOR: Record<CalType, string> = {
  moon: '#8a94a6',
  eclipse: '#7b2d8b',
  meteors: '#3a86ff',
  seasons: '#2a9d8f',
  planets: '#e4572e',
  conjunctions: '#c8a46e',
};
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const viewerZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
};
const fileSlug = (e: CalEvent) => e.id.replace(/@.*$/, '');

/** What an eclipse looks like from the chosen place, in a few words. */
function fromHere(e: CalEvent, lat: number, lon: number, placeName: string): string | null {
  if (!e.eclipse) return null;
  if (e.eclipse.body === 'solar') {
    const v = solarEclipseAt(e.eclipse.peak, lat, lon);
    if (!v) return `Not seen from ${placeName}.`;
    const pct = Math.round(v.obscuration * 100);
    return `From ${placeName}: ${v.central ? `${v.kind}, ` : ''}${pct}% of the Sun covered at most${v.visibility === 'part' ? ', with the Sun below the horizon for part of it' : ''}.`;
  }
  const lunar = upcomingLunarEclipses(new Date(e.eclipse.peak.getTime() - 86_400_000), 1)[0]!;
  const v = lunarEclipseView(lunar, lat, lon);
  return v.visibility === 'none'
    ? `Not seen from ${placeName}: the Moon is below the horizon.`
    : `From ${placeName}: the Moon is up for ${v.visibility === 'all' ? 'all' : 'part'} of it.`;
}

export default function AstronomyCalendarPage() {
  const nowMs = useNow(10 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { place, setPlace } = usePlace();
  // Before the page runs in the browser (and in the prerendered HTML) everything is in UTC.
  const tz = mounted ? (place.tz ?? viewerZone()) : 'UTC';
  const thisYear = localYearMonth(now, tz).year;
  const [params, setParams] = useSearchParams();
  const asked = Number(params.get('year'));
  // Opens on the same year as the search title (routeMeta's Y): from mid-December that is next year.
  const defaultYear = META_YEAR;
  const year = Number.isInteger(asked) && Math.abs(asked - thisYear) <= 1 ? asked : defaultYear;
  const goYear = (y: number) => {
    const p = new URLSearchParams(params);
    if (y === defaultYear) p.delete('year');
    else p.set('year', String(y));
    setParams(p, { replace: true });
  };
  usePageTitle(`Astronomy calendar ${year}`);

  // The quick groups draw at once (and are in the prerendered page); conjunctions and where each eclipse is seen follow.
  const quick = useMemo(() => astroCalendar(year, tz, QUICK_TYPES, { whereSeen: false }), [year, tz]);
  const [full, setFull] = useState<{ key: string; events: CalEvent[] } | null>(null);
  const key = `${year}|${tz}`;
  useEffect(() => {
    if (!mounted) return;
    // In slices of about 30 ms between frames (a second or more of work on a phone), so taps and scrolling
    // are answered while it runs; the result is the same as astroCalendar(year, tz).
    let cancel = () => {};
    const id = setTimeout(() => {
      const { jobs, finish } = slowCalendar(year, tz);
      cancel = runChunked(jobs, (pieces) => setFull({ key, events: finish(pieces, quick) }));
    }, 30);
    return () => {
      clearTimeout(id);
      cancel();
    };
  }, [mounted, key, year, tz, quick]);
  const ready = full?.key === key;
  const events = ready ? full.events : quick;

  const [shown, setShown] = useState<Record<CalType, boolean>>(() => Object.fromEntries(CAL_TYPES.map((t) => [t, true])) as Record<CalType, boolean>);
  const filtered = events.filter((e) => shown[e.type]);
  const months = byMonth(filtered, tz);
  const counts = Object.fromEntries(CAL_TYPES.map((t) => [t, events.filter((e) => e.type === t).length])) as Record<CalType, number>;

  // Next up: from now, whatever year is on screen (this year, running into next year in late December).
  const soon = useMemo(() => {
    if (!mounted) return [];
    const cur = year === thisYear ? events : astroCalendar(thisYear, tz, QUICK_TYPES, { whereSeen: false });
    const list = nextUp(cur.filter((e) => shown[e.type]), now);
    return list.length >= 3 ? list : [...list, ...nextUp(astroCalendar(thisYear + 1, tz, QUICK_TYPES, { whereSeen: false }).filter((e) => shown[e.type]), now)].slice(0, 3);
  }, [mounted, year, thisYear, tz, events, shown, now]);

  const fmtDay = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', month: 'short', day: 'numeric' }).format(d);
  const fmtClock = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(d);
  const zoneName = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'long' }).formatToParts(new Date(Date.UTC(year, 0, 15))).find((p) => p.type === 'timeZoneName')?.value;
  const placeName = place.name;
  const filterId = useId();

  const addOne = (e: CalEvent) => downloadIcs(calendarFile([e], new Date()), fileSlug(e));
  const addAll = () => downloadIcs(calendarFile(filtered, new Date(), `Astronomy calendar ${year}`), `astronomy-calendar-${year}`);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky-tonight' }, { label: 'Astronomy calendar' }]}
        title={`Astronomy calendar ${year}`}
        lede="Every full and new moon, meteor shower, eclipse, solstice and equinox, planet opposition and close conjunction of the year, in date order and in your time zone, with a button to add any of them to your calendar."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {mounted && soon.length > 0 && (
        <section aria-labelledby="next-heading" className="mt-6 border-l-4 border-trace bg-surface px-5 py-5">
          <h2 id="next-heading" className="text-sm font-medium text-muted">
            Next up
          </h2>
          <ol className="mt-2 list-none space-y-2 p-0">
            {soon.map((e) => (
              <li key={e.id}>
                <span className="font-display text-xl">{fmtDay(e.time)}</span>
                <span className="text-muted">, {fmtClock(e.time)}: </span>
                <Link to={eventPath(e, now)} className="underline-offset-4 hover:underline">
                  {e.title}
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3" role="group" aria-label="Choose the year">
        <button
          type="button"
          onClick={() => goYear(year - 1)}
          aria-label={`Previous year, ${thisYear - 1}`}
          disabled={year <= thisYear - 1}
          className="rounded-lg border border-border px-3 py-2 hover:border-accent disabled:opacity-50"
        >
          {thisYear - 1}
        </button>
        <p className="min-w-[6rem] text-center font-display text-2xl" aria-live="polite">
          {year}
        </p>
        <button
          type="button"
          onClick={() => goYear(year + 1)}
          aria-label={`Next year, ${thisYear + 1}`}
          disabled={year >= thisYear + 1}
          className="rounded-lg border border-border px-3 py-2 hover:border-accent disabled:opacity-50"
        >
          {thisYear + 1}
        </button>
        {year !== thisYear && (
          <button type="button" onClick={() => goYear(thisYear)} className="rounded-lg px-3 py-2 underline underline-offset-4">
            Back to {thisYear}
          </button>
        )}
      </div>
      <p className="mt-3 text-sm text-muted">
        {mounted && tz !== 'UTC'
          ? `Times are for ${placeName}, in the ${tz.replace(/_/g, ' ')} time zone${zoneName ? ` (${zoneName})` : ''}, and months and the year start at local midnight. `
          : 'Times are in UTC (Coordinated Universal Time). '}
        Change the place above to see them in another zone.
      </p>

      <section aria-labelledby={`${filterId}-h`} className="mt-10">
        <h2 id={`${filterId}-h`} className="text-2xl">
          Events in {year}
        </h2>
        <fieldset className="mt-4">
          <legend className="text-sm font-medium">Show</legend>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            {CAL_TYPES.map((t) => (
              <label key={t} className="inline-flex items-center gap-2">
                <input type="checkbox" checked={shown[t]} onChange={(ev) => setShown((s) => ({ ...s, [t]: ev.target.checked }))} className="h-4 w-4" />
                <span className="mr-0.5 inline-block h-2.5 w-2.5 rounded-full" style={{ background: KIND_COLOR[t] }} aria-hidden="true" />
                <span>
                  {CAL_TYPE_LABEL[t]} <span className="text-muted">({t === 'conjunctions' && !ready ? 'working…' : counts[t]})</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={addAll}
            disabled={!ready || filtered.length === 0}
            className="rounded-lg border border-border px-4 py-2 font-medium hover:border-accent disabled:opacity-50"
          >
            {ready ? `Download these ${filtered.length} events as a calendar file (.ics)` : 'Download the year as a calendar file (.ics)'}
          </button>
          <p className="text-sm text-muted" aria-live="polite">
            {ready ? `Showing ${filtered.length} of ${events.length} events.` : 'Finding conjunctions and where each eclipse is seen…'}
          </p>
        </div>
        <p className="mt-2 text-sm text-muted">
          The file works with Google Calendar, Apple Calendar and Outlook; events keep the same ID, so importing it again updates them instead of adding copies.
        </p>

        {months.map((g) => (
          <section key={g.month} aria-labelledby={`m-${g.month}`} className="mt-10">
            <h3 id={`m-${g.month}`} className="text-xl">
              {MONTHS[g.month]} {year}
            </h3>
            <ol className="mt-3 list-none p-0">
              {g.events.map((e) => {
                const local = mounted && e.eclipse ? fromHere(e, place.lat, place.lon, placeName) : null;
                return (
                  <li key={e.id} className="grid grid-cols-[7.5rem_1fr] gap-4 border-t border-border py-3 sm:grid-cols-[10rem_1fr_auto]">
                    <span>
                      <span className="block font-medium">{fmtDay(e.time)}</span>
                      <span className="block text-sm text-muted">{fmtClock(e.time)}</span>
                    </span>
                    <span>
                      <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: KIND_COLOR[e.type] }} aria-hidden="true" />
                      <Link to={eventPath(e, now)} className="font-medium underline-offset-4 hover:underline">
                        {e.title}
                      </Link>
                      <span className="block text-sm text-muted">{e.detail}</span>
                      {local && <span className="block text-sm">{local}</span>}
                    </span>
                    <span className="col-start-2 sm:col-start-auto">
                      <button
                        type="button"
                        onClick={() => addOne(e)}
                        aria-label={`Add to calendar: ${e.title}, ${fmtDay(e.time)}`}
                        className="rounded-lg border border-border px-3 py-1.5 text-sm hover:border-accent"
                      >
                        Add to calendar
                      </button>
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
        {filtered.length === 0 && <p className="mt-6 text-muted">Nothing to show: tick at least one kind of event above.</p>}
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">How the dates are worked out</h2>
        <p className="mt-3">
          Every date and time here is calculated, not copied: the Moon’s phases, eclipses, solstices and equinoxes, Earth’s closest and farthest points
          from the Sun, oppositions, elongations and retrograde turns come from the astronomy-engine library, which matches the US Naval Observatory and
          NASA’s eclipse tables to within a minute or two. Meteor shower peaks come from the solar longitude the International Meteor Organization gives
          for each shower, so a peak can come some hours earlier or later in a given year.
        </p>
        <p className="mt-3">
          Full moon names follow the site’s <Link to="/full-moons">full moon calendar</Link>: a supermoon is a full Moon closer than {SUPERMOON_KM.toLocaleString('en-US')} km, and a
          second full Moon in one calendar month is a Blue Moon. Conjunctions use the same limits as the{' '}
          <Link to="/planet-conjunctions">planet conjunctions calendar</Link>: two planets within {PLANET_PAIR_DEG}°, or the Moon within {MOON_PASS_DEG}° of a
          planet, and at least {GLARE_DEG}° from the Sun so they are not lost in the glare.
        </p>
        <p className="mt-3">
          For what to look for this month from your place, see the <Link to="/night-sky">night sky this month</Link>; for one day at a time, the{' '}
          <Link to="/moon-calendar">Moon calendar</Link>. Each eclipse has its own page with local times, listed on <Link to="/eclipses">eclipses</Link>,
          and each shower its viewing hours on <Link to="/meteor-showers">meteor showers</Link>. Solstices and day length are on{' '}
          <Link to="/seasons">solstices and equinoxes</Link>, and the turns backwards on <Link to="/retrograde">planet retrograde dates</Link>.
        </p>
      </section>
    </div>
  );
}

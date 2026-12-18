import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { nextSeasonEvents, seasonsOf, SEASON_EVENT_KEYS, type SeasonEventKey } from '@esi/core/calendar';
import { sunDay } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import type { Place } from '../lib/places';

const NAME: Record<SeasonEventKey, string> = {
  marchEquinox: 'March equinox',
  juneSolstice: 'June solstice',
  septemberEquinox: 'September equinox',
  decemberSolstice: 'December solstice',
};
const fmtDate = (d: Date, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? 'UTC', weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }).format(d);
const fmtTime = (d: Date, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? 'UTC', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(d);
const fmtClock = (d: Date, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, hour: 'numeric', minute: '2-digit' }).format(d);
const hm = (min: number) => `${Math.floor(min / 60)} h ${Math.round(min % 60)} min`;
/** Local solar midnight for the UTC date of `d` at this longitude: close enough to start a "day" search. */
const dayStartAt = (d: Date, lon: number) => new Date(Date.parse(d.toISOString().slice(0, 10) + 'T00:00:00Z') - (lon / 15) * 3_600_000);

/** Minutes past local midnight, to the second, in the place's own time zone. */
const clockMinutes = (d: Date, tz: string | null) => {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: tz ?? undefined, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(d);
  const n = (t: string) => Number(p.find((x) => x.type === t)!.value);
  return n('hour') * 60 + n('minute') + n('second') / 60;
};

function DarkestEvenings({ place, solstice }: { place: Place; solstice: Date }) {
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
      In {place.name}, the earliest sunsets come around {fmtDate(r.early, place.tz).replace(/^\w+, /, '').replace(/, \d{4}$/, '')} (
      {fmtClock(r.early, place.tz)}) and the latest sunrises around{' '}
      {fmtDate(r.late, place.tz).replace(/^\w+, /, '').replace(/, \d{4}$/, '')} ({fmtClock(r.late, place.tz)}), not on the solstice itself.
    </p>
  );
}

export default function SeasonsPage() {
  usePageTitle('Solstices and equinoxes');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const tz = mounted ? place.tz : null;

  const day = now.toISOString().slice(0, 10);
  const next = useMemo(() => nextSeasonEvents(new Date(`${day}T00:00:00Z`), 1)[0]!, [day]);
  const years = useMemo(() => {
    const y = next.time.getUTCFullYear();
    return [seasonsOf(y), seasonsOf(y + 1)] as const;
  }, [next]);
  const dayLengths = useMemo(
    () =>
      mounted
        ? SEASON_EVENT_KEYS.map((k) => ({ k, s: sunDay(place.lat, place.lon, dayStartAt(years[0][k], place.lon)) }))
        : [],
    [mounted, place.lat, place.lon, years],
  );
  const decSolstice = years[0].decemberSolstice;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky' }, { label: 'Solstices and equinoxes' }]}
        title="Solstices and equinoxes"
        lede="When the seasons turn, to the minute, in your time zone, and how long the day is where you are on each one."
      />

      <section aria-labelledby="next-heading" className="border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="next-heading" className="text-sm font-medium text-muted">
          Next
        </h2>
        <p className="mt-1 font-display text-3xl">
          {NAME[next.key]}: {fmtDate(next.time, tz)}
        </p>
        <p className="mt-2">
          At {fmtTime(next.time, tz)}.{' '}
          {next.key === 'decemberSolstice'
            ? 'The shortest day of the year in the Northern Hemisphere and the longest in the Southern.'
            : next.key === 'juneSolstice'
              ? 'The longest day of the year in the Northern Hemisphere and the shortest in the Southern.'
              : 'The Sun is overhead at the equator, and day and night are close to equal everywhere.'}
        </p>
      </section>

      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="dates-heading" className="mt-14">
        <h2 id="dates-heading" className="text-3xl">
          Dates and times, {years[0].year} and {years[1].year}
        </h2>
        <p className="mt-2 text-muted">Times in {tz ? `${place.name}’s time zone` : 'UTC'}.</p>
        <div className="mt-6 overflow-x-auto" role="region" aria-label="Solstice and equinox dates, scrolls sideways on small screens" tabIndex={0}>
          <table className="w-full min-w-[34rem] text-left">
            <caption className="sr-only">Solstice and equinox dates and times for two years</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">Event</th>
                <th scope="col" className="py-2 pr-4 font-medium">{years[0].year}</th>
                <th scope="col" className="py-2 font-medium">{years[1].year}</th>
              </tr>
            </thead>
            <tbody>
              {SEASON_EVENT_KEYS.map((k) => (
                <tr key={k} className="border-t border-border">
                  <th scope="row" className="py-2 pr-4 text-left font-medium">{NAME[k]}</th>
                  {years.map((y) => (
                    <td key={y.year} className="py-2 pr-4 tabular-nums">
                      {fmtDate(y[k], tz).replace(/^\w+, /, '')}, {fmtTime(y[k], tz)}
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
          Day length in {mounted ? place.name : 'your place'}
        </h2>
        {!mounted ? (
          <p className="mt-2 text-muted">Calculating for your place…</p>
        ) : (
          <ul className="mt-6 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {dayLengths.map(({ k, s }) => (
              <li key={k} className="border-t border-border pt-3">
                <p className="text-sm text-muted">{NAME[k]}</p>
                <p className="mt-1 font-display text-2xl">
                  {s.dayLengthMin !== null ? hm(s.dayLengthMin) : s.regime === 'polar-day' ? '24 h of daylight' : 'No sunrise'}
                </p>
                {s.sunrise && s.sunset && (
                  <p className="text-sm text-muted">
                    Sunrise {fmtClock(s.sunrise, place.tz)}, sunset {fmtClock(s.sunset, place.tz)}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="why-heading" className="mt-16 max-w-3xl">
        <h2 id="why-heading" className="text-3xl">
          What the solstices and equinoxes are
        </h2>
        <p className="mt-3">
          Earth’s axis is tilted about 23.4° to its orbit. At a solstice one pole leans as far toward the Sun as it gets, so the Sun reaches its
          highest or lowest noon point of the year and the day is longest or shortest. At an equinox neither pole leans toward the Sun and it
          stands overhead at the equator.
        </p>
        <h3 className="mt-8 font-display text-2xl">Why the darkest evenings come before the shortest day</h3>
        <p className="mt-3">
          Earth moves fastest in its orbit in early January, which shifts solar noon a little later each day around the December solstice.
          So the earliest sunset comes weeks before the solstice and the latest sunrise weeks after it, even though the day is shortest on
          the solstice.
        </p>
        {mounted && <DarkestEvenings place={place} solstice={decSolstice} />}
        <h3 className="mt-8 font-display text-2xl">Equal day and night is not quite on the equinox</h3>
        <p className="mt-3">
          The air bends sunlight over the horizon, and sunrise is counted from the Sun’s top edge, so on the equinox the day is several
          minutes longer than the night. The day when they are closest to equal comes a few days before the March equinox and a few days
          after the September one.
        </p>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Calculated with astronomy-engine, matching the times published by the US Naval Observatory to the minute. See also{' '}
        <Link to="/sky">today’s sunrise and sunset</Link>, <Link to="/light">golden hour</Link> and <Link to="/full-moons">full moons</Link>.
      </p>
    </div>
  );
}

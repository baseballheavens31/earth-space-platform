import { useId, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import * as A from 'astronomy-engine';
import { moonState } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { usePageTitle } from '../hooks/usePageTitle';
import { constellations } from '../lib/constellations';
import { compass8 } from '../lib/batch5';

const BODIES: [string, A.Body][] = [['Mercury', A.Body.Mercury], ['Venus', A.Body.Venus], ['Mars', A.Body.Mars], ['Jupiter', A.Body.Jupiter], ['Saturn', A.Body.Saturn]];

/** The UTC instant of a local wall-clock time in a time zone. */
function zonedInstant(date: string, time: string, tz: string | null): Date {
  const guess = new Date(`${date}T${time}:00Z`);
  if (!tz) return guess;
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(guess);
  const g = (t: string) => Number(p.find((x) => x.type === t)?.value ?? 0);
  const shown = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'));
  return new Date(guess.getTime() - (shown - guess.getTime()));
}

export default function BirthdaySkyPage() {
  usePageTitle('The night sky on your birthday');
  const [sp, setSp] = useSearchParams();
  const { place, setPlace } = usePlace();
  const dId = useId(), tId = useId();
  const date = sp.get('d') ?? '', time = sp.get('t') ?? '21:00';
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && Number(date.slice(0, 4)) >= 1800 && Number(date.slice(0, 4)) <= 2100 && /^\d{2}:\d{2}$/.test(time);
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v);
    else n.delete(k);
    setSp(n, { replace: true });
  };
  const at = useMemo(() => (valid ? zonedInstant(date, time, place.tz ?? null) : null), [valid, date, time, place.tz]);
  const sky = useMemo(() => {
    if (!at) return null;
    const obs = new A.Observer(place.lat, place.lon, 0);
    const hz = (b: A.Body) => {
      const eq = A.Equator(b, at, obs, true, true);
      return A.Horizon(at, obs, eq.ra, eq.dec, 'normal');
    };
    const sunAlt = hz(A.Body.Sun).altitude;
    const planets = BODIES.map(([n, b]) => ({ n, h: hz(b) })).filter((x) => x.h.altitude > 0);
    const moonH = hz(A.Body.Moon);
    const overhead = constellations()
      .map((c) => ({ c, alt: A.Horizon(at, obs, c.ra / 15, c.dec, 'normal').altitude }))
      .filter((x) => x.alt > 40)
      .sort((a, b) => b.alt - a.alt)
      .slice(0, 5);
    return { sunAlt, planets, moonH, moon: moonState(at), overhead };
  }, [at, place.lat, place.lon]);
  const label = valid ? new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`)) : '';

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Star chart', to: '/sky-chart' }, { label: 'Sky on your birthday' }]}
        title="The night sky on your birthday"
        lede="Pick any date from 1800 to 2100 and a place to see what was in the sky that night: the Moon, which planets were up and the constellations overhead, then open the full star chart for that moment."
      />
      <PlacePicker place={place} setPlace={setPlace} now={at ?? new Date()} />
      <form className="mt-4 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={dId} className="block text-sm font-medium">Date</label>
          <input id={dId} type="date" min="1800-01-01" max="2100-12-31" value={date} onChange={(e) => set('d', e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
        <div>
          <label htmlFor={tId} className="block text-sm font-medium">Local time</label>
          <input id={tId} type="time" value={time} onChange={(e) => set('t', e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
      </form>
      <p className="mt-2 text-sm text-muted">Times use the place’s present-day time zone rules. Nothing you enter leaves your browser.</p>

      {sky && at && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {label} at {time}, {place.name}
            </h2>
            <p className="mt-2">
              {sky.sunAlt > -6 ? 'The Sun was up or it was still twilight. ' : ''}
              The Moon was {sky.moon.phaseName.toLowerCase()}, {Math.round(sky.moon.illuminatedFraction * 100)}% lit, and {sky.moonH.altitude > 0 ? `${Math.round(sky.moonH.altitude)}° up in the ${compass8(sky.moonH.azimuth)}` : 'below the horizon'}.
            </p>
            <p className="mt-2">
              {sky.planets.length ? `Planets up: ${sky.planets.map((p) => `${p.n} (${compass8(p.h.azimuth)}, ${Math.round(p.h.altitude)}° up)`).join(', ')}.` : 'No bright planets were above the horizon.'}
            </p>
            {sky.overhead.length > 0 && (
              <p className="mt-2">
                High overhead: {sky.overhead.map((o, i) => (
                  <span key={o.c.abbr}>{i ? ', ' : ''}<Link to={`/constellations/${o.c.slug}`}>{o.c.latin}</Link></span>
                ))}.
              </p>
            )}
            <p className="mt-4">
              <Link to={`/sky-chart?${place.id === 'custom' ? `lat=${place.lat}&lon=${place.lon}&name=${encodeURIComponent(place.name)}${place.tz ? `&tz=${encodeURIComponent(place.tz)}` : ''}` : `place=${encodeURIComponent(place.id)}`}&at=${encodeURIComponent(at.toISOString())}`} className="font-medium">Open the full star chart for this moment →</Link>
            </p>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">The sky moves on</h2>
        <p className="mt-3">
          The stars on your birthday evening are the same every year, because Earth is at the same point in its orbit. The planets and the Moon are not: they shift
          from year to year, so the sky on the night you were born is unique. See the phase alone on <Link to="/moon-phase-on-my-birthday">Moon on your birthday</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Positions computed in your browser with astronomy-engine; atmospheric refraction included.</p>
      </section>
    </div>
  );
}

import { useEffect, useId, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { distanceFromEarthKm, formatLightTime, lightSeconds, WORLDS } from '../lib/batch4';
import { earthDistanceRange, parseDay, sunToBodyKm, type Range } from '../lib/lightTime';

const RANGE_YEARS = 20;
const MI = 1.609344;

const LY_KM = 9.4607e12;

// Distances to stars and galaxies in light years, from NASA and ESA Gaia-era measurements (rounded).
const FAR: { name: string; ly: number; note: string }[] = [
  { name: 'Proxima Centauri', ly: 4.24, note: 'the nearest star to the Sun' },
  { name: 'Sirius', ly: 8.6, note: 'the brightest star in the night sky' },
  { name: 'Vega', ly: 25, note: 'bright summer star overhead in the evening' },
  { name: 'Betelgeuse', ly: 550, note: 'the red shoulder of Orion (estimates range from about 500 to 650)' },
  { name: 'The Orion Nebula', ly: 1_340, note: 'the nearest big star nursery' },
  { name: 'The centre of the Milky Way', ly: 26_000, note: 'home of the black hole Sagittarius A*' },
  { name: 'The Andromeda Galaxy', ly: 2_500_000, note: 'the farthest thing most people can see without a telescope' },
];

export default function LightTravelTimePage() {
  usePageTitle('How long does light take from the Sun, Moon and planets?');
  const nowMs = useNow(60_000);
  const [sp, setSp] = useSearchParams();
  const dateId = useId(),
    unitId = useId();
  const dateParam = sp.get('date');
  const picked = useMemo(() => parseDay(dateParam), [dateParam]);
  const unit: 'mi' | 'km' = sp.get('u') === 'km' ? 'km' : 'mi';
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v);
    else n.delete(k);
    setSp(n, { replace: true });
  };
  const now = useMemo(() => picked ?? new Date(nowMs), [picked, nowMs]);
  const list = useMemo(
    () => [
      { id: 'moon', name: 'The Moon' },
      { id: 'sun', name: 'The Sun' },
      ...WORLDS.filter((w) => !['earth', 'moon'].includes(w.id)).map((w) => ({ id: w.id, name: w.name })),
    ],
    [],
  );
  const near = useMemo(
    () => list.map((b) => ({ ...b, km: distanceFromEarthKm(b.id, now)!, fromSunKm: sunToBodyKm(b.id, now) })).sort((a, b) => a.km - b.km),
    [list, now],
  );
  const sun = near.find((b) => b.id === 'sun')!;
  const dayFmt = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const monthFmt = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  const dist = (km: number) => {
    const v = unit === 'km' ? km : km / MI;
    return v < 1e7 ? `${Math.round(v).toLocaleString('en-US')} ${unit}` : `${(v / 1e6).toLocaleString('en-US', { maximumFractionDigits: 0 })} million ${unit}`;
  };

  // Closest and farthest over the next 20 years: a few hundred milliseconds of sums, so worked out one body at a time after the page shows.
  const startYear = new Date(nowMs).getUTCFullYear();
  const [ranges, setRanges] = useState<Record<string, Range>>({});
  useEffect(() => {
    let cancelled = false;
    const from = new Date(Date.UTC(startYear, 0, 1));
    const ids = list.map((b) => b.id);
    let i = 0;
    const next = () => {
      if (cancelled || i >= ids.length) return;
      const id = ids[i++]!;
      const r = earthDistanceRange(id, from, RANGE_YEARS);
      if (r) setRanges((prev) => ({ ...prev, [id]: r }));
      setTimeout(next, 0);
    };
    const t = setTimeout(next, 50);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [list, startYear]);
  const rangeDone = Object.keys(ranges).length === list.length;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'The planets', to: '/planets' }, { label: 'Light travel time' }]}
        title="How long does light take to reach us?"
        lede="Light is the fastest thing there is, yet sunlight is already minutes old when it reaches you. Here is how far back in time you are looking at the Moon, the Sun and every planet right now, and at stars and galaxies beyond."
      />

      <section aria-labelledby="sun-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5" aria-live="polite">
        <h2 id="sun-heading" className="text-2xl">
          {picked ? `On ${dayFmt.format(picked)}, sunlight took ${formatLightTime(lightSeconds(sun.km))} to reach Earth` : `The sunlight on you left the Sun ${formatLightTime(lightSeconds(sun.km))} ago`}
        </h2>
        <p className="mt-2">
          The Sun is {dist(sun.km)} away{picked ? ' that day' : ' right now'}. Light covers 186,282 miles (299,792 km) every second, so if the Sun vanished you
          would not know for over eight minutes. The time swings between about 8 minutes 10 seconds in early January, when Earth is closest, and 8 minutes 27
          seconds in early July.
        </p>
      </section>

      <form className="mt-8 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={dateId} className="block text-sm font-medium">Date</label>
          <input
            id={dateId}
            type="date"
            min="1900-01-01"
            max="2100-12-31"
            value={picked ? picked.toISOString().slice(0, 10) : new Date(nowMs).toISOString().slice(0, 10)}
            onChange={(e) => set('date', e.target.value)}
            className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2"
          />
        </div>
        <div>
          <label htmlFor={unitId} className="block text-sm font-medium">Distances in</label>
          <select id={unitId} value={unit} onChange={(e) => set('u', e.target.value === 'km' ? 'km' : '')} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
            <option value="mi">miles</option>
            <option value="km">kilometres</option>
          </select>
        </div>
        {picked && (
          <button type="button" onClick={() => set('date', '')} className="rounded-lg border border-border px-3 py-2">
            Back to now
          </button>
        )}
      </form>

      <section aria-labelledby="near-heading" className="mt-8">
        <h2 id="near-heading" className="text-2xl">
          {picked ? `The solar system on ${dayFmt.format(picked)}` : 'The solar system right now'}
        </h2>
        <div className="mt-3 overflow-x-auto" role="region" aria-label="Light times, scrolls sideways on small screens" tabIndex={0}>
          <table className="w-full min-w-[40rem] max-w-4xl text-left">
            <caption className="sr-only">Distance from Earth, light travel time, radio round trip and sunlight time for each body</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-3 font-medium">Looking at</th>
                <th scope="col" className="py-2 pr-3 font-medium">Distance from Earth</th>
                <th scope="col" className="py-2 pr-3 font-medium">Light left it</th>
                <th scope="col" className="py-2 pr-3 font-medium">Radio there and back</th>
                <th scope="col" className="py-2 font-medium">Sunlight reaches it in</th>
              </tr>
            </thead>
            <tbody>
              {near.map((b) => (
                <tr key={b.id} className="border-t border-border">
                  <th scope="row" className="py-2 pr-3 font-normal">{b.name}</th>
                  <td className="py-2 pr-3 tabular-nums">{dist(b.km)}</td>
                  <td className="py-2 pr-3 tabular-nums">{formatLightTime(lightSeconds(b.km))} ago</td>
                  <td className="py-2 pr-3 tabular-nums">{formatLightTime(2 * lightSeconds(b.km))}</td>
                  <td className="py-2 tabular-nums">{b.id === 'sun' ? '—' : formatLightTime(lightSeconds(b.fromSunKm!))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted">
          “Radio there and back” is the shortest wait for a reply from a spacecraft there, before any time to process the message. Planets’ times change by many
          minutes over the year as Earth and each planet move round their orbits.{picked ? '' : ' Updated every minute.'}
        </p>
      </section>

      <section aria-labelledby="range-heading" className="mt-10">
        <h2 id="range-heading" className="text-2xl">
          Closest and farthest, {startYear} to {startYear + RANGE_YEARS - 1}
        </h2>
        <p className="mt-2 max-w-prose">
          The shortest light time comes when a planet is on the same side of the Sun as Earth, the longest when it is on the far side. For Mars the gap is
          huge: a message can take three minutes or more than twenty.
        </p>
        <div className="mt-3 overflow-x-auto" role="region" aria-label="Closest and farthest light times, scrolls sideways on small screens" tabIndex={0}>
          <table className="w-full min-w-[36rem] max-w-3xl text-left" aria-busy={!rangeDone}>
            <caption className="sr-only">Shortest and longest light travel time from each body to Earth over the next {RANGE_YEARS} years</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-3 font-medium">Body</th>
                <th scope="col" className="py-2 pr-3 font-medium">Shortest light time</th>
                <th scope="col" className="py-2 font-medium">Longest light time</th>
              </tr>
            </thead>
            <tbody>
              {list.map((b) => {
                const r = ranges[b.id];
                const showDates = b.id !== 'moon' && b.id !== 'sun';
                return (
                  <tr key={b.id} className="border-t border-border">
                    <th scope="row" className="py-2 pr-3 font-normal">{b.name}</th>
                    <td className="py-2 pr-3 tabular-nums">
                      {r ? (
                        <>
                          {formatLightTime(lightSeconds(r.minKm))}
                          <span className="block text-sm text-muted">
                            {dist(r.minKm)}
                            {showDates ? `, ${monthFmt.format(r.minAt)}` : b.id === 'sun' ? ', early January' : ', at the closest perigee'}
                          </span>
                        </>
                      ) : (
                        <span className="text-muted">Working out…</span>
                      )}
                    </td>
                    <td className="py-2 tabular-nums">
                      {r ? (
                        <>
                          {formatLightTime(lightSeconds(r.maxKm))}
                          <span className="block text-sm text-muted">
                            {dist(r.maxKm)}
                            {showDates ? `, ${monthFmt.format(r.maxAt)}` : b.id === 'sun' ? ', early July' : ', at the farthest apogee'}
                          </span>
                        </>
                      ) : (
                        <span className="text-muted">Working out…</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted">Worked out in your browser by stepping through every day of the {RANGE_YEARS} years; months shown are when the extreme falls.</p>
      </section>

      <section aria-labelledby="far-heading" className="mt-10">
        <h2 id="far-heading" className="text-2xl">
          Beyond the solar system
        </h2>
        <ul className="mt-3 max-w-2xl list-none p-0">
          {FAR.map((f) => (
            <li key={f.name} className="border-t border-border py-3">
              <span className="font-medium">{f.name}</span>: the light you see left it about <strong>{formatLightTime(f.ly * 365.25 * 86_400)}</strong> ago
              <span className="block text-sm text-muted">
                {f.note}; {(unit === 'km' ? f.ly * LY_KM : (f.ly * LY_KM) / MI).toExponential(1).replace('e+', ' × 10^')} {unit === 'km' ? 'km' : 'miles'}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why it matters</h2>
        <p className="mt-3">
          Every look into space is a look into the past. Radio messages to Mars rovers take several minutes each way, so they are driven with commands sent ahead,
          not with a joystick. When we see Andromeda, we see light that left it before modern humans existed.
        </p>
        <p className="mt-3">
          See where the planets are on the <Link to="/planetary-positions">solar system map</Link>, the signal time to Voyager and other probes on{' '}
          <Link to="/spacecraft">where the spacecraft are</Link>, the stars within 20 light years on <Link to="/nearest-stars">the nearest stars</Link>, or how far
          the universe goes back on the <Link to="/cosmic-timeline">cosmic timeline</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Solar system distances computed in your browser with astronomy-engine; light speed 299,792.458 km/s. Star and galaxy distances rounded from published measurements.</p>
      </section>
    </div>
  );
}

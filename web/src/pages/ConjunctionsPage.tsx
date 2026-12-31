import { useEffect, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { usePageTitle } from '../hooks/usePageTitle';
import { compassWord } from '../lib/planetParade';
import { bestView, moonPasses, NAKED_EYE, planetPairings, sepWords, type Pairing } from '../lib/skyPairs';

/** Under this angle from the Sun a pairing is lost in the glare everywhere. */
const GLARE = 10;
const ALL = [...NAKED_EYE, 'uranus', 'neptune'];
const isFaint = (c: Pairing) => ['Uranus', 'Neptune'].includes(c.a) || ['Uranus', 'Neptune'].includes(c.b);

export default function ConjunctionsPage() {
  usePageTitle('Planet conjunctions calendar: when planets meet in the sky');
  const [nowMs] = useState(() => Date.now());
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const faintId = useId();
  const [faint, setFaint] = useState(false);
  const [data, setData] = useState<{ pairs: Pairing[]; moon: Pairing[] } | null>(null);
  useEffect(() => {
    // Several thousand position calculations: run after first paint so the page appears at once.
    const id = setTimeout(() => setData({ pairs: planetPairings(new Date(nowMs), 730, 5, ALL), moon: moonPasses(new Date(nowMs), 365, 3) }), 30);
    return () => clearTimeout(id);
  }, [nowMs]);
  const tz = place.tz ?? undefined;
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: tz }).format(d);
  const time = (d: Date) => new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: tz }).format(d);

  const pairs = useMemo(
    () =>
      (data?.pairs ?? [])
        .filter((c) => c.sunDeg >= GLARE && (faint || !isFaint(c)))
        .map((c) => ({ c, view: bestView(place.lat, place.lon, c) })),
    [data, faint, place.lat, place.lon],
  );
  const moon = useMemo(() => (data?.moon ?? []).filter((c) => c.sunDeg >= GLARE).map((c) => ({ c, view: bestView(place.lat, place.lon, c) })), [data, place.lat, place.lon]);
  const seen = pairs.filter((p) => p.view).length;
  const hidden = (data?.pairs ?? []).filter((c) => c.sunDeg < GLARE && (faint || !isFaint(c))).length;
  const next = pairs.find((p) => p.view);

  const where = (v: ReturnType<typeof bestView>, moonPair: boolean) =>
    v
      ? `From ${place.name}: best around ${time(v.time)}, ${Math.round(v.alt)}° up in the ${compassWord(v.az)}${moonPair ? `, ${sepWords(v.sepDeg)} from there` : ''}.${
          v.alt < 8 ? ' Low: you need a clear, flat horizon that way.' : ''
        }${v.sunAlt > -9 ? ' The sky is still bright, so binoculars help.' : ''}`
      : `From ${place.name}: too low in the twilight to see.`;

  const row = (c: Pairing, view: ReturnType<typeof bestView>, moonPair: boolean, key: string) => (
    <li key={key} className="grid gap-1 border-t border-border py-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
      <span className="font-display text-lg">{fmt(c.date)}</span>
      <span>
        <span className="font-medium">
          {c.a === 'Moon' ? `The Moon and ${c.b}` : `${c.a} and ${c.b}`}
        </span>
        , {sepWords(c.sepDeg)}
        {moonPair ? ' as seen from Earth’s centre' : ''}, in the {c.sky} sky, in {c.constellation}.
        <span className="block text-sm text-muted">
          {c.a === 'Moon' ? `${c.b} magnitude ${c.magB.toFixed(1)}` : `Magnitudes ${c.magA.toFixed(1)} and ${c.magB.toFixed(1)}`}
          {c.binoculars ? ', so you need binoculars' : ''}; {Math.round(c.sunDeg)}° from the Sun{c.sunDeg < 20 ? ', low in bright twilight' : ''}.
        </span>
        <span className={`block text-sm ${view ? '' : 'text-muted'}`}>{where(view, moonPair)}</span>
      </span>
    </li>
  );

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'The planets', to: '/planets' }, { label: 'Planet conjunctions' }]}
        title="Planet conjunctions calendar"
        lede="When two planets, or the Moon and a planet, pass close together in the sky over the next two years: how close they get, in the morning or evening sky, and when and where to look from your place."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!data && <p className="mt-6">Working out planet positions…</p>}
      {data && (
        <>
          <section aria-labelledby="next-heading" aria-live="polite" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="next-heading" className="text-2xl">
              {next ? `Next: ${next.c.a} and ${next.c.b}, ${fmt(next.c.date)}` : `No close planet pairings visible from ${place.name} in the next two years`}
            </h2>
            {next?.view && (
              <p className="mt-2">
                {sepWords(next.c.sepDeg)}. Look around {time(next.view.time)}, {Math.round(next.view.alt)}° up in the {compassWord(next.view.az)}.
              </p>
            )}
          </section>

          <section aria-labelledby="list-heading" className="mt-10">
            <h2 id="list-heading" className="text-2xl">
              Planet pairs: {seen} you can see from {place.name} in the next two years
            </h2>
            <div className="mt-3 flex items-center gap-2">
              <input id={faintId} type="checkbox" checked={faint} onChange={(e) => setFaint(e.target.checked)} className="h-4 w-4" />
              <label htmlFor={faintId}>Include Uranus and Neptune (binoculars needed)</label>
            </div>
            <ol className="mt-3 max-w-3xl list-none p-0">
              {pairs.map(({ c, view }) => (
                row(c, view, false, `${c.a}-${c.b}-${c.date.getTime()}`)
              ))}
            </ol>
            {hidden > 0 && <p className="mt-2 text-sm text-muted">{hidden} more happen within {GLARE}° of the Sun, lost in its glare.</p>}
          </section>

          <section aria-labelledby="moon-heading" className="mt-10">
            <h2 id="moon-heading" className="text-2xl">The Moon passing the planets, next 12 months</h2>
            <p className="mt-2 max-w-prose text-sm text-muted">
              Within 3°. The Moon is near enough that the gap you see shifts by up to a degree with where you stand, so the separation from {place.name} at the best time is given too.
            </p>
            <ol className="mt-3 max-w-3xl list-none p-0">
              {moon.map(({ c, view }) => (
                row(c, view, true, `${c.b}-${c.date.getTime()}`)
              ))}
            </ol>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What a conjunction is</h2>
        <p className="mt-3">
          The planets all travel close to the same path across the sky, the ecliptic, so from time to time a faster one overtakes a slower one and they appear side
          by side. They are not really close: they are just lined up from where we stand, often hundreds of millions of miles apart. Venus and Jupiter, the two
          brightest, make the most striking pairs. A whole hand at arm’s length covers about 20°, a finger about 1°, and the full Moon half a degree.
        </p>
        <p className="mt-3">
          A pair east of the Sun shows in the evening sky after sunset; one west of it in the morning before sunrise. Pairs close to the Sun are low in twilight:
          look as soon as the sky darkens, with a clear horizon in that direction. Lower magnitudes are brighter; anything fainter than about 6 needs binoculars.
        </p>
        <p className="mt-3">
          See where each planet is tonight on <Link to="/planets">the planets</Link>, when four or more line up on <Link to="/planetary-alignment">planetary alignment</Link>,
          and when they seem to reverse on <Link to="/retrograde">retrograde dates</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Computed in your browser with astronomy-engine. Dates are the closest approach as seen from Earth’s centre, in {place.name}’s time zone; “best around” is when the lower of the
          two is highest while the Sun is at least 4° below the horizon, within 14 hours of that moment. Planet pairs within 5°, Moon passes within 3°.
        </p>
      </section>
    </div>
  );
}

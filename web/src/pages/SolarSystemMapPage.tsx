import { useEffect, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { helio, WORLDS } from '../lib/batch4';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { startOfLocalDay } from '../lib/places';
import { fmtDec, fmtLon, fmtRa, planetPositions } from '../lib/planetPositions';

const DAY = 86_400_000;
const SHOWN = WORLDS.filter((w) => w.id !== 'moon' && w.id !== 'pluto');
const R = 300;
// Distances are square-rooted so Neptune fits on the page without squashing Mercury into the Sun.
const scale = (au: number) => 26 + Math.sqrt(au / 30.3) * (R - 40);

export default function SolarSystemMapPage() {
  usePageTitle('Planetary positions today: where the planets are now');
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const nowMs = useNow(60 * 60_000);
  const [offset, setOffset] = useState(0);
  const [playing, setPlaying] = useState(false);
  const sliderId = useId();
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setOffset((o) => (o >= 365 * 2 ? -365 : o + 4)), 60);
    return () => clearInterval(t);
  }, [playing]);
  const date = useMemo(() => new Date(nowMs + offset * DAY), [nowMs, offset]);
  const pos = useMemo(() => SHOWN.map((w) => ({ w, p: helio(w.id, date)! })), [date]);
  const earth = pos.find((x) => x.w.id === 'earth')!.p;
  const sky = useMemo(
    () => (mounted ? planetPositions(date, place.lat, place.lon, startOfLocalDay(date, place.tz)) : null),
    [mounted, date, place.lat, place.lon, place.tz],
  );
  const clock = (d: Date | null) =>
    d ? new Intl.DateTimeFormat('en-US', { timeZone: place.tz ?? undefined, hour: 'numeric', minute: '2-digit' }).format(d) : '—';
  const fmt = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const xy = (lonDeg: number, au: number) => {
    const r = scale(au),
      a = (lonDeg * Math.PI) / 180;
    return [R + r * Math.cos(a), R - r * Math.sin(a)] as const;
  };

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'The planets', to: '/planets' }, { label: 'Planetary positions' }]}
        title="Planetary positions today"
        lede="Where every planet is right now: which constellation it is in, its position in the sky, when it rises and sets where you are, and a map of the solar system seen from above, worked out from the planets’ real orbits. Slide or play to see any date in the next two years."
      />
      <PlacePicker place={place} setPlace={setPlace} now={new Date(nowMs)} />

      {sky && (
        <section aria-labelledby="sky-heading" className="mt-8">
          <h2 id="sky-heading" className="text-2xl">
            In the sky {offset === 0 ? 'today' : `on ${fmt.format(date)}`}
          </h2>
          <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Planet positions in the sky, scrolls sideways">
            <table className="w-full min-w-[52rem] text-left text-sm" id="positions-table">
              <caption className="sr-only">Each planet’s constellation, coordinates, ecliptic longitude, rise and set times and brightness</caption>
              <thead className="text-muted">
                <tr className="border-b border-border">
                  <th scope="col" className="py-2 pr-3 font-normal">
                    Planet
                  </th>
                  <th scope="col" className="py-2 pr-3 font-normal">
                    Constellation
                  </th>
                  <th scope="col" className="py-2 pr-3 font-normal">
                    Right ascension
                  </th>
                  <th scope="col" className="py-2 pr-3 font-normal">
                    Declination
                  </th>
                  <th scope="col" className="py-2 pr-3 font-normal">
                    Ecliptic longitude
                  </th>
                  <th scope="col" className="py-2 pr-3 font-normal">
                    From the Sun
                  </th>
                  <th scope="col" className="py-2 pr-3 font-normal">
                    Rises
                  </th>
                  <th scope="col" className="py-2 pr-3 font-normal">
                    Sets
                  </th>
                  <th scope="col" className="py-2 font-normal">
                    Brightness
                  </th>
                </tr>
              </thead>
              <tbody>
                {sky.map((p) => (
                  <tr key={p.name} className="border-b border-border/60">
                    <th scope="row" className="py-2 pr-3 text-left font-medium">
                      {p.name}
                    </th>
                    <td className="py-2 pr-3">{p.constellation}</td>
                    <td className="py-2 pr-3 tabular-nums">{fmtRa(p.raHours)}</td>
                    <td className="py-2 pr-3 tabular-nums">{fmtDec(p.decDeg)}</td>
                    <td className="py-2 pr-3 tabular-nums">{fmtLon(p.eclLonDeg)}</td>
                    <td className="py-2 pr-3">
                      {Math.round(p.elongationDeg)}°{' '}
                      {p.elongationDeg < 12 ? '(lost in the glare)' : p.side === 'evening' ? '(evening sky)' : '(morning sky)'}
                    </td>
                    <td className="py-2 pr-3 tabular-nums">{clock(p.rise)}</td>
                    <td className="py-2 pr-3 tabular-nums">{clock(p.set)}</td>
                    <td className="py-2 tabular-nums">mag {p.magnitude.toFixed(1).replace('-', '−')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 max-w-3xl text-sm text-muted">
            Rise and set times are for {place.name}, in its time zone. Right ascension and declination are the sky’s longitude and latitude,
            used to point a telescope. Ecliptic longitude is the position along the Sun’s yearly path, counted from the March equinox
            point, as seen from Earth; ephemeris tables list the same number, and astrology splits it into twelve 30° signs. Lower magnitude is brighter: Venus reaches about −4.5, the faintest stars you can see in a dark sky
            about +6. For what is up tonight with directions, see <Link to="/sky-tonight">tonight’s sky</Link>.
          </p>
        </section>
      )}

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,40rem)_1fr]">
        <figure>
          <svg
            viewBox={`0 0 ${R * 2} ${R * 2}`}
            className="w-full rounded-2xl bg-[#070b16]"
            role="img"
            aria-label={`Top-down view of the solar system on ${fmt.format(date)}.`}
          >
            {SHOWN.map((w) => (
              <circle key={w.id} cx={R} cy={R} r={scale(helio(w.id, date)!.au)} fill="none" stroke="#ffffff" strokeOpacity="0.12" />
            ))}
            <circle cx={R} cy={R} r="12" fill="#ffcf4d" />
            {/* Direction of the vernal equinox: 0° ecliptic longitude. */}
            <text x={R * 2 - 8} y={R * 2 - 10} textAnchor="end" fill="#8a94ad" fontSize="12">
              March equinox direction →
            </text>
            {pos.map(({ w, p }) => {
              const [x, y] = xy(p.lonDeg, p.au);
              const big = w.id === 'jupiter' || w.id === 'saturn';
              return (
                <g key={w.id}>
                  {w.id === 'saturn' && <ellipse cx={x} cy={y} rx="13" ry="4" fill="none" stroke={w.color} strokeWidth="2" />}
                  <circle
                    cx={x}
                    cy={y}
                    r={big ? 8 : w.id === 'earth' ? 6 : 5}
                    fill={w.color}
                    stroke={w.id === 'earth' ? '#ffffff' : 'none'}
                    strokeWidth="2"
                  />
                  <text
                    x={x > R * 2 - 90 ? x - 11 : x + 11}
                    y={y + 4}
                    textAnchor={x > R * 2 - 90 ? 'end' : 'start'}
                    fill="#e6e9f2"
                    fontSize="14"
                  >
                    {w.name}
                  </text>
                </g>
              );
            })}
          </svg>
          <figcaption className="mt-2 text-sm text-muted">
            Planets move counter-clockwise. Orbit sizes are squeezed so all eight fit (square root of the real distance); planet sizes are
            not to scale.
          </figcaption>
        </figure>

        <div>
          <p className="font-display text-2xl">{offset === 0 ? 'Today' : fmt.format(date)}</p>
          <label htmlFor={sliderId} className="mt-4 block text-sm font-medium">
            Days from today: {offset > 0 ? `+${offset}` : offset}
          </label>
          <input
            id={sliderId}
            type="range"
            min={-365}
            max={730}
            value={offset}
            onChange={(e) => {
              setPlaying(false);
              setOffset(Number(e.target.value));
            }}
            className="mt-2 w-full"
          />
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              aria-pressed={playing}
              onClick={() => setPlaying((p) => !p)}
              className="rounded-lg border border-border px-4 py-2 hover:border-accent"
            >
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setOffset(0);
              }}
              className="rounded-lg border border-border px-4 py-2 hover:border-accent"
            >
              Back to today
            </button>
          </div>

          <table className="mt-6 w-full text-left">
            <caption className="sr-only">Each planet’s distance from the Sun and from Earth on the date shown</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-1 font-medium">
                  Planet
                </th>
                <th scope="col" className="py-1 font-medium">
                  From the Sun
                </th>
                <th scope="col" className="py-1 font-medium">
                  From Earth
                </th>
              </tr>
            </thead>
            <tbody>
              {pos.map(({ w, p }) => {
                const [x1, y1] = [p.au * Math.cos((p.lonDeg * Math.PI) / 180), p.au * Math.sin((p.lonDeg * Math.PI) / 180)];
                const [x0, y0] = [earth.au * Math.cos((earth.lonDeg * Math.PI) / 180), earth.au * Math.sin((earth.lonDeg * Math.PI) / 180)];
                const d = Math.hypot(x1 - x0, y1 - y0);
                return (
                  <tr key={w.id} className="border-t border-border">
                    <th scope="row" className="py-1.5 pr-2 font-normal">
                      {w.name}
                    </th>
                    <td className="py-1.5 pr-2 tabular-nums">{p.au.toFixed(2)} AU</td>
                    <td className="py-1.5 tabular-nums">{w.id === 'earth' ? '—' : `${d.toFixed(2)} AU`}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-2 text-sm text-muted">
            1 AU is the average Earth–Sun distance, about 93 million miles. Distances from Earth here ignore the small tilt of each orbit.
          </p>
        </div>
      </div>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Reading the map</h2>
        <p className="mt-3">
          When a planet lines up on the same side of the Sun as Earth, it is at its closest and brightest: that is opposition, the best time
          to look at Mars, Jupiter and Saturn. When it is on the far side of the Sun, it is lost in the Sun’s glare. Mercury and Venus never
          stray far from the Sun, so we only see them near sunrise or sunset.
        </p>
        <p className="mt-3">
          For what is visible from where you are tonight, see <Link to="/planets">the planets</Link> and{' '}
          <Link to="/night-sky">tonight’s sky</Link>. To feel the real distances, try <Link to="/light-travel-time">light travel time</Link>
          .
        </p>
        <p className="mt-3 text-sm text-muted">
          Positions computed in your browser with the astronomy-engine library (VSOP87 and NASA JPL-derived models).
        </p>
      </section>
    </div>
  );
}

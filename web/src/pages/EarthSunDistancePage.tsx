import { useId, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import {
  apsidesAround,
  apsidesForYears,
  KM_PER_AU,
  KM_PER_MILE,
  lightSeconds,
  orbitalSpeedKms,
  rangePct,
  rangeRateKmh,
  seasonLengths,
  sunDiameterArcmin,
  sunDistanceKm,
  sunlightVsAveragePct,
  yearCurve,
  type Apsis,
} from '../lib/earthSunDistance';

const DAY = 86_400_000;
const n0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const n1 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n6 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 6, maximumFractionDigits: 6 });
const km = (k: number) => `${n0.format(Math.round(k))} km`;
const mi = (k: number) => `${n0.format(Math.round(k / KM_PER_MILE))} miles`;
const dateLong = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const dateTime = (d: Date) => d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const lightWords = (k: number) => {
  const s = Math.round(lightSeconds(k));
  return `${Math.floor(s / 60)} minutes ${s % 60} seconds`;
};
const pad = (n: number) => String(n).padStart(2, '0');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The distance over one year, with today marked. */
function YearChart({ year, nowMs }: { year: number; nowMs: number }) {
  const pts = useMemo(() => yearCurve(year), [year]);
  const W = 730,
    H = 200,
    lo = 147_000_000,
    hi = 152_200_000;
  const x = (t: number) => ((t - pts[0]!.t) / (365 * DAY)) * W;
  const y = (k: number) => H - 14 - ((k - lo) / (hi - lo)) * (H - 28);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.km).toFixed(1)}`).join('');
  const min = pts.reduce((m, p) => (p.km < m.km ? p : m));
  const max = pts.reduce((m, p) => (p.km > m.km ? p : m));
  const inYear = new Date(nowMs).getUTCFullYear() === year;
  return (
    <figure className="mt-4 max-w-3xl">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-52 w-full"
        preserveAspectRatio="none"
        role="img"
        aria-label={`Earth's distance from the Sun through ${year}: lowest, ${km(min.km)}, in early January; highest, ${km(max.km)}, in early July.`}
      >
        {[148e6, 149e6, 150e6, 151e6, 152e6].map((k) => (
          <line key={k} x1="0" x2={W} y1={y(k)} y2={y(k)} stroke="currentColor" strokeOpacity="0.15" strokeWidth="0.6" />
        ))}
        <path d={path} fill="none" stroke="#c58a00" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        {inYear && <line x1={x(nowMs)} x2={x(nowMs)} y1="0" y2={H} stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />}
      </svg>
      <figcaption className="relative mt-1 h-5 text-xs text-muted" aria-hidden="true">
        {MONTHS.map((m, i) => (
          <span key={m} className="absolute" style={{ left: `${(i / 12) * 100}%` }}>
            {m}
          </span>
        ))}
      </figcaption>
      <p className="mt-2 text-sm text-muted">
        Grid lines every million km, from 148 million (bottom) to 152 million (top).{inYear ? ' The vertical line is today.' : ''}
      </p>
    </figure>
  );
}

export default function EarthSunDistancePage() {
  usePageTitle('How far is the Sun from Earth today? Perihelion and aphelion');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const dist = sunDistanceKm(now);
  const rate = rangeRateKmh(now);
  const hourKey = Math.floor(nowMs / 3_600_000);
  const around = useMemo(() => apsidesAround(new Date(hourKey * 3_600_000)), [hourKey]);
  const year = now.getFullYear();
  const table = useMemo(() => apsidesForYears(year - 1, year + 9), [year]);
  const seasons = useMemo(() => seasonLengths(year), [year]);
  const speed = orbitalSpeedKms(now);
  const daysTo = (a: Apsis) => Math.ceil((a.date.getTime() - nowMs) / DAY);
  const tzName = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '';

  // Any date: ?d=YYYY-MM-DD, noon local time.
  const [sp, setSp] = useSearchParams();
  const dateId = useId();
  const dParam = sp.get('d') ?? '';
  const picked = useMemo(() => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dParam);
    if (!m) return null;
    const [y, mo, d] = m.slice(1).map(Number) as [number, number, number];
    if (y < 1900 || y > 2100) return null;
    const t = new Date(y, mo - 1, d, 12);
    return Number.isNaN(t.getTime()) ? null : t;
  }, [dParam]);
  const at = useMemo(() => {
    if (!picked) return null;
    const k = sunDistanceKm(picked);
    return { km: k, rate: rangeRateKmh(picked), around: apsidesAround(picked) };
  }, [picked]);
  const setDate = (v: string) => {
    const next = new URLSearchParams(sp);
    if (v) next.set('d', v);
    else next.delete('d');
    setSp(next, { replace: true });
  };
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const closing = rate < 0;
  const next = around.after;
  const peri = next.kind === 'perihelion' ? next : around.before;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'The planets', to: '/planets' }, { label: 'Earth–Sun distance' }]}
        title="How far is the Sun from Earth right now?"
        lede="The distance from Earth to the Sun this minute, worked out from Earth's orbit, with the dates Earth comes closest (perihelion) and goes farthest (aphelion), and what the change does."
      />

      <section aria-labelledby="now-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="now-heading" className="text-2xl">
          The Sun is {km(dist)} ({mi(dist)}) from Earth right now.
        </h2>
        <p className="mt-2">
          That is {n6.format(dist / KM_PER_AU)} astronomical units, {km(Math.abs(dist - KM_PER_AU))} {dist < KM_PER_AU ? 'closer than' : 'farther than'} the average. Earth is{' '}
          {closing ? 'getting closer' : 'moving away'} by about {n0.format(Math.abs(rate))} km an hour. The next {next.kind} is on {dateLong(next.date)}
          {daysTo(next) > 0 ? `, in ${daysTo(next)} ${daysTo(next) === 1 ? 'day' : 'days'}` : ''}.
        </p>
        <div className="mt-4 max-w-xl" aria-hidden="true">
          <div className="relative h-2 rounded-full bg-border">
            <span className="absolute -top-1.5 h-5 w-5 rounded-full bg-[#f2c94c] ring-2 ring-trace" style={{ left: `calc(${rangePct(dist)}% - 10px)` }} />
          </div>
          <div className="mt-2 flex justify-between text-sm text-muted">
            <span>Perihelion, about 147.1 million km</span>
            <span>Aphelion, about 152.1 million km</span>
          </div>
        </div>
        <p className="mt-3">
          Sunlight takes {lightWords(dist)} to reach you. The Sun looks {n1.format(sunDiameterArcmin(dist))} arcminutes wide, and the sunlight reaching Earth is{' '}
          {n1.format(Math.abs(sunlightVsAveragePct(dist)))}% {sunlightVsAveragePct(dist) >= 0 ? 'stronger' : 'weaker'} than at the average distance. Earth is moving round the Sun at {n1.format(speed)} km a second.
        </p>
      </section>

      <section aria-labelledby="date-heading" className="mt-10">
        <h2 id="date-heading" className="text-2xl">How far was the Sun on another date?</h2>
        <p className="mt-2 max-w-prose">Pick any date from 1900 to 2100 (at noon your time), such as a birthday or the day of an eclipse.</p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label htmlFor={dateId} className="flex flex-col text-sm">
            Date
            <input
              id={dateId}
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={picked ? dParam : today}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2 text-base"
            />
          </label>
          {picked && (
            <button type="button" onClick={() => setDate('')} className="rounded-lg border border-border px-3 py-2">
              Back to today
            </button>
          )}
        </div>
        <div aria-live="polite" className="mt-4 max-w-3xl">
          {picked && at && (
            <div className="border-l-4 border-trace bg-surface px-5 py-4">
              <p className="text-lg">
                On {dateLong(picked)} the Sun was {km(at.km)} ({mi(at.km)}) from Earth, {n6.format(at.km / KM_PER_AU)} au.
              </p>
              <p className="mt-2">
                Earth was {at.rate < 0 ? 'getting closer' : 'moving away'}: the {at.around.before.kind} before was on {dateLong(at.around.before.date)}, the {at.around.after.kind} after on{' '}
                {dateLong(at.around.after.date)}. Sunlight took {lightWords(at.km)}, and the Sun looked {n1.format(sunDiameterArcmin(at.km))} arcminutes wide.
              </p>
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="table-heading" className="mt-10">
        <h2 id="table-heading" className="text-2xl">
          Perihelion and aphelion dates, {year - 1} to {year + 9}
        </h2>
        <p className="mt-2 max-w-prose">
          Times are in your time zone{tzName ? ` (${tzName})` : ''}. These days perihelion falls in the first five days of January and aphelion between 3 and 7 July (in universal time); the Moon's pull on Earth moves the exact day around from one year to the next.
        </p>
        <div className="mt-4 overflow-x-auto" role="region" tabIndex={0} aria-label="Perihelion and aphelion dates table">
          <table className="w-full max-w-3xl text-left">
            <caption className="sr-only">Earth's perihelion and aphelion each year, with distance from the Sun</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Year
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Closest (perihelion)
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Distance
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Farthest (aphelion)
                </th>
                <th scope="col" className="py-2 font-medium">
                  Distance
                </th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 11 }, (_, i) => year - 1 + i).map((yr) => {
                const p = table.find((a) => a.kind === 'perihelion' && a.date.getUTCFullYear() === yr);
                const a = table.find((x) => x.kind === 'aphelion' && x.date.getUTCFullYear() === yr);
                return (
                  <tr key={yr} className="border-t border-border tabular-nums">
                    <th scope="row" className="py-2 pr-4 font-normal">
                      {yr}
                    </th>
                    <td className="py-2 pr-4">{p ? dateTime(p.date) : ''}</td>
                    <td className="py-2 pr-4">{p ? km(p.km) : ''}</td>
                    <td className="py-2 pr-4">{a ? dateTime(a.date) : ''}</td>
                    <td className="py-2">{a ? km(a.km) : ''}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="chart-heading" className="mt-10">
        <h2 id="chart-heading" className="text-2xl">The distance through {year}</h2>
        <p className="mt-2 max-w-prose">
          Earth's orbit is an ellipse only slightly stretched: the gap between closest and farthest is about 5 million km, 3.3% of the distance. The curve is smooth because Earth speeds up near the Sun and slows down far from it.
        </p>
        <YearChart year={year} nowMs={nowMs} />
      </section>

      <section aria-labelledby="why-heading" className="mt-12 max-w-prose">
        <h2 id="why-heading" className="text-2xl">Closest to the Sun in January: why it is not summer</h2>
        <p className="mt-3">
          Seasons come from the tilt of Earth's axis, not from distance. In early January the Northern Hemisphere leans away from the Sun, so its days are short and the Sun stays low, even though all of Earth gets about 7% more sunlight
          at perihelion ({dateLong(peri.date)}) than at aphelion. The Southern Hemisphere has its summer then, a little stronger in sunlight; its big oceans soak up much of the difference.
        </p>
        <p className="mt-3">
          Distance does change how long the seasons last. Earth moves fastest near perihelion (about 30.3 km a second) and slowest near aphelion (about 29.3), so the northern winter is the shortest season and the northern summer the longest.
          In {year}:
        </p>
        <table className="mt-3 w-full max-w-xl text-left">
          <caption className="sr-only">Length of each astronomical season in {year}</caption>
          <thead className="text-sm text-muted">
            <tr>
              <th scope="col" className="py-2 pr-4 font-medium">
                From
              </th>
              <th scope="col" className="py-2 pr-4 font-medium">
                North / South
              </th>
              <th scope="col" className="py-2 font-medium">
                Length
              </th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {(
              [
                ['March equinox', 'Spring / Autumn', seasons.mar],
                ['June solstice', 'Summer / Winter', seasons.jun],
                ['September equinox', 'Autumn / Spring', seasons.sep],
                ['December solstice', 'Winter / Summer', seasons.dec],
              ] as const
            ).map(([from, names, d]) => (
              <tr key={from} className="border-t border-border">
                <th scope="row" className="py-2 pr-4 font-normal">
                  {from}
                </th>
                <td className="py-2 pr-4">{names}</td>
                <td className="py-2">{n1.format(d)} days</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3">
          The date of perihelion creeps later by about one day every 58 years, as Earth's orbit slowly turns. Around the year 1250 it fell on the December solstice; in about 4,400 years it will reach the March equinox. See the exact{' '}
          <Link to="/seasons">solstice and equinox times</Link> for your time zone, how long light takes from every planet on the <Link to="/light-travel-time">light travel time</Link> page, or the same figures for the Moon on{' '}
          <Link to="/moon-distance">how far away the Moon is</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Distances are from the centre of Earth to the centre of the Sun, computed in your browser with the astronomy-engine library (VSOP87 planetary theory), and agree with published perihelion and aphelion figures to within
          2,000 km and an hour. The average distance used is the astronomical unit, 149,597,870.7 km.
        </p>
      </section>
    </div>
  );
}

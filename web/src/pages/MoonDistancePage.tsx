import { useId, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { fullMoons, MOON_KM_AVG, moonDistanceKm, nextApsides } from '../lib/batch8';
import { angularDiameterArcmin, apsidesAround, extremes, rangeRateKmh } from '../lib/moonDistanceAt';

const mi = (km: number) => Math.round(km * 0.621371).toLocaleString('en-US');
const kmS = (km: number) => Math.round(km).toLocaleString('en-US');
/** Where a distance sits between the closest and farthest the Moon gets, 0 to 100. */
const rangePct = (km: number) => Math.max(0, Math.min(100, ((km - 356_400) / (406_700 - 356_400)) * 100));
const pad = (n: number) => String(n).padStart(2, '0');

export default function MoonDistancePage() {
  usePageTitle('How far away is the Moon right now? Distance and supermoons');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const km = moonDistanceKm(now);
  const aps = useMemo(() => nextApsides(new Date(Math.floor(nowMs / 3_600_000) * 3_600_000), 6), [Math.floor(nowMs / 3_600_000)]);
  const fulls = useMemo(() => fullMoons(new Date(Math.floor(nowMs / 86_400_000) * 86_400_000), 13), [Math.floor(nowMs / 86_400_000)]);
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);
  const pct = rangePct(km);
  const nextAps = aps[0];
  const rate = rangeRateKmh(now);
  const dayKey = Math.floor(nowMs / 86_400_000);
  const ext = useMemo(() => extremes(new Date(dayKey * 86_400_000), 365), [dayKey]);
  const wider = Math.round((angularDiameterArcmin(km) / angularDiameterArcmin(MOON_KM_AVG) - 1) * 100);

  // Another moment: ?t=YYYY-MM-DDTHH:MM in the visitor's own time.
  const [sp, setSp] = useSearchParams();
  const whenId = useId();
  const tParam = sp.get('t') ?? '';
  const picked = useMemo(() => {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(tParam);
    if (!m) return null;
    const [y, mo, d, h, mi2] = m.slice(1).map(Number) as [number, number, number, number, number];
    if (y < 1900 || y > 2100) return null;
    const t = new Date(y, mo - 1, d, h, mi2);
    return Number.isNaN(t.getTime()) ? null : t;
  }, [tParam]);
  const at = useMemo(() => {
    if (!picked) return null;
    const k = moonDistanceKm(picked);
    return { km: k, rate: rangeRateKmh(picked), around: apsidesAround(picked) };
  }, [picked]);
  const localNow = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const setWhen = (v: string) => {
    const next = new URLSearchParams(sp);
    if (v) next.set('t', v);
    else next.delete('t');
    setSp(next, { replace: true });
  };
  const fmtPick = (d: Date) => new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Moon calendar', to: '/moon-calendar' }, { label: 'Moon distance' }]}
        title="How far away is the Moon right now?"
        lede="The Moon’s distance from Earth this minute, how fast it is changing, its distance on any date you choose, when it is next closest and farthest, and which full moons this year are supermoons."
      />

      <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="sum-heading" className="text-2xl">
          {mi(km)} miles ({Math.round(km).toLocaleString('en-US')} km)
        </h2>
        <p className="mt-2">
          {km < MOON_KM_AVG ? `${mi(MOON_KM_AVG - km)} miles closer` : `${mi(km - MOON_KM_AVG)} miles farther`} than average.{' '}
          {nextAps && `Heading for ${nextAps.kind} on ${fmt(nextAps.date)}, at ${mi(nextAps.km)} miles.`}
        </p>
        <div className="mt-4 max-w-xl" aria-hidden="true">
          <div className="relative h-2 rounded-full bg-border">
            <span className="absolute -top-1.5 h-5 w-5 rounded-full bg-[#f1ead8] ring-2 ring-trace" style={{ left: `calc(${Math.max(0, Math.min(100, pct))}% - 10px)` }} />
          </div>
          <div className="mt-2 flex justify-between text-sm text-muted">
            <span>Closest possible</span>
            <span>Farthest possible</span>
          </div>
        </div>
        <p className="mt-3">
          {rate > 0 ? 'Moving away' : 'Coming closer'} at about {Math.round(Math.abs(rate * 0.621371)).toLocaleString('en-US')} mph ({Math.round(Math.abs(rate)).toLocaleString('en-US')} km/h). It looks {angularDiameterArcmin(km).toFixed(1)} arc-minutes wide, {wider === 0 ? 'about the same as' : wider > 0 ? `${wider}% wider than` : `${-wider}% narrower than`} at its average distance.
        </p>
        <p className="mt-2 text-sm text-muted">Light from the Moon takes {(km / 299_792.458).toFixed(2)} seconds to reach you. Updated every minute.</p>
      </section>

      <section aria-labelledby="when-heading" className="mt-10">
        <h2 id="when-heading" className="text-2xl">Distance on another date</h2>
        <p className="mt-2 max-w-prose">Pick a date and time from 1900 to 2100, a birthday, a launch or a photo you took, to see how far away the Moon was or will be.</p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label htmlFor={whenId} className="flex flex-col text-sm">
            Date and time (your time zone)
            <input id={whenId} type="datetime-local" min="1900-01-01T00:00" max="2100-12-31T23:59" value={picked ? tParam : localNow} onChange={(e) => setWhen(e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2 text-base" />
          </label>
          {picked && (
            <button type="button" onClick={() => setWhen('')} className="rounded-lg border border-border px-3 py-2">
              Back to now
            </button>
          )}
        </div>
        <div aria-live="polite" className="mt-4 max-w-3xl">
          {picked && at && (
            <div className="border-l-4 border-trace bg-surface px-5 py-4">
              <p className="text-lg">
                On {fmtPick(picked)}: <span className="font-medium">{mi(at.km)} miles ({kmS(at.km)} km)</span>, {at.km < MOON_KM_AVG ? `${mi(MOON_KM_AVG - at.km)} miles closer` : `${mi(at.km - MOON_KM_AVG)} miles farther`} than average and {angularDiameterArcmin(at.km).toFixed(1)} arc-minutes wide.
              </p>
              <p className="mt-2">
                {Math.round(rangePct(at.km))}% of the way from the closest the Moon gets to the farthest, {at.rate > 0 ? 'moving away' : 'coming closer'}. Previous {at.around.before.kind}: {fmt(at.around.before.date)} ({mi(at.around.before.km)} mi); next {at.around.after.kind}: {fmt(at.around.after.date)} ({mi(at.around.after.km)} mi).
              </p>
            </div>
          )}
        </div>
      </section>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <section aria-labelledby="aps-heading">
          <h2 id="aps-heading" className="text-2xl">Closest and farthest</h2>
          <p className="mt-2">
            Closest of the next 12 months: <span className="font-medium">{fmt(ext.closest.date)}, {mi(ext.closest.km)} mi ({kmS(ext.closest.km)} km)</span>. Farthest: {fmt(ext.farthest.date)}, {mi(ext.farthest.km)} mi ({kmS(ext.farthest.km)} km).
          </p>
          <ul className="mt-3 list-none p-0">
            {aps.map((a) => (
              <li key={a.date.getTime()} className="flex flex-wrap justify-between gap-2 border-t border-border py-2">
                <span>{a.kind === 'perigee' ? 'Perigee (closest)' : 'Apogee (farthest)'}</span>
                <span className="tabular-nums">{fmt(a.date)}, {mi(a.km)} mi</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="full-heading">
          <h2 id="full-heading" className="text-2xl">Full moons ahead</h2>
          <ul className="mt-3 list-none p-0">
            {fulls.map((f) => (
              <li key={f.date.getTime()} className="flex flex-wrap justify-between gap-2 border-t border-border py-2">
                <span>{new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(f.date)}{f.supermoon ? ' · supermoon' : f.micromoon ? ' · micromoon' : ''}</span>
                <span className="tabular-nums">{mi(f.km)} mi</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why the distance changes</h2>
        <p className="mt-3">
          The Moon’s orbit is an ellipse, so each month it swings from about 221,500 miles at perigee to about 252,700 at apogee. A full Moon near perigee looks
          about 14% wider and 30% brighter than one near apogee, which is what people call a supermoon; the name is popular, not official, and the cut-off varies. Here
          a supermoon is a full Moon closer than 362,000 km (225,000 miles).
        </p>
        <p className="mt-3">
          The Moon is also slowly drifting away, by about 1.5 inches (3.8 cm) a year, measured by bouncing lasers off mirrors left by Apollo astronauts. See the
          phases on the <Link to="/moon-calendar">moon calendar</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Computed in your browser with astronomy-engine; distances are centre to centre.</p>
      </section>
    </div>
  );
}

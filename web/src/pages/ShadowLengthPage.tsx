import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { compass8, shadowLength, sunAt } from '../lib/batch5';

export default function ShadowLengthPage() {
  usePageTitle('Shadow length calculator: how long is my shadow now?');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [height, setHeight] = useState(6);
  const [minutes, setMinutes] = useState<number | null>(null);
  const hId = useId(), tId = useId();
  const dayStart = useMemo(() => {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: place.tz ?? undefined, hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(now);
    const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0), m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
    return nowMs - (h * 60 + m) * 60_000;
  }, [now, nowMs, place.tz]);
  const t = minutes === null ? now : new Date(dayStart + minutes * 60_000);
  const sun = sunAt(place.lat, place.lon, t);
  const len = shadowLength(height, sun.alt);
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: place.tz ?? undefined }).format(d);
  const curve = useMemo(() => {
    const pts: { m: number; ratio: number | null }[] = [];
    for (let m = 0; m <= 1440; m += 15) pts.push({ m, ratio: shadowLength(1, sunAt(place.lat, place.lon, new Date(dayStart + m * 60_000)).alt) });
    return pts;
  }, [place.lat, place.lon, dayStart]);
  const minRatio = Math.min(...curve.map((p) => p.ratio ?? Infinity));
  const valid = height > 0 && height < 10_000;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Light and rainbows', to: '/golden-hour' }, { label: 'Shadow length' }]}
        title="How long is my shadow right now?"
        lede="The length and direction of the shadow cast by a person, a pole or a tree where you are, at any time today, from the Sun’s exact height in the sky."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <form className="mt-6 flex flex-wrap items-end gap-6" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={hId} className="block text-sm font-medium">Height of the object (feet)</label>
          <input id={hId} type="number" inputMode="decimal" min={0.1} step={0.1} value={height} onChange={(e) => setHeight(Number(e.target.value))} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
        <div className="min-w-[16rem] flex-1">
          <label htmlFor={tId} className="block text-sm font-medium">Time today: {fmt(t)}{minutes === null ? ' (now)' : ''}</label>
          <input id={tId} type="range" min={0} max={1439} step={5} value={minutes ?? Math.round((nowMs - dayStart) / 60_000)} onChange={(e) => setMinutes(Number(e.target.value))} className="mt-2 w-full" />
        </div>
        {minutes !== null && (
          <button type="button" onClick={() => setMinutes(null)} className="rounded-lg border border-border px-4 py-2 hover:border-accent">
            Back to now
          </button>
        )}
      </form>

      <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="sum-heading" className="text-2xl">
          {!valid ? 'Enter a height' : len === null ? 'No shadow: the Sun is down' : `A ${height}-foot object casts a ${len < 100 ? len.toFixed(1) : Math.round(len).toLocaleString('en-US')}-foot shadow`}
        </h2>
        <p className="mt-2">
          The Sun is {sun.alt.toFixed(1)}° above the horizon in the {compass8(sun.az)}
          {len !== null ? `, so shadows point ${compass8(sun.az + 180)} and are ${(len / height).toFixed(2)} times as long as the object is tall` : ''}.
        </p>
        {Number.isFinite(minRatio) && <p className="mt-2 text-sm text-muted">Today’s shortest shadows, at solar noon, are {minRatio.toFixed(2)} times the object’s height.</p>}
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">How it works</h2>
        <p className="mt-3">
          Shadow length is height divided by the tangent of the Sun’s altitude. At 45° the shadow equals the height; at 30° it is 1.7 times as long; at 10°, more than
          five times. The shortest shadows of the day come at solar noon, when the Sun is due south (or north, south of the tropics), and the shortest of the year
          at the summer solstice.
        </p>
        <p className="mt-3">
          A handy rule: when your shadow is shorter than you are, the Sun is more than 45° up and sunburn comes fast. See today’s <Link to="/uv-index">UV index</Link>, or the Sun’s whole path on the <Link to="/sun-path">sun path chart</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Sun positions computed in your browser with astronomy-engine, including atmospheric refraction. Assumes flat, level ground.</p>
      </section>
    </div>
  );
}

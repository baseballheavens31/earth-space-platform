import { useId, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { compass8, shadowLength, sunAt } from '../lib/batch5';
import { localMidnight } from '../lib/localDate';
import { heightByRatio, heightFromShadow, shadowTable, solarNoon } from '../lib/shadowDay';

type Unit = 'ft' | 'm';

export default function ShadowLengthPage() {
  usePageTitle('Shadow length calculator: how long is my shadow now?');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [sp, setSp] = useSearchParams();
  const unit: Unit = sp.get('u') === 'm' ? 'm' : 'ft';
  const [height, setHeight] = useState<number | null>(null);
  const shown = height ?? (unit === 'm' ? 1.8 : 6);
  const [minutes, setMinutes] = useState<number | null>(null);
  const [measured, setMeasured] = useState('');
  const [refH, setRefH] = useState('');
  const [refS, setRefS] = useState('');
  const hId = useId(), tId = useId(), dId = useId(), uId = useId(), mId = useId(), rhId = useId(), rsId = useId();
  const tz = place.tz ?? null;
  const ymd = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? undefined }).format(d);
  const todayYmd = ymd(now);
  const picked = /^\d{4}-\d{2}-\d{2}$/.test(sp.get('d') ?? '') ? sp.get('d')! : null;
  const chosen = picked && picked !== todayYmd ? picked : null;
  const dayStart = useMemo(() => {
    const [y, m, d] = (chosen ?? todayYmd).split('-').map(Number) as [number, number, number];
    return localMidnight(y, m, d, tz).getTime();
  }, [chosen, todayYmd, tz]);
  const setParam = (k: string, v: string | null) => {
    const next = new URLSearchParams(sp);
    if (v) next.set(k, v);
    else next.delete(k);
    setSp(next, { replace: true });
  };
  const setDate = (v: string) => {
    setParam('d', v && v !== todayYmd ? v : null);
    if (v && v !== todayYmd && minutes === null) setMinutes(12 * 60);
    if (!v || v === todayYmd) setMinutes(null);
  };
  const nowMin = Math.max(0, Math.min(1439, Math.round((nowMs - dayStart) / 60_000)));
  const atNow = minutes === null && !chosen;
  const t = atNow ? now : new Date(dayStart + (minutes ?? 12 * 60) * 60_000);
  const sun = sunAt(place.lat, place.lon, t);
  const len = shadowLength(shown, sun.alt);
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: tz ?? undefined }).format(d);
  const dayWord = chosen ? new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: tz ?? undefined }).format(new Date(dayStart + 12 * 3_600_000)) : null;
  const rows = useMemo(() => shadowTable(place.lat, place.lon, new Date(dayStart)), [place.lat, place.lon, dayStart]);
  const noon = useMemo(() => solarNoon(place.lat, place.lon, new Date(dayStart)), [place.lat, place.lon, dayStart]);
  const noonRatio = shadowLength(1, noon.alt);
  const valid = shown > 0 && shown < 10_000;
  const num = (v: number) => (v < 100 ? v.toFixed(1) : Math.round(v).toLocaleString('en-US'));
  const word = unit === 'm' ? 'meter' : 'foot';
  const plural = unit === 'm' ? 'meters' : 'feet';
  const swapUnit = (u: Unit) => {
    if (u === unit) return;
    if (height !== null) setHeight(Number((u === 'm' ? height * 0.3048 : height / 0.3048).toFixed(2)));
    setParam('u', u === 'm' ? 'm' : null);
  };
  const m = Number(measured), rh = Number(refH), rs = Number(refS);
  const fromSun = measured ? heightFromShadow(m, sun.alt) : null;
  const fromRatio = measured && refH && refS ? heightByRatio(m, rh, rs) : null;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Light and rainbows', to: '/golden-hour' }, { label: 'Shadow length' }]}
        title="How long is my shadow right now?"
        lede="The length and direction of the shadow cast by a person, a pole or a tree where you are, now or at any time on any date, from the Sun’s exact height in the sky. Or measure a shadow to find how tall something is."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <form className="mt-6 flex flex-wrap items-end gap-6" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={hId} className="block text-sm font-medium">Height of the object ({plural})</label>
          <input id={hId} type="number" inputMode="decimal" min={0.1} step={0.1} value={shown} onChange={(e) => setHeight(Number(e.target.value))} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
        <div>
          <label htmlFor={uId} className="block text-sm font-medium">Units</label>
          <select id={uId} value={unit} onChange={(e) => swapUnit(e.target.value as Unit)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
            <option value="ft">Feet</option>
            <option value="m">Meters</option>
          </select>
        </div>
        <div>
          <label htmlFor={dId} className="block text-sm font-medium">Date</label>
          <input id={dId} type="date" min="1900-01-01" max="2100-12-31" value={chosen ?? todayYmd} onChange={(e) => setDate(e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
        <div className="min-w-[16rem] flex-1">
          <label htmlFor={tId} className="block text-sm font-medium">Time: {fmt(t)}{atNow ? ' (now)' : ''}</label>
          <input id={tId} type="range" min={0} max={1439} step={5} value={atNow ? nowMin : (minutes ?? 720)} onChange={(e) => setMinutes(Number(e.target.value))} className="mt-2 w-full" />
        </div>
        {!atNow && (
          <button type="button" onClick={() => { setMinutes(null); setParam('d', null); }} className="rounded-lg border border-border px-4 py-2 hover:border-accent">
            Back to now
          </button>
        )}
      </form>

      <section aria-labelledby="sum-heading" aria-live="polite" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="sum-heading" className="text-2xl">
          {!valid ? 'Enter a height' : len === null ? 'No shadow: the Sun is down' : `A ${shown}-${word} object casts a ${num(len)}-${word} shadow`}
        </h2>
        <p className="mt-2">
          {dayWord ? `On ${dayWord} at ${fmt(t)}, the` : 'The'} Sun is {sun.alt.toFixed(1)}° {sun.alt >= 0 ? 'above' : 'below'} the horizon in the {compass8(sun.az)} ({Math.round(sun.az)}°)
          {len !== null ? `, so shadows point ${compass8(sun.az + 180)} (${Math.round((sun.az + 180) % 360)}°) and are ${(len / shown).toFixed(2)} times as long as the object is tall` : ''}.
        </p>
        <p className="mt-2 text-sm text-muted">
          {noonRatio !== null
            ? `Shortest shadow ${dayWord ? 'that day' : 'today'}: at solar noon, ${fmt(noon.time)}, when the Sun is ${noon.alt.toFixed(1)}° up and shadows are ${noonRatio.toFixed(2)} times the object’s height (${num(shown * noonRatio)} ${plural} here).`
            : `The Sun does not rise high enough to cast a shadow ${dayWord ? 'that day' : 'today'} here.`}
        </p>
      </section>

      <section aria-labelledby="table-heading" className="mt-10">
        <h2 id="table-heading" className="text-2xl">Hour by hour{dayWord ? `, ${dayWord}` : ' today'}</h2>
        <p className="mt-2 text-sm text-muted">For a {shown}-{word} object in {place.name}. Hours with the Sun down are left out.</p>
        <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Shadow hour by hour, scrolls sideways">
          <table className="min-w-[30rem] text-left tabular-nums">
            <caption className="sr-only">Shadow length through the day</caption>
            <thead>
              <tr className="border-b border-border text-sm text-muted">
                <th scope="col" className="py-2 pr-6 font-medium">Time</th>
                <th scope="col" className="py-2 pr-6 font-medium">Sun height</th>
                <th scope="col" className="py-2 pr-6 font-medium">Shadow</th>
                <th scope="col" className="py-2 pr-6 font-medium">× height</th>
                <th scope="col" className="py-2 font-medium">Points</th>
              </tr>
            </thead>
            <tbody>
              {rows
                .filter((r) => r.ratio !== null)
                .map((r) => (
                  <tr key={r.time.getTime()} className="border-b border-border">
                    <th scope="row" className="py-2 pr-6 font-normal">{fmt(r.time)}</th>
                    <td className="py-2 pr-6">{r.alt.toFixed(1)}°</td>
                    <td className="py-2 pr-6">{num(shown * r.ratio!)} {unit}</td>
                    <td className="py-2 pr-6">{r.ratio!.toFixed(2)}</td>
                    <td className="py-2">{compass8(r.az + 180)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="measure-heading" className="mt-10 max-w-prose">
        <h2 id="measure-heading" className="text-2xl">How tall is it? Work it out from its shadow</h2>
        <p className="mt-2">
          Measure the shadow of a tree, pole or building from its base to the tip, on level ground. The Sun’s height at the time above gives the answer; for a check
          that needs no clock, also measure the shadow of a person or stick whose height you know, at the same moment.
        </p>
        <form className="mt-4 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label htmlFor={mId} className="block text-sm font-medium">Its shadow ({plural})</label>
            <input id={mId} type="number" inputMode="decimal" min={0} step={0.1} value={measured} onChange={(e) => setMeasured(e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
          </div>
          <div>
            <label htmlFor={rhId} className="block text-sm font-medium">Known height, optional ({plural})</label>
            <input id={rhId} type="number" inputMode="decimal" min={0} step={0.1} value={refH} onChange={(e) => setRefH(e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
          </div>
          <div>
            <label htmlFor={rsId} className="block text-sm font-medium">Its shadow, optional ({plural})</label>
            <input id={rsId} type="number" inputMode="decimal" min={0} step={0.1} value={refS} onChange={(e) => setRefS(e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
          </div>
        </form>
        <div aria-live="polite" className="mt-4">
          {measured && (
            <p>
              {fromSun !== null
                ? `From the Sun’s height at ${fmt(t)} (${sun.alt.toFixed(1)}°): about ${num(fromSun)} ${plural} tall.`
                : 'The Sun is too low at the chosen time to measure by.'}
            </p>
          )}
          {fromRatio !== null && <p className="mt-1">From the known height and its shadow: about {num(fromRatio)} {plural} tall.</p>}
        </div>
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
        <p className="mt-3 text-sm text-muted">Sun positions computed in your browser with astronomy-engine, including atmospheric refraction. Times are in the place’s own time zone. Assumes flat, level ground.</p>
      </section>
    </div>
  );
}

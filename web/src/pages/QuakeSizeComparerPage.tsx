import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { compareMagnitudes, formatRatio, formatTntTons, energyTonsTnt, magnitudeClass, parseUsgsFeed, ProviderError, fetchUsgsFeed, type EarthquakeEvent } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { rupture } from '../lib/batch2';
import { USGS_BASE } from '../lib/config';
import { frequencyWords, hiroshimaWords, magKey, parseMagKey, perYearAtLeast } from '../lib/quakeCompare';

interface Option {
  key: string;
  label: string;
  mag: number;
  id?: string;
}

const BENCHMARKS: Option[] = [3, 4, 5, 6, 7, 8, 9].map((m) => ({ key: `m${m}`, label: `A typical magnitude ${m}`, mag: m }));

async function loadOptions(signal: AbortSignal): Promise<{ biggest: Option[]; recent: Option[] }> {
  const toOpt = (e: EarthquakeEvent, withYear: boolean): Option | null =>
    e.ext.magnitude === null
      ? null
      : {
          key: e.providerEventId,
          id: e.providerEventId,
          mag: e.ext.magnitude,
          label: `M ${e.ext.magnitude.toFixed(1)} ${e.place ?? 'earthquake'}${withYear ? `, ${new Date(e.occurredAt).getUTCFullYear()}` : ''}`,
        };
  const url = `${USGS_BASE}/fdsnws/event/1/query?format=geojson&starttime=1900-01-01&minmagnitude=8.5&orderby=magnitude&limit=25`;
  let big: EarthquakeEvent[] = [];
  try {
    const r = await fetch(url, { signal });
    if (!r.ok) throw new ProviderError('http', `The USGS catalogue responded with an error (HTTP ${r.status}).`, r.status);
    big = parseUsgsFeed(await r.json(), { fetchedAt: new Date().toISOString(), sourceUrl: url }).events;
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    big = [];
  }
  const month = await fetchUsgsFeed('4.5', 'month', { baseUrl: USGS_BASE, signal }).catch(() => null);
  const recent = (month?.events ?? []).filter((e) => e.ext.magnitude !== null).sort((a, b) => b.ext.magnitude! - a.ext.magnitude!).slice(0, 10);
  if (big.length === 0 && recent.length === 0) throw new ProviderError('network', 'Could not reach the USGS earthquake catalogue.');
  return {
    biggest: big.sort((a, b) => b.ext.magnitude! - a.ext.magnitude!).map((e) => toOpt(e, true)).filter((o): o is Option => o !== null),
    recent: recent.map((e) => toOpt(e, false)).filter((o): o is Option => o !== null),
  };
}

function Picker({
  label,
  value,
  typed,
  options,
  onChange,
}: {
  label: string;
  value: string;
  typed: Option | null;
  options: { biggest: Option[]; recent: Option[] };
  onChange: (v: string) => void;
}) {
  const id = useId();
  const numId = useId();
  const current = parseMagKey(value);
  const [text, setText] = useState(current !== null ? String(current) : '');
  useEffect(() => setText(current !== null ? String(current) : ''), [current]);
  const n = Number(text.replace(',', '.'));
  const bad = text.trim() !== '' && !(n >= 1 && n <= 10);
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2">
        {options.recent.length > 0 && (
          <optgroup label="Biggest in the last 30 days">
            {options.recent.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </optgroup>
        )}
        {options.biggest.length > 0 && (
          <optgroup label="Biggest since 1900">
            {options.biggest.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </optgroup>
        )}
        {typed && (
          <optgroup label="Typed in">
            <option value={typed.key}>{typed.label}</option>
          </optgroup>
        )}
        <optgroup label="Round numbers">
          {BENCHMARKS.map((o) => (
            <option key={o.key} value={o.key}>
              {o.label}
            </option>
          ))}
        </optgroup>
      </select>
      <label htmlFor={numId} className="mt-3 block text-sm text-muted">
        Or type any magnitude (1 to 10)
      </label>
      <input
        id={numId}
        type="number"
        inputMode="decimal"
        min={1}
        max={10}
        step={0.1}
        value={text}
        aria-invalid={bad}
        aria-describedby={bad ? `${numId}-err` : undefined}
        onChange={(e) => {
          setText(e.target.value);
          const v = Number(e.target.value);
          if (e.target.value.trim() !== '' && v >= 1 && v <= 10) onChange(magKey(Math.round(v * 10) / 10));
        }}
        className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2"
      />
      {bad && (
        <p id={`${numId}-err`} className="mt-1 text-sm text-danger">
          Enter a number from 1 to 10.
        </p>
      )}
    </div>
  );
}

export default function QuakeSizeComparerPage() {
  usePageTitle('Earthquake size comparer');
  const [sp, setSp] = useSearchParams();
  const q = usePolled(useCallback((s: AbortSignal) => loadOptions(s), []), 6 * 3_600_000, 'earthquake catalogue');
  const all = useMemo(() => (q.data ? [...q.data.recent, ...q.data.biggest, ...BENCHMARKS] : BENCHMARKS), [q.data]);
  const typedOpt = (k: string | null): Option | null => {
    const m = parseMagKey(k);
    return m === null || all.some((o) => o.key === k) ? null : { key: magKey(m), label: `Magnitude ${m.toFixed(1)}`, mag: m };
  };
  const find = (k: string | null, fallback: Option) => all.find((o) => o.key === k) ?? typedOpt(k) ?? fallback;
  const a = find(sp.get('a'), q.data?.recent[0] ?? BENCHMARKS[3]!);
  const b = find(sp.get('b'), q.data?.biggest[0] ?? BENCHMARKS[6]!);
  const set = (k: 'a' | 'b', v: string) => {
    const n = new URLSearchParams(sp);
    n.set(k, v);
    setSp(n, { replace: true });
  };
  const big = a.mag >= b.mag ? a : b;
  const small = big === a ? b : a;
  const c = compareMagnitudes(big.mag, small.mag);
  const ra = rupture(a.mag), rb = rupture(b.mag);
  const maxSide = Math.sqrt(Math.max(ra.areaKm2, rb.areaKm2));
  const side = (area: number) => Math.max(2, (Math.sqrt(area) / maxSide) * 300);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Earthquakes', to: '/earthquakes' }, { label: 'Size comparer' }]}
        title="Earthquake size comparer"
        lede="Put any two earthquakes side by side, from this month’s biggest to the largest ever recorded, and see how much more shaking, energy and broken fault one has than the other."
      />

      {q.loading && !q.data && <LoadingBlock label="Loading the earthquake catalogue…" />}
      {q.error && !q.data && <ErrorState title="The catalogue is unavailable" message={`${q.error.message} The round-number comparisons below still work.`} onRetry={q.refresh} />}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Picker label="First earthquake" value={a.key} typed={typedOpt(a.key)} options={q.data ?? { biggest: [], recent: [] }} onChange={(v) => set('a', v)} />
        <Picker label="Second earthquake" value={b.key} typed={typedOpt(b.key)} options={q.data ?? { biggest: [], recent: [] }} onChange={(v) => set('b', v)} />
      </div>

      <section aria-labelledby="result-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="result-heading" className="text-2xl">
          {c.deltaMagnitude < 0.05 ? 'About the same size' : `${big.label.replace(/^A typical/, 'A')} is the bigger one`}
        </h2>
        {c.deltaMagnitude >= 0.05 && (
          <ul className="mt-3 list-disc pl-5">
            <li>
              <strong>{formatRatio(c.energyRatio)} times</strong> the energy released
            </li>
            <li>
              <strong>{formatRatio(c.amplitudeRatio)} times</strong> the size of the wiggles on a seismograph at the same distance
            </li>
            <li>
              A fault break about <strong>{Math.round(rupture(big.mag).lengthKm * 0.621371).toLocaleString()} miles</strong> long against about{' '}
              {Math.max(1, Math.round(rupture(small.mag).lengthKm * 0.621371)).toLocaleString()}
            </li>
          </ul>
        )}
      </section>

      <section aria-labelledby="fault-heading" className="mt-10">
        <h2 id="fault-heading" className="text-2xl">
          How much fault slipped, to scale
        </h2>
        <svg viewBox="0 0 660 320" className="mt-4 w-full max-w-2xl" role="img" aria-label={`Typical rupture areas: ${Math.round(ra.areaKm2).toLocaleString()} and ${Math.round(rb.areaKm2).toLocaleString()} square kilometres.`}>
          {[{ o: a, r: ra, x: 10 }, { o: b, r: rb, x: 340 }].map(({ o, r, x }) => {
            const s = side(r.areaKm2);
            return (
              <g key={x}>
                <rect x={x} y={310 - s} width={s} height={s} fill="#d7301f" fillOpacity="0.75" />
                <text x={x} y={20} className="fill-current text-[15px]">
                  M {o.mag.toFixed(1)}: {Math.round(r.areaKm2 * 0.386102).toLocaleString()} sq mi
                </text>
              </g>
            );
          })}
        </svg>
        <p className="mt-2 max-w-prose text-sm text-muted">Typical fault area for each magnitude, from Wells and Coppersmith’s worldwide study. Real earthquakes vary by a factor of two or more.</p>
      </section>

      <section className="mt-10 grid gap-6 md:grid-cols-2">
        {[a, b].map((o, i) => (
          <div key={i} className="border-t border-border pt-4">
            <h3 className="text-xl">{o.label}</h3>
            <p className="mt-1">
              {magnitudeClass(o.mag).label}. Energy about {formatTntTons(energyTonsTnt(o.mag))}, {hiroshimaWords(o.mag)}. {magnitudeClass(o.mag).typicalEffects}
            </p>
            <p className="mt-1 text-sm text-muted">Worldwide, earthquakes this size or bigger happen {frequencyWords(perYearAtLeast(o.mag))}.</p>
            {o.id && (
              <p className="mt-1 text-sm">
                <Link to={`/earthquakes/${o.id}`}>Details for this earthquake</Link>
              </p>
            )}
          </div>
        ))}
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why one step in magnitude is so big</h2>
        <p className="mt-3">
          Each whole step up the magnitude scale means seismograph wiggles 10 times taller and about 32 times more energy. Two steps is about 1,000 times the energy.
          That is why a magnitude 9 is not a little worse than a 7: it releases as much energy as roughly a thousand magnitude 7s.
        </p>
        <p className="mt-3">
          Magnitude is not shaking. How hard the ground shakes where you are depends on distance, depth and the ground under you. For that, see{' '}
          <Link to="/did-you-feel-it">what people felt</Link>, or read <Link to="/learn/magnitude">earthquake magnitude explained</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Earthquakes and magnitudes from the USGS catalogue. Energy from the standard moment-magnitude relation; the Hiroshima bomb is taken as 15,000 tons of TNT.
          How often each size happens is from the USGS yearly averages (1 of magnitude 8 or more, about 15 from 7 to 7.9, about 134 from 6 to 6.9, about 1,300 from 5 to
          5.9) and the five of magnitude 9 or more since 1900.
        </p>
      </section>
    </div>
  );
}

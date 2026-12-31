import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { parseGmlMonthly, PREINDUSTRIAL_CH4_PPB, yearlyGrowth, type GasMonth } from '../lib/batch12';
import { decadeRises, sameMonthChanges } from '../lib/climateRecords';
import { CLIMATE_CH4_URL } from '../lib/config';

const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

async function load(signal: AbortSignal): Promise<GasMonth[]> {
  const r = await fetch(CLIMATE_CH4_URL, { signal });
  if (!r.ok) throw new Error(`NOAA’s methane record did not load (HTTP ${r.status}).`);
  const m = parseGmlMonthly(await r.text());
  if (m.length < 24) throw new Error('NOAA’s methane file was empty or in an unexpected format.');
  return m;
}

function Chart({ months }: { months: GasMonth[] }) {
  const W = 760, H = 300, L = 48, R = 12, T = 12, B = 28;
  const x0 = months[0]!.year + (months[0]!.month - 1) / 12;
  const x1 = months[months.length - 1]!.year + (months[months.length - 1]!.month - 1) / 12;
  const lo = Math.floor(Math.min(...months.map((m) => m.value)) / 50) * 50;
  const hi = Math.ceil(Math.max(...months.map((m) => m.value)) / 50) * 50;
  const X = (t: number) => L + ((t - x0) / (x1 - x0)) * (W - L - R);
  const Y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const path = (k: 'value' | 'trend') => months.map((m, i) => `${i ? 'L' : 'M'}${X(m.year + (m.month - 1) / 12).toFixed(1)},${Y(m[k]).toFixed(1)}`).join('');
  const ticks: number[] = [];
  for (let v = lo; v <= hi; v += 50) ticks.push(v);
  const years: number[] = [];
  for (let y = Math.ceil(x0 / 10) * 10; y <= x1; y += 10) years.push(y);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Global methane rose from ${months[0]!.value.toFixed(0)} parts per billion in ${months[0]!.year} to ${months[months.length - 1]!.value.toFixed(0)} in ${months[months.length - 1]!.year}`}>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} className="stroke-border" strokeWidth="1" />
          <text x={L - 6} y={Y(v) + 4} textAnchor="end" fontSize="11" className="fill-muted">{v}</text>
        </g>
      ))}
      {years.map((y) => (
        <text key={y} x={X(y)} y={H - 8} textAnchor="middle" fontSize="11" className="fill-muted">{y}</text>
      ))}
      <path d={path('value')} fill="none" className="stroke-trace-soft" strokeWidth="1" opacity="0.8" />
      <path d={path('trend')} fill="none" className="stroke-text" strokeWidth="2" />
    </svg>
  );
}

/** One bar per year: how much the yearly average rose on the year before, the measure NOAA uses for methane's growth rate. */
function RiseChart({ rows }: { rows: { year: number; rise: number }[] }) {
  const W = 760, H = 220, L = 40, R = 8, T = 10, B = 26;
  const hi = Math.max(5, Math.ceil(Math.max(...rows.map((r) => r.rise)) / 5) * 5);
  const lo = Math.min(0, Math.floor(Math.min(...rows.map((r) => r.rise)) / 5) * 5);
  const bw = (W - L - R) / rows.length;
  const Y = (v: number) => T + ((hi - v) / (hi - lo)) * (H - T - B);
  const ticks: number[] = [];
  for (let v = lo; v <= hi; v += 5) ticks.push(v);
  const max = rows.reduce((a, b) => (b.rise > a.rise ? b : a));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Yearly rise in methane, ${rows[0]!.year} to ${rows.at(-1)!.year}; the largest was ${max.rise.toFixed(1)} parts per billion in ${max.year}. The table below lists every year.`}>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} className="stroke-border" strokeWidth={v === 0 ? 1.5 : 1} />
          <text x={L - 6} y={Y(v) + 4} textAnchor="end" fontSize="11" className="fill-muted">{v}</text>
        </g>
      ))}
      {rows.map((r, i) => (
        <rect key={r.year} x={L + i * bw + 1} width={Math.max(1, bw - 2)} y={Math.min(Y(0), Y(r.rise))} height={Math.max(1, Math.abs(Y(r.rise) - Y(0)))} className={r.year === max.year ? 'fill-warn' : 'fill-trace'}>
          <title>{`${r.year}: ${r.rise >= 0 ? '+' : '−'}${Math.abs(r.rise).toFixed(1)} ppb`}</title>
        </rect>
      ))}
      {rows.filter((r) => r.year % 10 === 0).map((r) => (
        <text key={r.year} x={L + rows.indexOf(r) * bw + bw / 2} y={H - 8} textAnchor="middle" fontSize="11" className="fill-muted">{r.year}</text>
      ))}
    </svg>
  );
}

export default function MethanePage() {
  usePageTitle('Methane in the atmosphere: the global record from NOAA');
  const q = usePolled(useCallback((s: AbortSignal) => load(s), []), 24 * 3_600_000, 'methane record');
  const months = q.data;
  const growth = useMemo(() => (months ? yearlyGrowth(months) : []), [months]);
  const last = months?.[months.length - 1];
  const lastYear = growth[growth.length - 1];
  const recent = growth.filter((g) => g.rise !== null).slice(-12).reverse();
  const rises = growth.filter((g): g is { year: number; mean: number; rise: number } => g.rise !== null);
  const decades = useMemo(() => decadeRises(growth), [growth]);
  const change = useMemo(() => (months ? sameMonthChanges(months.map((m) => ({ year: m.year, month: m.month, value: m.value }))) : null), [months]);
  const fastest = growth.filter((g) => g.rise !== null).reduce<(typeof growth)[number] | null>((a, b) => (!a || b.rise! > a.rise! ? b : a), null);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Climate', to: '/climate' }, { label: 'Methane' }]}
        title="Methane in the atmosphere"
        lede="How much methane is in the air worldwide, how fast it is rising, and why it matters, from NOAA’s global network of air samples."
      />

      {q.loading && !months && <LoadingBlock label="Loading NOAA’s methane record…" />}
      {q.error && !months && <ErrorState title="The methane record is unavailable" message={q.error.message} onRetry={q.refresh} />}

      {months && last && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {last.value.toFixed(1)} parts per billion in {MONTH[last.month - 1]} {last.year}
            </h2>
            <p className="mt-2">
              That is about {(last.value / PREINDUSTRIAL_CH4_PPB).toFixed(1)} times the level before the industrial age (about {PREINDUSTRIAL_CH4_PPB} ppb in 1750)
              {lastYear?.rise != null ? `. In ${lastYear.year} the yearly average rose ${lastYear.rise.toFixed(1)} ppb` : ''}
              {fastest && fastest.rise != null ? `; the fastest rise on record was ${fastest.rise.toFixed(1)} ppb in ${fastest.year}` : ''}.
            </p>
            {change && (change.oneYear !== null || change.tenYears !== null) && (
              <p className="mt-2">
                Against the same month earlier:{' '}
                {change.oneYear !== null && `${signed(change.oneYear)} ppb on ${MONTH[last.month - 1]} ${last.year - 1}`}
                {change.oneYear !== null && change.tenYears !== null && '; '}
                {change.tenYears !== null && `${signed(change.tenYears)} ppb on ${MONTH[last.month - 1]} ${last.year - 10}`}.
              </p>
            )}
          </section>

          <figure className="mt-8">
            <Chart months={months} />
            <figcaption className="mt-2 text-sm text-muted">
              Monthly global average (thin line) and the trend with the seasonal cycle removed (thick line), in parts per billion, {months[0]!.year} to {last.year}.
            </figcaption>
          </figure>

          <section aria-labelledby="rise-heading" className="mt-10">
            <h2 id="rise-heading" className="text-2xl">How fast it is rising</h2>
            <p className="mt-2 max-w-prose">
              Each bar is how much the year’s average went up on the year before. This growth rate is the number scientists watch: it fell almost to
              zero around 2000 and has been far higher since 2007.
            </p>
            {rises.length > 2 && (
              <figure className="mt-4">
                <RiseChart rows={rises} />
                <figcaption className="mt-2 text-sm text-muted">Yearly rise in parts per billion (ppb); the record year is highlighted.</figcaption>
              </figure>
            )}
            {decades.length > 0 && (
              <>
                <h3 className="mt-6 text-xl">Average rise per year, by decade</h3>
                <ul className="mt-2 max-w-md space-y-1 tabular-nums">
                  {decades.map((d) => (
                    <li key={d.decade} className="flex justify-between border-b border-border py-1">
                      <span>{d.decade}s{d.partial ? ` (${d.years} years so far)` : ''}</span>
                      <span>{signed(d.meanRise)} ppb a year</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <h3 className="mt-6 text-xl">The last {recent.length} years</h3>
            <YearTable rows={recent} label="Yearly methane table, last years, scrollable" />
            <details className="mt-4">
              <summary className="cursor-pointer text-accent">Show every year since {rises[0]?.year ?? growth[0]?.year}</summary>
              <YearTable rows={[...rises].reverse()} label="Yearly methane table, every year, scrollable" />
            </details>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why methane matters</h2>
        <p className="mt-3">
          Methane traps far more heat than carbon dioxide, molecule for molecule, but breaks down in about a decade, so cutting it slows warming
          quickly. It comes from wetlands, farm animals, rice paddies, landfills, and leaks from oil, gas and coal. Levels barely rose in the early 2000s,
          then climbed again from 2007, with record jumps in 2020 and 2021; scientists link much of the recent rise to microbes in warm, wet tropical
          wetlands and farms, with fossil fuels and waste adding more.
        </p>
        <p className="mt-3">
          See carbon dioxide on the <Link to="/climate">climate page</Link> and how carbon moves between air, land and sea in the <Link to="/carbon-cycle">carbon cycle</Link>.
        </p>
        <p className="mt-4 text-sm text-muted">
          Data: NOAA Global Monitoring Laboratory, global monthly mean methane from the marine surface sites of its cooperative air sampling network
          (Lan, Thoning and Dlugokencky). The newest months are preliminary and can change. Pre-industrial level: IPCC Sixth Assessment Report.
        </p>
      </section>
    </div>
  );
}

function signed(v: number): string {
  return `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}`;
}

function YearTable({ rows, label }: { rows: { year: number; mean: number; rise: number | null }[]; label: string }) {
  return (
    <div className="mt-3 max-h-96 max-w-md overflow-auto" tabIndex={0} role="region" aria-label={label}>
      <table className="w-full text-left text-sm tabular-nums">
        <thead>
          <tr className="border-b border-border">
            <th scope="col" className="py-2 pr-4">Year</th>
            <th scope="col" className="py-2 pr-4">Average (ppb)</th>
            <th scope="col" className="py-2">Rise (ppb)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((g) => (
            <tr key={g.year} className="border-b border-border">
              <th scope="row" className="py-1.5 pr-4 font-normal">{g.year}</th>
              <td className="py-1.5 pr-4">{g.mean.toFixed(1)}</td>
              <td className="py-1.5">{g.rise === null ? '–' : signed(g.rise)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

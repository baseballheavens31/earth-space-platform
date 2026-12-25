import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { parseGmlMonthly, PREINDUSTRIAL_CH4_PPB, yearlyGrowth, type GasMonth } from '../lib/batch12';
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

export default function MethanePage() {
  usePageTitle('Methane in the atmosphere: the global record from NOAA');
  const q = usePolled(useCallback((s: AbortSignal) => load(s), []), 24 * 3_600_000, 'methane record');
  const months = q.data;
  const growth = useMemo(() => (months ? yearlyGrowth(months) : []), [months]);
  const last = months?.[months.length - 1];
  const lastYear = growth[growth.length - 1];
  const recent = growth.filter((g) => g.rise !== null).slice(-12).reverse();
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
          </section>

          <figure className="mt-8">
            <Chart months={months} />
            <figcaption className="mt-2 text-sm text-muted">
              Monthly global average (thin line) and the trend with the seasonal cycle removed (thick line), in parts per billion, {months[0]!.year} to {last.year}.
            </figcaption>
          </figure>

          <section aria-labelledby="rise-heading" className="mt-10">
            <h2 id="rise-heading" className="text-2xl">Yearly rise</h2>
            <div className="mt-3 max-w-md overflow-x-auto" tabIndex={0} role="region" aria-label="Yearly methane table, scrollable">
              <table className="w-full text-left text-sm tabular-nums">
                <thead>
                  <tr className="border-b border-border">
                    <th scope="col" className="py-2 pr-4">Year</th>
                    <th scope="col" className="py-2 pr-4">Average (ppb)</th>
                    <th scope="col" className="py-2">Rise (ppb)</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((g) => (
                    <tr key={g.year} className="border-b border-border">
                      <th scope="row" className="py-1.5 pr-4 font-normal">{g.year}</th>
                      <td className="py-1.5 pr-4">{g.mean.toFixed(1)}</td>
                      <td className="py-1.5">{g.rise!.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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

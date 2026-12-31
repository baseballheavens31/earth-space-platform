import { useCallback, useMemo } from 'react';
import { ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { co2YearOnYear, decadeMean, fetchCo2, fetchGlobalTemperature, warmestYears, type Co2Month, type YearAnomaly } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { SeaIce } from '../components/SeaIce';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { completeYears, decadeRises, PREINDUSTRIAL_CO2_PPM, sameMonthChanges } from '../lib/climateRecords';
import { CLIMATE_CO2_URL, CLIMATE_TEMP_URL } from '../lib/config';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const W = 1000;
const H = 300;

function Co2Chart({ months }: { months: Co2Month[] }) {
  const t = (m: Co2Month) => m.year + (m.month - 0.5) / 12;
  const x0 = t(months[0]!);
  const x1 = t(months.at(-1)!);
  const yMin = 300;
  const yMax = Math.ceil((Math.max(...months.map((m) => m.ppm)) + 5) / 10) * 10;
  const x = (v: number) => ((v - x0) / (x1 - x0)) * W;
  const y = (v: number) => H - ((v - yMin) / (yMax - yMin)) * H;
  const line = (get: (m: Co2Month) => number | null) =>
    months
      .filter((m) => get(m) !== null)
      .map((m, i) => `${i ? 'L' : 'M'}${x(t(m)).toFixed(1)},${y(get(m)!).toFixed(1)}`)
      .join('');
  const decades = [];
  for (let d = Math.ceil(x0 / 10) * 10; d <= x1; d += 10) decades.push(d);
  const ticks = [];
  for (let v = yMin; v <= yMax; v += 20) ticks.push(v);
  return (
    <figure className="m-0">
      <div className="flex gap-2">
        <div className="relative w-10 shrink-0 text-right text-xs text-muted" aria-hidden="true">
          {ticks.map((v) => (
            <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${(y(v) / H) * 100}%` }}>
              {v}
            </span>
          ))}
        </div>
        <div
          className="paper relative h-72 flex-1 overflow-hidden"
          role="img"
          aria-label="Line chart of monthly carbon dioxide at Mauna Loa since 1958. A table of yearly values follows."
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {decades.map((d) => (
              <line key={d} x1={x(d)} x2={x(d)} y1="0" y2={H} stroke="#0a1020" strokeOpacity="0.25" vectorEffect="non-scaling-stroke" />
            ))}
            <path d={line((m) => m.ppm)} fill="none" stroke="var(--color-trace)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
            <path d={line((m) => m.deseasonalizedPpm)} fill="none" stroke="#0a1020" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>
      <div className="relative ml-12 mt-2 h-5 text-xs text-muted" aria-hidden="true">
        {decades.map((d) => (
          <span key={d} className="absolute -translate-x-1/2" style={{ left: `${(x(d) / W) * 100}%` }}>
            {d}
          </span>
        ))}
      </div>
      <figcaption className="ml-12 mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-0.5 w-6 bg-trace" aria-hidden="true" /> Monthly average (the yearly wiggle is plants growing and
          dying back in the Northern Hemisphere)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-1 w-6 bg-[#0a1020] ring-1 ring-muted" aria-hidden="true" /> Trend, with the seasonal cycle removed
        </span>
        <span>Parts per million (ppm).</span>
      </figcaption>
    </figure>
  );
}

function TempChart({ years }: { years: YearAnomaly[] }) {
  const lo = Math.min(-0.6, ...years.map((v) => v.anomalyC));
  const hi = Math.max(1.4, ...years.map((v) => v.anomalyC));
  const y = (v: number) => H - ((v - lo) / (hi - lo)) * H;
  const bw = W / years.length;
  const first = years[0]!.year;
  const marks = years.filter((v) => v.year % 25 === 0).map((v) => v.year);
  return (
    <figure className="m-0">
      <div className="flex gap-2">
        <div className="relative w-12 shrink-0 text-right text-xs text-muted" aria-hidden="true">
          {[-0.5, 0, 0.5, 1].map((v) => (
            <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${(y(v) / H) * 100}%` }}>
              {v > 0 ? '+' : v < 0 ? '−' : ''}
              {Math.abs(v).toFixed(1)}°
            </span>
          ))}
        </div>
        <div
          className="paper relative h-72 flex-1 overflow-hidden"
          role="img"
          aria-label="Bar chart of yearly global temperature compared with the 1901 to 2000 average. A table follows."
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {years.map((v, i) => (
              <rect
                key={v.year}
                x={i * bw + bw * 0.12}
                width={bw * 0.76}
                y={Math.min(y(v.anomalyC), y(0))}
                height={Math.max(0.5, Math.abs(y(v.anomalyC) - y(0)))}
                fill={v.anomalyC >= 0 ? 'var(--color-trace)' : '#2d3f57'}
              />
            ))}
            <line x1="0" x2={W} y1={y(0)} y2={y(0)} stroke="#0a1020" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>
      <div className="relative ml-14 mt-2 h-5 text-xs text-muted" aria-hidden="true">
        {marks.map((m) => (
          <span key={m} className="absolute -translate-x-1/2" style={{ left: `${(((m - first + 0.5) * bw) / W) * 100}%` }}>
            {m}
          </span>
        ))}
      </div>
      <figcaption className="ml-14 mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-3 w-3 bg-trace" aria-hidden="true" /> Warmer than the 1901 to 2000 average
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-3 w-3 bg-[#2d3f57]" aria-hidden="true" /> Cooler than that average
        </span>
      </figcaption>
    </figure>
  );
}

const signedC = (v: number) => `${Math.abs(v).toFixed(2)}\u00a0°C ${v >= 0 ? 'above' : 'below'}`;

export default function ClimatePage() {
  usePageTitle('Climate: carbon dioxide and temperature');
  const co2 = usePolled(
    useCallback((s: AbortSignal) => fetchCo2(s, CLIMATE_CO2_URL), []),
    6 * 3_600_000,
    'the CO2 record',
  );
  const temp = usePolled(
    useCallback((s: AbortSignal) => fetchGlobalTemperature(s, CLIMATE_TEMP_URL), []),
    6 * 3_600_000,
    'the temperature record',
  );
  const yoy = useMemo(() => (co2.data ? co2YearOnYear(co2.data.months) : null), [co2.data]);
  const top = useMemo(() => (temp.data ? warmestYears(temp.data.years, 10) : []), [temp.data]);
  const lastYear = temp.data?.years.at(-1);
  const recent = temp.data && lastYear ? decadeMean(temp.data.years, lastYear.year - 9, lastYear.year) : null;
  const early = temp.data ? decadeMean(temp.data.years, 1880, 1909) : null;
  const co2Rows = useMemo(() => (co2.data ? co2.data.months.map((m) => ({ year: m.year, month: m.month, value: m.ppm })) : []), [co2.data]);
  const yearly = useMemo(() => completeYears(co2Rows), [co2Rows]);
  const co2Decades = useMemo(() => decadeRises(yearly), [yearly]);
  const co2Change = useMemo(() => sameMonthChanges(co2Rows), [co2Rows]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Climate' }]}
        title="Carbon dioxide and a warming planet"
        lede="Long, trusted measurements of the climate: carbon dioxide in the air above Hawaii since 1958, Earth's average temperature since 1850, and polar sea ice since 1978."
      />

      <section aria-labelledby="co2-heading">
        <h2 id="co2-heading" className="text-3xl">
          Carbon dioxide at Mauna Loa
        </h2>
        {co2.loading && <LoadingBlock className="mt-4" label="Loading the CO2 record from NOAA…" />}
        {!co2.data && co2.error && !co2.loading && (
          <div className="mt-4">
            <ErrorState title="The CO2 record is unavailable" message={co2.error.message} onRetry={co2.refresh} />
          </div>
        )}
        {co2.data && yoy && (
          <>
            <p
              className="mt-4 max-w-4xl border-l-4 border-trace-soft pl-6 font-display text-2xl leading-snug sm:text-3xl"
              style={{ fontWeight: 420 }}
            >
              In {MONTHS[yoy.latest.month - 1]} {yoy.latest.year} the air at Mauna Loa held {yoy.latest.ppm.toFixed(1)} ppm of carbon
              dioxide, {yoy.changePpm.toFixed(1)} ppm more than a year earlier and up from {co2.data.months[0]!.ppm.toFixed(0)} ppm when
              measurements began in {co2.data.months[0]!.year}.
            </p>
            <dl className="mt-6 grid max-w-4xl gap-x-10 gap-y-4 sm:grid-cols-3">
              <div className="border-t border-border pt-3">
                <dt className="text-sm text-muted">Against before the industrial age</dt>
                <dd className="mt-1 font-display text-2xl">{Math.round(((yoy.latest.ppm - PREINDUSTRIAL_CO2_PPM) / PREINDUSTRIAL_CO2_PPM) * 100)}% higher</dd>
                <dd className="text-sm text-muted">about {PREINDUSTRIAL_CO2_PPM} ppm in 1750</dd>
              </div>
              {co2Change?.tenYears != null && (
                <div className="border-t border-border pt-3">
                  <dt className="text-sm text-muted">In ten years</dt>
                  <dd className="mt-1 font-display text-2xl">+{co2Change.tenYears.toFixed(1)} ppm</dd>
                  <dd className="text-sm text-muted">since {MONTHS[yoy.latest.month - 1]} {yoy.latest.year - 10}</dd>
                </div>
              )}
              {co2Decades.length > 0 && (
                <div className="border-t border-border pt-3">
                  <dt className="text-sm text-muted">Average rise per year</dt>
                  <dd className="mt-1 font-display text-2xl">
                    {co2Decades.at(-1)!.meanRise.toFixed(1)} ppm in the {co2Decades.at(-1)!.decade}s
                  </dd>
                  <dd className="text-sm text-muted">against {co2Decades[0]!.meanRise.toFixed(1)} ppm in the {co2Decades[0]!.decade}s</dd>
                </div>
              )}
            </dl>
            <div className="mt-8">
              <Co2Chart months={co2.data.months} />
            </div>
            {co2Decades.length > 1 && (
              <div className="mt-6">
                <h3 className="text-xl">How fast carbon dioxide is rising, by decade</h3>
                <ul className="mt-2 max-w-md space-y-1 tabular-nums">
                  {co2Decades.map((d) => (
                    <li key={d.decade} className="flex justify-between border-b border-border py-1">
                      <span>{d.decade}s{d.partial ? ` (${d.years} years so far)` : ''}</span>
                      <span>+{d.meanRise.toFixed(2)} ppm a year</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <details className="mt-4">
              <summary className="cursor-pointer text-accent">Show yearly averages as a table</summary>
              <div
                className="mt-3 max-h-80 overflow-auto rounded-md border border-border"
                role="region"
                aria-label="Yearly CO2 table, scrollable"
                tabIndex={0}
              >
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">Yearly average carbon dioxide at Mauna Loa, complete years only</caption>
                  <thead className="sticky top-0 bg-surface-2 text-muted">
                    <tr>
                      <th scope="col" className="px-3 py-2 font-medium">
                        Year
                      </th>
                      <th scope="col" className="px-3 py-2 font-medium">
                        Average (ppm)
                      </th>
                      <th scope="col" className="px-3 py-2 font-medium">
                        Rise on year before (ppm)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...yearly].reverse().map((r) => (
                      <tr key={r.year} className="border-t border-border">
                        <td className="px-3 py-1.5 tabular-nums">{r.year}</td>
                        <td className="px-3 py-1.5 tabular-nums">{r.mean.toFixed(2)}</td>
                        <td className="px-3 py-1.5 tabular-nums">{r.rise === null ? '–' : `${r.rise >= 0 ? '+' : '−'}${Math.abs(r.rise).toFixed(2)}`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        )}
      </section>

      <section aria-labelledby="temp-heading" className="mt-16">
        <h2 id="temp-heading" className="text-3xl">
          Global temperature
        </h2>
        {temp.loading && <LoadingBlock className="mt-4" label="Loading the temperature record from NOAA…" />}
        {!temp.data && temp.error && !temp.loading && (
          <div className="mt-4">
            <ErrorState title="The temperature record is unavailable" message={temp.error.message} onRetry={temp.refresh} />
          </div>
        )}
        {temp.data && top[0] && (
          <>
            <p
              className="mt-4 max-w-4xl border-l-4 border-trace-soft pl-6 font-display text-2xl leading-snug sm:text-3xl"
              style={{ fontWeight: 420 }}
            >
              {top[0].year} was the warmest year in NOAA's record, {top[0].anomalyC.toFixed(2)}&nbsp;°C above the 20th-century average.
              {recent !== null && early !== null && lastYear && (
                <>
                  {' '}
                  The last ten years averaged {signedC(recent)} it; 1880 to 1909 averaged {signedC(early)} it.
                </>
              )}
            </p>
            <div className="mt-8">
              <TempChart years={temp.data.years} />
            </div>
            <p className="mt-4 text-muted">
              The ten warmest years:{' '}
              {top
                .map((v) => v.year)
                .sort((a, b) => b - a)
                .join(', ')}
              .
            </p>
            <details className="mt-4">
              <summary className="cursor-pointer text-accent">Show every year as a table</summary>
              <div
                className="mt-3 max-h-80 overflow-auto rounded-md border border-border"
                role="region"
                aria-label="Yearly temperature table, scrollable"
                tabIndex={0}
              >
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">Global land and ocean temperature compared with the 1901 to 2000 average</caption>
                  <thead className="sticky top-0 bg-surface-2 text-muted">
                    <tr>
                      <th scope="col" className="px-3 py-2 font-medium">
                        Year
                      </th>
                      <th scope="col" className="px-3 py-2 font-medium">
                        Difference from 1901 to 2000 average
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...temp.data.years].reverse().map((v) => (
                      <tr key={v.year} className="border-t border-border">
                        <td className="px-3 py-1.5 tabular-nums">{v.year}</td>
                        <td className="px-3 py-1.5 tabular-nums">
                          {v.anomalyC > 0 ? '+' : v.anomalyC < 0 ? '−' : ''}
                          {Math.abs(v.anomalyC).toFixed(2)}&nbsp;°C
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        )}
      </section>

      <section aria-labelledby="ice-heading" className="mt-16">
        <h2 id="ice-heading" className="text-3xl">
          Sea ice
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          Satellites have measured the area of ocean covered by sea ice at both poles every day since late 1978. Arctic ice is smallest in
          September and Antarctic ice in February.
        </p>
        <SeaIce />
      </section>

      <section aria-labelledby="more-heading" className="mt-16">
        <h2 id="more-heading" className="text-3xl">
          More climate records
        </h2>
        <ul className="mt-4 grid max-w-4xl gap-x-10 gap-y-3 sm:grid-cols-2">
          <li><Link to="/global-temperature">Global temperature</Link>: this year so far, month by month, and how fast the world is warming</li>
          <li><Link to="/methane">Methane</Link>: the second greenhouse gas, and how fast it is rising</li>
          <li><Link to="/ozone-layer">Ozone hole</Link>: its size every year since 1979</li>
          <li><Link to="/greenland-melt">Greenland melt</Link>: this season’s surface melt against the record</li>
          <li><Link to="/el-nino">El Niño and La Niña</Link>: the state of the Pacific now</li>
          <li><Link to="/coral-bleaching">Coral bleaching</Link>: ocean heat stress on reefs</li>
          <li><Link to="/sea-level-rise-map">Sea level rise map</Link>: what a higher sea would cover</li>
          <li><Link to="/carbon-cycle">Carbon cycle</Link>: where the carbon goes</li>
        </ul>
      </section>

      <section aria-labelledby="read-heading" className="mt-16">
        <h2 id="read-heading" className="text-3xl">
          How to read this
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Why Mauna Loa</dt>
            <dd className="mt-1 text-muted">
              The observatory sits high on a Hawaiian volcano, far from cities and forests, so it measures well-mixed air that represents a
              large part of the globe. Its record, started by Charles David Keeling in 1958, is the longest continuous direct measurement of
              carbon dioxide.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Why a yearly wiggle</dt>
            <dd className="mt-1 text-muted">
              Each northern spring and summer, plants take in carbon dioxide; in autumn and winter they release it. Comparing with the same
              month a year earlier cancels this cycle.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">What "above average" means</dt>
            <dd className="mt-1 text-muted">
              NOAA reports each year as a difference from the 1901 to 2000 average. Other agencies use other baselines, such as 1850 to
              1900, so their numbers differ by a fixed amount even when they agree on the warming.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">What sea ice "extent" means</dt>
            <dd className="mt-1 text-muted">
              The total area of ocean where at least 15% of the surface is covered by ice. It says nothing about how thick the ice is.
              Arctic ice has shrunk clearly since 1979; Antarctic ice changed little until 2016 and has been mostly low since.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Why single years vary</dt>
            <dd className="mt-1 text-muted">
              Natural swings such as El Niño and La Niña and large volcanic eruptions push individual years up or down. The long-term rise
              is clearest over decades.
            </dd>
          </div>
        </dl>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Data:{' '}
        <a href="https://gml.noaa.gov/ccgg/trends/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
          NOAA Global Monitoring Laboratory, Mauna Loa CO2 <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>{' '}
        (Dr. Xin Lan, NOAA/GML, and Dr. Ralph Keeling, Scripps Institution of Oceanography) and{' '}
        <a
          href="https://www.ncei.noaa.gov/access/monitoring/climate-at-a-glance/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1"
        >
          NOAA NCEI Climate at a Glance <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        , and the{' '}
        <a href="https://nsidc.org/data/g02135" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
          NSIDC Sea Ice Index, version 4 <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>{' '}
        (Fetterer and others, National Snow and Ice Data Center). NOAA files are read directly in your browser; sea ice is copied once a day
        by our server because NSIDC's files cannot be read from a browser. Recent values are provisional and can be revised.
      </p>
    </div>
  );
}

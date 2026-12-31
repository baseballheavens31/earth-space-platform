import { lazy, Suspense, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import type { ShapeFeature } from '../components/ShapesMap';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { hailCellsNear, hailName, hailNear, summarizeHail, type HailReport, type HailRow } from '../lib/batch12';

const ShapesMap = lazy(() => import('../components/ShapesMap'));

const RADII = [5, 10, 25] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** Under 1 inch, 1 to 2 inches, 2 inches and up. */
const SIZE_COLORS = ['#4f8fc6', '#e07b28', '#c0271a'];
const sizeColor = (s: number) => SIZE_COLORS[s >= 2 ? 2 : s >= 1 ? 1 : 0]!;

interface Index {
  first: number;
  last: number;
  reports: number;
  cells: string[];
}

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const r = await fetch(url, { signal });
  if (!r.ok) throw new Error(`The hail record could not be loaded (HTTP ${r.status}).`);
  return (await r.json()) as T;
}

function ring(lat: number, lon: number, mi: number, n = 48): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * 2 * Math.PI;
    pts.push([lon + (mi / (69.172 * Math.cos((lat * Math.PI) / 180))) * Math.sin(a), lat + (mi / 69) * Math.cos(a)]);
  }
  return pts;
}

const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const fmtDate = (d: string) => dateFmt.format(new Date(`${d}T12:00:00Z`));
const inches = (s: number) => `${s.toFixed(2).replace(/0$/, '')} inch${s === 1 ? '' : 'es'}`;
const item = (h: HailReport) => `${inches(h.sizeIn)} (${hailName(h.sizeIn)}), ${fmtDate(h.date)}, ${h.distanceMi < 1 ? 'within a mile' : `${h.distanceMi.toFixed(0)} miles away`}`;

export default function HailHistoryPage() {
  usePageTitle('Hail history near me: hail reports since 1955');
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [sp, setSp] = useSearchParams();
  const rParam = Number(sp.get('r'));
  const radius = (RADII as readonly number[]).includes(rParam) ? rParam : 10;

  const q = usePolled(
    useCallback(
      async (s: AbortSignal) => {
        const index = await getJson<Index>('/data/hail/index.json', s);
        const have = new Set(index.cells);
        const keys = hailCellsNear(place.lat, place.lon, 25).filter((k) => have.has(k));
        const cells = await Promise.all(keys.map(async (key) => ({ key, rows: await getJson<HailRow[]>(`/data/hail/${key}.json`, s) })));
        return { index, cells };
      },
      [place.lat, place.lon],
    ),
    7 * 24 * 3_600_000,
    'hail record',
    `${place.lat},${place.lon}`,
  );
  const list = useMemo(() => (q.data ? hailNear(q.data.cells, place.lat, place.lon, radius) : []), [q.data, place.lat, place.lon, radius]);
  const sum = useMemo(() => (q.data ? summarizeHail(list, q.data.index.first, q.data.index.last) : null), [list, q.data]);
  const maxDecade = sum ? Math.max(1, ...sum.byDecade.map((d) => d.count)) : 1;
  const maxMonth = sum ? Math.max(1, ...sum.byMonth) : 1;

  const areas = useMemo<ShapeFeature[]>(() => {
    const dots = [...list]
      .sort((a, b) => a.sizeIn - b.sizeIn)
      .slice(-3000)
      .map<ShapeFeature>((h) => ({ type: 'Feature', properties: { fill: sizeColor(h.sizeIn) }, geometry: { type: 'Polygon', coordinates: [ring(h.lat, h.lon, 0.25 + h.sizeIn * 0.2, 10)] } }));
    return dots;
  }, [list]);
  const circleLine = useMemo<ShapeFeature[]>(() => [{ type: 'Feature', properties: { stroke: '#c0271a', width: 1.5 }, geometry: { type: 'LineString', coordinates: ring(place.lat, place.lon, radius) } }], [place.lat, place.lon, radius]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Severe storms', to: '/tornado-warnings' }, { label: 'Hail history' }]}
        title="Hail history near you"
        lede="Every hailstorm report NOAA has logged near a place since 1955: the biggest stones, how often hail of each size falls, and when in the year it comes."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <div role="group" aria-label="Search radius" className="mt-6 flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted">Within</span>
        {RADII.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={radius === r}
            onClick={() => setSp((p) => { const n = new URLSearchParams(p); if (r === 10) n.delete('r'); else n.set('r', String(r)); return n; }, { replace: true })}
            className={`rounded-lg border px-3 py-1.5 ${radius === r ? 'border-accent bg-surface font-medium' : 'border-border'}`}
          >
            {r} miles
          </button>
        ))}
      </div>

      {q.loading && !q.data && <LoadingBlock label="Reading the hail record…" />}
      {q.error && !q.data && <ErrorState title="The hail record is unavailable" message={q.error.message} onRetry={q.refresh} />}

      {q.data && sum && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {sum.total === 0 ? `No hail reports within ${radius} miles of ${place.name}` : `${sum.total.toLocaleString('en-US')} hail report${sum.total === 1 ? '' : 's'} within ${radius} miles of ${place.name} since ${q.data.index.first}`}
            </h2>
            {sum.total > 0 && sum.largest[0] ? (
              <p className="mt-2">
                Hail fell on {sum.days.toLocaleString('en-US')} different days. {sum.atLeast1.toLocaleString('en-US')} reports were quarter size (1 inch) or bigger and{' '}
                {sum.atLeast2.toLocaleString('en-US')} were hen egg size (2 inches) or bigger. The largest was {item(sum.largest[0])}.
              </p>
            ) : (
              <p className="mt-2">The record covers the United States from {q.data.index.first} to {q.data.index.last}. Try a wider radius.</p>
            )}
          </section>

          <div className="mt-8">
            <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
              <ShapesMap key={`${place.lat},${place.lon}`} areas={areas} lines={circleLine} fillOpacity={0.75} edgeOpacity={0} center={[place.lon, place.lat]} zoom={radius === 25 ? 8 : radius === 10 ? 9 : 10} ariaLabel={`Map of ${sum.total} hail reports within ${radius} miles of ${place.name}`} className="h-[28rem]" />
            </Suspense>
            <ul className="mt-2 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-sm" aria-label="Map key">
              <li className="flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: SIZE_COLORS[0] }} /> Under 1 inch</li>
              <li className="flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-3 w-3 rounded-full" style={{ background: SIZE_COLORS[1] }} /> 1 to 2 inches</li>
              <li className="flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-3.5 w-3.5 rounded-full" style={{ background: SIZE_COLORS[2] }} /> 2 inches or more</li>
            </ul>
          </div>

          {sum.total > 0 && (
            <>
              <section aria-labelledby="big-heading" className="mt-10">
                <h2 id="big-heading" className="text-2xl">Biggest hail</h2>
                <ol className="mt-3 max-w-3xl list-decimal space-y-1.5 pl-6">{sum.largest.map((h) => <li key={`${h.date}${h.lat}${h.lon}`}>{item(h)}</li>)}</ol>
                <p className="mt-2 text-sm text-muted">One entry per day, the largest report that day.</p>
              </section>
              <div className="mt-10 grid gap-10 lg:grid-cols-2">
                <section aria-labelledby="dec-heading">
                  <h2 id="dec-heading" className="text-2xl">By decade</h2>
                  <ol className="mt-3 list-none space-y-1.5 p-0">
                    {sum.byDecade.map((d) => (
                      <li key={d.decade} className="grid grid-cols-[4.5rem_1fr_3.5rem] items-center gap-2 text-sm">
                        <span>{d.decade}s</span>
                        <span className="h-3 rounded bg-trace" style={{ width: `${(d.count / maxDecade) * 100}%`, minWidth: d.count ? '2px' : 0 }} aria-hidden="true" />
                        <span className="tabular-nums">{d.count}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-2 text-sm text-muted">Far more reports since the 1990s reflects more people reporting and better record keeping, not more hail. Since 2010 the National Weather Service only counts hail 1 inch or larger as severe, so fewer small stones are logged.</p>
                </section>
                <section aria-labelledby="mon-heading">
                  <h2 id="mon-heading" className="text-2xl">By month</h2>
                  <ol className="mt-3 list-none space-y-1.5 p-0">
                    {sum.byMonth.map((c, i) => (
                      <li key={MONTHS[i]} className="grid grid-cols-[4.5rem_1fr_3.5rem] items-center gap-2 text-sm">
                        <span>{MONTHS[i]}</span>
                        <span className="h-3 rounded bg-trace" style={{ width: `${(c / maxMonth) * 100}%`, minWidth: c ? '2px' : 0 }} aria-hidden="true" />
                        <span className="tabular-nums">{c}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              </div>
              <section aria-labelledby="recent-heading" className="mt-10">
                <h2 id="recent-heading" className="text-2xl">Most recent</h2>
                <ul className="mt-3 max-w-3xl list-disc space-y-1.5 pl-5">{list.slice(0, 10).map((h) => <li key={`${h.date}${h.lat}${h.lon}${h.sizeIn}`}>{item(h)}</li>)}</ul>
              </section>
            </>
          )}
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Reading the record</h2>
        <p className="mt-3">
          These are reports of hail reaching the ground, mostly from trained spotters, emergency managers and the public, checked by local National
          Weather Service offices. Hail that falls where nobody lives often goes unreported, and sizes are often estimated by comparing stones with
          coins or balls, which is why many reports sit exactly on those sizes.
        </p>
        <p className="mt-3">
          For today’s storms see <Link to="/tornado-warnings">severe storms and tornado warnings</Link>; for tornadoes in the past, <Link to="/tornado-history">tornado history</Link>.
        </p>
        <p className="mt-4 text-sm text-muted">
          Data: NOAA Storm Prediction Center, Severe Weather Database ({q.data ? `${q.data.index.first} to ${q.data.index.last}` : 'from 1955'}), with exact duplicate reports removed.
        </p>
      </section>
    </div>
  );
}

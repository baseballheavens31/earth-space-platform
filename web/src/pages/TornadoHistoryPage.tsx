import { lazy, Suspense, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import type { ShapeFeature } from '../components/ShapesMap';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { cellsNear, ratingLabel, summarizeTornadoes, tornadoesNear, type Tornado, type TornadoRow } from '../lib/batch12';

const ShapesMap = lazy(() => import('../components/ShapesMap'));

const RADII = [10, 25, 50] as const;
/** EF0 to EF5, light to dark, each readable against both map themes. */
const RATING_COLORS = ['#8fb7d9', '#4f8fc6', '#e3b23c', '#e07b28', '#c0271a', '#6d1a4f'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface Index {
  first: number;
  last: number;
  tornadoes: number;
  cells: string[];
}

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const r = await fetch(url, { signal });
  if (!r.ok) throw new Error(`The tornado record could not be loaded (HTTP ${r.status}).`);
  return (await r.json()) as T;
}

/** A circle as a polygon, for the search radius on the map. */
function circle(lat: number, lon: number, mi: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * 2 * Math.PI;
    pts.push([lon + (mi / (69.172 * Math.cos((lat * Math.PI) / 180))) * Math.sin(a), lat + (mi / 69) * Math.cos(a)]);
  }
  return pts;
}

const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const fmtDate = (d: string) => dateFmt.format(new Date(`${d}T12:00:00Z`));

function line(t: Tornado) {
  return (
    <>
      <span className="font-medium">{ratingLabel(t)}</span>, {fmtDate(t.date)}, {t.state}: {t.lengthMi.toFixed(1)} mile track, {t.widthYd} yards wide, passing {t.distanceMi < 1 ? 'within a mile' : `${t.distanceMi.toFixed(0)} miles away`}
      {t.deaths > 0 ? `; ${t.deaths} ${t.deaths === 1 ? 'death' : 'deaths'}` : ''}
      {t.injuries > 0 ? `; ${t.injuries} injured` : ''}.
    </>
  );
}

export default function TornadoHistoryPage() {
  usePageTitle('Tornado history near me: every tornado since 1950');
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [sp, setSp] = useSearchParams();
  const rParam = Number(sp.get('r'));
  const radius = (RADII as readonly number[]).includes(rParam) ? rParam : 25;

  const q = usePolled(
    useCallback(
      async (s: AbortSignal) => {
        const index = await getJson<Index>('/data/tornadoes/index.json', s);
        const have = new Set(index.cells);
        const want = cellsNear(place.lat, place.lon, 50).filter((c) => have.has(c));
        const parts = await Promise.all(want.map((c) => getJson<TornadoRow[]>(`/data/tornadoes/${c}.json`, s)));
        return { index, rows: parts.flat() };
      },
      [place.lat, place.lon],
    ),
    7 * 24 * 3_600_000,
    'tornado record',
    `${place.lat},${place.lon}`,
  );
  const list = useMemo(() => (q.data ? tornadoesNear(q.data.rows, place.lat, place.lon, radius) : []), [q.data, place.lat, place.lon, radius]);
  const sum = useMemo(() => (q.data ? summarizeTornadoes(list, q.data.index.first, q.data.index.last) : null), [list, q.data]);
  const maxDecade = sum ? Math.max(1, ...sum.byDecade.map((d) => d.count)) : 1;
  const maxMonth = sum ? Math.max(1, ...sum.byMonth) : 1;

  const lines = useMemo<ShapeFeature[]>(
    () =>
      [...list]
        .sort((a, b) => (a.mag ?? -1) - (b.mag ?? -1))
        .map((t) => ({
          type: 'Feature',
          properties: { stroke: t.mag === null ? '#8a8f9c' : RATING_COLORS[Math.min(5, t.mag)]!, width: 1.5 + (t.mag ?? 0) },
          geometry: { type: 'LineString', coordinates: t.start[0] === t.end[0] && t.start[1] === t.end[1] ? [[t.start[1], t.start[0]], [t.start[1] + 0.003, t.start[0] + 0.003]] : [[t.start[1], t.start[0]], [t.end[1], t.end[0]]] },
        })),
    [list],
  );
  const areas = useMemo<ShapeFeature[]>(() => [{ type: 'Feature', properties: { fill: 'transparent', stroke: '#c0271a', width: 1 }, geometry: { type: 'Polygon', coordinates: [circle(place.lat, place.lon, radius)] } }], [place.lat, place.lon, radius]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Severe storms', to: '/tornado-warnings' }, { label: 'Tornado history' }]}
        title="Tornado history near you"
        lede="Every tornado NOAA has recorded passing near a place since 1950: how strong, how long the track was, and when in the year they happen."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <div role="group" aria-label="Search radius" className="mt-6 flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted">Within</span>
        {RADII.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={radius === r}
            onClick={() => setSp((p) => { const n = new URLSearchParams(p); if (r === 25) n.delete('r'); else n.set('r', String(r)); return n; }, { replace: true })}
            className={`rounded-lg border px-3 py-1.5 ${radius === r ? 'border-accent bg-surface font-medium' : 'border-border'}`}
          >
            {r} miles
          </button>
        ))}
      </div>

      {q.loading && !q.data && <LoadingBlock label="Reading the tornado record…" />}
      {q.error && !q.data && <ErrorState title="The tornado record is unavailable" message={q.error.message} onRetry={q.refresh} />}

      {q.data && sum && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {sum.total === 0 ? `No recorded tornadoes within ${radius} miles of ${place.name}` : `${sum.total.toLocaleString('en-US')} tornado${sum.total === 1 ? '' : 'es'} within ${radius} miles of ${place.name} since ${q.data.index.first}`}
            </h2>
            {sum.total > 0 ? (
              <p className="mt-2">
                About {(sum.total / (q.data.index.last - q.data.index.first + 1)).toFixed(1)} a year.
                {` ${sum.byRating[4]! + sum.byRating[5]!} were rated F4/EF4 or stronger.`}
                {sum.deaths > 0 ? ` Together they killed ${sum.deaths.toLocaleString('en-US')} ${sum.deaths === 1 ? 'person' : 'people'} and injured ${sum.injuries.toLocaleString('en-US')}.` : sum.injuries > 0 ? ` They injured ${sum.injuries.toLocaleString('en-US')} people; none caused a recorded death.` : ''}
                {sum.busiestYear && sum.busiestYear.count > 1 ? ` The busiest year was ${sum.busiestYear.year}, with ${sum.busiestYear.count}.` : ''}
              </p>
            ) : (
              <p className="mt-2">The record covers the United States from {q.data.index.first} to {q.data.index.last}. Try a wider radius.</p>
            )}
          </section>

          <div className="mt-8">
            <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
              <ShapesMap key={`${place.lat},${place.lon}`} areas={areas} lines={lines} fillOpacity={0} edgeOpacity={0.9} center={[place.lon, place.lat]} zoom={radius === 50 ? 7 : radius === 25 ? 8 : 9} ariaLabel={`Map of ${sum.total} tornado tracks within ${radius} miles of ${place.name}`} className="h-[28rem]" />
            </Suspense>
            <ul className="mt-2 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-sm" aria-label="Map key">
              {RATING_COLORS.map((c, i) => (
                <li key={c} className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="inline-block h-1.5 w-5 rounded" style={{ background: c }} /> (E)F{i}: {sum.byRating[i]}
                </li>
              ))}
              {sum.unrated > 0 && <li>Unrated: {sum.unrated}</li>}
            </ul>
          </div>

          {sum.total > 0 && (
            <div className="mt-10 grid gap-10 lg:grid-cols-2">
              <section aria-labelledby="dec-heading">
                <h2 id="dec-heading" className="text-2xl">By decade</h2>
                <ol className="mt-3 list-none space-y-1.5 p-0">
                  {sum.byDecade.map((d) => (
                    <li key={d.decade} className="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-2 text-sm">
                      <span>{d.decade}s</span>
                      <span className="h-3 rounded bg-trace" style={{ width: `${(d.count / maxDecade) * 100}%`, minWidth: d.count ? '2px' : 0 }} aria-hidden="true" />
                      <span className="tabular-nums">{d.count}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-2 text-sm text-muted">More tornadoes since the 1990s mostly reflects better detection (Doppler radar, storm spotters), especially of weak ones, rather than more storms.</p>
              </section>
              <section aria-labelledby="mon-heading">
                <h2 id="mon-heading" className="text-2xl">By month</h2>
                <ol className="mt-3 list-none space-y-1.5 p-0">
                  {sum.byMonth.map((c, i) => (
                    <li key={MONTHS[i]} className="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-2 text-sm">
                      <span>{MONTHS[i]}</span>
                      <span className="h-3 rounded bg-trace" style={{ width: `${(c / maxMonth) * 100}%`, minWidth: c ? '2px' : 0 }} aria-hidden="true" />
                      <span className="tabular-nums">{c}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          )}

          {sum.strongest.length > 0 && (
            <section aria-labelledby="str-heading" className="mt-10">
              <h2 id="str-heading" className="text-2xl">Strongest</h2>
              <ul className="mt-3 max-w-4xl list-disc space-y-1.5 pl-5">{sum.strongest.map((t) => <li key={`${t.date}${t.start}`}>{line(t)}</li>)}</ul>
            </section>
          )}
          {sum.deadliest.length > 0 && (
            <section aria-labelledby="dead-heading" className="mt-10">
              <h2 id="dead-heading" className="text-2xl">Deadliest</h2>
              <ul className="mt-3 max-w-4xl list-disc space-y-1.5 pl-5">{sum.deadliest.map((t) => <li key={`${t.date}${t.start}`}>{line(t)}</li>)}</ul>
            </section>
          )}
          {list.length > 0 && (
            <section aria-labelledby="recent-heading" className="mt-10">
              <h2 id="recent-heading" className="text-2xl">Most recent</h2>
              <ul className="mt-3 max-w-4xl list-disc space-y-1.5 pl-5">{list.slice(0, 10).map((t) => <li key={`${t.date}${t.start}`}>{line(t)}</li>)}</ul>
            </section>
          )}
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Reading the record</h2>
        <p className="mt-3">
          Tornadoes are rated by the damage they leave. The Fujita (F) scale was used until 1 February 2007, then the Enhanced Fujita (EF) scale, which ties
          ratings to damage to particular kinds of buildings and trees. A tornado over open fields can be strong yet rated low because it hit little.
          Tracks here are drawn as straight lines from where each tornado touched down to where it lifted; real paths bend.
        </p>
        <p className="mt-3">
          For today’s risk, see <Link to="/tornado-warnings">severe storms and tornado warnings</Link>.
        </p>
        <p className="mt-4 text-sm text-muted">
          Data: NOAA Storm Prediction Center, Severe Weather Database ({q.data ? `${q.data.index.first} to ${q.data.index.last}` : 'from 1950'}), one entry per tornado. Newer tornadoes are added when NOAA finalizes each year, usually in the spring.
        </p>
      </section>
    </div>
  );
}

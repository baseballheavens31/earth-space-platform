import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { EmptyState, ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { callRpc } from '../lib/cache';
import { byMonthIso, oddsWords, yearsWithEvent } from '../lib/stormRecord';
import seasonData from '../data/hurricane-seasons.json';

/** Last season in the HURDAT2 copy (the record gains a season each spring). */
const RECORD_END = Math.max(...Object.values(seasonData.basins).map((rows) => Number(rows[rows.length - 1]![0])));
/** Satellite era: from here on, storms at sea are rarely missed, so yearly odds start here. */
const ODDS_FROM = 1966;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FILTERS = [
  { min: 0, label: 'All storms' },
  { min: 1, label: 'Hurricanes' },
  { min: 3, label: 'Major hurricanes' },
] as const;

export interface PastStorm {
  id: string;
  name: string;
  year: number;
  basin: 'AL' | 'EP';
  max_wind_kt: number | null;
  closest_km: number;
  wind_at_closest_kt: number | null;
  closest_at: string;
  status: string;
}

/** Saffir-Simpson category from sustained wind in knots; 0 = tropical storm, -1 = weaker. */
export function category(kt: number | null | undefined): number {
  if (kt == null) return -1;
  if (kt >= 137) return 5;
  if (kt >= 113) return 4;
  if (kt >= 96) return 3;
  if (kt >= 83) return 2;
  if (kt >= 64) return 1;
  if (kt >= 34) return 0;
  return -1;
}
const CAT_LABEL = ['Tropical storm', 'Category 1', 'Category 2', 'Category 3', 'Category 4', 'Category 5'];
const CAT_COLOR = ['#5aa9e6', '#f2c40f', '#f28c28', '#e4572e', '#c81d25', '#7b2d8b'];
const label = (c: number) => (c < 0 ? 'Depression or post-tropical' : CAT_LABEL[c]!);
/** Strength at closest approach from the record's status: hurricane category, 0 tropical/subtropical storm, -1 weaker or post-tropical. */
export function strengthAt(x: Pick<PastStorm, 'status' | 'wind_at_closest_kt'>): number {
  if (x.status === 'HU') return Math.max(1, category(x.wind_at_closest_kt));
  if (x.status === 'TS' || x.status === 'SS') return 0;
  return -1;
}
const mph = (kt: number | null) => (kt == null ? '—' : `${Math.round(kt * 1.15078)} mph`);
const RADII = [
  { km: 80, label: '50 miles' },
  { km: 160, label: '100 miles' },
  { km: 320, label: '200 miles' },
];

export default function HurricaneHistoryPage() {
  usePageTitle('Hurricane history near you');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [km, setKm] = useState(160);
  const [showAll, setShowAll] = useState(false);
  const [minCat, setMinCat] = useState(0);

  const storms = usePolled(
    useCallback((signal: AbortSignal) => callRpc<PastStorm[]>('hurricanes_near', { p_lat: place.lat, p_lon: place.lon, p_km: km }, signal), [place.lat, place.lon, km]),
    24 * 3_600_000,
    'hurricane history',
    `${place.lat},${place.lon},${km}`,
  );

  const s = useMemo(() => {
    const all = (storms.data ?? []).filter((x) => strengthAt(x) >= 0);
    const hurricanes = all.filter((x) => strengthAt(x) >= 1);
    const major = all.filter((x) => strengthAt(x) >= 3);
    const byCat = [0, 1, 2, 3, 4, 5].map((c) => all.filter((x) => strengthAt(x) === c).length);
    const decades: { d: number; n: number; h: number }[] = [];
    for (let d = 1850; d <= now.getUTCFullYear(); d += 10) {
      const inD = all.filter((x) => x.year >= d && x.year < d + 10);
      decades.push({ d, n: inD.length, h: inD.filter((x) => strengthAt(x) >= 1).length });
    }
    const strongest = [...all].sort((a, b) => (b.wind_at_closest_kt ?? 0) - (a.wind_at_closest_kt ?? 0))[0];
    const lastHurricane = hurricanes[0];
    const recent = all.filter((x) => x.year >= 1991);
    const yearsSince = (x?: PastStorm) => (x ? now.getUTCFullYear() - x.year : null);
    const end = Math.max(RECORD_END, ...all.map((x) => x.year));
    const yrs = (l: PastStorm[]) => yearsWithEvent(l.map((x) => x.year), ODDS_FROM, end);
    const odds = [
      { label: 'A tropical storm or hurricane', ...yrs(all) },
      { label: 'A hurricane', ...yrs(hurricanes) },
      { label: 'A major hurricane (category 3+)', ...yrs(major) },
    ];
    const byMonth = byMonthIso(all.map((x) => x.closest_at));
    return { all, hurricanes, major, byCat, decades, strongest, lastHurricane, recent, yearsSince, odds, byMonth, end };
  }, [storms.data, now]);

  const date = (iso: string) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));
  const maxDecade = Math.max(1, ...s.decades.map((d) => d.n));
  const radius = RADII.find((r) => r.km === km)!.label;
  const filtered = minCat === 0 ? s.all : s.all.filter((x) => strengthAt(x) >= minCat);
  const list = showAll ? filtered : filtered.slice(0, 25);
  const maxMonth = Math.max(1, ...s.byMonth);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Hurricanes', to: '/hurricane-tracker' }, { label: 'Hurricane history' }]}
        title="Hurricane history near you"
        lede="Every tropical storm and hurricane whose centre passed near your place, from NOAA’s best-track records of the Atlantic since 1851 and the eastern Pacific since 1949."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <fieldset className="mt-6 flex flex-wrap items-center gap-2">
        <legend className="mb-2 text-sm text-muted">Count storms whose centre came within</legend>
        {RADII.map((r) => (
          <button
            key={r.km}
            type="button"
            aria-pressed={km === r.km}
            onClick={() => setKm(r.km)}
            className={`rounded-full border px-4 py-1.5 text-sm ${km === r.km ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
          >
            {r.label}
          </button>
        ))}
      </fieldset>

      {storms.loading && !storms.data && <LoadingBlock label="Searching 175 years of storm tracks…" />}
      {storms.error && !storms.data && <ErrorState title="Storm history is unavailable" message={storms.error.message} onRetry={storms.refresh} />}

      {storms.data && s.all.length === 0 && (
        <div className="mt-8">
          <EmptyState
            title={`No tropical storms or hurricanes on record within ${radius} of ${place.name}`}
          >
            These records cover the Atlantic (since 1851) and the eastern Pacific (since 1949). Typhoons in the western Pacific and cyclones in the Indian Ocean and
            southern hemisphere aren’t included yet.
          </EmptyState>
        </div>
      )}

      {s.all.length > 0 && (
        <>
          <dl className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-3">
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Tropical storms and hurricanes within {radius}</dt>
              <dd className="mt-1 font-display text-3xl">{s.all.length}</dd>
              <dd className="text-sm text-muted">
                {s.recent.length} from 1991 to {s.end}, about {(s.recent.length / Math.max(1, s.end - 1990)).toFixed(1)} a year
              </dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">At hurricane strength when closest</dt>
              <dd className="mt-1 font-display text-3xl">{s.hurricanes.length}</dd>
              <dd className="text-sm text-muted">{s.major.length} major (category 3 or more)</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Most recent hurricane</dt>
              <dd className="mt-1 font-display text-3xl">{s.lastHurricane ? `${s.lastHurricane.name === 'Unnamed' ? 'Unnamed' : s.lastHurricane.name}, ${s.lastHurricane.year}` : 'None'}</dd>
              {s.lastHurricane && (
                <dd className="text-sm text-muted">
                  {s.yearsSince(s.lastHurricane) === 0 ? 'This year' : `${s.yearsSince(s.lastHurricane)} years ago`}, {label(strengthAt(s.lastHurricane))}
                </dd>
              )}
            </div>
          </dl>

          {s.strongest && (
            <p className="mt-6 max-w-prose">
              The strongest on record this close was <strong>{s.strongest.name === 'Unnamed' ? `an unnamed storm in ${s.strongest.year}` : `${s.strongest.name} (${s.strongest.year})`}</strong>, with
              winds of about {mph(s.strongest.wind_at_closest_kt)} when its centre passed {Math.round(s.strongest.closest_km * 0.621)} miles away on{' '}
              {date(s.strongest.closest_at)}.
            </p>
          )}

          <section aria-labelledby="odds-heading" className="mt-12">
            <h2 id="odds-heading" className="font-display text-2xl">
              How often in a given year
            </h2>
            <p className="mt-2 max-w-prose text-sm text-muted">
              Share of the {s.end - ODDS_FROM + 1} seasons from {ODDS_FROM} (when weather satellites began to watch every storm) to {s.end} with at least one storm
              this close.
            </p>
            <ul className="mt-4 max-w-2xl list-none space-y-2 p-0">
              {s.odds.map((o) => (
                <li key={o.label} className="border-t border-border pt-2">
                  <span className="font-medium">{o.label}</span> within {radius}: {o.years} of {o.of} years, {oddsWords(o.share)}.
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="cat-heading" className="mt-12">
            <h2 id="cat-heading" className="font-display text-2xl">
              How strong they were when closest
            </h2>
            <ul className="mt-4 space-y-2">
              {s.byCat.map((n, c) => (
                <li key={c} className="grid grid-cols-[8.5rem_1fr_2.5rem] items-center gap-3 text-sm">
                  <span>{CAT_LABEL[c]}</span>
                  <span className="h-4 rounded-sm bg-surface" aria-hidden="true">
                    <span className="block h-4 rounded-sm" style={{ width: `${(n / Math.max(1, ...s.byCat)) * 100}%`, background: CAT_COLOR[c] }} />
                  </span>
                  <span className="text-right tabular-nums">{n}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="decade-heading" className="mt-12">
            <h2 id="decade-heading" className="font-display text-2xl">
              By decade
            </h2>
            <p className="mt-2 max-w-prose text-sm text-muted">
              Bars show all tropical storms and hurricanes; the darker part is hurricanes. Before weather satellites (about 1966), storms that stayed at sea were
              sometimes missed, so early decades may be undercounted.
            </p>
            <div
              className="mt-4 flex h-40 items-end gap-1 overflow-x-auto"
              role="img"
              tabIndex={0}
              aria-label={`Storms per decade near ${place.name}: ${s.decades.filter((d) => d.n).map((d) => `${d.d}s ${d.n}`).join(', ')}`}
            >
              {s.decades.map((d) => (
                <div key={d.d} className="flex h-full min-w-[1.6rem] flex-1 flex-col items-center justify-end" title={`${d.d}s: ${d.n} storms, ${d.h} hurricanes`}>
                  <div className="flex w-full flex-1 flex-col justify-end">
                    <div className="w-full rounded-t-sm bg-[#5aa9e6]/50" style={{ height: `${((d.n - d.h) / maxDecade) * 100}%` }} />
                    <div className="w-full bg-[#e4572e]" style={{ height: `${(d.h / maxDecade) * 100}%` }} />
                  </div>
                  <span className="mt-1 text-[0.65rem] text-muted">{d.d % 100 === 0 || d.d === 1850 ? d.d : `${String(d.d).slice(2)}s`}</span>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="month-heading" className="mt-12">
            <h2 id="month-heading" className="font-display text-2xl">
              When in the year
            </h2>
            <p className="mt-2 max-w-prose text-sm text-muted">The month each storm came closest. The Atlantic season officially runs from 1 June to 30 November, the eastern Pacific from 15 May.</p>
            <ol className="mt-4 max-w-2xl list-none space-y-1.5 p-0">
              {s.byMonth.map((n, i) => (
                <li key={MONTHS[i]} className="grid grid-cols-[3rem_1fr_2.5rem] items-center gap-2 text-sm">
                  <span>{MONTHS[i]}</span>
                  <span className="h-3 rounded bg-[#5aa9e6]" style={{ width: `${(n / maxMonth) * 100}%`, minWidth: n ? '2px' : 0 }} aria-hidden="true" />
                  <span className="text-right tabular-nums">{n}</span>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="list-heading" className="mt-12">
            <h2 id="list-heading" className="font-display text-2xl">
              Every storm, newest first
            </h2>
            <div role="group" aria-label="Show" className="mt-3 flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f.min}
                  type="button"
                  aria-pressed={minCat === f.min}
                  onClick={() => { setMinCat(f.min); setShowAll(false); }}
                  className={`rounded-full border px-4 py-1.5 text-sm ${minCat === f.min ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm" aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'storm' : 'storms'}{filtered.length > 25 && !showAll ? ', showing the 25 most recent' : ''}.
            </p>
            <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Storm table, scrolls sideways">
              <table className="w-full min-w-[34rem] text-left text-sm">
                <thead className="text-muted">
                  <tr className="border-b border-border">
                    <th className="py-2 pr-3 font-normal">Storm</th>
                    <th className="py-2 pr-3 font-normal">Closest</th>
                    <th className="py-2 pr-3 font-normal">Distance</th>
                    <th className="py-2 pr-3 font-normal">Strength there</th>
                    <th className="py-2 font-normal">Peak anywhere</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((x) => {
                    const c = strengthAt(x);
                    return (
                      <tr key={x.id} className="border-b border-border/60">
                        <td className="py-2 pr-3">
                          {x.name === 'Unnamed' ? 'Unnamed' : x.name}{' '}
                          <Link to={`/hurricane-seasons?${x.basin === 'EP' ? 'basin=EP&' : ''}year=${x.year}`} className="underline" aria-label={`The ${x.year} ${x.basin === 'EP' ? 'eastern Pacific' : 'Atlantic'} season`}>
                            {x.year}
                          </Link>
                        </td>
                        <td className="py-2 pr-3">{date(x.closest_at)}</td>
                        <td className="py-2 pr-3 tabular-nums">{Math.round(x.closest_km * 0.621)} mi</td>
                        <td className="py-2 pr-3">
                          <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: c >= 0 ? CAT_COLOR[c] : '#8a94a6' }} aria-hidden="true" />
                          {label(c)}, {mph(x.wind_at_closest_kt)}
                        </td>
                        <td className="py-2">{label(category(x.max_wind_kt))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filtered.length > 25 && (
              <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-4 rounded-full border border-border px-4 py-1.5 text-sm hover:border-accent">
                {showAll ? 'Show the 25 most recent' : `Show all ${filtered.length}`}
              </button>
            )}
          </section>
        </>
      )}

      <section aria-labelledby="about-heading" className="mt-14 max-w-prose">
        <h2 id="about-heading" className="font-display text-2xl">
          About these records
        </h2>
        <p className="mt-3">
          This uses HURDAT2, the National Hurricane Center’s reanalysed “best track” of each storm: its centre position and strongest sustained wind every six
          hours. A storm counts if its centre came within the distance you choose while it was still a tropical storm or hurricane; strength is the wind at the closest recorded point. Storms that had already become post-tropical or weakened to a depression aren’t counted. Damaging winds and rain can
          reach well beyond the centre, so a storm that passed 100 miles away may still have hit hard, and one that passed close may have been weakening.
        </p>
        <p className="mt-3">
          The archive runs through {s.end} and is updated each spring with the previous season, so storms of {s.end + 1} appear here after NOAA’s spring update. For storms happening now, see the <Link to="/hurricane-tracker">live hurricane tracker</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Source: NOAA National Hurricane Center, HURDAT2 (public domain).</p>
      </section>
    </div>
  );
}

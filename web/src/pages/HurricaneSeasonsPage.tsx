import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import data from '../data/hurricane-seasons.json';
import { atlanticSeasonType, saffirSimpson, seasonAverage, seasonRank, seasonsFrom, type Season } from '../lib/batch12';
import { sortSeasons, type SeasonKey } from '../lib/stormRecord';

const BASINS = { AL: 'Atlantic', EP: 'Eastern Pacific' } as const;
type Basin = keyof typeof BASINS;
/** Counts before satellites (1966) miss storms far out at sea, so rankings start then. */
const RANK_SINCE = 1966;

const COLUMNS: [SeasonKey, string][] = [
  ['year', 'Season'],
  ['named', 'Named storms'],
  ['hurricanes', 'Hurricanes'],
  ['majors', 'Major'],
  ['ace', 'Energy (ACE)'],
  ['strongestKt', 'Strongest storm'],
];
const TABLE_ROWS = 25;
const mphOf = (kt: number) => Math.round((kt * 1.15078) / 5) * 5;

function vs(v: number, avg: number) {
  const d = v - avg;
  if (Math.abs(d) < 0.5) return 'about average';
  return `${Math.abs(d).toFixed(Math.abs(d) < 10 ? 1 : 0)} ${d > 0 ? 'above' : 'below'} average`;
}

export default function HurricaneSeasonsPage() {
  usePageTitle('Hurricane seasons compared: any season vs the average');
  const [sp, setSp] = useSearchParams();
  const basin: Basin = sp.get('basin') === 'EP' ? 'EP' : 'AL';
  const seasons = useMemo(() => seasonsFrom((data.basins as Record<Basin, (number | string | null)[][]>)[basin]), [basin]);
  const last = seasons[seasons.length - 1]!;
  const yParam = Number(sp.get('year'));
  const pick: Season = seasons.find((s) => s.year === yParam) ?? last;
  const avg = useMemo(() => seasonAverage(seasons), [seasons]);
  const recent = seasons.filter((s) => s.year >= last.year - 19).reverse();
  const maxAce = Math.max(...recent.map((s) => s.ace), avg.ace);
  const ranks = (['named', 'hurricanes', 'majors', 'ace'] as const).map((k) => [k, seasonRank(seasons, pick.year, k, RANK_SINCE)] as const);
  const cParam = Number(sp.get('vs'));
  const other: Season | null = seasons.find((s) => s.year === cParam && s.year !== pick.year) ?? null;
  const [sortKey, setSortKey] = useState<SeasonKey>('ace');
  const [modernOnly, setModernOnly] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const table = useMemo(() => sortSeasons(modernOnly ? seasons.filter((s) => s.year >= RANK_SINCE) : seasons, sortKey), [seasons, sortKey, modernOnly]);
  // The season after the last one in the record: under way (from the basin's start date) or over (after 30 November) but not yet reviewed.
  const nowMs = useNow(24 * 3_600_000);
  const nextYear = last.year + 1;
  const today = new Date(nowMs);
  const pending =
    today.getUTCFullYear() > nextYear ? 'late' : today.getUTCFullYear() < nextYear ? null : today.getUTCMonth() === 11 ? 'over' : today >= new Date(Date.UTC(nextYear, basin === 'EP' ? 4 : 5, basin === 'EP' ? 15 : 1)) ? 'on' : null;
  const record = (k: 'named' | 'ace') => seasons.filter((s) => s.year >= RANK_SINCE).reduce((a, b) => (b[k] > a[k] ? b : a));

  const set = (patch: Record<string, string | null>) =>
    setSp((p) => {
      const n = new URLSearchParams(p);
      for (const [k, v] of Object.entries(patch)) (v === null ? n.delete(k) : n.set(k, v));
      return n;
    }, { replace: true });

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Hurricanes', to: '/hurricane-tracker' }, { label: 'Seasons compared' }]}
        title="Hurricane seasons compared"
        lede="How any hurricane season stacks up against the 1991 to 2020 average: named storms, hurricanes, major hurricanes and total storm energy, from NOAA’s official best-track records."
      />

      <div className="mt-6 flex flex-wrap items-end gap-4">
        <div role="group" aria-label="Ocean" className="flex flex-wrap gap-2">
          {(Object.keys(BASINS) as Basin[]).map((b) => (
            <button key={b} type="button" aria-pressed={basin === b} onClick={() => set({ basin: b === 'AL' ? null : b, year: null, vs: null })} className={`rounded-lg border px-3 py-1.5 ${basin === b ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
              {BASINS[b]}
            </button>
          ))}
        </div>
        <div>
          <label htmlFor="season-pick" className="block text-sm font-medium">Season</label>
          <select id="season-pick" value={pick.year} onChange={(e) => set({ year: Number(e.target.value) === last.year ? null : e.target.value })} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
            {[...seasons].reverse().map((s) => <option key={s.year} value={s.year}>{s.year}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="season-vs" className="block text-sm font-medium">Compare with</label>
          <select id="season-vs" value={other ? other.year : ''} onChange={(e) => set({ vs: e.target.value || null })} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
            <option value="">The 1991–2020 average only</option>
            {[...seasons].reverse().filter((s) => s.year !== pick.year).map((s) => <option key={s.year} value={s.year}>{s.year}</option>)}
          </select>
        </div>
      </div>

      {pending && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4 text-sm">
          {pending === 'on'
            ? `The ${nextYear} season is under way. It joins this record after the season, once NOAA has reviewed every storm; for storms now, see `
            : pending === 'over'
              ? `The ${nextYear} season ended on 30 November. NOAA adds a season to this record after reviewing every storm, usually in the spring, so ${nextYear} is not here yet. Until then, see the latest storms on `
              : `NOAA has not yet added the ${nextYear} season to its best-track record. For storms now, see `}
          <Link to="/hurricane-tracker">the hurricane tracker</Link>.
        </p>
      )}

      <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="sum-heading" className="text-2xl">
          The {pick.year} {BASINS[basin]} season{basin === 'AL' ? `: ${atlanticSeasonType(pick.ace)}` : ''}
        </h2>
        <p className="mt-2">
          {pick.named} named storms ({vs(pick.named, avg.named)}), {pick.hurricanes} hurricanes ({vs(pick.hurricanes, avg.hurricanes)}) and {pick.majors} major hurricanes
          ({vs(pick.majors, avg.majors)}). Total storm energy (ACE) was {pick.ace.toFixed(0)}, {Math.round((pick.ace / avg.ace) * 100)}% of average.
          {pick.strongest && pick.strongestKt ? ` The strongest storm was ${pick.strongest === 'Unnamed' ? 'an unnamed storm' : pick.strongest}, peaking at ${Math.round(pick.strongestKt * 1.15078 / 5) * 5} mph (${saffirSimpson(pick.strongestKt)}).` : ''}
        </p>
        {pick.year >= RANK_SINCE && (
          <p className="mt-2 text-sm">
            Rank since {RANK_SINCE}: {ranks.map(([k, r]) => (r ? `${{ named: 'named storms', hurricanes: 'hurricanes', majors: 'major hurricanes', ace: 'energy' }[k]} ${r.rank === 1 ? 'highest' : `#${r.rank}`}` : '')).filter(Boolean).join(', ')} of {ranks[0]![1]?.of} seasons.
          </p>
        )}
        {pick.year < RANK_SINCE && <p className="mt-2 text-sm text-muted">Before weather satellites, storms that stayed far out at sea were often missed, so early counts are too low.</p>}
      </section>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(
          [
            ['Named storms', pick.named, avg.named],
            ['Hurricanes', pick.hurricanes, avg.hurricanes],
            ['Major hurricanes', pick.majors, avg.majors],
            ['Storm energy (ACE)', pick.ace, avg.ace],
          ] as [string, number, number][]
        ).map(([label, v, a]) => (
          <div key={label} className="rounded-2xl border border-border bg-surface px-5 py-4">
            <h3 className="text-sm text-muted">{label}</h3>
            <p className="mt-1 font-display text-3xl tabular-nums">{label.startsWith('Storm') ? v.toFixed(0) : v}</p>
            <p className="text-sm">Average {label.startsWith('Storm') ? a.toFixed(0) : a.toFixed(1)}</p>
            {other && (
              <p className="text-sm">
                {other.year}: {label.startsWith('Storm') ? other.ace.toFixed(0) : { 'Named storms': other.named, Hurricanes: other.hurricanes, 'Major hurricanes': other.majors }[label]}
              </p>
            )}
          </div>
        ))}
      </div>
      {other && (
        <p className="mt-4 max-w-prose" aria-live="polite">
          Against {other.year}: {pick.year} had {pick.named - other.named === 0 ? 'the same number of' : `${Math.abs(pick.named - other.named)} ${pick.named > other.named ? 'more' : 'fewer'}`} named storms,{' '}
          {pick.hurricanes - other.hurricanes === 0 ? 'the same number of' : `${Math.abs(pick.hurricanes - other.hurricanes)} ${pick.hurricanes > other.hurricanes ? 'more' : 'fewer'}`} hurricanes and{' '}
          {other.ace > 0 ? `${Math.round((pick.ace / other.ace) * 100)}% of its storm energy` : 'more storm energy'}.
          {other.strongest && other.strongestKt ? ` Its strongest storm was ${other.strongest === 'Unnamed' ? 'unnamed' : other.strongest}, at about ${mphOf(other.strongestKt)} mph.` : ''}
        </p>
      )}

      <section aria-labelledby="recent-heading" className="mt-10">
        <h2 id="recent-heading" className="text-2xl">The last 20 seasons by storm energy</h2>
        <ol className="mt-3 max-w-3xl list-none space-y-1.5 p-0">
          {recent.map((s) => (
            <li key={s.year} className="grid grid-cols-[3.5rem_1fr_8.5rem] items-center gap-2 text-sm">
              <button type="button" onClick={() => set({ year: s.year === last.year ? null : String(s.year) })} className={`text-left underline-offset-2 hover:underline ${s.year === pick.year ? 'font-semibold' : ''}`} aria-label={`Show the ${s.year} season`}>
                {s.year}
              </button>
              <span className="relative h-3">
                <span className={`absolute inset-y-0 left-0 rounded ${s.year === pick.year ? 'bg-accent' : 'bg-trace'}`} style={{ width: `${(s.ace / maxAce) * 100}%` }} aria-hidden="true" />
                <span className="absolute inset-y-[-3px] w-0.5 bg-text" style={{ left: `${(avg.ace / maxAce) * 100}%` }} aria-hidden="true" />
              </span>
              <span className="tabular-nums">{s.ace.toFixed(0)} ACE, {s.named}/{s.hurricanes}/{s.majors}</span>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-sm text-muted">The thin line marks the 1991–2020 average. Counts are named storms / hurricanes / major hurricanes.</p>
      </section>

      <section aria-labelledby="all-heading" className="mt-12">
        <h2 id="all-heading" className="text-2xl">Every {BASINS[basin]} season, ranked</h2>
        <p className="mt-2 max-w-prose text-sm text-muted">Pick a column heading to rank by it. Pick a year to see that season above.</p>
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={modernOnly} onChange={(e) => { setModernOnly(e.target.checked); setShowAll(false); }} />
          Only seasons since {RANK_SINCE} (counts before satellites are too low)
        </label>
        <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Season table, scrolls sideways">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <caption className="sr-only">
              {BASINS[basin]} hurricane seasons ranked by {COLUMNS.find(([k]) => k === sortKey)![1].toLowerCase()}
            </caption>
            <thead className="text-muted">
              <tr className="border-b border-border">
                <th scope="col" className="py-2 pr-3 font-normal">Rank</th>
                {COLUMNS.map(([k, l]) => (
                  <th key={k} scope="col" aria-sort={sortKey === k ? 'descending' : undefined} className={`py-2 pr-3 font-normal ${k === 'year' || k === 'strongestKt' ? '' : 'text-right'}`}>
                    <button type="button" onClick={() => { setSortKey(k); setShowAll(false); }} className={`underline-offset-2 hover:underline ${sortKey === k ? 'font-semibold text-text' : ''}`}>
                      {l}{sortKey === k ? ' ↓' : ''}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(showAll ? table : table.slice(0, TABLE_ROWS)).map((s, i) => (
                <tr key={s.year} className={`border-b border-border/60 ${s.year === pick.year ? 'bg-surface font-semibold' : ''}`}>
                  <td className="py-2 pr-3 tabular-nums">{i + 1}</td>
                  <td className="py-2 pr-3">
                    <button type="button" onClick={() => { set({ year: s.year === last.year ? null : String(s.year) }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="underline underline-offset-2" aria-label={`Show the ${s.year} season`}>
                      {s.year}
                    </button>
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums">{s.named}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{s.hurricanes}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{s.majors}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{s.ace.toFixed(0)}</td>
                  <td className="py-2 pr-3">{s.strongest && s.strongestKt ? `${s.strongest}, ${mphOf(s.strongestKt)} mph` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {table.length > TABLE_ROWS && (
          <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-3 rounded-lg border border-border px-4 py-2 hover:border-accent">
            {showAll ? `Show the top ${TABLE_ROWS}` : `Show all ${table.length} seasons`}
          </button>
        )}
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About these numbers</h2>
        <p className="mt-3">
          Storm energy, or Accumulated Cyclone Energy (ACE), adds up each storm’s wind speed squared every six hours, so long-lived, strong hurricanes count
          for far more than brief weak storms. NOAA uses it to call Atlantic seasons above, near or below normal. Records since {RANK_SINCE}:{' '}
          {record('named').year} had the most named storms ({record('named').named}) and {record('ace').year} the most energy ({record('ace').ace.toFixed(0)}).
        </p>
        <p className="mt-3">
          The record runs through {last.year}. NOAA adds each season to its best-track database (HURDAT2) after storm-by-storm reviews, usually in the
          spring, and those reviews sometimes change a storm’s peak wind from what was announced at the time. For storms happening now see{' '}
          <Link to="/hurricane-tracker">hurricanes and tropical storms</Link>; for storms that hit a place, <Link to="/hurricane-history">hurricane history</Link>.
        </p>
        <p className="mt-4 text-sm text-muted">
          Data: NOAA National Hurricane Center, HURDAT2 Atlantic and Northeast Pacific best tracks. Named storms reached 34 knots (39 mph) as a tropical or
          subtropical storm; hurricanes reached 64 knots (74 mph); major hurricanes 96 knots (111 mph), Category 3 or higher. Season types: NOAA Climate
          Prediction Center definitions (Atlantic only).
        </p>
      </section>
    </div>
  );
}

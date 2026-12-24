import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { localSolarEclipses, lunarEclipseView, upcomingLunarEclipses } from '@esi/core/eclipses';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';

interface Row {
  date: Date;
  kind: 'solar' | 'lunar';
  label: string;
}

export default function PastEclipsesPage() {
  usePageTitle('Past eclipses seen from my city since 1950');
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [kind, setKind] = useState<'all' | 'solar' | 'lunar'>('all');
  useEffect(() => {
    setRows(null);
    const id = setTimeout(() => {
      const from = new Date(Date.UTC(1950, 0, 1));
      const years = new Date().getUTCFullYear() - 1950;
      const solar = localSolarEclipses(from, place.lat, place.lon, 200, years)
        .filter((e) => e.peak.time.getTime() < Date.now() && e.visibility !== 'none')
        .map((e) => ({ date: e.peak.time, kind: 'solar' as const, label: `${e.kind === 'total' ? 'Total' : e.kind === 'annular' ? 'Annular' : 'Partial'} solar eclipse, ${Math.round(e.obscuration * 100)}% of the Sun covered` }));
      const lunar = upcomingLunarEclipses(from, 200)
        .filter((e) => e.peak.getTime() < Date.now())
        .map((e) => ({ e, v: lunarEclipseView(e, place.lat, place.lon) }))
        .filter((x) => x.v.visibility !== 'none')
        .map((x) => ({ date: x.e.peak, kind: 'lunar' as const, label: `${x.e.kind === 'total' ? 'Total' : x.e.kind === 'partial' ? 'Partial' : 'Penumbral'} lunar eclipse` }));
      setRows([...solar, ...lunar].sort((a, b) => b.date.getTime() - a.date.getTime()));
    }, 30);
    return () => clearTimeout(id);
  }, [place.lat, place.lon]);
  const shown = (rows ?? []).filter((r) => kind === 'all' || r.kind === kind);
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: place.tz ?? undefined }).format(d);
  const totals = (rows ?? []).filter((r) => r.kind === 'solar' && r.label.startsWith('Total'));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Eclipses', to: '/eclipses' }, { label: 'Past eclipses' }]}
        title="Past eclipses seen from my city"
        lede="Every solar eclipse that touched your location and every lunar eclipse visible from it since 1950, from the one you might remember last year back to your grandparents’ day."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!rows && <p className="mt-6">Working out 75 years of eclipses…</p>}
      {rows && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {rows.filter((r) => r.kind === 'solar').length} solar and {rows.filter((r) => r.kind === 'lunar').length} lunar eclipses since 1950
            </h2>
            <p className="mt-2">
              {totals.length ? `Total solar eclipses here: ${totals.map((t) => fmt(t.date)).join(', ')}.` : `No total solar eclipse has passed over ${place.name} since 1950.`}
            </p>
          </section>

          <div role="group" aria-label="Show" className="mt-8 flex flex-wrap gap-2">
            {(['all', 'solar', 'lunar'] as const).map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={`rounded-lg border px-3 py-1.5 ${kind === k ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
                {k === 'all' ? 'All' : k === 'solar' ? 'Solar' : 'Lunar'}
              </button>
            ))}
          </div>
          <ul className="mt-4 max-w-3xl list-none p-0">
            {shown.map((r) => (
              <li key={`${r.kind}-${r.date.getTime()}`} className="grid gap-1 border-t border-border py-2 sm:grid-cols-[12rem_minmax(0,1fr)]">
                <span className="tabular-nums">{fmt(r.date)}</span>
                <span>{r.label}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">How rare are they?</h2>
        <p className="mt-3">
          Any one spot sees a partial solar eclipse every few years, but a total solar eclipse only about once every 375 years on average. Lunar eclipses are far
          easier to catch: anyone on the night side of Earth can see one, so most places see one every year or two.
        </p>
        <p className="mt-3">
          See what is coming on <Link to="/eclipses">upcoming eclipses</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Computed in your browser with astronomy-engine. Solar eclipses count if any part of the Sun was covered while it was up; lunar eclipses if the Moon was up at mid-eclipse.</p>
      </section>
    </div>
  );
}

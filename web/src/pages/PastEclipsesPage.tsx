import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { FIRST_YEAR, pastEclipses, spoken, type PastEclipse, type PastLunar, type PastSolar } from '../lib/pastEclipses';

const KIND = { total: 'Total', annular: 'Annular', partial: 'Partial', penumbral: 'Penumbral' } as const;

export default function PastEclipsesPage() {
  usePageTitle('Past eclipses seen from my city since 1950');
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [rows, setRows] = useState<PastEclipse[] | null>(null);
  const [kind, setKind] = useState<'all' | 'solar' | 'lunar'>('all');
  const day = Math.floor(nowMs / 86_400_000);
  useEffect(() => {
    setRows(null);
    const id = setTimeout(() => setRows(pastEclipses(place.lat, place.lon, new Date())), 30);
    return () => clearTimeout(id);
  }, [place.lat, place.lon, day]);
  const tz = place.tz ?? undefined;
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: tz }).format(d);
  const clock = (d: Date) => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: tz }).format(d);
  const all = rows ?? [];
  const solar = all.filter((r): r is PastSolar => r.body === 'solar');
  const lunar = all.filter((r): r is PastLunar => r.body === 'lunar');
  const shown = all.filter((r) => kind === 'all' || r.body === kind);
  const central = solar.filter((r) => r.centralSeconds !== null);
  const lastTotalLunar = lunar.find((r) => r.kind === 'total');

  const solarDetail = (r: PastSolar) => {
    const parts: string[] = [];
    if (r.centralSeconds !== null) parts.push(`${r.kind === 'total' ? 'Totality' : 'The ring of fire'} lasted ${spoken(r.centralSeconds)} here.`);
    parts.push(
      `${r.start.up ? `Began ${clock(r.start.time)}` : 'The Sun rose already eclipsed'}, ${r.peak.up ? `greatest at ${clock(r.peak.time)} with the Sun ${Math.round(r.peak.altitude)}° up` : 'greatest while the Sun was still below the horizon'}, ${r.end.up ? `ended ${clock(r.end.time)}` : 'and the Sun set before it ended'}.`,
    );
    return parts.join(' ');
  };
  const lunarDetail = (r: PastLunar) => {
    const parts: string[] = [];
    if (r.totalSeconds !== null) parts.push(`Totality lasted ${spoken(r.totalSeconds)}.`);
    parts.push(r.altitude > 0 ? `Greatest at ${clock(r.date)}, Moon ${Math.round(r.altitude)}° up.` : `Greatest at ${clock(r.date)}, with the Moon below the horizon.`);
    if (r.visibility === 'part') parts.push('The Moon rose or set during it, so only part could be seen.');
    return parts.join(' ');
  };

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Eclipses', to: '/eclipses' }, { label: 'Past eclipses' }]}
        title="Past eclipses seen from my city"
        lede="Every solar eclipse that touched your location and every lunar eclipse visible from it since 1950, with the local times, how much of the Sun was covered and how high it stood, from the one you might remember last year back to your grandparents’ day."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!rows && <p className="mt-6" role="status">Working out {now.getUTCFullYear() - FIRST_YEAR} years of eclipses…</p>}
      {rows && (
        <>
          <section aria-labelledby="sum-heading" aria-live="polite" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {solar.length} solar and {lunar.length} lunar eclipses seen from {place.name} since {FIRST_YEAR}
            </h2>
            {solar[0] && (
              <p className="mt-2">
                Last solar eclipse: {fmt(solar[0].date)}, {KIND[solar[0].kind].toLowerCase()}, {Math.round(solar[0].obscuration * 100)}% of the Sun covered
                {solar[0].peak.up ? '' : ' (at its greatest, below the horizon)'}.
              </p>
            )}
            {lunar[0] && (
              <p className="mt-2">
                Last lunar eclipse: {fmt(lunar[0].date)}, {KIND[lunar[0].kind].toLowerCase()}
                {lastTotalLunar && lastTotalLunar !== lunar[0] ? `; last total lunar eclipse: ${fmt(lastTotalLunar.date)}` : ''}.
              </p>
            )}
            <p className="mt-2">
              {central.length
                ? `Total or annular solar eclipses here: ${central.map((t) => `${fmt(t.date)} (${t.kind})`).join(', ')}.`
                : `No total or annular solar eclipse has passed over ${place.name} since ${FIRST_YEAR}.`}{' '}
              <Link to="/eclipses">See the next eclipses</Link>.
            </p>
          </section>

          <div role="group" aria-label="Show" className="mt-8 flex flex-wrap gap-2">
            {(['all', 'solar', 'lunar'] as const).map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={`rounded-lg border px-3 py-1.5 ${kind === k ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
                {k === 'all' ? 'All' : k === 'solar' ? 'Solar' : 'Lunar'}
              </button>
            ))}
          </div>
          <ul className="mt-4 max-w-4xl list-none p-0">
            {shown.map((r) => (
              <li key={`${r.body}-${r.date.getTime()}`} className="grid gap-1 border-t border-border py-2 sm:grid-cols-[12rem_minmax(0,1fr)]">
                <span className="tabular-nums">{fmt(r.date)}</span>
                <span>
                  <span className="font-medium">
                    {KIND[r.kind]} {r.body} eclipse{r.body === 'solar' ? `, ${Math.round(r.obscuration * 100)}% of the Sun covered` : ''}
                  </span>
                  <span className="block text-sm text-muted">{r.body === 'solar' ? solarDetail(r) : lunarDetail(r)}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">Times are local time in {place.name}{place.tz ? '' : ' (shown in your device’s time zone)'}.</p>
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
        <p className="mt-3 text-sm text-muted">
          Computed in your browser with astronomy-engine, which matches NASA’s eclipse catalogue to within a couple of minutes. Solar eclipses count if any part of
          the Sun was covered while it was up; the share covered is at the moment of greatest eclipse. Lunar eclipses count if the Moon was up during the partial
          or total phase (for penumbral eclipses, the faint penumbral phase).
        </p>
      </section>
    </div>
  );
}

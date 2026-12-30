import { useCallback, useMemo } from 'react';
import { fetchUsgsFeed } from '@esi/core';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import {
  fetchMonitoredVolcanoes,
  fetchVolcanoNotices,
  gvpUrl,
  latestNoticeFor,
  severity,
  type ColorCode,
  type Volcano,
  type VolcanoNotice,
} from '@esi/core';
import { DataFreshness } from '../components/DataFreshness';
import { WorldVolcanoes } from '../components/WorldVolcanoes';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { HANS_BASE, USGS_BASE } from '../lib/config';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { compass } from '../lib/launchViewing';
import { nearestVolcanoes, parseUsVolcanoes, quakesNear, type UsVolcano } from '../lib/usVolcanoes';
import { formatRelative, formatUtc } from '../lib/format';

const SOURCE = 'USGS Volcano Hazards Program';
const SWATCH: Record<ColorCode, string> = { GREEN: '#2e8540', YELLOW: '#e8b400', ORANGE: '#e8710a', RED: '#c8241b', UNASSIGNED: '#8a96a8' };
const word = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

const LEVELS: { alert: string; color: ColorCode; ground: string; aviation: string }[] = [
  { alert: 'Normal', color: 'GREEN', ground: 'Typical background activity; not erupting.', aviation: 'Non-eruptive background state.' },
  {
    alert: 'Advisory',
    color: 'YELLOW',
    ground: 'Signs of unrest above background, or a decline after a period of greater activity.',
    aviation: 'Elevated unrest; no ash expected.',
  },
  {
    alert: 'Watch',
    color: 'ORANGE',
    ground: 'Heightened unrest with a greater chance of eruption, or a minor eruption with limited hazards.',
    aviation: 'Eruption under way with little or no ash, or one is more likely.',
  },
  {
    alert: 'Warning',
    color: 'RED',
    ground: 'A hazardous eruption is happening, imminent or suspected.',
    aviation: 'Eruption under way or imminent with significant ash in the air.',
  },
];

function Levels({ v }: { v: Pick<Volcano, 'alertLevel' | 'colorCode'> }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="inline-flex items-center gap-1.5">
        <span
          className="inline-block h-3.5 w-3.5 rounded-sm ring-1 ring-black/20"
          style={{ background: SWATCH[v.colorCode] }}
          aria-hidden="true"
        />
        Aviation code {v.colorCode === 'UNASSIGNED' ? 'unassigned' : word(v.colorCode)}
      </span>
      <span>Alert level {v.alertLevel === 'UNASSIGNED' ? 'unassigned' : word(v.alertLevel)}</span>
    </span>
  );
}

function ExtLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
      {children} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

type Quake = { lat: number; lon: number; mag: number | null };
function ElevatedCard({
  v,
  notices,
  nowMs,
  info,
  quakes,
}: {
  v: Volcano;
  notices: VolcanoNotice[] | null;
  nowMs: number;
  info?: UsVolcano;
  quakes: Quake[] | null;
}) {
  const q = info && quakes ? quakesNear(quakes, info) : null;
  const latest = notices ? latestNoticeFor(notices, v.vnum) : null;
  const gvp = gvpUrl(v.vnum);
  return (
    <li className="border-l-8 bg-surface px-5 py-4" style={{ borderColor: SWATCH[v.colorCode] }}>
      <h3 className="font-display text-2xl">{v.name}</h3>
      <p className="mt-1 text-sm text-muted">
        {v.observatory}
        {info?.region ? ` · ${info.region}` : ''}
        {info?.elevationM
          ? ` · ${info.elevationM.toLocaleString('en-US')} m (${Math.round(info.elevationM * 3.281).toLocaleString('en-US')} ft)`
          : ''}
        {info?.threat ? ` · ${info.threat} (national ranking)` : ''}
      </p>
      <p className="mt-3 font-medium">
        <Levels v={v} />
      </p>
      {v.levelSince && <p className="mt-1 text-sm text-muted">Level last confirmed in a notice {formatRelative(v.levelSince, nowMs)}.</p>}
      {q && (
        <p className="mt-1 text-sm quake-count">
          {q.count === 0
            ? 'No earthquakes recorded within 20 km in the past 7 days.'
            : `${q.count} ${q.count === 1 ? 'earthquake' : 'earthquakes'} within 20 km in the past 7 days${q.maxMag !== null ? `, the largest M${q.maxMag.toFixed(1)}` : ''}.`}
        </p>
      )}
      {latest && (
        <blockquote className="mt-4 border-l-2 border-border pl-4">
          <p>{latest.section.synopsis}</p>
          <footer className="mt-1 text-sm text-muted">
            USGS {latest.notice.type.toLowerCase()}, {formatUtc(latest.notice.sent)}
          </footer>
        </blockquote>
      )}
      <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {(latest?.notice.url ?? v.noticeUrl) && <ExtLink href={(latest?.notice.url ?? v.noticeUrl)!}>Read the USGS notice</ExtLink>}
        {gvp && <ExtLink href={gvp}>Volcano profile (Smithsonian)</ExtLink>}
        {info?.url && <ExtLink href={info.url}>Observatory page, webcams and data</ExtLink>}
      </p>
    </li>
  );
}

export default function VolcanoesPage() {
  usePageTitle('US volcano alert levels');
  const nowMs = useNow(60_000);
  const mon = usePolled(
    useCallback((s: AbortSignal) => fetchMonitoredVolcanoes(s, HANS_BASE), []),
    10 * 60_000,
    'volcano alert levels',
  );
  const notes = usePolled(
    useCallback((s: AbortSignal) => fetchVolcanoNotices(s, HANS_BASE), []),
    10 * 60_000,
    'volcano notices',
  );
  const { place, setPlace } = usePlace();
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const list = usePolled(
    useCallback(async (s: AbortSignal) => {
      const r = await fetch(`${HANS_BASE}/volcano/getUSVolcanoes`, { signal: s });
      if (!r.ok) throw new Error(`USGS volcano list: HTTP ${r.status}`);
      return parseUsVolcanoes(await r.json());
    }, []),
    24 * 60 * 60_000,
    'the US volcano list',
  );
  const quakes = usePolled(
    useCallback(async (s: AbortSignal) => {
      const f = await fetchUsgsFeed('1.0', 'week', { baseUrl: USGS_BASE, signal: s });
      return f.events.map((e) => ({ lat: e.location.lat, lon: e.location.lon, mag: e.ext.magnitude }));
    }, []),
    15 * 60_000,
    'recent earthquakes',
  );
  const byVnum = useMemo(() => new Map((list.data ?? []).map((v) => [v.vnum, v])), [list.data]);
  const levelOf = useMemo(() => new Map((mon.data?.volcanoes ?? []).map((v) => [v.vnum, v])), [mon.data]);
  const nearest = useMemo(() => (list.data ? nearestVolcanoes(list.data, place.lat, place.lon, 5) : []), [list.data, place.lat, place.lon]);
  const elevated = useMemo(() => mon.data?.volcanoes.filter((v) => severity(v) > 0) ?? [], [mon.data]);
  const byObservatory = useMemo(() => {
    const m = new Map<string, Volcano[]>();
    for (const v of mon.data?.volcanoes ?? []) m.set(v.observatory, [...(m.get(v.observatory) ?? []), v]);
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [mon.data]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Volcanoes' }]}
        title="US volcano alert levels"
        lede="Which US volcanoes the USGS observatories have raised above normal and what they last said, which volcanoes are erupting around the world, and the level of every US volcano they monitor."
      />
      <p className="max-w-3xl border-l-4 border-trace-soft pl-5 text-muted">
        This page repeats the levels the USGS publishes and can lag behind them. If you live near or are travelling to a volcano, follow the{' '}
        <ExtLink href="https://www.usgs.gov/programs/VHP">USGS Volcano Hazards Program</ExtLink> and local emergency officials. Earthquakes
        near volcanoes appear on the <Link to="/earthquakes">earthquake monitor</Link>, and eruptions worldwide on{' '}
        <Link to="/events">natural events</Link>.
      </p>

      <div className="mt-6">
        <PlacePicker place={place} setPlace={setPlace} now={now} />
      </div>
      {nearest.length > 0 && (
        <section aria-labelledby="near-heading" className="mt-10">
          <h2 id="near-heading" className="text-3xl">
            US volcanoes nearest {place.name}
          </h2>
          {nearest[0]!.km > 1500 && (
            <p className="mt-2 text-muted">
              These are the closest volcanoes on the USGS list, which covers the US and its territories only.
            </p>
          )}
          <ul className="mt-4 list-none p-0" id="near-volcanoes">
            {nearest.map(({ v, km, bearing }) => {
              const lvl = levelOf.get(v.vnum);
              return (
                <li key={v.vnum} className="grid gap-1 border-t border-border py-3 sm:grid-cols-[1fr_auto] sm:gap-4">
                  <div>
                    <span className="font-medium">{v.name}</span>
                    <span className="text-muted">
                      {' '}
                      · {Math.round(km).toLocaleString('en-US')} km ({Math.round(km / 1.609).toLocaleString('en-US')} mi) {compass(bearing)}
                      {v.region ? ` · ${v.region}` : ''}
                    </span>
                    {v.threat && <span className="block text-sm text-muted">{v.threat} in the USGS national ranking</span>}
                  </div>
                  <div className="text-sm sm:text-right">
                    {lvl ? <Levels v={lvl} /> : <span className="text-muted">Not on the monitored list</span>}
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 max-w-3xl text-sm text-muted">
            The threat ranking (very low to very high) is the USGS’s assessment of how dangerous each volcano is to people and air travel,
            from its eruption history and what lies around it. It does not change with day-to-day activity; the alert level does.
          </p>
        </section>
      )}

      <section aria-labelledby="elevated-heading" className="mt-12">
        <h2 id="elevated-heading" className="text-3xl">
          Above normal now
        </h2>
        {mon.loading && <LoadingBlock className="mt-4" label="Loading alert levels from the USGS…" />}
        {!mon.data && mon.error && !mon.loading && (
          <div className="mt-4">
            <ErrorState title="Volcano alert levels are unavailable" message={mon.error.message} onRetry={mon.refresh} />
          </div>
        )}
        {mon.data && (
          <>
            <div className="mt-3">
              <DataFreshness
                fetchedAt={mon.data.fetchedAt}
                generatedAt={null}
                sourceName={SOURCE}
                refreshing={mon.refreshing}
                onRefresh={mon.refresh}
              />
            </div>
            <p className="mt-6 max-w-3xl font-display text-2xl leading-snug sm:text-3xl" style={{ fontWeight: 420 }}>
              {elevated.length === 0
                ? `All ${mon.data.volcanoes.length} monitored US volcanoes are at normal background levels.`
                : `${elevated.length} of ${mon.data.volcanoes.length} monitored US volcanoes ${elevated.length === 1 ? 'is' : 'are'} above normal.`}
            </p>
            {!notes.data && notes.error && !notes.loading && (
              <p className="mt-3 text-sm text-muted">
                The latest USGS notices could not be loaded, so summaries are missing. {notes.error.message}
              </p>
            )}
            {elevated.length > 0 && (
              <ul className="mt-6 grid list-none gap-5 p-0 md:grid-cols-2">
                {elevated.map((v) => (
                  <ElevatedCard key={v.vnum} v={v} notices={notes.data} nowMs={nowMs} info={byVnum.get(v.vnum)} quakes={quakes.data} />
                ))}
              </ul>
            )}
          </>
        )}
      </section>

      <WorldVolcanoes />

      <section aria-labelledby="levels-heading" className="mt-16">
        <h2 id="levels-heading" className="text-3xl">
          What the levels mean
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          The USGS gives each monitored volcano two levels: an alert level for hazards on the ground, and a colour code for hazards to
          aircraft, mainly ash. They usually move together, but not always.
        </p>
        <div className="mt-6 overflow-x-auto" role="region" aria-label="Alert levels table, scrolls sideways on small screens" tabIndex={0}>
          <table className="w-full min-w-[36rem] text-left">
            <caption className="sr-only">USGS volcano alert levels and aviation colour codes</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Alert level
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  On the ground
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Colour code
                </th>
                <th scope="col" className="py-2 font-medium">
                  For aviation
                </th>
              </tr>
            </thead>
            <tbody>
              {LEVELS.map((l) => (
                <tr key={l.alert} className="border-t border-border align-top">
                  <th scope="row" className="py-3 pr-4 font-display text-lg font-semibold">
                    {l.alert}
                  </th>
                  <td className="py-3 pr-4">{l.ground}</td>
                  <td className="py-3 pr-4">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span
                        className="inline-block h-3.5 w-3.5 rounded-sm ring-1 ring-black/20"
                        style={{ background: SWATCH[l.color] }}
                        aria-hidden="true"
                      />
                      {word(l.color)}
                    </span>
                  </td>
                  <td className="py-3">{l.aviation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="notices-heading" className="mt-16">
        <h2 id="notices-heading" className="text-3xl">
          Latest USGS notices
        </h2>
        {notes.loading && <LoadingBlock className="mt-4" label="Loading notices…" />}
        {!notes.data && notes.error && !notes.loading && (
          <div className="mt-4">
            <ErrorState title="Volcano notices are unavailable" message={notes.error.message} onRetry={notes.refresh} />
          </div>
        )}
        {notes.data && (
          <ol className="mt-6 list-none space-y-5 p-0">
            {notes.data.slice(0, 8).map((n) => (
              <li key={n.id} className="border-t border-border pt-4">
                <p className="text-sm text-muted">
                  {formatUtc(n.sent)}, {n.observatory}
                </p>
                <p className="mt-1 font-medium">
                  {n.type}: {n.sections.map((s) => s.name).join(', ') || 'general'}
                </p>
                {n.sections[0]?.synopsis && <p className="mt-1 max-w-3xl">{n.sections[0].synopsis}</p>}
                {n.url && (
                  <p className="mt-1 text-sm">
                    <ExtLink href={n.url}>Full notice</ExtLink>
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      {mon.data && (
        <section aria-labelledby="all-heading" className="mt-16">
          <h2 id="all-heading" className="text-3xl">
            Every monitored volcano
          </h2>
          <div className="mt-6 grid gap-10 md:grid-cols-2">
            {byObservatory.map(([obs, list]) => (
              <div key={obs}>
                <h3 className="font-display text-xl">
                  {obs} <span className="text-base font-normal text-muted">({list.length})</span>
                </h3>
                <ul className="mt-3 list-none columns-1 gap-6 p-0 sm:columns-2">
                  {list.map((v) => (
                    <li key={v.vnum} className="flex break-inside-avoid items-center gap-2 py-0.5">
                      <span
                        className="inline-block h-3 w-3 shrink-0 rounded-sm ring-1 ring-black/20"
                        style={{ background: SWATCH[v.colorCode] }}
                        aria-hidden="true"
                      />
                      <span>
                        {v.name}
                        {severity(v) > 0 && <span className="text-muted"> ({word(v.alertLevel)})</span>}
                        <span className="sr-only">
                          : aviation code {word(v.colorCode)}, alert level {word(v.alertLevel)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted">
            Squares show each volcano's aviation colour code. Data:{' '}
            <ExtLink href="https://volcanoes.usgs.gov/hans-public/">USGS Volcano Hazards Program notification system</ExtLink>, read
            directly from the USGS in your browser.
          </p>
        </section>
      )}
    </div>
  );
}

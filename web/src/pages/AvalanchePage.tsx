import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { DANGER_COLORS, DANGER_LABELS, parseAvalanche, type AvalancheZone } from '@esi/core';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import type { ShapeFeature } from '../components/ShapesMap';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { inRings, outerRings } from '../lib/geo';
import { nearestZones } from '../lib/zoneDistance';

const ShapesMap = lazy(() => import('../components/ShapesMap'));

const MEANING = [
  'No rating today, often because the season has not started or the zone is forecast less often.',
  'Generally safe avalanche conditions. Watch for unstable snow on isolated terrain features.',
  'Heightened avalanche conditions on specific terrain features. Evaluate snow and terrain carefully.',
  'Dangerous avalanche conditions. Careful snowpack evaluation, cautious route-finding and conservative decisions are essential.',
  'Very dangerous avalanche conditions. Travel in avalanche terrain is not recommended.',
  'Avoid all avalanche terrain.',
];

/** "about 60 miles": to the nearest 5 miles, or the nearest mile when close. */
function aboutMiles(km: number): string {
  const mi = km * 0.621371;
  const r = mi < 10 ? Math.max(1, Math.round(mi)) : Math.round(mi / 5) * 5;
  return `about ${r} ${r === 1 ? 'mile' : 'miles'}`;
}

function Badge({ level }: { level: number }) {
  return (
    <span
      className="inline-flex min-w-[7.5rem] items-center justify-center rounded px-2 py-0.5 text-sm font-medium"
      // Map colours follow the official scale; the High label uses a deeper red so its white text stays readable.
      style={{ background: level === 4 ? '#c8101b' : DANGER_COLORS[level], color: level >= 4 ? '#ffffff' : '#111111' }}
    >
      {level > 0 ? `${level} ${DANGER_LABELS[level]}` : DANGER_LABELS[0]}
    </span>
  );
}

export default function AvalanchePage() {
  usePageTitle('Avalanche danger today');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [picked, setPicked] = useState<string | null>(null);
  const q = usePolled(
    useCallback(async (s: AbortSignal) => {
      const c = await fetchCached('avalanche-danger', s);
      return { fetchedAt: c.fetchedAt, zones: parseAvalanche(c.body) };
    }, []),
    30 * 60_000,
    'avalanche forecasts',
  );
  const zones = q.data?.zones ?? [];
  const here = zones.find((z) => inRings(place.lon, place.lat, outerRings(z.geometry))) ?? null;
  const pickedZone = zones.find((z) => z.id === picked) ?? null;
  // Outside every zone: the closest ones within about 300 miles, so a trip to the mountains has its forecast.
  const near = useMemo(() => (here ? [] : nearestZones(zones, place.lat, place.lon, 3).filter((z) => z.km <= 500)), [here, zones, place.lat, place.lon]);
  const areas: ShapeFeature[] = useMemo(
    () => zones.map((z) => ({ type: 'Feature' as const, properties: { fill: DANGER_COLORS[z.level], stroke: '#333333', pick: z.id }, geometry: z.geometry })),
    [zones],
  );
  // One row per avalanche center: its highest rating today and how many zones it forecasts.
  const centers = useMemo(() => {
    const m = new Map<string, { center: string; state: string | null; link: string | null; top: number; zones: number; offSeason: boolean }>();
    for (const z of zones) {
      const c = m.get(z.center) ?? { center: z.center, state: z.state, link: z.link, top: 0, zones: 0, offSeason: z.offSeason };
      c.top = Math.max(c.top, z.level);
      c.zones += 1;
      c.offSeason = c.offSeason && z.offSeason;
      m.set(z.center, c);
    }
    return [...m.values()].sort((a, b) => b.top - a.top || a.center.localeCompare(b.center));
  }, [zones]);
  const counts = [1, 2, 3, 4, 5].map((l) => zones.filter((z) => z.level === l).length);

  const ZoneCard = ({ z, title }: { z: AvalancheZone; title: string }) => (
    <div className="border-l-4 bg-surface px-5 py-4" style={{ borderColor: DANGER_COLORS[z.level] }}>
      <h2 className="text-sm font-medium text-muted">{title}</h2>
      <p className="mt-1 font-display text-2xl">
        {z.name === z.center ? z.center : `${z.name}, ${z.center}`}
      </p>
      <p className="mt-2">
        <Badge level={z.level} />
      </p>
      <p className="mt-2 max-w-prose">{z.advice ?? MEANING[z.level]}</p>
      {z.link && (
        <p className="mt-2 text-sm">
          <a href={z.link} rel="noopener" className="underline underline-offset-4">
            Read the full forecast from {z.center}
          </a>
        </p>
      )}
    </div>
  );

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Avalanche danger' }]}
        title="Avalanche danger today"
        lede="Today’s avalanche danger rating for every backcountry forecast zone in the US, from the regional avalanche centers, on the five-level North American scale."
      />
      <p className="max-w-3xl border-l-4 border-trace-soft pl-5 text-muted">
        This is a summary. Before going into avalanche terrain, read the full forecast from your avalanche center, carry rescue gear and know how to use it.
      </p>
      <div className="mt-6">
        <PlacePicker place={place} setPlace={setPlace} now={now} />
      </div>

      {q.loading && !q.data && <LoadingBlock label="Loading avalanche forecasts…" />}
      {q.error && !q.data && <ErrorState title="Avalanche forecasts are unavailable" message={q.error.message} onRetry={q.refresh} />}

      {q.data && (
        <>
          <div className="mt-8">
            {here ? (
              <ZoneCard z={here} title={`${place.name} is in this forecast zone`} />
            ) : near.length > 0 ? (
              <section aria-labelledby="near-heading">
                <h2 id="near-heading" className="text-2xl">
                  Nearest forecast zones to {place.name}
                </h2>
                <p className="mt-1 text-muted">{place.name} is not inside an avalanche forecast zone. These are the closest, measured to the zone’s edge.</p>
                <ul className="mt-3 list-none p-0">
                  {near.map((z) => (
                    <li key={z.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-3">
                      <span>
                        <span className="font-medium">{z.name === z.center ? z.center : `${z.name}, ${z.center}`}</span>
                        <span className="text-muted">
                          {' '}
                          · {aboutMiles(z.km)} {z.direction}
                          {z.offSeason ? ' · off season' : ''}
                        </span>
                        {z.link && (
                          <>
                            {' · '}
                            <a href={z.link} rel="noopener" className="underline underline-offset-4">
                              Full forecast
                            </a>
                          </>
                        )}
                      </span>
                      <Badge level={z.level} />
                    </li>
                  ))}
                </ul>
              </section>
            ) : (
              <p className="text-muted">{place.name} is not inside or near a US avalanche forecast zone. Pick a mountain area or tap a zone on the map.</p>
            )}
          </div>

          <section aria-labelledby="map-heading" className="mt-10">
            <h2 id="map-heading" className="text-2xl">
              Danger by zone
            </h2>
            <ul className="mt-2 flex list-none flex-wrap gap-2 p-0" aria-label="Danger scale">
              {[1, 2, 3, 4, 5, 0].map((l) => (
                <li key={l}>
                  <Badge level={l} />
                  {l > 0 && <span className="ml-1 text-sm text-muted">{counts[l - 1]} zones</span>}
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <Suspense fallback={<div className="h-[26rem] rounded-md bg-surface" />}>
                <ShapesMap areas={areas} ariaLabel={`Map of ${zones.length} avalanche forecast zones coloured by today's danger`} onPick={setPicked} />
              </Suspense>
            </div>
            <div aria-live="polite" className="mt-4">
              {pickedZone && <ZoneCard z={pickedZone} title="Selected zone" />}
            </div>
          </section>

          <section aria-labelledby="centers-heading" className="mt-10">
            <h2 id="centers-heading" className="text-2xl">
              Avalanche centers, highest danger first
            </h2>
            <ul className="mt-3 list-none p-0">
              {centers.map((c) => (
                <li key={c.center} className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-3">
                  <span>
                    {c.link ? (
                      <a href={c.link} rel="noopener" className="font-medium underline-offset-4 hover:underline">
                        {c.center}
                      </a>
                    ) : (
                      <span className="font-medium">{c.center}</span>
                    )}
                    <span className="text-muted">
                      {' '}
                      · {c.state ?? ''} · {c.zones} {c.zones === 1 ? 'zone' : 'zones'}
                      {c.offSeason ? ' · off season' : ''}
                    </span>
                  </span>
                  <span className="flex items-center gap-2 text-sm">
                    {c.top > 0 && <span className="text-muted">Highest today</span>}
                    <Badge level={c.top} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <div className="mt-6">
            <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName="Avalanche centers via avalanche.org" copyStaleAfterMinutes={240} refreshing={q.refreshing} onRefresh={q.refresh} />
          </div>
        </>
      )}

      <section aria-labelledby="scale-heading" className="mt-12 max-w-prose">
        <h2 id="scale-heading" className="text-2xl">
          The danger scale
        </h2>
        <dl className="mt-3 space-y-3">
          {[1, 2, 3, 4, 5].map((l) => (
            <div key={l}>
              <dt>
                <Badge level={l} />
              </dt>
              <dd className="mt-1">{MEANING[l]}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4">
          Most avalanche deaths happen at Considerable (level 3), when large avalanches are possible but the danger is easy to underestimate. Ratings can differ by
          elevation band; the full forecast gives each band and the slopes of most concern.
        </p>
        <p className="mt-3 text-sm text-muted">Source: regional avalanche centers via the avalanche.org public map layer. Danger scale wording from the North American Public Avalanche Danger Scale.</p>
      </section>
    </div>
  );
}

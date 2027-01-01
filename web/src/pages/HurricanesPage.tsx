import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { inHurricaneSeason, ProviderError, parseStormForecasts, parseStorms, type StormForecast, type TropicalCyclone } from '@esi/core';
import { compassPoint } from '@esi/core/sky';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { WhenVisible } from '../components/WhenVisible';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCachedMany } from '../lib/cache';
import { formatRelative } from '../lib/format';
import { BASIN_AGENCY, parseGlobalStorms, stormClass, type Basin } from '../lib/globalStorms';

const loadHurricaneMap = () => import('../components/HurricaneMap');
const HurricaneMap = lazy(loadHurricaneMap);
const CAT_COLORS = ['#ffe066', '#ffb347', '#ff7f50', '#e0412b', '#9b1c4f'];
const mph = (kt: number) => Math.round((kt * 1.15078) / 5) * 5;
const pos = (lat: number, lon: number) =>
  `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}`;
const fmt = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(
    new Date(iso),
  );

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
      {children} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

/** One sentence on where the forecast takes the storm: peak strength and the last forecast position. */
function forecastSentence(f: StormForecast | undefined): string | null {
  const pts = f?.points.filter((p) => p.tau > 0) ?? [];
  if (!pts.length) return null;
  const peak = pts.reduce((a, b) => ((b.windKt ?? 0) > (a.windKt ?? 0) ? b : a));
  const last = pts[pts.length - 1]!;
  const days = Math.round(last.tau / 24);
  const strength = (p: (typeof pts)[number]) =>
    p.windKt === null ? 'unknown strength' : p.category ? `category ${p.category}, ${mph(p.windKt)} mph` : `${mph(p.windKt)} mph winds`;
  return `NHC forecast: strongest ${peak.label ? `around ${peak.label}` : `in about ${Math.round(peak.tau / 24)} days`} (${strength(peak)}); in ${days} day${days === 1 ? '' : 's'} near ${pos(last.lat, last.lon)} with ${strength(last)}.`;
}

function StormItem({ s, forecast }: { s: TropicalCyclone; forecast?: StormForecast }) {
  const fs = forecastSentence(forecast);
  const title = s.category ? `Hurricane ${s.name}, category ${s.category}` : `${s.kind} ${s.name}`;
  return (
    <li className={`border-l-4 bg-surface px-5 py-4 ${s.category && s.category >= 3 ? 'border-[#b3261e]' : 'border-trace-soft'}`}>
      <h3 className="font-display text-2xl">{title}</h3>
      <p className="mt-1">
        {s.windKt !== null && (
          <>
            Peak winds {mph(s.windKt)} mph ({s.windKt} kt)
            {s.pressureMb !== null ? `, pressure ${s.pressureMb} mb` : ''}.{' '}
          </>
        )}
        {s.movementMph !== null && s.movementDir !== null
          ? s.movementMph === 0
            ? 'Nearly stationary. '
            : `Moving ${compassPoint(s.movementDir)} at ${s.movementMph} mph. `
          : ''}
        Centre near {pos(s.lat, s.lon)} ({s.basin}).
      </p>
      {fs && <p className="mt-2">{fs}</p>}
      {(s.hasWatchesWarnings || s.hasSurgeWarnings) && (
        <p className="mt-2 font-medium">
          {s.hasSurgeWarnings ? 'Storm surge and wind watches or warnings are in effect.' : 'Wind watches or warnings are in effect.'} Check
          the advisory for the areas.
        </p>
      )}
      <p className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-sm [&>a]:py-1">
        {s.advisoryUrl && <Ext href={s.advisoryUrl}>Public advisory{s.advisoryNumber ? ` ${s.advisoryNumber}` : ''}</Ext>}
        {s.graphicsUrl && <Ext href={s.graphicsUrl}>Forecast cone and maps</Ext>}
      </p>
      {s.lastUpdate && <p className="mt-1 text-sm text-muted">Issued {fmt(s.lastUpdate)}.</p>}
    </li>
  );
}

const SCALE: [string, string, string][] = [
  ['1', '74–95 mph', 'Very dangerous winds: damage to roofs, siding and gutters; large branches snap; power out for days.'],
  [
    '2',
    '96–110 mph',
    'Extremely dangerous: major roof damage, many shallow-rooted trees uprooted, near-total power loss for days to weeks.',
  ],
  ['3', '111–129 mph', 'Devastating: major damage to well-built homes; electricity and water unavailable for days to weeks.'],
  ['4', '130–156 mph', 'Catastrophic: severe damage including loss of most of the roof; areas uninhabitable for weeks or months.'],
  ['5', '157 mph or more', 'Catastrophic: a high share of homes destroyed; areas uninhabitable for weeks or months.'],
];

const BASIN_NAME: Record<Basin, string> = {
  westPacific: 'Western North Pacific',
  northIndian: 'North Indian Ocean',
  southWestIndian: 'South-west Indian Ocean',
  australian: 'Australian region',
  southPacific: 'South Pacific',
};

export default function HurricanesPage() {
  usePageTitle('Hurricanes and tropical storms now');
  const nowMs = useNow(60_000);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const q = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const m = await fetchCachedMany(['nhc-active-storms', 'nhc-forecast-cones', 'eonet-open-30d'], signal);
      const c = m.get('nhc-active-storms');
      if (!c)
        throw new ProviderError(
          'not-found',
          'The storm list has not been copied to our server yet. It refreshes every 30 minutes; try again shortly.',
        );
      const eo = m.get('eonet-open-30d');
      return {
        fetchedAt: c.fetchedAt,
        storms: parseStorms(c.body),
        forecasts: parseStormForecasts(m.get('nhc-forecast-cones')?.body ?? null),
        global: parseGlobalStorms(eo?.body ?? null),
        globalFetchedAt: eo?.fetchedAt ?? null,
      };
    }, []),
    15 * 60_000,
    'the storm list',
  );
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const atlantic = inHurricaneSeason(now, 'Atlantic');
  const pacific = inHurricaneSeason(now, 'Eastern Pacific');
  const mapLabel = `Map of ${q.data?.storms.length ?? 0} tropical cyclones with their forecast cones and tracks. The list below describes each one.`;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Hurricanes' }]}
        title="Hurricane tracker: active storms now"
        lede="Every storm the US National Hurricane Center is tracking in the Atlantic and the eastern and central Pacific, with strength, movement and the official advisory."
      />
      <p className="max-w-3xl border-l-4 border-trace-soft pl-5 text-muted">
        If you are told to evacuate, go. This page repeats the National Hurricane Center's summary and can lag behind it; follow the
        advisory, your local National Weather Service office and local officials.
      </p>
      <p className="mt-4">
        <Link to="/hurricane-history" className="font-medium underline underline-offset-4">
          See every hurricane that has passed near your town since 1851
        </Link>
      </p>

      {q.loading && <LoadingBlock className="mt-8" label="Loading active storms…" />}
      {!q.data && q.error && !q.loading && (
        <div className="mt-8">
          <ErrorState title="The storm list is unavailable" message={q.error.message} onRetry={q.refresh} />
        </div>
      )}
      {q.data && mounted && (
        <section aria-labelledby="now-heading" className="mt-10">
          <h2 id="now-heading" className="text-3xl">
            Being tracked now
          </h2>
          <div className="mt-3">
            <DataFreshness
              fetchedAt={q.data.fetchedAt}
              generatedAt={null}
              sourceName="NOAA National Hurricane Center (copied every 30 minutes)"
              copyStaleAfterMinutes={75}
              refreshing={q.refreshing}
              onRefresh={q.refresh}
            />
          </div>
          {q.data.storms.length === 0 ? (
            <p className="mt-4 max-w-3xl font-display text-2xl leading-snug sm:text-3xl" style={{ fontWeight: 420 }}>
              No tropical storms or hurricanes are active in the Atlantic or eastern and central Pacific.
              {!atlantic &&
                !pacific &&
                ' It is outside hurricane season: the Atlantic season runs 1 June to 30 November, the eastern Pacific from 15 May.'}
            </p>
          ) : (
            <>
              <div className="mt-5">
                {/* The map sits just below the fold on phones: mount it when it scrolls into view (its code loads at idle). */}
                <WhenVisible
                  margin="0px"
                  prefetch={loadHurricaneMap}
                  placeholder={
                    <div role="region" aria-label={mapLabel}>
                      <LoadingBlock label="Loading the map…" className="h-[28rem]" />
                    </div>
                  }
                >
                  <Suspense fallback={<LoadingBlock label="Loading the map…" className="h-[28rem]" />}>
                    <HurricaneMap storms={q.data.storms} forecasts={q.data.forecasts} ariaLabel={mapLabel} />
                  </Suspense>
                </WhenVisible>
              </div>
              <p className="mt-3 max-w-3xl text-sm text-muted">
                The white area is the National Hurricane Center's cone: the centre of the storm is expected to stay inside it about two
                thirds of the time. Dangerous wind, surge and rain often reach far outside the cone. The solid line is the forecast track,
                dots are forecast positions coloured by category, and the dashed line is where the storm has been.
              </p>
              <ul className="mt-5 list-none space-y-4 p-0">
                {q.data.storms.map((s) => (
                  <StormItem key={s.id || s.name} s={s} forecast={s.bin ? q.data?.forecasts.get(s.bin) : undefined} />
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {q.data && mounted && (
        <section aria-labelledby="world-heading" className="mt-14" id="world-storms">
          <h2 id="world-heading" className="text-3xl">
            Elsewhere in the world
          </h2>
          <p className="mt-2 max-w-3xl text-muted">
            Typhoons and cyclones in the western Pacific, the Indian Ocean and the southern hemisphere, from NASA EONET, which copies
            positions from the <Ext href="https://www.metoc.navy.mil/jtwc/jtwc.html">Joint Typhoon Warning Center</Ext> and other agencies.
            It can lag by a day or more: follow the official warning centre named for each storm.
          </p>
          {q.data.global.length === 0 ? (
            <p className="mt-4 font-display text-2xl">No tropical cyclones are listed outside the National Hurricane Center’s area.</p>
          ) : (
            <ul className="mt-5 list-none space-y-4 p-0">
              {q.data.global.map((g) => {
                const cls = stormClass(g.windKts);
                const ageH = (nowMs - g.at.getTime()) / 3_600_000;
                const agency = BASIN_AGENCY[g.basin];
                return (
                  <li key={g.id} className="border-t border-border pt-4">
                    <h3 className="text-xl">{g.title}</h3>
                    <p className="mt-1">
                      {BASIN_NAME[g.basin]}: last reported at {pos(g.lat, g.lon)}
                      {g.windKts != null
                        ? ` with winds of ${Math.round(g.windKts)} kt (${Math.round(g.windKts * 1.852)} km/h, ${Math.round(g.windKts * 1.15078)} mph)${
                            cls === 'depression'
                              ? ', a tropical depression'
                              : cls === 'storm'
                                ? ', tropical storm strength'
                                : `, category ${cls} strength`
                          }`
                        : ''}
                      , {formatRelative(g.at.toISOString(), nowMs)}.
                    </p>
                    {ageH > 48 && (
                      <p className="mt-1 text-sm font-medium">
                        This is more than two days old; the storm may have weakened, moved on or ended. Check the warning centre.
                      </p>
                    )}
                    <p className="mt-1 text-sm">
                      Official warnings: <Ext href={agency.url}>{agency.name}</Ext>
                      {g.sourceUrl && (
                        <>
                          {'. '}Track source: <Ext href={g.sourceUrl}>{g.source ?? 'source'}</Ext>
                        </>
                      )}
                      .
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      <section aria-labelledby="scale-heading" className="mt-16">
        <h2 id="scale-heading" className="text-3xl">
          The hurricane categories
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          The Saffir-Simpson scale rates hurricanes by their strongest sustained wind. It does not include storm surge or rain, which cause
          most hurricane deaths, so a category 1 storm can still be deadly.
        </p>
        <table className="mt-4 w-full max-w-3xl text-left">
          <caption className="sr-only">Saffir-Simpson hurricane wind scale</caption>
          <thead className="text-sm text-muted">
            <tr>
              <th scope="col" className="py-2 pr-4 font-medium">
                Category
              </th>
              <th scope="col" className="py-2 pr-4 font-medium">
                Sustained wind
              </th>
              <th scope="col" className="py-2 font-medium">
                Typical damage
              </th>
            </tr>
          </thead>
          <tbody>
            {SCALE.map(([c, w, d]) => (
              <tr key={c} className="border-t border-border align-top">
                <th scope="row" className="py-2 pr-4 font-display text-xl">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="inline-block h-4 w-4 rounded-sm ring-1 ring-border"
                      style={{ background: CAT_COLORS[Number(c) - 1] }}
                      aria-hidden="true"
                    />
                    {c}
                  </span>
                </th>
                <td className="py-2 pr-4 tabular-nums">{w}</td>
                <td className="py-2 text-muted">{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 max-w-3xl text-sm text-muted">
          Below hurricane strength: a tropical storm has winds of 39–73 mph and gets a name; a tropical depression has winds under 39 mph.
        </p>
      </section>
    </div>
  );
}

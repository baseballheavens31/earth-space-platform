import { useCallback, useMemo } from 'react';
import { ExternalLink } from 'lucide-react';
import { LD_KM, parseCad, type CloseApproach } from '@esi/core/jpl';
import { PageHeader } from '../components/PageHeader';
import { PlanetaryDefense } from '../components/PlanetaryDefense';
import { DataFreshness } from '../components/DataFreshness';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { formatRelative } from '../lib/format';

const REFRESH_MS = 30 * 60_000;
const AU_KM = 149_597_870.7;
/** Reference distances from Earth's centre (Earth's radius, 6,371 km, added to heights above the ground). */
const DISTANCES = [
  { what: 'Asteroid 2020 VT4 on 13 November 2020, one of the closest known misses (about 400 km up)', km: 6_371 + 400 },
  { what: 'Geostationary satellites (35,786 km up)', km: 6_378 + 35_786 },
  { what: 'Apophis on 13 April 2029 (about 32,000 km up)', km: 6_371 + 32_000 },
  { what: 'The Moon, on average', km: 384_400 },
  { what: '0.05 au: this list’s limit and the “potentially hazardous” line', km: 0.05 * AU_KM },
  { what: 'The Sun (1 au)', km: AU_KM },
];
const ldText = (km: number) => {
  const ld = km / LD_KM;
  return ld < 1 ? ld.toFixed(ld < 0.05 ? 3 : 2) : ld < 100 ? ld.toFixed(1) : Math.round(ld).toLocaleString('en-US');
};
const MAX_LD = 20;

function size(a: CloseApproach): string {
  if (a.diameterKm !== null)
    return a.diameterKm >= 1 ? `${a.diameterKm.toFixed(1)} km (measured)` : `${Math.round(a.diameterKm * 1000)} m (measured)`;
  if (!a.estimatedSizeM) return 'Unknown';
  const [lo, hi] = a.estimatedSizeM;
  const r = (m: number) => (m >= 100 ? Math.round(m / 10) * 10 : Math.round(m));
  return `About ${r(lo)} to ${r(hi)} m`;
}

function midSizeM(a: CloseApproach): number {
  if (a.diameterKm !== null) return a.diameterKm * 1000;
  return a.estimatedSizeM ? (a.estimatedSizeM[0] + a.estimatedSizeM[1]) / 2 : 10;
}

const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const dayTime = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

function ApproachChart({ items, nowMs }: { items: CloseApproach[]; nowMs: number }) {
  if (items.length === 0) return null;
  const t0 = Math.min(nowMs, ...items.map((a) => Date.parse(a.time))) - 86_400_000;
  const t1 = Math.max(...items.map((a) => Date.parse(a.time))) + 86_400_000;
  const x = (t: number) => ((t - t0) / (t1 - t0)) * 100;
  const y = (ld: number) => 100 - (Math.min(ld, MAX_LD) / MAX_LD) * 100;
  const months: number[] = [];
  const d = new Date(t0);
  for (let m = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).getTime(); m < t1;) {
    months.push(m);
    const md = new Date(m);
    m = Date.UTC(md.getUTCFullYear(), md.getUTCMonth() + 1, 1);
  }
  return (
    <figure className="m-0">
      <div className="flex gap-2">
        <div className="relative w-10 shrink-0 text-right text-xs text-muted" aria-hidden="true">
          {[20, 10, 1, 0].map((v) => (
            <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${y(v)}%` }}>
              {v}
            </span>
          ))}
        </div>
        <div
          className="paper relative h-72 flex-1 overflow-hidden"
          role="img"
          aria-label="Chart of close approaches by date and distance. The same data is in the table below."
        >
          {months.map((m) => (
            <div key={m} className="absolute inset-y-0 w-px bg-[#0a1020]/40" style={{ left: `${x(m)}%` }} aria-hidden="true">
              <span className="absolute left-1 top-1 whitespace-nowrap text-xs text-[#0a1020]">
                {new Date(m).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })}
              </span>
            </div>
          ))}
          <div className="absolute inset-x-0 h-0.5 bg-[#0a1020]" style={{ top: `${y(1)}%` }} aria-hidden="true" />
          <span
            className="absolute right-2 -translate-y-full text-xs font-bold text-[#0a1020]"
            style={{ top: `${y(1)}%` }}
            aria-hidden="true"
          >
            Moon's distance
          </span>
          <div className="absolute inset-y-0 border-l-2 border-dashed border-[#0a1020]" style={{ left: `${x(nowMs)}%` }} aria-hidden="true">
            <span className="absolute left-1 top-5 text-xs font-bold text-[#0a1020]">now</span>
          </div>
          {items.map((a) => {
            const px = Math.max(6, Math.min(26, 4 + Math.log10(Math.max(1, midSizeM(a))) * 8));
            const past = Date.parse(a.time) < nowMs;
            return (
              <span
                key={`${a.designation}-${a.time}`}
                title={`${a.name}: ${a.distanceLd.toFixed(1)} lunar distances, ${dayTime(a.time)}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  left: `${x(Date.parse(a.time))}%`,
                  top: `${y(a.distanceLd)}%`,
                  width: px,
                  height: px,
                  background: past ? 'transparent' : 'var(--color-trace)',
                  boxShadow: 'inset 0 0 0 2px var(--color-trace)',
                }}
                aria-hidden="true"
              />
            );
          })}
        </div>
      </div>
      <figcaption className="ml-12 mt-3 text-sm text-muted">
        Height is distance from Earth in lunar distances (1 = the Moon's average distance, {LD_KM.toLocaleString('en-US')} km). Bigger dots
        are bigger objects. Hollow dots have already passed.
      </figcaption>
    </figure>
  );
}

export default function AsteroidsPage() {
  usePageTitle('Asteroids passing Earth');
  const nowMs = useNow(60_000);
  const cad = usePolled(
    useCallback((signal: AbortSignal) => fetchCached('jpl-cad-60d', signal), []),
    REFRESH_MS,
    'close-approach data',
  );
  const parsed = useMemo(() => {
    if (!cad.data) return null;
    try {
      return { ...parseCad(cad.data.body), error: null };
    } catch (e) {
      return { approaches: [], rejected: [], error: e instanceof Error ? e.message : 'Unreadable data.' };
    }
  }, [cad.data]);
  const upcoming = (parsed?.approaches ?? []).filter((a) => Date.parse(a.time) >= nowMs - 86_400_000);
  const closest = upcoming
    .filter((a) => Date.parse(a.time) >= nowMs)
    .reduce<CloseApproach | null>((m, a) => (!m || a.distanceKm < m.distanceKm ? a : m), null);
  const insideMoon = upcoming.filter((a) => a.distanceLd < 1 && Date.parse(a.time) >= nowMs).length;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Asteroids' }]}
        title="Asteroids passing Earth"
        lede="Every known asteroid and comet that NASA's Jet Propulsion Laboratory expects to pass within 0.05 au of Earth (about 19.5 lunar distances) in the next 60 days."
      />

      {cad.loading && <LoadingBlock label="Loading close approaches…" />}
      {!cad.data && cad.error && !cad.loading && (
        <ErrorState title="Close-approach data is unavailable" message={cad.error.message} onRetry={cad.refresh} />
      )}
      {parsed?.error && <ErrorState title="Close-approach data could not be read" message={parsed.error} />}

      {cad.data && parsed && !parsed.error && (
        <>
          <section aria-labelledby="sum-heading" className="border-l-4 border-trace-soft pl-6">
            <h2 id="sum-heading" className="sr-only">
              Summary
            </h2>
            <p className="font-display text-2xl leading-snug sm:text-4xl" style={{ fontWeight: 420 }}>
              {upcoming.filter((a) => Date.parse(a.time) >= nowMs).length} close approaches are expected in the next 60 days
              {insideMoon > 0 ? `, ${insideMoon} of them closer than the Moon` : ''}.
              {closest && (
                <>
                  {' '}
                  The closest is {closest.name} on {day(closest.time)}, at {closest.distanceLd.toFixed(2)} lunar distances.
                </>
              )}
            </p>
            <p className="mt-3 text-muted">
              None of these is an impact. A close approach means a near miss at a distance JPL has already calculated. Impact risk is
              tracked separately by NASA's{' '}
              <a href="https://cneos.jpl.nasa.gov/sentry/" target="_blank" rel="noreferrer">
                Sentry system
              </a>
              .
            </p>
          </section>

          <div className="mt-6">
            <DataFreshness
              fetchedAt={cad.data.fetchedAt}
              generatedAt={null}
              sourceName="NASA/JPL Center for Near Earth Object Studies" copyStaleAfterMinutes={780}
              refreshing={cad.refreshing}
              onRefresh={cad.refresh}
            />
            <p className="mt-1 text-sm text-muted">
              Our copy is refreshed from JPL every 6 hours; it was last refreshed {formatRelative(cad.data.fetchedAt, nowMs)}.
            </p>
          </div>

          <section aria-labelledby="chart-heading" className="mt-12">
            <h2 id="chart-heading" className="text-3xl">
              When and how close
            </h2>
            <div className="mt-5">
              <ApproachChart items={upcoming} nowMs={nowMs} />
            </div>
          </section>

          <section aria-labelledby="list-heading" className="mt-14">
            <h2 id="list-heading" className="text-3xl">
              Every approach
            </h2>
            <div
              className="mt-4 overflow-x-auto rounded-md border border-border"
              role="region"
              aria-label="Close approaches table, scrollable"
              tabIndex={0}
            >
              <table className="w-full min-w-[44rem] text-left text-sm">
                <caption className="sr-only">Asteroid and comet close approaches to Earth</caption>
                <thead className="bg-surface-2 text-muted">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Date (your time)
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Object
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Distance
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Speed
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Size
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {upcoming.map((a) => (
                    <tr
                      key={`${a.designation}-${a.time}`}
                      className={`border-t border-border ${Date.parse(a.time) < nowMs ? 'text-muted' : ''}`}
                    >
                      <td className="whitespace-nowrap px-3 py-2 tabular-nums">{dayTime(a.time)}</td>
                      <td className="px-3 py-2">
                        <a
                          href={`https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(a.designation)}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {a.name}
                          <span className="sr-only"> (opens JPL's page in a new tab)</span>
                        </a>
                      </td>
                      <td className="px-3 py-2 tabular-nums">
                        {a.distanceLd.toFixed(2)} LD
                        <span className="block text-xs text-muted">{Math.round(a.distanceKm).toLocaleString('en-US')} km</span>
                      </td>
                      <td className="px-3 py-2 tabular-nums">{a.speedKmS.toFixed(1)} km/s</td>
                      <td className="px-3 py-2">{size(a)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

        </>
      )}

      <section aria-labelledby="close-heading" className="mt-14">
        <h2 id="close-heading" className="text-3xl">
          How close is close?
        </h2>
        <p className="mt-3 max-w-3xl">
          Distances here are from the centre of the Earth, in lunar distances (LD): one LD is the Moon’s average distance,{' '}
          {LD_KM.toLocaleString('en-US')} km. The list stops at 0.05 au, one twentieth of the Earth–Sun distance, because that is the line
          astronomers use for “potentially hazardous”.
        </p>
        <div className="mt-4 overflow-x-auto" role="region" aria-labelledby="close-heading" tabIndex={0}>
          <table className="w-full max-w-3xl text-left text-sm" id="distance-scale">
            <caption className="sr-only">Distances from Earth compared, in kilometres and lunar distances</caption>
            <thead className="text-muted">
              <tr>
                <th scope="col" className="py-1 pr-4 font-medium">
                  What
                </th>
                <th scope="col" className="py-1 pr-4 font-medium">
                  From Earth’s centre
                </th>
                <th scope="col" className="py-1 font-medium">
                  Lunar distances
                </th>
              </tr>
            </thead>
            <tbody>
              {DISTANCES.map((d) => (
                <tr key={d.what} className="border-t border-border">
                  <th scope="row" className="py-1.5 pr-4 text-left font-normal">
                    {d.what}
                  </th>
                  <td className="py-1.5 pr-4 tabular-nums">{Math.round(d.km).toLocaleString('en-US')} km</td>
                  <td className="py-1.5 tabular-nums">{ldText(d.km)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <dl className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">What “potentially hazardous” means</dt>
            <dd className="mt-1 text-muted">
              A label about the orbit, not a warning. An asteroid is potentially hazardous when its orbit comes within 0.05 au of Earth’s
              orbit at some point (the minimum orbit intersection distance) and it is bright enough, absolute magnitude 22 or less, to be
              roughly 140 metres or wider. Both have to be true. Most such asteroids will not come near Earth for centuries, because Earth and
              the asteroid are rarely at that point of their orbits at the same time.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Near-Earth objects</dt>
            <dd className="mt-1 text-muted">
              Any asteroid or comet whose orbit brings it within 1.3 au of the Sun, a little beyond Earth’s orbit. Over 35,000 near-Earth
              asteroids are known. Those 1 km and larger, which could cause damage worldwide, are thought to be almost all found; most of the
              140-metre ones, which could destroy a region, are not yet.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">How NASA’s Sentry works</dt>
            <dd className="mt-1 text-muted">
              Every time a near-Earth object is observed, Sentry works out the range of orbits that fit all the sightings so far, follows
              them 100 years ahead, and lists any that meet Earth, with the chance of each. ESA runs its own system, Aegis, and the two lists
              are compared. An object is removed once new sightings rule out every possible impact.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">The Torino scale in colours</dt>
            <dd className="mt-1 text-muted">
              White is 0, green is 1, yellow is 2 to 4 (worth astronomers’ attention), orange is 5 to 7 (threatening) and red is 8 to 10
              (a certain collision). The highest rating any object has had is 4, for Apophis in December 2004, before older images found
              later ruled out a hit in 2029.
            </dd>
          </div>
        </dl>
      </section>

      <PlanetaryDefense />

      <section aria-labelledby="read-heading" className="mt-14">
        <h2 id="read-heading" className="text-3xl">
          How to read this
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Why sizes are ranges</dt>
            <dd className="mt-1 text-muted">
              Most of these objects have only been seen as points of light. Their size is worked out from brightness, which depends on
              how dark or shiny the surface is, so the honest answer is a range.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Small and close is common</dt>
            <dd className="mt-1 text-muted">
              Objects a few metres across pass closer than the Moon many times a year. Most are only found days before, which is why the
              list grows.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Times</dt>
            <dd className="mt-1 text-muted">
              JPL gives times in TDB, about a minute ahead of UTC. Shown here in your time zone, to the minute.
            </dd>
          </div>
        </dl>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Data:{' '}
        <a href="https://ssd-api.jpl.nasa.gov/doc/cad.html" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
          NASA/JPL SBDB Close Approach Data API <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        . Size ranges are calculated here from JPL's brightness values, assuming surface reflectivity between 5% and 25%.
      </p>
    </div>
  );
}

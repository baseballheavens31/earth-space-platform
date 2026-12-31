import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProviderError } from '@esi/core';
import { parseGp, predictPasses, type OmmRecord, type Pass } from '@esi/core/passes';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { compass8 } from '../lib/batch5';
import { CELESTRAK_BASE } from '../lib/config';

const HUBBLE = 20580;
const NAMES: Record<number, string> = { 20580: 'Hubble Space Telescope', 25544: 'International Space Station', 48274: 'Tiangong space station' };

async function loadVisual(signal: AbortSignal): Promise<OmmRecord[]> {
  let r: Response;
  try {
    r = await fetch(`${CELESTRAK_BASE}/NORAD/elements/gp.php?GROUP=visual&FORMAT=json`, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach CelesTrak for satellite orbits.');
  }
  if (!r.ok) throw new ProviderError('http', `CelesTrak responded with an error (HTTP ${r.status}).`, r.status);
  return parseGp(await r.json());
}

const tidy = (o: OmmRecord) => NAMES[o.NORAD_CAT_ID] ?? o.OBJECT_NAME.replace(/\s+R\/B$/, ' rocket body').replace(/\bDEB\b/, 'debris');

export default function BrightSatellitesPage() {
  usePageTitle('Bright satellites to see tonight, including Hubble');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const q = usePolled(useCallback((s: AbortSignal) => loadVisual(s), []), 6 * 3_600_000, 'satellite orbits');
  const hourKey = Math.floor(nowMs / 3_600_000);
  const passes = useMemo(() => {
    if (!mounted || !q.data) return [];
    const start = new Date(hourKey * 3_600_000);
    const out: { o: OmmRecord; p: Pass }[] = [];
    for (const o of q.data) for (const p of predictPasses(o, place.lat, place.lon, start, 24, 25, 30)) if (p.visible && p.visiblePeak) out.push({ o, p });
    return out.sort((a, b) => (a.p.visibleFrom ?? a.p.start).time.getTime() - (b.p.visibleFrom ?? b.p.start).time.getTime());
  }, [mounted, q.data, place.lat, place.lon, hourKey]);
  const hubble = passes.filter((x) => x.o.NORAD_CAT_ID === HUBBLE);
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit', timeZone: place.tz ?? undefined }).format(d);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Spaceflight', to: '/iss-tracker' }, { label: 'Bright satellites tonight' }]}
        title="Bright satellites to see tonight"
        lede="Visible passes in the next 24 hours of the 100 or so brightest satellites, including the Hubble Space Telescope and old rocket stages, worked out from today’s orbits for where you are."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Loading satellite orbits…" />}
      {q.error && !q.data && <ErrorState title="Satellite orbits are unavailable" message={q.error.message} onRetry={q.refresh} />}

      {q.data && mounted && (
        <>
          <section aria-labelledby="hst-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="hst-heading" className="text-2xl">
              {hubble.length ? `Hubble passes over ${place.name} ${hubble.length === 1 ? 'once' : `${hubble.length} times`} tonight` : `Hubble is not visible from ${place.name} in the next 24 hours`}
            </h2>
            <p className="mt-2">
              {hubble.length
                ? `First visible at ${fmt(hubble[0]!.p.visibleFrom!.time)}, rising to ${Math.round(hubble[0]!.p.visiblePeak!.altitudeDeg)}° in the ${compass8(hubble[0]!.p.visiblePeak!.azimuthDeg)}.`
                : 'Hubble orbits only 28.5° either side of the equator, so it never rises far above the horizon from places much farther north or south than that.'}
            </p>
          </section>

          <section aria-labelledby="list-heading" className="mt-10">
            <h2 id="list-heading" className="text-2xl">
              Every visible pass, in time order
            </h2>
            {passes.length === 0 ? (
              <p className="mt-2">No bright satellites rise above 25° in a dark sky in the next 24 hours here.</p>
            ) : (
              <ol className="mt-3 list-none p-0">
                {passes.slice(0, 60).map(({ o, p }) => (
                  <li key={`${o.NORAD_CAT_ID}-${p.start.time.getTime()}`} className="grid gap-1 border-t border-border py-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
                    <span className="font-display text-lg">{fmt(p.visibleFrom!.time)}</span>
                    <span>
                      <span className="font-medium">{tidy(o)}</span>
                      <span className="block text-sm text-muted">
                        From the {compass8(p.visibleFrom!.azimuthDeg)}, highest {Math.round(p.visiblePeak!.altitudeDeg)}° in the {compass8(p.visiblePeak!.azimuthDeg)}, gone by{' '}
                        {fmt(p.visibleUntil!.time)}
                        {p.endReason === 'shadow' ? ' into Earth’s shadow' : ''}.
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
            {passes.length > 60 && <p className="mt-2 text-sm text-muted">Showing the next 60 of {passes.length}.</p>}
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">How to spot one</h2>
        <p className="mt-3">
          A satellite looks like a steady star sliding across the sky in a few minutes, with no blinking lights (blinking means a plane). They shine by reflected
          sunlight, so you see them for an hour or two after dusk and before dawn, when you are in darkness but they are still in sunlight high above. Many fade out
          partway across as they enter Earth’s shadow.
        </p>
        <p className="mt-3">
          For the space stations see the <Link to="/iss-tracker">ISS tracker</Link>, and for Starlink trains the <Link to="/starlink">Starlink page</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Orbits: CelesTrak “visual” group (US Space Force elements), worked out in your browser with SGP4. Times can drift by a minute or two as orbits age.</p>
      </section>
    </div>
  );
}

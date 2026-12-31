import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { rScale } from '../lib/batch11';
import { SWPC_BASE, SWPC_IMAGES_BASE } from '../lib/config';

const R_WORDS = [
  'Shortwave radio is working normally.',
  'R1 minor: weak or brief loss of HF radio on the sunlit side.',
  'R2 moderate: limited HF blackout on the sunlit side for tens of minutes.',
  'R3 strong: wide HF blackout for about an hour on the sunlit side; low-frequency navigation degraded.',
  'R4 severe: HF blackout over most of the sunlit side for one to two hours.',
  'R5 extreme: complete HF blackout on the whole sunlit side for hours.',
];

async function loadXray(signal: AbortSignal) {
  let r: Response;
  try {
    r = await fetch(`${SWPC_BASE}/json/goes/primary/xrays-6-hour.json`, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the NOAA Space Weather Prediction Center.');
  }
  if (!r.ok) throw new ProviderError('http', `NOAA SWPC responded with an error (HTTP ${r.status}).`, r.status);
  const rows = (await r.json()) as { time_tag?: string; flux?: number; energy?: string }[];
  const long = rows.filter((x) => x.energy === '0.1-0.8nm' && typeof x.flux === 'number' && x.flux > 0 && x.time_tag);
  const last = long[long.length - 1];
  const peak = long.reduce<(typeof long)[number] | undefined>((a, x) => (!a || x.flux! > a.flux! ? x : a), undefined);
  return { last: last ? { t: Date.parse(last.time_tag!), flux: last.flux! } : null, peak: peak ? { t: Date.parse(peak.time_tag!), flux: peak.flux! } : null };
}

export default function RadioBlackoutPage() {
  usePageTitle('Radio blackout and GPS impact map: solar flares now');
  const nowMs = useNow(60_000);
  const [imgOk, setImgOk] = useState(true);
  const q = usePolled(useCallback((s: AbortSignal) => loadXray(s), []), 60_000, 'X-ray flux');
  const stamp = Math.floor(nowMs / 120_000);
  const now = q.data?.last ? rScale(q.data.last.flux) : null;
  const peak = q.data?.peak ? rScale(q.data.peak.flux) : null;
  const fmt = useMemo(() => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }), []);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Aurora and space weather', to: '/aurora-forecast' }, { label: 'Radio blackout map' }]}
        title="Radio blackouts from solar flares"
        lede="Whether a solar flare is disrupting shortwave radio right now, where on Earth it is worst, and what it means for radio, aircraft and GPS, from NOAA’s live data."
      />

      {q.loading && !q.data && <LoadingBlock label="Reading the X-ray sensors…" />}
      {q.error && !q.data && <ErrorState title="X-ray data is unavailable" message={q.error.message} onRetry={q.refresh} />}

      {now && (
        <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
          <h2 id="sum-heading" className="text-2xl">
            {now.r === 0 ? 'No radio blackout now' : `R${now.r} radio blackout in progress`}
          </h2>
          <p className="mt-2">
            {R_WORDS[now.r]} Solar X-rays now: class {now.flare} ({fmt.format(new Date(q.data!.last!.t))}).
            {peak && peak.r > 0 && peak.flare !== now.flare ? ` Strongest in the last 6 hours: ${peak.flare} at ${fmt.format(new Date(q.data!.peak!.t))} (R${peak.r}).` : ''}
          </p>
        </section>
      )}

      <figure className="mt-8">
        {imgOk ? (
          <img
            src={`${SWPC_IMAGES_BASE}/animations/d-rap/global/latest.png?t=${stamp}`}
            alt="NOAA D-RAP map of how much high-frequency radio is absorbed around the world right now; the absorbed region sits on the sunlit side and over the poles."
            width={1024}
            height={612}
            loading="lazy"
            onError={() => setImgOk(false)}
            className="w-full max-w-4xl rounded-lg bg-black"
          />
        ) : (
          <p className="max-w-prose border-l-4 border-border bg-surface px-5 py-4">The absorption map is not available right now.</p>
        )}
        <figcaption className="mt-2 max-w-prose text-sm text-muted">NOAA D-RAP (D-region absorption prediction): coloured areas show the highest radio frequency that is badly absorbed. Most of the time the map is nearly blank.</figcaption>
      </figure>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Who is affected</h2>
        <p className="mt-3">
          X-rays from a flare reach Earth in about eight minutes and thicken the lowest layer of the ionosphere on the side facing the Sun, which soaks up
          high-frequency (shortwave) radio. That affects ham radio operators, ships and aircraft over oceans, and some emergency services. Blackouts last from minutes
          to a few hours and end when the flare fades.
        </p>
        <p className="mt-3">
          GPS uses higher frequencies and usually keeps working through a radio blackout; it is geomagnetic storms a day or two later that can degrade GPS accuracy,
          along with bringing the aurora. See those on <Link to="/aurora-forecast">aurora and space weather</Link>, and the Sun itself on <Link to="/sun-today">the Sun today</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Data: GOES X-ray sensor (0.1–0.8 nm) and D-RAP, NOAA Space Weather Prediction Center. R scale per NOAA’s space weather scales.</p>
      </section>
    </div>
  );
}

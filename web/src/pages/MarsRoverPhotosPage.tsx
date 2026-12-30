import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { parseCuriosity, parsePerseverance, type RoverImage } from '../lib/batch11';
import { MARS_RAW_BASE } from '../lib/config';

async function getJson(url: string, signal: AbortSignal) {
  let r: Response;
  try {
    r = await fetch(url, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach NASA’s raw image service.');
  }
  if (!r.ok) throw new ProviderError('http', `NASA’s raw image service responded with an error (HTTP ${r.status}).`, r.status);
  return r.json();
}

async function load(signal: AbortSignal) {
  const [p, c] = await Promise.all([
    getJson(`${MARS_RAW_BASE}/rss/api/?feed=raw_images&category=mars2020&feedtype=json&num=24&order=sol+desc`, signal).then((b) => parsePerseverance(b, new URL(MARS_RAW_BASE).origin)).catch(() => [] as RoverImage[]),
    getJson(`${MARS_RAW_BASE}/api/v1/raw_image_items/?order=sol%20desc&per_page=24&condition_1=msl:mission&extended=thumbnail::sample_type::noteq`, signal).then((b) => parseCuriosity(b, new URL(MARS_RAW_BASE).origin)).catch(() => [] as RoverImage[]),
  ]);
  if (p.length === 0 && c.length === 0) throw new ProviderError('network', 'NASA’s raw image feeds did not return any pictures.');
  return { p, c };
}

export default function MarsRoverPhotosPage() {
  usePageTitle('Latest Mars rover photos from Perseverance and Curiosity');
  const [rover, setRover] = useState<'Perseverance' | 'Curiosity'>('Perseverance');
  const q = usePolled(useCallback((s: AbortSignal) => load(s), []), 60 * 60_000, 'rover images');
  const list = rover === 'Perseverance' ? q.data?.p ?? [] : q.data?.c ?? [];
  const latest = list[0];
  const fmt = (iso: string) => (iso ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso.endsWith('Z') ? iso : `${iso}Z`)) : '');

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Spaceflight', to: '/spacecraft' }, { label: 'Mars rover photos' }]}
        title="Latest photos from Mars"
        lede="The newest raw pictures sent back by NASA’s Perseverance and Curiosity rovers, usually within a day or two of being taken on Mars."
      />

      <div role="group" aria-label="Rover" className="mt-6 flex flex-wrap gap-2">
        {(['Perseverance', 'Curiosity'] as const).map((r) => (
          <button key={r} type="button" aria-pressed={rover === r} onClick={() => setRover(r)} className={`rounded-lg border px-3 py-1.5 ${rover === r ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
            {r}
          </button>
        ))}
      </div>

      {q.loading && !q.data && <LoadingBlock label="Downloading pictures from Mars…" />}
      {q.error && !q.data && <ErrorState title="Rover pictures are unavailable" message={q.error.message} onRetry={q.refresh} />}

      {latest && (
        <>
          <p className="mt-6">
            {rover}’s latest: sol {latest.sol} (Mars day {latest.sol} of the mission), taken {fmt(latest.taken)}.
          </p>
          <ul className="mt-4 grid list-none gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4">
            {list.map((i) => (
              <li key={i.large}>
                <a href={i.link ?? i.large} rel="noopener" className="block">
                  <img src={i.thumb} alt={`${rover} ${i.camera} image, sol ${i.sol}`} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-lg bg-black object-cover" />
                </a>
                <span className="mt-1 block text-sm text-muted">{i.camera}, sol {i.sol}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About these pictures</h2>
        <p className="mt-3">
          These are raw images, straight from the rovers: many are black and white, some are small thumbnails or engineering shots, and colours are not corrected. A
          sol is a Martian day, 24 hours and 40 minutes. Curiosity has been exploring Gale Crater since 2012; Perseverance has been in Jezero Crater since 2021,
          collecting rock samples for a future return to Earth.
        </p>
        <p className="mt-3">
          See what sunset looks like there on <Link to="/sunrise-on-other-planets">sunrise on other planets</Link>, and where Mars is now on the <Link to="/planetary-positions">solar system map</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Images: NASA/JPL-Caltech (Perseverance) and NASA/JPL-Caltech/MSSS (Curiosity), public raw image releases. Tap an image for NASA’s full page.</p>
      </section>
    </div>
  );
}

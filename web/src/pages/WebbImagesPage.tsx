import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { parseWebbFeed, type WebbImage } from '../lib/batch12';
import { WEBB_FEED_URL } from '../lib/config';

async function load(signal: AbortSignal): Promise<WebbImage[]> {
  const r = await fetch(WEBB_FEED_URL, { signal });
  if (!r.ok) throw new Error(`ESA’s Webb image feed did not load (HTTP ${r.status}).`);
  const origin = new URL(WEBB_FEED_URL).origin;
  const list = parseWebbFeed(await r.text(), origin === 'https://esawebb.org' ? undefined : origin);
  if (!list.length) throw new Error('ESA’s Webb image feed had no pictures in it.');
  return list;
}

const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

export default function WebbImagesPage() {
  usePageTitle('Latest James Webb Space Telescope images');
  const q = usePolled(useCallback((s: AbortSignal) => load(s), []), 6 * 3_600_000, 'Webb images');
  const list = q.data ?? [];
  const [lead, ...rest] = list;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Spaceflight', to: '/spacecraft' }, { label: 'Webb images' }]}
        title="Latest pictures from the Webb telescope"
        lede="The newest images released from the James Webb Space Telescope, the largest telescope in space, which sees in infrared light from a million miles away."
      />

      {q.loading && !q.data && <LoadingBlock label="Loading the latest Webb images…" />}
      {q.error && !q.data && <ErrorState title="Webb images are unavailable" message={q.error.message} onRetry={q.refresh} />}

      {lead && (
        <article className="mt-8 grid gap-6 lg:grid-cols-[3fr_2fr]">
          <a href={lead.link} rel="noopener" className="block">
            <img src={lead.image} alt={lead.alt || lead.title} className="w-full rounded-2xl bg-black" decoding="async" />
          </a>
          <div>
            <h2 className="text-2xl">{lead.title}</h2>
            {lead.date && <p className="mt-1 text-sm text-muted">Released {dateFmt.format(new Date(lead.date))}</p>}
            {lead.summary && <p className="mt-3">{lead.summary}</p>}
            <p className="mt-3"><a href={lead.link} rel="noopener">Full story and image sizes at ESA/Webb</a></p>
          </div>
        </article>
      )}

      {rest.length > 0 && (
        <section aria-labelledby="more-heading" className="mt-12">
          <h2 id="more-heading" className="text-2xl">Recent releases</h2>
          <ul className="mt-4 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((w) => (
              <li key={w.link}>
                <a href={w.link} rel="noopener" className="block">
                  <img src={w.image} alt={w.alt || w.title} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-xl bg-black object-cover" />
                </a>
                <h3 className="mt-2 font-medium">{w.title}</h3>
                {w.date && <p className="text-sm text-muted">{dateFmt.format(new Date(w.date))}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About Webb’s pictures</h2>
        <p className="mt-3">
          Webb launched on 25 December 2021 and orbits the Sun near a point about 1.5 million km (930,000 miles) beyond Earth. Its 6.5 metre gold-coated
          mirror collects infrared light, which passes through dust that hides newborn stars and arrives stretched from the most distant galaxies. Our eyes
          cannot see infrared, so each image is given colours: shorter infrared wavelengths are usually shown blue and longer ones red.
        </p>
        <p className="mt-3">
          See where the planets are on the <Link to="/planetary-positions">solar system map</Link> and how far light travels in the <Link to="/light-travel-time">light travel time</Link> tool.
        </p>
        <p className="mt-4 text-sm text-muted">
          Images and text: ESA/Webb, NASA &amp; CSA, released under Creative Commons Attribution 4.0; individual images also credit their science teams on
          each page. Descriptions read aloud by screen readers are ESA/Webb’s own image descriptions.
        </p>
      </section>
    </div>
  );
}

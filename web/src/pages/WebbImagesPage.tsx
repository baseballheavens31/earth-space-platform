import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AU_KM, lightSeconds, parseSpacecraft, spacecraftAt } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { parseWebbFeed, type WebbImage } from '../lib/batch12';
import { fetchCached } from '../lib/cache';
import { WEBB_FEED_URL } from '../lib/config';
import { signalDuration } from '../lib/spacecraftView';
import { instrumentsIn, WEBB_FIRST_IMAGES, WEBB_INSTRUMENTS, WEBB_LAUNCH, wholeDays, type WebbInstrument } from '../lib/webbView';

async function load(signal: AbortSignal): Promise<WebbImage[]> {
  const r = await fetch(WEBB_FEED_URL, { signal });
  if (!r.ok) throw new Error(`ESA’s Webb image feed did not load (HTTP ${r.status}).`);
  const origin = new URL(WEBB_FEED_URL).origin;
  const list = parseWebbFeed(await r.text(), origin === 'https://esawebb.org' ? undefined : origin);
  if (!list.length) throw new Error('ESA’s Webb image feed had no pictures in it.');
  return list;
}

function Tags({ title }: { title: string }) {
  const list = instrumentsIn(title);
  if (!list.length) return null;
  return (
    <p className="mt-1 flex flex-wrap gap-1.5">
      {list.map((k) => (
        <span key={k} className="rounded-full border border-border px-2 py-0.5 text-xs" title={WEBB_INSTRUMENTS[k].full}>
          {k}
        </span>
      ))}
    </p>
  );
}

const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

export default function WebbImagesPage() {
  usePageTitle('Latest James Webb Space Telescope images');
  const q = usePolled(useCallback((s: AbortSignal) => load(s), []), 6 * 3_600_000, 'Webb images');
  const now = useNow(1000);
  const where = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const c = await fetchCached('jpl-spacecraft', signal);
      return parseSpacecraft(c.body).find((x) => x.name === 'James Webb Space Telescope') ?? null;
    }, []),
    6 * 3_600_000,
    'Webb position',
  );
  const at = where.data ? spacecraftAt(where.data, now) : null;
  const all = q.data ?? [];
  const [lead, ...recent] = all;
  const used = useMemo(() => (Object.keys(WEBB_INSTRUMENTS) as WebbInstrument[]).filter((k) => recent.some((w) => instrumentsIn(w.title).includes(k))), [recent]);
  const [inst, setInst] = useState<WebbInstrument | null>(null);
  const rest = inst ? recent.filter((w) => instrumentsIn(w.title).includes(inst)) : recent;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Spaceflight', to: '/spacecraft' }, { label: 'Webb images' }]}
        title="Latest pictures from the Webb telescope"
        lede="The newest images released from the James Webb Space Telescope, the largest telescope in space, which sees in infrared light from a million miles away."
      />

      <section aria-labelledby="where-heading" className="mt-6 max-w-3xl border-l-4 border-accent bg-surface px-5 py-4" data-testid="webb-where">
        <h2 id="where-heading" className="text-sm font-medium text-muted">Where is Webb now?</h2>
        {at ? (
          <p className="mt-1">
            <span className="font-display text-2xl tabular-nums">{Math.round(at.earthAu * AU_KM).toLocaleString('en-US')} km</span>{' '}
            ({Math.round(at.earthAu * AU_KM * 0.621371).toLocaleString('en-US')} miles) from Earth, about {(at.earthAu * AU_KM / 384_400).toFixed(1)} times as far as the
            Moon. Its pictures take {signalDuration(lightSeconds(at.earthAu))} to reach us by radio.
          </p>
        ) : (
          <p className="mt-1">Near the Sun–Earth L2 point, about 1.5 million km (930,000 miles) beyond Earth, on the side away from the Sun.</p>
        )}
        <p className="mt-2 text-sm">
          In space for {wholeDays(WEBB_LAUNCH, now).toLocaleString('en-US')} days since its launch on 25 December 2021; taking science pictures since 12 July 2022,{' '}
          {wholeDays(WEBB_FIRST_IMAGES, now).toLocaleString('en-US')} days ago. Distance from NASA JPL Horizons; see every probe on the <Link to="/spacecraft">spacecraft tracker</Link>.
        </p>
      </section>

      {q.loading && !q.data && <LoadingBlock label="Loading the latest Webb images…" />}
      {q.error && !q.data && <ErrorState title="Webb images are unavailable" message={q.error.message} onRetry={q.refresh} />}

      {lead && (
        <article className="mt-8 grid gap-6 lg:grid-cols-[3fr_2fr]">
          <a href={lead.link} rel="noopener" className="block">
            <img src={lead.image} alt={lead.alt || lead.title} className="w-full rounded-2xl bg-black" decoding="async" />
          </a>
          <div>
            <p className="text-sm font-medium text-muted">Newest release</p>
            <h2 className="text-2xl">{lead.title}</h2>
            <Tags title={lead.title} />
            {lead.date && <p className="mt-1 text-sm text-muted">Released {dateFmt.format(new Date(lead.date))}</p>}
            {lead.summary && <p className="mt-3">{lead.summary}</p>}
            <p className="mt-3"><a href={lead.link} rel="noopener">Full story and image sizes at ESA/Webb</a></p>
          </div>
        </article>
      )}

      {recent.length > 0 && (
        <section aria-labelledby="more-heading" className="mt-12">
          <h2 id="more-heading" className="text-2xl">Recent releases</h2>
          {used.length > 0 && (
            <div role="group" aria-label="Filter by instrument" className="mt-3 flex flex-wrap gap-2">
              {[null, ...used].map((k) => (
                <button key={k ?? 'all'} type="button" aria-pressed={inst === k} onClick={() => setInst(k)} className={`rounded-full border px-3 py-1 text-sm ${inst === k ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
                  {k ?? `All (${recent.length})`}
                </button>
              ))}
            </div>
          )}
          <p className="sr-only" aria-live="polite">{inst ? `${rest.length} releases with ${inst}` : ''}</p>
          <ul className="mt-4 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((w) => (
              <li key={w.link}>
                <a href={w.link} rel="noopener" className="block">
                  <img src={w.image} alt={w.alt || w.title} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-xl bg-black object-cover" />
                </a>
                <h3 className="mt-2 font-medium">{w.title}</h3>
                <Tags title={w.title} />
                {w.date && <p className="text-sm text-muted">{dateFmt.format(new Date(w.date))}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="inst-heading" className="mt-12">
        <h2 id="inst-heading" className="text-2xl">What each instrument sees</h2>
        <p className="mt-2 max-w-prose text-sm text-muted">Release titles name the instrument that took the picture. The same object can look very different in each.</p>
        <dl className="mt-4 grid max-w-4xl gap-x-8 gap-y-4 sm:grid-cols-2">
          {(Object.keys(WEBB_INSTRUMENTS) as WebbInstrument[]).map((k) => (
            <div key={k}>
              <dt className="font-medium">
                {k} <span className="font-normal text-muted">({WEBB_INSTRUMENTS[k].full}, {WEBB_INSTRUMENTS[k].range})</span>
              </dt>
              <dd className="mt-1 text-sm">{WEBB_INSTRUMENTS[k].what}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About Webb’s pictures</h2>
        <p className="mt-3">
          Webb launched on 25 December 2021 and orbits the Sun near a point about 1.5 million km (930,000 miles) beyond Earth. Its 6.5 metre gold-coated
          mirror collects infrared light, which passes through dust that hides newborn stars and arrives stretched from the most distant galaxies. Our eyes
          cannot see infrared, so each image is given colours: shorter infrared wavelengths are usually shown blue and longer ones red. The spikes on bright
          stars, usually eight, come from the edges of the 18 hexagonal mirror segments and the struts that hold the small secondary mirror.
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

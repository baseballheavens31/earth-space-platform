import { useCallback, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { parseCuriosity, parsePerseverance, type RoverImage } from '../lib/batch11';
import { MARS_RAW_BASE } from '../lib/config';
import { missionSol, ROVER_SITES, roverLocalTime, solSpan, type Rover } from '../lib/marsSol';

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

const ROVERS: Rover[] = ['Perseverance', 'Curiosity'];
const dayFmt = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short' });

/** Sol to Earth date and back, for reading the sol numbers NASA puts on every picture. */
function SolConverter() {
  const id = useId();
  const [rover, setRover] = useState<Rover>('Perseverance');
  const [solText, setSolText] = useState('1000');
  const [dateText, setDateText] = useState('');
  const sol = Number(solText);
  const solOk = solText.trim() !== '' && Number.isInteger(sol) && sol >= 0 && sol <= 20_000;
  const span = solOk ? solSpan(rover, sol) : null;
  const d = /^\d{4}-\d{2}-\d{2}$/.test(dateText) ? new Date(`${dateText}T12:00:00Z`) : null;
  const landed = new Date(ROVER_SITES[rover].landing);
  const dSol = d && d >= landed ? missionSol(rover, d) : null;
  return (
    <section aria-labelledby={`${id}-h`} className="mt-12">
      <h2 id={`${id}-h`} className="text-2xl">Sol to Earth date converter</h2>
      <p className="mt-2 max-w-prose text-sm text-muted">Every raw picture is labelled with the sol it was taken on. Turn a sol into an Earth date, or a date into the rover’s sol.</p>
      <div className="mt-4 grid max-w-3xl gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${id}-r`} className="block text-sm font-medium">Rover</label>
          <select id={`${id}-r`} value={rover} onChange={(e) => setRover(e.target.value as Rover)} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2">
            {ROVERS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-s`} className="block text-sm font-medium">Sol</label>
          <input id={`${id}-s`} type="number" inputMode="numeric" min={0} max={20000} value={solText} onChange={(e) => setSolText(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
        <div>
          <label htmlFor={`${id}-d`} className="block text-sm font-medium">Earth date</label>
          <input id={`${id}-d`} type="date" min={landed.toISOString().slice(0, 10)} value={dateText} onChange={(e) => setDateText(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
      </div>
      <div aria-live="polite" className="mt-4 max-w-3xl space-y-2">
        {span && (
          <p data-testid="sol-to-date">
            {rover}’s sol {sol} ran from <strong>{dayFmt.format(span.start)}</strong> to {dayFmt.format(span.end)}.
          </p>
        )}
        {!solOk && solText.trim() !== '' && <p>Type a whole number of sols from 0 up.</p>}
        {d && dSol !== null && (
          <p data-testid="date-to-sol">
            At noon UTC on {new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(d)} it was <strong>sol {dSol}</strong> for {rover}.
          </p>
        )}
        {d && dSol === null && <p>{rover} landed on {new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(landed)}; pick a later date.</p>}
      </div>
    </section>
  );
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
  const now = useNow(60_000);
  const [cam, setCam] = useState<string | null>(null);
  const all = rover === 'Perseverance' ? q.data?.p ?? [] : q.data?.c ?? [];
  const cams = useMemo(() => [...new Set(all.map((i) => i.camera))].sort(), [all]);
  const list = cam && cams.includes(cam) ? all.filter((i) => i.camera === cam) : all;
  const latest = all[0];
  const fmt = (iso: string) => (iso ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso.endsWith('Z') ? iso : `${iso}Z`)) : '');

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Spaceflight', to: '/spacecraft' }, { label: 'Mars rover photos' }]}
        title="Latest photos from Mars"
        lede="The newest raw pictures sent back by NASA’s Perseverance and Curiosity rovers, usually within a day or two of being taken on Mars."
      />

      <section aria-labelledby="today-heading" className="mt-6">
        <h2 id="today-heading" className="sr-only">What sol it is on Mars now</h2>
        <ul className="grid max-w-3xl list-none gap-4 p-0 sm:grid-cols-2">
          {ROVERS.map((r) => (
            <li key={r} className="border-l-4 border-accent bg-surface px-5 py-4" data-testid={`sol-now-${r}`}>
              <p className="text-sm text-muted">{r} in {ROVER_SITES[r].site} today</p>
              <p className="mt-1 font-display text-3xl tabular-nums">Sol {missionSol(r, new Date(now)).toLocaleString('en-US')}</p>
              <p className="mt-1 text-sm">Local time there: {roverLocalTime(r, new Date(now))} (Mars mean solar time)</p>
            </li>
          ))}
        </ul>
      </section>

      <div role="group" aria-label="Rover" className="mt-8 flex flex-wrap gap-2">
        {(['Perseverance', 'Curiosity'] as const).map((r) => (
          <button key={r} type="button" aria-pressed={rover === r} onClick={() => {
              setRover(r);
              setCam(null);
            }} className={`rounded-lg border px-3 py-1.5 ${rover === r ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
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
          {cams.length > 1 && (
            <div role="group" aria-label="Camera" className="mt-3 flex flex-wrap gap-2">
              {[null, ...cams].map((c) => (
                <button key={c ?? 'all'} type="button" aria-pressed={(cam && cams.includes(cam) ? cam : null) === c} onClick={() => setCam(c)} className={`rounded-full border px-3 py-1 text-sm ${(cam && cams.includes(cam) ? cam : null) === c ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
                  {c ?? `All cameras (${all.length})`}
                </button>
              ))}
            </div>
          )}
          <ul className="mt-4 grid list-none gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4">
            {list.map((i) => (
              <li key={i.large}>
                <a href={i.link ?? i.large} rel="noopener" className="block">
                  <img src={i.thumb} alt={`${rover} ${i.camera} image, sol ${i.sol}`} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-lg bg-black object-cover" />
                </a>
                <span className="mt-1 block text-sm text-muted">{i.camera}, sol {i.sol}{i.taken ? ` · ${fmt(i.taken)}` : ''}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <SolConverter />

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About these pictures</h2>
        <p className="mt-3">
          These are raw images, straight from the rovers: many are black and white, some are small thumbnails or engineering shots, and colours are not corrected. A
          sol is a Martian day, 24 hours and 40 minutes. Curiosity has been exploring Gale Crater since 2012; Perseverance has been in Jezero Crater since 2021,
          collecting rock samples for a future return to Earth.
        </p>
        <p className="mt-3">
          Each rover counts sols from its landing day, sol 0, and a new sol starts at local midnight at its site, so the two rovers’ sols change at different
          moments. We work them out with the Mars Sol Date, the same clock NASA’s Mars24 uses; local time is mean solar time, which can differ from a sundial by
          up to about 50 minutes over the Martian year.
        </p>
        <p className="mt-3">
          See what sunset looks like there on <Link to="/sunrise-on-other-planets">sunrise on other planets</Link>, and where Mars is now on the <Link to="/planetary-positions">solar system map</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Images: NASA/JPL-Caltech (Perseverance) and NASA/JPL-Caltech/MSSS (Curiosity), public raw image releases. Tap an image for NASA’s full page.</p>
      </section>
    </div>
  );
}

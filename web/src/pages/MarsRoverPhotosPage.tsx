import { useCallback, useId, useMemo, useState } from 'react';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { parseCuriosity, parsePerseverance, type RoverImage } from '../lib/batch11';
import { MARS_RAW_BASE } from '../lib/config';
import { missionSol, ROVER_SITES, roverLocalTime, solSpan, type Rover } from '../lib/marsSol';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { MARS_PHOTOS_MESSAGES, type MarsPhotosMessages } from '../i18n/messages/marsPhotos';
import { Rich, T06Faq, t06Crumbs } from '../i18n/batches/t06Ui';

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

/** Sol to Earth date and back, for reading the sol numbers NASA puts on every picture. */
function SolConverter({ m }: { m: MarsPhotosMessages }) {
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
      <h2 id={`${id}-h`} className="text-2xl">
        {m.convHeading}
      </h2>
      <p className="mt-2 max-w-prose text-sm text-muted">{m.convIntro}</p>
      <div className="mt-4 grid max-w-3xl gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${id}-r`} className="block text-sm font-medium">
            {m.rover}
          </label>
          <select id={`${id}-r`} value={rover} onChange={(e) => setRover(e.target.value as Rover)} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2">
            {ROVERS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-s`} className="block text-sm font-medium">
            {m.sol}
          </label>
          <input id={`${id}-s`} type="number" inputMode="numeric" min={0} max={20000} value={solText} onChange={(e) => setSolText(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
        <div>
          <label htmlFor={`${id}-d`} className="block text-sm font-medium">
            {m.earthDate}
          </label>
          <input id={`${id}-d`} type="date" min={landed.toISOString().slice(0, 10)} value={dateText} onChange={(e) => setDateText(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
      </div>
      <div aria-live="polite" className="mt-4 max-w-3xl space-y-2">
        {span && (
          <p data-testid="sol-to-date">
            {m.solSpan(rover, sol)[0]}
            <strong>{m.spanStart(span.start)}</strong>
            {m.solSpan(rover, sol)[1]}
            {m.spanStart(span.end)}
            {m.solSpan(rover, sol)[2]}
          </p>
        )}
        {!solOk && solText.trim() !== '' && <p>{m.badSol}</p>}
        {d && dSol !== null && (
          <p data-testid="date-to-sol">
            {m.dateToSol(d, dSol, rover)[0]}
            <strong>{m.dateToSol(d, dSol, rover)[1]}</strong>
            {m.dateToSol(d, dSol, rover)[2]}
          </p>
        )}
        {d && dSol === null && <p>{m.landedOn(rover, landed)}</p>}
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
  const { locale } = useI18n();
  const m = MARS_PHOTOS_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const [rover, setRover] = useState<'Perseverance' | 'Curiosity'>('Perseverance');
  const q = usePolled(useCallback((s: AbortSignal) => load(s), []), 60 * 60_000, 'rover images');
  const now = useNow(60_000);
  const [cam, setCam] = useState<string | null>(null);
  const all = rover === 'Perseverance' ? q.data?.p ?? [] : q.data?.c ?? [];
  const cams = useMemo(() => [...new Set(all.map((i) => i.camera))].sort(), [all]);
  const list = cam && cams.includes(cam) ? all.filter((i) => i.camera === cam) : all;
  const latest = all[0];
  const fmt = (iso: string) => (iso ? m.day(new Date(iso.endsWith('Z') ? iso : `${iso}Z`)) : '');

  return (
    <div>
      <PageHeader
        crumbs={t06Crumbs(locale, [{ label: 'Home', to: '/' }, { label: 'Spaceflight', to: '/spacecraft' }, { label: 'Mars rover photos' }], m.crumb)}
        title={m.title}
        lede={m.lede}
      />

      <section aria-labelledby="today-heading" className="mt-6">
        <h2 id="today-heading" className="sr-only">
          {m.todayHeading}
        </h2>
        <ul className="grid max-w-3xl list-none gap-4 p-0 sm:grid-cols-2">
          {ROVERS.map((r) => (
            <li key={r} className="border-l-4 border-accent bg-surface px-5 py-4" data-testid={`sol-now-${r}`}>
              <p className="text-sm text-muted">{m.todayAt(r, m.site(ROVER_SITES[r].site))}</p>
              <p className="mt-1 font-display text-3xl tabular-nums">{m.solBig(missionSol(r, new Date(now)))}</p>
              <p className="mt-1 text-sm">{m.localTime(roverLocalTime(r, new Date(now)))}</p>
            </li>
          ))}
        </ul>
      </section>

      <div role="group" aria-label={m.roverGroup} className="mt-8 flex flex-wrap gap-2">
        {(['Perseverance', 'Curiosity'] as const).map((r) => (
          <button key={r} type="button" aria-pressed={rover === r} onClick={() => {
              setRover(r);
              setCam(null);
            }} className={`rounded-lg border px-3 py-1.5 ${rover === r ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
            {r}
          </button>
        ))}
      </div>

      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error &&
        !q.data &&
        (locale === 'en' ? (
          <ErrorState title={m.unavailable} message={q.error.message} onRetry={q.refresh} />
        ) : (
          <ErrorState title={m.unavailable} message={m.failed}>
            <button
              type="button"
              onClick={q.refresh}
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm font-medium hover:border-accent"
            >
              {m.retry}
            </button>
          </ErrorState>
        ))}

      {latest && (
        <>
          <p className="mt-6">{m.latest(rover, latest.sol, fmt(latest.taken))}</p>
          {cams.length > 1 && (
            <div role="group" aria-label={m.cameraGroup} className="mt-3 flex flex-wrap gap-2">
              {[null, ...cams].map((c) => (
                <button key={c ?? 'all'} type="button" aria-pressed={(cam && cams.includes(cam) ? cam : null) === c} onClick={() => setCam(c)} className={`rounded-full border px-3 py-1 text-sm ${(cam && cams.includes(cam) ? cam : null) === c ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
                  {c ? m.cam(c) : m.allCameras(all.length)}
                </button>
              ))}
            </div>
          )}
          <ul className="mt-4 grid list-none gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4">
            {list.map((i) => (
              <li key={i.large}>
                <a href={i.link ?? i.large} rel="noopener" className="block">
                  <img src={i.thumb} alt={m.imgAlt(rover, m.cam(i.camera), i.sol)} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-lg bg-black object-cover" />
                </a>
                <span className="mt-1 block text-sm text-muted">{m.caption(m.cam(i.camera), i.sol, i.taken ? fmt(i.taken) : '')}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <SolConverter m={m} />

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.aboutHeading}</h2>
        <p className="mt-3">{m.about1}</p>
        <p className="mt-3">{m.about2}</p>
        <p className="mt-3">
          <Rich text={m.about3} />
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <T06Faq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}

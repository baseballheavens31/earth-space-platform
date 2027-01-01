import { useCallback, useMemo, useState } from 'react';
import { AU_KM, lightSeconds, parseSpacecraft, spacecraftAt } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { richText } from '../components/PageFaq';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { parseWebbFeed, type WebbImage } from '../lib/batch12';
import { fetchCached } from '../lib/cache';
import { WEBB_FEED_URL } from '../lib/config';
import { instrumentsIn, WEBB_FIRST_IMAGES, WEBB_INSTRUMENTS, WEBB_LAUNCH, wholeDays, type WebbInstrument } from '../lib/webbView';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { WEBB_IMAGES_MESSAGES, type WebbImagesMessages } from '../i18n/messages/webbImages';

async function load(signal: AbortSignal): Promise<WebbImage[]> {
  const r = await fetch(WEBB_FEED_URL, { signal });
  if (!r.ok) throw new Error(`ESA’s Webb image feed did not load (HTTP ${r.status}).`);
  const origin = new URL(WEBB_FEED_URL).origin;
  const list = parseWebbFeed(await r.text(), origin === 'https://esawebb.org' ? undefined : origin);
  if (!list.length) throw new Error('ESA’s Webb image feed had no pictures in it.');
  return list;
}

function Tags({ title, m }: { title: string; m: WebbImagesMessages }) {
  const list = instrumentsIn(title);
  if (!list.length) return null;
  return (
    <p className="mt-1 flex flex-wrap gap-1.5">
      {list.map((k) => (
        <span key={k} className="rounded-full border border-border px-2 py-0.5 text-xs" title={m.instruments[k].full}>
          {k}
        </span>
      ))}
    </p>
  );
}

export default function WebbImagesPage() {
  const { locale, f } = useI18n();
  const m = WEBB_IMAGES_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const dateFmt = new Intl.DateTimeFormat(intl, { month: 'long', day: 'numeric', year: 'numeric' });
  const int = (n: number) => (locale === 'en' ? n.toLocaleString('en-US') : f.int(n));
  const signal = (sec: number) => (sec < 60 ? m.seconds(locale === 'en' ? sec.toFixed(1) : f.num(sec, 1)) : m.minutes(Math.round(sec / 60)));
  // Release texts come from ESA/Webb in English; mark them so screen readers pronounce them right.
  const en = locale === 'en' ? {} : { lang: 'en' };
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
        crumbs={
          locale === 'en'
            ? [{ label: 'Home', to: '/' }, { label: 'Spaceflight', to: '/spacecraft' }, { label: m.crumb }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      >
        {m.englishNote && <p className="mt-3 max-w-2xl text-sm text-muted">{m.englishNote}</p>}
      </PageHeader>

      <section aria-labelledby="where-heading" className="mt-6 max-w-3xl border-l-4 border-accent bg-surface px-5 py-4" data-testid="webb-where">
        <h2 id="where-heading" className="text-sm font-medium text-muted">{m.whereHeading}</h2>
        {at ? (
          <p className="mt-1">
            <span className="font-display text-2xl tabular-nums">{int(Math.round(at.earthAu * AU_KM))} km</span>{' '}
            {m.far(int(Math.round(at.earthAu * AU_KM * 0.621371)), locale === 'en' ? ((at.earthAu * AU_KM) / 384_400).toFixed(1) : f.num((at.earthAu * AU_KM) / 384_400, 1), signal(lightSeconds(at.earthAu)))}
          </p>
        ) : (
          <p className="mt-1">{m.atL2}</p>
        )}
        <p className="mt-2 text-sm">{richText(m.inSpace(int(wholeDays(WEBB_LAUNCH, now)), int(wholeDays(WEBB_FIRST_IMAGES, now))))}</p>
      </section>

      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && <ErrorState title={m.unavailable} message={locale === 'en' ? q.error.message : m.errorText} onRetry={q.refresh} />}

      {lead && (
        <article className="mt-8 grid gap-6 lg:grid-cols-[3fr_2fr]">
          <a href={lead.link} rel="noopener" className="block">
            <img src={lead.image} alt={lead.alt || lead.title} {...en} className="w-full rounded-2xl bg-black" decoding="async" />
          </a>
          <div>
            <p className="text-sm font-medium text-muted">{m.newest}</p>
            <h2 className="text-2xl" {...en}>
              {lead.title}
            </h2>
            <Tags title={lead.title} m={m} />
            {lead.date && <p className="mt-1 text-sm text-muted">{m.released(dateFmt.format(new Date(lead.date)))}</p>}
            {lead.summary && (
              <p className="mt-3" {...en}>
                {lead.summary}
              </p>
            )}
            <p className="mt-3">
              <a href={lead.link} rel="noopener" {...(locale === 'en' ? {} : { hrefLang: 'en' })}>
                {m.fullStory}
              </a>
            </p>
          </div>
        </article>
      )}

      {recent.length > 0 && (
        <section aria-labelledby="more-heading" className="mt-12">
          <h2 id="more-heading" className="text-2xl">{m.recentHeading}</h2>
          {used.length > 0 && (
            <div role="group" aria-label={m.filterLabel} className="mt-3 flex flex-wrap gap-2">
              {[null, ...used].map((k) => (
                <button key={k ?? 'all'} type="button" aria-pressed={inst === k} onClick={() => setInst(k)} className={`rounded-full border px-3 py-1 text-sm ${inst === k ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
                  {k ?? m.all(int(recent.length))}
                </button>
              ))}
            </div>
          )}
          <p className="sr-only" aria-live="polite">{inst ? m.filtered(rest.length, inst) : ''}</p>
          <ul className="mt-4 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((w) => (
              <li key={w.link}>
                <a href={w.link} rel="noopener" className="block">
                  <img src={w.image} alt={w.alt || w.title} {...en} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-xl bg-black object-cover" />
                </a>
                <h3 className="mt-2 font-medium" {...en}>
                  {w.title}
                </h3>
                <Tags title={w.title} m={m} />
                {w.date && <p className="text-sm text-muted">{dateFmt.format(new Date(w.date))}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="inst-heading" className="mt-12">
        <h2 id="inst-heading" className="text-2xl">{m.instHeading}</h2>
        <p className="mt-2 max-w-prose text-sm text-muted">{m.instNote}</p>
        <dl className="mt-4 grid max-w-4xl gap-x-8 gap-y-4 sm:grid-cols-2">
          {(Object.keys(WEBB_INSTRUMENTS) as WebbInstrument[]).map((k) => (
            <div key={k}>
              <dt className="font-medium">
                {k} <span className="font-normal text-muted">({m.instruments[k].full}, {m.instruments[k].range})</span>
              </dt>
              <dd className="mt-1 text-sm">{m.instruments[k].what}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.aboutHeading}</h2>
        <p className="mt-3">{m.about}</p>
        <p className="mt-3">{richText(m.seeAlso)}</p>
        <p className="mt-4 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </div>
  );
}

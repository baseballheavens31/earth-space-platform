import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { SolarFlares } from '../components/SolarFlares';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { SWPC_IMAGES_BASE } from '../lib/config';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { SUN_TODAY_MESSAGES, type SunTodayMessages } from '../i18n/messages/sunToday';
import { LocalFaq } from '../i18n/batches/t11Ui';

// GOES SUVI channels: wavelength in tenths of a nanometre, as SWPC names the folders.
const CHANNELS = [
  { id: '094', nm: 9.4 },
  { id: '131', nm: 13.1 },
  { id: '171', nm: 17.1 },
  { id: '195', nm: 19.5 },
  { id: '284', nm: 28.4 },
  { id: '304', nm: 30.4 },
] as const;

function SunPic({ ch: c, stamp, m, num }: { ch: (typeof CHANNELS)[number]; stamp: number; m: SunTodayMessages; num: (n: number, d: number) => string }) {
  const [failed, setFailed] = useState(false);
  const ch = { id: c.id, nm: `${num(c.nm, 1)} nm`, ...m.channels[c.id] };
  return (
    <figure className="rounded-2xl border border-border bg-surface p-3">
      {failed ? (
        <div className="flex aspect-square items-center justify-center rounded-full bg-black text-sm text-white">{m.unavailable}</div>
      ) : (
        <img
          src={`${SWPC_IMAGES_BASE}/animations/suvi/primary/${ch.id}/latest.png?t=${stamp}`}
          alt={m.imageAlt(ch.nm, ch.shows)}
          width={512}
          height={512}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="aspect-square w-full rounded-full bg-black object-cover"
        />
      )}
      <figcaption className="mt-3">
        <span className="font-medium">{ch.nm}</span> <span className="text-sm text-muted">({ch.temp})</span>
        <span className="block text-sm">{ch.shows}</span>
      </figcaption>
    </figure>
  );
}

export default function SunTodayPage() {
  const { locale, f } = useI18n();
  const m = SUN_TODAY_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(en ? 'The Sun today: live images in six colours of ultraviolet' : m.metaTitle);
  const nowMs = useNow(15 * 60_000);
  const stamp = Math.floor(nowMs / (15 * 60_000));
  const clockMs = useNow(60_000);

  return (
    <div>
      <PageHeader
        crumbs={
          en
            ? [{ label: 'Home', to: '/' }, { label: 'Aurora and space weather', to: '/aurora-forecast' }, { label: 'The Sun today' }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {CHANNELS.map((c) => (
          <SunPic key={c.id} ch={c} stamp={stamp} m={m} num={f.num} />
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">{m.refreshNote}</p>

      <section aria-labelledby="flares-heading" className="mt-12">
        <h2 id="flares-heading" className="text-2xl">
          {m.flaresHeading}
        </h2>
        <p className="mt-2 max-w-3xl text-muted">{m.flaresIntro}</p>
        <SolarFlares nowMs={clockMs} />
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whatHeading}</h2>
        {m.what.map((p) => (
          <p key={p.slice(0, 24)} className="mt-3">
            {p}
          </p>
        ))}
        <p className="mt-3">{m.safety}</p>
        {en ? (
          <p className="mt-3">
            See how active the Sun is over years on the <Link to="/solar-cycle">solar cycle tracker</Link>, what flares do to radio on the{' '}
            <Link to="/radio-blackout">radio blackout map</Link>, and what it all means for Earth on <Link to="/aurora-forecast">aurora and space weather</Link>.
          </p>
        ) : (
          <p className="mt-3">{m.links.map((x, i) => (x.to ? <Link key={i} to={x.to}>{x.text}</Link> : x.text))}</p>
        )}
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}

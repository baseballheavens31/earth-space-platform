import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { parseAuroraAt } from '@esi/core';
import { moonState, sunDay } from '@esi/core/sky';
import { localSolarEclipses } from '@esi/core/eclipses';
import { upcomingShowerPeaks } from '@esi/core/meteors';
import { useEarthquakeFeed } from '../hooks/useEarthquakeFeed';
import { usePolled } from '../hooks/usePolled';
import { fetchAuroraAt } from '../lib/cache';
import { PUBLIC_SITE_URL } from '../lib/config';
import { LOCALE_LIST, LOCALES, type Locale } from '../i18n/locales';
import { formats, type Formats } from '../i18n/format';
import { eclipseBase, twinFor } from '../i18n/twins';
import { WIDGET_MESSAGES, type WidgetMessages } from '../i18n/messages/widgets';

/**
 * Small cards for other websites to embed in an iframe: /embed/aurora, /embed/moon, /embed/earthquakes,
 * optionally with ?lat=&lon=&name=, ?theme=light and ?lang=es|pt|de|fr. No site header; each links back to the full page
 * (in the widget's language where that page is translated).
 * Not for search engines (X-Robots-Tag noindex in vercel.json).
 */
const SITE = PUBLIC_SITE_URL;

type W = { m: WidgetMessages; f: Formats; locale: Locale };
/** Link back: the translated page when there is one. */
const back = (locale: Locale, path: string) => `${SITE}${twinFor(path, locale) ?? path}`;

function Frame({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <div className="flex h-full min-h-[180px] flex-col justify-between rounded-xl border border-border bg-surface p-4 font-sans">
      <div>
        <h1 className="text-xs font-medium uppercase tracking-wide text-muted">{title}</h1>
        {children}
      </div>
      <a href={href} target="_blank" rel="noopener" className="mt-3 text-xs text-muted underline">
        Earth &amp; Space Intelligence
      </a>
    </div>
  );
}

function Aurora({ w, lat, lon, name }: { w: W; lat: number; lon: number; name: string }) {
  const { m } = w;
  const q = usePolled(
    useCallback((s: AbortSignal) => fetchAuroraAt(lat, lon, s).then(parseAuroraAt), [lat, lon]),
    10 * 60_000,
    'the aurora forecast',
    `${lat},${lon}`,
  );
  const a = q.data;
  const d = a
    ? a.chance >= 30
      ? { headline: m.auroraGood, detail: m.auroraOverhead(a.chance) }
      : a.chance >= 10
        ? { headline: m.auroraSome, detail: m.auroraOverhead(a.chance) }
        : a.polewardMax >= 10
          ? { headline: m.auroraLow, detail: m.auroraPoleward(a.polewardMax) }
          : { headline: m.auroraUnlikely, detail: a.chance > 0 ? m.auroraTooLow(a.chance) : m.auroraNone }
    : null;
  return (
    <Frame title={m.aurora(name)} href={`${back(w.locale, '/space-weather')}?lat=${lat}&lon=${lon}&name=${encodeURIComponent(name)}`}>
      {d ? (
        <>
          <p className="mt-1 font-display text-2xl leading-snug">{d.headline}</p>
          <p className="mt-1 text-sm">{d.detail}</p>
        </>
      ) : (
        <p className="mt-2 text-sm text-muted">{q.error ? m.forecastUnavailable : m.loading}</p>
      )}
    </Frame>
  );
}

function Moon({ w }: { w: W }) {
  const { m: t, f } = w;
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const m = useMemo(() => (now ? moonState(now) : null), [now]);
  return (
    <Frame title={t.moon} href={back(w.locale, w.locale === 'es' ? '/full-moons' : '/sky')}>
      {m && (
        <div className="mt-2 flex items-center gap-4">
          <svg viewBox="-50 -50 100 100" className="h-16 w-16 shrink-0" aria-hidden="true">
            <circle r="46" fill="#1b2438" />
            <path
              d={(() => {
                const k = Math.cos((m.phaseAngleDeg * Math.PI) / 180) * 46;
                const sweep = m.waxing ? 1 : 0;
                return `M0,-46 A46,46 0 0 ${sweep} 0,46 A${Math.abs(k)},46 0 0 ${k > 0 ? 1 - sweep : sweep} 0,-46`;
              })()}
              fill="#f1ecdd"
            />
          </svg>
          <div>
            <p className="font-display text-2xl leading-snug">{t.phases[m.phaseName] ?? m.phaseName}</p>
            <p className="text-sm">{t.lit(f.pct(m.illuminatedFraction))}</p>
          </div>
        </div>
      )}
    </Frame>
  );
}

function Quakes({ w }: { w: W }) {
  const { m, f } = w;
  const q = useEarthquakeFeed('4.5', 'day');
  const list = (q.data?.events ?? []).slice(0, 4);
  return (
    <Frame title={m.quakes} href={back(w.locale, '/earthquakes')}>
      {q.data ? (
        list.length ? (
          <ul className="mt-2 list-none space-y-1 p-0 text-sm">
            {list.map((e) => (
              <li key={e.id} className="flex gap-2">
                <strong className="w-9 shrink-0 tabular-nums">{e.ext.magnitude !== null ? f.num(e.ext.magnitude, 1) : ''}</strong>
                <span className="truncate">{e.place ?? e.title}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm">{m.noQuakes}</p>
        )
      ) : (
        <p className="mt-2 text-sm text-muted">{q.error ? m.unavailable : m.loading}</p>
      )}
    </Frame>
  );
}

function useToday(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  return now;
}

function SunTimes({ w, lat, lon, name }: { w: W; lat: number; lon: number; name: string }) {
  const { m, f } = w;
  const timeFmt = (d: Date | null) => (d ? f.time(d) : '—');
  const now = useToday();
  const d = useMemo(() => {
    if (!now) return null;
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    return sunDay(lat, lon, start);
  }, [now, lat, lon]);
  const mins = d?.sunrise && d?.sunset ? Math.round((d.sunset.getTime() - d.sunrise.getTime()) / 60_000) : null;
  return (
    <Frame title={m.sun(name)} href={`${back(w.locale, '/sunrise-sunset')}?lat=${lat}&lon=${lon}&name=${encodeURIComponent(name)}`}>
      {d && (
        <>
          <p className="mt-1 font-display text-2xl leading-snug">
            {timeFmt(d.sunrise)} – {timeFmt(d.sunset)}
          </p>
          <p className="mt-1 text-sm">{mins !== null ? m.daylight(Math.floor(mins / 60), mins % 60) : m.noRiseSet}</p>
          <p className="text-xs text-muted">{m.deviceTime}</p>
        </>
      )}
    </Frame>
  );
}

function NextEclipse({ w, lat, lon, name }: { w: W; lat: number; lon: number; name: string }) {
  const { m, f, locale } = w;
  const now = useToday();
  const e = useMemo(() => (now ? (localSolarEclipses(now, lat, lon, 1)[0] ?? null) : null), [now, lat, lon]);
  return (
    <Frame title={m.eclipse(name)} href={`${SITE}${eclipseBase(locale)}${e ? `/${e.peak.time.toISOString().slice(0, 10)}` : ''}`}>
      {now &&
        (e ? (
          <>
            <p className="mt-1 font-display text-2xl leading-snug">
              {new Intl.DateTimeFormat(LOCALES[locale].intl, { month: 'long', day: 'numeric', year: 'numeric' }).format(e.peak.time)}
            </p>
            <p className="mt-1 text-sm">
              {e.central ? m.centralHere(e.kind === 'total') : m.partialHere(f.pct(e.obscuration))}, {m.peakAt(f.time(e.peak.time))}
            </p>
            <p className="text-xs text-muted">{m.glasses}</p>
          </>
        ) : (
          <p className="mt-2 text-sm">{m.noEclipse}</p>
        ))}
    </Frame>
  );
}

function NextShower({ w }: { w: W }) {
  const { m, locale } = w;
  const now = useToday();
  const p = useMemo(() => (now ? (upcomingShowerPeaks(now)[0] ?? null) : null), [now]);
  return (
    <Frame title={m.meteors} href={back(locale, '/meteor-showers')}>
      {p && (
        <>
          <p className="mt-1 font-display text-2xl leading-snug">{m.showers[p.shower.name] ?? p.shower.name}</p>
          <p className="mt-1 text-sm">
            {m.peaks(
              new Intl.DateTimeFormat(LOCALES[locale].intl, { weekday: 'short', month: 'short', day: 'numeric' }).format(p.peak),
              p.shower.zhr,
            )}
          </p>
          <p className="text-xs text-muted">
            {m.moonlight(p.moonInterference === 'little' ? 'little' : p.moonInterference === 'some' ? 'some' : 'strong')}
          </p>
        </>
      )}
    </Frame>
  );
}

export default function EmbedPage() {
  const { widget = '' } = useParams();
  const [sp] = useSearchParams();
  const lat = Number(sp.get('lat'));
  const lon = Number(sp.get('lon'));
  const okPlace = Number.isFinite(lat) && Number.isFinite(lon) && sp.get('lat') !== null && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
  const lang = sp.get('lang');
  const locale: Locale = (LOCALE_LIST as string[]).includes(lang ?? '') ? (lang as Locale) : 'en';
  const w: W = useMemo(() => ({ m: WIDGET_MESSAGES[locale], f: formats(locale), locale }), [locale]);
  const placeName = (fallback: string) => (sp.get('name') ?? (okPlace ? w.m.yourPlace : fallback)).slice(0, 40);
  useEffect(() => {
    document.documentElement.lang = LOCALES[locale].htmlLang;
  }, [locale]);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', sp.get('theme') !== 'light');
    document.body.style.background = 'transparent';
  }, [sp]);
  return (
    <main className="h-screen p-1 text-text">
      {widget === 'aurora' ? (
        <Aurora w={w} lat={okPlace ? lat : 64.84} lon={okPlace ? lon : -147.72} name={placeName('Fairbanks')} />
      ) : widget === 'moon' ? (
        <Moon w={w} />
      ) : widget === 'earthquakes' ? (
        <Quakes w={w} />
      ) : widget === 'sun' ? (
        <SunTimes w={w} lat={okPlace ? lat : 40.71} lon={okPlace ? lon : -74.01} name={placeName('New York')} />
      ) : widget === 'eclipse' ? (
        <NextEclipse w={w} lat={okPlace ? lat : 40.71} lon={okPlace ? lon : -74.01} name={placeName('New York')} />
      ) : widget === 'meteors' ? (
        <NextShower w={w} />
      ) : (
        <p className="p-4">{w.m.unknown}</p>
      )}
    </main>
  );
}

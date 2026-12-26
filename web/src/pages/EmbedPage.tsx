import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { describeAurora, parseAuroraAt } from '@esi/core';
import { moonState, sunDay } from '@esi/core/sky';
import { localSolarEclipses } from '@esi/core/eclipses';
import { upcomingShowerPeaks } from '@esi/core/meteors';
import { useEarthquakeFeed } from '../hooks/useEarthquakeFeed';
import { usePolled } from '../hooks/usePolled';
import { fetchAuroraAt } from '../lib/cache';

/**
 * Small cards for other websites to embed in an iframe: /embed/aurora, /embed/moon, /embed/earthquakes,
 * optionally with ?lat=&lon=&name= and ?theme=light. No site header; each links back to the full page.
 * Not for search engines (X-Robots-Tag noindex in vercel.json).
 */
const SITE = 'https://earth-space-platform.vercel.app';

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

function Aurora({ lat, lon, name }: { lat: number; lon: number; name: string }) {
  const q = usePolled(useCallback((s: AbortSignal) => fetchAuroraAt(lat, lon, s).then(parseAuroraAt), [lat, lon]), 10 * 60_000, 'the aurora forecast', `${lat},${lon}`);
  const d = q.data ? describeAurora(q.data) : null;
  return (
    <Frame title={`Aurora · ${name}`} href={`${SITE}/space-weather?lat=${lat}&lon=${lon}&name=${encodeURIComponent(name)}`}>
      {d ? (
        <>
          <p className="mt-1 font-display text-2xl leading-snug">{d.headline}</p>
          <p className="mt-1 text-sm">{d.detail}</p>
        </>
      ) : (
        <p className="mt-2 text-sm text-muted">{q.error ? 'Forecast unavailable right now.' : 'Loading…'}</p>
      )}
    </Frame>
  );
}

function Moon() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const m = useMemo(() => (now ? moonState(now) : null), [now]);
  return (
    <Frame title="The Moon tonight" href={`${SITE}/sky`}>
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
            <p className="font-display text-2xl leading-snug">{m.phaseName}</p>
            <p className="text-sm">{Math.round(m.illuminatedFraction * 100)}% lit</p>
          </div>
        </div>
      )}
    </Frame>
  );
}

function Quakes() {
  const q = useEarthquakeFeed('4.5', 'day');
  const list = (q.data?.events ?? []).slice(0, 4);
  return (
    <Frame title="Earthquakes today (M4.5+)" href={`${SITE}/earthquakes`}>
      {q.data ? (
        list.length ? (
          <ul className="mt-2 list-none space-y-1 p-0 text-sm">
            {list.map((e) => (
              <li key={e.id} className="flex gap-2">
                <strong className="w-9 shrink-0 tabular-nums">{e.ext.magnitude?.toFixed(1)}</strong>
                <span className="truncate">{e.place ?? e.title}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm">None of magnitude 4.5 or more in the last day.</p>
        )
      ) : (
        <p className="mt-2 text-sm text-muted">{q.error ? 'Unavailable right now.' : 'Loading…'}</p>
      )}
    </Frame>
  );
}

const dayFmt = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const timeFmt = (d: Date | null) => (d ? d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '—');

function useToday(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  return now;
}

function SunTimes({ lat, lon, name }: { lat: number; lon: number; name: string }) {
  const now = useToday();
  const d = useMemo(() => {
    if (!now) return null;
    const start = new Date(now); start.setHours(0, 0, 0, 0);
    return sunDay(lat, lon, start);
  }, [now, lat, lon]);
  const mins = d?.sunrise && d?.sunset ? Math.round((d.sunset.getTime() - d.sunrise.getTime()) / 60_000) : null;
  return (
    <Frame title={`Sunrise and sunset · ${name}`} href={`${SITE}/sunrise-sunset?lat=${lat}&lon=${lon}&name=${encodeURIComponent(name)}`}>
      {d && (
        <>
          <p className="mt-1 font-display text-2xl leading-snug">{timeFmt(d.sunrise)} – {timeFmt(d.sunset)}</p>
          <p className="mt-1 text-sm">{mins !== null ? `${Math.floor(mins / 60)} h ${mins % 60} min of daylight today` : 'The Sun does not both rise and set today'}</p>
          <p className="text-xs text-muted">Times in your device’s time zone</p>
        </>
      )}
    </Frame>
  );
}

function NextEclipse({ lat, lon, name }: { lat: number; lon: number; name: string }) {
  const now = useToday();
  const e = useMemo(() => (now ? localSolarEclipses(now, lat, lon, 1)[0] ?? null : null), [now, lat, lon]);
  return (
    <Frame title={`Next solar eclipse · ${name}`} href={`${SITE}/eclipses${e ? `/${e.peak.time.toISOString().slice(0, 10)}` : ''}`}>
      {now && (e ? (
        <>
          <p className="mt-1 font-display text-2xl leading-snug">{e.peak.time.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          <p className="mt-1 text-sm">{e.central ? `${e.kind === 'total' ? 'Total' : 'Annular'} here` : `Partial: ${Math.round(e.obscuration * 100)}% of the Sun covered`}, peak {timeFmt(e.peak.time)}</p>
          <p className="text-xs text-muted">Never look at the Sun without eclipse glasses</p>
        </>
      ) : (
        <p className="mt-2 text-sm">No solar eclipse visible here in the next 25 years.</p>
      ))}
    </Frame>
  );
}

function NextShower() {
  const now = useToday();
  const p = useMemo(() => (now ? upcomingShowerPeaks(now)[0] ?? null : null), [now]);
  return (
    <Frame title="Next meteor shower" href={`${SITE}/meteor-showers`}>
      {p && (
        <>
          <p className="mt-1 font-display text-2xl leading-snug">{p.shower.name}</p>
          <p className="mt-1 text-sm">Peaks {dayFmt(p.peak)}; up to {p.shower.zhr} an hour under ideal skies</p>
          <p className="text-xs text-muted">Moonlight: {p.moonInterference === 'little' ? 'little' : p.moonInterference === 'some' ? 'some' : 'strong'} interference</p>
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
  useEffect(() => {
    document.documentElement.classList.toggle('dark', sp.get('theme') !== 'light');
    document.body.style.background = 'transparent';
  }, [sp]);
  return (
    <main className="h-screen p-1 text-text">
      {widget === 'aurora' ? (
        <Aurora lat={okPlace ? lat : 64.84} lon={okPlace ? lon : -147.72} name={(sp.get('name') ?? (okPlace ? 'Your place' : 'Fairbanks')).slice(0, 40)} />
      ) : widget === 'moon' ? (
        <Moon />
      ) : widget === 'earthquakes' ? (
        <Quakes />
      ) : widget === 'sun' ? (
        <SunTimes lat={okPlace ? lat : 40.71} lon={okPlace ? lon : -74.01} name={(sp.get('name') ?? (okPlace ? 'Your place' : 'New York')).slice(0, 40)} />
      ) : widget === 'eclipse' ? (
        <NextEclipse lat={okPlace ? lat : 40.71} lon={okPlace ? lon : -74.01} name={(sp.get('name') ?? (okPlace ? 'Your place' : 'New York')).slice(0, 40)} />
      ) : widget === 'meteors' ? (
        <NextShower />
      ) : (
        <p className="p-4">Unknown widget. Try /embed/aurora, /embed/moon, /embed/earthquakes, /embed/sun, /embed/eclipse or /embed/meteors.</p>
      )}
    </main>
  );
}

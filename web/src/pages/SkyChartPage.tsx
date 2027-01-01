import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import * as A from 'astronomy-engine';
import { compassPoint } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { usePageTitle } from '../hooks/usePageTitle';
import { altAz, project, starColor } from '../lib/skyChart';
import { instantFromLocal, localInputs, nextRise } from '../lib/skyChartTime';
import sky from '../data/sky.json';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { SKY_CHART_MESSAGES } from '../i18n/messages/skyChart';
import { bodyName, CARDINALS, dirIn, dirName, dt } from '../i18n/messages/t10Shared';
import { constellationName } from '../i18n/constellationNames';
import { cityName } from '../i18n/places';
import { TwinLink, twinOr } from '../i18n/batches/t10Ui';

type Star = [number, number, number, number, string?];
const STARS = sky.stars as unknown as Star[];
const LINES = sky.lines as [number, number][][];
const CONS = sky.constellations as Record<string, { name: string; ra: number; dec: number }>;
const BODIES: { body: A.Body; name: string; color: string }[] = [
  { body: A.Body.Moon, name: 'Moon', color: '#f4f1e8' },
  { body: A.Body.Mercury, name: 'Mercury', color: '#c9b79c' },
  { body: A.Body.Venus, name: 'Venus', color: '#fff4d6' },
  { body: A.Body.Mars, name: 'Mars', color: '#ff8a5c' },
  { body: A.Body.Jupiter, name: 'Jupiter', color: '#ffe0b0' },
  { body: A.Body.Saturn, name: 'Saturn', color: '#f0d9a0' },
];
const R = 300;

interface Thing {
  name: string;
  kind: 'planet' | 'star';
  mag: number;
  alt: number;
  az: number;
  x: number;
  y: number;
  color: string;
}

export default function SkyChartPage() {
  const { locale, f } = useI18n();
  const m = SKY_CHART_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(en ? 'Star chart' : m.metaTitle);
  const { place, setPlace } = usePlace();
  const placeName = en || place.id === 'custom' ? place.name : cityName(place.name, locale);
  const dirWord = (az: number) => (en ? compassPoint(az) : dirName(az, locale));
  const [mounted, setMounted] = useState(false);
  const [offsetH, setOffsetH] = useState(0);
  const [base, setBase] = useState(() => Date.now());
  const [facing, setFacing] = useState(180);
  const [pointing, setPointing] = useState(false);
  const [picked, setPicked] = useState<Thing | null>(null);
  const [lines, setLines] = useState(true);
  // ?at=<ISO time> opens the chart at a past or future moment (used by "the sky on your birthday"); otherwise it follows the clock.
  const [sp, setSp] = useSearchParams();
  const atParam = sp.get('at');
  const fixedAt = atParam && Number.isFinite(Date.parse(atParam)) ? Date.parse(atParam) : null;
  useEffect(() => {
    setMounted(true);
    if (fixedAt !== null) {
      setBase(fixedAt);
      return;
    }
    setBase(Date.now());
    const id = window.setInterval(() => setBase(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, [fixedAt]);
  const t = useMemo(() => new Date(base + offsetH * 3_600_000), [base, offsetH]);

  // Phone pointing: turn the chart so the direction the top of the phone faces is at the bottom of the chart.
  useEffect(() => {
    if (!pointing) return;
    const on = (e: DeviceOrientationEvent & { webkitCompassHeading?: number }) => {
      const heading = e.webkitCompassHeading ?? (e.absolute && e.alpha !== null ? (360 - e.alpha) % 360 : null);
      if (heading !== null && heading !== undefined) setFacing(Math.round(heading / 5) * 5);
    };
    window.addEventListener('deviceorientationabsolute', on as EventListener);
    window.addEventListener('deviceorientation', on as EventListener);
    return () => {
      window.removeEventListener('deviceorientationabsolute', on as EventListener);
      window.removeEventListener('deviceorientation', on as EventListener);
    };
  }, [pointing]);
  async function startPointing() {
    const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof D?.requestPermission === 'function') {
      const r = await D.requestPermission().catch(() => 'denied');
      if (r !== 'granted') return;
    }
    setPointing(true);
  }

  const view = useMemo(() => {
    if (!mounted) return null;
    const stars: Thing[] = [];
    for (const s of STARS) {
      const p = altAz(s[0], s[1], place.lat, place.lon, t);
      if (p.alt < 0) continue;
      const xy = project(p.alt, p.az, R, facing);
      stars.push({ name: s[4] ?? '', kind: 'star', mag: s[2], alt: p.alt, az: p.az, ...xy, color: starColor(s[3]) });
    }
    const obs = new A.Observer(place.lat, place.lon, 0);
    const planets: Thing[] = BODIES.flatMap((b) => {
      const eq = A.Equator(b.body, t, obs, true, true);
      const h = A.Horizon(t, obs, eq.ra, eq.dec, 'normal');
      if (h.altitude < 0) return [];
      const mag = b.body === A.Body.Moon ? -12 : A.Illumination(b.body, t).mag;
      return [{ name: b.name, kind: 'planet' as const, mag, alt: h.altitude, az: h.azimuth, ...project(h.altitude, h.azimuth, R, facing), color: b.color }];
    });
    const segs = lines
      ? LINES.map((l) =>
          l.map(([ra, dec]) => {
            const p = altAz(ra, dec, place.lat, place.lon, t);
            return { ...project(Math.max(p.alt, -80), p.az, R, facing), up: p.alt > 0 };
          }),
        )
      : [];
    const labels = lines
      ? Object.entries(CONS).flatMap(([abbr, c]) => {
          const p = altAz(c.ra, c.dec, place.lat, place.lon, t);
          return p.alt > 15 ? [{ name: en ? c.name.replace(/\u2005/g, ' ') : (constellationName(abbr, locale) ?? c.name.replace(/\u2005/g, ' ')), ...project(p.alt, p.az, R, facing) }] : [];
        })
      : [];
    const sun = (() => {
      const eq = A.Equator(A.Body.Sun, t, obs, true, true);
      return A.Horizon(t, obs, eq.ra, eq.dec, 'normal').altitude;
    })();
    // Planets and the Moon that are below the horizon now, with when they next rise.
    const up = new Set(planets.map((p) => p.name));
    const below = BODIES.filter((b) => !up.has(b.name)).map((b) => ({ name: b.name, rise: nextRise(b.body, place.lat, place.lon, t) }));
    return { stars, planets, segs, labels, sun, below };
  }, [mounted, place.lat, place.lon, t, facing, lines, en, locale]);

  const brightest = view ? [...view.planets, ...view.stars.filter((s) => s.name)].sort((a, b) => a.mag - b.mag).slice(0, 12) : [];
  const clockOpts: Intl.DateTimeFormatOptions =
    fixedAt !== null
      ? { timeZone: place.tz ?? undefined, month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }
      : { timeZone: place.tz ?? undefined, weekday: 'short', hour: 'numeric', minute: '2-digit' };
  const clock = en ? new Intl.DateTimeFormat('en-US', clockOpts).format(t) : dt(locale, clockOpts, t);
  const cardinal = (deg: number) => project(-2, deg, R + 22, facing);
  const inputs = localInputs(t, place.tz);
  // Picking a date or time fixes the chart at that moment and puts it in the address (?at=), so it can be shared.
  function setMoment(date: string, time: string) {
    const at = instantFromLocal(date, time, place.tz);
    if (!at) return;
    setOffsetH(0);
    setSp((p) => { const n = new URLSearchParams(p); n.set('at', at.toISOString()); return n; }, { replace: true });
  }
  function backToNow() {
    setOffsetH(0);
    setSp((p) => { const n = new URLSearchParams(p); n.delete('at'); return n; }, { replace: true });
  }
  const riseFmt = (d: Date) => {
    const o: Intl.DateTimeFormatOptions = { timeZone: place.tz ?? undefined, weekday: d.getTime() - t.getTime() > 20 * 3_600_000 ? 'short' : undefined, hour: 'numeric', minute: '2-digit' };
    return en ? new Intl.DateTimeFormat('en-US', o).format(d) : dt(locale, o, d);
  };

  function pick(e: React.MouseEvent<SVGSVGElement>) {
    if (!view) return;
    const svg = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - svg.left) / svg.width) * (2 * R + 80) - (R + 40);
    const y = ((e.clientY - svg.top) / svg.height) * (2 * R + 80) - (R + 40);
    const all = [...view.planets, ...view.stars];
    const near = all.reduce<{ t: Thing; d: number } | null>((best, s) => {
      const d = Math.hypot(s.x - x, s.y - y) + s.mag * 2;
      return !best || d < best.d ? { t: s, d } : best;
    }, null);
    setPicked(near && near.d < 40 ? near.t : null);
  }

  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: en ? '/' : `/${locale}` }, { label: m.sky, to: twinOr('/sky-tonight', locale) }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={t} />

      <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2">
          <span>{m.date}</span>
          <input
            type="date"
            className="rounded-md border border-border bg-surface px-2 py-1"
            value={mounted ? inputs.date : ''}
            min="1900-01-01"
            max="2100-12-31"
            onChange={(e) => e.target.value && setMoment(e.target.value, inputs.time)}
          />
        </label>
        <label className="flex items-center gap-2">
          <span>{m.clock}</span>
          <input
            type="time"
            className="rounded-md border border-border bg-surface px-2 py-1"
            value={mounted ? inputs.time : ''}
            onChange={(e) => e.target.value && setMoment(inputs.date, e.target.value)}
          />
        </label>
        {fixedAt !== null && (
          <button type="button" className="rounded-full border border-border px-3 py-1" onClick={backToNow}>
            {m.backToNow}
          </button>
        )}
        <label className="flex items-center gap-2">
          <span>{m.shift}</span>
          <input type="range" min={-12} max={24} step={0.5} value={offsetH} onChange={(e) => setOffsetH(Number(e.target.value))} aria-valuetext={clock} />
        </label>
        <span className="tabular-nums">{clock}</span>
        {offsetH !== 0 && (
          <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => setOffsetH(0)}>
            {fixedAt !== null ? m.reset : m.now}
          </button>
        )}
        <label className="flex items-center gap-2">
          {m.facing}
          <select className="rounded-md border border-border bg-surface px-2 py-1" value={facing} onChange={(e) => { setPointing(false); setFacing(Number(e.target.value)); }}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
              <option key={d} value={d}>
                {dirWord(d)}
              </option>
            ))}
            {![0, 45, 90, 135, 180, 225, 270, 315].includes(facing) && <option value={facing}>{facing}°</option>}
          </select>
        </label>
        <button type="button" onClick={() => (pointing ? setPointing(false) : startPointing())} className="rounded-full border border-border px-3 py-1" aria-pressed={pointing}>
          {pointing ? m.pointOff : m.pointOn}
        </button>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={lines} onChange={(e) => setLines(e.target.checked)} /> {m.lines}
        </label>
      </div>

      <figure className="mx-auto mt-4 max-w-2xl">
        {!view ? (
          <div className="aspect-square w-full rounded-full bg-[#0b1530]" />
        ) : (
          <svg
            viewBox={`${-R - 40} ${-R - 40} ${2 * R + 80} ${2 * R + 80}`}
            className="w-full cursor-crosshair select-none"
            role="img"
            aria-label={m.aria(placeName, clock, dirWord(facing), dirIn(facing, locale))}
            onClick={pick}
          >
            <defs>
              <clipPath id="sky-horizon">
                <circle r={R} />
              </clipPath>
            </defs>
            <circle r={R} fill={view.sun > -6 ? '#3a5a8c' : view.sun > -12 ? '#1d2f57' : '#0b1530'} />
            {/* Lines run to stars just below the horizon too, then get cut at the horizon so none leave the circle. */}
            <g clipPath="url(#sky-horizon)">
              {view.segs
                .filter((seg) => seg.some((p) => p.up))
                .map((seg, i) => (
                  <polyline key={i} points={seg.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#6f8cc7" strokeOpacity="0.55" strokeWidth="1" />
                ))}
            </g>
            {view.labels.map((l) => (
              <text key={l.name} x={l.x} y={l.y} fill="#8fa6d8" fontSize="10" textAnchor="middle" opacity="0.8">
                {l.name}
              </text>
            ))}
            {view.stars.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={Math.max(0.6, 3.6 - s.mag * 0.6)} fill={s.color} />
            ))}
            {view.stars.filter((s) => s.name && s.mag < 1.6).map((s) => (
              <text key={s.name} x={s.x > R * 0.6 ? s.x - 5 : s.x + 5} y={s.y - 4} textAnchor={s.x > R * 0.6 ? 'end' : 'start'} fill="#dfe8ff" fontSize="11">
                {s.name}
              </text>
            ))}
            {view.planets.map((p) => (
              <g key={p.name}>
                <circle cx={p.x} cy={p.y} r={p.name === 'Moon' ? 9 : 5} fill={p.color} stroke="#0b1530" />
                <text x={p.x > R * 0.6 ? p.x - 12 : p.x + 8} y={p.y + 4} textAnchor={p.x > R * 0.6 ? 'end' : 'start'} fill="#ffe7a8" fontSize="12" fontWeight="600">
                  {bodyName(p.name, locale)}
                </text>
              </g>
            ))}
            {picked && <circle cx={picked.x} cy={picked.y} r="12" fill="none" stroke="#ffd166" strokeWidth="2" />}
            {[0, 90, 180, 270].map((d) => {
              const c = cardinal(d);
              return (
                <text key={d} x={c.x} y={c.y + 5} textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="600">
                  {CARDINALS[locale][d / 90]}
                </text>
              );
            })}
          </svg>
        )}
        <figcaption className="mt-2 text-sm text-muted">
          {m.hold(dirWord(facing), dirIn(facing, locale))}
          {view && view.sun > -6 && m.twilight}
        </figcaption>
      </figure>

      <div role="status" className="mt-3 min-h-6 text-center">
        {picked && (
          <p>
            <strong>{picked.name ? bodyName(picked.name, locale) : m.unnamed}</strong>
            {m
              .picked('', picked.kind === 'planet' ? null : en ? picked.mag.toFixed(1) : f.num(picked.mag, 1), Math.round(picked.alt), dirIn(picked.az, locale))}
          </p>
        )}
      </div>

      <section aria-labelledby="bright-heading" className="mt-10">
        <h2 id="bright-heading" className="text-3xl">
          {m.brightHeading(clock)}
        </h2>
        <ul className="mt-4 grid max-w-3xl list-none gap-x-8 gap-y-1 p-0 sm:grid-cols-2">
          {brightest.map((b) => (
            <li key={b.name} className="flex justify-between gap-3 border-t border-border py-1.5">
              <span className={b.kind === 'planet' ? 'font-medium' : ''}>{bodyName(b.name, locale)}</span>
              <span className="text-muted">{m.upAt(Math.round(b.alt), dirWord(b.az))}</span>
            </li>
          ))}
        </ul>
        {view && view.below.length > 0 && (
          <>
            <h3 className="mt-6 text-xl">{m.belowHeading(clock)}</h3>
            <ul className="mt-2 grid max-w-3xl list-none gap-x-8 gap-y-1 p-0 sm:grid-cols-2">
              {view.below.map((b) => (
                <li key={b.name} className="flex justify-between gap-3 border-t border-border py-1.5">
                  <span>{bodyName(b.name, locale)}</span>
                  <span className="text-muted">{b.rise ? m.rises(riseFmt(b.rise)) : m.noRise}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 max-w-3xl text-sm text-muted">{m.glare}</p>
          </>
        )}
      </section>

      <p className="mt-10 max-w-3xl text-sm text-muted">
        {m.creditA}{' '}
        <a href="https://github.com/ofrohn/d3-celestial" target="_blank" rel="noreferrer">
          d3-celestial
        </a>{' '}
        {m.creditB} {m.seeAlso}{' '}
        <TwinLink to="/sky-tonight" locale={locale}>
          {m.tonight}
        </TwinLink>{' '}
        {m.and}{' '}
        <TwinLink to="/stargazing-forecast" locale={locale}>
          {m.stargazing}
        </TwinLink>
        .
      </p>
      <LocaleNote />
    </div>
  );
}

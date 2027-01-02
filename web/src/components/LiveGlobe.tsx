import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { geoCircle, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import { fetchKp, parseStorms, type EarthquakeEvent } from '@esi/core';
import landTopo from 'world-atlas/land-110m.json';
import { antisolarPoint, auroraRings, clampTilt, quakeRadius, startRotation, stormLabel, wrap180, type GlobeStorm } from '../lib/globe';
import { usePolled } from '../hooks/usePolled';
import { fetchCachedMany } from '../lib/cache';
import { SWPC_BASE } from '../lib/config';
import { parseGlobalStorms } from '../lib/globalStorms';
import { kpThirds, latestKp } from '../lib/spaceWeather';
import { formatRelative } from '../lib/format';
import { quakeHref } from '../lib/quakeSlug';

const SIZE = 400;
const R = SIZE / 2 - 8;
const LAND = feature(landTopo as never, (landTopo as unknown as { objects: { land: never } }).objects.land);
const GRATICULE = geoGraticule10();

/**
 * The hero globe: real coastlines, tonight's night side, and every magnitude 4.5+ earthquake of the past
 * 24 hours. It turns slowly on its own (not when the visitor prefers reduced motion), can be dragged or
 * turned with the arrow keys, and each earthquake is a link to its page.
 */
export default function LiveGlobe({ events, nowMs, viewerLon }: { events: EarthquakeEvent[]; nowMs: number; viewerLon: number | null }) {
  const biggest = useMemo(
    () => events.reduce<EarthquakeEvent | null>((a, e) => ((e.ext.magnitude ?? 0) > (a?.ext.magnitude ?? -1) ? e : a), null),
    [events],
  );
  // Storms: the US National Hurricane Center's list plus NASA EONET for the other basins (no overlap: EONET
  // storms in the NHC's area are left out by parseGlobalStorms). Only storms reported in the last 3 days.
  const stormsQ = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const m = await fetchCachedMany(['nhc-active-storms', 'eonet-open-30d'], signal);
      const out: GlobeStorm[] = [];
      const nhc = m.get('nhc-active-storms');
      if (nhc) {
        try {
          for (const st of parseStorms(nhc.body))
            out.push({ id: st.id || st.name, name: `${st.kind} ${st.name}`, lat: st.lat, lon: st.lon, windKt: st.windKt });
        } catch {
          /* leave NHC storms out if the copy is malformed */
        }
      }
      const cutoff = Date.now() - 3 * 86_400_000;
      for (const g of parseGlobalStorms(m.get('eonet-open-30d')?.body ?? null))
        if (g.at.getTime() >= cutoff) out.push({ id: g.id, name: g.title, lat: g.lat, lon: g.lon, windKt: g.windKts });
      return out;
    }, []),
    30 * 60_000,
    'the storm list',
  );
  const kpQ = usePolled(
    useCallback((signal: AbortSignal) => fetchKp({ baseUrl: SWPC_BASE, signal }), []),
    15 * 60_000,
    'the Kp index',
  );
  const kpNow = kpQ.data ? latestKp(kpQ.data.points, nowMs) : null;
  const aurora = useMemo(() => (kpNow ? auroraRings(kpNow.kp) : null), [kpNow]);
  const storms = stormsQ.data ?? [];
  const [layers, setLayers] = useState({ quakes: true, storms: true, aurora: true });

  const [rot, setRot] = useState<[number, number]>(() =>
    startRotation(viewerLon, biggest ? { lat: biggest.location.lat, lon: biggest.location.lon } : null),
  );
  const [spinning, setSpinning] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [focusRing, setFocusRing] = useState(false);
  const drag = useRef<{ x: number; y: number; rot: [number, number] } | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // Spin gently (about 20 frames a second) only while the globe is on screen and the tab is visible,
  // and stop after a minute so it does not use battery forever.
  const box = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = box.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(!!e?.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const stop = window.setTimeout(() => setSpinning(false), 60_000);
    return () => window.clearTimeout(stop);
  }, []);
  // Start turning a moment after the page has loaded, so the spin doesn't compete with the first paint.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setSettled(true), 2500);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!spinning || reduced || !onScreen || !settled) return;
    const id = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      setRot(([l, p]) => [wrap180(l + 0.3), p]);
    }, 50);
    return () => window.clearInterval(id);
  }, [spinning, reduced, onScreen, settled]);

  const proj = useMemo(
    () =>
      geoOrthographic()
        .scale(R)
        .translate([SIZE / 2, SIZE / 2])
        .rotate([rot[0], rot[1]])
        .clipAngle(90),
    [rot],
  );
  const path = useMemo(() => geoPath(proj), [proj]);
  const night = useMemo(() => {
    const a = antisolarPoint(new Date(nowMs));
    return geoCircle().center([a.lon, a.lat]).radius(90)();
  }, [nowMs]);

  // Visible earthquakes only (on the near side), drawn smallest first so big ones sit on top.
  const dots = useMemo(() => {
    const [l, p] = rot;
    const centre = [-l, -p];
    return [...events]
      .sort((a, b) => (a.ext.magnitude ?? 0) - (b.ext.magnitude ?? 0))
      .map((e) => {
        const lon = e.location.lon;
        const lat = e.location.lat;
        const cos =
          Math.sin((lat * Math.PI) / 180) * Math.sin((centre[1]! * Math.PI) / 180) +
          Math.cos((lat * Math.PI) / 180) * Math.cos((centre[1]! * Math.PI) / 180) * Math.cos(((lon - centre[0]!) * Math.PI) / 180);
        const xy = cos > 0 ? proj([lon, lat]) : null;
        return { e, xy };
      })
      .filter((d): d is { e: EarthquakeEvent; xy: [number, number] } => !!d.xy);
  }, [events, proj, rot]);

  const visible = (lat: number, lon: number) => {
    const c0 = -rot[0];
    const c1 = -rot[1];
    const cos =
      Math.sin((lat * Math.PI) / 180) * Math.sin((c1 * Math.PI) / 180) +
      Math.cos((lat * Math.PI) / 180) * Math.cos((c1 * Math.PI) / 180) * Math.cos(((lon - c0) * Math.PI) / 180);
    return cos > 0 ? proj([lon, lat]) : null;
  };
  const stormDots = storms
    .map((st) => ({ st, xy: visible(st.lat, st.lon) }))
    .filter((d): d is { st: GlobeStorm; xy: [number, number] } => !!d.xy);

  const turn = (dl: number, dp: number) => {
    setSpinning(false);
    setRot(([l, p]) => [wrap180(l + dl), clampTilt(p + dp)]);
  };
  const label = `Globe showing ${events.length} earthquake${events.length === 1 ? '' : 's'} of magnitude 4.5 or above in the past 24 hours and the part of Earth in night now${
    biggest && biggest.ext.magnitude !== null
      ? `; the largest is magnitude ${biggest.ext.magnitude.toFixed(1)}${biggest.place ? ` ${biggest.place}` : ''}`
      : ''
  }${storms.length ? `; ${storms.length} tropical storm${storms.length === 1 ? '' : 's'} active` : ''}${kpNow ? `; aurora zone for Kp ${kpThirds(kpNow.kp)}` : ''}. Drag or use the arrow keys to turn it.`;

  return (
    <figure className="m-0">
      <div className="relative" ref={box}>
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="h-auto w-full touch-none select-none outline-none"
          style={{ outline: 'none' }}
          role="group"
          aria-label={label}
          tabIndex={0}
          onFocus={(ev) => setFocusRing(ev.currentTarget.matches(':focus-visible'))}
          onBlur={() => setFocusRing(false)}
          onKeyDown={(ev) => {
            const k = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[ev.key];
            if (k) {
              ev.preventDefault();
              turn(k[0]!, k[1]!);
            }
          }}
          onPointerDown={(ev) => {
            if ((ev.target as Element).closest('a')) return;
            (ev.currentTarget as SVGSVGElement).setPointerCapture(ev.pointerId);
            drag.current = { x: ev.clientX, y: ev.clientY, rot };
            setSpinning(false);
          }}
          onPointerMove={(ev) => {
            const d = drag.current;
            if (!d) return;
            const k = 180 / (ev.currentTarget.getBoundingClientRect().width || SIZE);
            setRot([wrap180(d.rot[0] + (ev.clientX - d.x) * k), clampTilt(d.rot[1] - (ev.clientY - d.y) * k)]);
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        >
          <defs>
            <radialGradient id="globe-glow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0.9" stopColor="#5fb0ff" stopOpacity="0.45" />
              <stop offset="1" stopColor="#5fb0ff" stopOpacity="0" />
            </radialGradient>
            <filter id="aurora-blur" filterUnits="userSpaceOnUse" x="0" y="0" width={SIZE} height={SIZE}>
              <feGaussianBlur stdDeviation="3" />
            </filter>
            <clipPath id="globe-clip">
              <circle cx={SIZE / 2} cy={SIZE / 2} r={R} />
            </clipPath>
            <radialGradient id="globe-shade" cx="0.38" cy="0.32" r="0.75">
              <stop offset="0.55" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.35" />
            </radialGradient>
          </defs>
          <circle cx={SIZE / 2} cy={SIZE / 2} r={SIZE / 2} fill="url(#globe-glow)" />
          {focusRing && <circle cx={SIZE / 2} cy={SIZE / 2} r={R + 5} fill="none" stroke="var(--color-accent-strong)" strokeWidth="3" />}
          <path d={path({ type: 'Sphere' }) ?? ''} fill="var(--color-brand-sea)" />
          <path d={path(GRATICULE) ?? ''} fill="none" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="0.6" />
          <path d={path(LAND) ?? ''} fill="var(--color-brand-land)" />
          <path d={path(night) ?? ''} fill="#020617" fillOpacity="0.4" />
          {layers.aurora && aurora && (
            <g clipPath="url(#globe-clip)" pointerEvents="none">
              <g filter="url(#aurora-blur)">
                {[aurora.north, aurora.south].map((ring, i) => (
                  <path
                    key={i}
                    d={path({ type: 'LineString', coordinates: ring }) ?? ''}
                    fill="none"
                    stroke="#9dffcf"
                    strokeOpacity="0.85"
                    strokeWidth={R * 0.15}
                    strokeLinecap="round"
                  />
                ))}
              </g>
            </g>
          )}
          <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="url(#globe-shade)" pointerEvents="none" />
          {layers.storms &&
            stormDots.map(({ st, xy }) => (
              <Link key={st.id} to="/hurricane-tracker" aria-label={stormLabel(st)}>
                <title>{stormLabel(st)}</title>
                <g transform={`translate(${xy[0]} ${xy[1]})`}>
                  <circle r="11" fill="transparent" />
                  <circle r="4" fill="#ffffff" stroke="#0a1428" strokeWidth="1.2" />
                  <path d="M0 -4 C6 -9 11 -3 9 3" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M0 4 C-6 9 -11 3 -9 -3" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
                </g>
              </Link>
            ))}
          {layers.quakes &&
            dots.map(({ e, xy }) => {
              const r = quakeRadius(e.ext.magnitude);
              const recent = nowMs - Date.parse(e.occurredAt) < 3 * 3_600_000;
              const name = `Magnitude ${e.ext.magnitude?.toFixed(1) ?? 'unknown'} earthquake${e.place ? ` ${e.place}` : ''}, ${formatRelative(e.occurredAt, nowMs)}`;
              return (
                <Link key={e.id} to={quakeHref(e)} aria-label={name}>
                  <title>{name}</title>
                  {recent && !reduced && (
                    <circle
                      cx={xy[0]}
                      cy={xy[1]}
                      r={r}
                      fill="none"
                      stroke="var(--color-brand-pulse)"
                      strokeWidth="2"
                      className="globe-ping"
                    />
                  )}
                  <circle cx={xy[0]} cy={xy[1]} r={r} fill="var(--color-brand-pulse)" stroke="#0a1428" strokeWidth="1.2" />
                  <circle cx={xy[0]} cy={xy[1]} r={Math.max(r, 11)} fill="transparent" />
                </Link>
              );
            })}
        </svg>
        {!reduced && (
          <button
            type="button"
            onClick={() => setSpinning((s) => !s)}
            className="absolute bottom-1 right-1 min-h-11 rounded-full border border-border bg-surface/90 px-3 text-sm text-text"
          >
            {spinning ? 'Pause' : 'Spin'}
          </button>
        )}
      </div>
      <figcaption className="mt-3 text-center text-sm text-muted">
        <span className="sr-only">Show or hide: </span>
        <span className="flex flex-wrap justify-center gap-2">
          {(
            [
              [
                'quakes',
                'Earthquakes, 24 h',
                <span key="q" className="inline-block h-2.5 w-2.5 rounded-full bg-brand-pulse" aria-hidden="true" />,
              ],
              [
                'storms',
                stormsQ.data && storms.length === 0
                  ? 'No tropical storms now'
                  : `Tropical storms${stormsQ.data ? ` (${storms.length})` : ''}`,
                <span key="s" className="inline-block h-2.5 w-2.5 rounded-full bg-white ring-1 ring-border" aria-hidden="true" />,
              ],
              [
                'aurora',
                kpNow ? `Aurora zone, Kp ${kpThirds(kpNow.kp)}` : 'Aurora zone',
                <span key="a" className="inline-block h-2.5 w-2.5 rounded-full bg-[#9dffcf]" aria-hidden="true" />,
              ],
            ] as const
          ).map(([k, l, dot]) => (
            <button
              key={k}
              type="button"
              aria-pressed={layers[k]}
              onClick={() => setLayers((v) => ({ ...v, [k]: !v[k] }))}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 ${layers[k] ? 'border-border text-text' : 'border-dashed border-border text-muted line-through'}`}
            >
              {dot} {l}
            </button>
          ))}
        </span>
        <span className="mt-2 block">
          Shaded side: night now. Drag to turn; tap a marker to open it. <Link to="/aurora-forecast">Aurora forecast</Link> ·{' '}
          <Link to="/hurricane-tracker">Storm tracker</Link>
        </span>
      </figcaption>
    </figure>
  );
}

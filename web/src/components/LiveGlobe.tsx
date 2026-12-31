import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { geoCircle, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { EarthquakeEvent } from '@esi/core';
import landTopo from 'world-atlas/land-110m.json';
import { antisolarPoint, clampTilt, quakeRadius, startRotation, wrap180 } from '../lib/globe';
import { formatRelative } from '../lib/format';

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
  useEffect(() => {
    if (!spinning || reduced || !onScreen) return;
    const id = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      setRot(([l, p]) => [wrap180(l + 0.3), p]);
    }, 50);
    return () => window.clearInterval(id);
  }, [spinning, reduced, onScreen]);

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

  const turn = (dl: number, dp: number) => {
    setSpinning(false);
    setRot(([l, p]) => [wrap180(l + dl), clampTilt(p + dp)]);
  };
  const label = `Globe showing ${events.length} earthquake${events.length === 1 ? '' : 's'} of magnitude 4.5 or above in the past 24 hours and the part of Earth in night now${
    biggest && biggest.ext.magnitude !== null
      ? `; the largest is magnitude ${biggest.ext.magnitude.toFixed(1)}${biggest.place ? ` ${biggest.place}` : ''}`
      : ''
  }. Drag or use the arrow keys to turn it.`;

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
          <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="url(#globe-shade)" pointerEvents="none" />
          {dots.map(({ e, xy }) => {
            const r = quakeRadius(e.ext.magnitude);
            const recent = nowMs - Date.parse(e.occurredAt) < 3 * 3_600_000;
            const name = `Magnitude ${e.ext.magnitude?.toFixed(1) ?? 'unknown'} earthquake${e.place ? ` ${e.place}` : ''}, ${formatRelative(e.occurredAt, nowMs)}`;
            return (
              <Link key={e.id} to={`/earthquakes/${e.providerEventId}`} aria-label={name}>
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
        <span className="mr-3 inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-brand-pulse" aria-hidden="true" /> Earthquakes, past 24 hours
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#1b2a4a] ring-1 ring-border" aria-hidden="true" /> Night now
        </span>
        <span className="mt-1 block">Drag to turn. Tap a dot to open that earthquake.</span>
      </figcaption>
    </figure>
  );
}

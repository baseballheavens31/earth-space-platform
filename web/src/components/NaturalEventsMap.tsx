import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import type { NaturalEvent } from '@esi/core';
import { BASEMAP_STYLE } from '../lib/config';
import { CATEGORY_STYLE } from '../lib/naturalEvents';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

const FALLBACK_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {},
  layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#0f1b36' } }],
};

const COLOR = [
  'match',
  ['get', 'category'],
  ...Object.entries(CATEGORY_STYLE).flatMap(([k, v]) => [k, v.color]),
  '#a3e635',
] as unknown as maplibregl.ExpressionSpecification;

function toGeoJSON(events: NaturalEvent[]) {
  return {
    points: {
      type: 'FeatureCollection' as const,
      features: events.map((e) => ({
        type: 'Feature' as const,
        geometry: { type: 'Point' as const, coordinates: [e.latest.lon, e.latest.lat] as [number, number] },
        properties: { id: e.id, title: e.title, category: e.category },
      })),
    },
    tracks: {
      type: 'FeatureCollection' as const,
      features: events
        .filter((e) => e.track.length > 1)
        .map((e) => ({
          type: 'Feature' as const,
          geometry: { type: 'LineString' as const, coordinates: e.track.map((p) => [p.lon, p.lat] as [number, number]) },
          properties: { category: e.category },
        })),
    },
  };
}

/** Zoom so every event is in view (the default world view cuts off the far south, where icebergs drift). */
function fitTo(map: maplibregl.Map, events: NaturalEvent[]) {
  if (events.length === 0) return;
  const lats = events.map((e) => e.latest.lat);
  const lons = events.map((e) => e.latest.lon);
  map.fitBounds(
    [
      [Math.max(-180, Math.min(...lons) - 8), Math.max(-80, Math.min(...lats) - 8)],
      [Math.min(180, Math.max(...lons) + 8), Math.min(80, Math.max(...lats) + 8)],
    ],
    { padding: 24, maxZoom: 4, animate: false },
  );
}

/** Latest position of each event; storm and ice tracks drawn as lines. The list beside it is the non-visual alternative. */
export default function NaturalEventsMap({ events, ariaLabel }: { events: NaturalEvent[]; ariaLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const eventsRef = useRef(events);
  eventsRef.current = events;
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: el,
        style: BASEMAP_STYLE,
        center: [0, 15],
        zoom: 1,
        attributionControl: { compact: true },
        cooperativeGestures: true,
        dragRotate: false,
      });
    } catch {
      setUnsupported(true);
      return;
    }
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    let loaded = false;
    let fallback = false;
    map.on('style.load', () => {
      loaded = true;
      if (map.getSource('points')) return;
      const g = toGeoJSON(eventsRef.current);
      map.addSource('tracks', { type: 'geojson', data: g.tracks });
      map.addSource('points', { type: 'geojson', data: g.points });
      map.addLayer({ id: 'tracks', type: 'line', source: 'tracks', paint: { 'line-color': COLOR, 'line-width': 2, 'line-opacity': 0.8 } });
      fitTo(map, eventsRef.current);
      map.addLayer({
        id: 'points',
        type: 'circle',
        source: 'points',
        paint: { 'circle-radius': 7, 'circle-color': COLOR, 'circle-stroke-width': 1.5, 'circle-stroke-color': '#0a1020' },
      });
    });
    map.on('error', () => {
      if (!loaded && !fallback) {
        fallback = true;
        map.setStyle(FALLBACK_STYLE);
      }
    });
    const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 12 });
    map.on('mousemove', 'points', (e) => {
      const f = e.features?.[0];
      if (!f || f.geometry.type !== 'Point') return;
      const div = document.createElement('div');
      div.textContent = String(f.properties?.title ?? '');
      popup
        .setLngLat(f.geometry.coordinates as [number, number])
        .setDOMContent(div)
        .addTo(map);
    });
    map.on('mouseleave', 'points', () => popup.remove());
    const ro = new ResizeObserver(() => map.resize());
    ro.observe(el);
    return () => {
      ro.disconnect();
      popup.remove();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const g = toGeoJSON(events);
    (mapRef.current?.getSource('points') as maplibregl.GeoJSONSource | undefined)?.setData(g.points);
    (mapRef.current?.getSource('tracks') as maplibregl.GeoJSONSource | undefined)?.setData(g.tracks);
    if (mapRef.current?.getSource('points')) fitTo(mapRef.current, events);
  }, [events]);

  if (unsupported)
    return (
      <p className="rounded-md border border-border p-4 text-muted">This browser cannot draw the map. Every event is in the list below.</p>
    );
  return (
    <figure className="m-0">
      <div ref={ref} role="region" aria-label={ariaLabel} className="h-[420px] w-full overflow-hidden rounded-md border border-border" />
      <figcaption className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        {Object.entries(CATEGORY_STYLE)
          .filter(([k]) => events.some((e) => e.category === k))
          .map(([k, v]) => (
            <span key={k} className="inline-flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded-full border border-bg" style={{ background: v.color }} aria-hidden="true" />{' '}
              {v.label}
            </span>
          ))}
        <span>Lines show the path of storms and drifting ice.</span>
      </figcaption>
    </figure>
  );
}

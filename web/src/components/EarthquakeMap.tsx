import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
// MapLibre v6 ships its worker as a separate ES module; a bundler must be told where it lives,
// otherwise the map silently fails to draw any data (tests and typecheck cannot catch this).
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import type { EarthquakeEvent } from '@esi/core';
import { BASEMAP_STYLE } from '../lib/config';
import { formatMag } from '../lib/format';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

interface Props {
  events: EarthquakeEvent[];
  selectedId?: string | null;
  onSelect?: (providerEventId: string) => void;
  initialView?: { center: [number, number]; zoom: number };
  heightClass?: string;
  ariaLabel: string;
}

type MapStatus = 'loading' | 'ready' | 'basemap-fallback' | 'unsupported';

/** Used only if the basemap style cannot be fetched, so events still appear. */
const FALLBACK_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {},
  layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#0f1b36' } }],
};

const RADIUS = [
  'interpolate',
  ['linear'],
  ['coalesce', ['get', 'mag'], 0],
  0,
  3,
  2,
  4,
  4,
  7,
  5,
  10,
  6,
  15,
  7,
  22,
  8,
  30,
] as unknown as maplibregl.ExpressionSpecification;

const RADIUS_SELECTED = [
  'interpolate',
  ['linear'],
  ['coalesce', ['get', 'mag'], 0],
  0,
  9,
  2,
  10,
  4,
  13,
  5,
  16,
  6,
  21,
  7,
  28,
  8,
  36,
] as unknown as maplibregl.ExpressionSpecification;

/** Colour encodes depth (see legend); size encodes magnitude. The table is the non-visual alternative. */
const DEPTH_COLOR = [
  'step',
  ['coalesce', ['get', 'depth'], 0],
  '#fde68a',
  70,
  '#f97316',
  300,
  '#c026d3',
] as unknown as maplibregl.ExpressionSpecification;

function toGeoJSON(events: EarthquakeEvent[]) {
  return {
    type: 'FeatureCollection' as const,
    features: events.map((e) => ({
      type: 'Feature' as const,
      geometry: { type: 'Point' as const, coordinates: [e.location.lon, e.location.lat] as [number, number] },
      properties: {
        id: e.providerEventId,
        mag: e.ext.magnitude,
        depth: e.location.depthKm,
        place: e.place ?? e.title,
      },
    })),
  };
}

export default function EarthquakeMap({ events, selectedId, onSelect, initialView, heightClass = 'h-[420px]', ariaLabel }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const eventsRef = useRef(events);
  const selectedRef = useRef<string | null>(selectedId ?? null);
  const onSelectRef = useRef(onSelect);
  const [status, setStatus] = useState<MapStatus>('loading');

  eventsRef.current = events;
  selectedRef.current = selectedId ?? null;
  onSelectRef.current = onSelect;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: el,
        style: BASEMAP_STYLE,
        center: initialView?.center ?? [0, 20],
        zoom: initialView?.zoom ?? 1.2,
        attributionControl: { compact: true },
        cooperativeGestures: true,
        dragRotate: false,
        pitchWithRotate: false,
      });
    } catch {
      setStatus('unsupported');
      return;
    }
    mapRef.current = map;
    map.touchZoomRotate.disableRotation();
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

    let styleLoaded = false;
    let usedFallback = false;

    const addLayers = () => {
      if (map.getSource('events')) return;
      map.addSource('events', { type: 'geojson', data: toGeoJSON(eventsRef.current) });
      map.addLayer({
        id: 'events-circles',
        type: 'circle',
        source: 'events',
        paint: {
          'circle-radius': RADIUS,
          'circle-color': DEPTH_COLOR,
          'circle-opacity': 0.85,
          'circle-stroke-width': 1,
          'circle-stroke-color': '#0a1020',
        },
      });
      map.addLayer({
        id: 'events-selected',
        type: 'circle',
        source: 'events',
        filter: ['==', ['get', 'id'], selectedRef.current ?? ''],
        paint: {
          'circle-radius': RADIUS_SELECTED,
          'circle-color': 'rgba(0,0,0,0)',
          'circle-stroke-width': 3,
          'circle-stroke-color': '#ffffff',
        },
      });
    };

    map.on('style.load', () => {
      styleLoaded = true;
      addLayers();
      setStatus(usedFallback ? 'basemap-fallback' : 'ready');
    });

    map.on('error', () => {
      // A style that never loaded (blocked, offline, bad URL): fall back so events are still visible.
      if (!styleLoaded && !usedFallback) {
        usedFallback = true;
        map.setStyle(FALLBACK_STYLE);
      }
    });

    const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 12 });
    map.on('mousemove', 'events-circles', (e) => {
      const f = e.features?.[0];
      if (!f || f.geometry.type !== 'Point') return;
      map.getCanvas().style.cursor = 'pointer';
      const div = document.createElement('div');
      const mag = typeof f.properties?.mag === 'number' ? f.properties.mag : null;
      div.textContent = `M${formatMag(mag)} · ${String(f.properties?.place ?? '')}`;
      popup
        .setLngLat(f.geometry.coordinates as [number, number])
        .setDOMContent(div)
        .addTo(map);
    });
    map.on('mouseleave', 'events-circles', () => {
      map.getCanvas().style.cursor = '';
      popup.remove();
    });
    map.on('click', 'events-circles', (e) => {
      const id = e.features?.[0]?.properties?.id;
      if (typeof id === 'string') onSelectRef.current?.(id);
    });

    const ro = new ResizeObserver(() => map.resize());
    ro.observe(el);

    return () => {
      ro.disconnect();
      popup.remove();
      map.remove();
      mapRef.current = null;
    };
    // The map is created once; data and selection are synced by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const src = mapRef.current?.getSource('events') as maplibregl.GeoJSONSource | undefined;
    src?.setData(toGeoJSON(events));
  }, [events, status]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (map.getLayer('events-selected')) {
      map.setFilter('events-selected', ['==', ['get', 'id'], selectedId ?? '']);
    }
    if (selectedId) {
      const ev = eventsRef.current.find((e) => e.providerEventId === selectedId);
      if (ev) {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        map.easeTo({
          center: [ev.location.lon, ev.location.lat],
          zoom: Math.max(map.getZoom(), 3.5),
          duration: reduce ? 0 : 600,
        });
      }
    }
  }, [selectedId, status]);

  return (
    <div>
      <div className="relative">
        <div
          ref={containerRef}
          role="region"
          aria-label={ariaLabel}
          className={`${heightClass} w-full overflow-hidden rounded-xl border border-border bg-surface`}
        />
        {status === 'loading' && (
          <div role="status" className="pointer-events-none absolute inset-0 flex items-center justify-center text-muted">
            Loading map…
          </div>
        )}
        {status === 'basemap-fallback' && (
          <p
            role="status"
            className="absolute bottom-8 left-2 right-2 rounded-lg border border-warn bg-[#3a2a08] px-3 py-2 text-sm text-warn sm:right-auto sm:max-w-sm"
          >
            The basemap could not be loaded, so earthquakes are shown on a plain background. The list shows the same events.
          </p>
        )}
        {status === 'unsupported' && (
          <p role="alert" className="absolute inset-0 flex items-center justify-center p-6 text-center text-muted">
            Your browser could not start the interactive map. The list of earthquakes shows the same information.
          </p>
        )}
      </div>
      <MapLegend />
    </div>
  );
}

function MapLegend() {
  const items = [
    { color: '#fde68a', label: 'Shallow (under 70 km)' },
    { color: '#f97316', label: 'Intermediate (70 to 300 km)' },
    { color: '#c026d3', label: 'Deep (over 300 km)' },
  ];
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
      <span>Circle size shows magnitude. Colour shows depth:</span>
      {items.map((i) => (
        <span key={i.label} className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-full border border-bg" style={{ background: i.color }} aria-hidden="true" />
          {i.label}
        </span>
      ))}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { BASEMAP_STYLE } from '../lib/config';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

export interface RasterLayer {
  id: string;
  /** Tile URL templates ({z}/{x}/{y}, or {bbox-epsg-3857} for WMS). */
  tiles: string[];
  attribution?: string;
  /** Highest zoom the tiles exist at; the map enlarges them beyond it. */
  maxzoom?: number;
}

/**
 * A basemap with image layers on top (radar frames, flood extents). All layers load at once and only `visible`
 * is shown, so stepping through frames doesn't flicker. A dot marks `marker` if given.
 */
export default function RasterMap({
  layers,
  visible,
  opacity = 0.75,
  center,
  zoom,
  marker,
  extraMarkers,
  ariaLabel,
  className = 'h-[28rem]',
}: {
  layers: RasterLayer[];
  visible: string | null;
  opacity?: number;
  center: [number, number];
  zoom: number;
  marker?: [number, number] | null;
  /** More dots, each with its own colour and a label for its tooltip. */
  extraMarkers?: { at: [number, number]; color: string; label: string }[];
  ariaLabel: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const extraRef = useRef<maplibregl.Marker[]>([]);
  const [ready, setReady] = useState(false);
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: el,
        style: BASEMAP_STYLE,
        center,
        zoom,
        attributionControl: { compact: true },
        cooperativeGestures: true,
        dragRotate: false,
      });
    } catch {
      setUnsupported(true);
      return;
    }
    mapRef.current = map;
    map.getCanvas().setAttribute('aria-label', `Interactive map: drag to pan, use the buttons or keys to zoom. ${ariaLabel}`);
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.on('style.load', () => setReady(true));
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Add any new layers; remove ones no longer listed.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const want = new Set(layers.map((l) => l.id));
    for (const l of layers) {
      if (map.getSource(l.id)) continue;
      map.addSource(l.id, {
        type: 'raster',
        tiles: l.tiles,
        tileSize: 256,
        attribution: l.attribution,
        ...(l.maxzoom !== undefined ? { maxzoom: l.maxzoom } : {}),
      });
      map.addLayer({
        id: l.id,
        type: 'raster',
        source: l.id,
        paint: {
          'raster-opacity': 0,
          'raster-fade-duration': 0,
          // Switch frames at once: the default 300 ms cross-fade redraws the map ~18 times per step.
          'raster-opacity-transition': { duration: 0, delay: 0 },
        },
      });
    }
    for (const layer of map.getStyle().layers ?? []) {
      if (layer.id.startsWith('rl-') && !want.has(layer.id)) {
        map.removeLayer(layer.id);
        map.removeSource(layer.id);
      }
    }
  }, [layers, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    for (const l of layers) if (map.getLayer(l.id)) map.setPaintProperty(l.id, 'raster-opacity', l.id === visible ? opacity : 0);
  }, [visible, layers, opacity, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.jumpTo({ center, zoom });
    markerRef.current?.remove();
    markerRef.current = marker ? new maplibregl.Marker({ color: '#d7263d' }).setLngLat(marker).addTo(map) : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center[0], center[1], zoom, marker?.[0], marker?.[1]]);

  const extraKey = (extraMarkers ?? []).map((m) => `${m.at[0]},${m.at[1]},${m.color}`).join(';');
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    for (const m of extraRef.current) m.remove();
    extraRef.current = (extraMarkers ?? []).map((m) => {
      const mk = new maplibregl.Marker({ color: m.color }).setLngLat(m.at).addTo(map);
      mk.getElement().setAttribute('title', m.label);
      mk.getElement().setAttribute('aria-label', m.label);
      return mk;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [extraKey]);

  if (unsupported) return <p className="text-muted">This browser cannot show the map (WebGL is unavailable).</p>;
  return (
    <div ref={ref} role="region" aria-label={ariaLabel} className={`${className} w-full overflow-hidden rounded-md border border-border`} />
  );
}

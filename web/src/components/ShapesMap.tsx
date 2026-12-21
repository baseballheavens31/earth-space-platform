import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { BASEMAP_STYLE } from '../lib/config';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

export interface ShapeFeature {
  type: 'Feature';
  /** `fill` and `stroke` colours; `width` line width; `pick` an id passed back when the shape is tapped. */
  properties: { fill?: string; stroke?: string; width?: number; pick?: string };
  geometry: { type: string; coordinates: unknown };
}

/**
 * Filled areas and lines coloured per feature (avalanche zones, tectonic plates and boundaries). Tapping a shape
 * calls `onPick` with its `pick` id; the page's own list is the keyboard and screen-reader alternative.
 */
export default function ShapesMap({
  areas,
  lines = [],
  ariaLabel,
  center = [-110, 42],
  zoom = 3,
  fillOpacity = 0.55,
  edgeOpacity = 0.7,
  onPick,
  className = 'h-[26rem]',
}: {
  areas: ShapeFeature[];
  lines?: ShapeFeature[];
  ariaLabel: string;
  center?: [number, number];
  zoom?: number;
  fillOpacity?: number;
  /** Outline opacity; 0 hides outlines (e.g. when separate lines already trace the edges). */
  edgeOpacity?: number;
  onPick?: (id: string) => void;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const data = useRef({ areas, lines, onPick });
  data.current = { areas, lines, onPick };
  const [unsupported, setUnsupported] = useState(false);
  const fc = (f: ShapeFeature[]) => ({ type: 'FeatureCollection' as const, features: f });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({ container: el, style: BASEMAP_STYLE, center, zoom, attributionControl: { compact: true }, cooperativeGestures: true, dragRotate: false });
    } catch {
      setUnsupported(true);
      return;
    }
    mapRef.current = map;
    map.getCanvas().setAttribute('aria-label', `Interactive map: drag to pan, use the buttons or keys to zoom. ${ariaLabel}`);
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.on('style.load', () => {
      if (map.getSource('areas')) return;
      map.addSource('areas', { type: 'geojson', data: fc(data.current.areas) as never });
      map.addSource('lines', { type: 'geojson', data: fc(data.current.lines) as never });
      map.addLayer({ id: 'areas-fill', type: 'fill', source: 'areas', paint: { 'fill-color': ['coalesce', ['get', 'fill'], '#888888'], 'fill-opacity': fillOpacity } });
      map.addLayer({ id: 'areas-edge', type: 'line', source: 'areas', paint: { 'line-color': ['coalesce', ['get', 'stroke'], '#333333'], 'line-width': 0.6, 'line-opacity': edgeOpacity } });
      map.addLayer({ id: 'lines', type: 'line', source: 'lines', paint: { 'line-color': ['coalesce', ['get', 'stroke'], '#c8241b'], 'line-width': ['coalesce', ['get', 'width'], 2] } });
      for (const layer of ['lines', 'areas-fill']) {
        map.on('click', layer, (e) => {
          const id = e.features?.[0]?.properties?.pick;
          if (typeof id === 'string') data.current.onPick?.(id);
        });
        map.on('mouseenter', layer, () => (map.getCanvas().style.cursor = 'pointer'));
        map.on('mouseleave', layer, () => (map.getCanvas().style.cursor = ''));
      }
    });
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    (mapRef.current?.getSource('areas') as maplibregl.GeoJSONSource | undefined)?.setData(fc(areas) as never);
    (mapRef.current?.getSource('lines') as maplibregl.GeoJSONSource | undefined)?.setData(fc(lines) as never);
  }, [areas, lines]);

  if (unsupported) return <p className="text-muted">This browser cannot show the map (WebGL is unavailable).</p>;
  return <div ref={ref} role="region" aria-label={ariaLabel} className={`${className} w-full overflow-hidden rounded-md border border-border`} />;
}

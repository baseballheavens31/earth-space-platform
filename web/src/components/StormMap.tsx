import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { BASEMAP_STYLE } from '../lib/config';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

export const STORM_COLORS = { tornado: '#c8241b', wind: '#2563eb', hail: '#16a34a' } as const;

export interface MapPoint {
  lat: number;
  lon: number;
  /** Category used to pick the colour and size. */
  kind: string;
}

/**
 * Coloured points over the US (storm reports, flooding gauges). The lists on each page are the non-visual
 * alternative. `colors` maps kind to colour; kinds in `large` are drawn bigger.
 */
export default function StormMap({
  reports,
  ariaLabel,
  colors = STORM_COLORS,
  large = ['tornado'],
  center = [-96, 38],
  zoom = 2.8,
}: {
  reports: MapPoint[];
  ariaLabel: string;
  colors?: Record<string, string>;
  large?: string[];
  /** Starting view; defaults to the contiguous US. */
  center?: [number, number];
  zoom?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const dataRef = useRef(reports);
  dataRef.current = reports;
  const [unsupported, setUnsupported] = useState(false);
  const toGeo = (rs: MapPoint[]) => ({
    type: 'FeatureCollection' as const,
    features: rs.map((r) => ({
      type: 'Feature' as const,
      properties: { kind: r.kind },
      geometry: { type: 'Point' as const, coordinates: [r.lon, r.lat] },
    })),
  });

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
    // MapLibre labels every canvas "Map"; give each its own name so several maps on a page stay distinct.
    map.getCanvas().setAttribute('aria-label', `Interactive map: drag to pan, use the buttons or keys to zoom. ${ariaLabel}`);
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.on('style.load', () => {
      if (map.getSource('reports')) return;
      map.addSource('reports', { type: 'geojson', data: toGeo(dataRef.current) });
      map.addLayer({
        id: 'reports',
        type: 'circle',
        source: 'reports',
        paint: {
          'circle-radius': large.length ? ['match', ['get', 'kind'], large, 7, 5] : 5,
          'circle-color': ['match', ['get', 'kind'], ...Object.entries(colors).flat(), '#888888'] as unknown as string,
          'circle-stroke-width': 1,
          'circle-stroke-color': '#ffffff',
        },
      });
    });
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    (mapRef.current?.getSource('reports') as maplibregl.GeoJSONSource | undefined)?.setData(toGeo(reports));
  }, [reports]);

  if (unsupported) return <p className="text-muted">This browser cannot show the map (WebGL is unavailable).</p>;
  return (
    <div ref={ref} role="region" aria-label={ariaLabel} className="h-[24rem] w-full overflow-hidden rounded-md border border-border" />
  );
}

import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import type { StormReport } from '@esi/core';
import { BASEMAP_STYLE } from '../lib/config';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

export const STORM_COLORS = { tornado: '#c8241b', wind: '#2563eb', hail: '#16a34a' } as const;

/** Storm reports as coloured points over the US. The lists on the page are the non-visual alternative. */
export default function StormMap({ reports, ariaLabel }: { reports: StormReport[]; ariaLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const dataRef = useRef(reports);
  dataRef.current = reports;
  const [unsupported, setUnsupported] = useState(false);
  const toGeo = (rs: StormReport[]) => ({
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
        center: [-96, 38],
        zoom: 2.8,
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
    map.on('style.load', () => {
      if (map.getSource('reports')) return;
      map.addSource('reports', { type: 'geojson', data: toGeo(dataRef.current) });
      map.addLayer({
        id: 'reports',
        type: 'circle',
        source: 'reports',
        paint: {
          'circle-radius': ['match', ['get', 'kind'], 'tornado', 7, 5],
          'circle-color': ['match', ['get', 'kind'], 'tornado', STORM_COLORS.tornado, 'hail', STORM_COLORS.hail, STORM_COLORS.wind],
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

import { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import type { StormForecast, TropicalCyclone } from '@esi/core';
import { BASEMAP_STYLE } from '../lib/config';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

export const CAT_COLORS = ['#ffe066', '#ffb347', '#ff7f50', '#e0412b', '#9b1c4f'];
const TS_COLOR = '#5ad1e6';
const catColor = (c: number | null) => (c ? (CAT_COLORS[c - 1] ?? TS_COLOR) : TS_COLOR);

type FC = { type: 'FeatureCollection'; features: { type: 'Feature'; properties: Record<string, unknown>; geometry: unknown }[] };
const fc = (features: FC['features']): FC => ({ type: 'FeatureCollection', features });

function layersData(storms: TropicalCyclone[], forecasts: Map<string, StormForecast>) {
  const cones: FC['features'] = [];
  const tracks: FC['features'] = [];
  const past: FC['features'] = [];
  const points: FC['features'] = [];
  for (const s of storms) {
    const f = s.bin ? forecasts.get(s.bin) : undefined;
    for (const g of f?.cone ?? []) cones.push({ type: 'Feature', properties: { name: s.name }, geometry: g });
    for (const g of f?.track ?? []) tracks.push({ type: 'Feature', properties: { name: s.name }, geometry: g });
    for (const g of f?.past ?? []) past.push({ type: 'Feature', properties: { name: s.name }, geometry: g });
    const pts = f?.points.length ? f.points : [{ lat: s.lat, lon: s.lon, tau: 0, category: s.category, windKt: s.windKt, label: '' }];
    for (const p of pts)
      points.push({
        type: 'Feature',
        properties: { color: catColor(p.category), now: p.tau === 0 ? 1 : 0, label: p.tau === 0 ? s.name : p.label },
        geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
      });
  }
  return { cones: fc(cones), tracks: fc(tracks), past: fc(past), points: fc(points) };
}

/**
 * Active storms with NHC's cone of uncertainty, forecast track and positions (coloured by category), and the
 * past track. The storm list on the page is the non-visual alternative.
 */
export default function HurricaneMap({
  storms,
  forecasts,
  ariaLabel,
}: {
  storms: TropicalCyclone[];
  forecasts: Map<string, StormForecast>;
  ariaLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  // Built once per data change, not on every render of the page around it.
  const data = useMemo(() => layersData(storms, forecasts), [storms, forecasts]);
  const dataRef = useRef(data);
  dataRef.current = data;
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: el,
        style: BASEMAP_STYLE,
        center: [-90, 22],
        zoom: 1.8,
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
      if (map.getSource('cones')) return;
      const d = dataRef.current;
      map.addSource('cones', { type: 'geojson', data: d.cones as never });
      map.addSource('tracks', { type: 'geojson', data: d.tracks as never });
      map.addSource('past', { type: 'geojson', data: d.past as never });
      map.addSource('points', { type: 'geojson', data: d.points as never });
      map.addLayer({ id: 'cones', type: 'fill', source: 'cones', paint: { 'fill-color': '#ffffff', 'fill-opacity': 0.35 } });
      map.addLayer({ id: 'cone-edges', type: 'line', source: 'cones', paint: { 'line-color': '#334155', 'line-width': 1.2 } });
      map.addLayer({
        id: 'past',
        type: 'line',
        source: 'past',
        paint: { 'line-color': '#475569', 'line-width': 2, 'line-dasharray': [1.5, 1.5] },
      });
      map.addLayer({ id: 'tracks', type: 'line', source: 'tracks', paint: { 'line-color': '#0f172a', 'line-width': 1.8 } });
      map.addLayer({
        id: 'points',
        type: 'circle',
        source: 'points',
        paint: {
          'circle-radius': ['case', ['==', ['get', 'now'], 1], 9, 5.5],
          'circle-color': ['get', 'color'],
          'circle-stroke-width': ['case', ['==', ['get', 'now'], 1], 2.5, 1],
          'circle-stroke-color': '#0f172a',
        },
      });
      map.addLayer({
        id: 'point-labels',
        type: 'symbol',
        source: 'points',
        layout: { 'text-field': ['get', 'label'], 'text-size': 11, 'text-offset': [0.9, 0], 'text-anchor': 'left', 'text-optional': true },
        paint: { 'text-color': '#0f172a', 'text-halo-color': '#ffffff', 'text-halo-width': 1.4 },
      });
      // Frame the storms and their cones.
      const b = new maplibregl.LngLatBounds();
      const walk = (c: unknown): void => {
        if (Array.isArray(c) && typeof c[0] === 'number' && typeof c[1] === 'number') b.extend([c[0], c[1]]);
        else if (Array.isArray(c)) c.forEach(walk);
      };
      for (const f of [...d.cones.features, ...d.points.features]) walk((f.geometry as { coordinates?: unknown })?.coordinates);
      if (!b.isEmpty()) map.fitBounds(b, { padding: 40, duration: 0, maxZoom: 5 });
    });
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const m = mapRef.current;
    if (!m?.getSource('cones')) return;
    const d = data;
    (m.getSource('cones') as maplibregl.GeoJSONSource).setData(d.cones as never);
    (m.getSource('tracks') as maplibregl.GeoJSONSource).setData(d.tracks as never);
    (m.getSource('past') as maplibregl.GeoJSONSource).setData(d.past as never);
    (m.getSource('points') as maplibregl.GeoJSONSource).setData(d.points as never);
  }, [data]);

  if (unsupported) return <p className="text-muted">This browser cannot show the map (WebGL is unavailable).</p>;
  return <div ref={ref} role="region" aria-label={ariaLabel} className="h-[28rem] w-full overflow-hidden rounded-md border border-border" />;
}

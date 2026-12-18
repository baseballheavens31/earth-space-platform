import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import type { EclipsePath } from '@esi/core/eclipse-path';
import { BASEMAP_STYLE } from '../lib/config';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

export const PATH_COLOR = { total: '#7c3aed', annular: '#d97706' } as const;

export interface CityDot {
  name: string;
  lat: number;
  lon: number;
  /** Fraction of the Sun covered, 0 to 1. */
  coverage: number;
  central: boolean;
}

/**
 * The path of totality (or of the ring, for an annular eclipse) with the centre line, the cities from the table
 * shaded by how much of the Sun is covered, and the viewer's place. The city table on the page is the
 * non-visual alternative.
 */
export default function EclipsePathMap({
  path,
  kind,
  cities,
  place,
  greatest,
  ariaLabel,
}: {
  path: EclipsePath | null;
  kind: 'total' | 'annular' | 'hybrid' | 'partial';
  cities: CityDot[];
  place: { lat: number; lon: number; name: string } | null;
  greatest: [number, number] | null;
  ariaLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [unsupported, setUnsupported] = useState(false);
  const color = kind === 'annular' ? PATH_COLOR.annular : PATH_COLOR.total;

  const placeGeo = (p: typeof place) => ({
    type: 'FeatureCollection' as const,
    features: p ? [{ type: 'Feature' as const, properties: { name: p.name }, geometry: { type: 'Point' as const, coordinates: [p.lon, p.lat] } }] : [],
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: el,
        style: BASEMAP_STYLE,
        center: greatest ? [greatest[1], greatest[0]] : [0, 20],
        zoom: 1.6,
        attributionControl: { compact: true },
        cooperativeGestures: true,
        dragRotate: false,
        renderWorldCopies: true,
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
      if (map.getSource('path')) return;
      if (path && path.north.length > 1 && path.south.length > 1) {
        const ring = [...path.north, ...[...path.south].reverse(), path.north[0]!];
        map.addSource('path', {
          type: 'geojson',
          data: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } },
        });
        map.addLayer({ id: 'path-fill', type: 'fill', source: 'path', paint: { 'fill-color': color, 'fill-opacity': 0.45 } });
        map.addLayer({ id: 'path-edge', type: 'line', source: 'path', paint: { 'line-color': color, 'line-width': 1.2 } });
        map.addSource('centre', {
          type: 'geojson',
          data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: path.centre } },
        });
        map.addLayer({
          id: 'centre',
          type: 'line',
          source: 'centre',
          paint: { 'line-color': '#ffffff', 'line-width': 1, 'line-dasharray': [2, 2], 'line-opacity': 0.9 },
        });
        const b = new maplibregl.LngLatBounds();
        for (const p of [...path.north, ...path.south]) b.extend(p as [number, number]);
        map.fitBounds(b, { padding: 30, duration: 0, maxZoom: 5 });
      }
      map.addSource('cities', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: cities.map((c) => ({
            type: 'Feature',
            properties: { name: c.name, cov: c.coverage, central: c.central ? 1 : 0 },
            geometry: { type: 'Point', coordinates: [c.lon, c.lat] },
          })),
        },
      });
      map.addLayer({
        id: 'cities',
        type: 'circle',
        source: 'cities',
        paint: {
          'circle-radius': ['case', ['==', ['get', 'central'], 1], 6, 4.5],
          'circle-color': ['interpolate', ['linear'], ['get', 'cov'], 0, '#fef3c7', 0.5, '#f59e0b', 1, '#b91c1c'],
          'circle-stroke-width': 1,
          'circle-stroke-color': '#1f2937',
        },
      });
      map.addLayer({
        id: 'city-labels',
        type: 'symbol',
        source: 'cities',
        minzoom: 3,
        layout: { 'text-field': ['get', 'name'], 'text-size': 11, 'text-offset': [0, 1.1], 'text-anchor': 'top' },
        paint: { 'text-color': '#111827', 'text-halo-color': '#ffffff', 'text-halo-width': 1.2 },
      });
      map.addSource('place', { type: 'geojson', data: placeGeo(place) });
      map.addLayer({
        id: 'place',
        type: 'circle',
        source: 'place',
        paint: { 'circle-radius': 7, 'circle-color': '#2563eb', 'circle-stroke-width': 2, 'circle-stroke-color': '#ffffff' },
      });
    });
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // The path and cities are fixed for a page; only the place changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  useEffect(() => {
    (mapRef.current?.getSource('place') as maplibregl.GeoJSONSource | undefined)?.setData(placeGeo(place));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place?.lat, place?.lon]);

  if (unsupported) return <p className="text-muted">This browser cannot show the map (WebGL is unavailable).</p>;
  return <div ref={ref} role="region" aria-label={ariaLabel} className="h-[26rem] w-full overflow-hidden rounded-md border border-border" />;
}

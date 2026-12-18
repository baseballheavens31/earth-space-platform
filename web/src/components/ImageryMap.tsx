import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { GIBS_MAX_ZOOM } from '@esi/core';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

const ATTRIBUTION = 'Imagery: <a href="https://earthdata.nasa.gov/gibs" target="_blank" rel="noreferrer">NASA GIBS</a>';

/**
 * One day of satellite imagery around a place, with the place marked. The description beside it is the
 * non-visual alternative; this map adds the picture.
 */
export default function ImageryMap({
  tiles,
  lat,
  lon,
  ariaLabel,
  maxZoom = GIBS_MAX_ZOOM,
  zoom = 6,
}: {
  tiles: string;
  lat: number;
  lon: number;
  ariaLabel: string;
  maxZoom?: number;
  zoom?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: el,
        style: {
          version: 8,
          sources: {
            imagery: { type: 'raster', tiles: [tiles], tileSize: 256, maxzoom: maxZoom, attribution: ATTRIBUTION },
            place: { type: 'geojson', data: { type: 'Point', coordinates: [lon, lat] } },
          },
          layers: [
            { id: 'bg', type: 'background', paint: { 'background-color': '#0a1020' } },
            { id: 'imagery', type: 'raster', source: 'imagery' },
            {
              id: 'place-halo',
              type: 'circle',
              source: 'place',
              paint: { 'circle-radius': 9, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-width': 3, 'circle-stroke-color': '#ffffff' },
            },
            {
              id: 'place',
              type: 'circle',
              source: 'place',
              paint: { 'circle-radius': 9, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-width': 1.5, 'circle-stroke-color': '#c2331c' },
            },
          ],
        },
        center: [lon, lat],
        zoom,
        maxZoom: maxZoom + 1,
        attributionControl: { compact: false },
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
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // The map is created once; tiles and position are updated below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const apply = () => (map.getSource('imagery') as maplibregl.RasterTileSource | undefined)?.setTiles([tiles]);
    if (map.isStyleLoaded()) apply();
    else map.once('load', apply);
  }, [tiles]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const apply = () => {
      (map.getSource('place') as maplibregl.GeoJSONSource | undefined)?.setData({ type: 'Point', coordinates: [lon, lat] });
      map.jumpTo({ center: [lon, lat] });
    };
    if (map.isStyleLoaded()) apply();
    else map.once('load', apply);
  }, [lat, lon]);

  if (unsupported) return <p className="text-muted">This browser cannot show the imagery map (WebGL is unavailable).</p>;
  return (
    <div ref={ref} role="region" aria-label={ariaLabel} className="h-[28rem] w-full overflow-hidden rounded-md border border-border" />
  );
}

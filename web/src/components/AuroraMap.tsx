import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import type { OvationGrid } from '@esi/core';
import { BASEMAP_STYLE } from '../lib/config';
import { subsolarPoint } from '../lib/subsolar';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

const MAX_LAT = 85.0511; // Web Mercator's square edge
const SIZE = 512;
const RAD = Math.PI / 180;

/** Colour for a chance of aurora overhead, NOAA-style: green, through yellow, to red. */
export function auroraColor(p: number): [number, number, number, number] {
  if (p < 4) return [0, 0, 0, 0];
  const a = Math.round(255 * Math.min(0.85, 0.3 + p / 70));
  if (p < 35) return [34, 197, 94, a];
  if (p < 65) return [250, 204, 21, a];
  return [239, 68, 68, a];
}

/** Draw the model onto a Web Mercator square, with the night side shaded, as a PNG data URL. */
function drawOverlay(g: OvationGrid, now: Date): string {
  const c = document.createElement('canvas');
  c.width = SIZE;
  c.height = SIZE;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(SIZE, SIZE);
  const sun = subsolarPoint(now);
  const sLat = sun.lat * RAD;
  for (let y = 0; y < SIZE; y += 1) {
    const lat = Math.atan(Math.sinh(Math.PI * (1 - (2 * (y + 0.5)) / SIZE))) / RAD;
    // Bilinear blend between the four surrounding 1-degree grid points, so the oval draws smoothly.
    const la0 = Math.max(-90, Math.min(89, Math.floor(lat)));
    const fy = lat - la0;
    for (let x = 0; x < SIZE; x += 1) {
      const lon = -180 + ((x + 0.5) / SIZE) * 360;
      const lon360 = (lon + 360) % 360;
      const lo0 = Math.floor(lon360) % 360;
      const lo1 = (lo0 + 1) % 360;
      const fx = lon360 - Math.floor(lon360);
      const at = (lo: number, la: number) => g.cells[lo * 181 + la + 90] ?? 0;
      const p =
        at(lo0, la0) * (1 - fx) * (1 - fy) + at(lo1, la0) * fx * (1 - fy) + at(lo0, la0 + 1) * (1 - fx) * fy + at(lo1, la0 + 1) * fx * fy;
      const i = (y * SIZE + x) * 4;
      // Sun altitude: night (below -6°, civil twilight) gets a soft shade.
      const cosZ = Math.sin(lat * RAD) * Math.sin(sLat) + Math.cos(lat * RAD) * Math.cos(sLat) * Math.cos((lon - sun.lon) * RAD);
      const night = cosZ < Math.sin(-6 * RAD);
      const [r, gg, b, a] = auroraColor(p);
      if (a > 0) {
        img.data[i] = r;
        img.data[i + 1] = gg;
        img.data[i + 2] = b;
        img.data[i + 3] = a;
      } else if (night) {
        img.data[i] = 15;
        img.data[i + 1] = 23;
        img.data[i + 2] = 42;
        img.data[i + 3] = 70;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

/**
 * NOAA's aurora oval on a world map, with night shaded and the viewer's place. The text beside it (chance at
 * your place, strongest now) is the non-visual alternative.
 */
export default function AuroraMap({
  grid,
  place,
  ariaLabel,
}: {
  grid: OvationGrid;
  place: { lat: number; lon: number; name: string };
  ariaLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const gridRef = useRef(grid);
  gridRef.current = grid;
  const [unsupported, setUnsupported] = useState(false);
  const corners: [[number, number], [number, number], [number, number], [number, number]] = [
    [-180, MAX_LAT],
    [180, MAX_LAT],
    [180, -MAX_LAT],
    [-180, -MAX_LAT],
  ];
  const placeGeo = () => ({
    type: 'FeatureCollection' as const,
    features: [{ type: 'Feature' as const, properties: {}, geometry: { type: 'Point' as const, coordinates: [place.lon, place.lat] } }],
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: el,
        style: BASEMAP_STYLE,
        center: [place.lon, place.lat >= 0 ? 58 : -58],
        zoom: 1.4,
        minZoom: 0.5,
        maxZoom: 6,
        attributionControl: { compact: true },
        cooperativeGestures: true,
        dragRotate: false,
        renderWorldCopies: false,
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
      if (map.getSource('aurora')) return;
      map.addSource('aurora', { type: 'image', url: drawOverlay(gridRef.current, new Date()), coordinates: corners });
      map.addLayer({ id: 'aurora', type: 'raster', source: 'aurora', paint: { 'raster-opacity': 1, 'raster-resampling': 'linear' } });
      map.addSource('place', { type: 'geojson', data: placeGeo() });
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // New model run: redraw the overlay.
  useEffect(() => {
    (mapRef.current?.getSource('aurora') as maplibregl.ImageSource | undefined)?.updateImage({
      url: drawOverlay(grid, new Date()),
      coordinates: corners,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grid]);

  useEffect(() => {
    (mapRef.current?.getSource('place') as maplibregl.GeoJSONSource | undefined)?.setData(placeGeo());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place.lat, place.lon]);

  if (unsupported) return <p className="text-muted">This browser cannot show the map (WebGL is unavailable).</p>;
  return <div ref={ref} role="region" aria-label={ariaLabel} className="h-[26rem] w-full overflow-hidden rounded-md border border-border" />;
}

import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { groundPoint, groundTrack, type GroundPoint, type OmmRecord } from '@esi/core/passes';
import { BASEMAP_STYLE } from '../lib/config';
import { subsolarPoint } from '../lib/subsolar';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

const fc = (features: unknown[]) => ({ type: 'FeatureCollection' as const, features }) as never;

/**
 * Where a space station is right now, moving once a second, with its path for the last 45 and next 90 minutes.
 * The line of figures under the map is the text alternative.
 */
export default function IssLiveMap({ omm, name, place }: { omm: OmmRecord; name: string; place: { lat: number; lon: number; name: string } }) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [pos, setPos] = useState<GroundPoint | null>(() => groundPoint(omm, new Date()));
  const [follow, setFollow] = useState(true);
  const followRef = useRef(follow);
  followRef.current = follow;
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let map: maplibregl.Map;
    const g0 = groundPoint(omm, new Date());
    try {
      map = new maplibregl.Map({
        container: el,
        style: BASEMAP_STYLE,
        center: g0 ? [g0.lon, g0.lat] : [0, 0],
        zoom: 1.6,
        attributionControl: { compact: true },
        cooperativeGestures: true,
        dragRotate: false,
      });
    } catch {
      setUnsupported(true);
      return;
    }
    mapRef.current = map;
    map.getCanvas().setAttribute('aria-label', `Interactive map: drag to pan, use the buttons or keys to zoom. Where the ${name} is now.`);
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.on('dragstart', () => setFollow(false));
    map.on('style.load', () => {
      const now = new Date();
      map.addSource('track', { type: 'geojson', data: fc(groundTrack(omm, now).map((l) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: l } }))) });
      map.addLayer({ id: 'track', type: 'line', source: 'track', paint: { 'line-color': '#e4572e', 'line-width': 2, 'line-dasharray': [2, 1.5] } });
      map.addSource('place', { type: 'geojson', data: fc([{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [place.lon, place.lat] } }]) });
      map.addLayer({ id: 'place', type: 'circle', source: 'place', paint: { 'circle-radius': 6, 'circle-color': '#2563eb', 'circle-stroke-width': 2, 'circle-stroke-color': '#fff' } });
      map.addSource('sat', { type: 'geojson', data: fc([]) });
      map.addLayer({ id: 'sat-halo', type: 'circle', source: 'sat', paint: { 'circle-radius': 14, 'circle-color': '#e4572e', 'circle-opacity': 0.25 } });
      map.addLayer({ id: 'sat', type: 'circle', source: 'sat', paint: { 'circle-radius': 7, 'circle-color': '#e4572e', 'circle-stroke-width': 2, 'circle-stroke-color': '#fff' } });
    });
    let lastTrack = Date.now();
    const id = window.setInterval(() => {
      const now = new Date();
      const g = groundPoint(omm, now);
      setPos(g);
      if (!g || !map.getSource('sat')) return;
      (map.getSource('sat') as maplibregl.GeoJSONSource).setData(fc([{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [g.lon, g.lat] } }]));
      if (now.getTime() - lastTrack > 60_000) {
        lastTrack = now.getTime();
        (map.getSource('track') as maplibregl.GeoJSONSource).setData(fc(groundTrack(omm, now).map((l) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: l } }))));
      }
      if (followRef.current) map.easeTo({ center: [g.lon, g.lat], duration: 900 });
    }, 1000);
    return () => {
      window.clearInterval(id);
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [omm]);

  if (unsupported) return <p className="text-muted">This browser cannot show the map (WebGL is unavailable).</p>;
  const sun = subsolarPoint(new Date());
  const r = Math.PI / 180;
  const day = pos ? Math.sin(pos.lat * r) * Math.sin(sun.lat * r) + Math.cos(pos.lat * r) * Math.cos(sun.lat * r) * Math.cos((pos.lon - sun.lon) * r) > 0 : null;
  return (
    <div>
      <div ref={ref} role="region" aria-label={`Live map of the ${name}`} className="h-[24rem] w-full overflow-hidden rounded-md border border-border" />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-sm">
        <p aria-live="off" className="tabular-nums">
          {pos
            ? `Now over ${Math.abs(pos.lat).toFixed(1)}° ${pos.lat >= 0 ? 'N' : 'S'}, ${Math.abs(pos.lon).toFixed(1)}° ${pos.lon >= 0 ? 'E' : 'W'}, ${Math.round(pos.altKm)} km up, moving at ${Math.round(pos.speedKms * 3600).toLocaleString('en-US')} km/h (${Math.round(pos.speedKms * 2237).toLocaleString('en-US')} mph), over the ${day ? 'daylit' : 'night'} side.`
            : 'Position unavailable.'}
        </p>
        {!follow && (
          <button type="button" onClick={() => setFollow(true)} className="rounded-full border border-border px-3 py-1">
            Follow the station
          </button>
        )}
      </div>
      <p className="mt-1 text-sm text-muted">Dashed line: where it was 45 minutes ago to where it will be in 90 minutes. Blue dot: {place.name}.</p>
    </div>
  );
}

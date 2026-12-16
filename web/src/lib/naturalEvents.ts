import type { EonetCategory } from '@esi/core';

/** Colour and label per EONET category, shared by the map, legend and filters. */
export const CATEGORY_STYLE: Record<EonetCategory, { color: string; label: string; one: string; many: string }> = {
  wildfires: { color: '#f97316', label: 'Wildfires', one: 'wildfire', many: 'wildfires' },
  volcanoes: { color: '#dc2626', label: 'Volcanoes', one: 'volcano', many: 'volcanoes' },
  severeStorms: { color: '#38bdf8', label: 'Severe storms', one: 'severe storm', many: 'severe storms' },
  seaLakeIce: { color: '#e2e8f0', label: 'Sea and lake ice', one: 'ice event', many: 'ice events' },
  other: { color: '#a3e635', label: 'Other', one: 'other event', many: 'other events' },
};

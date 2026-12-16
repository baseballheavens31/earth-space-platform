import { depthClass, magnitudeClass, type EarthquakeEvent } from '@esi/core';
import { formatMag } from './format';

export type ExplainTag = 'Measurement' | 'Model estimate' | 'Context' | 'Caution';

export interface ExplainPoint {
  tag: ExplainTag;
  text: string;
}

/**
 * Rule-based plain-language reading of one earthquake. It only restates what the
 * data supports and never infers impact the provider has not reported.
 * (AI-written interpretations come later and will be labelled as such.)
 */
export function explainEarthquake(e: EarthquakeEvent): ExplainPoint[] {
  const out: ExplainPoint[] = [];
  const { magnitude, magnitudeType, pagerAlert, feltReports, tsunamiFlag } = e.ext;

  if (magnitude !== null) {
    const c = magnitudeClass(magnitude);
    out.push({
      tag: 'Measurement',
      text: `Magnitude ${formatMag(magnitude)}${magnitudeType ? ` (type ${magnitudeType})` : ''} falls in the "${c.label}" class (${c.rangeLabel}). ${c.typicalEffects} Actual effects depend on depth, distance, local geology and building quality.`,
    });
  } else {
    out.push({ tag: 'Caution', text: 'No magnitude has been reported for this event yet.' });
  }

  const depth = e.location.depthKm;
  if (depth !== null) {
    const d = depthClass(depth);
    const extra =
      d.id === 'shallow'
        ? 'For the same magnitude, shallow earthquakes usually shake the ground surface harder than deeper ones.'
        : 'For the same magnitude, deeper earthquakes usually produce weaker shaking at the surface.';
    out.push({ tag: 'Measurement', text: `Depth ${depth.toFixed(1)} km is ${d.label.toLowerCase()} (${d.rangeLabel}). ${extra}` });
  }

  if (e.status === 'automatic') {
    out.push({
      tag: 'Caution',
      text: 'This is an automatic solution. Magnitude, location and depth can change noticeably once a seismologist reviews it.',
    });
  } else if (e.status === 'reviewed') {
    out.push({ tag: 'Context', text: 'A seismologist has reviewed this solution. Small revisions are still possible.' });
  } else if (e.status === 'deleted') {
    out.push({ tag: 'Caution', text: 'USGS has marked this event as deleted. It should not be treated as a real earthquake.' });
  }

  if (pagerAlert) {
    out.push({
      tag: 'Model estimate',
      text: `USGS PAGER alert level: ${pagerAlert}. PAGER is an automated estimate of likely fatalities and economic loss and is revised as information arrives.`,
    });
  } else {
    out.push({ tag: 'Context', text: 'USGS has not published a PAGER impact estimate for this event.' });
  }

  if (feltReports !== null && feltReports > 0) {
    out.push({
      tag: 'Measurement',
      text: `${feltReports.toLocaleString('en-US')} ${feltReports === 1 ? 'person has' : 'people have'} reported feeling it through USGS "Did You Feel It?". The count depends on how many people live nearby as well as on the earthquake.`,
    });
  }

  if (tsunamiFlag) {
    out.push({
      tag: 'Caution',
      text: 'The USGS tsunami flag is set. This only means the earthquake was in an ocean region and large enough that tsunami warning centres should be consulted. It does not mean a tsunami occurred. Follow official tsunami warnings and local emergency guidance.',
    });
  }

  return out;
}

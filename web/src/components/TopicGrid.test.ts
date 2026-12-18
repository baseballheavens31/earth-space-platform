import { describe, expect, it } from 'vitest';
import { aodTileTemplate, gibsTileTemplate, sstTileTemplate } from '@esi/core';
import { satelliteThumb } from './TopicGrid';
import { GIBS_BASE } from '../lib/config';

const tile = (t: string) => t.replace('{z}', '2').replace('{y}', '1').replace('{x}', '1');

describe('Explore grid satellite thumbnails', () => {
  it('use the same NASA GIBS layers as the pages they open', () => {
    const day = '2026-12-16';
    expect(satelliteThumb('/earth-from-space', day)?.src).toBe(tile(gibsTileTemplate('noaa-20', day, GIBS_BASE)));
    expect(satelliteThumb('/oceans', day)?.src).toBe(tile(sstTileTemplate(day, GIBS_BASE)));
    expect(satelliteThumb('/air-quality', day)?.src).toBe(tile(aodTileTemplate(day, GIBS_BASE)));
    expect(satelliteThumb('/drought', day)).toBeNull();
  });
});

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseTsunamiBulletins, tidyRegion, tsunamiLevel } from '../src/providers/tsunami';

const body = JSON.parse(readFileSync(resolve(__dirname, 'recorded/tsunami-bulletins-compact.json'), 'utf8'));

describe('tsunami bulletins (recorded database copy)', () => {
  const list = parseTsunamiBulletins(body);
  it('reads both centers, newest first', () => {
    expect(list.map((b) => b.center)).toEqual(['National Tsunami Warning Center', 'Pacific Tsunami Warning Center']);
    expect(list[0]).toMatchObject({
      region: '45 miles NW of Amchitka, Alaska',
      level: 'information',
      magnitude: 5.5,
      note: 'There is NO tsunami danger from this earthquake.',
    });
    expect(list[1]).toMatchObject({ region: 'Chiapas Mexico', magnitude: 6.8, note: null });
  });
  it('drops links outside tsunami.gov', () => {
    const x = parseTsunamiBulletins({
      bulletins: [{ issued: '2026-12-16T21:21:21Z', category: 'Warning', bulletinUrl: 'https://evil.example/' }],
    });
    expect(x[0]).toMatchObject({ bulletinUrl: null, level: 'warning' });
  });
});

describe('levels and names', () => {
  it('reads levels from the category', () => {
    expect(
      ['Warning', 'Advisory', 'Watch', 'Threat', 'Information', 'Cancellation', 'Tsunami Warning Cancellation', 'Test'].map(tsunamiLevel),
    ).toEqual(['warning', 'advisory', 'watch', 'threat', 'information', 'cancellation', 'cancellation', 'other']);
  });
  it('tidies shouted region names only', () => {
    expect(tidyRegion('OFF THE COAST OF  NORTHERN CALIFORNIA')).toBe('Off the Coast of Northern California');
    expect(tidyRegion('45 miles NW of Amchitka, Alaska')).toBe('45 miles NW of Amchitka, Alaska');
  });
});

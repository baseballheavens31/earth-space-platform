import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cellsNear, compass8, distanceToTrackMi, parseGmlMonthly, ratingLabel, summarizeTornadoes, tornadoesNear, yearlyGrowth, type TornadoRow } from './batch12';

const cell = (k: string) => JSON.parse(readFileSync(resolve(__dirname, `../../public/data/tornadoes/${k}.json`), 'utf8')) as TornadoRow[];

describe('tornado history', () => {
  it('measures distance to a track segment', () => {
    expect(distanceToTrackMi(35, -97, [35, -97.1], [35, -96.9])).toBeCloseTo(0, 5);
    expect(distanceToTrackMi(35.1, -97, [35, -97.1], [35, -96.9])).toBeCloseTo(6.9, 1);
    expect(distanceToTrackMi(35, -96.8, [35, -97.1], [35, -96.9])).toBeCloseTo(5.67, 1);
  });
  it('picks the map squares around a place', () => {
    expect(cellsNear(35.3, -97.5, 25)).toEqual(['34_-98']);
    expect(cellsNear(36.1, -97.9, 25).sort()).toEqual(['34_-100', '34_-98', '36_-100', '36_-98']);
  });
  it('finds the Moore, Oklahoma tornadoes of 1999 and 2013 in the NOAA record', () => {
    const moore = tornadoesNear(cell('34_-98'), 35.339, -97.487, 10);
    const may1999 = moore.find((t) => t.date === '1999-05-03' && t.mag === 5)!;
    const may2013 = moore.find((t) => t.date === '2013-05-20')!;
    expect(may1999.deaths).toBe(36);
    expect(ratingLabel(may1999)).toBe('F5');
    expect(may2013.deaths).toBe(24);
    expect(ratingLabel(may2013)).toBe('EF5');
    const s = summarizeTornadoes(moore, 1950, 2024);
    expect(s.deadliest[0]!.date).toBe('1999-05-03');
    expect(s.byDecade).toHaveLength(8);
    expect(s.byMonth[4]).toBeGreaterThan(s.byMonth[0]!);
  });
  it('labels ratings by scale era', () => {
    expect(ratingLabel({ mag: 3, date: '2007-01-31' })).toBe('F3');
    expect(ratingLabel({ mag: 3, date: '2007-02-01' })).toBe('EF3');
    expect(ratingLabel({ mag: null, date: '2020-04-12' })).toBe('EF?');
  });
});

describe('methane', () => {
  const csv = ['# comment', 'year,month,decimal,average,average_unc,trend,trend_unc',
    ...Array.from({ length: 24 }, (_, i) => `${2023 + Math.floor(i / 12)},${(i % 12) + 1},0,${1900 + i},1,${1899 + i},1`), '2025,1,0,-9.99,-9.99,-9.99,-9.99'].join('\n');
  it('parses NOAA GML monthly files and skips missing values', () => {
    const m = parseGmlMonthly(csv);
    expect(m).toHaveLength(24);
    expect(m[0]).toEqual({ year: 2023, month: 1, value: 1900, trend: 1899 });
  });
  it('works out yearly rises for complete years only', () => {
    const g = yearlyGrowth(parseGmlMonthly(csv));
    expect(g.map((x) => x.year)).toEqual([2023, 2024]);
    expect(g[1]!.rise).toBeCloseTo(12, 6);
    expect(g[0]!.rise).toBeNull();
  });
  it('names compass directions', () => {
    expect(compass8(0)).toBe('north');
    expect(compass8(134)).toBe('southeast');
    expect(compass8(-10)).toBe('north');
    expect(compass8(300)).toBe('northwest');
  });
});

describe('hail history', async () => {
  const { hailCellsNear, hailName, hailNear, summarizeHail } = await import('./batch12');
  it('names hail sizes the way the NWS does', () => {
    expect(hailName(1.75)).toBe('golf ball');
    expect(hailName(1.8)).toBe('golf ball');
    expect(hailName(4)).toBe('softball');
    expect(hailName(0.3)).toBe('pea');
  });
  it('finds the 2013 El Reno area giant hail in the NOAA record', () => {
    const keys = hailCellsNear(35.52, -97.98, 5);
    expect(keys).toContain('35_-98');
    const cells = keys.map((key) => ({ key, rows: JSON.parse(readFileSync(resolve(__dirname, `../../public/data/hail/${key}.json`), 'utf8')) }));
    const list = hailNear(cells, 35.52, -97.98, 5);
    const s = summarizeHail(list, 1955, 2025);
    const big = s.largest.find((h) => h.date === '2013-05-31');
    expect(big?.sizeIn).toBeCloseTo(5.9, 2);
    expect(s.days).toBeLessThanOrEqual(s.total);
    expect(s.byMonth[4]).toBeGreaterThan(s.byMonth[11]!);
  });
});

describe('Webb images feed', async () => {
  const { parseWebbFeed } = await import('./batch12');
  const xml = `<rss><channel>
<item><title>Hebe in GOODS North (NIRCam Image)</title><link>https://esawebb.org/images/weic2623a/</link><description>
&lt;img src="https://cdn.esawebb.org/x.jpg" /&gt;&lt;p&gt;Only Webb can see this. It is &lt;a href="x"&gt;very&lt;/a&gt; faint.&lt;/p&gt;
&lt;p&gt;[&lt;em&gt;Image description&lt;/em&gt;: Thousands of galaxies on black.]&lt;/p&gt;
</description><pubDate>Fri, 18 Dec 2026 14:00:00 +0100</pubDate><enclosure length="1" type="image/jpeg" url="https://cdn.esawebb.org/archives/images/screen/weic2623a.jpg"></enclosure></item>
<item><title>Bad</title><link>https://evil.example/</link><enclosure url="https://cdn.esawebb.org/a.jpg"></enclosure></item>
</channel></rss>`;
  it('reads items, keeps only ESA/Webb links and pulls out the image description', () => {
    const list = parseWebbFeed(xml);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ title: 'Hebe in GOODS North (NIRCam Image)', summary: 'Only Webb can see this. It is very faint.', alt: 'Thousands of galaxies on black.', date: '2026-12-18T13:00:00.000Z' });
  });
});

describe('hurricane seasons', async () => {
  const { atlanticSeasonType, saffirSimpson, seasonAverage, seasonRank, seasonsFrom } = await import('./batch12');
  const data = JSON.parse(readFileSync(resolve(__dirname, '../data/hurricane-seasons.json'), 'utf8'));
  const al = seasonsFrom(data.basins.AL);
  it('matches NOAA’s published counts for well-known seasons', () => {
    expect(al.find((s) => s.year === 2005)).toMatchObject({ named: 28, hurricanes: 15, majors: 7 });
    expect(al.find((s) => s.year === 2020)).toMatchObject({ named: 30, hurricanes: 14, majors: 7 });
    expect(al.find((s) => s.year === 2017)!.ace).toBeCloseTo(224.9, 0);
    expect(al.find((s) => s.year === 2025)).toMatchObject({ named: 13, hurricanes: 5, majors: 4, strongest: 'Melissa' });
  });
  it('gives the 1991-2020 averages NOAA quotes (about 14, 7 and 3)', () => {
    const a = seasonAverage(al);
    expect(a.named).toBeCloseTo(14.4, 1);
    expect(a.hurricanes).toBeCloseTo(7.2, 1);
    expect(a.majors).toBeCloseTo(3.2, 1);
  });
  it('classifies and ranks seasons', () => {
    expect(atlanticSeasonType(224.9)).toBe('extremely active');
    expect(atlanticSeasonType(129.9)).toBe('above normal');
    expect(atlanticSeasonType(100)).toBe('near normal');
    expect(atlanticSeasonType(60)).toBe('below normal');
    expect(seasonRank(al, 2020, 'named', 1950)).toEqual({ rank: 1, of: 76 });
    expect(saffirSimpson(165)).toBe('Category 5');
    expect(saffirSimpson(50)).toBe('tropical storm');
  });
});

describe('dark sky places', async () => {
  const { milesBetween, nearestDarkSky, parseDarkSky } = await import('./batch12');
  const all = parseDarkSky(JSON.parse(readFileSync(resolve(__dirname, '../data/dark-sky-places.json'), 'utf8')));
  it('has the certified places and no lodgings', () => {
    expect(all.length).toBeGreaterThan(250);
    expect(all.every((p) => ['Park', 'Reserve', 'Sanctuary', 'Community', 'Urban Night Sky Place'].includes(p.type))).toBe(true);
    expect(all.some((p) => /Under Canvas/.test(p.name))).toBe(false);
  });
  it('finds Moab and Arches nearest to Moab, and filters by kind', () => {
    const near = nearestDarkSky(all, 38.573, -109.55, null, 4).map((p) => p.name);
    expect(near).toContain('The City of Moab, Utah');
    expect(near).toContain('Arches National Park');
    const res = nearestDarkSky(all, 38.573, -109.55, ['Sanctuary'], 3);
    expect(res.every((p) => p.type === 'Sanctuary')).toBe(true);
  });
  it('measures distance', () => {
    expect(milesBetween(40.7128, -74.006, 34.0522, -118.2437)).toBeCloseTo(2445, -1);
  });
});

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gvpUrl, latestNoticeFor, parseMonitored, parseNotices, severity } from '../src/providers/volcanoes';

const rec = (f: string) => JSON.parse(readFileSync(resolve(__dirname, 'recorded', f), 'utf8'));

describe('USGS volcano alert levels (recorded)', () => {
  const { volcanoes, rejected } = parseMonitored(rec('usgs-hans-monitored.json'));
  it('drops observatory-wide entries and sorts the most serious first', () => {
    expect(rejected).toBe(1);
    expect(volcanoes.map((v) => v.name)).toEqual(['Great Sitkin', 'Ahyi Seamount', 'Kilauea', 'Akutan', 'Aniakchak']);
    expect(volcanoes[0]).toMatchObject({ alertLevel: 'WATCH', colorCode: 'ORANGE', levelSince: '2026-12-11T20:56:26.000Z' });
  });
  it('ranks severity across both scales', () => {
    expect(severity({ alertLevel: 'NORMAL', colorCode: 'GREEN' })).toBe(0);
    expect(severity({ alertLevel: 'ADVISORY', colorCode: 'ORANGE' })).toBe(2);
    expect(severity({ alertLevel: 'WARNING', colorCode: 'RED' })).toBe(3);
  });
  it('keeps unknown levels as unassigned and refuses links off the USGS site', () => {
    const r = parseMonitored([
      { vnum: '123456', volcano_name: 'Test', alert_level: 'ELEVATED?', color_code: 'PURPLE', notice_url: 'https://evil.example/x' },
    ]);
    expect(r.volcanoes[0]).toMatchObject({ alertLevel: 'UNASSIGNED', colorCode: 'UNASSIGNED', noticeUrl: null, levelSince: null });
  });
  it('finds the newest synopsis for a volcano', () => {
    const notices = parseNotices(rec('usgs-hans-notices.json'));
    expect(notices).toHaveLength(3);
    const hit = latestNoticeFor(notices, '311120');
    expect(hit?.notice.sent).toBe('2026-12-11T20:56:26.000Z');
    expect(hit?.section.synopsis).toMatch(/^Slow eruption of lava/);
    expect(latestNoticeFor(notices, '332010')).toBeNull();
  });
  it('builds Smithsonian links only for real volcano numbers', () => {
    expect(gvpUrl('311120')).toBe('https://volcano.si.edu/volcano.cfm?vn=311120');
    expect(gvpUrl('abc')).toBeNull();
  });
});

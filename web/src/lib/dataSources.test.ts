import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { DATA_SOURCES, FREQ_WORDS, LICENCE_WORDS } from './dataSources';
import { STATIC_ROUTES } from './allRoutes';

const read = (rel: string) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');
/** Hosts of every https address written in the site's data configuration. */
const configHosts = () => {
  const text = read('./config.ts') + read('../../../packages/core/src/endpoints.ts');
  const hosts = new Set([...text.matchAll(/https:\/\/([a-z0-9.-]+)/g)].map((m) => m[1]!));
  // Not data: the basemap is listed (OpenFreeMap); the site's own address and Supabase are not outside sources.
  for (const own of ['planetarynow.com', 'www.planetarynow.com', 'earth-space-platform.vercel.app', 'clwvkuoquprsagwokkit.supabase.co']) hosts.delete(own);
  return [...hosts];
};

describe('data sources table (/methodology)', () => {
  it('names every data host the site is configured to read', () => {
    const listed = new Set(DATA_SOURCES.flatMap((s) => s.hosts));
    const missing = configHosts().filter((h) => !listed.has(h));
    expect(missing).toEqual([]);
  });
  it('lists only pages that exist, and every source has a page, words in five languages and a link', () => {
    const paths = new Set(STATIC_ROUTES.map((r) => r.path));
    for (const s of DATA_SOURCES) {
      expect(s.pages.length, s.id).toBeGreaterThan(0);
      for (const p of s.pages) expect(paths.has(p), `${s.id}: ${p}`).toBe(true);
      expect(s.what.every((w) => w.length > 3), s.id).toBe(true);
      expect(s.url).toMatch(/^https:\/\//);
      expect(LICENCE_WORDS[s.licence].en).toBeTruthy();
      expect(FREQ_WORDS[s.freq].fr).toBeTruthy();
    }
    expect(new Set(DATA_SOURCES.map((s) => s.id)).size).toBe(DATA_SOURCES.length);
  });
  it('US federal sources are public domain; CC BY sources are credited as such', () => {
    expect(DATA_SOURCES.find((s) => s.id === 'usgs-eq')!.licence).toBe('usPd');
    expect(DATA_SOURCES.find((s) => s.id === 'webb')!.licence).toBe('ccBy4');
    expect(DATA_SOURCES.find((s) => s.id === 'open-meteo')!.licence).toBe('ccBy4');
  });
});

import { describe, expect, it } from 'vitest';
import { artificialLight, nearTerminator, nightLightClass, orbitClass, parseCuriosity, parsePerseverance, parseSatcat, rScale, satQuery, subsolarSelenographic, tilePixel } from './batch11';

describe('satellite catalog', () => {
  it('turns typed text into a query', () => {
    expect(satQuery('25544')).toBe('CATNR=25544');
    expect(satQuery('1998-067a')).toBe('INTDES=1998-067A');
    expect(satQuery('Hubble')).toBe('NAME=HST');
    expect(satQuery('starlink')).toBe('NAME=STARLINK');
    expect(satQuery('a')).toBeNull();
    expect(satQuery('  ')).toBeNull();
  });
  it('classes orbits by height', () => {
    expect(orbitClass(422, 415)).toBe('low Earth orbit');
    expect(orbitClass(35_800, 35_770)).toBe('geostationary orbit');
    expect(orbitClass(20_200, 20_180)).toBe('medium Earth orbit');
    expect(orbitClass(39_000, 600)).toBe('highly elliptical orbit');
    expect(orbitClass(null, 400)).toBe('unknown orbit');
  });
  it('parses SATCAT rows and ignores the "no records" text reply', () => {
    const rows = parseSatcat([{ OBJECT_NAME: 'ISS (ZARYA)', OBJECT_ID: '1998-067A', NORAD_CAT_ID: 25544, OBJECT_TYPE: 'PAY', OPS_STATUS_CODE: '+', OWNER: 'ISS', LAUNCH_DATE: '1998-11-20', DECAY_DATE: '', PERIOD: 92.9, INCLINATION: 51.6, APOGEE: 422, PERIGEE: 415 }]);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.norad).toBe(25544);
    expect(parseSatcat('No SATCAT records found')).toEqual([]);
  });
});

describe('Mars rover photos', () => {
  it('keeps only links on NASA’s Mars site', () => {
    const p = parsePerseverance({ images: [
      { sol: 10, camera: { instrument: 'NAVCAM_LEFT' }, date_taken_utc: '2026-12-20T10:00:00', image_files: { small: 'https://mars.nasa.gov/a.jpg', large: 'https://mars.nasa.gov/a_l.jpg' } },
      { sol: 9, camera: { instrument: 'X' }, image_files: { small: 'https://evil.example/a.jpg' } },
    ] });
    expect(p).toHaveLength(1);
    expect(p[0]!.thumb).toBe('https://mars.nasa.gov/a.jpg');
    const c = parseCuriosity({ items: [{ sol: 5000, instrument: 'MAST_RIGHT', date_taken: '2026-12-20', https_url: 'http://mars.nasa.gov/b.jpg' }] });
    expect(c).toEqual([]);
  });
});

describe('Moon map', () => {
  it('puts the subsolar point on the right side through a lunation', () => {
    // Full Moon 2026-12-24 01:28 UTC: Sun over the near-side centre.
    expect(Math.abs(subsolarSelenographic(new Date('2026-12-24T01:28:00Z')))).toBeLessThan(3);
    // First quarter 2026-12-16 ~ 20:00 UTC: Sun over the eastern (Crisium) limb.
    expect(subsolarSelenographic(new Date('2026-12-16T20:00:00Z'))).toBeGreaterThan(80);
  });
  it('finds Copernicus at sunrise a few days after first quarter', () => {
    const near = nearTerminator(new Date('2026-12-18T12:00:00Z'));
    expect(near.some((f) => f.name === 'Copernicus' && f.edge === 'sunrise')).toBe(true);
  });
});

describe('light pollution and radio blackouts', () => {
  it('finds the right Web-Mercator tile', () => {
    const t = tilePixel(0, 0, 1);
    expect([t.x, t.y, t.px, t.py]).toEqual([1, 1, 0, 0]);
    expect(tilePixel(40.7, -74, 8).x).toBe(75);
  });
  it('classes night lights', () => {
    expect(nightLightClass(5).label).toBe('Very dark');
    expect(nightLightClass(200).label).toBe('City');
    // Real Black Marble colours: Nevada desert terrain, open sea, a lit suburb, a city core.
    expect(nightLightClass(artificialLight(17, 17, 37)).label).toBe('Very dark');
    expect(nightLightClass(artificialLight(4, 5, 15)).label).toBe('Very dark');
    expect(nightLightClass(artificialLight(60, 51, 46)).label).toBe('Suburban');
    expect(nightLightClass(artificialLight(242, 221, 190)).label).toBe('City');
  });
  it('maps X-ray flux to the R scale', () => {
    expect(rScale(3e-6)).toEqual({ r: 0, flare: 'C3.0' });
    expect(rScale(2.1e-5)).toEqual({ r: 1, flare: 'M2.1' });
    expect(rScale(5.5e-5).r).toBe(2);
    expect(rScale(1.2e-4)).toEqual({ r: 3, flare: 'X1.2' });
    expect(rScale(2.5e-3).r).toBe(5);
  });
});

describe('rover details from the real feeds', () => {
  it('names cameras and resolves Curiosity page links', async () => {
    const { tidyCam } = await import('./batch11');
    expect(tidyCam('NAV_RIGHT_B')).toBe('Navigation camera, right');
    expect(tidyCam('NAVCAM_LEFT')).toBe('Navigation camera, left');
    expect(tidyCam('FRONT_HAZCAM_LEFT_A')).toBe('Front hazard camera, left');
    expect(tidyCam('MCZ_RIGHT')).toBe('Mastcam-Z, right');
    expect(tidyCam('CHEMCAM_RMI')).toBe('ChemCam');
    expect(tidyCam('MAHLI')).toBe('Mahli');
    const c = parseCuriosity({ items: [{ sol: 5112, instrument: 'NAV_RIGHT_B', date_taken: '2026-12-23T16:19:11.000Z', https_url: 'https://mars.nasa.gov/msl-raw-images/x.JPG', link: '/raw_images/1667588' }] });
    expect(c[0]!.link).toBe('https://mars.nasa.gov/raw_images/1667588');
  });
});

import { describe, expect, it } from 'vitest';
import * as A from 'astronomy-engine';
import { constellationBySlug, constellations } from './constellations';
import {
  AREA,
  constellationTonight,
  darkness,
  deepSkyIn,
  hopAt,
  neighbours,
  NEIGHBOURS,
  ORIGIN,
  relativeDirection,
  separation,
  signpost,
  sizeRank,
} from './constellationGuide';
import { starColour, starDistance } from './starFacts';
import { constellationRoutes } from './constellationRoutes';
import { LOCALES } from '../i18n/locales';

const all = constellations();
const con = (slug: string) => constellationBySlug(slug)!;

describe('size and neighbours', () => {
  it('matches the IAU areas', () => {
    // IAU (Delporte 1930, as tabulated by the IAU): Hydra 1302.84, Virgo 1294.43, Ursa Major 1279.66, Orion 594.12,
    // Lynx 545.39, Crux 68.45 square degrees; the whole sky is 41,252.96.
    expect(Object.keys(AREA)).toHaveLength(88);
    expect(Object.values(AREA).reduce((s, a) => s + a, 0)).toBeCloseTo(41253, -1);
    expect(AREA.Hya).toBeCloseTo(1302.8, 0);
    expect(AREA.Vir).toBeCloseTo(1294.4, 0);
    expect(AREA.UMa).toBeCloseTo(1279.7, 0);
    expect(AREA.Ori).toBeCloseTo(594.1, 0);
    expect(AREA.Lyn).toBeCloseTo(545.4, 0);
    expect(AREA.Cru).toBeCloseTo(68.4, 0);
    expect(sizeRank('Hya').rank).toBe(1);
    expect(sizeRank('Cru').rank).toBe(88);
    expect(sizeRank('Ori').rank).toBe(26);
    expect(sizeRank('Lyn').rank).toBe(28);
  });
  it('recomputes the area of Crux from the boundaries', () => {
    // Independent check: count equal-area cells inside the boundary over a box around the Southern Cross.
    let n = 0;
    const step = 0.05;
    for (let dec = -66; dec < -54; dec += step) for (let ra = 175; ra < 200; ra += step) if (A.Constellation((ra + step / 2) / 15, dec + step / 2).symbol === 'Cru') n += Math.cos(((dec + step / 2) * Math.PI) / 180);
    expect(n * step * step).toBeCloseTo(AREA.Cru!, 0);
  });
  it('lists neighbours both ways', () => {
    expect(neighbours('Cru')).toEqual(['Cen', 'Mus']);
    expect(neighbours('Ori')).toEqual(['Eri', 'Gem', 'Lep', 'Mon', 'Tau']);
    expect(neighbours('Lyn')).toEqual(['Aur', 'Cam', 'Cnc', 'Gem', 'LMi', 'UMa']);
    for (const [a, list] of Object.entries(NEIGHBOURS)) for (const b of list.split(' ')) expect(neighbours(b)).toContain(a);
  });
});

describe('origins', () => {
  it('gives every constellation one origin, with the classic counts', () => {
    expect(Object.keys(ORIGIN)).toHaveLength(88);
    const count = (o: string) => Object.values(ORIGIN).filter((x) => x === o).length;
    // Ptolemy's 48 = 47 still standing + Argo Navis (now Carina, Puppis, Vela).
    expect(count('ptolemy')).toBe(47);
    expect(count('argo')).toBe(3);
    expect(count('lacaille')).toBe(14);
    expect(count('navigators')).toBe(12);
    expect(count('hevelius')).toBe(7);
    for (const c of all) expect(ORIGIN[c.abbr]).toBeDefined();
  });
});

describe('deep-sky objects', () => {
  it('finds Messier objects and southern showpieces, brightest first', () => {
    const ori = deepSkyIn('Ori');
    expect(ori.map((d) => d.label)).toEqual(expect.arrayContaining(['M42', 'M43', 'M78']));
    expect(ori.find((d) => d.label === 'M42')!.name).toBe('Orion Nebula');
    expect(deepSkyIn('Cru').map((d) => d.name)).toEqual(['Jewel Box', 'Coalsack Nebula']);
    expect(deepSkyIn('Ser').map((d) => d.label).sort()).toEqual(['M16', 'M5']);
    expect(deepSkyIn('Cen')[0]!.name).toBe('Omega Centauri');
    expect(deepSkyIn('Lyn')).toEqual([]);
    for (const c of all) {
      const mags = deepSkyIn(c.abbr).map((d) => d.mag ?? 99);
      expect(mags).toEqual([...mags].sort((a, b) => a - b));
    }
    // All 110 Messier objects land in some constellation page.
    expect(all.flatMap((c) => deepSkyIn(c.abbr)).filter((d) => /^M\d+$/.test(d.label))).toHaveLength(110);
  });
});

describe('finding it', () => {
  it('measures angles between stars', () => {
    const star = (n: string) => all.flatMap((c) => c.stars).find((s) => s.name === n)!;
    const [dubhe, merak, rigel, betel] = ['Dubhe', 'Merak', 'Rigel', 'Betelgeuse'].map(star);
    // The Pointers are 5.4° apart; Betelgeuse to Rigel is 18.6°.
    expect(separation(dubhe!.ra, dubhe!.dec, merak!.ra, merak!.dec)).toBeCloseTo(5.4, 1);
    expect(separation(rigel!.ra, rigel!.dec, betel!.ra, betel!.dec)).toBeCloseTo(18.6, 0);
  });
  it('picks a sensible signpost star', () => {
    expect(signpost(con('orion'), all)).toMatchObject({ name: 'Rigel', own: true });
    expect(signpost(con('ursa-minor'), all)).toMatchObject({ name: 'Polaris', own: true });
    expect(signpost(con('cassiopeia'), all)!.own).toBe(true);
    const lynx = signpost(con('lynx'), all)!;
    expect(lynx.own).toBe(false);
    expect(lynx.name).toBe('Castor');
    expect(lynx.sep).toBeGreaterThan(15);
    expect(lynx.sep).toBeLessThan(25);
  });
  it('says which way to look from the star', () => {
    expect(relativeDirection({ alt: 30, az: 180 }, { alt: 40, az: 180 })).toBe('above');
    expect(relativeDirection({ alt: 30, az: 180 }, { alt: 20, az: 180 })).toBe('below');
    expect(relativeDirection({ alt: 30, az: 180 }, { alt: 30, az: 195 })).toBe('right');
    expect(relativeDirection({ alt: 30, az: 180 }, { alt: 30, az: 165 })).toBe('left');
    expect(relativeDirection({ alt: 30, az: 350 }, { alt: 40, az: 5 })).toBe('upperRight');
  });
});

describe('tonight from a place', () => {
  const nyc = [40.71, -74.01] as const;
  const night = new Date('2027-01-15T23:00:00Z');
  it('puts Orion high in the south at about 10 pm in mid-January from New York', () => {
    const ori = con('orion');
    const t = constellationTonight(ori, nyc[0], nyc[1], night);
    expect(t.reach).toBe('whole');
    expect(t.circumpolar).toBe(false);
    // Independent check: it crosses the meridian when local sidereal time equals its right ascension.
    const jd0 = 2451545.0;
    const gmst = (d: Date) => (18.697374558 + 24.06570982441908 * (d.getTime() / 86_400_000 + 2440587.5 - jd0)) % 24;
    const lst = (d: Date) => (((gmst(d) + nyc[1] / 15) % 24) + 24) % 24;
    const hi = t.highest!;
    const diffH = Math.abs(((lst(hi.time) - ori.ra / 15 + 36) % 24) - 12);
    expect(diffH).toBeLessThan(0.1);
    expect(hi.alt).toBeCloseTo(90 - (nyc[0] - ori.dec), 0);
    expect(hi.az).toBeCloseTo(180, -1);
    // The middle of Orion's IAU area is at Dec +5°, so it peaks about 54° up from New York.
    expect(t.bestDark!.alt).toBeGreaterThan(50);
    expect(t.rise!.getTime()).toBeLessThan(hi.time.getTime());
    expect(t.set!.getTime()).toBeGreaterThan(hi.time.getTime());
  });
  it('knows what never rises and what never sets', () => {
    expect(constellationTonight(con('crux'), nyc[0], nyc[1], night).reach).toBe('never');
    expect(constellationTonight(con('ursa-minor'), nyc[0], nyc[1], night).circumpolar).toBe(true);
    const sydney = constellationTonight(con('crux'), -33.87, 151.21, night);
    expect(sydney.reach).toBe('whole');
    expect(sydney.circumpolar).toBe(true);
    // Scorpius is a summer constellation: in January it is up only by day from New York.
    expect(constellationTonight(con('scorpius'), nyc[0], nyc[1], night).bestDark).toBeNull();
    // From 30° north Crux only partly rises (its top clears the horizon, its foot does not).
    expect(constellationTonight(con('crux'), 30, -90, night).reach).toBe('part');
  });
  it('finds tonight’s darkness, or none in polar summer', () => {
    const london = darkness(51.5, -0.13, new Date('2027-06-21T12:00:00Z'));
    expect(london).not.toBeNull();
    expect((london!.end.getTime() - london!.start.getTime()) / 3600e3).toBeLessThan(5);
    expect(darkness(69.65, 18.96, new Date('2027-06-21T12:00:00Z'))).toBeNull();
  });
  it('describes the hop from the signpost star when both are up', () => {
    const lynx = con('lynx');
    const t = constellationTonight(lynx, nyc[0], nyc[1], night);
    const hop = hopAt(lynx, signpost(lynx, all)!, nyc[0], nyc[1], new Date('2027-01-16T02:00:00Z'));
    expect(t.bestDark).not.toBeNull();
    expect(hop).not.toBeNull();
    // Lynx lies north of Castor; at 9 pm in January Castor is in the east, so the Lynx is to its left (north) and up.
    expect(['left', 'upperLeft', 'above']).toContain(hop!.rel);
  });
});

describe('star facts', () => {
  it('gives distances and colours', () => {
    expect(starDistance('Sirius', 'CMa')).toEqual({ ly: 8.6, about: false });
    expect(starDistance('Alnair', 'Gru')).toEqual({ ly: 100, about: false });
    expect(starDistance('Alnair', 'Cen')).toBeNull();
    expect(starColour(1.85)).toBe('redOrange');
    expect(starColour(-0.03)).toBe('blueWhite');
  });
});

describe('search titles and descriptions', () => {
  it('keep length limits and are unique in every language', () => {
    for (const l of Object.keys(LOCALES) as (keyof typeof LOCALES)[]) {
      const routes = constellationRoutes(l);
      expect(routes).toHaveLength(88);
      for (const r of routes) {
        expect(r.title.length, r.title).toBeLessThanOrEqual(60);
        expect(r.description!.length, r.description).toBeGreaterThanOrEqual(70);
        expect(r.description!.length, r.description).toBeLessThanOrEqual(165);
        // No "Antlia (Antlia)": the second name only when it differs.
        expect(r.description).not.toMatch(/(\p{L}+) \(\1\)/u);
        expect(r.description).not.toMatch(/-0[.,]0/);
      }
      expect(new Set(routes.map((r) => r.title)).size).toBe(88);
      expect(new Set(routes.map((r) => r.description)).size).toBe(88);
    }
    expect(constellationRoutes('en').find((r) => r.path === '/constellations/orion')!.title).toBe('Orion constellation: how to find it and its brightest stars');
    expect(constellationRoutes('en').find((r) => r.path === '/constellations/orion')!.description).toMatch(/^Orion constellation, the Hunter|^Orion constellation:/);
  });
});

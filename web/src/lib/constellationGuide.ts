/**
 * The extra facts on each constellation page: size and rank, neighbours, where it came from, deep-sky objects in
 * it, a bright "signpost" star to find it from, and where it is tonight from the visitor's place.
 */
import * as A from 'astronomy-engine';
import messier from '../data/messier.json';
import type { DeepSky } from './batch5';
import { NEBULAE } from './planetaryNebulae';
import type { Constellation } from './constellations';

/** Area of each constellation in square degrees, inside its IAU boundary. */
export const AREA: Record<string, number> = { And: 722.2, Ant: 238.9, Aps: 206.3, Aql: 652.5, Aqr: 979.7, Ara: 237.1, Ari: 441.4, Aur: 657.4, Boo: 906.8, CMa: 380.1, CMi: 183.4, CVn: 465.1, Cae: 124.9, Cam: 756.6, Cap: 414, Car: 494.2, Cas: 598.4, Cen: 1060.4, Cep: 587.8, Cet: 1231.6, Cha: 131.8, Cir: 93.3, Cnc: 505.9, Col: 270.2, Com: 386.6, CrA: 127.7, CrB: 178.7, Crt: 282.4, Cru: 68.4, Crv: 183.7, Cyg: 804, Del: 188.5, Dor: 179.2, Dra: 1083.1, Equ: 71.6, Eri: 1137.9, For: 397.5, Gem: 513.8, Gru: 365.5, Her: 1225.1, Hor: 248.9, Hya: 1302.9, Hyi: 242.9, Ind: 294, LMi: 232, Lac: 200.7, Leo: 946.8, Lep: 290.3, Lib: 538.1, Lup: 333.7, Lyn: 545.4, Lyr: 286.5, Men: 153.5, Mic: 209.5, Mon: 481.6, Mus: 138.2, Nor: 165.3, Oct: 291, Oph: 948.3, Ori: 594.1, Pav: 377.7, Peg: 1120.9, Per: 615, Phe: 469.3, Pic: 246.8, PsA: 245.4, Psc: 889.4, Pup: 673.4, Pyx: 220.8, Ret: 113.9, Scl: 474.8, Sco: 496.8, Sct: 109.1, Ser: 636.9, Sex: 313.5, Sge: 79.9, Sgr: 867.4, Tau: 797.2, Tel: 251.5, TrA: 110, Tri: 131.9, Tuc: 294.6, UMa: 1279.7, UMi: 256, Vel: 499.7, Vir: 1294.5, Vol: 141.4, Vul: 268.2 };

/** The constellations that share a stretch of border with each one (touching at a single corner does not count). */
export const NEIGHBOURS: Record<string, string> = {
  And: 'Cas Lac Peg Per Psc Tri',
  Ant: 'Cen Hya Pyx Vel',
  Aps: 'Ara Cha Cir Mus Oct Pav TrA',
  Aql: 'Aqr Cap Del Her Oph Sct Ser Sge Sgr',
  Aqr: 'Aql Cap Cet Del Equ Peg PsA Psc Scl',
  Ara: 'Aps CrA Nor Pav Sco Tel TrA',
  Ari: 'Cet Per Psc Tau Tri',
  Aur: 'Cam Gem Lyn Per Tau',
  Boo: 'CVn Com CrB Dra Her Ser UMa Vir',
  CMa: 'Col Lep Mon Pup',
  CMi: 'Cnc Gem Hya Mon',
  CVn: 'Boo Com UMa',
  Cae: 'Col Dor Eri Hor Lep Pic',
  Cam: 'Aur Cas Cep Dra Lyn Per UMa UMi',
  Cap: 'Aql Aqr Mic PsA Sgr',
  Car: 'Cen Cha Mus Pic Pup Vel Vol',
  Cas: 'And Cam Cep Lac Per',
  Cen: 'Ant Car Cir Cru Hya Lup Mus Vel',
  Cep: 'Cam Cas Cyg Dra Lac UMi',
  Cet: 'Aqr Ari Eri For Psc Scl Tau',
  Cha: 'Aps Car Men Mus Oct Vol',
  Cir: 'Aps Cen Lup Mus Nor TrA',
  Cnc: 'CMi Gem Hya Leo Lyn',
  Col: 'CMa Cae Lep Pic Pup',
  Com: 'Boo CVn Leo UMa Vir',
  CrA: 'Ara Sco Sgr Tel',
  CrB: 'Boo Her Ser',
  Crt: 'Crv Hya Leo Sex Vir',
  Cru: 'Cen Mus',
  Crv: 'Crt Hya Vir',
  Cyg: 'Cep Dra Lac Lyr Peg Vul',
  Del: 'Aql Aqr Equ Peg Sge Vul',
  Dor: 'Cae Hor Hyi Men Pic Ret Vol',
  Dra: 'Boo Cam Cep Cyg Her Lyr UMa UMi',
  Equ: 'Aqr Del Peg',
  Eri: 'Cae Cet For Hor Hyi Lep Ori Phe Tau',
  For: 'Cet Eri Phe Scl',
  Gem: 'Aur CMi Cnc Lyn Mon Ori Tau',
  Gru: 'Ind Mic Phe PsA Scl Tuc',
  Her: 'Aql Boo CrB Dra Lyr Oph Ser Sge Vul',
  Hor: 'Cae Dor Eri Hyi Ret',
  Hya: 'Ant CMi Cen Cnc Crt Crv Leo Lib Mon Pup Pyx Sex Vir',
  Hyi: 'Dor Eri Hor Men Oct Ret Tuc',
  Ind: 'Gru Mic Oct Pav Tel Tuc',
  LMi: 'Leo Lyn UMa',
  Lac: 'And Cas Cep Cyg Peg',
  Leo: 'Cnc Com Crt Hya LMi Sex UMa Vir',
  Lep: 'CMa Cae Col Eri Mon Ori',
  Lib: 'Hya Lup Oph Sco Ser Vir',
  Lup: 'Cen Cir Lib Nor Sco',
  Lyn: 'Aur Cam Cnc Gem LMi UMa',
  Lyr: 'Cyg Dra Her Vul',
  Men: 'Cha Dor Hyi Oct Vol',
  Mic: 'Cap Gru Ind PsA Sgr',
  Mon: 'CMa CMi Gem Hya Lep Ori Pup',
  Mus: 'Aps Car Cen Cha Cir Cru',
  Nor: 'Ara Cir Lup Sco TrA',
  Oct: 'Aps Cha Hyi Ind Men Pav Tuc',
  Oph: 'Aql Her Lib Sco Ser Sgr',
  Ori: 'Eri Gem Lep Mon Tau',
  Pav: 'Aps Ara Ind Oct Tel',
  Peg: 'And Aqr Cyg Del Equ Lac Psc Vul',
  Per: 'And Ari Aur Cam Cas Tau Tri',
  Phe: 'Eri For Gru Scl Tuc',
  Pic: 'Cae Car Col Dor Pup Vol',
  PsA: 'Aqr Cap Gru Mic Scl',
  Psc: 'And Aqr Ari Cet Peg Tri',
  Pup: 'CMa Car Col Hya Mon Pic Pyx Vel',
  Pyx: 'Ant Hya Pup Vel',
  Ret: 'Dor Hor Hyi',
  Scl: 'Aqr Cet For Gru Phe PsA',
  Sco: 'Ara CrA Lib Lup Nor Oph Sgr',
  Sct: 'Aql Ser Sgr',
  Ser: 'Aql Boo CrB Her Lib Oph Sct Sgr Vir',
  Sex: 'Crt Hya Leo',
  Sge: 'Aql Del Her Vul',
  Sgr: 'Aql Cap CrA Mic Oph Sco Sct Ser Tel',
  Tau: 'Ari Aur Cet Eri Gem Ori Per',
  Tel: 'Ara CrA Ind Pav Sgr',
  TrA: 'Aps Ara Cir Nor',
  Tri: 'And Ari Per Psc',
  Tuc: 'Gru Hyi Ind Oct Phe',
  UMa: 'Boo CVn Cam Com Dra LMi Leo Lyn',
  UMi: 'Cam Cep Dra',
  Vel: 'Ant Car Cen Pup Pyx',
  Vir: 'Boo Com Crt Crv Hya Leo Lib Ser',
  Vol: 'Car Cha Dor Men Pic',
  Vul: 'Cyg Del Her Lyr Peg Sge',
};

/** Size in square degrees and rank by size (1 = Hydra, the largest; 88 = Crux, the smallest). */
export function sizeRank(abbr: string): { area: number; rank: number } {
  const area = AREA[abbr] ?? 0;
  return { area, rank: 1 + Object.values(AREA).filter((a) => a > area).length };
}

export const neighbours = (abbr: string): string[] => (NEIGHBOURS[abbr] ? NEIGHBOURS[abbr]!.split(' ') : []);

/**
 * Where each constellation comes from. ptolemy: the 48 of Ptolemy's Almagest (2nd century AD), built on Greek and
 * Babylonian star lore; argo: the three parts Lacaille made of Ptolemy's ship Argo Navis; navigators: the twelve
 * from the voyages of Keyser and de Houtman (1595–97), put on globes by Plancius; plancius: Plancius's own
 * (1592–1613); hevelius: Hevelius's atlas of 1690; lacaille: Lacaille's southern sky of the 1750s; crux and coma: old
 * star groups made into constellations of their own around 1600 and in the 16th century.
 */
export type Origin = 'ptolemy' | 'argo' | 'navigators' | 'plancius' | 'hevelius' | 'lacaille' | 'crux' | 'coma';
const ORIGIN_LIST: Record<Origin, string> = {
  ptolemy:
    'And Aqr Aql Ara Ari Aur Boo Cnc CMa CMi Cap Cas Cen Cep Cet CrA CrB Crv Crt Cyg Del Dra Equ Eri Gem Her Hya Leo Lep Lib Lup Lyr Oph Ori Peg Per Psc PsA Sge Sgr Sco Ser Tau Tri UMa UMi Vir',
  argo: 'Car Pup Vel',
  navigators: 'Aps Cha Dor Gru Hyi Ind Mus Pav Phe TrA Tuc Vol',
  plancius: 'Col Cam Mon',
  hevelius: 'CVn Lac LMi Lyn Sct Sex Vul',
  lacaille: 'Ant Cae Cir For Hor Men Mic Nor Oct Pic Pyx Ret Scl Tel',
  crux: 'Cru',
  coma: 'Com',
};
export const ORIGIN: Record<string, Origin> = Object.fromEntries(
  (Object.entries(ORIGIN_LIST) as [Origin, string][]).flatMap(([o, list]) => list.split(' ').map((a) => [a, o])),
);

export type DsoType =
  | 'galaxy'
  | 'globular'
  | 'open'
  | 'nebula'
  | 'planetary'
  | 'supernova'
  | 'starCloud'
  | 'doubleStar'
  | 'clusterNebula'
  | 'asterism'
  | 'darkNebula';

export interface DeepSkyItem {
  /** "M42", "NGC 5139", "Coalsack". */
  label: string;
  /** Catalogue number shown beside the label (NGC 1976), if different. */
  also: string | null;
  /** Common English name, if it has one. */
  name: string | null;
  type: DsoType;
  mag: number | null;
}

const TYPE: Record<string, DsoType> = {
  Galaxy: 'galaxy',
  'Globular cluster': 'globular',
  'Open cluster': 'open',
  Nebula: 'nebula',
  'Emission nebula': 'nebula',
  'Reflection nebula': 'nebula',
  'Planetary nebula': 'planetary',
  'Supernova remnant': 'supernova',
  'Star cloud': 'starCloud',
  'Double star': 'doubleStar',
  'Cluster with nebula': 'clusterNebula',
  Other: 'asterism',
};

/** OpenNGC's names, tidied to the ones observing guides use. */
const MESSIER_NAMES: Record<number, string | null> = {
  11: 'Wild Duck Cluster',
  17: 'Omega Nebula',
  24: 'Sagittarius Star Cloud',
  42: 'Orion Nebula',
  43: 'De Mairan’s Nebula',
  44: 'Beehive Cluster',
  76: 'Little Dumbbell Nebula',
  87: 'Virgo A',
  102: 'Spindle Galaxy',
};

/**
 * Bright showpieces outside the Messier list (most of them too far south for Messier's Paris): Caldwell
 * catalogue numbers, types and magnitudes as listed by the Caldwell catalogue, plus the two Magellanic Clouds.
 */
const EXTRA: (DeepSkyItem & { con: string })[] = [
  { con: 'Per', label: 'NGC 869 and 884', also: 'Caldwell 14', name: 'Double Cluster', type: 'open', mag: 4 },
  { con: 'Cyg', label: 'NGC 7000', also: 'Caldwell 20', name: 'North America Nebula', type: 'nebula', mag: 4 },
  { con: 'Tau', label: 'Melotte 25', also: 'Caldwell 41', name: 'Hyades', type: 'open', mag: 0.5 },
  { con: 'Mon', label: 'NGC 2237', also: 'Caldwell 49', name: 'Rosette Nebula', type: 'nebula', mag: 9 },
  { con: 'Scl', label: 'NGC 253', also: 'Caldwell 65', name: 'Sculptor Galaxy', type: 'galaxy', mag: 7.1 },
  { con: 'Sco', label: 'NGC 6231', also: 'Caldwell 76', name: null, type: 'clusterNebula', mag: 2.6 },
  { con: 'Cen', label: 'NGC 5128', also: 'Caldwell 77', name: 'Centaurus A', type: 'galaxy', mag: 7 },
  { con: 'Cen', label: 'NGC 5139', also: 'Caldwell 80', name: 'Omega Centauri', type: 'globular', mag: 3.7 },
  { con: 'Ara', label: 'NGC 6397', also: 'Caldwell 86', name: null, type: 'globular', mag: 5.7 },
  { con: 'Car', label: 'NGC 3532', also: 'Caldwell 91', name: 'Wishing Well Cluster', type: 'open', mag: 3 },
  { con: 'Car', label: 'NGC 3372', also: 'Caldwell 92', name: 'Carina Nebula', type: 'nebula', mag: 3 },
  { con: 'Pav', label: 'NGC 6752', also: 'Caldwell 93', name: null, type: 'globular', mag: 5.4 },
  { con: 'Cru', label: 'NGC 4755', also: 'Caldwell 94', name: 'Jewel Box', type: 'open', mag: 4.2 },
  { con: 'Car', label: 'NGC 2516', also: 'Caldwell 96', name: 'Southern Beehive', type: 'open', mag: 3.8 },
  { con: 'Cen', label: 'NGC 3766', also: 'Caldwell 97', name: 'Pearl Cluster', type: 'open', mag: 5.3 },
  { con: 'Cru', label: 'Coalsack', also: 'Caldwell 99', name: 'Coalsack Nebula', type: 'darkNebula', mag: null },
  { con: 'Cen', label: 'IC 2944', also: 'Caldwell 100', name: 'Lambda Centauri Nebula', type: 'clusterNebula', mag: 4.5 },
  { con: 'Car', label: 'IC 2602', also: 'Caldwell 102', name: 'Southern Pleiades', type: 'open', mag: 1.9 },
  { con: 'Dor', label: 'NGC 2070', also: 'Caldwell 103', name: 'Tarantula Nebula', type: 'clusterNebula', mag: 8.2 },
  { con: 'Tuc', label: 'NGC 362', also: 'Caldwell 104', name: null, type: 'globular', mag: 6.6 },
  { con: 'Mus', label: 'NGC 4833', also: 'Caldwell 105', name: null, type: 'globular', mag: 7.4 },
  { con: 'Tuc', label: 'NGC 104', also: 'Caldwell 106', name: '47 Tucanae', type: 'globular', mag: 4 },
  { con: 'Dor', label: 'LMC', also: null, name: 'Large Magellanic Cloud', type: 'galaxy', mag: 0.9 },
  { con: 'Tuc', label: 'SMC', also: null, name: 'Small Magellanic Cloud', type: 'galaxy', mag: 2.7 },
];

const ngcLabel = (ngc: string | null) => ngc?.replace(/^(NGC|IC)0*/, '$1 ') ?? null;

/** Messier objects, the planetary nebulae of our nebula list and the showpieces above that lie in it, brightest first. */
export function deepSkyIn(abbr: string): DeepSkyItem[] {
  const fromMessier = (messier as { objects: DeepSky[] }).objects
    .filter((o) => (o.const === 'Se1' || o.const === 'Se2' ? 'Ser' : o.const) === abbr)
    .map((o): DeepSkyItem => ({
      label: `M${o.m}`,
      also: ngcLabel(o.ngc),
      name: o.m in MESSIER_NAMES ? MESSIER_NAMES[o.m]! : o.name,
      type: TYPE[o.type] ?? 'nebula',
      mag: o.mag,
    }));
  const pn = NEBULAE.filter((n) => n.m === 0 && n.const === abbr).map((n): DeepSkyItem => ({ label: ngcLabel(n.ngc)!, also: null, name: n.name, type: 'planetary', mag: n.mag }));
  const extra = EXTRA.filter((e) => e.con === abbr).map(({ con: _c, ...e }) => e);
  const seen = new Set<string>();
  return [...fromMessier, ...extra, ...pn]
    .filter((d) => {
      const k = d.label;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((a, b) => (a.mag ?? 99) - (b.mag ?? 99));
}

/** What you need to see it, by its magnitude (spread-out objects look fainter than the number suggests). */
export const dsoGear = (mag: number | null): 'eyes' | 'binoculars' | 'telescope' => (mag === null ? 'eyes' : mag <= 4.5 ? 'eyes' : mag <= 8 ? 'binoculars' : 'telescope');

// ---------- Finding it ----------

const D = Math.PI / 180;

/** Angle between two points on the sky, degrees (RA and Dec in degrees). */
export function separation(ra1: number, dec1: number, ra2: number, dec2: number): number {
  const c = Math.sin(dec1 * D) * Math.sin(dec2 * D) + Math.cos(dec1 * D) * Math.cos(dec2 * D) * Math.cos((ra1 - ra2) * D);
  return Math.acos(Math.min(1, Math.max(-1, c))) / D;
}

export interface Signpost {
  name: string;
  ra: number;
  dec: number;
  mag: number;
  /** Degrees from the star to the middle of the constellation. */
  sep: number;
  /** The star is the constellation's own brightest. */
  own: boolean;
}

/**
 * The bright star to start from: its own brightest star when that is easy to see from a town (magnitude 2.3 or
 * brighter), otherwise the nearest star of magnitude 2.0 or brighter in another constellation (Polaris included).
 */
const SIGNPOST_MAG = 2.0;
/** Its own brightest star can be a little fainter: the pattern around it helps. */
const OWN_MAG = 2.3;

export function signpost(c: Constellation, all: Constellation[]): Signpost | null {
  const top = c.stars[0];
  if (top?.name && top.mag <= OWN_MAG) return { name: top.name, ra: top.ra, dec: top.dec, mag: top.mag, sep: separation(top.ra, top.dec, c.ra, c.dec), own: true };
  let best: Signpost | null = null;
  for (const o of all) {
    if (o.abbr === c.abbr) continue;
    for (const s of o.stars) {
      if (!s.name || s.name === 'Toliman' || s.mag > SIGNPOST_MAG) continue;
      const sep = separation(s.ra, s.dec, c.ra, c.dec);
      if (!best || sep < best.sep) best = { name: s.name, ra: s.ra, dec: s.dec, mag: s.mag, sep, own: false };
    }
  }
  return best;
}

export type Relative = 'above' | 'upperRight' | 'right' | 'lowerRight' | 'below' | 'lowerLeft' | 'left' | 'upperLeft';
const RELATIVE: Relative[] = ['above', 'upperRight', 'right', 'lowerRight', 'below', 'lowerLeft', 'left', 'upperLeft'];

/**
 * Which way to look from a star to a target, for someone facing the star: "above" is towards the zenith, "right" is
 * the way the compass bearing grows (clockwise).
 */
export function relativeDirection(from: { alt: number; az: number }, to: { alt: number; az: number }): Relative {
  const a1 = from.alt * D, a2 = to.alt * D, dz = (to.az - from.az) * D;
  const pa = Math.atan2(Math.sin(dz) * Math.cos(a2), Math.cos(a1) * Math.sin(a2) - Math.sin(a1) * Math.cos(a2) * Math.cos(dz)) / D;
  return RELATIVE[Math.round((((pa % 360) + 360) % 360) / 45) % 8]!;
}

// ---------- Tonight from a place ----------

export interface SkySpot {
  time: Date;
  alt: number;
  az: number;
}

export interface ConstellationTonight {
  /** How much of it ever rises from this latitude. */
  reach: 'whole' | 'part' | 'never';
  /** Its middle never sets from here. */
  circumpolar: boolean;
  /** Its middle never rises from here (a part may still peek over the horizon). */
  centreNeverRises: boolean;
  /** Next rise and set of its middle within a day of the start of the night (null if it does not happen). */
  rise: Date | null;
  set: Date | null;
  /** Highest point of its middle in the coming day. */
  highest: SkySpot | null;
  /** Highest point while the sky is dark (Sun 12° or more down) tonight, if it is at least 10° up then. */
  bestDark: SkySpot | null;
  /** Start and end of tonight's darkness; null in polar summer. */
  dark: { start: Date; end: Date } | null;
}

const SUN_DARK = -12;

/** Tonight's darkness: from now if it is already dark, else from the next time the Sun is 12° down, to when it comes back up to 12°. */
export function darkness(lat: number, lon: number, now: Date): { start: Date; end: Date } | null {
  const obs = new A.Observer(lat, lon, 0);
  const sun = A.Equator(A.Body.Sun, now, obs, true, true);
  const alt = A.Horizon(now, obs, sun.ra, sun.dec).altitude;
  const start = alt <= SUN_DARK ? now : A.SearchAltitude(A.Body.Sun, obs, -1, now, 1, SUN_DARK)?.date;
  if (!start) return null;
  const end = A.SearchAltitude(A.Body.Sun, obs, +1, start, 1, SUN_DARK);
  return end ? { start, end: end.date } : null;
}

export function constellationTonight(c: Constellation, lat: number, lon: number, now: Date): ConstellationTonight {
  const obs = new A.Observer(lat, lon, 0);
  const ra = c.ra / 15;
  const whole = lat <= 90 + c.decMin && lat >= -90 + c.decMax;
  const never = lat > 90 + c.decMax || lat < -90 + c.decMin;
  const maxAlt = 90 - Math.abs(lat - c.dec);
  // Never sets: its lowest point stays above the horizon (refraction lifts it about half a degree more; the search below allows for that).
  let circumpolar = Math.abs(lat + c.dec) - 90 > 0 && Math.sign(c.dec) === Math.sign(lat);
  const dark = darkness(lat, lon, now);
  const from = dark?.start ?? now;
  // Search from three hours before dark, so a constellation already up at dusk still has its rise time today.
  const start = new Date(from.getTime() - 3 * 3600e3);
  let rise: Date | null = null,
    set: Date | null = null,
    highest: SkySpot | null = null;
  if (maxAlt > 0) {
    A.DefineStar(A.Body.Star3, ra, c.dec, 1000);
    if (!circumpolar) {
      rise = A.SearchRiseSet(A.Body.Star3, obs, +1, start, 1)?.date ?? null;
      set = A.SearchRiseSet(A.Body.Star3, obs, -1, start, 1)?.date ?? null;
    }
    if (!rise && !set) circumpolar = true;
    const tr = A.SearchHourAngle(A.Body.Star3, obs, 0, start, +1);
    highest = { time: tr.time.date, alt: tr.hor.altitude, az: tr.hor.azimuth };
  }
  let bestDark: SkySpot | null = null;
  if (dark && maxAlt > 0) {
    for (let t = dark.start.getTime(); t <= dark.end.getTime(); t += 10 * 60e3) {
      const h = A.Horizon(new Date(t), obs, ra, c.dec, 'normal');
      if (h.altitude >= 10 && (!bestDark || h.altitude > bestDark.alt)) bestDark = { time: new Date(t), alt: h.altitude, az: h.azimuth };
    }
  }
  return { reach: whole ? 'whole' : never ? 'never' : 'part', circumpolar, centreNeverRises: maxAlt <= 0, rise, set, highest, bestDark, dark };
}

/** Where the signpost star and the constellation are at `at`, and which way to look from one to the other; null unless both are well up. */
export function hopAt(c: Constellation, s: Signpost, lat: number, lon: number, at: Date): { star: { alt: number; az: number }; rel: Relative } | null {
  const obs = new A.Observer(lat, lon, 0);
  const star = A.Horizon(at, obs, s.ra / 15, s.dec, 'normal');
  const con = A.Horizon(at, obs, c.ra / 15, c.dec, 'normal');
  // Near the zenith "above" and "left" stop meaning much, so only when the star is between 10° and 70° up.
  if (star.altitude < 10 || con.altitude < 10 || star.altitude > 70) return null;
  return { star: { alt: star.altitude, az: star.azimuth }, rel: relativeDirection({ alt: star.altitude, az: star.azimuth }, { alt: con.altitude, az: con.azimuth }) };
}

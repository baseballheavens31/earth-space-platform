import * as A from 'astronomy-engine';
import sky from '../data/sky.json';
import centres from '../data/constellation-centres.json';

/** IAU abbreviation → official Latin name (International Astronomical Union). */
export const LATIN: Record<string, string> = {
  And: 'Andromeda', Ant: 'Antlia', Aps: 'Apus', Aqr: 'Aquarius', Aql: 'Aquila', Ara: 'Ara', Ari: 'Aries', Aur: 'Auriga', Boo: 'Boötes',
  Cae: 'Caelum', Cam: 'Camelopardalis', Cnc: 'Cancer', CVn: 'Canes Venatici', CMa: 'Canis Major', CMi: 'Canis Minor', Cap: 'Capricornus',
  Car: 'Carina', Cas: 'Cassiopeia', Cen: 'Centaurus', Cep: 'Cepheus', Cet: 'Cetus', Cha: 'Chamaeleon', Cir: 'Circinus', Col: 'Columba',
  Com: 'Coma Berenices', CrA: 'Corona Australis', CrB: 'Corona Borealis', Crv: 'Corvus', Crt: 'Crater', Cru: 'Crux', Cyg: 'Cygnus',
  Del: 'Delphinus', Dor: 'Dorado', Dra: 'Draco', Equ: 'Equuleus', Eri: 'Eridanus', For: 'Fornax', Gem: 'Gemini', Gru: 'Grus',
  Her: 'Hercules', Hor: 'Horologium', Hya: 'Hydra', Hyi: 'Hydrus', Ind: 'Indus', Lac: 'Lacerta', Leo: 'Leo', LMi: 'Leo Minor',
  Lep: 'Lepus', Lib: 'Libra', Lup: 'Lupus', Lyn: 'Lynx', Lyr: 'Lyra', Men: 'Mensa', Mic: 'Microscopium', Mon: 'Monoceros', Mus: 'Musca',
  Nor: 'Norma', Oct: 'Octans', Oph: 'Ophiuchus', Ori: 'Orion', Pav: 'Pavo', Peg: 'Pegasus', Per: 'Perseus', Phe: 'Phoenix', Pic: 'Pictor',
  Psc: 'Pisces', PsA: 'Piscis Austrinus', Pup: 'Puppis', Pyx: 'Pyxis', Ret: 'Reticulum', Sge: 'Sagitta', Sgr: 'Sagittarius', Sco: 'Scorpius',
  Scl: 'Sculptor', Sct: 'Scutum', Ser: 'Serpens', Sex: 'Sextans', Tau: 'Taurus', Tel: 'Telescopium', Tri: 'Triangulum', TrA: 'Triangulum Australe',
  Tuc: 'Tucana', UMa: 'Ursa Major', UMi: 'Ursa Minor', Vel: 'Vela', Vir: 'Virgo', Vol: 'Volans', Vul: 'Vulpecula',
};

type Star = [number, number, number, number, string?];
const STARS = (sky as unknown as { stars: Star[] }).stars;
const LINES = (sky as unknown as { lines: [number, number][][] }).lines;
const CONS = (sky as { constellations: Record<string, { name: string; ra: number; dec: number }> }).constellations;

export interface Constellation {
  abbr: string;
  latin: string;
  english: string;
  slug: string;
  ra: number;
  dec: number;
  /** Stars to magnitude 5 inside its IAU boundary, brightest first. */
  stars: { ra: number; dec: number; mag: number; bv: number; name: string | null }[];
  /** Stick-figure lines whose points fall in this constellation. */
  lines: [number, number][][];
  decMin: number;
  decMax: number;
}

export const slugOf = (latin: string) => latin.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, '-');

/** The catalogue names two bears after their asterisms and gives two constellations the same name; use the usual English meanings. */
const ENGLISH_FIX: Record<string, string> = { UMa: 'Great Bear', UMi: 'Little Bear', Cir: 'Drawing Compass', Pyx: 'Mariner’s Compass' };

const inCon = (ra: number, dec: number) => A.Constellation(ra / 15, dec).symbol;

let cache: Constellation[] | null = null;

/** All 88 constellations, built once from the star catalogue. */
export function constellations(): Constellation[] {
  if (cache) return cache;
  const byAbbr = new Map<string, Constellation>();
  for (const [abbr, c] of Object.entries(CONS)) {
    const latin = LATIN[abbr] ?? c.name;
    // The middle of its IAU area (tools/build-constellation-centres.ts), not the catalogue's label point.
    const [ra, dec] = (centres as unknown as Record<string, [number, number]>)[abbr] ?? [c.ra, c.dec];
    byAbbr.set(abbr, { abbr, latin, english: ENGLISH_FIX[abbr] ?? c.name.replace(/\u2005/g, ' '), slug: slugOf(latin), ra, dec, stars: [], lines: [], decMin: dec, decMax: dec });
  }
  for (const s of STARS) {
    const con = byAbbr.get(inCon(s[0], s[1]));
    if (!con) continue;
    con.stars.push({ ra: s[0], dec: s[1], mag: s[2], bv: s[3], name: s[4] ?? null });
    con.decMin = Math.min(con.decMin, s[1]);
    con.decMax = Math.max(con.decMax, s[1]);
  }
  for (const l of LINES) {
    // A figure belongs to the constellation that holds most of its points.
    const counts = new Map<string, number>();
    for (const [ra, dec] of l) counts.set(inCon(ra, dec), (counts.get(inCon(ra, dec)) ?? 0) + 1);
    const best = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    if (best) byAbbr.get(best)?.lines.push(l);
  }
  for (const c of byAbbr.values()) c.stars.sort((a, b) => a.mag - b.mag);
  cache = [...byAbbr.values()].sort((a, b) => a.latin.localeCompare(b.latin));
  return cache;
}

export const constellationBySlug = (slug: string) => constellations().find((c) => c.slug === slug) ?? null;

/** Latitudes from which every part of it rises above the horizon at some time of night. */
export function visibleLatitudes(c: Constellation): { north: number; south: number } {
  return { north: Math.min(90, 90 + c.decMin), south: Math.max(-90, -90 + c.decMax) };
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** The month it is highest in the south (north, in the southern hemisphere) at about 9 pm local time. */
/** Month index (0 = January) when it is highest in the south (north, in the southern hemisphere) at about 9 pm. */
export function bestMonthIndex(ra: number): number {
  // At 9 pm the meridian is about 135° of right ascension east of the Sun; the Sun is at RA 0 around 21 March.
  const sunRa = (((ra - 135) % 360) + 360) % 360;
  const days = (sunRa / 360) * 365.25;
  return new Date(Date.UTC(2026, 2, 21) + days * 86_400_000).getUTCMonth();
}
export const bestMonth = (ra: number): string => MONTHS[bestMonthIndex(ra)]!;

/** Orthographic projection around the constellation's centre, for drawing a small chart. */
export function projector(ra0: number, dec0: number, scale: number) {
  const D = Math.PI / 180;
  const sd0 = Math.sin(dec0 * D), cd0 = Math.cos(dec0 * D);
  return (ra: number, dec: number) => {
    const dra = (ra - ra0) * D, sd = Math.sin(dec * D), cd = Math.cos(dec * D);
    const cosc = sd0 * sd + cd0 * cd * Math.cos(dra);
    return { x: -scale * cd * Math.sin(dra), y: -scale * (cd0 * sd - sd0 * cd * Math.cos(dra)), front: cosc > 0 };
  };
}

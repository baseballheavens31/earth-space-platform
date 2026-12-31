/**
 * Distances and colours of the named bright stars in our catalogue (sky.json). Distances are light years, rounded
 * from Hipparcos and Gaia parallaxes as compiled in Wikipedia's list of brightest stars; the flag marks the ones
 * where published estimates disagree by more than a few percent (usually the far, luminous giants), shown as "about".
 */
export const STAR_DISTANCES: Record<string, [number, boolean]> = {
  Sirius: [8.6, false], Canopus: [310, true], Arcturus: [37, false], Vega: [25, false], Capella: [43, false], Rigel: [860, true],
  Procyon: [11.5, false], Achernar: [139, false], Betelgeuse: [550, true], Hadar: [390, true], Altair: [16.7, false], Acrux: [320, true],
  Aldebaran: [65, false], Antares: [550, true], Spica: [250, true], Pollux: [34, false], Fomalhaut: [25, false], Deneb: [2600, true],
  Mimosa: [280, true], Regulus: [79, false], Adhara: [430, true], Castor: [51, false], Shaula: [570, true], Gacrux: [88, false],
  Bellatrix: [250, true], Elnath: [134, false], Miaplacidus: [113, false], Alnilam: [1300, true], 'Rigil Kentaurus': [4.4, false], Polaris: [430, true],
  // Below magnitude 1.6, from the same compilation.
  Alnair: [100, false], Alnitak: [1300, true], Regor: [840, true], Alioth: [83, false], Mirfak: [510, true], 'Kaus Australis': [140, false],
  Dubhe: [120, false], Wezen: [1800, true], Alkaid: [100, false], Avior: [600, true], Sargas: [330, true], Menkalinan: [80, false],
  Atria: [390, true], Alhena: [100, false], Alsephina: [80, false], Peacock: [180, false], Mirzam: [500, true], Alphard: [180, false],
  Hamal: [66, false], Algieba: [130, false], Diphda: [96, false], Nunki: [230, false], Menkent: [59, false], Alpheratz: [97, false],
  Mirach: [200, false], Saiph: [650, true], Kochab: [130, false], Tiaki: [170, false], Rasalhague: [47, false], Algol: [93, false],
  Almach: [350, true], Denebola: [36, false], Navi: [610, true], Muhlifain: [130, false], Naos: [1080, true], Aspidiske: [690, true],
  Alphecca: [75, false], Suhail: [570, true], Mizar: [83, false], Sadr: [1500, true], Shedar: [230, false], Eltanin: [150, false],
  Mintaka: [900, true], Caph: [54, false], Dschubba: [400, true], Larawag: [65, false], Men: [550, true], Merak: [79, false],
  Izar: [200, false], Enif: [670, true], Ankaa: [77, false], Phecda: [83, false], Sabik: [88, false], Scheat: [200, false],
  Aludra: [2000, true], Alderamin: [49, false], Markeb: [540, true], Aljanah: [72, false], Markab: [140, false], Acrab: [400, true],
};

/** The catalogue calls two stars Alnair: Alpha Gruis (the distance above) and Zeta Centauri, whose distance we do not list. */
const NOT_THIS_ONE: Record<string, string> = { Alnair: 'Cen' };

/** Distance in light years and whether it is uncertain, for a named star in constellation `abbr`; null if not listed. */
export function starDistance(name: string, abbr: string): { ly: number; about: boolean } | null {
  if (NOT_THIS_ONE[name] === abbr) return null;
  const d = STAR_DISTANCES[name];
  return d ? { ly: d[0], about: d[1] } : null;
}

export type StarColour = 'blueWhite' | 'white' | 'yellowWhite' | 'yellow' | 'orange' | 'redOrange';

/** What a B−V colour index looks like to the eye (same steps as the brightest-stars page). */
export const starColour = (bv: number): StarColour =>
  bv < 0 ? 'blueWhite' : bv < 0.3 ? 'white' : bv < 0.6 ? 'yellowWhite' : bv < 1.0 ? 'yellow' : bv < 1.4 ? 'orange' : 'redOrange';

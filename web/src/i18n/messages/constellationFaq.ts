/**
 * Words for the constellation pages' FAQ (lib/constellationFaq.ts) in Spanish, Portuguese (Brazil), German and
 * French, plus the articles the questions need, the meaning of each Latin name and the usual names of well-known
 * deep-sky objects. English stays in lib/constellationFaq.ts. Written by hand; listed for native review.
 */
import type { Locale } from '../locales';
import { constellationName } from '../constellationNames';

export type FaqLocale = Exclude<Locale, 'en'>;

// ---------- Articles ----------

/**
 * Definite article each constellation takes in running text, by IAU abbreviation. Missing means none (Orión,
 * Casiopea, Géminis). Spanish: "el Can Mayor", "la Osa Mayor", "los Perros de Caza".
 */
const ES_ART: Record<string, 'el' | 'la' | 'los'> = {
  Aps: 'el',
  Aql: 'el',
  Ara: 'el',
  Boo: 'el',
  Cae: 'el',
  Cam: 'la',
  CVn: 'los',
  CMa: 'el',
  CMi: 'el',
  Car: 'la',
  Cet: 'la',
  Cha: 'el',
  Cir: 'el',
  Col: 'la',
  Com: 'la',
  CrA: 'la',
  CrB: 'la',
  Crv: 'el',
  Crt: 'la',
  Cru: 'la',
  Cyg: 'el',
  Del: 'el',
  Dra: 'el',
  Equ: 'el',
  For: 'el',
  Gru: 'la',
  Hor: 'el',
  Hya: 'la',
  Hyi: 'la',
  Ind: 'el',
  Lac: 'el',
  LMi: 'el',
  Lep: 'la',
  Lup: 'el',
  Lyn: 'el',
  Lyr: 'la',
  Men: 'la',
  Mic: 'el',
  Mon: 'el',
  Mus: 'la',
  Nor: 'la',
  Oct: 'el',
  Pav: 'el',
  Phe: 'el',
  Pic: 'el',
  PsA: 'el',
  Pup: 'la',
  Pyx: 'la',
  Ret: 'el',
  Sge: 'la',
  Scl: 'el',
  Sct: 'el',
  Ser: 'la',
  Sex: 'el',
  Tel: 'el',
  Tri: 'el',
  TrA: 'el',
  Tuc: 'el',
  UMa: 'la',
  UMi: 'la',
  Vol: 'el',
  Vul: 'la',
};
/** Portuguese (Brazil): "o Órion", "a Ursa Maior", "os Gêmeos". Missing: none (Áries, Câncer). */
const PT_ART: Record<string, 'o' | 'a' | 'os'> = {
  And: 'a',
  Ant: 'a',
  Aps: 'a',
  Aqr: 'o',
  Aql: 'a',
  Ara: 'o',
  Aur: 'o',
  Boo: 'o',
  Cae: 'o',
  Cam: 'a',
  CVn: 'os',
  CMa: 'o',
  CMi: 'o',
  Cap: 'o',
  Car: 'a',
  Cas: 'a',
  Cen: 'o',
  Cep: 'o',
  Cet: 'a',
  Cha: 'o',
  Cir: 'o',
  Col: 'a',
  Com: 'a',
  CrA: 'a',
  CrB: 'a',
  Crv: 'o',
  Crt: 'a',
  Cru: 'o',
  Cyg: 'o',
  Del: 'o',
  Dor: 'o',
  Dra: 'o',
  Equ: 'o',
  Eri: 'o',
  For: 'a',
  Gem: 'os',
  Gru: 'o',
  Her: 'o',
  Hor: 'o',
  Hya: 'a',
  Hyi: 'a',
  Ind: 'o',
  Lac: 'o',
  Leo: 'o',
  LMi: 'o',
  Lep: 'a',
  Lib: 'a',
  Lup: 'o',
  Lyn: 'o',
  Lyr: 'a',
  Men: 'a',
  Mic: 'o',
  Mon: 'o',
  Mus: 'a',
  Nor: 'a',
  Oct: 'o',
  Oph: 'o',
  Ori: 'o',
  Pav: 'o',
  Peg: 'o',
  Per: 'o',
  Phe: 'a',
  Pic: 'o',
  Psc: 'os',
  PsA: 'o',
  Pup: 'a',
  Pyx: 'a',
  Ret: 'o',
  Sge: 'a',
  Sgr: 'o',
  Sco: 'o',
  Scl: 'o',
  Sct: 'o',
  Ser: 'a',
  Sex: 'o',
  Tau: 'o',
  Tel: 'o',
  Tri: 'o',
  TrA: 'o',
  Tuc: 'o',
  UMa: 'a',
  UMi: 'a',
  Vel: 'a',
  Vir: 'a',
  Vol: 'o',
  Vul: 'a',
};
/** French: "la Grande Ourse", "le Cygne", "les Gémeaux", "l’Hydre". Missing: none (Orion, Cassiopée). */
const FR_ART: Record<string, 'le' | 'la' | 'les'> = {
  Ant: 'la',
  Aps: 'le',
  Aqr: 'le',
  Aql: 'le',
  Ara: 'le',
  Ari: 'le',
  Aur: 'le',
  Boo: 'le',
  Cae: 'le',
  Cam: 'la',
  Cnc: 'le',
  CVn: 'les',
  CMa: 'le',
  CMi: 'le',
  Cap: 'le',
  Car: 'la',
  Cen: 'le',
  Cet: 'la',
  Cha: 'le',
  Cir: 'le',
  Col: 'la',
  Com: 'la',
  CrA: 'la',
  CrB: 'la',
  Crv: 'le',
  Crt: 'la',
  Cru: 'la',
  Cyg: 'le',
  Del: 'le',
  Dor: 'la',
  Dra: 'le',
  Equ: 'le',
  Eri: 'le',
  For: 'le',
  Gem: 'les',
  Gru: 'la',
  Hor: 'la',
  Hya: 'la',
  Hyi: 'la',
  Ind: 'le',
  Lac: 'le',
  Leo: 'le',
  LMi: 'le',
  Lep: 'le',
  Lib: 'la',
  Lup: 'le',
  Lyn: 'le',
  Lyr: 'la',
  Men: 'la',
  Mic: 'le',
  Mon: 'la',
  Mus: 'la',
  Nor: 'la',
  Oct: 'le',
  Pav: 'le',
  Phe: 'le',
  Pic: 'le',
  Psc: 'les',
  PsA: 'le',
  Pup: 'la',
  Pyx: 'la',
  Ret: 'le',
  Sge: 'la',
  Sgr: 'le',
  Sco: 'le',
  Scl: 'le',
  Sct: 'le',
  Ser: 'le',
  Sex: 'le',
  Tau: 'le',
  Tel: 'le',
  Tri: 'le',
  TrA: 'le',
  Tuc: 'le',
  UMa: 'la',
  UMi: 'la',
  Vel: 'les',
  Vir: 'la',
  Vol: 'le',
  Vul: 'le',
};

/** Starts with a vowel or a mute h (Hercule, l’Hydre, l’Horloge). */
const vowel = (s: string) => /^[aeiouyhàâéèêëîïôûüœ]/i.test(s);
/** French "de" before a word: "d’Orion", "d’octobre", "de Cassiopée". */
export const frDe = (s: string) => (vowel(s) ? `d’${s}` : `de ${s}`);

/**
 * A constellation's local name as it reads in a sentence. `the`: with its article ("la Osa Mayor", "o Órion",
 * "l’Hydre", "Orion"); `of`: after "de" ("de la Osa Mayor", "del Can Mayor", "do Órion", "d’Orion", "des Gémeaux");
 * `in`: after "en/em/dans" ("en la Osa Mayor", "no Órion", "dans l’Hydre"). German keeps "das Sternbild …", which
 * needs no article of its own.
 */
export function conWith(abbr: string, locale: FaqLocale, form: 'the' | 'of' | 'in'): string {
  const n = constellationName(abbr, locale) ?? abbr;
  if (locale === 'es') {
    const a = ES_ART[abbr];
    if (form === 'the') return a ? `${a} ${n}` : n;
    const p = form === 'of' ? 'de' : 'en';
    return a === 'el' && p === 'de' ? `del ${n}` : a ? `${p} ${a} ${n}` : `${p} ${n}`;
  }
  if (locale === 'pt') {
    const a = PT_ART[abbr];
    if (form === 'the') return a ? `${a} ${n}` : n;
    if (!a) return `${form === 'of' ? 'de' : 'em'} ${n}`;
    return `${form === 'of' ? 'd' : 'n'}${a} ${n}`;
  }
  if (locale === 'fr') {
    const a = FR_ART[abbr];
    const the = !a ? n : a === 'les' ? `les ${n}` : vowel(n) ? `l’${n}` : `${a} ${n}`;
    if (form === 'the') return the;
    if (form === 'in') return `dans ${the}`;
    return !a ? frDe(n) : a === 'les' ? `des ${n}` : vowel(n) ? `de l’${n}` : a === 'le' ? `du ${n}` : `de la ${n}`;
  }
  // German: "das Sternbild Orion", "im Sternbild Orion", "des Sternbilds Orion".
  return form === 'the' ? `das Sternbild ${n}` : form === 'in' ? `im Sternbild ${n}` : `des Sternbilds ${n}`;
}

// ---------- What the Latin name means ----------

/** Where the local name is not a plain translation of the Latin one ("Cruz del Sur" for Crux, "the Cross"). */
const MEANING: Partial<Record<FaqLocale, Record<string, string>>> = {
  es: { Cru: 'Cruz', Psc: 'Peces', Tau: 'Toro', Sco: 'Escorpión' },
  pt: { Cru: 'Cruz', Nor: 'Esquadro' },
  de: { Cru: 'Kreuz', Car: 'Kiel', Pup: 'Achterdeck', Vel: 'Segel', Men: 'Tisch', For: 'Ofen', Hor: 'Uhr', Dor: 'Goldmakrele' },
  fr: { Cru: 'Croix', Nor: 'Équerre', Sct: 'Écu' },
};
/** Names that already are the Latin one in local spelling (Orión, Centauro, Telescopio) need no "means" sentence. */
const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ph/g, 'f')
    .replace(/y/g, 'i')
    .replace(/[kz]/g, 'c')
    .replace(/[^a-z]/g, '');

/** The local meaning of the Latin name, or null when it would only repeat the name. */
export function latinMeaning(c: { abbr: string; latin: string; english: string }, locale: FaqLocale): string | null {
  if (c.english === c.latin) return null;
  const own = MEANING[locale]?.[c.abbr];
  if (own) return own;
  const n = constellationName(c.abbr, locale);
  if (!n) return null;
  const a = plain(n),
    b = plain(c.latin);
  if (a === b || a.slice(0, 5) === b.slice(0, 5)) return null;
  return n;
}

/** "El nombre latino, Ursa Major, significa «Osa Mayor». " or '' (with its trailing space). */
export function meaningSentence(c: { abbr: string; latin: string; english: string }, locale: FaqLocale): string {
  const m = latinMeaning(c, locale);
  if (!m) return '';
  return {
    es: `El nombre latino, ${c.latin}, significa «${m}». `,
    pt: `O nome em latim, ${c.latin}, significa “${m}”. `,
    de: `Der lateinische Name ${c.latin} bedeutet „${m}“. `,
    fr: `Le nom latin ${c.latin} signifie « ${m} ». `,
  }[locale];
}

// ---------- Deep-sky objects ----------

type Four = [es: string | null, pt: string | null, de: string | null, fr: string | null];
const SAME = (s: string): Four => [s, s, s, s];
/** Usual names of well-known deep-sky objects, by the English name the page data uses. Missing: no name shown. */
const DSO: Record<string, Four> = {
  'Orion Nebula': ['Nebulosa de Orión', 'Nebulosa de Órion', 'Orionnebel', 'Nébuleuse d’Orion'],
  'De Mairan’s Nebula': ['Nebulosa de Mairan', 'Nebulosa de Mairan', 'Mairans Nebel', 'Nébuleuse de Mairan'],
  'Andromeda Galaxy': ['Galaxia de Andrómeda', 'Galáxia de Andrômeda', 'Andromedagalaxie', 'Galaxie d’Andromède'],
  'Triangulum Galaxy': ['Galaxia del Triángulo', 'Galáxia do Triângulo', 'Dreiecksgalaxie', 'Galaxie du Triangle'],
  'Crab Nebula': ['Nebulosa del Cangrejo', 'Nebulosa do Caranguejo', 'Krebsnebel', 'Nébuleuse du Crabe'],
  Pleiades: ['Pléyades', 'Plêiades', 'Plejaden', 'Pléiades'],
  Hyades: ['Híades', 'Híades', 'Hyaden', 'Hyades'],
  'Beehive Cluster': ['Cúmulo del Pesebre', 'Aglomerado do Presépio', 'Praesepe', 'Amas de la Crèche'],
  'Ring Nebula': ['Nebulosa del Anillo', 'Nebulosa do Anel', 'Ringnebel', 'Nébuleuse de l’Anneau'],
  'Southern Ring Nebula': [
    'Nebulosa del Anillo del Sur',
    'Nebulosa do Anel do Sul',
    'Südlicher Ringnebel',
    'Nébuleuse de l’Anneau austral',
  ],
  'Dumbbell Nebula': ['Nebulosa Dumbbell', 'Nebulosa do Haltere', 'Hantelnebel', 'Nébuleuse de l’Haltère'],
  'Little Dumbbell Nebula': [
    'Pequeña Nebulosa Dumbbell',
    'Nebulosa do Pequeno Haltere',
    'Kleiner Hantelnebel',
    'Petite Nébuleuse de l’Haltère',
  ],
  'Lagoon Nebula': ['Nebulosa de la Laguna', 'Nebulosa da Lagoa', 'Lagunennebel', 'Nébuleuse de la Lagune'],
  'Omega Nebula': ['Nebulosa Omega', 'Nebulosa Ômega', 'Omeganebel', 'Nébuleuse Oméga'],
  'Eagle Nebula': ['Nebulosa del Águila', 'Nebulosa da Águia', 'Adlernebel', 'Nébuleuse de l’Aigle'],
  'Rosette Nebula': ['Nebulosa Roseta', 'Nebulosa Roseta', 'Rosettennebel', 'Nébuleuse de la Rosette'],
  'North America Nebula': ['Nebulosa Norteamérica', 'Nebulosa da América do Norte', 'Nordamerikanebel', 'Nébuleuse de l’Amérique du Nord'],
  'Helix Nebula': ['Nebulosa de la Hélice', 'Nebulosa da Hélice', 'Helixnebel', 'Nébuleuse de l’Hélice'],
  'Saturn Nebula': ['Nebulosa Saturno', 'Nebulosa de Saturno', 'Saturnnebel', 'Nébuleuse de Saturne'],
  'Owl Nebula': ['Nebulosa del Búho', 'Nebulosa da Coruja', 'Eulennebel', 'Nébuleuse du Hibou'],
  'Cat’s Eye Nebula': ['Nebulosa Ojo de Gato', 'Nebulosa Olho de Gato', 'Katzenaugennebel', 'Nébuleuse de l’Œil de chat'],
  "Cat's Eye Nebula": ['Nebulosa Ojo de Gato', 'Nebulosa Olho de Gato', 'Katzenaugennebel', 'Nébuleuse de l’Œil de chat'],
  'Eskimo Nebula': ['Nebulosa del Esquimal', 'Nebulosa do Esquimó', 'Eskimonebel', 'Nébuleuse de l’Esquimau'],
  'Ghost of Jupiter': ['Fantasma de Júpiter', 'Fantasma de Júpiter', null, 'Fantôme de Jupiter'],
  'Butterfly Cluster': ['Cúmulo de la Mariposa', 'Aglomerado da Borboleta', 'Schmetterlingshaufen', 'Amas du Papillon'],
  'Butterfly Nebula': ['Nebulosa de la Mariposa', 'Nebulosa da Borboleta', 'Schmetterlingsnebel', 'Nébuleuse du Papillon'],
  "Ptolemy's Cluster": ['Cúmulo de Ptolomeo', 'Aglomerado de Ptolomeu', 'Ptolemäus-Haufen', 'Amas de Ptolémée'],
  'Wild Duck Cluster': ['Cúmulo del Pato Salvaje', 'Aglomerado do Pato Selvagem', 'Wildentenhaufen', 'Amas du Canard sauvage'],
  'Sagittarius Star Cloud': [
    'Nube estelar de Sagitario',
    'Nuvem Estelar de Sagitário',
    'Sagittarius-Sternwolke',
    'Nuage stellaire du Sagittaire',
  ],
  'Double Cluster': ['Cúmulo Doble', 'Aglomerado Duplo', 'Doppelsternhaufen', 'Double Amas'],
  'Hercules Globular Cluster': ['Cúmulo de Hércules', 'Aglomerado de Hércules', 'Herkuleshaufen', 'Amas d’Hercule'],
  'Whirlpool Galaxy': ['Galaxia del Remolino', 'Galáxia do Rodamoinho', 'Whirlpool-Galaxie', 'Galaxie du Tourbillon'],
  'Sunflower Galaxy': ['Galaxia del Girasol', 'Galáxia do Girassol', 'Sonnenblumengalaxie', 'Galaxie du Tournesol'],
  'Black Eye Galaxy': ['Galaxia del Ojo Negro', 'Galáxia do Olho Negro', 'Black-Eye-Galaxie', 'Galaxie de l’Œil noir'],
  'Sombrero Galaxy': ['Galaxia del Sombrero', 'Galáxia do Sombrero', 'Sombrerogalaxie', 'Galaxie du Sombrero'],
  "Bode's Galaxy": ['Galaxia de Bode', 'Galáxia de Bode', 'Bodes Galaxie', 'Galaxie de Bode'],
  'Cigar Galaxy': ['Galaxia del Cigarro', 'Galáxia do Charuto', 'Zigarrengalaxie', 'Galaxie du Cigare'],
  'Spindle Galaxy': ['Galaxia del Huso', 'Galáxia do Fuso', 'Spindelgalaxie', 'Galaxie du Fuseau'],
  'Sculptor Galaxy': ['Galaxia del Escultor', 'Galáxia do Escultor', 'Sculptor-Galaxie', 'Galaxie du Sculpteur'],
  'Southern Pinwheel Galaxy': [
    'Galaxia del Molinillo Austral',
    'Galáxia Cata-Vento do Sul',
    'Südliche Feuerradgalaxie',
    'Galaxie du Moulinet austral',
  ],
  'Carina Nebula': ['Nebulosa de Carina', 'Nebulosa de Carina', 'Carinanebel', 'Nébuleuse de la Carène'],
  'Tarantula Nebula': ['Nebulosa de la Tarántula', 'Nebulosa da Tarântula', 'Tarantelnebel', 'Nébuleuse de la Tarentule'],
  'Southern Pleiades': ['Pléyades del Sur', 'Plêiades do Sul', 'Südliche Plejaden', 'Pléiades du Sud'],
  'Jewel Box': ['Joyero', 'Caixinha de Joias', 'Schmuckkästchen', 'Boîte à bijoux'],
  'Coalsack Nebula': ['Saco de Carbón', 'Saco de Carvão', 'Kohlensack', 'Sac à charbon'],
  'Large Magellanic Cloud': ['Gran Nube de Magallanes', 'Grande Nuvem de Magalhães', 'Große Magellansche Wolke', 'Grand Nuage de Magellan'],
  'Small Magellanic Cloud': [
    'Pequeña Nube de Magallanes',
    'Pequena Nuvem de Magalhães',
    'Kleine Magellansche Wolke',
    'Petit Nuage de Magellan',
  ],
  'Omega Centauri': SAME('Omega Centauri'),
  'Centaurus A': SAME('Centaurus A'),
  '47 Tucanae': SAME('47 Tucanae'),
  'Virgo A': SAME('Virgo A'),
};
const IDX: Record<FaqLocale, number> = { es: 0, pt: 1, de: 2, fr: 3 };

/** The object's usual name in this language, or null (then the page shows only its catalogue label). */
export const dsoName = (name: string | null, locale: FaqLocale): string | null => (name ? (DSO[name]?.[IDX[locale]] ?? null) : null);

/** Labels that are English words or English abbreviations: shown by their local name instead. */
const NAME_AS_LABEL = new Set(['Coalsack', 'LMC', 'SMC']);
const AND: Record<FaqLocale, string> = { es: ' y ', pt: ' e ', de: ' und ', fr: ' et ' };

/** Label and name of a deep-sky object for the page's language: "NGC 869 y 884", "Saco de Carbón". */
export function dsoLocal(d: { label: string; name: string | null }, locale: FaqLocale): { label: string; name: string | null } {
  const name = dsoName(d.name, locale);
  if (NAME_AS_LABEL.has(d.label) && name) return { label: name, name: null };
  return { label: d.label.replace(' and ', AND[locale]), name };
}

// ---------- Places ----------

export interface FaqRegion {
  /** As it reads after the words the answers use: es "desde …", pt "a partir …"/"no …", de "in …", fr "depuis …". */
  from: string;
  in: string;
  south: number;
  north: number;
}
/** Places readers of each language ask about, by latitude range of the populated area. */
export const FAQ_REGIONS: Record<FaqLocale, FaqRegion[]> = {
  es: [
    { from: 'España', in: 'España', south: 27.6, north: 43.8 },
    { from: 'México', in: 'México', south: 14.5, north: 32.7 },
    { from: 'Colombia', in: 'Colombia', south: -4.2, north: 12.5 },
    { from: 'Chile', in: 'Chile', south: -55, north: -17.5 },
    { from: 'Argentina', in: 'Argentina', south: -55, north: -22 },
  ],
  pt: [
    { from: 'do Brasil', in: 'no Brasil', south: -33.8, north: 5.3 },
    { from: 'de Portugal', in: 'em Portugal', south: 32.6, north: 42.2 },
  ],
  de: [
    { from: 'Deutschland', in: 'Deutschland', south: 47.3, north: 55.1 },
    { from: 'Österreich', in: 'Österreich', south: 46.4, north: 49 },
    { from: 'der Schweiz', in: 'der Schweiz', south: 45.8, north: 47.8 },
  ],
  fr: [
    { from: 'la France métropolitaine', in: 'la France métropolitaine', south: 41.3, north: 51.1 },
    { from: 'la Belgique', in: 'la Belgique', south: 49.5, north: 51.5 },
    { from: 'la Suisse', in: 'la Suisse', south: 45.8, north: 47.8 },
    { from: 'le sud du Québec', in: 'le sud du Québec', south: 45, north: 49 },
  ],
};

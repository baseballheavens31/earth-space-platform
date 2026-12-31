// Geologic time and rock types in plain words, for the rocks and fossils pages.

/** Geologic periods (ICS chart 2023/09 boundaries, millions of years ago), youngest first. */
export const PERIODS = [
  { name: 'Quaternary', start: 2.58, life: 'Ice ages; mammoths, then modern humans.' },
  { name: 'Neogene', start: 23.03, life: 'Grasslands spread; early apes and the first human relatives.' },
  { name: 'Paleogene', start: 66, life: 'Mammals and birds fill the world the dinosaurs left; the first whales.' },
  { name: 'Cretaceous', start: 145, life: 'Warm shallow seas over the continents; dinosaurs, ammonites and the first flowering plants.' },
  { name: 'Jurassic', start: 201.4, life: 'Giant long-necked dinosaurs, the first birds, marine reptiles in the seas.' },
  { name: 'Triassic', start: 251.9, life: 'Life recovers from the great extinction; the first dinosaurs and mammals.' },
  { name: 'Permian', start: 298.9, life: 'One supercontinent, Pangaea; ended in the largest mass extinction.' },
  { name: 'Carboniferous', start: 358.9, life: 'Swamp forests that became coal; giant insects; the first reptiles.' },
  { name: 'Devonian', start: 419.2, life: 'The age of fishes; the first forests and four-legged animals.' },
  { name: 'Silurian', start: 443.8, life: 'Reefs spread; the first plants and animals on land.' },
  { name: 'Ordovician', start: 485.4, life: 'Seas full of trilobites, brachiopods and the first reefs.' },
  { name: 'Cambrian', start: 538.8, life: 'Animals with shells and skeletons appear in an evolutionary burst.' },
  { name: 'Precambrian', start: 4540, life: 'Almost all life is microbial; soft-bodied animals only at the very end.' },
] as const;

/** The geologic period for an age in millions of years. */
export function periodOf(ma: number): (typeof PERIODS)[number] | null {
  if (!Number.isFinite(ma) || ma < 0 || ma > 4540) return null;
  return PERIODS.find((p) => ma < p.start || (p.name === 'Precambrian' && ma <= p.start)) ?? null;
}

/** Count fossils by period from their age range (midpoint), oldest period last. */
export function countByPeriod(items: { earlyMa: number | null; lateMa: number | null }[]): { name: string; life: string; n: number }[] {
  const m = new Map<string, number>();
  for (const f of items) {
    if (f.earlyMa === null) continue;
    const p = periodOf(f.lateMa === null ? f.earlyMa : (f.earlyMa + f.lateMa) / 2);
    if (p) m.set(p.name, (m.get(p.name) ?? 0) + 1);
  }
  return PERIODS.filter((p) => m.has(p.name)).map((p) => ({ name: p.name, life: p.life, n: m.get(p.name)! }));
}

export type RockKind = 'sediment' | 'sedimentary' | 'volcanic' | 'plutonic' | 'metamorphic';

const KIND_WORDS: [RockKind, RegExp][] = [
  ['sediment', /\b(alluvium|alluvial|till|drift|glacial|outwash|sand and gravel|gravel|loess|colluvium|unconsolidated|clay|silt|peat|dune|terrace|fill|mud)\b/],
  ['metamorphic', /\b(schist|gneiss|marble|quartzite|slate|phyllite|amphibolite|serpentinite|migmatite|hornfels|metamorphic|greenstone|meta\w*)\b/],
  ['volcanic', /\b(basalt|andesite|rhyolite|dacite|tuff|volcanic|lava|ash|obsidian|pumice|scoria|ignimbrite)\b/],
  ['plutonic', /\b(granite|granodiorite|diorite|gabbro|tonalite|syenite|monzonite|pegmatite|plutonic|intrusive|peridotite|anorthosite)\b/],
  ['sedimentary', /\b(sandstone|shale|limestone|dolomite|dolostone|mudstone|siltstone|conglomerate|chalk|coal|evaporite|chert|claystone|carbonate|sedimentary|marl|arkose|graywacke|greywacke)\b/],
];

/** The main kind of rock from a map unit's lithology (first word that matches wins; earlier words in the list come first). */
export function rockKind(lith: string): RockKind | null {
  const s = lith.toLowerCase();
  let best: { kind: RockKind; at: number } | null = null;
  for (const [kind, re] of KIND_WORDS) {
    const m = re.exec(s);
    if (m && (!best || m.index < best.at)) best = { kind, at: m.index };
  }
  return best?.kind ?? null;
}

export const KIND_TEXT: Record<RockKind, { title: string; how: string; fossils: string }> = {
  sediment: {
    title: 'Loose sediment, not solid rock',
    how: 'Sand, gravel, clay or glacial till that has not hardened into rock yet, laid down by rivers, ice, wind or the sea. Solid bedrock lies somewhere below it.',
    fossils: 'Can hold young fossils such as shells, bones of ice-age animals or pollen, but rarely anything older than a few million years.',
  },
  sedimentary: {
    title: 'Sedimentary rock',
    how: 'Layers of sand, mud, shells or lime that settled in seas, lakes or rivers and were pressed and cemented into rock.',
    fossils: 'The best kind of rock for fossils: nearly all fossils are found in sedimentary rock, especially limestone and shale.',
  },
  volcanic: {
    title: 'Volcanic (igneous) rock',
    how: 'Lava or ash that cooled quickly at the surface, so its crystals are small or it is glassy.',
    fossils: 'Fossils are rare, though ash falls sometimes bury and preserve plants and animals.',
  },
  plutonic: {
    title: 'Igneous rock that cooled underground',
    how: 'Magma that cooled slowly deep underground, giving large crystals you can see, and was later lifted and worn down to the surface.',
    fossils: 'No fossils: the rock was molten when it formed.',
  },
  metamorphic: {
    title: 'Metamorphic rock',
    how: 'Older rock changed by heat and pressure deep in the crust, often when mountains were built, so its minerals grew or lined up in bands.',
    fossils: 'Fossils are usually destroyed by the heat and squeezing, though a few survive in marble and slate.',
  },
};

/** Milestones in Earth's history, millions of years ago, oldest first. */
export const MILESTONES = [
  { ma: 4540, text: 'Earth formed' },
  { ma: 538.8, text: 'animals with shells appeared' },
  { ma: 470, text: 'the first plants reached land' },
  { ma: 233, text: 'the first dinosaurs' },
  { ma: 66, text: 'the dinosaurs died out' },
  { ma: 2.58, text: 'the ice ages began' },
  { ma: 0.3, text: 'modern humans appeared' },
] as const;

/** Where an age sits among the milestones, in a sentence. */
export function ageContext(ma: number): string {
  let text: string;
  if (ma < 233 && ma >= 66) text = 'Formed while dinosaurs lived';
  else {
    const older = [...MILESTONES].reverse().find((m) => m.ma >= ma);
    const younger = MILESTONES.find((m) => m.ma < ma);
    text = older && younger && older.ma === 4540 ? `Formed before ${younger.text}` : older && younger ? `Formed after ${older.text} and before ${younger.text}` : older ? `Formed after ${older.text}` : 'Formed as old as the Earth itself';
  }
  const share = Math.round((ma / 4540) * 100);
  return share >= 1 ? `${text}, about ${share}% of the way back to Earth’s beginning.` : `${text}.`;
}

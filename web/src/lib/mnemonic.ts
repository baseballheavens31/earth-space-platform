/** Planet mnemonics: the planets in order from the Sun, a word bank per letter, and checks for a home-made one. */
export const PLANETS = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'] as const;
export type Planet = (typeof PLANETS)[number];
export const LETTERS = PLANETS.map((p) => p[0]!);

/** Words for each slot, so random mnemonics still read as a sentence (roughly: subject, adjective… verb…). */
export const WORD_BANK: string[][] = [
  ['My', 'Many', 'Mighty', 'Mom’s', 'Most', 'Mad', 'Merry', 'Mean'],
  ['Very', 'Vast', 'Violet', 'Vicious', 'Vegan', 'Vintage', 'Velvet', 'Valiant'],
  ['Eager', 'Elderly', 'Energetic', 'Excited', 'Elegant', 'Enormous', 'Electric', 'Educated'],
  ['Monkeys', 'Mice', 'Mermaids', 'Mammoths', 'Musicians', 'Magicians', 'Mothers', 'Moose'],
  ['Just', 'Juggle', 'Jog', 'Jump', 'Join', 'Judge', 'Jiggle', 'Joyfully'],
  ['Shiny', 'Seven', 'Sleepy', 'Sticky', 'Spicy', 'Silly', 'Super', 'Served'],
  ['Unicorns', 'Umbrellas', 'Ukuleles', 'Utensils', 'Uncles', 'Up', 'Us', 'Underwear'],
  ['Nightly', 'Nicely', 'Noodles', 'Nachos', 'Nuts', 'Now', 'Nervously', 'Nearby'],
];

/** Well-known mnemonics: the 2006 one without Pluto, the older one with it, and others in common use. */
export const CLASSICS: { text: string; note: string }[] = [
  {
    text: 'My Very Educated Mother Just Served Us Nachos',
    note: 'The best-known version since Pluto was reclassified as a dwarf planet in 2006.',
  },
  { text: 'My Very Educated Mother Just Served Us Nine Pizzas', note: 'The older version, with Pluto as the ninth planet.' },
  { text: 'My Very Easy Method Just Speeds Up Naming', note: 'A version that describes itself.' },
  { text: 'Many Very Eager Mice Jog Slowly Under Noon', note: 'One of ours: make your own below.' },
];

/** The eight words of a mnemonic, split on spaces and dropping empty bits. */
export const wordsOf = (s: string) => s.trim().split(/\s+/).filter(Boolean);

/** For each planet, whether the word in that slot starts with the right letter (case-insensitive). */
export function checkMnemonic(words: string[]): boolean[] {
  return LETTERS.map((l, i) => (words[i] ?? '').trim().toUpperCase().startsWith(l));
}

/** A random mnemonic from the word bank; `rand` is injectable for tests. */
export function randomMnemonic(rand: () => number = Math.random): string[] {
  return WORD_BANK.map((list) => list[Math.floor(rand() * list.length) % list.length]!);
}

/** Whether a list of planets is in the right order from the Sun. */
export const inOrder = (list: string[]) => list.length === PLANETS.length && list.every((p, i) => p === PLANETS[i]);

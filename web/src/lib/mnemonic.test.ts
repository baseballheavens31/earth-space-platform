import { describe, expect, it } from 'vitest';
import { CLASSICS, checkMnemonic, inOrder, LETTERS, PLANETS, randomMnemonic, WORD_BANK, wordsOf } from './mnemonic';

describe('planet mnemonics', () => {
  it('uses the planets in order from the Sun', () => {
    expect(LETTERS.join('')).toBe('MVEMJSUN');
    expect(inOrder([...PLANETS])).toBe(true);
    expect(inOrder(['Venus', 'Mercury', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'])).toBe(false);
    expect(inOrder(['Mercury'])).toBe(false);
  });
  it('checks first letters of each word', () => {
    expect(checkMnemonic(wordsOf('My Very Educated Mother Just Served Us Nachos')).every(Boolean)).toBe(true);
    expect(checkMnemonic(wordsOf('My very eager  mouse jumps'))).toEqual([true, true, true, true, true, false, false, false]);
    expect(checkMnemonic(wordsOf('Very My'))[0]).toBe(false);
  });
  it('builds valid random mnemonics, and every word in the bank and the classics fits', () => {
    for (let i = 0; i < 50; i++) expect(checkMnemonic(randomMnemonic()).every(Boolean)).toBe(true);
    WORD_BANK.forEach((list, i) => list.forEach((w) => expect(w[0]).toBe(LETTERS[i])));
    for (const c of CLASSICS.filter((x) => !/Pizzas/.test(x.text))) expect(checkMnemonic(wordsOf(c.text)).every(Boolean)).toBe(true);
    expect(randomMnemonic(() => 0)).toEqual(WORD_BANK.map((l) => l[0]));
  });
});

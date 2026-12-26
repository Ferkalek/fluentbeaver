import { describe, expect, it } from 'vitest';
import {
  clearDeckLanguages,
  fillMissingDeckLanguages,
  moveWordToDeck,
  moveWordToNewDeck,
  removeWordFromDeck,
  reorderDecks,
  reorderDeckWords,
  updateDeckLanguages,
  updateWordInDeck,
} from '../decks';
import type { Deck, Word } from '../types';

function word(id: string, overrides: Partial<Word> = {}): Word {
  return {
    id,
    front: `front-${id}`,
    back: `back-${id}`,
    level: null,
    lastSeen: null,
    ...overrides,
  };
}

function deck(id: string, words: Word[], overrides: Partial<Deck> = {}): Deck {
  return {
    id,
    name: `Deck ${id}`,
    createdAt: '2026-01-01T00:00:00.000Z',
    words,
    ...overrides,
  };
}

describe('updateWordInDeck', () => {
  it('updates only the matching word and preserves its learning data', () => {
    const decks = [
      deck('a', [word('w1', { level: 2, lastSeen: '2026-02-01T00:00:00.000Z', hidden: true })]),
      deck('b', [word('w2')]),
    ];

    const result = updateWordInDeck(decks, 'a', 'w1', { front: 'new front', back: 'new back' });

    expect(result[0]?.words[0]).toEqual({
      ...decks[0]?.words[0],
      front: 'new front',
      back: 'new back',
    });
    expect(result[1]).toBe(decks[1]);
  });

  it('returns decks unchanged when the deck or word is missing', () => {
    const decks = [deck('a', [word('w1')])];
    expect(updateWordInDeck(decks, 'missing', 'w1', { front: 'x', back: 'y' })).toEqual(decks);
    expect(updateWordInDeck(decks, 'a', 'missing', { front: 'x', back: 'y' })).toEqual(decks);
  });
});

describe('moveWordToDeck', () => {
  it('moves the updated word from the source deck to the target deck', () => {
    const decks = [deck('a', [word('w1'), word('w2')]), deck('b', [word('w3')])];

    const result = moveWordToDeck(decks, 'a', 'b', 'w1', { front: 'new front', back: 'new back' });

    expect(result[0]?.words.map(item => item.id)).toEqual(['w2']);
    expect(result[1]?.words.map(item => item.id)).toEqual(['w3', 'w1']);
    expect(result[1]?.words[1]).toEqual({
      ...decks[0]?.words[0],
      front: 'new front',
      back: 'new back',
    });
  });

  it('updates in place when source and target are the same deck', () => {
    const decks = [deck('a', [word('w1')])];
    const result = moveWordToDeck(decks, 'a', 'a', 'w1', { front: 'new', back: 'back' });

    expect(result[0]?.words).toHaveLength(1);
    expect(result[0]?.words[0]).toMatchObject({ front: 'new', back: 'back' });
  });

  it('returns decks unchanged when the target deck or word is missing', () => {
    const decks = [deck('a', [word('w1')])];
    expect(moveWordToDeck(decks, 'a', 'missing', 'w1', { front: 'x', back: 'y' })).toBe(decks);
    expect(moveWordToDeck(decks, 'a', 'a', 'missing', { front: 'x', back: 'y' })).toEqual(decks);
  });

  it('clears languages when the last word is moved out', () => {
    const decks = [
      deck('a', [word('w1')], { frontLanguage: 'en', backLanguage: 'uk' }),
      deck('b', [word('w2')]),
    ];
    const result = moveWordToDeck(decks, 'a', 'b', 'w1', { front: 'new', back: 'back' });
    expect(result[0]?.frontLanguage).toBeUndefined();
    expect(result[0]?.backLanguage).toBeUndefined();
  });
});

describe('reorderDecks', () => {
  it('reorders all visible decks', () => {
    const decks = [deck('a', []), deck('b', []), deck('c', [])];
    expect(reorderDecks(decks, ['c', 'a', 'b']).map(item => item.id)).toEqual(['c', 'a', 'b']);
  });

  it('reorders visible decks while keeping filtered-out positions', () => {
    const decks = [deck('a', []), deck('b', []), deck('c', []), deck('d', [])];
    expect(reorderDecks(decks, ['d', 'a']).map(item => item.id)).toEqual(['d', 'b', 'c', 'a']);
  });

  it('returns the same array for unchanged or invalid input', () => {
    const decks = [deck('a', []), deck('b', [])];
    expect(reorderDecks(decks, ['a', 'b'])).toBe(decks);
    expect(reorderDecks(decks, ['a', 'a'])).toBe(decks);
    expect(reorderDecks(decks, ['a', 'missing'])).toBe(decks);
    expect(reorderDecks(decks, [])).toBe(decks);
  });
});

describe('reorderDeckWords', () => {
  it('reorders words in the target deck only', () => {
    const decks = [
      deck('a', [word('w1'), word('w2'), word('w3')]),
      deck('b', [word('w4')]),
    ];

    const result = reorderDeckWords(decks, 'a', ['w3', 'w1', 'w2']);

    expect(result[0]?.words.map(item => item.id)).toEqual(['w3', 'w1', 'w2']);
    expect(result[1]).toBe(decks[1]);
  });

  it('returns the same deck when order is unchanged or invalid', () => {
    const decks = [deck('a', [word('w1'), word('w2')])];
    expect(reorderDeckWords(decks, 'a', ['w1', 'w2'])[0]).toBe(decks[0]);
    expect(reorderDeckWords(decks, 'a', ['w1'])[0]).toBe(decks[0]);
    expect(reorderDeckWords(decks, 'a', ['w1', 'w1'])[0]).toBe(decks[0]);
    expect(reorderDeckWords(decks, 'missing', ['w2', 'w1'])).toEqual(decks);
  });
});

describe('removeWordFromDeck', () => {
  it('removes the word and keeps languages while words remain', () => {
    const decks = [deck('a', [word('w1'), word('w2')], { frontLanguage: 'en', backLanguage: 'uk' })];
    const result = removeWordFromDeck(decks, 'a', 'w1');
    expect(result[0]?.words.map(item => item.id)).toEqual(['w2']);
    expect(result[0]?.frontLanguage).toBe('en');
    expect(result[0]?.backLanguage).toBe('uk');
  });

  it('clears languages when the last word is removed', () => {
    const decks = [deck('a', [word('w1')], { frontLanguage: 'en', backLanguage: 'uk' })];
    const result = removeWordFromDeck(decks, 'a', 'w1');
    expect(result[0]?.words).toEqual([]);
    expect(result[0]?.frontLanguage).toBeUndefined();
    expect(result[0]?.backLanguage).toBeUndefined();
  });
});

describe('clearDeckLanguages', () => {
  it('removes both language fields', () => {
    const result = clearDeckLanguages(
      deck('a', [], { frontLanguage: 'en', backLanguage: 'uk' }),
    );
    expect(result.frontLanguage).toBeUndefined();
    expect(result.backLanguage).toBeUndefined();
  });
});

describe('updateDeckLanguages', () => {
  it('sets the language pair on the matching deck only', () => {
    const decks = [deck('a', []), deck('b', [])];
    const result = updateDeckLanguages(decks, 'a', 'en', 'uk');
    expect(result[0]).toMatchObject({ frontLanguage: 'en', backLanguage: 'uk' });
    expect(result[1]).toBe(decks[1]);
  });

  it('removes fields when passed null', () => {
    const decks = [deck('a', [], { frontLanguage: 'en', backLanguage: 'uk' })];
    const result = updateDeckLanguages(decks, 'a', null, 'uk');
    expect(result[0]?.frontLanguage).toBeUndefined();
    expect(result[0]?.backLanguage).toBe('uk');
    expect('frontLanguage' in (result[0] ?? {})).toBe(false);
  });
});

describe('fillMissingDeckLanguages', () => {
  it('detects and fills both languages from the deck words', () => {
    const result = fillMissingDeckLanguages(
      deck('a', [
        word('w1', { front: 'to figure out', back: 'з’ясувати' }),
        word('w2', { front: 'keep going', back: 'продовжувати' }),
      ]),
    );

    expect(result).toMatchObject({ frontLanguage: 'en', backLanguage: 'uk' });
  });

  it('keeps existing languages and only fills missing ones', () => {
    const result = fillMissingDeckLanguages(
      deck('a', [word('w1', { front: 'to figure out', back: 'з’ясувати' })], {
        frontLanguage: 'en',
      }),
    );

    expect(result.frontLanguage).toBe('en');
    expect(result.backLanguage).toBe('uk');
  });

  it('returns the same deck when nothing is missing or nothing can be detected', () => {
    const complete = deck('a', [word('w1')], { frontLanguage: 'en', backLanguage: 'uk' });
    expect(fillMissingDeckLanguages(complete)).toBe(complete);

    const undetectable = deck('a', [word('w1', { front: '123', back: '456' })]);
    expect(fillMissingDeckLanguages(undetectable)).toBe(undetectable);
  });
});

describe('moveWordToNewDeck', () => {
  it('creates a new deck with the updated word and removes it from the source', () => {
    const decks = [deck('a', [word('w1', { level: 3, hidden: true }), word('w2')])];

    const result = moveWordToNewDeck(
      decks,
      'a',
      'w1',
      { front: 'new front', back: 'new back' },
      { id: 'new-id', name: 'New deck', createdAt: '2026-03-01T00:00:00.000Z' },
    );

    expect(result[0]).toEqual({
      id: 'new-id',
      name: 'New deck',
      createdAt: '2026-03-01T00:00:00.000Z',
      words: [
        {
          ...decks[0]?.words[0],
          front: 'new front',
          back: 'new back',
        },
      ],
    });
    expect(result[1]?.words.map(item => item.id)).toEqual(['w2']);
  });

  it('returns decks unchanged when the source deck or word is missing', () => {
    const decks = [deck('a', [word('w1')])];
    const newDeck = { id: 'new-id', name: 'New deck', createdAt: '2026-03-01T00:00:00.000Z' };
    expect(moveWordToNewDeck(decks, 'missing', 'w1', { front: 'x', back: 'y' }, newDeck)).toBe(
      decks,
    );
    expect(moveWordToNewDeck(decks, 'a', 'missing', { front: 'x', back: 'y' }, newDeck)).toBe(
      decks,
    );
  });

  it('clears languages when the last word is moved out', () => {
    const decks = [deck('a', [word('w1')], { frontLanguage: 'en', backLanguage: 'uk' })];
    const result = moveWordToNewDeck(
      decks,
      'a',
      'w1',
      { front: 'new front', back: 'new back' },
      { id: 'new-id', name: 'New deck', createdAt: '2026-03-01T00:00:00.000Z' },
    );
    expect(result[1]?.frontLanguage).toBeUndefined();
    expect(result[1]?.backLanguage).toBeUndefined();
  });
});

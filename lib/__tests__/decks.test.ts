import { describe, expect, it } from 'vitest';
import { moveWordToDeck, moveWordToNewDeck, updateWordInDeck } from '../decks';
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
});

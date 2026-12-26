import { describe, expect, it } from 'vitest';
import { loadDecks, parseDecks, saveDecks, STORAGE_KEY } from '../storage';
import type { StorageLike } from '../storage';
import type { Deck, Word } from '../types';

function memoryStorage(initial?: string) {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set(STORAGE_KEY, initial);
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
}

function word(overrides: Partial<Word> = {}): Word {
  return {
    id: 'w1',
    front: 'to figure out',
    back: 'з’ясувати',
    level: null,
    lastSeen: null,
    ...overrides,
  };
}

function deck(overrides: Partial<Deck> = {}): Deck {
  return {
    id: 'd1',
    name: 'Travel',
    createdAt: '2026-01-02T03:04:05.000Z',
    words: [word()],
    ...overrides,
  };
}

const validDeck = deck();
const validDeckRecord: Record<string, unknown> = { ...validDeck };
const validDeckJson = JSON.stringify([validDeck]);

describe('STORAGE_KEY', () => {
  it('keeps the persisted key unchanged', () => {
    expect(STORAGE_KEY).toBe('fluentbeaver-data-v1');
  });
});

describe('parseDecks', () => {
  it('parses valid decks without renaming or dropping fields', () => {
    const decks = [
      deck({ words: [word({ level: 3, lastSeen: '2026-02-03T04:05:06.000Z', hidden: true })] }),
      deck({
        id: 'd2',
        name: 'No source',
        words: [],
        source: 'https://docs.google.com/spreadsheets/d/abc',
      }),
    ];
    expect(parseDecks(JSON.stringify(decks))).toEqual(decks);
  });

  it('preserves the exact JSON shape for a round-trip', () => {
    const decks = [deck({ source: 'https://docs.google.com/spreadsheets/d/abc' })];
    const json = JSON.stringify(decks);
    expect(JSON.stringify(parseDecks(json))).toBe(json);
  });

  it('parses decks with language metadata without dropping it', () => {
    const decks = [deck({ frontLanguage: 'en', backLanguage: 'uk' })];
    expect(parseDecks(JSON.stringify(decks))).toEqual(decks);
  });

  it('parses words with per-word language overrides without dropping them', () => {
    const decks = [
      deck({
        words: [
          word({ frontLanguage: 'de', backLanguage: 'uk' }),
          word({ id: 'w2', frontLanguage: null, backLanguage: null }),
        ],
      }),
    ];
    expect(parseDecks(JSON.stringify(decks))).toEqual(decks);
  });

  it.each([
    ['non-string frontLanguage', { ...validDeckRecord, frontLanguage: 1 }],
    ['null backLanguage', { ...validDeckRecord, backLanguage: null }],
  ])('rejects deck with %s', (_name, badDeck) => {
    expect(parseDecks(JSON.stringify([badDeck]))).toEqual([]);
  });

  it('accepts an empty array', () => {
    expect(parseDecks('[]')).toEqual([]);
  });

  it.each([
    ['empty string', ''],
    ['malformed JSON', '[{"id":'],
    ['truncated JSON', '{"id":"d1"'],
    ['plain text', 'not json'],
  ])('returns an empty library for %s', (_name, raw) => {
    expect(parseDecks(raw)).toEqual([]);
  });

  it.each([
    ['null', 'null'],
    ['object', '{}'],
    ['string', '"decks"'],
    ['number', '42'],
    ['boolean', 'true'],
    ['array of primitives', '["deck"]'],
    ['nested arrays', '[[]]'],
  ])('rejects non-deck-array payload: %s', (_name, raw) => {
    expect(parseDecks(raw)).toEqual([]);
  });

  it.each<[string, Record<string, unknown>]>([
    ['missing id', { name: 'Travel', createdAt: '2026-01-02T03:04:05.000Z', words: [] }],
    ['non-string id', { id: 1, name: 'Travel', createdAt: '2026-01-02T03:04:05.000Z', words: [] }],
    ['missing name', { id: 'd1', createdAt: '2026-01-02T03:04:05.000Z', words: [] }],
    ['non-string name', { id: 'd1', name: null, createdAt: '2026-01-02T03:04:05.000Z', words: [] }],
    ['missing createdAt', { id: 'd1', name: 'Travel', words: [] }],
    ['non-string createdAt', { id: 'd1', name: 'Travel', createdAt: 123, words: [] }],
    ['missing words', { id: 'd1', name: 'Travel', createdAt: '2026-01-02T03:04:05.000Z' }],
    [
      'non-array words',
      { id: 'd1', name: 'Travel', createdAt: '2026-01-02T03:04:05.000Z', words: {} },
    ],
    ['non-string source', { ...validDeckRecord, source: 123 }],
    ['null source', { ...validDeckRecord, source: null }],
  ])('rejects deck with %s', (_name, badDeck) => {
    expect(parseDecks(JSON.stringify([badDeck]))).toEqual([]);
  });

  it.each<[string, Record<string, unknown>]>([
    ['missing id', { front: 'a', back: 'b', level: null, lastSeen: null }],
    ['non-string id', { id: 1, front: 'a', back: 'b', level: null, lastSeen: null }],
    ['missing front', { id: 'w1', back: 'b', level: null, lastSeen: null }],
    ['non-string front', { id: 'w1', front: 1, back: 'b', level: null, lastSeen: null }],
    ['missing back', { id: 'w1', front: 'a', level: null, lastSeen: null }],
    ['non-string back', { id: 'w1', front: 'a', back: [], level: null, lastSeen: null }],
    ['missing level', { id: 'w1', front: 'a', back: 'b', lastSeen: null }],
    ['level 0', { id: 'w1', front: 'a', back: 'b', level: 0, lastSeen: null }],
    ['level 4', { id: 'w1', front: 'a', back: 'b', level: 4, lastSeen: null }],
    ['string level', { id: 'w1', front: 'a', back: 'b', level: '3', lastSeen: null }],
    ['missing lastSeen', { id: 'w1', front: 'a', back: 'b', level: null }],
    ['non-string lastSeen', { id: 'w1', front: 'a', back: 'b', level: null, lastSeen: 123 }],
    ['non-boolean hidden', { id: 'w1', front: 'a', back: 'b', level: null, lastSeen: null, hidden: 'yes' }],
    ['non-string frontLanguage', { id: 'w1', front: 'a', back: 'b', level: null, lastSeen: null, frontLanguage: 1 }],
    ['non-string backLanguage', { id: 'w1', front: 'a', back: 'b', level: null, lastSeen: null, backLanguage: [] }],
  ])('rejects word with %s', (_name, badWord) => {
    const badDeck = { ...validDeckRecord, words: [badWord] };
    expect(parseDecks(JSON.stringify([badDeck]))).toEqual([]);
  });

  it('rejects the whole payload when one entry is malformed', () => {
    const payload = [validDeck, { id: 'd2', name: 'Broken' }];
    expect(parseDecks(JSON.stringify(payload))).toEqual([]);
  });

  it('rejects the whole payload when one word is malformed', () => {
    const payload = [deck({ words: [word(), { id: 'w2' } as unknown as Word] })];
    expect(parseDecks(JSON.stringify(payload))).toEqual([]);
  });
});

describe('loadDecks', () => {
  it('returns an empty library when the key is missing', () => {
    expect(loadDecks(memoryStorage())).toEqual([]);
  });

  it('loads stored valid decks', () => {
    const decks = [validDeck];
    const storage = memoryStorage(JSON.stringify(decks));
    expect(loadDecks(storage)).toEqual(decks);
  });

  it('returns an empty library for malformed JSON in storage', () => {
    expect(loadDecks(memoryStorage('{bad'))).toEqual([]);
  });

  it('returns an empty library when the payload has the wrong shape', () => {
    expect(loadDecks(memoryStorage('{"decks":[]}'))).toEqual([]);
  });

  it('returns an empty library when reading storage throws', () => {
    const storage: StorageLike = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => undefined,
    };
    expect(loadDecks(storage)).toEqual([]);
  });

  it('does not rewrite storage when the payload is rejected', () => {
    const storage = memoryStorage('{"decks":[]}');
    loadDecks(storage);
    expect(storage.data.get(STORAGE_KEY)).toBe('{"decks":[]}');
  });
});

describe('saveDecks', () => {
  it('writes decks to the storage key as JSON', () => {
    const storage = memoryStorage();
    const decks = [
      validDeck,
      deck({ id: 'd2', source: 'https://docs.google.com/spreadsheets/d/abc' }),
    ];
    expect(saveDecks(storage, decks)).toBe(true);
    expect([...storage.data.keys()]).toEqual([STORAGE_KEY]);
    expect(storage.data.get(STORAGE_KEY)).toBe(JSON.stringify(decks));
  });

  it('round-trips valid decks through save and load', () => {
    const storage = memoryStorage();
    const decks = [validDeck];
    saveDecks(storage, decks);
    expect(loadDecks(storage)).toEqual(decks);
  });

  it('saves an empty library', () => {
    const storage = memoryStorage();
    saveDecks(storage, []);
    expect(storage.data.get(STORAGE_KEY)).toBe('[]');
  });

  it('returns false without throwing when setItem throws', () => {
    const storage: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(() => saveDecks(storage, [validDeck])).not.toThrow();
    expect(saveDecks(storage, [validDeck])).toBe(false);
  });

  it('leaves previously stored data untouched when setItem throws', () => {
    const storage = memoryStorage(validDeckJson);
    const failing: StorageLike = {
      getItem: storage.getItem,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(saveDecks(failing, [])).toBe(false);
    expect(storage.data.get(STORAGE_KEY)).toBe(validDeckJson);
  });
});

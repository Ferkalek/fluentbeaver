import type { Deck, Word } from './types';

type WordTextUpdates = Pick<Word, 'front' | 'back'>;

export function updateWordInDeck(
  decks: Deck[],
  deckId: string,
  wordId: string,
  updates: WordTextUpdates,
): Deck[] {
  return decks.map(deck =>
    deck.id === deckId
      ? {
          ...deck,
          words: deck.words.map(word => (word.id === wordId ? { ...word, ...updates } : word)),
        }
      : deck,
  );
}

export function moveWordToDeck(
  decks: Deck[],
  sourceDeckId: string,
  targetDeckId: string,
  wordId: string,
  updates: WordTextUpdates,
): Deck[] {
  if (sourceDeckId === targetDeckId) {
    return updateWordInDeck(decks, sourceDeckId, wordId, updates);
  }

  const sourceDeck = decks.find(deck => deck.id === sourceDeckId);
  const word = sourceDeck?.words.find(item => item.id === wordId);
  if (!sourceDeck || !word || !decks.some(deck => deck.id === targetDeckId)) return decks;

  const movedWord = { ...word, ...updates };

  return decks.map(deck => {
    if (deck.id === sourceDeckId) {
      return { ...deck, words: deck.words.filter(item => item.id !== wordId) };
    }
    if (deck.id === targetDeckId) {
      return { ...deck, words: [...deck.words, movedWord] };
    }
    return deck;
  });
}

export function moveWordToNewDeck(
  decks: Deck[],
  sourceDeckId: string,
  wordId: string,
  updates: WordTextUpdates,
  newDeck: Pick<Deck, 'id' | 'name' | 'createdAt'>,
): Deck[] {
  const sourceDeck = decks.find(deck => deck.id === sourceDeckId);
  const word = sourceDeck?.words.find(item => item.id === wordId);
  if (!sourceDeck || !word) return decks;

  const movedWord = { ...word, ...updates };

  return [
    { ...newDeck, words: [movedWord] },
    ...decks.map(deck =>
      deck.id === sourceDeckId
        ? { ...deck, words: deck.words.filter(item => item.id !== wordId) }
        : deck,
    ),
  ];
}

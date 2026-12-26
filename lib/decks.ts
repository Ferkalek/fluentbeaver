import { detectLanguagePair, normalizeDetectedLanguage } from './language-detection';
import type { Deck, Word } from './types';

type WordTextUpdates = Pick<Word, 'front' | 'back'> &
  Partial<Pick<Word, 'frontLanguage' | 'backLanguage'>>;

export function clearDeckLanguages(deck: Deck): Deck {
  if (deck.frontLanguage === undefined && deck.backLanguage === undefined) return deck;
  const next = { ...deck };
  delete next.frontLanguage;
  delete next.backLanguage;
  return next;
}

export function fillMissingDeckLanguages(
  deck: Deck,
  preferred: readonly string[] = [],
): Deck {
  if (deck.frontLanguage && deck.backLanguage) return deck;

  const detected = detectLanguagePair(
    deck.words.map((word) => word.front),
    deck.words.map((word) => word.back),
    preferred,
  );
  const frontLanguage =
    deck.frontLanguage ?? normalizeDetectedLanguage(detected.front) ?? undefined;
  const backLanguage =
    deck.backLanguage ?? normalizeDetectedLanguage(detected.back) ?? undefined;

  if (frontLanguage === deck.frontLanguage && backLanguage === deck.backLanguage) return deck;

  const next = { ...deck };
  if (frontLanguage) next.frontLanguage = frontLanguage;
  else delete next.frontLanguage;
  if (backLanguage) next.backLanguage = backLanguage;
  else delete next.backLanguage;
  return next;
}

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
      const words = deck.words.filter(item => item.id !== wordId);
      const next = { ...deck, words };
      return words.length === 0 ? clearDeckLanguages(next) : next;
    }
    if (deck.id === targetDeckId) {
      return { ...deck, words: [...deck.words, movedWord] };
    }
    return deck;
  });
}

export function removeWordFromDeck(decks: Deck[], deckId: string, wordId: string): Deck[] {
  return decks.map(deck => {
    if (deck.id !== deckId) return deck;
    const words = deck.words.filter(item => item.id !== wordId);
    if (words.length === deck.words.length) return deck;
    const next = { ...deck, words };
    return words.length === 0 ? clearDeckLanguages(next) : next;
  });
}

export function reorderDecks(
  decks: Deck[],
  orderedVisibleDeckIds: readonly string[],
): Deck[] {
  if (orderedVisibleDeckIds.length === 0) return decks;

  const byId = new Map(decks.map(deck => [deck.id, deck]));
  const visibleIds = new Set<string>();

  for (const id of orderedVisibleDeckIds) {
    if (!byId.has(id) || visibleIds.has(id)) return decks;
    visibleIds.add(id);
  }

  let visibleIndex = 0;
  let changed = false;
  const reordered = decks.map(deck => {
    if (!visibleIds.has(deck.id)) return deck;

    const nextDeck = byId.get(orderedVisibleDeckIds[visibleIndex++]);
    if (!nextDeck) return deck;
    if (nextDeck.id !== deck.id) changed = true;
    return nextDeck;
  });

  return changed ? reordered : decks;
}

export function reorderDeckWords(
  decks: Deck[],
  deckId: string,
  orderedWordIds: readonly string[],
): Deck[] {
  return decks.map(deck => {
    if (deck.id !== deckId) return deck;
    if (orderedWordIds.length !== deck.words.length) return deck;

    const byId = new Map(deck.words.map(word => [word.id, word]));
    const seen = new Set<string>();
    const words: Word[] = [];

    for (const id of orderedWordIds) {
      const word = byId.get(id);
      if (!word || seen.has(id)) return deck;
      seen.add(id);
      words.push(word);
    }

    const unchanged = deck.words.every((word, index) => word.id === orderedWordIds[index]);
    return unchanged ? deck : { ...deck, words };
  });
}

export function updateDeckLanguages(
  decks: Deck[],
  deckId: string,
  frontLanguage: string | null,
  backLanguage: string | null,
): Deck[] {
  return decks.map(deck => {
    if (deck.id !== deckId) return deck;
    const next = { ...deck };
    if (frontLanguage) next.frontLanguage = frontLanguage;
    else delete next.frontLanguage;
    if (backLanguage) next.backLanguage = backLanguage;
    else delete next.backLanguage;
    return next;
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
    ...decks.map(deck => {
      if (deck.id !== sourceDeckId) return deck;
      const words = deck.words.filter(item => item.id !== wordId);
      const next = { ...deck, words };
      return words.length === 0 ? clearDeckLanguages(next) : next;
    }),
  ];
}

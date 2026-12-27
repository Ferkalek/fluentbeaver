import type { Word } from './types';

export type WordStatus = 'new' | 'seen' | 'again' | 'inProgress' | 'learned';

export type WordSortColumn = 'word' | 'translation' | 'status';
export type WordSortDirection = 'ascending' | 'descending';

export type WordSortDescriptor = {
  column: WordSortColumn;
  direction: WordSortDirection;
};

const STATUS_ORDER: Record<WordStatus, number> = {
  new: 0,
  seen: 0,
  again: 1,
  inProgress: 2,
  learned: 3,
};

export function getWordStatus(word: Pick<Word, 'level' | 'lastSeen'>): WordStatus {
  if (word.level === 1) return 'again';
  if (word.level === 2) return 'inProgress';
  if (word.level === 3) return 'learned';
  return word.lastSeen ? 'seen' : 'new';
}

export function applyWordStatus(word: Word, status: WordStatus, now: number): Word {
  if (getWordStatus(word) === status) return word;

  if (status === 'new') return { ...word, level: null, lastSeen: null };

  const lastSeen = new Date(now).toISOString();
  if (status === 'seen') return { ...word, level: null, lastSeen };
  if (status === 'again') return { ...word, level: 1, lastSeen };
  // A manually selected "in progress" word should be available in the trainer
  // immediately instead of waiting for the level-2 review interval.
  if (status === 'inProgress') return { ...word, level: 2, lastSeen: null };
  return { ...word, level: 3, lastSeen };
}

export function setWordStatus(
  words: Word[],
  wordId: string,
  status: WordStatus,
  now: number,
): Word[] {
  return words.map((word) => (word.id === wordId ? applyWordStatus(word, status, now) : word));
}

export function parseWordSortColumn(value: unknown): WordSortColumn | null {
  if (value === 'word' || value === 'translation' || value === 'status') return value;
  return null;
}

function normalizeText(value: string, locale?: string): string {
  return (locale ? value.toLocaleLowerCase(locale) : value.toLowerCase()).trim();
}

export function filterWords(words: Word[], query: string, locale?: string): Word[] {
  const normalized = normalizeText(query, locale);
  if (!normalized) return words;
  return words.filter(
    (word) =>
      normalizeText(word.front, locale).includes(normalized) ||
      normalizeText(word.back, locale).includes(normalized),
  );
}

export function sortWords(
  words: Word[],
  descriptor: WordSortDescriptor,
  locale?: string,
): Word[] {
  const direction = descriptor.direction === 'descending' ? -1 : 1;
  const compareText = (left: string, right: string) =>
    left.localeCompare(right, locale, { sensitivity: 'base', numeric: true });

  return [...words].sort((left, right) => {
    let result = 0;

    if (descriptor.column === 'word') {
      result = compareText(left.front, right.front);
    } else if (descriptor.column === 'translation') {
      result = compareText(left.back, right.back);
    } else {
      result = STATUS_ORDER[getWordStatus(left)] - STATUS_ORDER[getWordStatus(right)];
      if (result === 0) result = compareText(left.front, right.front);
    }

    return result * direction;
  });
}

/**
 * Places the visible words into their new order while keeping the positions of
 * words that are currently hidden by filtering or search untouched.
 */
export function reorderWordIds(allWords: Word[], orderedVisibleIds: string[]): string[] {
  const visibleIds = new Set(orderedVisibleIds);
  if (visibleIds.size !== orderedVisibleIds.length) return allWords.map((word) => word.id);

  const visibleCount = allWords.reduce(
    (count, word) => count + (visibleIds.has(word.id) ? 1 : 0),
    0,
  );
  if (visibleCount !== orderedVisibleIds.length) return allWords.map((word) => word.id);

  let nextVisibleIndex = 0;
  return allWords.map((word) =>
    visibleIds.has(word.id) ? orderedVisibleIds[nextVisibleIndex++] : word.id,
  );
}

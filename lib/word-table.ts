import { DAY_MS, REVIEW_WAIT_DAYS } from './constants';
import type { Word } from './types';

export type WordStatus = 'new' | 'seen' | 'again' | 'inProgress' | 'learned';

export type WordSortColumn = 'word' | 'translation' | 'status' | 'repeat';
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

export function getReviewWaitDays(level: Word['level']): number {
  return level ? REVIEW_WAIT_DAYS[level] : 0;
}

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;

export function getWordDueAt(word: Pick<Word, 'level' | 'lastSeen'>): number | null {
  if (!word.lastSeen) return null;
  return new Date(word.lastSeen).getTime() + getReviewWaitDays(word.level) * DAY_MS;
}

export function isWordDue(word: Word, now: number): boolean {
  const dueAt = getWordDueAt(word);
  return dueAt === null || now >= dueAt;
}

export type WordRepeatStatus = 'now' | 'later';

export function getWordRepeatStatus(word: Word, now: number): WordRepeatStatus {
  return isWordDue(word, now) ? 'now' : 'later';
}

const relativeTimeFormatters = new Map<string, Intl.RelativeTimeFormat>();

function getRelativeTimeFormatter(locale: string): Intl.RelativeTimeFormat {
  let formatter = relativeTimeFormatters.get(locale);
  if (!formatter) {
    formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'always' });
    relativeTimeFormatters.set(locale, formatter);
  }
  return formatter;
}

export function formatRelativeDueTime(dueAt: number, now: number, locale: string): string {
  const remaining = Math.max(1, dueAt - now);
  let value: number;
  let unit: Intl.RelativeTimeFormatUnit;

  if (remaining < HOUR_MS) {
    const minutes = Math.max(1, Math.ceil(remaining / MINUTE_MS));
    if (minutes >= 60) {
      value = 1;
      unit = 'hour';
    } else {
      value = minutes;
      unit = 'minute';
    }
  } else if (remaining < DAY_MS) {
    value = Math.max(1, Math.floor(remaining / HOUR_MS));
    unit = 'hour';
  } else {
    value = Math.max(1, Math.floor(remaining / DAY_MS));
    unit = 'day';
  }

  const formatted = getRelativeTimeFormatter(locale).format(value, unit);
  return formatted.charAt(0).toLocaleUpperCase(locale) + formatted.slice(1);
}

export function formatDueDateTime(dueAt: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(dueAt));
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
  if (value === 'word' || value === 'translation' || value === 'status' || value === 'repeat') {
    return value;
  }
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
  now = Date.now(),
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
    } else if (descriptor.column === 'repeat') {
      const leftOrder = getWordRepeatStatus(left, now) === 'now' ? 0 : 1;
      const rightOrder = getWordRepeatStatus(right, now) === 'now' ? 0 : 1;
      result = leftOrder - rightOrder;
      if (result === 0) result = compareText(left.front, right.front);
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

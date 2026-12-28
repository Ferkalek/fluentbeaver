import { describe, expect, it } from 'vitest';
import {
  applyWordStatus,
  filterWords,
  formatRelativeDueTime,
  getWordDueAt,
  getWordRepeatStatus,
  getWordStatus,
  isWordDue,
  parseWordSortColumn,
  reorderWordIds,
  setWordStatus,
  sortWords,
} from '../word-table';
import type { Word } from '../types';

function word(id: string, overrides: Partial<Word> = {}): Word {
  return {
    id,
    front: id,
    back: `back-${id}`,
    level: null,
    lastSeen: null,
    ...overrides,
  };
}

describe('getWordStatus', () => {
  it('maps review levels and history to statuses', () => {
    expect(getWordStatus(word('a'))).toBe('new');
    expect(getWordStatus(word('a', { lastSeen: '2026-01-01T00:00:00.000Z' }))).toBe('seen');
    expect(getWordStatus(word('a', { level: 1 }))).toBe('again');
    expect(getWordStatus(word('a', { level: 2 }))).toBe('inProgress');
    expect(getWordStatus(word('a', { level: 3 }))).toBe('learned');
  });
});

describe('setWordStatus', () => {
  const now = Date.UTC(2026, 5, 15, 12, 0, 0);
  const iso = new Date(now).toISOString();

  it('maps every status to the matching level and review date', () => {
    const source = word('a');

    expect(applyWordStatus(source, 'new', now)).toEqual({ ...source, level: null, lastSeen: null });
    expect(applyWordStatus(source, 'seen', now)).toEqual({ ...source, level: null, lastSeen: iso });
    expect(applyWordStatus(source, 'again', now)).toEqual({ ...source, level: 1, lastSeen: iso });
    expect(applyWordStatus(source, 'inProgress', now)).toEqual({
      ...source,
      level: 2,
      lastSeen: null,
    });
    expect(applyWordStatus(source, 'learned', now)).toEqual({
      ...source,
      level: 3,
      lastSeen: iso,
    });
  });

  it('clears progress when changed back to new', () => {
    const learned = word('a', { level: 3, lastSeen: '2026-01-01T00:00:00.000Z', hidden: true });
    expect(applyWordStatus(learned, 'new', now)).toEqual({
      ...learned,
      level: null,
      lastSeen: null,
    });
  });

  it('keeps the same word when the status is unchanged', () => {
    const learned = word('a', { level: 3, lastSeen: '2026-01-01T00:00:00.000Z' });
    expect(applyWordStatus(learned, 'learned', now)).toBe(learned);
  });

  it('changes only the target word', () => {
    const words = [word('a'), word('b')];
    const result = setWordStatus(words, 'b', 'learned', now);

    expect(result[0]).toBe(words[0]);
    expect(result[1]).toEqual({ ...words[1], level: 3, lastSeen: iso });
  });
});

describe('parseWordSortColumn', () => {
  it('accepts only table column ids', () => {
    expect(parseWordSortColumn('word')).toBe('word');
    expect(parseWordSortColumn('translation')).toBe('translation');
    expect(parseWordSortColumn('status')).toBe('status');
    expect(parseWordSortColumn('repeat')).toBe('repeat');
    expect(parseWordSortColumn('actions')).toBeNull();
    expect(parseWordSortColumn(1)).toBeNull();
  });
});

describe('filterWords', () => {
  const words = [
    word('w1', { front: 'Apple', back: 'Яблуко' }),
    word('w2', { front: 'Book', back: 'Книга' }),
    word('w3', { front: 'Tree', back: 'Дерево' }),
  ];

  it('matches word or translation case-insensitively', () => {
    expect(filterWords(words, 'APP').map((item) => item.id)).toEqual(['w1']);
    expect(filterWords(words, 'книг').map((item) => item.id)).toEqual(['w2']);
    expect(filterWords(words, '  tree ').map((item) => item.id)).toEqual(['w3']);
  });

  it('returns all words for a blank query', () => {
    expect(filterWords(words, '   ')).toBe(words);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterWords(words, 'missing')).toEqual([]);
  });
});

describe('sortWords', () => {
  const words = [
    word('a', { front: 'banana', back: 'яблуко', level: 3 }),
    word('b', { front: 'apple', back: 'груша', level: 1 }),
    word('c', { front: 'cherry', back: 'абрикос' }),
  ];

  it('sorts first two columns alphabetically in both directions', () => {
    expect(
      sortWords(words, { column: 'word', direction: 'ascending' }, 'en').map((item) => item.id),
    ).toEqual(['b', 'a', 'c']);
    expect(
      sortWords(words, { column: 'word', direction: 'descending' }, 'en').map((item) => item.id),
    ).toEqual(['c', 'a', 'b']);
    expect(
      sortWords(words, { column: 'translation', direction: 'ascending' }, 'uk').map(
        (item) => item.id,
      ),
    ).toEqual(['c', 'b', 'a']);
  });

  it('sorts by status order and falls back to the word alphabetically', () => {
    expect(
      sortWords(words, { column: 'status', direction: 'ascending' }, 'en').map(
        (item) => item.id,
      ),
    ).toEqual(['c', 'b', 'a']);
    expect(
      sortWords(words, { column: 'status', direction: 'descending' }, 'en').map(
        (item) => item.id,
      ),
    ).toEqual(['a', 'b', 'c']);
  });
});

describe('word repeat status', () => {
  const now = Date.UTC(2026, 5, 15, 12, 0, 0);
  const iso = new Date(now).toISOString();

  it('shows Now for due words and Later for words still waiting', () => {
    expect(getWordRepeatStatus(word('new'), now)).toBe('now');
    expect(getWordRepeatStatus(word('again', { level: 1, lastSeen: iso }), now)).toBe('now');
    expect(getWordRepeatStatus(word('waiting', { level: 2, lastSeen: iso }), now)).toBe('later');
    expect(
      getWordRepeatStatus(
        word('learned-waiting', { level: 3, lastSeen: iso }),
        now,
      ),
    ).toBe('later');
    expect(
      getWordRepeatStatus(
        word('learned-due', { level: 3, lastSeen: new Date(now - 3 * 86400000).toISOString() }),
        now,
      ),
    ).toBe('now');
  });

  it('uses the same due rule as the trainer', () => {
    const waiting = word('waiting', { level: 2, lastSeen: iso });
    expect(isWordDue(waiting, now)).toBe(false);
    expect(getWordRepeatStatus(waiting, now)).toBe('later');
  });

  it('sorts repeat column with due words first', () => {
    const words = [
      word('later', { front: 'b', level: 2, lastSeen: iso }),
      word('now', { front: 'c', level: 1, lastSeen: iso }),
      word('another-later', { front: 'a', level: 3, lastSeen: iso }),
    ];
    expect(
      sortWords(words, { column: 'repeat', direction: 'ascending' }, 'en', now).map(
        (item) => item.id,
      ),
    ).toEqual(['now', 'another-later', 'later']);
  });
});

describe('word due time', () => {
  const now = Date.UTC(2026, 5, 15, 12, 0, 0);
  const iso = new Date(now).toISOString();

  it('calculates the exact due time from lastSeen and level', () => {
    expect(getWordDueAt(word('new'))).toBeNull();
    expect(getWordDueAt(word('again', { level: 1, lastSeen: iso }))).toBe(now);
    expect(getWordDueAt(word('progress', { level: 2, lastSeen: iso }))).toBe(now + 86400000);
    expect(getWordDueAt(word('learned', { level: 3, lastSeen: iso }))).toBe(now + 3 * 86400000);
  });

  it('formats a relative time for not-due words', () => {
    expect(formatRelativeDueTime(now + 30 * 60000, now, 'en-GB')).toBe('In 30 minutes');
    expect(formatRelativeDueTime(now + (4 * 60 + 20) * 60000, now, 'en-GB')).toBe('In 4 hours');
    expect(formatRelativeDueTime(now + 2 * 86400000, now, 'en-GB')).toBe('In 2 days');
    expect(formatRelativeDueTime(now + 30 * 1000, now, 'uk-UA')).toBe('Через 1 хвилину');
    expect(formatRelativeDueTime(now + 2 * 86400000, now, 'pl-PL')).toBe('Za 2 dni');
  });
});

describe('reorderWordIds', () => {
  const words = [word('w1'), word('w2'), word('w3'), word('w4')];

  it('reorders all words', () => {
    expect(reorderWordIds(words, ['w4', 'w2', 'w1', 'w3'])).toEqual(['w4', 'w2', 'w1', 'w3']);
  });

  it('reorders only visible words and keeps filtered positions', () => {
    expect(reorderWordIds(words, ['w3', 'w1'])).toEqual(['w3', 'w2', 'w1', 'w4']);
  });

  it('returns the original order for invalid input', () => {
    expect(reorderWordIds(words, ['w1', 'w1'])).toEqual(['w1', 'w2', 'w3', 'w4']);
    expect(reorderWordIds(words, ['w1', 'missing'])).toEqual(['w1', 'w2', 'w3', 'w4']);
  });
});

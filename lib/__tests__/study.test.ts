import { describe, expect, it } from 'vitest';
import {
  applyRating,
  getReviewWaitDays,
  isLearned,
  isWordDue,
  isWordHidden,
  markWordSeen,
  selectStudyQueue,
  setWordHidden,
  startStudy,
} from '../study';
import type { ReviewLevel, Word } from '../types';

const DAY_MS = 86400000;
const NOW = Date.UTC(2026, 5, 15, 12, 0, 0);

function word(id: string, overrides: Partial<Word> = {}): Word {
  return { id, front: `front-${id}`, back: `back-${id}`, level: null, lastSeen: null, ...overrides };
}

function at(offsetMs: number) {
  return new Date(NOW + offsetMs).toISOString();
}

describe('getReviewWaitDays', () => {
  it.each<[ReviewLevel | null, number]>([
    [3, 3],
    [2, 1],
    [1, 0],
    [null, 0],
  ])('returns the wait days for level %s', (level, days) => {
    expect(getReviewWaitDays(level)).toBe(days);
  });
});

describe('isLearned', () => {
  it.each<[ReviewLevel | null, boolean]>([
    [3, true],
    [2, false],
    [1, false],
    [null, false],
  ])('checks level %s', (level, expected) => {
    expect(isLearned(level)).toBe(expected);
  });
});

describe('selectStudyQueue', () => {
  it('returns all words for a fresh deck in original order', () => {
    const words = [word('a'), word('b'), word('c')];
    expect(selectStudyQueue(words, NOW)).toEqual(['a', 'b', 'c']);
  });

  it.each<[string, Partial<Word>, number]>([
    ['level 3 before 3 days', { level: 3, lastSeen: at(-3 * DAY_MS + 1) }, 0],
    ['level 3 exactly at 3 days', { level: 3, lastSeen: at(-3 * DAY_MS) }, 1],
    ['level 3 after 3 days', { level: 3, lastSeen: at(-4 * DAY_MS) }, 1],
    ['level 2 before 1 day', { level: 2, lastSeen: at(-DAY_MS + 1) }, 0],
    ['level 2 exactly at 1 day', { level: 2, lastSeen: at(-DAY_MS) }, 1],
    ['level 2 after 1 day', { level: 2, lastSeen: at(-2 * DAY_MS) }, 1],
    ['level 1 with no wait', { level: 1, lastSeen: at(0) }, 1],
    ['level 1 in the future is not due', { level: 1, lastSeen: at(1) }, 0],
    ['unknown level with no wait', { level: null, lastSeen: at(-1) }, 1],
    ['unknown level in the future is not due', { level: null, lastSeen: at(1) }, 0],
  ])('handles %s', (_name, overrides, dueCount) => {
    const words = [
      word('control', { level: 3, lastSeen: at(-DAY_MS) }),
      word('target', overrides),
    ];
    const expected = dueCount ? ['target'] : ['control', 'target'];
    expect(selectStudyQueue(words, NOW)).toEqual(expected);
  });

  it('filters out words that are not due while preserving order', () => {
    const words = [
      word('not-due-3', { level: 3, lastSeen: at(-2 * DAY_MS) }),
      word('due-fresh'),
      word('not-due-2', { level: 2, lastSeen: at(-DAY_MS + 1000) }),
      word('due-2', { level: 2, lastSeen: at(-DAY_MS) }),
      word('due-3', { level: 3, lastSeen: at(-3 * DAY_MS) }),
    ];
    expect(selectStudyQueue(words, NOW)).toEqual(['due-fresh', 'due-2', 'due-3']);
  });

  it('falls back to all words when none are due', () => {
    const words = [
      word('a', { level: 3, lastSeen: at(-DAY_MS) }),
      word('b', { level: 2, lastSeen: at(-1) }),
      word('c', { level: 1, lastSeen: at(1) }),
    ];
    expect(selectStudyQueue(words, NOW)).toEqual(['a', 'b', 'c']);
  });

  it('includes all due words', () => {
    const words = Array.from({ length: 25 }, (_, index) => word(`w${index}`));
    const queue = selectStudyQueue(words, NOW);
    expect(queue).toEqual(words.map(item => item.id));
  });

  it('includes all words in the fallback queue', () => {
    const words = Array.from({ length: 25 }, (_, index) =>
      word(`w${index}`, { level: 3, lastSeen: at(-DAY_MS) }));
    const queue = selectStudyQueue(words, NOW);
    expect(queue).toEqual(words.map(item => item.id));
  });

  it('excludes hidden words from due and fallback queues', () => {
    const words = [
      word('hidden-due', { hidden: true }),
      word('visible-due'),
      word('hidden-fallback', { hidden: true, level: 3, lastSeen: at(-DAY_MS) }),
      word('visible-fallback', { level: 3, lastSeen: at(-DAY_MS) }),
    ];
    expect(selectStudyQueue(words, NOW)).toEqual(['visible-due']);

    const noDue = words.map(item => ({ ...item, level: 3 as const, lastSeen: at(-DAY_MS) }));
    expect(selectStudyQueue(noDue, NOW)).toEqual(['visible-due', 'visible-fallback']);
  });

  it('returns no queue when every word is hidden', () => {
    const words = [word('a', { hidden: true }), word('b', { hidden: true })];
    expect(selectStudyQueue(words, NOW)).toEqual([]);
  });
});

describe('isWordDue', () => {
  it('treats unseen words as due and hidden words as never due', () => {
    expect(isWordDue(word('fresh'), NOW)).toBe(true);
    expect(isWordDue(word('progress', { level: 2 }), NOW)).toBe(true);
    expect(isWordDue(word('hidden', { hidden: true }), NOW)).toBe(false);
  });

  it('uses the review interval for seen words', () => {
    expect(isWordDue(word('learned', { level: 3, lastSeen: at(-3 * DAY_MS) }), NOW)).toBe(true);
    expect(isWordDue(word('learned', { level: 3, lastSeen: at(-3 * DAY_MS + 1) }), NOW)).toBe(false);
    expect(isWordDue(word('progress', { level: 2, lastSeen: at(-DAY_MS) }), NOW)).toBe(true);
    expect(isWordDue(word('again', { level: 1, lastSeen: at(0) }), NOW)).toBe(true);
  });
});

describe('hidden words', () => {
  it('detects the hidden flag', () => {
    expect(isWordHidden(word('visible'))).toBe(false);
    expect(isWordHidden(word('hidden', { hidden: true }))).toBe(true);
  });

  it('sets and clears hidden without touching other words', () => {
    const words = [word('first'), word('second')];

    const hidden = setWordHidden(words, 'first', true);
    expect(hidden[0]).toEqual({ ...words[0], hidden: true });
    expect(hidden[1]).toBe(words[1]);

    const visible = setWordHidden(hidden, 'first', false);
    expect(visible[0]).toEqual({ ...words[0], hidden: false });
    expect(visible[1]).toBe(hidden[1]);
  });
});

describe('startStudy', () => {
  it('queues due words without changing any word', () => {
    const words = [
      word('skipped', { level: 3, lastSeen: at(-DAY_MS) }),
      word('first'),
      word('second'),
    ];
    const snapshot = structuredClone(words);
    const result = startStudy(words, NOW);

    expect(result.queue).toEqual(['first', 'second']);
    expect(result.words).toBe(words);
    expect(words).toEqual(snapshot);
  });

  it('falls back to all words without changing them', () => {
    const words = [
      word('a', { level: 3, lastSeen: at(-DAY_MS) }),
      word('b', { level: 2, lastSeen: at(-1) }),
    ];
    const result = startStudy(words, NOW);
    expect(result.queue).toEqual(['a', 'b']);
    expect(result.words).toBe(words);
  });

  it('copes with an empty word list', () => {
    expect(startStudy([], NOW)).toEqual({ queue: [], words: [] });
  });
});

describe('markWordSeen', () => {
  it('sets lastSeen for an unseen word without changing its level', () => {
    const words = [word('first'), word('second')];
    const result = markWordSeen(words, 'first', NOW);

    expect(result[0]).toEqual({ ...words[0], lastSeen: new Date(NOW).toISOString() });
    expect(result[0]?.level).toBeNull();
    expect(result[1]).toBe(words[1]);
  });

  it('does not overwrite lastSeen for an already seen word', () => {
    const seen = word('seen', { level: 2, lastSeen: at(-DAY_MS) });
    const result = markWordSeen([seen], 'seen', NOW);
    expect(result[0]).toBe(seen);
  });

  it('returns the same words for a missing id', () => {
    const words = [word('first')];
    expect(markWordSeen(words, undefined, NOW)).toBe(words);
    expect(markWordSeen(words, 'missing', NOW)[0]).toBe(words[0]);
  });
});

describe('applyRating', () => {
  it('rates only the current word without changing the next word', () => {
    const words = [word('first'), word('second'), word('third')];
    const snapshot = structuredClone(words);
    const result = applyRating(words, 'first', 2, NOW);

    expect(result).toEqual([
      { ...snapshot[0], level: 2, lastSeen: new Date(NOW).toISOString() },
      snapshot[1],
      snapshot[2],
    ]);
    expect(result[1]).toBe(words[1]);
    expect(result[2]).toBe(words[2]);
    expect(words).toEqual(snapshot);
  });

  it('rates a middle word without changing its neighbours', () => {
    const words = [word('first'), word('second'), word('third')];
    const result = applyRating(words, 'second', 3, NOW);

    expect(result[0]).toBe(words[0]);
    expect(result[1]).toEqual({ ...words[1], level: 3, lastSeen: new Date(NOW).toISOString() });
    expect(result[2]).toBe(words[2]);
  });

  it('rates the last word without touching any other word', () => {
    const words = [word('first'), word('second', { level: 1, lastSeen: at(-DAY_MS) })];
    const result = applyRating(words, 'second', 1, NOW);

    expect(result[0]).toBe(words[0]);
    expect(result[1]).toEqual({ ...words[1], level: 1, lastSeen: new Date(NOW).toISOString() });
  });

  it('overwrites an existing level and timestamp for the rated word', () => {
    const words = [word('a', { level: 3, lastSeen: at(-5 * DAY_MS) })];
    const result = applyRating(words, 'a', 1, NOW);
    expect(result[0]).toEqual({ ...words[0], level: 1, lastSeen: new Date(NOW).toISOString() });
  });

  it('leaves words unchanged for an unknown current id', () => {
    const words = [word('a'), word('b')];
    const result = applyRating(words, 'missing', 3, NOW);
    expect(result).toEqual(words);
    expect(result[0]).toBe(words[0]);
    expect(result[1]).toBe(words[1]);
  });
});

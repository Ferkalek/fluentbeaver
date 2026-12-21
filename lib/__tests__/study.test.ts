import { describe, expect, it } from 'vitest';
import { applyRating, getReviewWaitDays, isLearned, selectStudyQueue, startStudy } from '../study';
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

  it('caps the queue at the first 20 due words', () => {
    const words = Array.from({ length: 25 }, (_, index) => word(`w${index}`));
    const queue = selectStudyQueue(words, NOW);
    expect(queue).toHaveLength(20);
    expect(queue).toEqual(words.slice(0, 20).map(item => item.id));
  });

  it('caps the fallback queue at the first 20 words', () => {
    const words = Array.from({ length: 25 }, (_, index) =>
      word(`w${index}`, { level: 3, lastSeen: at(-DAY_MS) }));
    const queue = selectStudyQueue(words, NOW);
    expect(queue).toEqual(words.slice(0, 20).map(item => item.id));
  });
});

describe('startStudy', () => {
  it('queues due words and only updates the first queued word', () => {
    const words = [
      word('skipped', { level: 3, lastSeen: at(-DAY_MS) }),
      word('first'),
      word('second'),
    ];
    const snapshot = structuredClone(words);
    const result = startStudy(words, NOW);

    expect(result.queue).toEqual(['first', 'second']);
    expect(result.words).toEqual([
      snapshot[0],
      { ...snapshot[1], lastSeen: new Date(NOW).toISOString() },
      snapshot[2],
    ]);
    expect(result.words[0]).toBe(words[0]);
    expect(result.words[2]).toBe(words[2]);
    expect(words).toEqual(snapshot);
  });

  it('updates the first word when falling back to all words', () => {
    const words = [
      word('a', { level: 3, lastSeen: at(-DAY_MS) }),
      word('b', { level: 2, lastSeen: at(-1) }),
    ];
    const result = startStudy(words, NOW);
    expect(result.queue).toEqual(['a', 'b']);
    expect(result.words[0]?.lastSeen).toBe(new Date(NOW).toISOString());
    expect(result.words[1]).toBe(words[1]);
  });

  it('copes with an empty word list', () => {
    expect(startStudy([], NOW)).toEqual({ queue: [], words: [] });
  });
});

describe('applyRating', () => {
  it('rates the first word and marks the next queued word as seen', () => {
    const words = [word('first'), word('second'), word('third')];
    const snapshot = structuredClone(words);
    const result = applyRating(words, 'first', 'second', 2, NOW);

    expect(result).toEqual([
      { ...snapshot[0], level: 2, lastSeen: new Date(NOW).toISOString() },
      { ...snapshot[1], lastSeen: new Date(NOW).toISOString() },
      snapshot[2],
    ]);
    expect(result[2]).toBe(words[2]);
    expect(words).toEqual(snapshot);
  });

  it('rates a middle word and marks the next one', () => {
    const words = [word('first'), word('second'), word('third')];
    const result = applyRating(words, 'second', 'third', 3, NOW);

    expect(result[0]).toBe(words[0]);
    expect(result[1]).toEqual({ ...words[1], level: 3, lastSeen: new Date(NOW).toISOString() });
    expect(result[2]).toEqual({ ...words[2], lastSeen: new Date(NOW).toISOString() });
  });

  it('rates the last word without touching any other word', () => {
    const words = [word('first'), word('second', { level: 1, lastSeen: at(-DAY_MS) })];
    const result = applyRating(words, 'second', undefined, 1, NOW);

    expect(result[0]).toBe(words[0]);
    expect(result[1]).toEqual({ ...words[1], level: 1, lastSeen: new Date(NOW).toISOString() });
  });

  it('overwrites an existing level and timestamp for the rated word', () => {
    const words = [word('a', { level: 3, lastSeen: at(-5 * DAY_MS) })];
    const result = applyRating(words, 'a', null, 1, NOW);
    expect(result[0]).toEqual({ ...words[0], level: 1, lastSeen: new Date(NOW).toISOString() });
  });

  it('leaves words unchanged for unknown current and next ids', () => {
    const words = [word('a'), word('b')];
    const result = applyRating(words, 'missing', 'also-missing', 3, NOW);
    expect(result).toEqual(words);
    expect(result[0]).toBe(words[0]);
    expect(result[1]).toBe(words[1]);
  });

  it('updates only the next word when the current id is unknown', () => {
    const words = [word('a'), word('b')];
    const result = applyRating(words, 'missing', 'b', 3, NOW);
    expect(result[0]).toBe(words[0]);
    expect(result[1]).toEqual({ ...words[1], lastSeen: new Date(NOW).toISOString() });
  });
});

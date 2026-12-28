import { describe, expect, it } from 'vitest';
import type { Word } from '../types';
import { computeVocabularyStats, percentageOf } from '../statistics';
import { DAY_MS } from '../constants';

const NOW = new Date('2026-01-10T12:00:00.000Z').getTime();
const ago = (days: number) => new Date(NOW - days * DAY_MS).toISOString();

function word(id: string, patch: Partial<Word> = {}): Word {
  return {
    id,
    front: id,
    back: id,
    level: null,
    lastSeen: null,
    ...patch,
  };
}

describe('percentageOf', () => {
  it('rounds percentages and handles an empty deck', () => {
    expect(percentageOf(42, 100)).toBe(42);
    expect(percentageOf(1, 3)).toBe(33);
    expect(percentageOf(0, 0)).toBe(0);
  });
});

describe('computeVocabularyStats', () => {
  const words = [
    word('new'),
    word('seen', { lastSeen: ago(1) }),
    word('again', { level: 1, lastSeen: ago(1) }),
    word('progress-due', { level: 2, lastSeen: ago(2) }),
    word('progress-waiting', { level: 2, lastSeen: ago(0) }),
    word('learned-due', { level: 3, lastSeen: ago(3) }),
    word('learned-waiting', { level: 3, lastSeen: ago(1) }),
    word('hidden-learned', { level: 3, lastSeen: ago(3), hidden: true }),
  ];

  it('groups new and seen words into New and counts every status', () => {
    const stats = computeVocabularyStats(words, NOW);

    expect(stats.total).toBe(8);
    expect(stats.status).toEqual({ new: 2, again: 1, inProgress: 2, learned: 3 });
    expect(stats.learned).toBe(3);
    expect(stats.learnedPercent).toBe(38);
  });

  it('counts due and not-due words', () => {
    const stats = computeVocabularyStats(words, NOW);

    // new, seen, again, progress-due, learned-due, hidden-learned
    expect(stats.due).toBe(6);
    expect(stats.notDue).toBe(2);
  });

  it('counts visible and hidden words', () => {
    const stats = computeVocabularyStats(words, NOW);

    expect(stats.visible).toBe(7);
    expect(stats.hidden).toBe(1);
  });

  it('returns zeros for an empty list', () => {
    expect(computeVocabularyStats([], NOW)).toEqual({
      total: 0,
      learned: 0,
      learnedPercent: 0,
      status: { new: 0, again: 0, inProgress: 0, learned: 0 },
      statusPercent: { new: 0, again: 0, inProgress: 0, learned: 0 },
      due: 0,
      notDue: 0,
      visible: 0,
      hidden: 0,
    });
  });
});

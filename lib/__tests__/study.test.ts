import { describe, expect, it } from 'vitest';
import {
  DEFAULT_STUDY_MODE,
  DEFAULT_STUDY_SELECTION,
  EMPTY_STUDY_SESSION_STATS,
  STUDY_MODE_CONFIG,
  StudyFilter,
  StudyRating,
  applyRating,
  getReviewWaitDays,
  isLearned,
  isStudyMode,
  isWordDue,
  isWordHidden,
  markWordSeen,
  matchesStudyFilter,
  matchesStudySelection,
  recordStudyRating,
  selectStudyQueue,
  setWordHidden,
  shuffleIds,
  shuffleIdsDifferently,
  startStudy,
  type StudySelection,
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

function selection(overrides: Partial<StudySelection> = {}): StudySelection {
  return { ...DEFAULT_STUDY_SELECTION, ...overrides };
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

describe('study filters', () => {
  const words = [
    word('new'),
    word('seen', { lastSeen: at(-DAY_MS) }),
    word('again', { level: 1, lastSeen: at(-DAY_MS) }),
    word('progress-due', { level: 2, lastSeen: at(-DAY_MS) }),
    word('progress-not-due', { level: 2, lastSeen: at(-1) }),
    word('learned-due', { level: 3, lastSeen: at(-3 * DAY_MS) }),
    word('learned-not-due', { level: 3, lastSeen: at(-DAY_MS) }),
    word('hidden', { hidden: true }),
    word('hidden-learned', { level: 3, lastSeen: at(-3 * DAY_MS), hidden: true }),
  ];

  it('uses stack mode by default: new, seen, again and due in progress/learned', () => {
    expect(selectStudyQueue(words, NOW)).toEqual([
      'new',
      'seen',
      'again',
      'progress-due',
      'learned-due',
    ]);
  });

  it('excludes hidden cards from stack mode', () => {
    const onlyHidden = [word('hidden', { hidden: true }), word('visible')];
    expect(selectStudyQueue(onlyHidden, NOW)).toEqual(['visible']);
  });

  it('keeps deck order without automatic sorting', () => {
    const mixed = [
      word('learned-due-last', { level: 3, lastSeen: at(-3 * DAY_MS) }),
      word('new-first'),
      word('again', { level: 1, lastSeen: at(0) }),
    ];
    expect(selectStudyQueue(mixed, NOW)).toEqual([
      'learned-due-last',
      'new-first',
      'again',
    ]);
  });

  it('shows every card in All, including hidden and not-due learned', () => {
    expect(selectStudyQueue(words, NOW, selection({ filters: [StudyFilter.All] }))).toEqual(
      words.map((item) => item.id),
    );
  });

  it('shows only hidden cards in Hidden', () => {
    expect(selectStudyQueue(words, NOW, selection({ filters: [StudyFilter.Hidden] }))).toEqual([
      'hidden',
      'hidden-learned',
    ]);
  });

  it('shows all visible learned cards in Learned regardless of due date', () => {
    expect(selectStudyQueue(words, NOW, selection({ filters: [StudyFilter.Learned] }))).toEqual([
      'learned-due',
      'learned-not-due',
    ]);
  });

  it('shows all visible due in progress and due learned cards in Scheduled', () => {
    expect(selectStudyQueue(words, NOW, selection({ filters: [StudyFilter.Scheduled] }))).toEqual([
      'progress-due',
      'learned-due',
    ]);
  });

  it('shows all level 1 cards in Don\'t know', () => {
    expect(
      selectStudyQueue(
        [...words, word('again-future', { level: 1, lastSeen: at(DAY_MS) })],
        NOW,
        selection({ filters: [StudyFilter.Again] }),
      ),
    ).toEqual(['again', 'again-future']);
  });

  it('shows all visible level 2 cards in Not sure regardless of due date', () => {
    expect(selectStudyQueue(words, NOW, selection({ filters: [StudyFilter.InProgress] }))).toEqual([
      'progress-due',
      'progress-not-due',
    ]);
  });

  it('hides hidden in-progress cards unless Hidden filter is also selected', () => {
    const hiddenProgress = word('hidden-progress', {
      level: 2,
      lastSeen: at(-DAY_MS),
      hidden: true,
    });
    const allWords = [...words, hiddenProgress];

    expect(selectStudyQueue(allWords, NOW, selection({ filters: [StudyFilter.InProgress] }))).toEqual([
      'progress-due',
      'progress-not-due',
    ]);
    expect(
      selectStudyQueue(allWords, NOW, selection({ filters: [StudyFilter.InProgress, StudyFilter.Hidden] })),
    ).toContain('hidden-progress');
  });

  it('hides hidden cards in Scheduled and Don\'t know unless Hidden filter is also selected', () => {
    const hiddenAgain = word('hidden-again', {
      level: 1,
      lastSeen: at(-DAY_MS),
      hidden: true,
    });
    const hiddenProgressDue = word('hidden-progress-due', {
      level: 2,
      lastSeen: at(-DAY_MS),
      hidden: true,
    });
    const allWords = [...words, hiddenAgain, hiddenProgressDue];

    expect(selectStudyQueue(allWords, NOW, selection({ filters: [StudyFilter.Scheduled] }))).toEqual([
      'progress-due',
      'learned-due',
    ]);
    expect(selectStudyQueue(allWords, NOW, selection({ filters: [StudyFilter.Again] }))).toEqual([
      'again',
    ]);
    expect(
      selectStudyQueue(allWords, NOW, selection({ filters: [StudyFilter.Scheduled, StudyFilter.Hidden] })),
    ).toContain('hidden-progress-due');
    expect(
      selectStudyQueue(allWords, NOW, selection({ filters: [StudyFilter.Again, StudyFilter.Hidden] })),
    ).toContain('hidden-again');
  });

  it('shows visible new and seen cards in New', () => {
    expect(selectStudyQueue(words, NOW, selection({ filters: [StudyFilter.New] }))).toEqual([
      'new',
      'seen',
    ]);
  });

  it('shows visible not-due cards in Waiting', () => {
    expect(selectStudyQueue(words, NOW, selection({ filters: [StudyFilter.Waiting] }))).toEqual([
      'progress-not-due',
      'learned-not-due',
    ]);
  });

  it('shows the union of several selected filters', () => {
    expect(
      selectStudyQueue(words, NOW, selection({ filters: [StudyFilter.Learned, StudyFilter.InProgress] })),
    ).toEqual([
      'progress-due',
      'progress-not-due',
      'learned-due',
      'learned-not-due',
    ]);
    expect(
      selectStudyQueue(words, NOW, selection({ filters: [StudyFilter.Hidden, StudyFilter.Again] })),
    ).toEqual(['again', 'hidden', 'hidden-learned']);
  });

  it('returns an empty queue when nothing matches', () => {
    expect(selectStudyQueue([word(StudyFilter.New)], NOW, selection({ filters: [StudyFilter.Hidden] }))).toEqual([]);
  });

  it('matches a single word with the same rules', () => {
    expect(matchesStudySelection(word('new'), NOW)).toBe(true);
    expect(
      matchesStudySelection(word('learned-due', { level: 3, lastSeen: at(-3 * DAY_MS) }), NOW),
    ).toBe(true);
    expect(
      matchesStudySelection(word('learned-fresh', { level: 3, lastSeen: at(-DAY_MS) }), NOW),
    ).toBe(false);
    expect(
      matchesStudySelection(word('hidden', { hidden: true }), NOW),
    ).toBe(false);
    expect(
      matchesStudyFilter(
        word('learned-fresh', { level: 3, lastSeen: at(-DAY_MS) }),
        NOW,
        StudyFilter.Learned,
      ),
    ).toBe(true);
  });
});

describe('isWordDue', () => {
  it('treats unseen words as due regardless of hidden flag', () => {
    expect(isWordDue(word('fresh'), NOW)).toBe(true);
    expect(isWordDue(word('progress', { level: 2 }), NOW)).toBe(true);
    expect(isWordDue(word('hidden', { hidden: true }), NOW)).toBe(true);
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
  it('queues the default selection without changing the words', () => {
    const words = [
      word('learned-not-due', { level: 3, lastSeen: at(-DAY_MS) }),
      word('first'),
      word('second'),
    ];
    const snapshot = structuredClone(words);
    const result = startStudy(words, NOW);

    expect(result.queue).toEqual(['first', 'second']);
    expect(result.words).toBe(words);
    expect(words).toEqual(snapshot);
  });

  it('uses a supplied selection', () => {
    const words = [
      word('learned-not-due', { level: 3, lastSeen: at(-DAY_MS) }),
      word('first'),
    ];
    const result = startStudy(words, NOW, selection({ filters: [StudyFilter.Learned] }));
    expect(result.queue).toEqual(['learned-not-due']);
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

describe('study modes', () => {
  const words = [word('first'), word('second'), word('third')];

  it('defines mode configuration for direction and timer', () => {
    expect(DEFAULT_STUDY_MODE).toBe('normal');
    expect(STUDY_MODE_CONFIG.normal).toEqual({
      direction: 'frontToBack',
      timerSeconds: null,
    });
    expect(STUDY_MODE_CONFIG.reverse).toEqual({
      direction: 'backToFront',
      timerSeconds: null,
    });
    expect(STUDY_MODE_CONFIG.timed).toEqual({
      direction: 'frontToBack',
      timerSeconds: 3,
    });
  });

  it('accepts only known study modes', () => {
    expect(isStudyMode('normal')).toBe(true);
    expect(isStudyMode('reverse')).toBe(true);
    expect(isStudyMode('timed')).toBe(true);
    expect(isStudyMode('repeatMistakes')).toBe(false);
    expect(isStudyMode('shuffle')).toBe(false);
    expect(isStudyMode('unknown')).toBe(false);
    expect(isStudyMode(null)).toBe(false);
  });

  it('shuffles a copy of the ids without touching the source array', () => {
    const source = ['a', 'b', 'c'];
    expect(shuffleIds(source, () => 0.5)).toEqual(['a', 'c', 'b']);
    expect(source).toEqual(['a', 'b', 'c']);
  });

  it('guarantees a different order when there is more than one card', () => {
    expect(shuffleIdsDifferently(['a'], () => 0.5)).toEqual(['a']);
    expect(shuffleIdsDifferently(['a', 'b'], () => 0.999)).toEqual(['b', 'a']);
    expect(shuffleIdsDifferently(['a', 'b', 'c'], () => 0.5)).not.toEqual(['a', 'b', 'c']);
  });

  it('keeps the same selection queue for every mode', () => {
    expect(selectStudyQueue(words, NOW)).toEqual(['first', 'second', 'third']);
    expect(selectStudyQueue(words, NOW, selection({ filters: [StudyFilter.New] }))).toEqual([
      'first',
      'second',
      'third',
    ]);
  });
});

describe('recordStudyRating', () => {
  it('counts each rating and newly learned cards', () => {
    const start = EMPTY_STUDY_SESSION_STATS;
    const afterAgain = recordStudyRating(start, StudyRating.Again, false);
    const afterHard = recordStudyRating(afterAgain, StudyRating.Hard, false);
    const afterGood = recordStudyRating(afterHard, StudyRating.Good, false);
    const afterLearnedAgain = recordStudyRating(afterGood, StudyRating.Good, true);

    expect(start).toEqual(EMPTY_STUDY_SESSION_STATS);
    expect(afterLearnedAgain).toEqual({ again: 1, hard: 1, good: 2, learned: 1 });
  });
});

import type { ReviewLevel, Word } from './types';
import {
  LEARNED_LEVEL,
  STUDY_TIMER_SECONDS,
  StudyDirection,
  StudyFilter,
  StudyMode,
  StudyRating,
} from './constants';
import { getWordStatus, isWordDue, type WordStatus } from './word-table';

export { StudyDirection, StudyFilter, StudyMode, StudyRating };
export { getReviewWaitDays, isWordDue } from './word-table';

export type StudySessionStats = {
  again: number;
  hard: number;
  good: number;
  learned: number;
};

export const EMPTY_STUDY_SESSION_STATS: StudySessionStats = {
  again: 0,
  hard: 0,
  good: 0,
  learned: 0,
};

export function recordStudyRating(
  stats: StudySessionStats,
  rating: StudyRating,
  wasLearned: boolean,
): StudySessionStats {
  const next = { ...stats };

  if (rating === StudyRating.Again) next.again += 1;
  else if (rating === StudyRating.Hard) next.hard += 1;
  else {
    next.good += 1;
    if (!wasLearned) next.learned += 1;
  }

  return next;
}

type StudyModeConfig = {
  direction: StudyDirection;
  timerSeconds: number | null;
};

export const STUDY_MODE_CONFIG: Record<StudyMode, StudyModeConfig> = {
  [StudyMode.Normal]: { direction: StudyDirection.FrontToBack, timerSeconds: null },
  [StudyMode.Reverse]: { direction: StudyDirection.BackToFront, timerSeconds: null },
  [StudyMode.Timed]: { direction: StudyDirection.FrontToBack, timerSeconds: STUDY_TIMER_SECONDS },
};

export const DEFAULT_STUDY_MODE: StudyMode = StudyMode.Normal;

export type StudySelection = {
  filters: StudyFilter[];
};

// No filters selected means normal stack mode.
export const DEFAULT_STUDY_SELECTION: StudySelection = {
  filters: [],
};

function isOneOf<T>(values: readonly T[], value: unknown): value is T {
  return values.some((item) => item === value);
}

export function isStudyMode(value: unknown): value is StudyMode {
  return isOneOf(Object.values(StudyMode), value);
}

function updateWord(words: Word[], wordId: string, update: (word: Word) => Word): Word[] {
  return words.map((word) => (word.id === wordId ? update(word) : word));
}

function isReviewStatus(status: WordStatus): boolean {
  return status === 'inProgress' || status === 'learned';
}

export function getStudyModeConfig(mode: StudyMode): StudyModeConfig {
  return STUDY_MODE_CONFIG[mode];
}

export function isLearned(level: Word['level']): boolean {
  return level === LEARNED_LEVEL;
}

export function isWordHidden(word: Word): boolean {
  return word.hidden === true;
}

export function setWordHidden(words: Word[], wordId: string, hidden: boolean): Word[] {
  return updateWord(words, wordId, (word) => ({ ...word, hidden }));
}

export function matchesStudyFilter(word: Word, now: number, filter: StudyFilter): boolean {
  if (filter === StudyFilter.All) return true;
  if (filter === StudyFilter.Hidden) return isWordHidden(word);
  if (isWordHidden(word)) return false;

  const status = getWordStatus(word);

  if (filter === StudyFilter.New) return status === 'new' || status === 'seen';
  if (filter === StudyFilter.Learned) return status === 'learned';
  if (filter === StudyFilter.Again) return status === 'again';
  if (filter === StudyFilter.InProgress) return status === 'inProgress';
  if (!isReviewStatus(status)) return false;

  const due = isWordDue(word, now);
  return filter === StudyFilter.Scheduled ? due : !due;
}

function matchesStack(word: Word, now: number): boolean {
  if (isWordHidden(word)) return false;

  const status = getWordStatus(word);
  if (isReviewStatus(status)) return isWordDue(word, now);
  return true;
}

export function matchesStudySelection(
  word: Word,
  now: number,
  selection: StudySelection = DEFAULT_STUDY_SELECTION,
): boolean {
  if (!selection.filters.length) return matchesStack(word, now);
  return selection.filters.some((filter) => matchesStudyFilter(word, now, filter));
}

export function shuffleIds(
  ids: readonly string[],
  random: () => number = Math.random,
): string[] {
  const result = [...ids];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

export function shuffleIdsDifferently(
  ids: readonly string[],
  random: () => number = Math.random,
): string[] {
  if (ids.length < 2) return [...ids];

  const shuffled = shuffleIds(ids, random);
  if (shuffled.some((id, index) => id !== ids[index])) return shuffled;

  return [...ids.slice(1), ids[0]];
}

export function selectStudyQueue(
  words: Word[],
  now: number,
  selection: StudySelection = DEFAULT_STUDY_SELECTION,
): string[] {
  return words
    .filter(word => matchesStudySelection(word, now, selection))
    .map(word => word.id);
}

export function startStudy(
  words: Word[],
  now: number,
  selection: StudySelection = DEFAULT_STUDY_SELECTION,
): { queue: string[]; words: Word[] } {
  const queue = selectStudyQueue(words, now, selection);
  return { queue, words };
}

function nowIso(now: number): string {
  return new Date(now).toISOString();
}

export function markWordSeen(
  words: Word[],
  wordId: string | null | undefined,
  now: number,
): Word[] {
  if (!wordId) return words;
  const lastSeen = nowIso(now);
  return updateWord(words, wordId, (word) =>
    word.lastSeen === null ? { ...word, lastSeen } : word,
  );
}

export function applyRating(
  words: Word[],
  currentId: string | null | undefined,
  level: ReviewLevel,
  now: number,
): Word[] {
  if (!currentId) return [...words];
  const lastSeen = nowIso(now);
  return updateWord(words, currentId, (word) => ({ ...word, level, lastSeen }));
}

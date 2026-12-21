import type { ReviewLevel, Word } from './types';
import { DAY_MS, LEARNED_LEVEL, REVIEW_WAIT_DAYS, STUDY_QUEUE_LIMIT } from './constants';

export function getReviewWaitDays(level: Word['level']): number {
  return level ? REVIEW_WAIT_DAYS[level] : 0;
}

export function isLearned(level: Word['level']): boolean {
  return level === LEARNED_LEVEL;
}

export function selectStudyQueue(words: Word[], now: number): string[] {
  const due = words.filter(word => {
    if (!word.lastSeen) return true;
    return now - new Date(word.lastSeen).getTime() >= getReviewWaitDays(word.level) * DAY_MS;
  });
  return (due.length ? due : words).slice(0, STUDY_QUEUE_LIMIT).map(word => word.id);
}

export function startStudy(words: Word[], now: number): { queue: string[]; words: Word[] } {
  const queue = selectStudyQueue(words, now);
  const first = queue[0];
  const lastSeen = new Date(now).toISOString();
  return {
    queue,
    words: words.map(word => word.id === first ? { ...word, lastSeen } : word),
  };
}

export function applyRating(
  words: Word[],
  currentId: string | null | undefined,
  nextId: string | null | undefined,
  level: ReviewLevel,
  now: number,
): Word[] {
  const lastSeen = new Date(now).toISOString();
  return words.map(word => {
    if (word.id === currentId) return { ...word, level, lastSeen };
    if (nextId && word.id === nextId) return { ...word, lastSeen };
    return word;
  });
}

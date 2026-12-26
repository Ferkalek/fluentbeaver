import type { ReviewLevel, Word } from './types';
import { DAY_MS, LEARNED_LEVEL, REVIEW_WAIT_DAYS } from './constants';

export function getReviewWaitDays(level: Word['level']): number {
  return level ? REVIEW_WAIT_DAYS[level] : 0;
}

export function isLearned(level: Word['level']): boolean {
  return level === LEARNED_LEVEL;
}

export function isWordHidden(word: Word): boolean {
  return word.hidden === true;
}

export function isWordDue(word: Word, now: number): boolean {
  if (isWordHidden(word)) return false;
  if (!word.lastSeen) return true;
  return now - new Date(word.lastSeen).getTime() >= getReviewWaitDays(word.level) * DAY_MS;
}

export function setWordHidden(words: Word[], wordId: string, hidden: boolean): Word[] {
  return words.map(word => (word.id === wordId ? { ...word, hidden } : word));
}

export function selectStudyQueue(words: Word[], now: number): string[] {
  const visible = words.filter(word => !isWordHidden(word));
  const due = visible.filter(word => isWordDue(word, now));
  return (due.length ? due : visible).map(word => word.id);
}

export function startStudy(words: Word[], now: number): { queue: string[]; words: Word[] } {
  const queue = selectStudyQueue(words, now);
  return { queue, words };
}

export function markWordSeen(
  words: Word[],
  wordId: string | null | undefined,
  now: number,
): Word[] {
  if (!wordId) return words;
  const lastSeen = new Date(now).toISOString();
  return words.map(word =>
    word.id === wordId && word.lastSeen === null ? { ...word, lastSeen } : word,
  );
}

export function applyRating(
  words: Word[],
  currentId: string | null | undefined,
  level: ReviewLevel,
  now: number,
): Word[] {
  const lastSeen = new Date(now).toISOString();
  return words.map(word => {
    if (word.id === currentId) return { ...word, level, lastSeen };
    return word;
  });
}

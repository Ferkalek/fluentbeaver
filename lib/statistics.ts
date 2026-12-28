import type { Word } from './types';
import { getWordStatus, isWordDue } from './word-table';

export type LearningStatusKey = 'new' | 'again' | 'inProgress' | 'learned';

export type LearningStatusStats = Record<LearningStatusKey, number>;

export type VocabularyStats = {
  total: number;
  learned: number;
  learnedPercent: number;
  status: LearningStatusStats;
  statusPercent: LearningStatusStats;
  due: number;
  notDue: number;
  visible: number;
  hidden: number;
};

export const LEARNING_STATUS_KEYS: readonly LearningStatusKey[] = [
  'new',
  'again',
  'inProgress',
  'learned',
];

export function percentageOf(count: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((count / total) * 100);
}

export function computeVocabularyStats(
  words: readonly Word[],
  now: number,
): VocabularyStats {
  const total = words.length;
  const status: LearningStatusStats = {
    new: 0,
    again: 0,
    inProgress: 0,
    learned: 0,
  };

  let due = 0;
  let hidden = 0;

  for (const word of words) {
    const wordStatus = getWordStatus(word);

    if (wordStatus === 'new' || wordStatus === 'seen') status.new += 1;
    else status[wordStatus] += 1;

    if (isWordDue(word, now)) due += 1;
    if (word.hidden) hidden += 1;
  }

  const statusPercent: LearningStatusStats = {
    new: percentageOf(status.new, total),
    again: percentageOf(status.again, total),
    inProgress: percentageOf(status.inProgress, total),
    learned: percentageOf(status.learned, total),
  };

  return {
    total,
    learned: status.learned,
    learnedPercent: percentageOf(status.learned, total),
    status,
    statusPercent,
    due,
    notDue: total - due,
    visible: total - hidden,
    hidden,
  };
}

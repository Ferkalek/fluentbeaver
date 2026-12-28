import type { MessageKey } from '@/lib/i18n';
import type { LearningStatusKey } from '@/lib/statistics';
import type { IconName } from '@/shared/components/Icon/Icon';

export const learningStatusIcons: Record<LearningStatusKey, IconName> = {
  new: 'book',
  again: 'close',
  inProgress: 'help',
  learned: 'trainer',
};

export const learningStatusLabelKeys: Record<LearningStatusKey, MessageKey> = {
  new: 'stats.status.new',
  again: 'stats.status.again',
  inProgress: 'stats.status.inProgress',
  learned: 'stats.status.learned',
};

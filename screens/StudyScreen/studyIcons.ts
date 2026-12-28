import { StudyFilter, StudyMode } from '@/lib/constants';
import type { IconName } from '@/shared/components/Icon/Icon';

export const filterIcons: Record<StudyFilter, IconName> = {
  [StudyFilter.All]: 'cards',
  [StudyFilter.Hidden]: 'eyeOff',
  [StudyFilter.New]: 'book',
  [StudyFilter.Learned]: 'trainer',
  [StudyFilter.Scheduled]: 'calendarClock',
  [StudyFilter.Waiting]: 'timer',
  [StudyFilter.Again]: 'close',
  [StudyFilter.InProgress]: 'help',
};

export const modeIcons: Record<StudyMode, IconName> = {
  [StudyMode.Normal]: 'cards',
  [StudyMode.Reverse]: 'repeat',
  [StudyMode.Timed]: 'timer',
};

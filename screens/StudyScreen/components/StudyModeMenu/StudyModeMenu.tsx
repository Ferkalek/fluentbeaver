'use client';

import { type Selection } from 'react-aria-components';
import { Icon } from '@/shared/components/Icon/Icon';
import { StudyMode } from '@/lib/constants';
import { isStudyMode } from '@/lib/study';
import { useI18n } from '@/shared/i18n';
import {
  SelectionMenu,
  type SelectionMenuOption,
} from '@/shared/components/SelectionMenu/SelectionMenu';
import { modeIcons } from '../../studyIcons';
import styles from '../../StudyScreen.module.scss';

type StudyModeMenuProps = {
  mode: StudyMode;
  onChange: (mode: StudyMode) => void;
};

export function StudyModeMenu({ mode, onChange }: StudyModeMenuProps) {
  const { t } = useI18n();

  const options: SelectionMenuOption<StudyMode>[] = Object.values(StudyMode).map((item) => ({
    id: item,
    label: t(`study.mode.${item}`),
  }));

  function handleSelection(keys: Selection) {
    if (keys === 'all') return;

    const [selected] = keys;

    if (typeof selected === 'string' && isStudyMode(selected)) {
      onChange(selected);
    }
  }

  return (
    <SelectionMenu
      options={options}
      selectedKeys={new Set([mode])}
      onSelectionChange={handleSelection}
      selectionMode='single'
      ariaLabel={t('study.modeLabel')}
      triggerClassName={styles.modeTrigger}
      itemClassName={styles.modeItem}
      bordered
      trigger={
        <>
          <Icon name={modeIcons[mode]} size={16} />
          <span>{t(`study.mode.${mode}`)}</span>
          <Icon name='chevronDown' size={16} />
        </>
      }
      renderOption={(option, isSelected) => (
        <>
          <Icon name={modeIcons[option.id]} size={16} />
          <span>{option.label}</span>
          {isSelected && <Icon name='check' size={16} />}
        </>
      )}
    />
  );
}

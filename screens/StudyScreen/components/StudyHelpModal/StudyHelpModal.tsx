'use client';

import { useId } from 'react';
import { STUDY_TIMER_SECONDS, StudyFilter, StudyMode } from '@/lib/constants';
import type { MessageKey } from '@/lib/i18n';
import { useI18n } from '@/shared/i18n';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { Modal } from '@/shared/components/Modal/Modal';
import { FormActions } from '@/shared/components/form/FormActions/FormActions';
import { filterIcons, modeIcons } from '../../studyIcons';
import styles from './StudyHelpModal.module.scss';

type StudyHelpModalProps = {
  onClose: () => void;
};

const modeDescriptionKeys: Record<StudyMode, MessageKey> = {
  [StudyMode.Normal]: 'studyHelp.modeNormal',
  [StudyMode.Reverse]: 'studyHelp.modeReverse',
  [StudyMode.Timed]: 'studyHelp.modeTimed',
};

const filterDescriptionKeys: Record<StudyFilter, MessageKey> = {
  [StudyFilter.All]: 'studyHelp.filterAll',
  [StudyFilter.Hidden]: 'studyHelp.filterHidden',
  [StudyFilter.New]: 'studyHelp.filterNew',
  [StudyFilter.Learned]: 'studyHelp.filterLearned',
  [StudyFilter.Scheduled]: 'studyHelp.filterScheduled',
  [StudyFilter.Waiting]: 'studyHelp.filterWaiting',
  [StudyFilter.Again]: 'studyHelp.filterAgain',
  [StudyFilter.InProgress]: 'studyHelp.filterInProgress',
};

const modeItems = Object.values(StudyMode).map((mode) => ({
  mode,
  descriptionKey: modeDescriptionKeys[mode],
}));

const filterItems = Object.values(StudyFilter).map((filter) => ({
  filter,
  descriptionKey: filterDescriptionKeys[filter],
}));

export function StudyHelpModal({ onClose }: StudyHelpModalProps) {
  const titleId = useId();
  const { t } = useI18n();


  return (
    <Modal
      titleId={titleId}
      eyebrow={t('studyHelp.eyebrow')}
      title={t('studyHelp.title')}
      onClose={onClose}
    >
      <div className={styles.content}>
        <p className={styles.text}>{t('studyHelp.intro')}</p>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>{t('studyHelp.stackTitle')}</h3>
          <p className={styles.text}>{t('studyHelp.stackText')}</p>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>{t('studyHelp.modesTitle')}</h3>
          <p className={styles.text}>{t('studyHelp.modesIntro')}</p>
          <ul className={styles.filterList}>
            {modeItems.map(({ mode, descriptionKey }) => (
              <li key={mode} className={styles.filterItem}>
                <strong className={styles.filterName}>
                  <Icon name={modeIcons[mode]} size={15} />
                  <span>{t(`study.mode.${mode}`)}</span>
                </strong>
                <p className={styles.filterText}>
                  {t(descriptionKey, { seconds: STUDY_TIMER_SECONDS })}
                </p>
              </li>
            ))}
          </ul>
          <p className={styles.note}>{t('studyHelp.shuffleNote')}</p>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>{t('studyHelp.filtersTitle')}</h3>
          <p className={styles.text}>{t('studyHelp.filtersIntro')}</p>
          <ul className={styles.filterList}>
            {filterItems.map(({ filter, descriptionKey }) => (
              <li key={filter} className={styles.filterItem}>
                <strong className={styles.filterName}>
                  <Icon name={filterIcons[filter]} size={15} />
                  <span>{t(`study.filter.${filter}`)}</span>
                </strong>
                <p className={styles.filterText}>{t(descriptionKey)}</p>
              </li>
            ))}
          </ul>
          <p className={styles.note}>{t('studyHelp.filtersNote')}</p>
          <p className={styles.note}>{t('studyHelp.badgeNote')}</p>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>{t('studyHelp.ratingTitle')}</h3>
          <p className={styles.text}>{t('studyHelp.ratingText')}</p>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>{t('studyHelp.hideTitle')}</h3>
          <p className={styles.text}>{t('studyHelp.hideText')}</p>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>{t('studyHelp.navigationTitle')}</h3>
          <p className={styles.text}>{t('studyHelp.navigationText')}</p>
        </section>
      </div>

      <FormActions>
        <Button type='button' variant='primary' onClick={onClose}>
          {t('common.close')}
        </Button>
      </FormActions>
    </Modal>
  );
}

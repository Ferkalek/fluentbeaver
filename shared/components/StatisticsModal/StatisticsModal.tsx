'use client';

import { useId } from 'react';
import {
  LEARNING_STATUS_KEYS,
  type LearningStatusKey,
  type VocabularyStats,
} from '@/lib/statistics';
import type { MessageKey } from '@/lib/i18n';
import { useI18n } from '@/shared/i18n';
import { Icon, type IconName } from '@/shared/components/Icon/Icon';
import { Modal } from '@/shared/components/Modal/Modal';
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar';
import styles from './StatisticsModal.module.scss';

const statusIcons: Record<LearningStatusKey, IconName> = {
  new: 'book',
  again: 'close',
  inProgress: 'help',
  learned: 'trainer',
};

const statusLabelKeys: Record<LearningStatusKey, MessageKey> = {
  new: 'stats.status.new',
  again: 'stats.status.again',
  inProgress: 'stats.status.inProgress',
  learned: 'stats.status.learned',
};

type StatisticsModalProps = {
  stats: VocabularyStats;
  onClose: () => void;
};

export function StatisticsModal({ stats, onClose }: StatisticsModalProps) {
  const { t } = useI18n();
  const titleId = useId();

  return (
    <Modal titleId={titleId} eyebrow={t('stats.eyebrow')} title={t('stats.title')} onClose={onClose}>
      <div className={styles.stats}>
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h3>{t('stats.vocabularyProgress')}</h3>
            <strong className={styles.percent}>{stats.learnedPercent}%</strong>
          </div>
          <ProgressBar
            value={stats.learnedPercent}
            className={styles.progress}
            ariaLabel={t('stats.vocabularyProgress')}
          />
          <p className={styles.caption}>
            {t('stats.learnedOfTotal', { learned: stats.learned, total: stats.total })}
          </p>
        </section>

        <section className={styles.section}>
          <h3>{t('stats.learningStatus')}</h3>
          <div className={styles.statusGrid}>
            {LEARNING_STATUS_KEYS.map((key) => (
              <div key={key} className={styles.statusItem} data-status={key}>
                <span className={styles.statusLabel}>
                  <span className={styles.statusIcon}>
                    <Icon name={statusIcons[key]} size={15} />
                  </span>
                  {t(statusLabelKeys[key])}
                </span>
                <span className={styles.statusNumbers}>
                  <strong>{stats.status[key]}</strong>
                  {stats.statusPercent[key] > 0 && <span>{stats.statusPercent[key]}%</span>}
                </span>
              </div>
            ))}
          </div>
        </section>

        <div className={styles.columns}>
          <section className={styles.section}>
            <h3>{t('stats.reviewSchedule')}</h3>
            <div className={styles.metricList}>
              <div className={styles.metric} data-tone='due'>
                <span className={styles.metricLabel}>
                  <Icon name='calendarClock' size={15} />
                  {t('stats.due')}
                </span>
                <strong>{stats.due}</strong>
              </div>
              <div className={styles.metric} data-tone='waiting'>
                <span className={styles.metricLabel}>
                  <Icon name='timer' size={15} />
                  {t('stats.notDue')}
                </span>
                <strong>{stats.notDue}</strong>
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <h3>{t('stats.visibility')}</h3>
            <div className={styles.metricList}>
              <div className={styles.metric} data-tone='visible'>
                <span className={styles.metricLabel}>
                  <Icon name='eye' size={15} />
                  {t('stats.visible')}
                </span>
                <strong>{stats.visible}</strong>
              </div>
              <div className={styles.metric} data-tone='hidden'>
                <span className={styles.metricLabel}>
                  <Icon name='eyeOff' size={15} />
                  {t('stats.hidden')}
                </span>
                <strong>{stats.hidden}</strong>
              </div>
            </div>
          </section>
        </div>
      </div>
    </Modal>
  );
}

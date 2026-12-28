import type { MessageKey } from '@/lib/i18n';
import {
  LEARNING_STATUS_KEYS,
  type LearningStatusKey,
  type VocabularyStats,
} from '@/lib/statistics';
import { Icon, type IconName } from '@/shared/components/Icon/Icon';
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar';
import { useI18n } from '@/shared/i18n';

import styles from '../../HomeScreen.module.scss';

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

type LearningStatsProps = {
  stats: VocabularyStats;
};

const LearningStats = ({ stats }: LearningStatsProps) => {
  const { t, wordsCount } = useI18n();

  return (
    <section className={styles.vocabularyStats} aria-label={t('home.stats.aria')}>
      <div className={styles.vocabularyHeader}>
        <div className={styles.vocabularyTitle}>
          <span className={styles.vocabularyIcon}>
            <Icon name='chart' size={17} />
          </span>
          <h2>{t('home.stats.title')}</h2>
        </div>

        <span className={styles.vocabularyWords}>{wordsCount(stats.total)}</span>
      </div>

      <div className={styles.vocabularyProgressRow}>
        <ProgressBar
          value={stats.learnedPercent}
          className={styles.vocabularyProgress}
          ariaLabel={t('stats.vocabularyProgress')}
        />
        <strong className={styles.vocabularyPercent}>
          {t('home.stats.learnedPercent', { percent: stats.learnedPercent })}
        </strong>
      </div>

      <div className={styles.vocabularyStatuses}>
        {LEARNING_STATUS_KEYS.map((key) => (
          <div key={key} className={styles.vocabularyStatus} data-status={key}>
            <span className={styles.vocabularyStatusIcon}>
              <Icon name={statusIcons[key]} size={14} />
            </span>
            <strong>{stats.status[key]}</strong>
            <span>{t(statusLabelKeys[key])}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default LearningStats;

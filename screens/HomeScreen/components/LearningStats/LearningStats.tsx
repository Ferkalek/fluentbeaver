import { Icon } from '@/shared/components/Icon/Icon';
import { useI18n } from '@/shared/i18n';

import styles from '../../HomeScreen.module.scss';

type LearningStatsProps = {
  totalWords: number;
  learnedCount: number;
};

const LearningStats = ({ totalWords, learnedCount }: LearningStatsProps) => {
  const { t } = useI18n();
  return (
    <section className={styles.statsStrip} aria-label={t('home.stats.aria')}>
      <div className={styles.statItem}>
        <span className={styles.statIcon}>
          <Icon name='cards' size={18} />
        </span>

        <span className={styles.statNumber}>{totalWords}</span>

        <span className={styles.statLabel}>{t('home.stats.wordsInLibrary')}</span>
      </div>

      <span className={styles.statSeparator} />

      <div className={styles.statItem}>
        <span className={`${styles.statIcon} ${styles.statIconGreen}`}>
          <Icon name='spark' size={18} />
        </span>

        <span className={styles.statNumber}>{learnedCount}</span>

        <span className={styles.statLabel}>{t('home.stats.confident')}</span>
      </div>

      <span className={styles.statSeparator} />

      <span className={styles.statNote}>
        <Icon name='wifi' size={16} />
        {t('home.stats.saved')}
      </span>
    </section>
  );
};

export default LearningStats;

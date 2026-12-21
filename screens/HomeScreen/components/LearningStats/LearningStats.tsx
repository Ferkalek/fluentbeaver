import { Icon } from '@/shared/components/Icon/Icon';

import styles from '../../HomeScreen.module.scss';

type LearningStatsProps = {
  totalWords: number;
  learnedCount: number;
};

const LearningStats = ({ totalWords, learnedCount }: LearningStatsProps) => {
  return (
    <section className={styles.statsStrip} aria-label='Статистика навчання'>
      <div className={styles.statItem}>
        <span className={styles.statIcon}>
          <Icon name='cards' size={18} />
        </span>

        <span className={styles.statNumber}>{totalWords}</span>

        <span className={styles.statLabel}>слів у бібліотеці</span>
      </div>

      <span className={styles.statSeparator} />

      <div className={styles.statItem}>
        <span className={`${styles.statIcon} ${styles.statIconGreen}`}>
          <Icon name='spark' size={18} />
        </span>

        <span className={styles.statNumber}>{learnedCount}</span>

        <span className={styles.statLabel}>впевнено знаю</span>
      </div>

      <span className={styles.statNote}>
        <Icon name='wifi' size={16} />
        Прогрес зберігається на цьому пристрої
      </span>
    </section>
  );
};

export default LearningStats;

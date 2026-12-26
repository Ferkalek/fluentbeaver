import { useI18n } from '@/shared/i18n';
import styles from '../../StudyScreen.module.scss';

type RatingLevel = 1 | 2 | 3;

type RatingAreaProps = {
  onRate: (level: RatingLevel) => void;
};

const RatingArea = ({ onRate }: RatingAreaProps) => {
  const { t } = useI18n();
  return (
    <div className={styles.ratingArea}>
      <div className={styles.ratingButtons}>
        <button
          className={`${styles.ratingButton} ${styles.ratingAgain}`}
          onClick={() => onRate(1)}
        >
          <span>{t('rating.again')}</span>
        </button>

        <button className={`${styles.ratingButton} ${styles.ratingHard}`} onClick={() => onRate(2)}>
          <span>{t('rating.hard')}</span>
        </button>

        <button className={`${styles.ratingButton} ${styles.ratingGood}`} onClick={() => onRate(3)}>
          <span>{t('rating.good')}</span>
        </button>
      </div>
    </div>
  );
};

export default RatingArea;

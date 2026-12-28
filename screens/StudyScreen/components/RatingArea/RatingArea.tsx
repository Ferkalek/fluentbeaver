import { StudyRating } from '@/lib/constants';
import { Icon } from '@/shared/components/Icon/Icon';
import { useI18n } from '@/shared/i18n';
import styles from '../../StudyScreen.module.scss';

type RatingAreaProps = {
  onRate: (level: StudyRating) => void;
};

const RatingArea = ({ onRate }: RatingAreaProps) => {
  const { t } = useI18n();
  return (
    <div className={styles.ratingArea}>
      <div className={styles.ratingButtons}>
        <button
          type='button'
          className={`${styles.ratingButton} ${styles.ratingAgain}`}
          onClick={() => onRate(StudyRating.Again)}
          aria-label={t('rating.again')}
          title={t('rating.again')}
        >
          <Icon name='close' size={21} />
        </button>

        <button
          type='button'
          className={`${styles.ratingButton} ${styles.ratingHard}`}
          onClick={() => onRate(StudyRating.Hard)}
          aria-label={t('rating.hard')}
          title={t('rating.hard')}
        >
          <Icon name='help' size={21} />
        </button>

        <button
          type='button'
          className={`${styles.ratingButton} ${styles.ratingGood}`}
          onClick={() => onRate(StudyRating.Good)}
          aria-label={t('rating.good')}
          title={t('rating.good')}
        >
          <Icon name='check' size={21} />
        </button>
      </div>
    </div>
  );
};

export default RatingArea;

import styles from '../../StudyScreen.module.scss';

type RatingLevel = 1 | 2 | 3;

type RatingAreaProps = {
  onRate: (level: RatingLevel) => void;
};

const RatingArea = ({ onRate }: RatingAreaProps) => {
  return (
    <div className={styles.ratingArea}>
      <p>Наскільки добре згадав?</p>

      <div className={styles.ratingButtons}>
        <button
          className={`${styles.ratingButton} ${styles.ratingAgain}`}
          onClick={() => onRate(1)}
        >
          <span>Ще раз</span>
          <small>1 · не згадав</small>
        </button>

        <button className={`${styles.ratingButton} ${styles.ratingHard}`} onClick={() => onRate(2)}>
          <span>Складно</span>
          <small>2 · з підказкою</small>
        </button>

        <button className={`${styles.ratingButton} ${styles.ratingGood}`} onClick={() => onRate(3)}>
          <span>Знаю</span>
          <small>3 · впевнено</small>
        </button>
      </div>
    </div>
  );
};

export default RatingArea;

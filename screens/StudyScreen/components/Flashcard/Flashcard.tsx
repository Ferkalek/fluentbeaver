import { Icon } from '@/shared/components/Icon/Icon';
import type { Word } from '@/lib/types';
import styles from '../../StudyScreen.module.scss';

type FlashcardProps = {
  word: Word;
  revealed: boolean;
  onToggle: () => void;
  onToggleHidden: () => void;
};

const Flashcard = ({ word, revealed, onToggle, onToggleHidden }: FlashcardProps) => {
  const hidden = word.hidden === true;

  return (
    <div className={styles.flashcardWrap}>
      <button
        type='button'
        className={`${styles.flashcard} ${revealed ? styles.isRevealed : ''}`}
        onClick={onToggle}
        aria-label={revealed ? 'Сховати переклад' : 'Показати переклад'}
      >
        <span className={styles.flashcardLabel}>{revealed ? 'ПЕРЕКЛАД' : 'ЗГАДАЙ ПЕРЕКЛАД'}</span>

        <div className={styles.flashcardBody}>
          <strong className={styles.flashcardContent}>{revealed ? word.back : word.front}</strong>
          {revealed && <span className={styles.flashcardOriginal}>{word.front}</span>}
        </div>

        <div className={styles.flashcardActions}>
          {!revealed && (
            <span className={styles.flashcardTip}>
              Торкнись картки, щоб побачити відповідь <span>↗</span>
            </span>
          )}
        </div>
      </button>

      <button
        type='button'
        className={styles.flashcardHide}
        onClick={onToggleHidden}
        aria-label={hidden ? `Показати ${word.front}` : `Приховати ${word.front}`}
        aria-pressed={hidden}
        title={hidden ? 'Показати' : 'Приховати'}
      >
        <Icon name={hidden ? 'eyeOff' : 'eye'} size={18} />
      </button>
    </div>
  );
};

export default Flashcard;

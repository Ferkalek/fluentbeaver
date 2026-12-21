import type { Word } from '@/lib/types';
import styles from '../../StudyScreen.module.scss';

type FlashcardProps = {
  word: Word;
  revealed: boolean;
  onToggle: () => void;
};

const Flashcard = ({ word, revealed, onToggle }: FlashcardProps) => {
  return (
    <button
      className={`${styles.flashcard} ${revealed ? styles.isRevealed : ''}`}
      onClick={onToggle}
      aria-label={revealed ? 'Сховати переклад' : 'Показати переклад'}
    >
      <span className={styles.flashcardLabel}>{revealed ? 'ПЕРЕКЛАД' : 'ЗГАДАЙ ПЕРЕКЛАД'}</span>

      <strong>{revealed ? word.back : word.front}</strong>

      {!revealed && (
        <span className={styles.flashcardTip}>
          Торкнись картки, щоб побачити відповідь <span>↗</span>
        </span>
      )}

      {revealed && <span className={styles.flashcardOriginal}>{word.front}</span>}
    </button>
  );
};

export default Flashcard;

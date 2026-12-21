import { Icon } from '@/shared/components/Icon/Icon';
import type { Word } from '@/lib/types';
import styles from '../../DeckDetailScreen.module.scss';

type WordRowProps = {
  word: Word;
  onEdit: () => void;
  onDelete: () => void;
};

function levelLabel(level: Word['level']) {
  return level ? `Рівень ${level}` : 'Ще не вивчалось';
}

function formatDate(date: string | null) {
  return date
    ? new Date(date).toLocaleDateString('uk-UA', {
        day: 'numeric',
        month: 'short',
      })
    : 'Ще не вивчалось';
}

const WordRow = ({ word, onEdit, onDelete }: WordRowProps) => {
  return (
    <div className={styles.wordRow}>
      <strong>{word.front}</strong>

      <span className={styles.wordBack}>{word.back}</span>

      <span className={`${styles.levelPill} ${word.level ? styles[`level${word.level}`] : ''}`}>
        <i />
        {levelLabel(word.level)}
      </span>

      <span className={styles.wordDate}>
        <Icon name='calendar' size={15} />
        {formatDate(word.lastSeen)}
      </span>

      <div className={styles.wordActions}>
        <button
          type='button'
          className={`icon-button ${styles.wordEdit}`}
          onClick={onEdit}
          aria-label={`Редагувати слово ${word.front}`}
          title='Редагувати слово'
        >
          <Icon name='pencil' size={17} />
        </button>

        <button
          type='button'
          className={`icon-button ${styles.wordDelete}`}
          onClick={onDelete}
          aria-label={`Видалити слово ${word.front}`}
          title='Видалити слово'
        >
          <Icon name='trash' size={17} />
        </button>
      </div>
    </div>
  );
};

export default WordRow;

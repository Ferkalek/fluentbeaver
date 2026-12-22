import { Icon } from '@/shared/components/Icon/Icon';
import type { Word } from '@/lib/types';
import styles from '../../DeckDetailScreen.module.scss';

type WordRowProps = {
  word: Word;
  onEdit: () => void;
  onDelete: () => void;
  onToggleHidden: () => void;
};

function levelLabel(word: Word) {
  if (word.level === 1) return 'Повторити';
  if (word.level === 2) return 'У процесі';
  if (word.level === 3) return 'Засвоєно';
  return word.lastSeen ? 'Переглянуто' : 'Нове';
}

function levelClass(word: Word) {
  if (word.level) return styles[`level${word.level}`];
  return word.lastSeen ? styles.levelSeen : styles.levelNew;
}

function formatDate(date: string | null) {
  return date
    ? new Date(date).toLocaleDateString('uk-UA', {
        day: 'numeric',
        month: 'short',
      })
    : '—';
}

const WordRow = ({ word, onEdit, onDelete, onToggleHidden }: WordRowProps) => {
  return (
    <tr className={styles.wordRow}>
      <td>
        <strong>{word.front}</strong>
      </td>

      <td>
        <span className={styles.wordBack}>{word.back}</span>
      </td>

      <td>
        <span className={`${styles.levelPill} ${levelClass(word)}`}>
          <i />
          {levelLabel(word)}
        </span>
      </td>

      <td>
        <span className={styles.wordDate}>
          <Icon name='calendar' size={15} />
          {formatDate(word.lastSeen)}
        </span>
      </td>

      <td>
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
            className={`icon-button ${styles.wordHide}`}
            onClick={onToggleHidden}
            aria-label={
              word.hidden ? `Показати слово ${word.front}` : `Приховати слово ${word.front}`
            }
            title={word.hidden ? 'Показати' : 'Приховати'}
          >
            <Icon name={word.hidden ? 'eyeOff' : 'eye'} size={17} />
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
      </td>
    </tr>
  );
};

export default WordRow;

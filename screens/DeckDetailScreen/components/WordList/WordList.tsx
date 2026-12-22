import type { Word } from '@/lib/types';
import WordRow from '../WordRow/WordRow';
import EmptyWords from '@/shared/components/EmptyWords/EmptyWords';
import styles from '../../DeckDetailScreen.module.scss';

type WordListProps = {
  words: Word[];
  onEdit: (word: Word) => void;
  onDelete: (wordId: string) => void;
  onToggleHidden: (wordId: string) => void;
  onAddWord: () => void;
};

const WordList = ({ words, onEdit, onDelete, onToggleHidden, onAddWord }: WordListProps) => {
  return (
    <div className={styles.wordListCard}>
      <table className={styles.wordTable}>
        <thead className={styles.wordListHead}>
          <tr>
            <th scope='col'>СЛОВО / ФРАЗА</th>
            <th scope='col'>ПЕРЕКЛАД</th>
            <th scope='col'>ЗНАННЯ</th>
            <th scope='col'>ОСТАННІЙ ПОВТОР</th>
            <th scope='col'>ДІЇ</th>
          </tr>
        </thead>

        <tbody>
          {words.map((word) => (
            <WordRow
              key={word.id}
              word={word}
              onEdit={() => onEdit(word)}
              onDelete={() => onDelete(word.id)}
              onToggleHidden={() => onToggleHidden(word.id)}
            />
          ))}
        </tbody>
      </table>

      {!words.length && <EmptyWords onAddWord={onAddWord} />}
    </div>
  );
};

export default WordList;

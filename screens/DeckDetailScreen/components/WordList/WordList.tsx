import type { Word } from '@/lib/types';
import WordRow from '../WordRow/WordRow';
import EmptyWords from '@/shared/components/EmptyWords/EmptyWords';
import styles from '../../DeckDetailScreen.module.scss';

type WordListProps = {
  words: Word[];
  onEdit: (word: Word) => void;
  onDelete: (wordId: string) => void;
  onAddWord: () => void;
};

const WordList = ({ words, onEdit, onDelete, onAddWord }: WordListProps) => {
  return (
    <div className={styles.wordListCard}>
      <div className={styles.wordListHead}>
        <span>СЛОВО / ФРАЗА</span>
        <span>ПЕРЕКЛАД</span>
        <span>ЗНАННЯ</span>
        <span>ОСТАННІЙ ПОВТОР</span>
        <span>ДІЇ</span>
      </div>

      {words.length ? (
        words.map((word) => (
          <WordRow
            key={word.id}
            word={word}
            onEdit={() => onEdit(word)}
            onDelete={() => onDelete(word.id)}
          />
        ))
      ) : (
        <EmptyWords onAddWord={onAddWord} />
      )}
    </div>
  );
};

export default WordList;

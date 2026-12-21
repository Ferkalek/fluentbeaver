import { Deck } from '@/lib/types';
import { isLearned } from '@/lib/study';

import { Icon } from '@/shared/components/Icon/Icon';

import styles from '../../HomeScreen.module.scss';

type DeckCardProps = {
  deck: Deck;
  index: number;
  onOpen: (deckId: string) => void;
  onDelete: (deckId: string) => void;
};

const DeckCard = ({ deck, index, onOpen, onDelete }: DeckCardProps) => {
  const known = deck.words.filter((word) => isLearned(word.level)).length;

  const progress = deck.words.length ? Math.round((known / deck.words.length) * 100) : 0;

  const coverClasses = [
    styles.deckCover,
    `${styles.deckCover} ${styles.cover1}`,
    `${styles.deckCover} ${styles.cover2}`,
    `${styles.deckCover} ${styles.cover3}`,
  ];

  const coverClass = coverClasses[index % 4];

  const decorations = ['Aa', '語', '01', '✳'];

  return (
    <article className={styles.deckCard}>
      <button
        className={coverClass}
        onClick={() => onOpen(deck.id)}
        aria-label={`Відкрити колоду ${deck.name}`}
      >
        <span className={styles.coverIcon}>
          <Icon name='book' size={23} />
        </span>

        <span className={styles.coverOpen}>
          <Icon name='arrow' size={17} />
        </span>

        <span className={styles.coverDecoration}>{decorations[index % 4]}</span>
      </button>

      <div className={styles.deckCardBody}>
        <div className={styles.deckCardTop}>
          <button className={styles.deckTitle} onClick={() => onOpen(deck.id)}>
            {deck.name}
          </button>

          <button
            className={`icon-button ${styles.deleteButton}`}
            aria-label={`Видалити колоду ${deck.name}`}
            title='Видалити колоду'
            onClick={() => onDelete(deck.id)}
          >
            <Icon name='trash' size={17} />
          </button>
        </div>

        <div className={styles.deckMeta}>
          <span>
            <Icon name='cards' size={15} />
            {deck.words.length} {deck.words.length === 1 ? 'слово' : 'слів'}
          </span>

          <span className={styles.metaDivider} />

          <span>{known} вивчено</span>
        </div>

        <div className={styles.progressLine}>
          <span style={{ width: `${progress}%` }} />
        </div>

        <div className={styles.progressCaption}>
          <span>Прогрес</span>
          <span>{progress}%</span>
        </div>
      </div>
    </article>
  );
};

export default DeckCard;

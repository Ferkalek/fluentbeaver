import { Deck } from '@/lib/types';

import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';

import DeckCard from '../DeckCard/DeckCard';
import EmptyLibrary from '../EmptyLibrary/EmptyLibrary';

import styles from '../../HomeScreen.module.scss';

type DeckLibraryProps = {
  decks: Deck[];
  totalDeckCount: number;
  query: string;
  onQueryChange: (value: string) => void;
  onCreateDeck: () => void;
  onOpenDeck: (deckId: string) => void;
  onRemoveDeck: (deckId: string) => void;
  onRenameDeck: (deckId: string, name: string) => void;
};

const DeckLibrary = ({
  decks,
  totalDeckCount,
  query,
  onQueryChange,
  onCreateDeck,
  onOpenDeck,
  onRemoveDeck,
  onRenameDeck,
}: DeckLibraryProps) => {
  return (
    <section className={styles.librarySection}>
      <div className={styles.sectionHeading}>
        <div>
          <p className='eyebrow section-eyebrow'>ТВОЯ БІБЛІОТЕКА</p>

          <h2>
            Мої колоди <span className={styles.countBadge}>{totalDeckCount}</span>
          </h2>
        </div>

        <div className={styles.libraryTools}>
          {totalDeckCount > 0 && (
            <label className={styles.searchBox}>
              <Icon name='search' size={17} />

              <input
                aria-label='Пошук колод'
                placeholder='Знайти колоду'
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
              />
            </label>
          )}

          <Button variant='outline' onClick={onCreateDeck}>
            <Icon name='plus' size={17} />
            Нова колода
          </Button>
        </div>
      </div>

      {decks.length > 0 ? (
        <div className={styles.deckGrid}>
          {decks.map((deck, index) => (
            <DeckCard
              key={deck.id}
              deck={deck}
              index={index}
              onOpen={onOpenDeck}
              onDelete={onRemoveDeck}
              onRename={onRenameDeck}
            />
          ))}
        </div>
      ) : (
        <EmptyLibrary hasQuery={Boolean(query)} onCreateDeck={onCreateDeck} />
      )}
    </section>
  );
};

export default DeckLibrary;

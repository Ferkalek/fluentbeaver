import { useEffect } from 'react';
import {
  DropIndicator,
  GridList,
  useDragAndDrop,
  type DropTarget,
  type DroppableCollectionReorderEvent,
} from 'react-aria-components';
import { Deck } from '@/lib/types';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { useI18n } from '@/shared/i18n';
import { useLocaleRouter } from '@/shared/navigation';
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
  onAddWords: (deckId: string) => void;
  onReorderDecks: (orderedVisibleDeckIds: string[]) => void;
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
  onAddWords,
  onReorderDecks,
}: DeckLibraryProps) => {
  const { t } = useI18n();
  const { prefetch } = useLocaleRouter();

  useEffect(() => {
    for (const deck of decks) {
      prefetch(`/decks/${encodeURIComponent(deck.id)}`);
    }
  }, [decks, prefetch]);

  function handleReorder(event: DroppableCollectionReorderEvent) {
    if (event.target.type !== 'item') return;

    const visibleIds = decks.map((deck) => deck.id);
    const draggedIds = visibleIds.filter((id) => event.keys.has(id));
    const targetId = String(event.target.key);
    const remaining = visibleIds.filter((id) => !event.keys.has(id));
    const targetIndex = remaining.indexOf(targetId);
    if (!draggedIds.length || targetIndex === -1) return;

    const insertIndex = event.target.dropPosition === 'before' ? targetIndex : targetIndex + 1;

    onReorderDecks([
      ...remaining.slice(0, insertIndex),
      ...draggedIds,
      ...remaining.slice(insertIndex),
    ]);
  }

  const { dragAndDropHooks } = useDragAndDrop<Deck>({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onReorder: handleReorder,
    pointerDragSource: 'handle',
    renderDropIndicator: (target: DropTarget) => (
      <DropIndicator target={target} className={styles.dropIndicator} />
    ),
  });

  return (
    <section className={styles.librarySection}>
      <div className={styles.sectionHeading}>
        <div>
          <p className='eyebrow section-eyebrow'>{t('home.library.eyebrow')}</p>

          <h2>
            {t('home.library.title')} <span className={styles.countBadge}>{totalDeckCount}</span>
          </h2>
        </div>

        <div className={styles.libraryTools}>
          {totalDeckCount > 0 && (
            <label className={styles.searchBox}>
              <Icon name='search' size={17} />

              <input
                aria-label={t('home.library.searchAria')}
                placeholder={t('home.library.searchPlaceholder')}
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
              />

              {query && (
                <button
                  type='button'
                  className={`icon-button ${styles.searchClear}`}
                  aria-label={t('wordList.clearSearch')}
                  onClick={() => onQueryChange('')}
                >
                  <Icon name='close' size={14} />
                </button>
              )}
            </label>
          )}

          <Button variant='outline' onClick={onCreateDeck} className={styles.addDeckButton}>
            <Icon name='plus' size={17} />
          </Button>
        </div>
      </div>

      {decks.length > 0 ? (
        <GridList<Deck>
          aria-label={t('home.library.title')}
          layout='grid'
          items={decks}
          dragAndDropHooks={dragAndDropHooks}
          className={styles.deckGrid}
        >
          {(deck) => (
            <DeckCard
              key={deck.id}
              deck={deck}
              index={decks.findIndex((item) => item.id === deck.id)}
              onOpen={onOpenDeck}
              onDelete={onRemoveDeck}
              onRename={onRenameDeck}
              onAddWords={onAddWords}
            />
          )}
        </GridList>
      ) : (
        <EmptyLibrary hasQuery={Boolean(query)} onCreateDeck={onCreateDeck} />
      )}
    </section>
  );
};

export default DeckLibrary;

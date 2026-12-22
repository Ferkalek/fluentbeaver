import { useState, type KeyboardEvent } from 'react';
import { Deck } from '@/lib/types';
import { isLearned } from '@/lib/study';

import { Icon } from '@/shared/components/Icon/Icon';

import styles from '../../HomeScreen.module.scss';

type DeckCardProps = {
  deck: Deck;
  index: number;
  onOpen: (deckId: string) => void;
  onDelete: (deckId: string) => void;
  onRename: (deckId: string, name: string) => void;
};

const coverVariants = [
  '',
  styles.cover1,
  styles.cover2,
  styles.cover3,
  styles.cover4,
  styles.cover5,
];

const decorations = ['Aa', '語', '01', '✳', 'Ω', '∞', '∑', 'λ', 'π'];

const DeckCard = ({ deck, index, onOpen, onDelete, onRename }: DeckCardProps) => {
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(deck.name);

  const wordCount = deck.words.length;
  const known = deck.words.filter((word) => isLearned(word.level)).length;
  const progress = wordCount ? Math.round((known / wordCount) * 100) : 0;

  const coverClass = [styles.deckCover, coverVariants[index % coverVariants.length]]
    .filter(Boolean)
    .join(' ');

  const decoration = decorations[index % decorations.length];

  function startEditing() {
    setDraftTitle(deck.name);
    setEditing(true);
  }

  function cancelEditing() {
    setDraftTitle(deck.name);
    setEditing(false);
  }

  function saveTitle() {
    const name = draftTitle.trim();
    if (!name) return;

    if (name !== deck.name) {
      onRename(deck.id, name);
    }

    setDraftTitle(name);
    setEditing(false);
  }

  function handleTitleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      saveTitle();
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      cancelEditing();
    }
  }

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

        <span className={styles.coverDecoration}>{decoration}</span>
      </button>

      <div className={styles.deckCardBody}>
        <div className={styles.deckCardTop}>
          {editing ? (
            <input
              className={styles.deckTitleInput}
              value={draftTitle}
              onChange={(event) => setDraftTitle(event.target.value)}
              onKeyDown={handleTitleKeyDown}
              onFocus={(event) => event.currentTarget.select()}
              autoFocus
              aria-label='Назва колоди'
              maxLength={70}
            />
          ) : (
            <button className={styles.deckTitle} onClick={() => onOpen(deck.id)}>
              {deck.name}
            </button>
          )}

          <div className={styles.deckCardActions}>
            {editing ? (
              <>
                <button
                  type='button'
                  className={`icon-button ${styles.doneButton}`}
                  aria-label='Зберегти назву'
                  title='Зберегти'
                  disabled={!draftTitle.trim()}
                  onClick={saveTitle}
                >
                  <Icon name='check' size={17} />
                </button>

                <button
                  type='button'
                  className={`icon-button ${styles.closeButton}`}
                  aria-label='Скасувати редагування'
                  title='Скасувати'
                  onClick={cancelEditing}
                >
                  <Icon name='close' size={17} />
                </button>
              </>
            ) : (
              <>
                <button
                  type='button'
                  className={`icon-button ${styles.editButton}`}
                  aria-label={`Редагувати назву колоди ${deck.name}`}
                  title='Редагувати назву'
                  onClick={startEditing}
                >
                  <Icon name='pencil' size={16} />
                </button>

                <button
                  type='button'
                  className={`icon-button ${styles.deleteButton}`}
                  aria-label={`Видалити колоду ${deck.name}`}
                  title='Видалити колоду'
                  onClick={() => onDelete(deck.id)}
                >
                  <Icon name='trash' size={17} />
                </button>
              </>
            )}
          </div>
        </div>

        <div className={styles.deckMeta}>
          <span>
            <Icon name='cards' size={15} />
            {wordCount} {wordCount === 1 ? 'слово' : 'слів'}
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

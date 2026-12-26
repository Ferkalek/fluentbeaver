import { useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import {
  Button as AriaButton,
  GridListItem,
  Menu,
  MenuItem,
  MenuTrigger,
  Popover,
  type Key,
} from 'react-aria-components';
import { Deck } from '@/lib/types';
import { isLearned } from '@/lib/study';

import { Icon } from '@/shared/components/Icon/Icon';
import { useOutsideClickDismiss } from '@/shared/hooks/useOutsideClickDismiss';
import { useI18n } from '@/shared/i18n';

import styles from '../../HomeScreen.module.scss';

type DeckCardProps = {
  deck: Deck;
  index: number;
  onOpen: (deckId: string) => void;
  onDelete: (deckId: string) => void;
  onRename: (deckId: string, name: string) => void;
  onAddWords: (deckId: string) => void;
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

const DeckCard = ({
  deck,
  index,
  onOpen,
  onDelete,
  onRename,
  onAddWords,
}: DeckCardProps) => {
  const { t, wordsCount } = useI18n();
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(deck.name);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const menuPopoverRef = useRef<HTMLDivElement>(null);

  useOutsideClickDismiss(menuOpen, () => setMenuOpen(false), menuTriggerRef, menuPopoverRef);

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

  function handleAction(event: MouseEvent<HTMLButtonElement>, action: () => void) {
    event.stopPropagation();
    action();
  }

  function handleMenuAction(key: Key) {
    if (key === 'rename') {
      startEditing();
      return;
    }

    if (key === 'add') {
      onAddWords(deck.id);
      return;
    }

    if (key === 'delete') {
      onDelete(deck.id);
    }
  }

  return (
    <GridListItem
      id={deck.id}
      textValue={deck.name}
      onAction={editing ? undefined : () => onOpen(deck.id)}
      className={styles.deckCard}
      data-editing={editing || undefined}
    >
      <div className={coverClass}>
        <AriaButton slot='drag' className={styles.dragHandle}>
          <Icon name='grip' size={16} />
        </AriaButton>

        <span className={styles.coverDecoration}>{decoration}</span>
      </div>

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
              aria-label={t('deckCard.nameAria')}
              maxLength={70}
            />
          ) : (
            <span className={styles.deckTitle}>{deck.name}</span>
          )}

          <div className={styles.deckCardActions}>
            {editing ? (
              <>
                <button
                  type='button'
                  className={`icon-button ${styles.doneButton}`}
                  aria-label={t('deckCard.saveAria')}
                  title={t('common.save')}
                  disabled={!draftTitle.trim()}
                  onClick={(event) => handleAction(event, saveTitle)}
                >
                  <Icon name='check' size={17} />
                </button>

                <button
                  type='button'
                  className={`icon-button ${styles.closeButton}`}
                  aria-label={t('deckCard.cancelAria')}
                  title={t('common.cancel')}
                  onClick={(event) => handleAction(event, cancelEditing)}
                >
                  <Icon name='close' size={17} />
                </button>
              </>
            ) : (
              <MenuTrigger isOpen={menuOpen} onOpenChange={setMenuOpen}>
                <AriaButton
                  ref={menuTriggerRef}
                  className={`icon-button ${styles.cardMenuButton}`}
                  aria-label={t('deckCard.menuAria', { name: deck.name })}
                  onClick={(event) => event.stopPropagation()}
                >
                  <Icon name='more' size={18} />
                </AriaButton>

                <Popover
                  ref={menuPopoverRef}
                  className={styles.deckMenuPopover}
                  placement='bottom end'
                  offset={4}
                  isNonModal
                >
                  <Menu
                    aria-label={t('deckCard.menuAria', { name: deck.name })}
                    className={styles.deckMenu}
                    onAction={handleMenuAction}
                  >
                    <MenuItem id='rename' className={styles.deckMenuItem}>
                      <Icon name='pencil' size={15} />
                      {t('deckCard.rename')}
                    </MenuItem>

                    <MenuItem id='add' className={styles.deckMenuItem}>
                      <Icon name='plus' size={15} />
                      {t('deckCard.addWords')}
                    </MenuItem>

                    <MenuItem
                      id='delete'
                      className={`${styles.deckMenuItem} ${styles.deckMenuDelete}`}
                    >
                      <Icon name='trash' size={15} />
                      {t('deckCard.delete')}
                    </MenuItem>
                  </Menu>
                </Popover>
              </MenuTrigger>
            )}
          </div>
        </div>

        <div className={styles.deckMeta}>
          <span>
            <Icon name='cards' size={15} />
            {wordsCount(wordCount)}
          </span>

          <span className={styles.metaDivider} />

          <span>{t('deckCard.learned', { count: known })}</span>
        </div>

        <div className={styles.progressLine}>
          <span style={{ width: `${progress}%` }} />
        </div>

        <div className={styles.progressCaption}>
          <span>{t('deckCard.progress')}</span>
          <span>{progress}%</span>
        </div>
      </div>
    </GridListItem>
  );
};

export default DeckCard;

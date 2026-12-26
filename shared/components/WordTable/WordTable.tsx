'use client';

import { useMemo, useRef, useState } from 'react';
import {
  Button as AriaButton,
  Cell,
  Column,
  ColumnResizer,
  DropIndicator,
  Input,
  Menu,
  MenuItem,
  MenuTrigger,
  Popover,
  ResizableTableContainer,
  Row,
  SearchField,
  Table,
  TableBody,
  TableHeader,
  useDragAndDrop,
  type DropTarget,
  type DroppableCollectionReorderEvent,
  type SortDescriptor,
} from 'react-aria-components';
import type { MessageKey } from '@/lib/i18n';
import { resolveWordLanguage } from '@/lib/languages';
import type { Word } from '@/lib/types';
import {
  filterWords,
  getWordStatus,
  parseWordSortColumn,
  reorderWordIds,
  sortWords,
  type WordStatus,
} from '@/lib/word-table';
import EmptyWords from '@/shared/components/EmptyWords/EmptyWords';
import { Icon } from '@/shared/components/Icon/Icon';
import { PronunciationButton } from '@/shared/components/PronunciationButton/PronunciationButton';
import { useOutsideClickDismiss } from '@/shared/hooks/useOutsideClickDismiss';
import { useI18n } from '@/shared/i18n';
import styles from './WordTable.module.scss';

export type WordTableProps = {
  words: Word[];
  frontLanguage?: string | null;
  backLanguage?: string | null;
  searchable?: boolean;
  sortable?: boolean;
  draggable?: boolean;
  onReorder?: (orderedWordIds: string[]) => void;
  onEdit?: (word: Word) => void;
  onStatusChange?: (word: Word, status: WordStatus) => void;
  onDelete?: (word: Word) => void;
  onToggleHidden?: (word: Word) => void;
  onAddWord?: () => void;
};

const statusLabelKey: Record<ReturnType<typeof getWordStatus>, MessageKey> = {
  again: 'word.level.again',
  inProgress: 'word.level.inProgress',
  learned: 'word.level.learned',
  seen: 'word.level.seen',
  new: 'word.level.new',
};

function statusClass(word: Word) {
  if (word.level) return styles[`level${word.level}`];
  return word.lastSeen ? styles.levelSeen : styles.levelNew;
}

const wordStatuses: WordStatus[] = ['new', 'seen', 'again', 'inProgress', 'learned'];

function statusDotClass(status: WordStatus) {
  if (status === 'seen') return styles.statusDotSeen;
  if (status === 'again') return styles.statusDotAgain;
  if (status === 'inProgress') return styles.statusDotInProgress;
  if (status === 'learned') return styles.statusDotLearned;
  return styles.statusDotNew;
}

type WordStatusMenuProps = {
  word: Word;
  onChange: (word: Word, status: WordStatus) => void;
};

function WordStatusMenu({ word, onChange }: WordStatusMenuProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const status = getWordStatus(word);

  useOutsideClickDismiss(open, () => setOpen(false), triggerRef, popoverRef);

  return (
    <MenuTrigger isOpen={open} onOpenChange={setOpen}>
      <AriaButton
        ref={triggerRef}
        className={`${styles.levelPill} ${statusClass(word)} ${styles.levelPillButton}`}
        aria-label={t('word.statusAria', { word: word.front })}
      >
        <i />
        {t(statusLabelKey[status])}
        <Icon name='chevronDown' size={11} />
      </AriaButton>

      <Popover
        ref={popoverRef}
        placement='bottom start'
        offset={4}
        isNonModal
        className={styles.statusPopover}
      >
        <Menu
          aria-label={t('word.statusAria', { word: word.front })}
          className={styles.statusMenu}
          onAction={(key) => {
            const nextStatus = wordStatuses.find((item) => item === key);
            if (!nextStatus) return;
            setOpen(false);
            onChange(word, nextStatus);
          }}
        >
          {wordStatuses.map((item) => (
            <MenuItem
              key={item}
              id={item}
              textValue={t(statusLabelKey[item])}
              className={styles.statusMenuItem}
            >
              <span className={`${styles.statusDot} ${statusDotClass(item)}`} aria-hidden='true' />
              <span className={styles.statusMenuItemLabel}>{t(statusLabelKey[item])}</span>
              {status === item && (
                <span className={styles.statusCheck} aria-hidden='true'>
                  <Icon name='check' size={14} />
                </span>
              )}
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

const WordTable = ({
  words,
  frontLanguage,
  backLanguage,
  searchable = false,
  sortable = false,
  draggable = false,
  onReorder,
  onEdit,
  onStatusChange,
  onDelete,
  onToggleHidden,
  onAddWord,
}: WordTableProps) => {
  const { t, intlLocale } = useI18n();
  const [query, setQuery] = useState('');
  const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor | null>(null);
  const canDrag = draggable && Boolean(onReorder);
  const hasActions = Boolean(onEdit || onDelete || onToggleHidden);
  const hasQuery = searchable && Boolean(query.trim());
  const noResults = hasQuery && words.length > 0;

  const displayWords = useMemo(() => {
    const filtered = searchable ? filterWords(words, query, intlLocale) : words;
    if (!sortable || !sortDescriptor) return filtered;
    const column = parseWordSortColumn(sortDescriptor.column);
    if (!column) return filtered;

    return sortWords(
      filtered,
      {
        column,
        direction: sortDescriptor.direction === 'descending' ? 'descending' : 'ascending',
      },
      intlLocale,
    );
  }, [intlLocale, query, searchable, sortDescriptor, sortable, words]);

  function handleReorder(event: DroppableCollectionReorderEvent) {
    if (!onReorder || event.target.type !== 'item') return;

    const visibleIds = displayWords.map((word) => word.id);
    const draggedIds = visibleIds.filter((id) => event.keys.has(id));
    const targetId = String(event.target.key);
    if (!draggedIds.length || !visibleIds.includes(targetId)) return;

    const remaining = visibleIds.filter((id) => !event.keys.has(id));
    let insertIndex = remaining.indexOf(targetId);
    if (insertIndex === -1) return;
    if (event.target.dropPosition !== 'before') insertIndex += 1;

    const reorderedVisibleIds = [
      ...remaining.slice(0, insertIndex),
      ...draggedIds,
      ...remaining.slice(insertIndex),
    ];

    // Manual ordering takes over after a drag; keeping an active sort would
    // immediately re-sort the rows and make the drop look ignored.
    if (sortDescriptor) setSortDescriptor(null);
    onReorder(reorderWordIds(words, reorderedVisibleIds));
  }

  const { dragAndDropHooks } = useDragAndDrop<Word>({
    getItems: canDrag
      ? (keys) => [...keys].map((key) => ({ 'text/plain': String(key) }))
      : undefined,
    onReorder: canDrag ? handleReorder : undefined,
    pointerDragSource: 'handle',
    renderDropIndicator: (target: DropTarget) => (
      <DropIndicator target={target} className={styles.dropIndicator}>
        <span className={styles.dropIndicatorLine} />
      </DropIndicator>
    ),
  });

  return (
    <div className={styles.wordTable}>
      {searchable && (
        <div className={styles.toolbar}>
          <SearchField
            aria-label={t('wordList.searchAria')}
            value={query}
            onChange={setQuery}
            className={styles.searchField}
          >
            <Icon name='search' size={17} />
            <Input className={styles.searchInput} placeholder={t('wordList.searchPlaceholder')} />
            <AriaButton
              className={styles.searchClear}
              aria-label={t('wordList.clearSearch')}
              onPress={() => setQuery('')}
            >
              <Icon name='close' size={14} />
            </AriaButton>
          </SearchField>
        </div>
      )}

      <ResizableTableContainer className={styles.tableCard}>
        <Table
          aria-label={t('wordList.tableAria')}
          className={styles.table}
          sortDescriptor={sortable ? (sortDescriptor ?? undefined) : undefined}
          onSortChange={sortable ? setSortDescriptor : undefined}
          dragAndDropHooks={canDrag ? dragAndDropHooks : undefined}
        >
          <TableHeader className={styles.thead}>
            <Column
              id='word'
              isRowHeader
              allowsSorting={sortable}
              defaultWidth='3fr'
              minWidth={120}
              className={styles.column}
            >
              <span className={styles.columnLabel}>
                {t('wordList.col.word')}
                {sortable && (
                  <span className={styles.sortIcon}>
                    <Icon name='chevronDown' size={12} />
                  </span>
                )}
              </span>
              <ColumnResizer className={styles.resizer} aria-label={t('wordList.resizeAria')} />
            </Column>

            <Column
              id='translation'
              allowsSorting={sortable}
              defaultWidth='3fr'
              minWidth={140}
              className={styles.column}
            >
              <span className={styles.columnLabel}>
                {t('wordList.col.translation')}
                {sortable && (
                  <span className={styles.sortIcon}>
                    <Icon name='chevronDown' size={12} />
                  </span>
                )}
              </span>
              <ColumnResizer className={styles.resizer} aria-label={t('wordList.resizeAria')} />
            </Column>

            <Column
              id='status'
              allowsSorting={sortable}
              defaultWidth='1fr'
              minWidth={110}
              className={styles.column}
            >
              <span className={styles.columnLabel}>
                {t('wordList.col.knowledge')}
                {sortable && (
                  <span className={styles.sortIcon}>
                    <Icon name='chevronDown' size={12} />
                  </span>
                )}
              </span>
              <ColumnResizer className={styles.resizer} aria-label={t('wordList.resizeAria')} />
            </Column>

            {hasActions && (
              <Column
                id='actions'
                defaultWidth={148}
                minWidth={112}
                className={`${styles.column} ${styles.actionsColumn}`}
              >
                <span className={styles.columnLabel}>{t('wordList.col.actions')}</span>
                <ColumnResizer className={styles.resizer} aria-label={t('wordList.resizeAria')} />
              </Column>
            )}
          </TableHeader>

          <TableBody
            items={displayWords}
            className={styles.tbody}
            renderEmptyState={() =>
              noResults ? (
                <div className={styles.noResults}>
                  <span className='empty-mark'>
                    <Icon name='search' size={22} />
                  </span>
                  <h3>{t('wordList.noResultsTitle')}</h3>
                  <p>{t('wordList.noResultsText')}</p>
                  <AriaButton className={styles.clearResults} onPress={() => setQuery('')}>
                    {t('wordList.clearSearch')}
                  </AriaButton>
                </div>
              ) : (
                <EmptyWords onAddWord={onAddWord} />
              )
            }
          >
            {(word) => {
              const status = getWordStatus(word);
              const wordFrontLanguage = resolveWordLanguage(word.frontLanguage, frontLanguage);
              const wordBackLanguage = resolveWordLanguage(word.backLanguage, backLanguage);

              return (
                <Row id={word.id} textValue={word.front} className={styles.row}>
                  <Cell>
                    <span className={styles.wordCell}>
                      {canDrag && (
                        <AriaButton slot='drag' className={styles.dragHandle}>
                          <Icon name='grip' size={16} />
                        </AriaButton>
                      )}
                      <strong>{word.front}</strong>
                      <PronunciationButton
                        text={word.front}
                        language={wordFrontLanguage}
                        className={styles.wordSound}
                      />
                    </span>
                  </Cell>

                  <Cell>
                    <span className={`${styles.wordCell} ${styles.wordCellBack}`}>
                      <span className={styles.wordBack}>{word.back}</span>
                      <PronunciationButton
                        text={word.back}
                        language={wordBackLanguage}
                        className={styles.wordSound}
                      />
                    </span>
                  </Cell>

                  <Cell>
                    {onStatusChange ? (
                      <WordStatusMenu word={word} onChange={onStatusChange} />
                    ) : (
                      <span className={`${styles.levelPill} ${statusClass(word)}`}>
                        <i />
                        {t(statusLabelKey[status])}
                      </span>
                    )}
                  </Cell>

                  {hasActions && (
                    <Cell>
                      <div className={styles.wordActions}>
                        {onEdit && (
                          <button
                            type='button'
                            className={`icon-button ${styles.wordEdit}`}
                            onClick={() => onEdit(word)}
                            aria-label={t('word.editAria', { word: word.front })}
                            title={t('word.editTitle')}
                          >
                            <Icon name='pencil' size={17} />
                          </button>
                        )}

                        {onToggleHidden && (
                          <button
                            type='button'
                            className={`icon-button ${styles.wordHide}`}
                            onClick={() => onToggleHidden(word)}
                            aria-label={
                              word.hidden
                                ? t('word.showAria', { word: word.front })
                                : t('word.hideAria', { word: word.front })
                            }
                            title={word.hidden ? t('word.showTitle') : t('word.hideTitle')}
                          >
                            <Icon name={word.hidden ? 'eyeOff' : 'eye'} size={17} />
                          </button>
                        )}

                        {onDelete && (
                          <button
                            type='button'
                            className={`icon-button ${styles.wordDelete}`}
                            onClick={() => onDelete(word)}
                            aria-label={t('word.deleteAria', { word: word.front })}
                            title={t('word.deleteTitle')}
                          >
                            <Icon name='trash' size={17} />
                          </button>
                        )}
                      </div>
                    </Cell>
                  )}
                </Row>
              );
            }}
          </TableBody>
        </Table>
      </ResizableTableContainer>
    </div>
  );
};

export default WordTable;

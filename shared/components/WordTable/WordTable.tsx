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
  type Key,
  type SortDescriptor,
} from 'react-aria-components';
import { resolveWordLanguage } from '@/lib/languages';
import type { Word } from '@/lib/types';
import {
  filterWords,
  formatDueDateTime,
  formatRelativeDueTime,
  getWordDueAt,
  getWordRepeatStatus,
  getWordStatus,
  parseWordSortColumn,
  reorderWordIds,
  sortWords,
  type WordStatus,
} from '@/lib/word-table';
import EmptyWords from '@/shared/components/EmptyWords/EmptyWords';
import { Icon } from '@/shared/components/Icon/Icon';
import { PronunciationButton } from '@/shared/components/PronunciationButton/PronunciationButton';
import { StatusIndicator } from '@/shared/components/StatusIndicator/StatusIndicator';
import { useOutsideClickDismiss } from '@/shared/hooks/useOutsideClickDismiss';
import { useI18n } from '@/shared/i18n';
import styles from './WordTable.module.scss';
import { FilterMenu } from '../FilterMenu/FilterMenu';
import {
  matchesStudySelection,
  StudyFilter,
  type StudyFilter as StudyFilterType,
} from '@/lib/study';
import { filterIcons } from '@/screens/StudyScreen/studyIcons';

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

type WordActionsMenuProps = {
  word: Word;
  onEdit?: (word: Word) => void;
  onToggleHidden?: (word: Word) => void;
  onDelete?: (word: Word) => void;
};

function WordActionsMenu({ word, onEdit, onToggleHidden, onDelete }: WordActionsMenuProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const actionsLabel = t('word.actionsAria', { word: word.front });

  useOutsideClickDismiss(open, () => setOpen(false), triggerRef, popoverRef);

  function handleAction(key: Key) {
    setOpen(false);

    if (key === 'edit') onEdit?.(word);
    else if (key === 'toggleHidden') onToggleHidden?.(word);
    else if (key === 'delete') onDelete?.(word);
  }

  return (
    <div className={styles.wordActionsMenu}>
      <MenuTrigger isOpen={open} onOpenChange={setOpen}>
        <AriaButton
          ref={triggerRef}
          className={`icon-button ${styles.wordActionsMenuButton}`}
          aria-label={actionsLabel}
        >
          <Icon name='more' size={18} />
        </AriaButton>

        <Popover
          ref={popoverRef}
          className={styles.actionsPopover}
          placement='bottom end'
          offset={4}
          isNonModal
        >
          <Menu aria-label={actionsLabel} className={styles.actionsMenu} onAction={handleAction}>
            {onEdit && (
              <MenuItem
                id='edit'
                textValue={t('word.editTitle')}
                className={styles.actionsMenuItem}
              >
                <Icon name='pencil' size={15} />
                {t('word.editTitle')}
              </MenuItem>
            )}

            {onToggleHidden && (
              <MenuItem
                id='toggleHidden'
                textValue={t(word.hidden ? 'word.showTitle' : 'word.hideTitle')}
                className={styles.actionsMenuItem}
              >
                <Icon name={word.hidden ? 'eyeOff' : 'eye'} size={15} />
                {t(word.hidden ? 'word.showTitle' : 'word.hideTitle')}
              </MenuItem>
            )}

            {onDelete && (
              <MenuItem
                id='delete'
                textValue={t('word.deleteTitle')}
                className={`${styles.actionsMenuItem} ${styles.actionsMenuDelete}`}
              >
                <Icon name='trash' size={15} />
                {t('word.deleteTitle')}
              </MenuItem>
            )}
          </Menu>
        </Popover>
      </MenuTrigger>
    </div>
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
  const [selectedFilters, setSelectedFilters] = useState<StudyFilterType[]>([]);
  const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor | null>(null);
  const [now] = useState(() => Date.now());
  const canDrag = draggable && Boolean(onReorder);
  const hasActions = Boolean(onEdit || onDelete || onToggleHidden);
  const hasQuery = searchable && Boolean(query.trim());

  const displayWords = useMemo(() => {
    const filteredByStudy =
      selectedFilters.length === 0
        ? words
        : words.filter((word) => matchesStudySelection(word, now, { filters: selectedFilters }));

    const filtered = searchable ? filterWords(filteredByStudy, query, intlLocale) : filteredByStudy;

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
      now,
    );
  }, [intlLocale, now, query, searchable, selectedFilters, sortDescriptor, sortable, words]);

  const noResults =
    displayWords.length === 0 && words.length > 0 && (hasQuery || selectedFilters.length > 0);
  // Deck language changes do not mutate word objects, so remount the rows to
  // refresh pronunciation buttons that depend on the deck-level languages.
  const languageKey = `${frontLanguage ?? ''}:${backLanguage ?? ''}`;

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
          <FilterMenu
            options={Object.values(StudyFilter)
              .filter((filter) => filter !== StudyFilter.All)
              .map((filter) => ({
                id: filter,
                label: t(`study.filter.${filter}`),
                icon: filterIcons[filter],
              }))}
            selectedOptions={selectedFilters}
            onChange={setSelectedFilters}
            ariaLabel={t('study.filterLabel')}
            clearLabel={t('study.clearFilters')}
            trigger={<Icon name='settings2' size={18} />}
            triggerClassName={styles.mobileFilterButton}
            className={styles.mobileFilter}
            renderOption={(option) => (
              <>
                {option.icon && <Icon name={option.icon} size={15} />}
                <span>{option.label}</span>
              </>
            )}
          />
          <SearchField
            aria-label={t('wordList.searchAria')}
            value={query}
            onChange={setQuery}
            className={styles.searchField}
          >
            <Icon name='search' size={18} />
            <Input className={styles.searchInput} placeholder={t('wordList.searchPlaceholder')} />
            {query && (
              <button
                type='button'
                className={`icon-button ${styles.searchClear}`}
                aria-label='Clear search'
                onClick={() => setQuery('')}
              >
                <Icon name='close' size={16} />
              </button>
            )}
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
                    <Icon name='chevronDown' size={14} />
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
                    <Icon name='chevronDown' size={14} />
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
                    <Icon name='chevronDown' size={14} />
                  </span>
                )}
              </span>
              <ColumnResizer className={styles.resizer} aria-label={t('wordList.resizeAria')} />
            </Column>

            <Column
              id='repeat'
              allowsSorting={sortable}
              defaultWidth='1fr'
              minWidth={118}
              className={styles.column}
            >
              <span className={styles.columnLabel}>
                {t('wordList.col.repeat')}
                {sortable && (
                  <span className={styles.sortIcon}>
                    <Icon name='chevronDown' size={14} />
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
              </Column>
            )}
          </TableHeader>

          <TableBody
            key={languageKey}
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
                </div>
              ) : (
                <EmptyWords onAddWord={onAddWord} />
              )
            }
          >
            {(word) => {
              const status = getWordStatus(word);
              const repeatStatus = getWordRepeatStatus(word, now);
              const dueAt = getWordDueAt(word);
              const repeatLabel =
                repeatStatus === 'now'
                  ? t('word.repeat.now')
                  : formatRelativeDueTime(dueAt ?? now, now, intlLocale);
              const repeatTitle =
                repeatStatus === 'now' || dueAt === null
                  ? repeatLabel
                  : t('word.repeat.dueAt', { date: formatDueDateTime(dueAt, intlLocale) });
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
                    <StatusIndicator
                      status={status}
                      editable={Boolean(onStatusChange)}
                      onChange={
                        onStatusChange
                          ? (nextStatus) => onStatusChange(word, nextStatus)
                          : undefined
                      }
                      ariaLabel={
                        onStatusChange ? t('word.statusAria', { word: word.front }) : undefined
                      }
                    />
                  </Cell>

                  <Cell>
                    <span className={styles.repeatCell}>
                      {word.hidden && (
                        <span
                          className={styles.hiddenIndicator}
                          title={t('study.filter.hidden')}
                          aria-hidden='true'
                        >
                          <Icon name='eyeClosed' size={18} />
                        </span>
                      )}
                      <StatusIndicator
                        status={repeatStatus}
                        dot={false}
                        label={repeatLabel}
                        title={repeatTitle}
                        className={styles.repeatIndicator}
                      />
                    </span>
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
                            <Icon name='pencil' size={18} />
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
                            <Icon name={word.hidden ? 'eyeOff' : 'eye'} size={18} />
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
                            <Icon name='trash' size={18} />
                          </button>
                        )}
                      </div>

                      <WordActionsMenu
                        word={word}
                        onEdit={onEdit}
                        onToggleHidden={onToggleHidden}
                        onDelete={onDelete}
                      />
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

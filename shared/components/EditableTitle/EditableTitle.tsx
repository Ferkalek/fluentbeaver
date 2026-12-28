'use client';

import { useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { IconButton } from '@/shared/components/IconButton/IconButton';
import { useI18n } from '@/shared/i18n';

type EditableTitleProps = {
  value: string;
  onSave: (name: string) => void;
  titleAs?: 'h1' | 'span';
  rowClassName?: string;
  titleClassName?: string;
  inputClassName?: string;
  actionsClassName?: string;
  editButtonClassName?: string;
  saveButtonClassName?: string;
  cancelButtonClassName?: string;
  iconSize?: number;
  editIconSize?: number;
  maxLength?: number;
  onEditingChange?: (editing: boolean) => void;
  stopPropagation?: boolean;
  showEditButton?: boolean;
  renderExtraActions?: (editing: boolean, startEditing: () => void) => ReactNode;
};

export function EditableTitle({
  value,
  onSave,
  titleAs = 'span',
  rowClassName,
  titleClassName,
  inputClassName,
  actionsClassName,
  editButtonClassName,
  saveButtonClassName,
  cancelButtonClassName,
  iconSize = 17,
  editIconSize = iconSize,
  maxLength = 70,
  onEditingChange,
  stopPropagation = false,
  showEditButton = true,
  renderExtraActions,
}: EditableTitleProps) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const TitleTag = titleAs;

  function setEditingState(next: boolean) {
    setEditing(next);
    onEditingChange?.(next);
  }

  function startEditing() {
    setDraft(value);
    setEditingState(true);
  }

  function cancelEditing() {
    setDraft(value);
    setEditingState(false);
  }

  function saveName() {
    const name = draft.trim();
    if (!name) return;

    if (name !== value) {
      onSave(name);
    }

    setDraft(name);
    setEditingState(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      saveName();
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      cancelEditing();
    }
  }

  function handleAction(event: MouseEvent, action: () => void) {
    if (stopPropagation) event.stopPropagation();
    action();
  }

  const actions = editing ? (
    <>
      <IconButton
        className={saveButtonClassName}
        icon='check'
        size={iconSize}
        label={t('deckCard.saveAria')}
        title={t('common.save')}
        disabled={!draft.trim()}
        onClick={(event) => handleAction(event, saveName)}
      />
      <IconButton
        className={cancelButtonClassName}
        icon='close'
        size={iconSize}
        label={t('deckCard.cancelAria')}
        title={t('common.cancel')}
        onClick={(event) => handleAction(event, cancelEditing)}
      />
    </>
  ) : (
    <>
      {showEditButton && (
        <IconButton
          className={editButtonClassName}
          icon='pencil'
          size={editIconSize}
          label={t('deckCard.editAria', { name: value })}
          title={t('deckCard.editTitle')}
          onClick={(event) => handleAction(event, startEditing)}
        />
      )}
      {renderExtraActions?.(editing, startEditing)}
    </>
  );

  return (
    <div className={rowClassName}>
      {editing ? (
        <input
          className={inputClassName}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={(event) => event.currentTarget.select()}
          autoFocus
          aria-label={t('deckCard.nameAria')}
          maxLength={maxLength}
        />
      ) : (
        <TitleTag className={titleClassName}>{value}</TitleTag>
      )}

      {actionsClassName ? <div className={actionsClassName}>{actions}</div> : actions}
    </div>
  );
}

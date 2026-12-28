import { useState } from 'react';
import { Button as AriaButton, GridListItem } from 'react-aria-components';
import { Deck } from '@/lib/types';
import { isLearned } from '@/lib/study';

import { ActionMenu } from '@/shared/components/ActionMenu/ActionMenu';
import { EditableTitle } from '@/shared/components/EditableTitle/EditableTitle';
import { Icon } from '@/shared/components/Icon/Icon';
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar';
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

  const wordCount = deck.words.length;
  const known = deck.words.filter((word) => isLearned(word.level)).length;
  const progress = wordCount ? Math.round((known / wordCount) * 100) : 0;

  const coverClass = [styles.deckCover, coverVariants[index % coverVariants.length]]
    .filter(Boolean)
    .join(' ');

  const decoration = decorations[index % decorations.length];

  function handleMenuAction(key: string, startEditing: () => void) {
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
        <EditableTitle
          value={deck.name}
          onSave={(name) => onRename(deck.id, name)}
          rowClassName={styles.deckCardTop}
          actionsClassName={styles.deckCardActions}
          titleClassName={styles.deckTitle}
          inputClassName={styles.deckTitleInput}
          saveButtonClassName={styles.doneButton}
          cancelButtonClassName={styles.closeButton}
          iconSize={17}
          showEditButton={false}
          stopPropagation
          onEditingChange={setEditing}
          renderExtraActions={(isEditing, startEditing) =>
            isEditing ? null : (
              <ActionMenu
                ariaLabel={t('deckCard.menuAria', { name: deck.name })}
                trigger={<Icon name='more' size={18} />}
                triggerClassName={`icon-button ${styles.cardMenuButton}`}
                items={[
                  { id: 'rename', label: t('deckCard.rename'), icon: 'pencil' },
                  { id: 'add', label: t('deckCard.addWords'), icon: 'plus' },
                  { id: 'delete', label: t('deckCard.delete'), icon: 'trash', danger: true },
                ]}
                onAction={(key) => handleMenuAction(key, startEditing)}
                stopTriggerPropagation
                minWidth={170}
              />
            )
          }
        />

        <div className={styles.deckMeta}>
          <span>
            <Icon name='cards' size={15} />
            {wordsCount(wordCount)}
          </span>

          <span className={styles.metaDivider} />

          <span>{t('deckCard.learned', { count: known })}</span>
        </div>

        <ProgressBar value={progress} className={styles.progressLine} />

        <div className={styles.progressCaption}>
          <span>{t('deckCard.progress')}</span>
          <span>{progress}%</span>
        </div>
      </div>
    </GridListItem>
  );
};

export default DeckCard;

import { useState, type KeyboardEvent } from 'react';
import { BackLink } from '@/shared/components/BackLink/BackLink';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { useI18n } from '@/shared/i18n';
import styles from '../../DeckDetailScreen.module.scss';

type DeckHeaderProps = {
  deckName: string;
  wordCount: number;
  canBeginStudy: boolean;
  onBack: () => void;
  onAddWord: () => void;
  onBeginStudy: () => void;
  onRename: (name: string) => void;
};

const DeckHeader = ({
  deckName,
  wordCount,
  canBeginStudy,
  onBack,
  onAddWord,
  onBeginStudy,
  onRename,
}: DeckHeaderProps) => {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(deckName);

  function startEditing() {
    setDraftName(deckName);
    setEditing(true);
  }

  function cancelEditing() {
    setDraftName(deckName);
    setEditing(false);
  }

  function saveName() {
    const name = draftName.trim();
    if (!name) return;

    if (name !== deckName) {
      onRename(name);
    }

    setDraftName(name);
    setEditing(false);
  }

  function handleTitleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      saveName();
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      cancelEditing();
    }
  }

  return (
    <>
      <BackLink onClick={onBack} />

      <div className={styles.detailHeading}>
        <div className={styles.detailHeadingCopy}>
          <p className='eyebrow section-eyebrow'>{t('deck.eyebrow')}</p>

          <div className={styles.detailTitleRow}>
            {editing ? (
              <>
                <input
                  className={styles.detailTitleInput}
                  value={draftName}
                  onChange={(event) => setDraftName(event.target.value)}
                  onKeyDown={handleTitleKeyDown}
                  onFocus={(event) => event.currentTarget.select()}
                  autoFocus
                  aria-label={t('deckCard.nameAria')}
                  maxLength={70}
                />

                <button
                  type='button'
                  className={`icon-button ${styles.titleDoneButton}`}
                  aria-label={t('deckCard.saveAria')}
                  title={t('common.save')}
                  disabled={!draftName.trim()}
                  onClick={saveName}
                >
                  <Icon name='check' size={18} />
                </button>

                <button
                  type='button'
                  className={`icon-button ${styles.titleCloseButton}`}
                  aria-label={t('deckCard.cancelAria')}
                  title={t('common.cancel')}
                  onClick={cancelEditing}
                >
                  <Icon name='close' size={18} />
                </button>
              </>
            ) : (
              <>
                <h1>{deckName}</h1>

                <button
                  type='button'
                  className={`icon-button ${styles.titleEditButton}`}
                  aria-label={t('deckCard.editAria', { name: deckName })}
                  title={t('deckCard.editTitle')}
                  onClick={startEditing}
                >
                  <Icon name='pencil' size={17} />
                </button>
              </>
            )}
          </div>

          <p className={styles.detailSubtitle}>{t('deck.subtitle', { count: wordCount })}</p>
        </div>

        <div className={styles.detailActions}>
          <Button variant='outline' onClick={onAddWord}>
            <Icon name='plus' size={18} />
            {t('deck.addWord')}
          </Button>

          <Button variant='primary' disabled={!canBeginStudy} onClick={onBeginStudy}>
            <Icon name='trainer' size={18} />
            {t('deck.begin')}
          </Button>
        </div>
      </div>
    </>
  );
};

export default DeckHeader;

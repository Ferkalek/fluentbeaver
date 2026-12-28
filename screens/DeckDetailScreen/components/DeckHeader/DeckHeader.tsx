import { BackLink } from '@/shared/components/BackLink/BackLink';
import { Button } from '@/shared/components/Button/Button';
import { EditableTitle } from '@/shared/components/EditableTitle/EditableTitle';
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

  return (
    <>
      <BackLink onClick={onBack} />

      <div className={styles.detailHeading}>
        <div className={styles.detailHeadingCopy}>
          <p className='eyebrow section-eyebrow'>{t('deck.eyebrow')}</p>

          <EditableTitle
            value={deckName}
            onSave={onRename}
            titleAs='h1'
            rowClassName={styles.detailTitleRow}
            inputClassName={styles.detailTitleInput}
            editButtonClassName={styles.titleEditButton}
            saveButtonClassName={styles.titleDoneButton}
            cancelButtonClassName={styles.titleCloseButton}
            iconSize={18}
            editIconSize={17}
          />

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

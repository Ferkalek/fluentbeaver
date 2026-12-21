import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import styles from '../../DeckDetailScreen.module.scss';

type DeckHeaderProps = {
  deckName: string;
  wordCount: number;
  canBeginStudy: boolean;
  onBack: () => void;
  onAddWord: () => void;
  onBeginStudy: () => void;
};

const DeckHeader = ({
  deckName,
  wordCount,
  canBeginStudy,
  onBack,
  onAddWord,
  onBeginStudy,
}: DeckHeaderProps) => {
  return (
    <>
      <button type='button' className='back-link' onClick={onBack}>
        <Icon name='back' size={18} />
        Усі колоди
      </button>

      <div className={styles.detailHeading}>
        <div>
          <p className='eyebrow section-eyebrow'>КОЛОДА</p>
          <h1>{deckName}</h1>
          <p className={styles.detailSubtitle}>{wordCount} слів і фраз у цій колоді</p>
        </div>

        <div className={styles.detailActions}>
          <Button variant='outline' onClick={onAddWord}>
            <Icon name='plus' size={18} />
            Додати слово
          </Button>

          <Button variant='primary' disabled={!canBeginStudy} onClick={onBeginStudy}>
            <Icon name='book' size={18} />
            Почати навчання
          </Button>
        </div>
      </div>
    </>
  );
};

export default DeckHeader;

import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import styles from '../../DeckDetailScreen.module.scss';

type EmptyWordsProps = {
  onAddWord: () => void;
};

const EmptyWords = ({ onAddWord }: EmptyWordsProps) => {
  return (
    <div className={styles.emptyWords}>
      <span className='empty-mark'>
        <Icon name='cards' size={22} />
      </span>

      <h3>Тут поки немає слів</h3>

      <p>Додай перше слово вручну або імпортуй список із Google Таблиці.</p>

      <Button variant='primary' onClick={onAddWord}>
        <Icon name='plus' size={17} />
        Додати слово
      </Button>
    </div>
  );
};

export default EmptyWords;

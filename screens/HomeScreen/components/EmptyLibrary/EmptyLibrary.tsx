import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';

import styles from '../../HomeScreen.module.scss';

type EmptyLibraryProps = {
  hasQuery: boolean;
  onCreateDeck: () => void;
};

const EmptyLibrary = ({ hasQuery, onCreateDeck }: EmptyLibraryProps) => {
  return (
    <div className={styles.emptyLibrary}>
      <div className='empty-mark'>
        <Icon name={hasQuery ? 'search' : 'book'} size={25} />
      </div>

      <h3>{hasQuery ? 'Нічого не знайдено' : 'Твоя перша колода чекає'}</h3>

      <p>
        {hasQuery
          ? 'Спробуй інший пошуковий запит.'
          : 'Створи колоду вручну або імпортуй слова з Google Таблиці.'}
      </p>

      {!hasQuery && (
        <Button variant='primary' onClick={onCreateDeck}>
          <Icon name='plus' size={18} />
          Створити колоду
        </Button>
      )}
    </div>
  );
};

export default EmptyLibrary;

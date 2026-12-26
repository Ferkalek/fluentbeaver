import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { useI18n } from '@/shared/i18n';

import styles from '../../HomeScreen.module.scss';

type EmptyLibraryProps = {
  hasQuery: boolean;
  onCreateDeck: () => void;
};

const EmptyLibrary = ({ hasQuery, onCreateDeck }: EmptyLibraryProps) => {
  const { t } = useI18n();
  return (
    <div className={styles.emptyLibrary}>
      <div className='empty-mark'>
        <Icon name={hasQuery ? 'search' : 'book'} size={25} />
      </div>

      <h3>{hasQuery ? t('home.empty.notFoundTitle') : t('home.empty.firstTitle')}</h3>

      <p>
        {hasQuery ? t('home.empty.notFoundText') : t('home.empty.firstText')}
      </p>

      {!hasQuery && (
        <Button variant='primary' onClick={onCreateDeck}>
          <Icon name='plus' size={18} />
          {t('home.empty.cta')}
        </Button>
      )}
    </div>
  );
};

export default EmptyLibrary;

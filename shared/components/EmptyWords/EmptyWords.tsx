import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { useI18n } from '@/shared/i18n';

import styles from './EmptyWords.module.scss';

type EmptyWordsProps = {
  onAddWord?: () => void;
};

const EmptyWords = ({ onAddWord }: EmptyWordsProps) => {
  const { t } = useI18n();
  return (
    <div className={styles.emptyWords}>
      <span className='empty-mark'>
        <Icon name='cards' size={22} />
      </span>

      <h3>{t('emptyWords.title')}</h3>

      <p>{t('emptyWords.text')}</p>

      {onAddWord && (
        <Button variant='primary' onClick={onAddWord}>
          <Icon name='plus' size={17} />
          {t('emptyWords.add')}
        </Button>
      )}
    </div>
  );
};

export default EmptyWords;

import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { useI18n } from '@/shared/i18n';

import styles from '../../StudyScreen.module.scss';

type StudyFinishedProps = {
  wordCount: number;
  onBack: () => void;
  onRepeat: () => void;
};

const StudyFinished = ({ wordCount, onBack, onRepeat }: StudyFinishedProps) => {
  const { t, wordsCount } = useI18n();
  return (
    <div className={styles.studyFinished}>
      <span className={styles.finishedMark}>
        <Icon name='check' size={27} />
      </span>

      <p className='eyebrow section-eyebrow'>{t('studyFinished.eyebrow')}</p>

      <h1>{t('studyFinished.title')}</h1>

      <p>
        {t('studyFinished.text', { words: wordsCount(wordCount) })}
      </p>

      <div className={styles.finishedActions}>
        <Button variant='outline' onClick={onBack}>
          {t('studyFinished.back')}
        </Button>

        <Button variant='primary' onClick={onRepeat}>
          {t('studyFinished.repeat')}
        </Button>
      </div>
    </div>
  );
};

export default StudyFinished;

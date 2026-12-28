import type { StudySessionStats } from '@/lib/study';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { useI18n } from '@/shared/i18n';

import styles from '../../StudyScreen.module.scss';

type StudyFinishedProps = {
  wordCount: number;
  stats: StudySessionStats;
  empty?: boolean;
  onBack: () => void;
  onRepeat: () => void;
};

const StudyFinished = ({
  wordCount,
  stats,
  empty = false,
  onBack,
  onRepeat,
}: StudyFinishedProps) => {
  const { t, cardsCount } = useI18n();

  if (empty) {
    return (
      <div className={`${styles.studyFinished} ${styles.studyEmpty}`}>
        <span className={`${styles.finishedMark} ${styles.emptyMark}`}>
          <Icon name='search' size={24} />
        </span>

        <h1>{t('studyEmpty.title')}</h1>

        <p>{t('studyEmpty.text')}</p>

        <div className={styles.finishedActions}>
          <Button variant='outline' onClick={onBack}>
            <Icon name='back' size={17} />
            {t('studyFinished.back')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.studyFinished}>
      <span className={styles.finishedMark}>
        <Icon name='check' size={27} />
      </span>

      <p className='eyebrow section-eyebrow'>{t('studyFinished.eyebrow')}</p>

      <h1>{t('studyFinished.title')}</h1>

      <div className={styles.finishedStats}>
        <p className={styles.finishedSentence}>
          {t('studyFinished.text', { cards: cardsCount(wordCount) })}
        </p>

        <div className={styles.finishedStatList}>
          <span className={`${styles.finishedStat} ${styles.finishedStatAgain}`}>
            <Icon name='close' size={14} />
            <strong>{stats.again}</strong>
            {t('stats.status.again')}
          </span>
          <span className={`${styles.finishedStat} ${styles.finishedStatHard}`}>
            <Icon name='help' size={14} />
            <strong>{stats.hard}</strong>
            {t('rating.hard')}
          </span>
          <span className={`${styles.finishedStat} ${styles.finishedStatGood}`}>
            <Icon name='check' size={14} />
            <strong>{stats.good}</strong>
            {t('rating.good')}
          </span>
          {stats.learned > 0 && (
            <span className={`${styles.finishedStat} ${styles.finishedStatLearned}`}>
              <Icon name='trainer' size={14} />
              <strong>+{stats.learned}</strong>
              {t('stats.status.learned')}
            </span>
          )}
        </div>
      </div>

      <div className={styles.finishedActions}>
        <Button variant='outline' onClick={onBack}>
          <Icon name='back' size={17} />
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

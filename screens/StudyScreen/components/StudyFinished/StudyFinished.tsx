import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';

import styles from '../../StudyScreen.module.scss';

type StudyFinishedProps = {
  wordCount: number;
  onBack: () => void;
  onRepeat: () => void;
};

const StudyFinished = ({ wordCount, onBack, onRepeat }: StudyFinishedProps) => {
  return (
    <div className={styles.studyFinished}>
      <span className={styles.finishedMark}>
        <Icon name='check' size={27} />
      </span>

      <p className='eyebrow section-eyebrow'>ЧУДОВА РОБОТА</p>

      <h1>На сьогодні досить.</h1>

      <p>
        Ти повторив {wordCount} {wordCount === 1 ? 'слово' : 'слів'}. Прогрес уже збережено на цьому
        пристрої.
      </p>

      <div className={styles.finishedActions}>
        <Button variant='outline' onClick={onBack}>
          До колоди
        </Button>

        <Button variant='primary' onClick={onRepeat}>
          Повторити ще
        </Button>
      </div>
    </div>
  );
};

export default StudyFinished;

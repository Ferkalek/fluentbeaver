'use client';

import { BackLink } from '@/shared/components/BackLink/BackLink';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';

import { useStudySession } from './hooks/useStudySession';
import { useStudyCard } from './hooks/useStudyCard';

import StudyProgress from './components/StudyProgress/StudyProgress';
import Flashcard from './components/Flashcard/Flashcard';
import RatingArea from './components/RatingArea/RatingArea';
import StudyFinished from './components/StudyFinished/StudyFinished';

import styles from './StudyScreen.module.scss';

const StudyScreen = () => {
  const { deck, session, currentWord, ready, rateWord, repeatStudy, goToDeck, goToLibrary } =
    useStudySession();

  const { revealed, revealAnswer, toggleAnswer, resetCard } = useStudyCard();

  if (!ready || !deck || !session) return null;

  return (
    <>
      <BackLink onClick={goToLibrary} />
      <section className={styles.studyScreen}>
        <StudyProgress current={session.index} total={session.queue.length} />

        {currentWord ? (
          <>
            <Flashcard word={currentWord} revealed={revealed} onToggle={toggleAnswer} />

            {revealed ? (
              <RatingArea onRate={(level) => rateWord(level, resetCard)} />
            ) : (
              <Button variant='primary' className={styles.revealButton} onClick={revealAnswer}>
                Показати переклад
                <Icon name='arrow' size={18} />
              </Button>
            )}
          </>
        ) : (
          <StudyFinished
            wordCount={session.queue.length}
            onBack={goToDeck}
            onRepeat={() => repeatStudy(resetCard)}
          />
        )}
      </section>
    </>
  );
};

export default StudyScreen;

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
  const {
    deck,
    session,
    currentWord,
    ready,
    rateWord,
    toggleCurrentWordHidden,
    toggleHiddenCards,
    goToPreviousWord,
    goToNextWord,
    repeatStudy,
    goToDeck,
  } = useStudySession();

  const { revealed, revealAnswer, toggleAnswer, resetCard } = useStudyCard();

  if (!ready || !deck || !session) return null;

  const isFirstWord = session.index === 0;
  const isLastWord = session.index >= session.queue.length - 1;
  const hiddenCount = deck.words.filter((word) => word.hidden).length;

  return (
    <>
      <BackLink label='Колода' onClick={goToDeck} />
      <section className={styles.studyScreen}>
        <StudyProgress current={session.index} total={session.queue.length} />

        {hiddenCount > 0 && (
          <button
            type='button'
            className={styles.hiddenToggle}
            onClick={toggleHiddenCards}
            aria-pressed={session.includeHidden}
          >
            <Icon name={session.includeHidden ? 'eye' : 'eyeOff'} size={16} />
            {session.includeHidden ? 'Сховати приховані' : `Показати приховані (${hiddenCount})`}
          </button>
        )}

        {currentWord ? (
          <>
            <Flashcard
              word={currentWord}
              revealed={revealed}
              onToggle={toggleAnswer}
              onToggleHidden={toggleCurrentWordHidden}
            />
            {revealed && <p className={styles.ratingTip}>Наскільки добре згадав?</p>}
            <div className={styles.studyControls}>
              <Button
                type='button'
                variant='outline'
                className={styles.navButton}
                onClick={() => goToPreviousWord(resetCard)}
                disabled={isFirstWord}
                aria-label='Попереднє слово'
              >
                <Icon name='back' size={19} />
              </Button>

              <div className={styles.studyAction}>
                {revealed ? (
                  <RatingArea onRate={(level) => rateWord(level, resetCard)} />
                ) : (
                  <Button variant='primary' className={styles.revealButton} onClick={revealAnswer}>
                    Показати переклад
                    <Icon name='arrow' size={18} />
                  </Button>
                )}
              </div>

              <Button
                type='button'
                variant='outline'
                className={styles.navButton}
                onClick={() => goToNextWord(resetCard)}
                disabled={isLastWord}
                aria-label='Наступне слово'
              >
                <Icon name='arrow' size={19} />
              </Button>
            </div>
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

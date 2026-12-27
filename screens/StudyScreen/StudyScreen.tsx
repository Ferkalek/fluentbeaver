'use client';

import { BackLink } from '@/shared/components/BackLink/BackLink';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { isLearned } from '@/lib/study';
import { useI18n } from '@/shared/i18n';

import { useStudySession } from './hooks/useStudySession';
import { useStudyCard } from './hooks/useStudyCard';

import StudyProgress from './components/StudyProgress/StudyProgress';
import Flashcard from './components/Flashcard/Flashcard';
import RatingArea from './components/RatingArea/RatingArea';
import StudyFinished from './components/StudyFinished/StudyFinished';

import styles from './StudyScreen.module.scss';

const StudyScreen = () => {
  const { t } = useI18n();
  const {
    deck,
    session,
    currentWord,
    ready,
    rateWord,
    toggleCurrentWordHidden,
    toggleHiddenCards,
    toggleLearnedCards,
    toggleAllCards,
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
  const learnedCount = deck.words.filter(
    (word) => isLearned(word.level) && !word.hidden,
  ).length;
  const queuedIds = new Set(session.queue);
  const hasUnqueuedCards = deck.words.some((word) => !queuedIds.has(word.id));

  return (
    <div className={styles.studyPage}>
      <BackLink label={t('study.deck')} onClick={goToDeck} />
      <section className={styles.studyScreen}>
        <StudyProgress
          current={session.index}
          total={session.queue.length}
          onClose={goToDeck}
        />

        {(session.includeAll || hasUnqueuedCards) && (
          <div className={styles.studyToggles}>
            <button
              type='button'
              className={styles.hiddenToggle}
              onClick={toggleAllCards}
              aria-pressed={session.includeAll}
            >
              <Icon name='cards' size={16} />
              {session.includeAll
                ? t('study.showScheduled')
                : t('study.showAll', { count: deck.words.length })}
            </button>

            {!session.includeAll && hiddenCount > 0 && (
              <button
                type='button'
                className={styles.hiddenToggle}
                onClick={toggleHiddenCards}
                aria-pressed={session.includeHidden}
              >
                <Icon name={session.includeHidden ? 'eye' : 'eyeOff'} size={16} />
                {session.includeHidden
                  ? t('study.hideHidden')
                  : t('study.showHidden', { count: hiddenCount })}
              </button>
            )}

            {!session.includeAll && learnedCount > 0 && (
              <button
                type='button'
                className={styles.hiddenToggle}
                onClick={toggleLearnedCards}
                aria-pressed={session.includeLearned}
              >
                <Icon name='trainer' size={16} />
                {session.includeLearned
                  ? t('study.hideLearned')
                  : t('study.showLearned', { count: learnedCount })}
              </button>
            )}
          </div>
        )}

        {currentWord ? (
          <>
            <Flashcard
              word={currentWord}
              frontLanguage={deck.frontLanguage}
              backLanguage={deck.backLanguage}
              revealed={revealed}
              onToggle={toggleAnswer}
              onToggleHidden={toggleCurrentWordHidden}
            />
            {revealed && <p className={styles.ratingTip}>{t('study.ratingTip')}</p>}
            <div className={styles.studyControls}>
              <Button
                type='button'
                variant='outline'
                className={styles.navButton}
                onClick={() => goToPreviousWord(resetCard)}
                disabled={isFirstWord}
                aria-label={t('study.prevAria')}
              >
                <Icon name='back' size={19} />
              </Button>

              <div className={styles.studyAction}>
                {revealed ? (
                  <RatingArea onRate={(level) => rateWord(level, resetCard)} />
                ) : (
                  <Button variant='primary' className={styles.revealButton} onClick={revealAnswer}>
                    {t('study.reveal')}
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
                aria-label={t('study.nextAria')}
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
    </div>
  );
};

export default StudyScreen;

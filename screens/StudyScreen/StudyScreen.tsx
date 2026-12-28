'use client';

import { useRef, useState } from 'react';
import { type Selection } from 'react-aria-components';
import { BackLink } from '@/shared/components/BackLink/BackLink';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { StudyDirection, StudyFilter } from '@/lib/constants';
import { EMPTY_STUDY_SESSION_STATS, getStudyModeConfig } from '@/lib/study';
import { useI18n } from '@/shared/i18n';
import { useOutsideClickDismiss } from '@/shared/hooks/useOutsideClickDismiss';

import { useStudySession } from './hooks/useStudySession';
import { useStudyCard } from './hooks/useStudyCard';

import StudyProgress from './components/StudyProgress/StudyProgress';
import Flashcard from './components/Flashcard/Flashcard';
import RatingArea from './components/RatingArea/RatingArea';
import StudyFinished from './components/StudyFinished/StudyFinished';
import { StudyHelpModal } from './components/StudyHelpModal/StudyHelpModal';
import { StudyModeMenu } from './components/StudyModeMenu/StudyModeMenu';
import { StudyTimer } from './components/StudyTimer/StudyTimer';
import { filterIcons } from './studyIcons';

import styles from './StudyScreen.module.scss';
import { LanguageSummary } from '@/shared/components/LanguageSummary/LanguageSummary';
import { SelectionMenu } from '@/shared/components/SelectionMenu/SelectionMenu';

const StudyScreen = () => {
  const { t } = useI18n();
  const {
    deck,
    session,
    currentWord,
    ready,
    rateWord,
    toggleCurrentWordHidden,
    setFilters,
    shuffleQueue,
    setMode,
    timeOutCurrentWord,
    goToPreviousWord,
    goToNextWord,
    repeatStudy,
    goToDeck,
  } = useStudySession();

  const { revealed, toggleAnswer, resetCard } = useStudyCard();
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [enterFrom, setEnterFrom] = useState<'left' | 'right' | null>(null);
  const filterTriggerRef = useRef<HTMLButtonElement>(null);
  const filterPopoverRef = useRef<HTMLDivElement>(null);

  useOutsideClickDismiss(
    filterMenuOpen,
    () => setFilterMenuOpen(false),
    filterTriggerRef,
    filterPopoverRef,
  );

  if (!ready || !deck || !session) return null;

  const isFirstWord = session.index === 0;
  const isLastWord = session.index >= session.queue.length - 1;
  const modeConfig = getStudyModeConfig(session.mode);
  const reversedLanguages = modeConfig.direction === StudyDirection.BackToFront;
  const timerSeconds = modeConfig.timerSeconds;
  const timerKey = `${session.index}:${currentWord?.id ?? ''}:${session.mode}:${session.filters.join(',')}`;

  function navigatePrevious() {
    setEnterFrom('left');
    goToPreviousWord(resetCard);
  }

  function navigateNext() {
    setEnterFrom('right');
    goToNextWord(resetCard);
  }

  function handleFilterSelection(keys: Selection) {
    if (!session) return;

    if (keys === 'all') {
      setFilters([StudyFilter.All]);
      return;
    }

    const selected = Object.values(StudyFilter).filter((filter) => keys.has(filter));

    if (selected.includes(StudyFilter.All) && selected.length > 1) {
      setFilters(
        session.filters.includes(StudyFilter.All)
          ? selected.filter((filter) => filter !== StudyFilter.All)
          : [StudyFilter.All],
      );
      return;
    }

    setFilters(selected);
  }

  return (
    <div className={styles.studyPage}>
      <BackLink label={t('study.deck')} onClick={goToDeck} />
      <section className={styles.studyScreen}>
        <div className={styles.studyDeckHeader}>
          <h1>{deck.name}</h1>
          <LanguageSummary
            className={styles.studyDeckLanguages}
            frontLanguage={deck.frontLanguage}
            backLanguage={deck.backLanguage}
            reversed={reversedLanguages}
          />
        </div>

        <StudyProgress current={session.index} total={session.queue.length} onClose={goToDeck} />

        <div className={styles.studyToolbar}>
          <div className={styles.studyToolbarLeft}>
            <div className={styles.filterControl}>
              <SelectionMenu
                options={Object.values(StudyFilter).map((filter) => ({
                  id: filter,
                  label: t(`study.filter.${filter}`),
                  icon: filterIcons[filter],
                }))}
                selectedKeys={new Set(session.filters)}
                onSelectionChange={handleFilterSelection}
                selectionMode='multiple'
                shouldCloseOnSelect={false}
                bordered
                noPadding
                ariaLabel={t('study.filterLabel')}
                triggerClassName={styles.filterButton}
                trigger={<Icon name='settings2' size={16} />}
                renderOption={(option) => (
                  <>
                    {option.icon && <Icon name={option.icon} size={15} />}
                    <span>{option.label}</span>
                  </>
                )}
              />

              {session.filters.length > 0 && (
                <button
                  type='button'
                  className={styles.filterClearBadge}
                  onClick={() => setFilters([])}
                  aria-label={t('study.clearFilters')}
                >
                  <Icon name='close' size={12} />
                </button>
              )}
            </div>

            <button
              type='button'
              className={`icon-button ${styles.shuffleButton}`}
              onClick={() => {
                shuffleQueue();
                resetCard();
              }}
              disabled={session.queue.length - session.index < 2}
              aria-label={t('study.shuffleAria')}
              title={t('study.shuffleAria')}
            >
              <Icon name='shuffle' size={16} />
            </button>

            <button
              type='button'
              className={`icon-button ${styles.infoButton}`}
              onClick={() => setHelpOpen(true)}
              aria-label={t('studyHelp.openAria')}
              title={t('studyHelp.openAria')}
            >
              <Icon name='info' size={16} />
            </button>
          </div>

          <StudyModeMenu
            mode={session.mode}
            onChange={(mode) => {
              setMode(mode);
              resetCard();
            }}
          />
        </div>

        {currentWord ? (
          <>
            <Flashcard
              key={currentWord.id}
              word={currentWord}
              frontLanguage={deck.frontLanguage}
              backLanguage={deck.backLanguage}
              revealed={revealed}
              direction={modeConfig.direction}
              onToggle={toggleAnswer}
              onToggleHidden={toggleCurrentWordHidden}
              onSwipePrevious={isFirstWord ? undefined : navigatePrevious}
              onSwipeNext={isLastWord ? undefined : navigateNext}
              enterFrom={enterFrom}
              onEnterAnimationEnd={() => setEnterFrom(null)}
            />
            {timerSeconds !== null && !helpOpen && (
              <StudyTimer
                key={timerKey}
                durationMs={timerSeconds * 1000}
                resetKey={timerKey}
                onExpire={() => timeOutCurrentWord(resetCard)}
              />
            )}
            <div className={styles.studyControls}>
              <Button
                type='button'
                variant='outline'
                className={styles.navButton}
                onClick={navigatePrevious}
                disabled={isFirstWord}
                aria-label={t('study.prevAria')}
              >
                <Icon name='back' size={19} />
              </Button>

              <div className={styles.studyAction}>
                <RatingArea onRate={(level) => rateWord(level, resetCard)} />
              </div>

              <Button
                type='button'
                variant='outline'
                className={styles.navButton}
                onClick={navigateNext}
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
            stats={session.stats ?? EMPTY_STUDY_SESSION_STATS}
            empty={session.queue.length === 0}
            onBack={goToDeck}
            onRepeat={() => repeatStudy(resetCard)}
          />
        )}
      </section>

      {helpOpen && <StudyHelpModal onClose={() => setHelpOpen(false)} />}
    </div>
  );
};

export default StudyScreen;

import type { AnimationEvent, KeyboardEvent } from 'react';
import { Icon } from '@/shared/components/Icon/Icon';
import { PronunciationButton } from '@/shared/components/PronunciationButton/PronunciationButton';
import { StatusIndicator } from '@/shared/components/StatusIndicator/StatusIndicator';
import type { Word } from '@/lib/types';
import { getWordStatus } from '@/lib/word-table';
import { StudyDirection } from '@/lib/constants';
import { resolveWordLanguage } from '@/lib/languages';
import { useI18n } from '@/shared/i18n';
import { useCardSwipe } from '../../hooks/useCardSwipe';
import styles from '../../StudyScreen.module.scss';

type FlashcardProps = {
  word: Word;
  frontLanguage?: string;
  backLanguage?: string;
  revealed: boolean;
  direction: StudyDirection;
  onToggle: () => void;
  onToggleHidden: () => void;
  onSwipePrevious?: () => void;
  onSwipeNext?: () => void;
  enterFrom?: 'left' | 'right' | null;
  onEnterAnimationEnd?: () => void;
};

const Flashcard = ({
  word,
  frontLanguage,
  backLanguage,
  revealed,
  direction,
  onToggle,
  onToggleHidden,
  onSwipePrevious,
  onSwipeNext,
  enterFrom = null,
  onEnterAnimationEnd,
}: FlashcardProps) => {
  const { t } = useI18n();
  const swipe = useCardSwipe({ onPrevious: onSwipePrevious, onNext: onSwipeNext });
  const hidden = word.hidden === true;
  const status = getWordStatus(word);
  const wordFrontLanguage = resolveWordLanguage(word.frontLanguage, frontLanguage);
  const wordBackLanguage = resolveWordLanguage(word.backLanguage, backLanguage);
  const reversed = direction === StudyDirection.BackToFront;
  const promptText = reversed ? word.back : word.front;
  const promptLanguage = reversed ? wordBackLanguage : wordFrontLanguage;
  const answerText = reversed ? word.front : word.back;
  const answerLanguage = reversed ? wordFrontLanguage : wordBackLanguage;
  const shownText = revealed ? answerText : promptText;
  const shownLanguage = revealed ? answerLanguage : promptLanguage;
  const label = reversed
    ? revealed
      ? t('flashcard.labelWord')
      : t('flashcard.labelGuessWord')
    : revealed
      ? t('flashcard.labelTranslation')
      : t('flashcard.labelGuess');
  const ariaLabel = reversed
    ? revealed
      ? t('flashcard.hideWordAria')
      : t('flashcard.showWordAria')
    : revealed
      ? t('flashcard.hideTranslationAria')
      : t('flashcard.showTranslationAria');

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onToggle();
    }
  }

  function handleCardClick() {
    if (swipe.consumeSuppressedClick()) return;
    onToggle();
  }

  function handleEnterAnimationEnd(event: AnimationEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    onEnterAnimationEnd?.();
  }

  const wrapClassName = [
    styles.flashcardWrap,
    swipe.dragging ? styles.isDragging : '',
    swipe.exiting ? styles.isExiting : '',
    enterFrom === 'left' ? styles.enterFromLeft : '',
    enterFrom === 'right' ? styles.enterFromRight : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={wrapClassName}
      style={{
        transform: `translate3d(${swipe.offsetX}px, 0, 0)`,
        opacity: swipe.opacity,
      }}
      onTransitionEnd={swipe.onTransitionEnd}
      {...swipe.handlers}
    >
      <div
        role='button'
        tabIndex={0}
        className={`${styles.flashcard} ${revealed ? styles.isRevealed : ''}`}
        onClick={handleCardClick}
        onKeyDown={handleKeyDown}
        onAnimationEnd={handleEnterAnimationEnd}
        aria-label={ariaLabel}
      >
        <div className={styles.flashcardHeader}>
          <StatusIndicator status={status} className={styles.flashcardStatus} />
          <button
            type='button'
            className={'icon-button'}
            onClick={(event) => {
              event.stopPropagation();
              onToggleHidden();
            }}
            aria-label={
              hidden
                ? t('flashcard.showWord', { word: word.front })
                : t('flashcard.hideWord', { word: word.front })
            }
            aria-pressed={hidden}
            title={hidden ? t('word.showTitle') : t('word.hideTitle')}
          >
            <Icon name={hidden ? 'eyeOff' : 'eye'} size={18} />
          </button>
        </div>

        <div className={styles.flashcardBody}>
          <span className={styles.flashcardLabel}>{label}</span>
          <div className={styles.flashcardWordLine}>
            <div>
              <strong className={styles.flashcardContent}>{shownText}</strong>
              <PronunciationButton text={shownText} language={shownLanguage} size={18} />
            </div>
          </div>

          {revealed && (
            <div className={styles.flashcardOriginalLine}>
              <div>
                <span className={styles.flashcardOriginal}>{promptText}</span>
                <PronunciationButton text={promptText} language={promptLanguage} size={15} />
              </div>
            </div>
          )}
        </div>

        <div className={styles.flashcardFooter}>
          {!revealed && (
            <span className={styles.flashcardTip}>
              {t('flashcard.tapTip')} <span>↗</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default Flashcard;

import type { KeyboardEvent } from 'react';
import { Icon } from '@/shared/components/Icon/Icon';
import { PronunciationButton } from '@/shared/components/PronunciationButton/PronunciationButton';
import type { Word } from '@/lib/types';
import { resolveWordLanguage } from '@/lib/languages';
import { useI18n } from '@/shared/i18n';
import styles from '../../StudyScreen.module.scss';

type FlashcardProps = {
  word: Word;
  frontLanguage?: string;
  backLanguage?: string;
  revealed: boolean;
  onToggle: () => void;
  onToggleHidden: () => void;
};

const Flashcard = ({
  word,
  frontLanguage,
  backLanguage,
  revealed,
  onToggle,
  onToggleHidden,
}: FlashcardProps) => {
  const { t } = useI18n();
  const hidden = word.hidden === true;
  const wordFrontLanguage = resolveWordLanguage(word.frontLanguage, frontLanguage);
  const wordBackLanguage = resolveWordLanguage(word.backLanguage, backLanguage);
  const shownText = revealed ? word.back : word.front;
  const shownLanguage = revealed ? wordBackLanguage : wordFrontLanguage;

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onToggle();
    }
  }

  return (
    <div className={styles.flashcardWrap}>
      <div
        role='button'
        tabIndex={0}
        className={`${styles.flashcard} ${revealed ? styles.isRevealed : ''}`}
        onClick={onToggle}
        onKeyDown={handleKeyDown}
        aria-label={
          revealed
            ? t('flashcard.hideTranslationAria')
            : t('flashcard.showTranslationAria')
        }
      >
        <span className={styles.flashcardLabel}>{revealed ? t('flashcard.labelTranslation') : t('flashcard.labelGuess')}</span>

        <div className={styles.flashcardBody}>
          <div className={styles.flashcardWordLine}>
            <strong className={styles.flashcardContent}>{shownText}</strong>
            <PronunciationButton
              text={shownText}
              language={shownLanguage}
              size={18}
              className={styles.flashcardSound}
            />
          </div>
          {revealed && (
            <div className={styles.flashcardOriginalLine}>
              <span className={styles.flashcardOriginal}>{word.front}</span>
              <PronunciationButton
                text={word.front}
                language={wordFrontLanguage}
                size={15}
                className={styles.flashcardSoundSmall}
              />
            </div>
          )}
        </div>

        <div className={styles.flashcardActions}>
          {!revealed && (
            <span className={styles.flashcardTip}>
              {t('flashcard.tapTip')} <span>↗</span>
            </span>
          )}
        </div>
      </div>

      <button
        type='button'
        className={styles.flashcardHide}
        onClick={onToggleHidden}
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
  );
};

export default Flashcard;

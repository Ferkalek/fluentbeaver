'use client';

import { useMemo, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { Button as AriaButton, Tooltip, TooltipTrigger } from 'react-aria-components';
import { useI18n } from '@/shared/i18n';
import {
  detectLanguage,
  normalizeDetectedLanguage,
} from '@/lib/language-detection';
import { getBrowserVoices, hasVoiceForLanguage, speakText, type SpeechVoice } from '@/lib/speech';
import { Icon } from '@/shared/components/Icon/Icon';
import styles from './PronunciationButton.module.scss';

type PronunciationButtonProps = {
  text: string;
  language?: string | null;
  size?: number;
  className?: string;
};

type UnavailableReason = 'api' | 'noLanguage' | 'mismatch' | 'noVoice';

function isSpeechApiAvailable(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

const EMPTY_VOICES: SpeechVoice[] = [];
const subscribeNothing = () => () => {};
let cachedVoices: SpeechVoice[] = EMPTY_VOICES;
let cachedVoicesKey = '';

function getVoicesSnapshot(): SpeechVoice[] {
  const next = getBrowserVoices();
  const key = next
    .map((voice) => `${voice.lang}|${voice.name}|${voice.default ? '1' : '0'}`)
    .join('\n');
  if (key !== cachedVoicesKey) {
    cachedVoicesKey = key;
    cachedVoices = next;
  }
  return cachedVoices;
}

function getServerVoicesSnapshot(): SpeechVoice[] {
  return EMPTY_VOICES;
}

function subscribeVoices(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return () => {};
  window.speechSynthesis.addEventListener('voiceschanged', onStoreChange);
  return () => window.speechSynthesis.removeEventListener('voiceschanged', onStoreChange);
}

function getApiSnapshot(): boolean {
  return isSpeechApiAvailable();
}

function getServerApiSnapshot(): boolean {
  return false;
}

export function PronunciationButton({
  text,
  language,
  size = 16,
  className,
}: PronunciationButtonProps) {
  const { t, languageLabel } = useI18n();
  const apiAvailable = useSyncExternalStore(
    subscribeNothing,
    getApiSnapshot,
    getServerApiSnapshot,
  );
  const voices = useSyncExternalStore(
    subscribeVoices,
    getVoicesSnapshot,
    getServerVoicesSnapshot,
  );
  const [speaking, setSpeaking] = useState(false);

  const languageCode = language ? normalizeDetectedLanguage(language) : null;
  const detectedLanguage = useMemo(
    () =>
      languageCode
        ? normalizeDetectedLanguage(detectLanguage([text], [languageCode]))
        : null,
    [text, languageCode],
  );

  if (!text.trim()) return null;

  const languageMismatch = Boolean(
    languageCode && detectedLanguage && detectedLanguage !== languageCode,
  );
  const hasVoice =
    apiAvailable && Boolean(languageCode && hasVoiceForLanguage(voices, languageCode));

  let unavailableReason: UnavailableReason | null = null;
  if (!apiAvailable) unavailableReason = 'api';
  else if (!languageCode) unavailableReason = 'noLanguage';
  else if (languageMismatch) unavailableReason = 'mismatch';
  else if (!hasVoice) unavailableReason = 'noVoice';

  if (unavailableReason) {
    const explanation =
      unavailableReason === 'api'
        ? t('pronunciation.apiUnavailable')
        : unavailableReason === 'noLanguage'
          ? t('pronunciation.noLanguage')
          : unavailableReason === 'mismatch'
            ? t('pronunciation.langMismatch', {
                word: languageLabel(detectedLanguage),
                deck: languageLabel(languageCode),
              })
            : t('pronunciation.noVoice', { language: languageLabel(languageCode) });

    return (
      <TooltipTrigger delay={150}>
        <AriaButton
          type='button'
          className={`icon-button ${styles.pronunciation} ${styles.unavailable} ${className ?? ''}`}
          aria-label={explanation}
          onClick={(event) => event.stopPropagation()}
        >
          <Icon name='soundOff' size={size} />
        </AriaButton>
        <Tooltip className={styles.tooltip} offset={6}>
          {explanation}
        </Tooltip>
      </TooltipTrigger>
    );
  }

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    event.preventDefault();
    if (!languageCode) return;
    setSpeaking(true);
    const started = speakText(text, languageCode, () => setSpeaking(false));
    if (!started) setSpeaking(false);
  }

  return (
    <button
      type='button'
      className={`icon-button ${styles.pronunciation} ${speaking ? styles.isSpeaking : ''} ${className ?? ''}`}
      onClick={handleClick}
      onKeyDown={(event) => event.stopPropagation()}
      aria-label={t('pronunciation.listenAria', { text })}
      title={t('pronunciation.listenTitle')}
    >
      <Icon name='sound' size={size} />
    </button>
  );
}

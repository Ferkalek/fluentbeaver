'use client';

import { useCallback } from 'react';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import {
  INTL_LOCALES,
  formatCardCount,
  formatWordCount,
  languageNameIn,
  translate,
  type MessageKey,
} from '@/lib/i18n';

export function useI18n() {
  const { locale } = useApp();

  const t = useCallback(
    (key: MessageKey, params?: Record<string, string | number>) =>
      translate(locale, key, params),
    [locale],
  );

  const languageName = useCallback(
    (code: string | null | undefined) => languageNameIn(locale, code),
    [locale],
  );

  const languageLabel = useCallback(
    (code: string | null | undefined) => languageNameIn(locale, code),
    [locale],
  );

  const wordsCount = useCallback(
    (count: number) => formatWordCount(locale, count),
    [locale],
  );

  const cardsCount = useCallback(
    (count: number) => formatCardCount(locale, count),
    [locale],
  );

  return {
    locale,
    intlLocale: INTL_LOCALES[locale],
    t,
    languageName,
    languageLabel,
    wordsCount,
    cardsCount,
  };
}

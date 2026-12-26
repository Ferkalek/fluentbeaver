'use client';

import { languageFlag } from '@/lib/languages';
import { useI18n } from '@/shared/i18n';
import styles from './LanguageLabel.module.scss';

type LanguageFlagProps = {
  code: string | null | undefined;
  className?: string;
};

export function LanguageFlag({ code, className }: LanguageFlagProps) {
  const flag = languageFlag(code);
  if (!flag) return null;
  return (
    <span className={`${styles.flag} ${className ?? ''}`} aria-hidden='true'>
      {flag}
    </span>
  );
}

type LanguageLabelProps = {
  code: string | null | undefined;
  className?: string;
};

export function LanguageLabel({ code, className }: LanguageLabelProps) {
  const { languageName } = useI18n();

  return (
    <span className={`${styles.label} ${className ?? ''}`}>
      <LanguageFlag code={code} />
      <span>{languageName(code)}</span>
    </span>
  );
}

'use client';

import { languageFlag } from '@/lib/languages';
import { useI18n } from '@/shared/i18n';
import styles from './LanguageLabel.module.scss';

type LanguageLabelProps = {
  code: string | null | undefined;
  showFlag?: boolean;
  className?: string;
};

export function LanguageLabel({ code, showFlag = false, className }: LanguageLabelProps) {
  const { languageName } = useI18n();
  const flag = showFlag ? languageFlag(code) : '';

  return (
    <span className={`${styles.label} ${className ?? ''}`}>
      {flag && (
        <span className={styles.flag} aria-hidden='true'>
          {flag}
        </span>
      )}
      <span>{languageName(code)}</span>
    </span>
  );
}

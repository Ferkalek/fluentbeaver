'use client';

import { useI18n } from '@/shared/i18n';
import styles from './LanguageSummary.module.scss';
import { Icon } from '../Icon/Icon';
import { LanguageLabel } from '../LanguageLabel/LanguageLabel';

type LanguageSummaryProps = {
  frontLanguage: string | null | undefined;
  backLanguage: string | null | undefined;
  reversed?: boolean;
  showFlag?: boolean;
  className?: string;
};

export function LanguageSummary({
  frontLanguage,
  backLanguage,
  reversed,
  showFlag,
  className,
}: LanguageSummaryProps) {
  const { t } = useI18n();

  return (
    <span className={`${styles.languageSummary} ${className ?? ''}`}>
      <Icon name='language' size={14} />
      {frontLanguage && backLanguage ? (
        <>
          <LanguageLabel code={reversed ? backLanguage : frontLanguage} showFlag={showFlag} />
          <span aria-hidden='true'>→</span>
          <LanguageLabel code={reversed ? frontLanguage : backLanguage} showFlag={showFlag} />
        </>
      ) : (
        t('deck.lang.missing')
      )}
    </span>
  );
}

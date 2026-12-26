'use client';

import { UI_LOCALES, UI_LOCALE_LABELS } from '@/lib/i18n';
import { useI18n } from '@/shared/i18n';
import { useLocaleRouter } from '@/shared/navigation';
import styles from './LanguageSelector.module.scss';

export function LanguageSelector() {
  const { locale, t } = useI18n();
  const { switchLocale } = useLocaleRouter();

  return (
    <div className={styles.selector} role='group' aria-label={t('header.languageAria')}>
      {UI_LOCALES.map((code) => (
        <button
          key={code}
          type='button'
          className={`${styles.option} ${locale === code ? styles.active : ''}`}
          aria-pressed={locale === code}
          aria-label={UI_LOCALE_LABELS[code].native}
          title={UI_LOCALE_LABELS[code].native}
          onClick={() => {
            if (locale !== code) switchLocale(code);
          }}
        >
          {UI_LOCALE_LABELS[code].short}
        </button>
      ))}
    </div>
  );
}

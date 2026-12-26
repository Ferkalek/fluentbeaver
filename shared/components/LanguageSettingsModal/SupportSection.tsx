'use client';

import { AUTHOR_SUPPORT_URLS, type AuthorSupportMethod } from '@/lib/constants';
import { useI18n } from '@/shared/i18n';
import styles from './LanguageSettingsModal.module.scss';

export function SupportSection() {
  const { locale, t } = useI18n();
  const methods: AuthorSupportMethod[] =
    locale === 'uk' ? ['koFi', 'monobank'] : ['koFi'];

  const labels: Record<AuthorSupportMethod, string> = {
    koFi: t('settings.supportKoFi'),
    monobank: t('settings.supportMonobank'),
  };

  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>{t('settings.supportTitle')}</h3>
      <p className={styles.sectionText}>{t('settings.supportDescription')}</p>

      <div className={styles.sectionActions}>
        {methods.map((method) => (
          <a
            key={method}
            className={styles.supportLink}
            href={AUTHOR_SUPPORT_URLS[method]}
            target='_blank'
            rel='noopener noreferrer'
          >
            {labels[method]}
          </a>
        ))}
      </div>
    </section>
  );
}

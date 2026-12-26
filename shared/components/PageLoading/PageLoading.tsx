'use client';

import { useI18n } from '@/shared/i18n';
import styles from './PageLoading.module.scss';

export function PageLoading() {
  const { t } = useI18n();

  return (
    <div className={styles.pageLoading} role='status' aria-live='polite' aria-label={t('app.loading')}>
      <span className={styles.mark} aria-hidden='true'>
        B
      </span>
    </div>
  );
}

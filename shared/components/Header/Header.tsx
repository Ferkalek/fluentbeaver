'use client';

import { useState } from 'react';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import styles from './Header.module.scss';
import { useApp } from '../AppShell/AppProvider';
import { LanguageSwitcher } from '../LanguageSwitcher/LanguageSwitcher';
import { useI18n } from '@/shared/i18n';
import { useLocaleRouter } from '@/shared/navigation';

type NoticeType = 'install' | 'update';

const Header = () => {
  const router = useLocaleRouter();
  const { t } = useI18n();
  const {
    ready,
    installed,
    installPrompt,
    installApp,
    updateAvailable,
    updateApp,
    openInstallInstructions,
  } = useApp();

  const [dismissedNotice, setDismissedNotice] = useState<NoticeType | null>(null);

  const showInstallButton = ready && !installed;

  const noticeType: NoticeType | null = updateAvailable
    ? 'update'
    : showInstallButton
      ? 'install'
      : null;

  const showNotice = noticeType !== null && dismissedNotice !== noticeType;

  async function handleInstall() {
    if (installPrompt) {
      await installApp();
      return;
    }

    openInstallInstructions();
  }

  return (
    <>
      {showNotice && noticeType && (
        <div className={styles.notice}>
          <div className={styles.noticeContent}>
            <span className={styles.noticeText}>
              {noticeType === 'install' ? t('header.installHint') : t('header.updateHint')}
            </span>

            <Button
              variant='outline'
              onClick={noticeType === 'update' ? updateApp : handleInstall}
              className={styles.noticeButton}
            >
              <Icon name={noticeType === 'update' ? 'refresh' : 'install'} size={17} />
              <span className={styles.noticeLabel}>
                {noticeType === 'update' ? t('header.update') : t('header.install')}
              </span>
            </Button>
          </div>

          <button
            type='button'
            className={`icon-button ${styles.noticeClose}`}
            aria-label={t('header.noticeCloseAria')}
            title={t('common.close')}
            onClick={() => setDismissedNotice(noticeType)}
          >
            <Icon name='close' size={16} />
          </button>
        </div>
      )}
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <button
            className={styles.brand}
            onClick={() => router.push('/')}
            aria-label={t('header.homeAria')}
          >
            <span className={styles.brandMark}>B</span>
            <span className={styles.brandName}>
              FluentBeaver<span className={styles.brandPeriod}>.</span>
            </span>
          </button>

          <div className={styles.topbarActions}>
            <LanguageSwitcher />
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;

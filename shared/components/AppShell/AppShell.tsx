'use client';

import type { ReactNode } from 'react';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { useI18n } from '@/shared/i18n';

import styles from './AppShell.module.scss';
import CreateDeckModal from '../CreateDeckModal/CreateDeckModal';
import Footer from '../Footer/Footer';
import Header from '../Header/Header';
import { InstallInstructionsModal } from '../InstallInstructionsModal/InstallInstructionsModal';
import { SettingsModal } from '../SettingsModal/SettingsModal';

export function AppShell({ children }: { children: ReactNode }) {
  const { ready, createDeckOpen, installInstructionsOpen, closeInstallInstructions, settingsOpen } =
    useApp();
  const { t } = useI18n();

  if (!ready) {
    return (
      <div className={styles.appShell}>
        <div className={styles.loadingCover} aria-label={t('app.loading')}>
          <span className={styles.loadingMark}>B</span>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.appShell}>
      <Header />

      <main className={styles.mainContent}>{children}</main>

      <Footer />

      {createDeckOpen && <CreateDeckModal />}
      {installInstructionsOpen && <InstallInstructionsModal onClose={closeInstallInstructions} />}
      {settingsOpen && <SettingsModal />}
    </div>
  );
}

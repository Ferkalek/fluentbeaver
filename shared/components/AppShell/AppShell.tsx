'use client';

import type { ReactNode } from 'react';
import { useApp } from '@/shared/components/AppShell/AppProvider';

import styles from './AppShell.module.scss';
import CreateDeckModal from '../CreateDeckModal/CreateDeckModal';
import Footer from '../Footer/Footer';
import Header from '../Header/Header';
import { InstallInstructionsModal } from '../InstallInstructionsModal/InstallInstructionsModal';

export function AppShell({ children }: { children: ReactNode }) {
  const {
    ready,
    createDeckOpen,
    installInstructionsOpen,
    closeInstallInstructions,
  } = useApp();

  if (!ready) {
    return (
      <div className={styles.appShell}>
        <div className={styles.loadingCover} aria-label='Завантаження бібліотеки'>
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
      {installInstructionsOpen && (
        <InstallInstructionsModal onClose={closeInstallInstructions} />
      )}
    </div>
  );
}

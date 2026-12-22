'use client';

import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import styles from './Header.module.scss';
import { useRouter } from 'next/dist/client/components/navigation';
import { useApp } from '../AppShell/AppProvider';

const Header = () => {
  const router = useRouter();
  const {
    online,
    ready,
    installed,
    installPrompt,
    installApp,
    updateAvailable,
    updateApp,
    openInstallInstructions,
  } = useApp();
  const showInstallButton = ready && !installed;

  async function handleInstall() {
    if (installPrompt) {
      await installApp();
      return;
    }

    openInstallInstructions();
  }

  return (
    <header className={styles.topbar}>
      <div className={styles.topbarInner}>
        <button
          className={styles.brand}
          onClick={() => router.push('/')}
          aria-label='FluentBeaver — на головну'
        >
          <span className={styles.brandMark}>B</span>
          <span className={styles.brandName}>
            FluentBeaver<span className={styles.brandPeriod}>.</span>
          </span>
        </button>
        <div className={styles.topbarActions}>
          {installed || !online ? (
            <span className={`${styles.connection} ${online ? styles.isOnline : styles.isOffline}`}>
              <span className={styles.connectionDot} />
              {online ? 'Збережено на пристрої' : 'Офлайн режим'}
            </span>
          ) : null}
          {updateAvailable && (
            <Button variant='soft' className={styles.headerButton} onClick={updateApp}>
              <Icon name='refresh' size={17} />
              Оновити
            </Button>
          )}
          {showInstallButton && (
            <Button variant='soft' className={styles.headerButton} onClick={handleInstall}>
              <Icon name='install' size={17} />
              Встановити
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

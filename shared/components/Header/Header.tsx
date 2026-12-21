import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import styles from './Header.module.scss';
import { useRouter } from 'next/dist/client/components/navigation';
import { useApp } from '../AppShell/AppProvider';

const Header = () => {
  const router = useRouter();
  const { online, installed, installPrompt, installApp } = useApp();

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
          {installPrompt && (
            <Button variant='soft' className={styles.installButton} onClick={installApp}>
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

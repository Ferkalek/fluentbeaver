'use client';

import { useState } from 'react';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { Icon } from '@/shared/components/Icon/Icon';
import { useI18n } from '@/shared/i18n';
import { useLocaleRouter } from '@/shared/navigation';
import { TrainerModal } from '@/shared/components/TrainerModal/TrainerModal';

import styles from './Footer.module.scss';

const Footer = () => {
  const router = useLocaleRouter();
  const { pathname } = router;
  const { t } = useI18n();
  const { decks, beginStudy, openCreateDeck, openSettings } = useApp();
  const [trainerOpen, setTrainerOpen] = useState(false);

  const isHome = pathname === '/';
  const isStudying = /^\/decks\/([^/]+)\/study\/?$/.test(pathname);

  function goHome() {
    router.push('/');
  }

  function openTrainer() {
    if (decks.length === 1 && beginStudy(decks[0].id)) {
      router.push(`/decks/${encodeURIComponent(decks[0].id)}/study`);
      return;
    }

    setTrainerOpen(true);
  }

  function openAdd() {
    openCreateDeck();
  }

  return (
    <>
      <footer className={styles.footer}>
        <nav className={styles.nav} aria-label={t('footer.navAria')}>
          <button
            type='button'
            className={`${styles.navItem} ${isHome ? styles.active : ''}`}
            aria-current={isHome ? 'page' : undefined}
            onClick={goHome}
          >
            <Icon name='home' size={22} />
            <span>{t('footer.home')}</span>
          </button>

          <button
            type='button'
            className={`${styles.navItem} ${isStudying ? styles.active : ''}`}
            aria-current={isStudying ? 'page' : undefined}
            onClick={openTrainer}
          >
            <Icon name='trainer' size={22} />
            <span>{t('footer.trainer')}</span>
          </button>

          <button type='button' className={styles.navItem} onClick={openAdd}>
            <Icon name='plus' size={22} />
            <span>{t('footer.add')}</span>
          </button>

          <button type='button' className={styles.navItem} onClick={openSettings}>
            <Icon name='settings' size={22} />
            <span>{t('footer.settings')}</span>
          </button>
        </nav>
      </footer>

      {trainerOpen && <TrainerModal onClose={() => setTrainerOpen(false)} />}
    </>
  );
};

export default Footer;

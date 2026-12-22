'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { Icon } from '@/shared/components/Icon/Icon';
import { TrainerModal } from '@/shared/components/TrainerModal/TrainerModal';

import styles from './Footer.module.scss';

const Footer = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { openCreateDeck } = useApp();
  const [trainerOpen, setTrainerOpen] = useState(false);

  const isHome = pathname === '/';
  const isStudying = /^\/decks\/([^/]+)\/study\/?$/.test(pathname);

  function goHome() {
    router.push('/');
  }

  function openTrainer() {
    setTrainerOpen(true);
  }

  function openAdd() {
    openCreateDeck();
  }

  return (
    <>
      <footer className={styles.footer}>
        <nav className={styles.nav} aria-label='Основна навігація'>
          <button
            type='button'
            className={`${styles.navItem} ${isHome ? styles.active : ''}`}
            aria-current={isHome ? 'page' : undefined}
            onClick={goHome}
          >
            <Icon name='home' size={22} />
            <span>Головна</span>
          </button>

          <button
            type='button'
            className={`${styles.navItem} ${isStudying ? styles.active : ''}`}
            aria-current={isStudying ? 'page' : undefined}
            onClick={openTrainer}
          >
            <Icon name='trainer' size={22} />
            <span>Тренажер</span>
          </button>

          <button type='button' className={styles.navItem} onClick={openAdd}>
            <Icon name='plus' size={22} />
            <span>Додати</span>
          </button>
        </nav>
      </footer>

      {trainerOpen && <TrainerModal onClose={() => setTrainerOpen(false)} />}
    </>
  );
};

export default Footer;

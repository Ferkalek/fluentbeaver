'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from '@/shared/components/Icon/Icon';
import styles from './Modal.module.scss';

type ModalProps = {
  titleId: string;
  eyebrow: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({ titleId, eyebrow, title, onClose, children }: ModalProps) {
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const visualViewport = window.visualViewport;
    const backdrop = backdropRef.current;
    if (!visualViewport || !backdrop) return;

    const updateViewport = () => {
      backdrop.style.setProperty('--modal-viewport-height', `${visualViewport.height}px`);
      backdrop.style.setProperty('--modal-viewport-width', `${visualViewport.width}px`);
      backdrop.style.setProperty('--modal-viewport-top', `${visualViewport.offsetTop}px`);
      backdrop.style.setProperty('--modal-viewport-left', `${visualViewport.offsetLeft}px`);
    };

    updateViewport();
    visualViewport.addEventListener('resize', updateViewport);
    visualViewport.addEventListener('scroll', updateViewport);

    return () => {
      visualViewport.removeEventListener('resize', updateViewport);
      visualViewport.removeEventListener('scroll', updateViewport);
    };
  }, []);

  return (
    <div
      ref={backdropRef}
      className={styles.modalBackdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={styles.modalCard}
        role='dialog'
        aria-modal='true'
        aria-labelledby={titleId}
      >
        <div className={styles.modalHeading}>
          <div>
            <p className='eyebrow section-eyebrow'>{eyebrow}</p>
            <h2 id={titleId}>{title}</h2>
          </div>
          <button
            className={`icon-button ${styles.modalClose}`}
            onClick={onClose}
            aria-label='Закрити'
          >
            <Icon name='close' size={20} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

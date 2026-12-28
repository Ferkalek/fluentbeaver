'use client';

import { useEffect, type ReactNode } from 'react';
import { IconButton } from '@/shared/components/IconButton/IconButton';
import { useI18n } from '@/shared/i18n';
import styles from './Modal.module.scss';

type ModalProps = {
  titleId: string;
  eyebrow: string;
  title: string;
  titleMeta?: ReactNode;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({ titleId, eyebrow, title, titleMeta, onClose, children }: ModalProps) {
  const { t } = useI18n();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const main = document.querySelector('main');
    const previousMainOverflow = main?.style.overflow;

    document.body.style.overflow = 'hidden';
    if (main) main.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
      if (main) main.style.overflow = previousMainOverflow ?? '';
    };
  }, []);

  return (
    <div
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
            {titleMeta}
          </div>
          <IconButton
            className={styles.modalClose}
            icon='close'
            size={20}
            label={t('common.close')}
            onClick={onClose}
          />
        </div>
        {children}
      </section>
    </div>
  );
}

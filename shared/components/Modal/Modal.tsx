import type { ReactNode } from 'react';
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

'use client';

import { useEffect, useId } from 'react';
import { Button } from '@/shared/components/Button/Button';
import { Modal } from '@/shared/components/Modal/Modal';
import { FormActions } from '@/shared/components/form/FormActions/FormActions';
import { useI18n } from '@/shared/i18n';
import styles from './DeleteDeckModal.module.scss';

type DeleteDeckModalProps = {
  deckName: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteDeckModal({ deckName, onCancel, onConfirm }: DeleteDeckModalProps) {
  const titleId = useId();
  const { t } = useI18n();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  return (
    <Modal
      titleId={titleId}
      eyebrow={t('deck.deleteConfirmEyebrow')}
      title={t('deck.deleteConfirmTitle')}
      onClose={onCancel}
    >
      <p className={styles.text}>{t('deck.deleteConfirmText', { name: deckName })}</p>

      <FormActions>
        <Button type='button' variant='outline' onClick={onCancel}>
          {t('common.cancel')}
        </Button>
        <Button
          type='button'
          variant='outline'
          className={styles.confirmButton}
          onClick={onConfirm}
        >
          {t('deck.deleteConfirmAction')}
        </Button>
      </FormActions>
    </Modal>
  );
}

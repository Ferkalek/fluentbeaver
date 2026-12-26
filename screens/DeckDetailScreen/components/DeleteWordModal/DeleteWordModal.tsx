'use client';

import { useEffect, useId } from 'react';
import { Button } from '@/shared/components/Button/Button';
import { Modal } from '@/shared/components/Modal/Modal';
import { FormActions } from '@/shared/components/form/FormActions/FormActions';
import { useI18n } from '@/shared/i18n';
import styles from './DeleteWordModal.module.scss';

type DeleteWordModalProps = {
  word: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteWordModal({ word, onCancel, onConfirm }: DeleteWordModalProps) {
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
      eyebrow={t('word.deleteConfirmEyebrow')}
      title={t('word.deleteConfirmTitle')}
      onClose={onCancel}
    >
      <p className={styles.text}>{t('word.deleteConfirmText', { word })}</p>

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
          {t('word.deleteConfirmAction')}
        </Button>
      </FormActions>
    </Modal>
  );
}

'use client';

import { useId } from 'react';
import { Button } from '@/shared/components/Button/Button';
import { Modal } from '@/shared/components/Modal/Modal';
import { FormActions } from '@/shared/components/form/FormActions/FormActions';
import { useI18n } from '@/shared/i18n';
import styles from './ConfirmModal.module.scss';

type ConfirmModalProps = {
  eyebrow: string;
  title: string;
  text: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmModal({
  eyebrow,
  title,
  text,
  confirmLabel,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  const titleId = useId();
  const { t } = useI18n();

  return (
    <Modal titleId={titleId} eyebrow={eyebrow} title={title} onClose={onCancel}>
      <p className={styles.text}>{text}</p>

      <FormActions>
        <Button type='button' variant='outline' onClick={onCancel}>
          {t('common.cancel')}
        </Button>
        <Button type='button' variant='outline' className={styles.confirmButton} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </FormActions>
    </Modal>
  );
}

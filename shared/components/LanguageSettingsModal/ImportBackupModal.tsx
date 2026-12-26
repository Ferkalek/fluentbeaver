'use client';

import { useEffect, useId } from 'react';
import type { BackupData } from '@/lib/backup';
import { Button } from '@/shared/components/Button/Button';
import { Modal } from '@/shared/components/Modal/Modal';
import { FormActions } from '@/shared/components/form/FormActions/FormActions';
import { useI18n } from '@/shared/i18n';
import styles from './LanguageSettingsModal.module.scss';

type ImportBackupModalProps = {
  backup: BackupData;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ImportBackupModal({ backup, onCancel, onConfirm }: ImportBackupModalProps) {
  const titleId = useId();
  const { t } = useI18n();
  const wordCount = backup.decks.reduce((sum, deck) => sum + deck.words.length, 0);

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
      eyebrow={t('settings.backupConfirmEyebrow')}
      title={t('settings.backupConfirmTitle')}
      onClose={onCancel}
    >
      <p className={styles.confirmText}>
        {t('settings.backupConfirmText', {
          decks: backup.decks.length,
          words: wordCount,
        })}
      </p>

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
          {t('settings.backupConfirmAction')}
        </Button>
      </FormActions>
    </Modal>
  );
}

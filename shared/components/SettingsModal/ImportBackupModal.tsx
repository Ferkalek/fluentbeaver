'use client';

import type { BackupData } from '@/lib/backup';
import { ConfirmModal } from '@/shared/components/ConfirmModal/ConfirmModal';
import { useI18n } from '@/shared/i18n';

type ImportBackupModalProps = {
  backup: BackupData;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ImportBackupModal({ backup, onCancel, onConfirm }: ImportBackupModalProps) {
  const { t } = useI18n();
  const wordCount = backup.decks.reduce((sum, deck) => sum + deck.words.length, 0);

  return (
    <ConfirmModal
      eyebrow={t('settings.backupConfirmEyebrow')}
      title={t('settings.backupConfirmTitle')}
      text={t('settings.backupConfirmText', {
        decks: backup.decks.length,
        words: wordCount,
      })}
      confirmLabel={t('settings.backupConfirmAction')}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}

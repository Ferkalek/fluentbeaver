'use client';

import { ConfirmModal } from '@/shared/components/ConfirmModal/ConfirmModal';
import { useI18n } from '@/shared/i18n';

type DeleteWordModalProps = {
  word: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteWordModal({ word, onCancel, onConfirm }: DeleteWordModalProps) {
  const { t } = useI18n();

  return (
    <ConfirmModal
      eyebrow={t('word.deleteConfirmEyebrow')}
      title={t('word.deleteConfirmTitle')}
      text={t('word.deleteConfirmText', { word })}
      confirmLabel={t('word.deleteConfirmAction')}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}

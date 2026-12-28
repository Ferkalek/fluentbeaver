'use client';

import { ConfirmModal } from '@/shared/components/ConfirmModal/ConfirmModal';
import { useI18n } from '@/shared/i18n';

type DeleteDeckModalProps = {
  deckName: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteDeckModal({ deckName, onCancel, onConfirm }: DeleteDeckModalProps) {
  const { t } = useI18n();

  return (
    <ConfirmModal
      eyebrow={t('deck.deleteConfirmEyebrow')}
      title={t('deck.deleteConfirmTitle')}
      text={t('deck.deleteConfirmText', { name: deckName })}
      confirmLabel={t('deck.deleteConfirmAction')}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}

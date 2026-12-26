'use client';

import { useId } from 'react';
import { useI18n } from '@/shared/i18n';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { Button } from '@/shared/components/Button/Button';
import { Modal } from '@/shared/components/Modal/Modal';
import { FormActions } from '@/shared/components/form/FormActions/FormActions';

export function LanguageSettingsModal() {
  const titleId = useId();
  const { closeSettings } = useApp();
  const { t } = useI18n();

  return (
    <Modal
      titleId={titleId}
      eyebrow={t('settings.eyebrow')}
      title={t('settings.title')}
      onClose={closeSettings}
    >
      <FormActions>
        <Button type='button' variant='primary' onClick={closeSettings}>
          {t('common.close')}
        </Button>
      </FormActions>
    </Modal>
  );
}

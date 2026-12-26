'use client';

import { useId, useState } from 'react';
import type { BackupData } from '@/lib/backup';
import { useI18n } from '@/shared/i18n';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { Button } from '@/shared/components/Button/Button';
import { Modal } from '@/shared/components/Modal/Modal';
import { FormActions } from '@/shared/components/form/FormActions/FormActions';
import { BackupSection } from './BackupSection';
import { ImportBackupModal } from './ImportBackupModal';
import { SupportSection } from './SupportSection';

export function LanguageSettingsModal() {
  const titleId = useId();
  const { t } = useI18n();
  const { closeSettings, setDecks, setLanguageSettings } = useApp();
  const [pendingBackup, setPendingBackup] = useState<BackupData | null>(null);

  if (pendingBackup) {
    return (
      <ImportBackupModal
        backup={pendingBackup}
        onCancel={() => setPendingBackup(null)}
        onConfirm={() => {
          setDecks(pendingBackup.decks);
          setLanguageSettings(pendingBackup.languageSettings);
          setPendingBackup(null);
          closeSettings();
        }}
      />
    );
  }

  return (
    <Modal
      titleId={titleId}
      eyebrow={t('settings.eyebrow')}
      title={t('settings.title')}
      onClose={closeSettings}
    >
      <BackupSection onImport={setPendingBackup} />
      <SupportSection />

      <FormActions>
        <Button type='button' variant='primary' onClick={closeSettings}>
          {t('common.close')}
        </Button>
      </FormActions>
    </Modal>
  );
}

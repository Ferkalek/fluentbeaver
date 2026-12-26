'use client';

import { useRef, useState, useSyncExternalStore, type ChangeEvent } from 'react';
import { createBackup, parseBackup, serializeBackup, type BackupData } from '@/lib/backup';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { useI18n } from '@/shared/i18n';
import { FormError } from '../form/FormError/FormError';
import styles from './LanguageSettingsModal.module.scss';

type BackupSectionProps = {
  onImport: (backup: BackupData) => void;
};

const subscribeNothing = () => () => {};

function canShareBackupFiles(): boolean {
  try {
    return (
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({
        files: [new File(['{}'], 'fluentbeaver-backup.json', { type: 'application/json' })],
      })
    );
  } catch {
    return false;
  }
}

function getCanShareBackupFilesServerSnapshot(): boolean {
  return false;
}

export function BackupSection({ onImport }: BackupSectionProps) {
  const { decks, languageSettings } = useApp();
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const canShareFiles = useSyncExternalStore(
    subscribeNothing,
    canShareBackupFiles,
    getCanShareBackupFilesServerSnapshot,
  );

  function createBackupFile() {
    const backup = createBackup(decks, languageSettings);
    const date = backup.exportedAt.slice(0, 10);
    return new File([serializeBackup(backup)], `fluentbeaver-backup-${date}.json`, {
      type: 'application/json',
    });
  }

  function downloadBackup(file: File) {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function exportBackup() {
    const file = createBackupFile();

    if (!canShareFiles) {
      downloadBackup(file);
      return;
    }

    try {
      await navigator.share({
        files: [file],
        title: t('settings.backupTitle'),
      });
    } catch (shareError) {
      if (shareError instanceof DOMException && shareError.name === 'AbortError') return;
      downloadBackup(file);
    }
  }

  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError(null);

    let raw: string;
    try {
      raw = await file.text();
    } catch {
      setError(t('settings.backupInvalid'));
      return;
    }

    const backup = parseBackup(raw);
    if (!backup) {
      setError(t('settings.backupInvalid'));
      return;
    }

    onImport(backup);
  }

  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>{t('settings.backupTitle')}</h3>
      <p className={styles.sectionText}>{t('settings.backupDescription')}</p>

      <div className={styles.sectionActions}>
        <Button type='button' variant='primary' onClick={exportBackup}>
          <Icon name='install' size={16} />
          {t('settings.backupExport')}
        </Button>

        <Button
          type='button'
          variant='outline'
          onClick={() => fileInputRef.current?.click()}
        >
          <Icon name='upload' size={16} />
          {t('settings.backupImport')}
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type='file'
        accept='application/json,.json'
        className={styles.fileInput}
        onChange={importBackup}
        tabIndex={-1}
        aria-hidden='true'
      />

      {error && <FormError>{error}</FormError>}
    </section>
  );
}

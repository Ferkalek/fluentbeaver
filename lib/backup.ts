import { isLanguageCode } from './languages';
import type { LanguageSettings } from './language-settings';
import { isDeckArray } from './storage';
import type { Deck } from './types';

export const BACKUP_VERSION = 1 as const;

export type BackupData = {
  app: 'fluentbeaver';
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  decks: Deck[];
  languageSettings: LanguageSettings;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseBackupLanguageSettings(value: unknown): LanguageSettings | null {
  if (!isRecord(value)) return null;
  if (typeof value.setupComplete !== 'boolean') return null;
  if (!Array.isArray(value.enabledLanguages)) return null;
  if (!value.enabledLanguages.every(isLanguageCode)) return null;
  if (
    value.translationLanguage !== null &&
    value.translationLanguage !== undefined &&
    !isLanguageCode(value.translationLanguage)
  ) {
    return null;
  }

  return {
    setupComplete: value.setupComplete,
    enabledLanguages: [...new Set(value.enabledLanguages)],
    translationLanguage: value.translationLanguage ?? null,
  };
}

export function createBackup(
  decks: Deck[],
  languageSettings: LanguageSettings,
  exportedAt: string = new Date().toISOString(),
): BackupData {
  return {
    app: 'fluentbeaver',
    version: BACKUP_VERSION,
    exportedAt,
    decks,
    languageSettings,
  };
}

export function serializeBackup(backup: BackupData): string {
  return JSON.stringify(backup, null, 2);
}

export function parseBackup(rawJson: string): BackupData | null {
  let value: unknown;
  try {
    value = JSON.parse(rawJson);
  } catch {
    return null;
  }

  if (!isRecord(value)) return null;
  if (value.app !== 'fluentbeaver') return null;
  if (value.version !== BACKUP_VERSION) return null;
  if (!isDeckArray(value.decks)) return null;

  const languageSettings = parseBackupLanguageSettings(value.languageSettings);
  if (!languageSettings) return null;

  return {
    app: 'fluentbeaver',
    version: BACKUP_VERSION,
    exportedAt:
      typeof value.exportedAt === 'string' ? value.exportedAt : new Date().toISOString(),
    decks: value.decks,
    languageSettings,
  };
}

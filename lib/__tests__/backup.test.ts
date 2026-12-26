import { describe, expect, it } from 'vitest';
import { createBackup, parseBackup, serializeBackup, BACKUP_VERSION } from '../backup';
import type { Deck } from '../types';
import type { LanguageSettings } from '../language-settings';

const deck: Deck = {
  id: 'd1',
  name: 'Travel',
  createdAt: '2026-01-02T03:04:05.000Z',
  frontLanguage: 'en',
  backLanguage: 'uk',
  words: [
    {
      id: 'w1',
      front: 'to figure out',
      back: 'з’ясувати',
      level: 2,
      lastSeen: '2026-02-03T04:05:06.000Z',
      hidden: false,
    },
  ],
};

const settings: LanguageSettings = {
  setupComplete: true,
  enabledLanguages: ['en', 'uk'],
  translationLanguage: 'uk',
};

describe('createBackup', () => {
  it('wraps decks and language settings with app metadata', () => {
    const backup = createBackup([deck], settings, '2026-03-04T05:06:07.000Z');
    expect(backup).toEqual({
      app: 'fluentbeaver',
      version: BACKUP_VERSION,
      exportedAt: '2026-03-04T05:06:07.000Z',
      decks: [deck],
      languageSettings: settings,
    });
  });
});

describe('parseBackup', () => {
  it('round-trips a serialized backup without losing data', () => {
    const backup = createBackup([deck], settings, '2026-03-04T05:06:07.000Z');
    expect(parseBackup(serializeBackup(backup))).toEqual(backup);
  });

  it('returns null for invalid JSON or wrong metadata', () => {
    expect(parseBackup('not json')).toBeNull();
    expect(parseBackup('[]')).toBeNull();
    expect(parseBackup(JSON.stringify({ ...createBackup([], settings), app: 'other' }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...createBackup([], settings), version: 2 }))).toBeNull();
  });

  it('rejects malformed decks', () => {
    const raw = JSON.stringify({
      ...createBackup([], settings),
      decks: [{ id: 'd1' }],
    });
    expect(parseBackup(raw)).toBeNull();
  });

  it('rejects malformed language settings', () => {
    const raw = JSON.stringify({
      ...createBackup([], settings),
      languageSettings: {
        setupComplete: true,
        enabledLanguages: ['xx'],
        translationLanguage: 'uk',
      },
    });
    expect(parseBackup(raw)).toBeNull();
  });

  it('deduplicates enabled languages', () => {
    const raw = JSON.stringify({
      ...createBackup([], settings),
      languageSettings: {
        setupComplete: true,
        enabledLanguages: ['en', 'en', 'uk'],
        translationLanguage: 'uk',
      },
    });
    expect(parseBackup(raw)?.languageSettings.enabledLanguages).toEqual(['en', 'uk']);
  });
});

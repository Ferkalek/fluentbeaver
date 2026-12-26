import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LANGUAGE_SETTINGS,
  LANGUAGE_SETTINGS_KEY,
  addEnabledLanguage,
  createDefaultLanguageSettings,
  detectDeviceLanguages,
  getSystemLanguage,
  loadLanguageSettings,
  parseLanguageSettings,
  removeEnabledLanguage,
  saveLanguageSettings,
  setTranslationLanguage,
  type LanguageSettings,
} from '../language-settings';

function memoryStorage(initial?: string) {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set(LANGUAGE_SETTINGS_KEY, initial);
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
}

describe('parseLanguageSettings', () => {
  it('returns defaults for missing or invalid input', () => {
    expect(parseLanguageSettings(null)).toEqual(DEFAULT_LANGUAGE_SETTINGS);
    expect(parseLanguageSettings('bad json')).toEqual(DEFAULT_LANGUAGE_SETTINGS);
    expect(parseLanguageSettings('[]')).toEqual(DEFAULT_LANGUAGE_SETTINGS);
  });

  it('keeps valid settings and filters unknown languages', () => {
    expect(
      parseLanguageSettings(
        JSON.stringify({
          setupComplete: true,
          enabledLanguages: ['en', 'xx', 'uk', 'en'],
          translationLanguage: 'uk',
        }),
      ),
    ).toEqual({
      setupComplete: true,
      enabledLanguages: ['en', 'uk'],
      translationLanguage: 'uk',
    });
  });

  it('drops invalid translation language', () => {
    expect(
      parseLanguageSettings(
        JSON.stringify({ setupComplete: false, enabledLanguages: ['en'], translationLanguage: 'xx' }),
      ).translationLanguage,
    ).toBeNull();
  });
});

describe('language settings storage', () => {
  it('saves and loads settings', () => {
    const storage = memoryStorage();
    const settings: LanguageSettings = {
      setupComplete: true,
      enabledLanguages: ['en', 'uk'],
      translationLanguage: 'uk',
    };
    expect(saveLanguageSettings(storage, settings)).toBe(true);
    expect(loadLanguageSettings(storage)).toEqual(settings);
  });

  it('returns defaults when storage throws', () => {
    const storage = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => undefined,
    };
    expect(loadLanguageSettings(storage)).toEqual(DEFAULT_LANGUAGE_SETTINGS);
  });

  it('returns false when save throws', () => {
    const storage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(saveLanguageSettings(storage, DEFAULT_LANGUAGE_SETTINGS)).toBe(false);
  });
});

describe('settings mutations', () => {
  const base: LanguageSettings = {
    setupComplete: true,
    enabledLanguages: ['en'],
    translationLanguage: 'en',
  };

  it('adds a language once', () => {
    const next = addEnabledLanguage(base, 'uk');
    expect(next.enabledLanguages).toEqual(['en', 'uk']);
    expect(addEnabledLanguage(next, 'uk')).toBe(next);
    expect(addEnabledLanguage(next, 'xx')).toBe(next);
  });

  it('removes a language and moves translation if needed', () => {
    const next = removeEnabledLanguage({ ...base, enabledLanguages: ['en', 'uk'] }, 'en');
    expect(next.enabledLanguages).toEqual(['uk']);
    expect(next.translationLanguage).toBe('uk');
  });

  it('sets translation and adds it to enabled languages', () => {
    const next = setTranslationLanguage(base, 'uk');
    expect(next.enabledLanguages).toEqual(['en', 'uk']);
    expect(next.translationLanguage).toBe('uk');
  });

  it('detects device languages and falls back to defaults', () => {
    expect(detectDeviceLanguages(['uk-UA', 'en-US', 'uk'])).toEqual(['uk', 'en']);
    expect(detectDeviceLanguages(['xx'])).toEqual(['uk', 'en']);
    expect(detectDeviceLanguages([])).toEqual(['uk', 'en']);
  });

  it('builds silent default settings from device languages', () => {
    expect(createDefaultLanguageSettings(['pl-PL', 'en-US'])).toEqual({
      setupComplete: true,
      enabledLanguages: ['pl', 'en'],
      translationLanguage: 'pl',
    });
    expect(createDefaultLanguageSettings(['de-DE'])).toEqual({
      setupComplete: true,
      enabledLanguages: ['de'],
      translationLanguage: 'de',
    });
  });

  it('reports the current system/browser language', () => {
    expect(getSystemLanguage(['uk-UA', 'en-US'])).toEqual({ raw: 'uk-UA', code: 'uk' });
    expect(getSystemLanguage(['xx-YY'])).toEqual({ raw: 'xx-YY', code: null });
    expect(getSystemLanguage([])).toEqual({ raw: 'uk', code: 'uk' });
  });
});

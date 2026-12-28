import { LANGUAGE_SETTINGS_KEY } from './constants';
import { isLanguageCode, normalizeLanguageCode } from './languages';

export { LANGUAGE_SETTINGS_KEY };

export type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type LanguageSettings = {
  setupComplete: boolean;
  enabledLanguages: string[];
  translationLanguage: string | null;
};

export const DEFAULT_LANGUAGE_SETTINGS: LanguageSettings = {
  setupComplete: false,
  enabledLanguages: [],
  translationLanguage: null,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseLanguageSettings(rawJson: string | null): LanguageSettings {
  if (!rawJson) return DEFAULT_LANGUAGE_SETTINGS;
  let value: unknown;
  try {
    value = JSON.parse(rawJson);
  } catch {
    return DEFAULT_LANGUAGE_SETTINGS;
  }
  if (!isRecord(value)) return DEFAULT_LANGUAGE_SETTINGS;

  const enabledLanguages = Array.isArray(value.enabledLanguages)
    ? [...new Set(value.enabledLanguages.filter(isLanguageCode))]
    : [];

  const translationLanguage = isLanguageCode(value.translationLanguage)
    ? value.translationLanguage
    : null;

  return {
    setupComplete: value.setupComplete === true,
    enabledLanguages,
    translationLanguage,
  };
}

export function loadLanguageSettings(storage: StorageLike): LanguageSettings {
  let raw: string | null;
  try {
    raw = storage.getItem(LANGUAGE_SETTINGS_KEY);
  } catch {
    return DEFAULT_LANGUAGE_SETTINGS;
  }
  return parseLanguageSettings(raw);
}

export function saveLanguageSettings(storage: StorageLike, settings: LanguageSettings): boolean {
  try {
    storage.setItem(LANGUAGE_SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

export function addEnabledLanguage(
  settings: LanguageSettings,
  code: string,
): LanguageSettings {
  const normalized = normalizeLanguageCode(code);
  if (!isLanguageCode(normalized) || settings.enabledLanguages.includes(normalized)) {
    return settings;
  }
  return { ...settings, enabledLanguages: [...settings.enabledLanguages, normalized] };
}

const DEVICE_LANGUAGE_FALLBACKS = ['uk', 'en'];

export function detectDeviceLanguages(languages: readonly string[]): string[] {
  const detected: string[] = [];
  for (const language of languages) {
    const code = normalizeLanguageCode(language);
    if (isLanguageCode(code) && !detected.includes(code)) detected.push(code);
  }
  if (detected.length) return detected;
  return DEVICE_LANGUAGE_FALLBACKS.filter(isLanguageCode);
}

export function createDefaultLanguageSettings(languages: readonly string[]): LanguageSettings {
  const enabledLanguages = detectDeviceLanguages(languages);
  return {
    setupComplete: true,
    enabledLanguages,
    translationLanguage: enabledLanguages[0] ?? null,
  };
}

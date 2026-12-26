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

export function removeEnabledLanguage(
  settings: LanguageSettings,
  code: string,
): LanguageSettings {
  const enabledLanguages = settings.enabledLanguages.filter((item) => item !== code);
  const translationLanguage =
    settings.translationLanguage === code ? enabledLanguages[0] ?? null : settings.translationLanguage;
  return { ...settings, enabledLanguages, translationLanguage };
}

export function setTranslationLanguage(
  settings: LanguageSettings,
  code: string | null,
): LanguageSettings {
  if (code === null) return { ...settings, translationLanguage: null };
  if (!isLanguageCode(code)) return settings;
  return {
    ...settings,
    translationLanguage: code,
    enabledLanguages: settings.enabledLanguages.includes(code)
      ? settings.enabledLanguages
      : [...settings.enabledLanguages, code],
  };
}

export type SystemLanguageInfo = {
  raw: string;
  code: string | null;
};

export function getSystemLanguage(languages: readonly string[]): SystemLanguageInfo {
  const raw = languages.find((language) => language.trim()) ?? 'uk';
  const normalized = normalizeLanguageCode(raw);
  return {
    raw,
    code: isLanguageCode(normalized) ? normalized : null,
  };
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

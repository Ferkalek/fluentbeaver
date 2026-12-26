export type Language = {
  code: string;
  name: string;
  nativeName: string;
  country: string;
};

const LANGUAGE_ENTRIES: readonly Language[] = [
  { code: 'en', name: 'Англійська', nativeName: 'English', country: 'GB' },
  { code: 'uk', name: 'Українська', nativeName: 'Українська', country: 'UA' },
  { code: 'ru', name: 'Російська', nativeName: 'Русский', country: 'RU' },
  { code: 'es', name: 'Іспанська', nativeName: 'Español', country: 'ES' },
  { code: 'fr', name: 'Французька', nativeName: 'Français', country: 'FR' },
  { code: 'de', name: 'Німецька', nativeName: 'Deutsch', country: 'DE' },
  { code: 'it', name: 'Італійська', nativeName: 'Italiano', country: 'IT' },
  { code: 'pt', name: 'Португальська', nativeName: 'Português', country: 'PT' },
  { code: 'pl', name: 'Польська', nativeName: 'Polski', country: 'PL' },
  { code: 'nl', name: 'Нідерландська', nativeName: 'Nederlands', country: 'NL' },
  { code: 'cs', name: 'Чеська', nativeName: 'Čeština', country: 'CZ' },
  { code: 'sk', name: 'Словацька', nativeName: 'Slovenčina', country: 'SK' },
  { code: 'ro', name: 'Румунська', nativeName: 'Română', country: 'RO' },
  { code: 'hu', name: 'Угорська', nativeName: 'Magyar', country: 'HU' },
  { code: 'bg', name: 'Болгарська', nativeName: 'Български', country: 'BG' },
  { code: 'el', name: 'Грецька', nativeName: 'Ελληνικά', country: 'GR' },
  { code: 'tr', name: 'Турецька', nativeName: 'Türkçe', country: 'TR' },
  { code: 'sv', name: 'Шведська', nativeName: 'Svenska', country: 'SE' },
  { code: 'no', name: 'Норвезька', nativeName: 'Norsk', country: 'NO' },
  { code: 'da', name: 'Данська', nativeName: 'Dansk', country: 'DK' },
  { code: 'fi', name: 'Фінська', nativeName: 'Suomi', country: 'FI' },
  { code: 'he', name: 'Іврит', nativeName: 'עברית', country: 'IL' },
  { code: 'ar', name: 'Арабська', nativeName: 'العربية', country: 'SA' },
  { code: 'fa', name: 'Перська', nativeName: 'فارسی', country: 'IR' },
  { code: 'hi', name: 'Гінді', nativeName: 'हिन्दी', country: 'IN' },
  { code: 'ja', name: 'Японська', nativeName: '日本語', country: 'JP' },
  { code: 'ko', name: 'Корейська', nativeName: '한국어', country: 'KR' },
  { code: 'zh', name: 'Китайська', nativeName: '中文', country: 'CN' },
  { code: 'vi', name: 'В’єтнамська', nativeName: 'Tiếng Việt', country: 'VN' },
  { code: 'th', name: 'Тайська', nativeName: 'ไทย', country: 'TH' },
  { code: 'id', name: 'Індонезійська', nativeName: 'Bahasa Indonesia', country: 'ID' },
  { code: 'ka', name: 'Грузинська', nativeName: 'ქართული', country: 'GE' },
  { code: 'hy', name: 'Вірменська', nativeName: 'Հայերեն', country: 'AM' },
  { code: 'bn', name: 'Бенгальська', nativeName: 'বাংলা', country: 'BD' },
];

export const LANGUAGES: readonly Language[] = [...LANGUAGE_ENTRIES].sort((a, b) =>
  a.name.localeCompare(b.name, 'uk'),
);

const languageByCode = new Map(LANGUAGES.map((language) => [language.code, language]));

const CODE_ALIASES: Record<string, string> = {
  iw: 'he',
  in: 'id',
  ji: 'yi',
  nb: 'no',
  nn: 'no',
  cmn: 'zh',
  yue: 'zh',
};

export function normalizeLanguageCode(input: string | null | undefined): string | null {
  if (!input) return null;
  const primary = input.trim().toLowerCase().replace(/_/g, '-').split('-')[0];
  if (!primary) return null;
  return CODE_ALIASES[primary] ?? primary;
}

export function isLanguageCode(value: unknown): value is string {
  return typeof value === 'string' && languageByCode.has(value);
}

export function getLanguage(code: string | null | undefined): Language | null {
  const normalized = normalizeLanguageCode(code);
  return normalized ? languageByCode.get(normalized) ?? null : null;
}

export function languageName(code: string | null | undefined): string {
  const language = getLanguage(code);
  return language ? language.name : 'Мова не вказана';
}

function countryFlag(country: string): string {
  const upper = country.toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return '';
  return String.fromCodePoint(
    ...[...upper].map((char) => 0x1f1e6 + char.charCodeAt(0) - 65),
  );
}

export function languageFlag(code: string | null | undefined): string {
  const language = getLanguage(code);
  return language ? countryFlag(language.country) : '';
}

export function languageLabel(code: string | null | undefined): string {
  const flag = languageFlag(code);
  const name = languageName(code);
  return flag ? `${flag} ${name}` : name;
}

export function languageOptionLabel(code: string): string {
  const language = getLanguage(code);
  if (!language) return code;
  const flag = countryFlag(language.country);
  const label =
    language.code === 'uk' ? language.name : `${language.name} (${language.nativeName})`;
  return flag ? `${flag} ${label}` : label;
}

export function languageMatchesQuery(code: string, query: string): boolean {
  const language = getLanguage(code);
  if (!language) return false;
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return [language.name, language.nativeName, language.code].some((value) =>
    value.toLowerCase().includes(normalized),
  );
}

export type LanguagePair = {
  front?: string | null;
  back?: string | null;
};

export function resolveWordLanguage(
  wordLanguage: string | null | undefined,
  deckLanguage: string | null | undefined,
): string | undefined {
  if (wordLanguage !== undefined) return wordLanguage ?? undefined;
  return deckLanguage ?? undefined;
}

export function languagePairsDiffer(expected: LanguagePair, actual: LanguagePair): boolean {
  const pairs: Array<[string | null | undefined, string | null | undefined]> = [
    [expected.front, actual.front],
    [expected.back, actual.back],
  ];
  return pairs.some(([left, right]) => {
    const expectedCode = normalizeLanguageCode(left);
    const actualCode = normalizeLanguageCode(right);
    return Boolean(expectedCode && actualCode && expectedCode !== actualCode);
  });
}

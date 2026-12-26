import { describe, expect, it } from 'vitest';
import {
  LANGUAGES,
  getLanguage,
  isLanguageCode,
  languageFlag,
  languageMatchesQuery,
  languageName,
  languageOptionLabel,
  languagePairsDiffer,
  normalizeLanguageCode,
  resolveWordLanguage,
} from '../languages';

describe('languages', () => {
  it('has unique language codes', () => {
    const codes = LANGUAGES.map((language) => language.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('sorts languages by Ukrainian name', () => {
    const names = LANGUAGES.map((language) => language.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'uk')));
  });

  it('normalizes regional and alias codes', () => {
    expect(normalizeLanguageCode('en-US')).toBe('en');
    expect(normalizeLanguageCode('uk_UA')).toBe('uk');
    expect(normalizeLanguageCode('iw')).toBe('he');
    expect(normalizeLanguageCode('nb-NO')).toBe('no');
    expect(normalizeLanguageCode('')).toBeNull();
    expect(normalizeLanguageCode(null)).toBeNull();
  });

  it('validates catalogue codes', () => {
    expect(isLanguageCode('en')).toBe(true);
    expect(isLanguageCode('xx')).toBe(false);
    expect(isLanguageCode(null)).toBe(false);
  });

  it('returns catalogue entries and labels', () => {
    expect(getLanguage('en-US')?.code).toBe('en');
    expect(getLanguage('xx')).toBeNull();
    expect(languageName('uk')).toBe('Українська');
    expect(languageName(null)).toBe('Мова не вказана');
    expect(languageOptionLabel('en')).toContain('English');
    expect(languageFlag('uk')).toBe('\u{1F1FA}\u{1F1E6}');
    expect(languageFlag('xx')).toBe('');
  });

  it('matches languages by Ukrainian name, native name, and code', () => {
    expect(languageMatchesQuery('pl', 'polski')).toBe(true);
    expect(languageMatchesQuery('pl', 'польськ')).toBe(true);
    expect(languageMatchesQuery('pl', 'pl')).toBe(true);
    expect(languageMatchesQuery('pl', '')).toBe(true);
    expect(languageMatchesQuery('pl', 'deutsch')).toBe(false);
    expect(languageMatchesQuery('xx', 'polski')).toBe(false);
  });

  it('gives every language a distinct two-letter country code', () => {
    const countries = LANGUAGES.map((language) => language.country);
    expect(countries.every((country) => /^[A-Z]{2}$/.test(country))).toBe(true);
    expect(new Set(countries).size).toBe(countries.length);
  });
});


describe('languagePairsDiffer', () => {
  it('detects a difference on either side', () => {
    expect(languagePairsDiffer({ front: 'en', back: 'uk' }, { front: 'en', back: 'uk' })).toBe(false);
    expect(languagePairsDiffer({ front: 'en', back: 'uk' }, { front: 'de', back: 'uk' })).toBe(true);
    expect(languagePairsDiffer({ front: 'en', back: 'uk' }, { front: 'en', back: 'pl' })).toBe(true);
  });

  it('ignores missing languages and normalizes codes', () => {
    expect(languagePairsDiffer({ front: 'en', back: 'uk' }, { front: null, back: 'uk' })).toBe(false);
    expect(languagePairsDiffer({}, { front: 'en', back: 'uk' })).toBe(false);
    expect(languagePairsDiffer({ front: 'en', back: 'uk' }, { front: 'en-US', back: 'uk-UA' })).toBe(false);
  });
});

describe('resolveWordLanguage', () => {
  it('uses a word override when present and falls back to the deck language', () => {
    expect(resolveWordLanguage('de', 'en')).toBe('de');
    expect(resolveWordLanguage(undefined, 'en')).toBe('en');
    expect(resolveWordLanguage(null, 'en')).toBeUndefined();
    expect(resolveWordLanguage(undefined, undefined)).toBeUndefined();
  });
});

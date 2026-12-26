import { describe, expect, it } from 'vitest';
import {
  MESSAGES,
  UI_LOCALES,
  detectUiLocale,
  formatMessage,
  formatWordCount,
  isUiLocale,
  languageNameIn,
  localePath,
  normalizeUiLocale,
  parseAcceptLanguage,
  stripLocaleFromPath,
  translate,
} from '../i18n';

describe('ui locales', () => {
  it('supports only Ukrainian, English and Polish', () => {
    expect(UI_LOCALES).toEqual(['uk', 'en', 'pl']);
    expect(isUiLocale('uk')).toBe(true);
    expect(isUiLocale('en')).toBe(true);
    expect(isUiLocale('pl')).toBe(true);
    expect(isUiLocale('de')).toBe(false);
    expect(isUiLocale(null)).toBe(false);
  });

  it('normalizes regional tags and aliases', () => {
    expect(normalizeUiLocale('uk-UA')).toBe('uk');
    expect(normalizeUiLocale('en_US')).toBe('en');
    expect(normalizeUiLocale('PL')).toBe('pl');
    expect(normalizeUiLocale('de-DE')).toBeNull();
    expect(normalizeUiLocale('')).toBeNull();
  });

  it('detects the first supported device language with an English fallback', () => {
    expect(detectUiLocale(['de-DE', 'pl-PL', 'en-US'])).toBe('pl');
    expect(detectUiLocale(['en-GB', 'uk-UA'])).toBe('en');
    expect(detectUiLocale(['uk-UA', 'en-US'])).toBe('uk');
    expect(detectUiLocale(['de-DE', 'fr-FR'])).toBe('en');
    expect(detectUiLocale([])).toBe('en');
  });

  it('parses Accept-Language by quality', () => {
    expect(parseAcceptLanguage('de;q=0.9,en-US;q=0.8,pl;q=0.7')).toEqual(['de', 'en-US', 'pl']);
    expect(parseAcceptLanguage('uk;q=0.5, en;q=0.9')).toEqual(['en', 'uk']);
    expect(parseAcceptLanguage('en;q=0')).toEqual([]);
    expect(parseAcceptLanguage(null)).toEqual([]);
  });
});

describe('locale paths', () => {
  it('prefixes paths with the locale', () => {
    expect(localePath('uk', '/')).toBe('/uk');
    expect(localePath('en', '/decks/abc')).toBe('/en/decks/abc');
    expect(localePath('pl', 'decks/abc/study')).toBe('/pl/decks/abc/study');
  });

  it('strips a supported locale prefix from paths', () => {
    expect(stripLocaleFromPath('/uk')).toBe('/');
    expect(stripLocaleFromPath('/en/')).toBe('/');
    expect(stripLocaleFromPath('/pl/decks/abc/study')).toBe('/decks/abc/study');
    expect(stripLocaleFromPath('/decks/abc')).toBe('/decks/abc');
  });
});

describe('translations', () => {
  it('has every key in every locale', () => {
    const ukKeys = Object.keys(MESSAGES.uk).sort();
    for (const locale of UI_LOCALES) {
      expect(Object.keys(MESSAGES[locale]).sort()).toEqual(ukKeys);
      for (const value of Object.values(MESSAGES[locale])) {
        expect(value.trim()).not.toBe('');
      }
    }
  });

  it('interpolates named parameters', () => {
    expect(formatMessage('Hello {name}, {count} items', { name: 'Ann', count: 2 })).toBe(
      'Hello Ann, 2 items',
    );
    expect(formatMessage('Keep {unknown}', { name: 'Ann' })).toBe('Keep {unknown}');
    expect(translate('en', 'study.showHidden', { count: 3 })).toBe('Show hidden (3)');
  });

  it('formats word counts with plural rules', () => {
    expect(formatWordCount('uk', 1)).toBe('1 слово');
    expect(formatWordCount('uk', 3)).toBe('3 слова');
    expect(formatWordCount('uk', 5)).toBe('5 слів');
    expect(formatWordCount('uk', 21)).toBe('21 слово');
    expect(formatWordCount('en', 1)).toBe('1 word');
    expect(formatWordCount('en', 3)).toBe('3 words');
    expect(formatWordCount('pl', 1)).toBe('1 słowo');
    expect(formatWordCount('pl', 2)).toBe('2 słowa');
    expect(formatWordCount('pl', 5)).toBe('5 słów');
  });

  it('localizes language names', () => {
    expect(languageNameIn('uk', 'en')).toBe('Англійська');
    expect(languageNameIn('en', 'pl')).toBe('Polish');
    expect(languageNameIn('pl', 'uk')).toBe('Ukraiński');
    expect(languageNameIn('en', null)).toBe('Language not specified');
  });
});

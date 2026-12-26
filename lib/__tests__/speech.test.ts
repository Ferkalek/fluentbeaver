import { describe, expect, it } from 'vitest';
import { findVoiceForLanguage, hasVoiceForLanguage, voicesForLanguage } from '../speech';

const voices = [
  { lang: 'en-US', name: 'English US' },
  { lang: 'en_GB', name: 'English UK' },
  { lang: 'uk-UA', name: 'Ukrainian', default: true },
  { lang: 'uk_UA', name: 'Ukrainian 2' },
];

describe('speech voice matching', () => {
  it('matches voices by primary language code', () => {
    expect(voicesForLanguage(voices, 'en')).toHaveLength(2);
    expect(voicesForLanguage(voices, 'uk-UA')).toHaveLength(2);
    expect(voicesForLanguage(voices, 'fr')).toHaveLength(0);
  });

  it('reports available voices per language', () => {
    expect(hasVoiceForLanguage(voices, 'en')).toBe(true);
    expect(hasVoiceForLanguage(voices, 'de')).toBe(false);
  });

  it('prefers a default voice', () => {
    expect(findVoiceForLanguage(voices, 'uk')?.name).toBe('Ukrainian');
    expect(findVoiceForLanguage(voices, 'fr')).toBeNull();
  });
});

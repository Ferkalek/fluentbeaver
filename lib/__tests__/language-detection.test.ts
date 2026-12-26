import { describe, expect, it } from 'vitest';
import { detectLanguage, detectLanguagePair, normalizeDetectedLanguage } from '../language-detection';

describe('detectLanguage', () => {
  it.each<[string, string[]]>([
    ['en', ['to figure out', 'keep going', 'the cat is in the house']],
    ['uk', ['з’ясувати', 'щаслива випадковість', 'кіт і пес на дворі']],
    ['ru', ['кот и пёс на дворе', 'привет', 'спасибо']],
    ['es', ['el gato y el perro en la casa', 'hola', 'gracias']],
    ['fr', ['le chat et le chien dans la maison', 'bonjour', 'merci']],
    ['de', ['der Hund und die Katze ist nicht hier', 'danke', 'guten Tag']],
    ['it', ['il gatto e il cane nella casa', 'ciao', 'grazie']],
    ['pt', ['o gato e o cão na casa', 'obrigado', 'olá']],
    ['pl', ['kot i pies w domu', 'dziękuję', 'dzień dobry']],
    ['ja', ['猫', 'こんにちは']],
    ['ko', ['고양이', '안녕하세요']],
    ['zh', ['猫', '你好']],
    ['he', ['שלום', 'תודה']],
    ['ar', ['مرحبا', 'شكرا']],
    ['el', ['γεια σου', 'ευχαριστώ']],
    ['tr', ['merhaba', 'teşekkürler']],
  ])('detects %s', (expected, words) => {
    expect(detectLanguage(words)).toBe(expected);
  });

  it('detects short vocabulary lists', () => {
    expect(detectLanguage(['Flower', 'Car'])).toBe('en');
    expect(detectLanguage(['Dog', 'Cat'])).toBe('en');
    expect(detectLanguage(['Hola', 'Gracias'])).toBe('es');
  });

  it('returns null when there is no usable text', () => {
    expect(detectLanguage([])).toBeNull();
    expect(detectLanguage(['   '])).toBeNull();
    expect(detectLanguage(['12345'])).toBeNull();
  });

  it('detects both columns of a deck', () => {
    expect(
      detectLanguagePair(
        ['to figure out', 'serendipity', 'keep going'],
        ['з’ясувати', 'щаслива випадковість', 'продовжувати'],
      ),
    ).toEqual({ front: 'en', back: 'uk' });
  });

  it('prefers the expected Cyrillic language for ambiguous short words', () => {
    expect(detectLanguage(['проблема'], ['uk'])).toBe('uk');
    expect(detectLanguage(['проблема'], ['ru'])).toBe('ru');
    expect(detectLanguage(['проблема'], ['bg'])).toBe('bg');
    expect(detectLanguagePair(['problem', 'house'], ['проблема', 'дім'], ['en', 'uk'])).toEqual({
      front: 'en',
      back: 'uk',
    });
  });

  it('normalizes detected languages to the catalogue', () => {
    expect(normalizeDetectedLanguage('en')).toBe('en');
    expect(normalizeDetectedLanguage('xx')).toBeNull();
    expect(normalizeDetectedLanguage(null)).toBeNull();
  });
});

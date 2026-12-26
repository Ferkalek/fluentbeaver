import type { Deck, ReviewLevel, Word } from './types';
import { STORAGE_KEY } from './constants';

export { STORAGE_KEY };

export type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isReviewLevel(value: unknown): value is ReviewLevel {
  return value === 1 || value === 2 || value === 3;
}

function isWord(value: unknown): value is Word {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.front === 'string'
    && typeof value.back === 'string'
    && (value.transcription === undefined || typeof value.transcription === 'string')
    && (value.frontLanguage === undefined
      || value.frontLanguage === null
      || typeof value.frontLanguage === 'string')
    && (value.backLanguage === undefined
      || value.backLanguage === null
      || typeof value.backLanguage === 'string')
    && (value.level === null || isReviewLevel(value.level))
    && (value.lastSeen === null || typeof value.lastSeen === 'string')
    && (value.hidden === undefined || typeof value.hidden === 'boolean');
}

function isDeck(value: unknown): value is Deck {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.name === 'string'
    && typeof value.createdAt === 'string'
    && Array.isArray(value.words)
    && value.words.every(isWord)
    && (value.source === undefined || typeof value.source === 'string')
    && (value.frontLanguage === undefined || typeof value.frontLanguage === 'string')
    && (value.backLanguage === undefined || typeof value.backLanguage === 'string');
}

export function isDeckArray(value: unknown): value is Deck[] {
  return Array.isArray(value) && value.every(isDeck);
}

export function parseDecks(rawJson: string): Deck[] {
  let value: unknown;
  try { value = JSON.parse(rawJson); } catch { return []; }
  return isDeckArray(value) ? value : [];
}

export function loadDecks(storage: StorageLike): Deck[] {
  let raw: string | null;
  try { raw = storage.getItem(STORAGE_KEY); } catch { return []; }
  return raw === null ? [] : parseDecks(raw);
}

export function saveDecks(storage: StorageLike, decks: Deck[]): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(decks));
    return true;
  } catch {
    return false;
  }
}

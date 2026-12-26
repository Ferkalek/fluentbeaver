import { FETCH_TIMEOUT_MS } from './constants';
import { normalizeLanguageCode } from './languages';

const DICTIONARY_API_BASE = 'https://api.dictionaryapi.dev/api/v2/entries/en/';
const MAX_WORD_LENGTH = 160;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeTranscription(value: string): string | null {
  const trimmed = value.trim();
  return trimmed || null;
}

export function buildTranscriptionUrl(word: string): string | null {
  const trimmed = word.trim();
  if (!trimmed || trimmed.length > MAX_WORD_LENGTH) return null;
  return `${DICTIONARY_API_BASE}${encodeURIComponent(trimmed)}`;
}

export function extractTranscription(payload: unknown): string | null {
  if (!Array.isArray(payload)) return null;

  for (const entry of payload) {
    if (!isRecord(entry)) continue;

    if (typeof entry.phonetic === 'string') {
      const phonetic = normalizeTranscription(entry.phonetic);
      if (phonetic) return phonetic;
    }

    if (Array.isArray(entry.phonetics)) {
      for (const item of entry.phonetics) {
        if (isRecord(item) && typeof item.text === 'string') {
          const text = normalizeTranscription(item.text);
          if (text) return text;
        }
      }
    }
  }

  return null;
}

function normalizesToEnglish(language: string | null | undefined): boolean {
  if (!language) return true;
  return normalizeLanguageCode(language) === 'en';
}

export async function fetchTranscriptionForWord(
  word: string,
  language?: string | null,
): Promise<string | null> {
  if (!normalizesToEnglish(language)) return null;

  const url = buildTranscriptionUrl(word);
  if (!url) return null;

  try {
    const response = await fetch(url, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      next: { revalidate: 60 * 60 * 24 * 30 },
    });
    if (!response.ok) return null;
    const payload: unknown = await response.json();
    return extractTranscription(payload);
  } catch {
    return null;
  }
}

const pendingRequests = new Map<string, Promise<string | null>>();

async function requestTranscription(word: string): Promise<string | null> {
  const trimmed = word.trim();
  if (!trimmed || trimmed.length > MAX_WORD_LENGTH) return null;

  const key = trimmed.toLowerCase();
  const existing = pendingRequests.get(key);
  if (existing) return existing;

  const request = (async () => {
    try {
      const response = await fetch(`/api/transcription?word=${encodeURIComponent(trimmed)}`, {
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      if (!response.ok) return null;
      const payload: unknown = await response.json();
      if (isRecord(payload) && typeof payload.transcription === 'string') {
        return normalizeTranscription(payload.transcription);
      }
      return null;
    } catch {
      return null;
    }
  })();

  pendingRequests.set(key, request);
  const result = await request;
  if (result === null) pendingRequests.delete(key);
  return result;
}

export async function requestTranscriptions(
  words: readonly string[],
  language?: string | null,
  concurrency = 4,
): Promise<Array<string | null>> {
  const results: Array<string | null> = words.map(() => null);
  if (!normalizesToEnglish(language) || !words.length) return results;

  let nextIndex = 0;
  const workerCount = Math.min(Math.max(1, concurrency), words.length);

  async function worker() {
    while (nextIndex < words.length) {
      const index = nextIndex;
      nextIndex += 1;
      const word = words[index];
      if (!word) continue;
      results[index] = await requestTranscription(word);
    }
  }

  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

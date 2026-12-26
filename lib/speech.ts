import { normalizeLanguageCode } from './languages';

export type SpeechVoice = {
  lang: string;
  name: string;
  default?: boolean;
};

export function voiceLanguageCode(voice: SpeechVoice): string | null {
  return normalizeLanguageCode(voice.lang);
}

export function voicesForLanguage<T extends SpeechVoice>(
  voices: readonly T[],
  languageCode: string,
): T[] {
  const wanted = normalizeLanguageCode(languageCode);
  if (!wanted) return [];
  return voices.filter((voice) => voiceLanguageCode(voice) === wanted);
}

export function hasVoiceForLanguage(voices: readonly SpeechVoice[], languageCode: string): boolean {
  return voicesForLanguage(voices, languageCode).length > 0;
}

export function findVoiceForLanguage<T extends SpeechVoice>(
  voices: readonly T[],
  languageCode: string,
): T | null {
  const matches = voicesForLanguage(voices, languageCode);
  if (!matches.length) return null;
  return matches.find((voice) => voice.default) ?? matches[0];
}

export function getBrowserVoices(): SpeechVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices().map((voice) => ({
    lang: voice.lang,
    name: voice.name,
    default: voice.default,
  }));
}

export function speakText(
  text: string,
  languageCode: string,
  onEnd?: () => void,
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const trimmed = text.trim();
  if (!trimmed) return false;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(trimmed);
  utterance.lang = languageCode;
  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  const rawVoices = window.speechSynthesis.getVoices();
  const voices = rawVoices.map((voice) => ({
    lang: voice.lang,
    name: voice.name,
    default: voice.default,
  }));
  const match = findVoiceForLanguage(voices, languageCode);
  if (match) {
    const selected = rawVoices.find(
      (voice) => voice.name === match.name && voice.lang === match.lang,
    );
    if (selected) utterance.voice = selected;
  }

  window.speechSynthesis.speak(utterance);
  return true;
}

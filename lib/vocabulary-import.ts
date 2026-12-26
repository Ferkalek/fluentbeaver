import { DAY_MS } from './constants';
import { newId } from './ids';
import { DEFAULT_UI_LOCALE, translate, type UiLocale } from './i18n';
import type { Word } from './types';

export function parseVocabularyText(
  input: string,
  locale: UiLocale = DEFAULT_UI_LOCALE,
): { words: Word[]; errors: string[] } {
  const words: Word[] = [];
  const errors: string[] = [];
  const separator = /\s+[-–]\s+|[—–]|:|;| {2,}|\t+/;

  input.split(/\r?\n/).forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) return;

    const match = separator.exec(line);
    if (!match) {
      errors.push(translate(locale, 'vocab.errorLineSeparator', { line: index + 1 }));
      return;
    }

    const front = line.slice(0, match.index).trim();
    const back = line.slice(match.index + match[0].length).trim();
    if (!front || !back) {
      errors.push(translate(locale, 'vocab.errorLineSides', { line: index + 1 }));
      return;
    }

    words.push({ id: newId(), front, back, level: null, lastSeen: null });
  });

  if (!words.length && !errors.length) {
    errors.push(translate(locale, 'vocab.errorEmpty'));
  }
  return { words, errors };
}

export function toWords(rows: string[][]): Word[] {
  const data = rows.filter(row => row[0]?.trim() && row[1]?.trim());
  const first = data[0]?.join(' ').toLowerCase() ?? '';
  const hasHeader = /word|term|original|інозем|слово|phrase|фраза/.test(first) && /translat|переклад|meaning|значен/.test(first);
  return data.slice(hasHeader ? 1 : 0).map(row => {
    const rawLevel = Number(row[2]);
    const level = rawLevel === 1 || rawLevel === 2 || rawLevel === 3 ? rawLevel : null;
    const serialDate = row[3] && /^\d+(?:\.\d+)?$/.test(row[3]) ? new Date(Date.UTC(1899, 11, 30) + Number(row[3]) * DAY_MS) : null;
    const parsedDate = serialDate && !Number.isNaN(serialDate.getTime()) ? serialDate.toISOString() : row[3] && !Number.isNaN(Date.parse(row[3])) ? new Date(row[3]).toISOString() : null;
    return { id: newId(), front: row[0], back: row[1], level, lastSeen: parsedDate };
  });
}

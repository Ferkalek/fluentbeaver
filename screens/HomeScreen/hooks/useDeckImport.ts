import { useState } from 'react';
import type { Word } from '@/lib/types';
import { parseCsv } from '@/lib/csv';
import { parseVocabularyText, toWords } from '@/lib/vocabulary-import';

export type ImportMethod = 'google' | 'text';

export function useDeckImport() {
  const [sheetUrl, setSheetUrl] = useState('');
  const [importMethod, setImportMethod] = useState<ImportMethod>('google');
  const [vocabularyText, setVocabularyText] = useState('');
  const [textImportError, setTextImportError] = useState('');
  const [previewWords, setPreviewWords] = useState<Word[]>([]);
  const [importError, setImportError] = useState('');
  const [loadingImport, setLoadingImport] = useState(false);

  function changeSheetUrl(value: string) {
    setSheetUrl(value);
    setPreviewWords([]);
  }

  function selectImportMethod(method: ImportMethod) {
    setImportMethod(method);
    setPreviewWords([]);
    setImportError('');
    setTextImportError('');
  }

  function changeVocabularyText(value: string) {
    setVocabularyText(value);
    setPreviewWords([]);
    setTextImportError('');
  }

  async function importSheet() {
    setImportError('');
    setPreviewWords([]);

    if (!sheetUrl.trim()) {
      setImportError('Додайте посилання на Google Таблицю.');
      return;
    }

    setLoadingImport(true);

    try {
      const response = await fetch(`/api/sheets?url=${encodeURIComponent(sheetUrl.trim())}`);

      const payload = (await response.json()) as {
        csv?: string;
        error?: string;
      };

      if (!response.ok || !payload.csv) {
        throw new Error(payload.error || 'Не вдалося завантажити таблицю.');
      }

      const words = toWords(parseCsv(payload.csv));

      if (!words.length) {
        throw new Error('У таблиці не знайдено рядків із двома заповненими стовпчиками.');
      }

      setPreviewWords(words);
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Не вдалося завантажити таблицю.');
    } finally {
      setLoadingImport(false);
    }
  }

  function importTextList() {
    const result = parseVocabularyText(vocabularyText);

    setPreviewWords([]);

    if (result.errors.length) {
      setTextImportError(result.errors.slice(0, 4).join('\n'));
      return;
    }

    setPreviewWords(result.words);
    setTextImportError('');
  }

  function resetImport() {
    setSheetUrl('');
    setImportMethod('google');
    setVocabularyText('');
    setTextImportError('');
    setPreviewWords([]);
    setImportError('');
    setLoadingImport(false);
  }

  function clearImportError() {
    setImportError('');
  }

  function requireTextPreview() {
    setTextImportError('Спочатку розбери список і перевір рядки.');
  }

  return {
    sheetUrl,
    importMethod,
    vocabularyText,
    textImportError,
    previewWords,
    importError,
    loadingImport,

    changeSheetUrl,
    selectImportMethod,
    changeVocabularyText,
    importSheet,
    importTextList,
    resetImport,
    clearImportError,
    requireTextPreview,
  };
}

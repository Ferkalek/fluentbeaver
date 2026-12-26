import { useState } from 'react';
import { useI18n } from '@/shared/i18n';
import type { Word } from '@/lib/types';
import { parseCsv } from '@/lib/csv';
import { parseVocabularyText, toWords } from '@/lib/vocabulary-import';

export type ImportMethod = 'google' | 'text';

export function useDeckImport() {
  const { t, locale } = useI18n();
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

  async function importSheet(): Promise<Word[] | null> {
    setImportError('');
    setPreviewWords([]);

    if (!sheetUrl.trim()) {
      setImportError(t('import.errorUrlMissing'));
      return null;
    }

    setLoadingImport(true);

    try {
      const response = await fetch(
        `/api/sheets?url=${encodeURIComponent(sheetUrl.trim())}&locale=${locale}`,
      );

      const payload = (await response.json()) as {
        csv?: string;
        error?: string;
      };

      if (!response.ok || !payload.csv) {
        throw new Error(payload.error || t('import.errorLoad'));
      }

      const words = toWords(parseCsv(payload.csv));

      if (!words.length) {
        throw new Error(t('import.errorEmpty'));
      }

      setPreviewWords(words);
      return words;
    } catch (error) {
      setImportError(error instanceof Error ? error.message : t('import.errorLoad'));
      return null;
    } finally {
      setLoadingImport(false);
    }
  }

  function importTextList(): Word[] | null {
    const result = parseVocabularyText(vocabularyText, locale);

    setPreviewWords([]);

    if (result.errors.length) {
      setTextImportError(result.errors.slice(0, 4).join('\n'));
      return null;
    }

    setPreviewWords(result.words);
    setTextImportError('');
    return result.words;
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

  function applyTranscriptions(updates: Map<string, string>) {
    if (!updates.size) return;
    setPreviewWords((current) =>
      current.map((word) => {
        const transcription = updates.get(word.id);
        return transcription ? { ...word, transcription } : word;
      }),
    );
  }

  function clearImportError() {
    setImportError('');
  }

  function requireTextPreview() {
    setTextImportError(t('import.errorParseFirst'));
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
    applyTranscriptions,
    clearImportError,
    requireTextPreview,
  };
}

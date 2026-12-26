'use client';

import { useEffect, useId, useState, type FormEvent } from 'react';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { useI18n } from '@/shared/i18n';
import { useLocaleRouter } from '@/shared/navigation';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { Modal } from '@/shared/components/Modal/Modal';
import { newId } from '@/lib/ids';
import { LanguageLabel } from '@/shared/components/LanguageLabel/LanguageLabel';
import { LanguageSelect } from '@/shared/components/LanguageSettingsModal/LanguageControls';
import { detectLanguagePair, normalizeDetectedLanguage } from '@/lib/language-detection';
import { fillMissingDeckLanguages } from '@/lib/decks';
import { languagePairsDiffer } from '@/lib/languages';
import { requestTranscriptions } from '@/lib/transcription';
import type { Deck, Word } from '@/lib/types';
import { FormLabel } from '../form/FormLabel/FormLabel';
import { FormInput } from '../form/FormInput/FormInput';
import { FormSelect } from '../form/FormSelect/FormSelect';
import { FormTextarea } from '../form/FormTextarea/FormTextarea';
import { FormError } from '../form/FormError/FormError';
import { FormTabs } from '../form/FormTabs/FormTabs';
import { FormHint } from '../form/FormHint/FormHint';
import { FormDivider } from '../form/FormDivider/FormDivider';
import { FormActions } from '../form/FormActions/FormActions';
import { useDeckImport } from './useDeckImport';
import styles from './CreateDeckModal.module.scss';

type DestinationMode = 'existing' | 'new';

export function CreateDeckModal() {
  const router = useLocaleRouter();
  const { t, wordsCount } = useI18n();
  const {
    decks,
    setDecks,
    createDeckTargetId,
    createDeckMode,
    closeCreateDeck,
    languageSettings,
  } = useApp();

  const titleId = useId();
  const deckSelectId = useId();
  const deckNameId = useId();
  const sheetUrlId = useId();
  const vocabularyTextId = useId();
  const vocabularyHelpId = useId();

  const {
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
    clearImportError,
    requireTextPreview,
    applyTranscriptions,
  } = useDeckImport();

  const hasDecks = decks.length > 0;
  const [mode, setMode] = useState<DestinationMode>(() =>
    !hasDecks || createDeckMode === 'new' ? 'new' : 'existing',
  );
  const [selectedDeckId, setSelectedDeckId] = useState(
    () => decks.find((deck) => deck.id === createDeckTargetId)?.id ?? decks[0]?.id ?? '',
  );
  const [deckName, setDeckName] = useState('');
  const [frontLanguage, setFrontLanguage] = useState<string | null>(null);
  const [backLanguage, setBackLanguage] = useState<string | null>(null);
  const [transcribing, setTranscribing] = useState(false);

  const selectedDeck = decks.find((deck) => deck.id === selectedDeckId) ?? decks[0] ?? null;
  const effectiveMode: DestinationMode = hasDecks ? mode : 'new';
  const addingToExisting = effectiveMode === 'existing';
  const canReturnToSelect = hasDecks && createDeckMode !== 'new';

  const languageMismatch =
    addingToExisting &&
    selectedDeck !== null &&
    previewWords.length > 0 &&
    languagePairsDiffer(
      { front: selectedDeck.frontLanguage, back: selectedDeck.backLanguage },
      { front: frontLanguage, back: backLanguage },
    );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCreateDeck();
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeCreateDeck]);

  async function detectAndApplyLanguages(words: Word[]) {
    const detected = detectLanguagePair(
      words.map((word) => word.front),
      words.map((word) => word.back),
      languageSettings.enabledLanguages,
    );
    const front = normalizeDetectedLanguage(detected.front);
    const back = normalizeDetectedLanguage(detected.back);
    setFrontLanguage(front);
    setBackLanguage(back);
    setTranscribing(true);

    try {
      const transcriptions = await requestTranscriptions(
        words.map((word) => word.front),
        front,
      );
      const updates = new Map<string, string>();
      words.forEach((word, index) => {
        const transcription = transcriptions[index];
        if (transcription) updates.set(word.id, transcription);
      });
      applyTranscriptions(updates);
    } finally {
      setTranscribing(false);
    }
  }

  async function handleImportTextList() {
    const words = importTextList();
    if (!words) return;
    await detectAndApplyLanguages(words);
  }

  async function handleImportSheet() {
    const words = await importSheet();
    if (!words) return;
    await detectAndApplyLanguages(words);
  }

  function handleClose() {
    clearImportError();
    closeCreateDeck();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (addingToExisting) {
      if (!selectedDeck || !previewWords.length) return;

      setDecks((current) =>
        current.map((deck) =>
          deck.id === selectedDeck.id
            ? fillMissingDeckLanguages(
                { ...deck, words: [...deck.words, ...previewWords] },
                languageSettings.enabledLanguages,
              )
            : deck,
        ),
      );

      closeCreateDeck();
      router.push(`/decks/${encodeURIComponent(selectedDeck.id)}`);
      return;
    }

    const name = deckName.trim();
    if (!name) return;

    if (importMethod === 'text' && vocabularyText.trim() && !previewWords.length) {
      requireTextPreview();
      return;
    }

    const deck: Deck = {
      id: newId(),
      name,
      createdAt: new Date().toISOString(),
      words: previewWords,
      source: importMethod === 'google' && previewWords.length ? sheetUrl.trim() : undefined,
      frontLanguage: frontLanguage ?? undefined,
      backLanguage: backLanguage ?? undefined,
    };

    setDecks((current) => [deck, ...current]);
    closeCreateDeck();
    router.push(`/decks/${encodeURIComponent(deck.id)}`);
  }

  const canSubmit = addingToExisting
    ? Boolean(selectedDeck) && previewWords.length > 0 && !transcribing
    : Boolean(deckName.trim()) && !transcribing;

  return (
    <Modal
      titleId={titleId}
      eyebrow={addingToExisting ? t('create.eyebrowAdd') : t('create.eyebrowNew')}
      title={addingToExisting ? t('create.titleAdd') : t('create.titleNew')}
      titleMeta={
        addingToExisting && selectedDeck && (selectedDeck.frontLanguage || selectedDeck.backLanguage) ? (
          <div className={styles.titleLanguages}>
            {selectedDeck.frontLanguage && <LanguageLabel code={selectedDeck.frontLanguage} />}
            {selectedDeck.frontLanguage && selectedDeck.backLanguage && (
              <span aria-hidden='true'>→</span>
            )}
            {selectedDeck.backLanguage && <LanguageLabel code={selectedDeck.backLanguage} />}
          </div>
        ) : undefined
      }
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit}>
        {addingToExisting ? (
          <>
            <FormLabel htmlFor={deckSelectId}>{t('create.destinationLabel')}</FormLabel>
            <div className={styles.destinationRow}>
              <div className={styles.destinationField}>
                <FormSelect
                  id={deckSelectId}
                  value={selectedDeck?.id ?? ''}
                  onChange={setSelectedDeckId}
                  options={decks.map((deck) => ({
                    value: deck.id,
                    label: deck.name,
                  }))}
                />
              </div>
              <Button
                type='button'
                variant='outline'
                className={styles.modeButton}
                onClick={() => setMode('new')}
              >
                <Icon name='plus' size={17} />
                {t('create.newButton')}
              </Button>
            </div>
          </>
        ) : (
          <>
            <FormLabel htmlFor={deckNameId}>
              {hasDecks ? t('create.newDeckLabel') : t('create.deckNameLabel')}
            </FormLabel>
            <div className={styles.destinationRow}>
              <div className={styles.destinationField}>
                <FormInput
                  id={deckNameId}
                  autoFocus
                  placeholder={
                    hasDecks
                      ? t('create.deckNamePlaceholderNew')
                      : t('create.deckNamePlaceholderFirst')
                  }
                  value={deckName}
                  onChange={(event) => setDeckName(event.target.value)}
                  aria-invalid={!deckName.trim() && Boolean(deckName)}
                  required
                  maxLength={70}
                />
              </div>
              {canReturnToSelect && (
                <Button
                  type='button'
                  variant='outline'
                  className={styles.modeButton}
                  onClick={() => setMode('existing')}
                >
                  <Icon name='back' size={17} />
                  {t('common.back')}
                </Button>
              )}
            </div>
          </>
        )}

        <FormDivider text={t('create.dividerNewWords')} />
        <FormTabs
          ariaLabel={t('create.methodAria')}
          value={importMethod}
          onChange={selectImportMethod}
          tabs={[
            { value: 'google', label: t('create.tabGoogle'), icon: 'upload' },
            { value: 'text', label: t('create.tabText'), icon: 'text' },
          ]}
        />
        {importMethod === 'google' ? (
          <>
            <FormLabel htmlFor={sheetUrlId}>
              {t('create.sheetLabel')}{' '}
              <span className={styles.optional}>{t('create.optional')}</span>
            </FormLabel>
            <div className={styles.importField}>
              <FormInput
                id={sheetUrlId}
                type='url'
                placeholder='https://docs.google.com/spreadsheets/d/…'
                value={sheetUrl}
                onChange={(event) => changeSheetUrl(event.target.value)}
              />
              <Button
                type='button'
                variant='soft'
                className={styles.importButton}
                onClick={handleImportSheet}
                disabled={loadingImport || !sheetUrl.trim()}
              >
                <Icon name='upload' size={17} />
                {loadingImport ? t('create.loading') : t('create.import')}
              </Button>
            </div>
            <FormHint>{t('create.sheetHint')}</FormHint>
            {importError && <FormError className={styles.inlineError}>{importError}</FormError>}
          </>
        ) : (
          <>
            <div className={styles.textareaHeader}>
              <FormLabel htmlFor={vocabularyTextId}>
                {t('create.pairsLabel')}
                <span className={styles.optional}>{t('create.perLine')}</span>
              </FormLabel>

              {vocabularyText && (
                <button
                  type='button'
                  className={styles.clearButton}
                  onClick={() => {
                    changeVocabularyText('');
                    clearImportError();
                  }}
                  aria-label={t('create.clearAria')}
                >
                  <Icon name='close' size={14} />
                  {t('create.clear')}
                </button>
              )}
            </div>
            <FormTextarea
              id={vocabularyTextId}
              placeholder={t('create.textPlaceholder')}
              value={vocabularyText}
              onChange={(event) => changeVocabularyText(event.target.value)}
              aria-describedby={vocabularyHelpId}
            />
            <FormHint id={vocabularyHelpId}>{t('create.textHint')}</FormHint>
            <div className={styles.textImportActions}>
              <Button
                type='button'
                variant='soft'
                onClick={handleImportTextList}
                disabled={!vocabularyText.trim()}
              >
                <Icon name='check' size={16} />
                {t('create.parse')}
              </Button>
            </div>
            {textImportError && (
              <FormError className={styles.textImportError}>{textImportError}</FormError>
            )}
          </>
        )}
        {previewWords.length > 0 && (
          <div className={styles.importPreview}>
            <span className={styles.previewCheck}>
              <Icon name='check' size={15} />
            </span>
            <span>
              <strong>
                {t('create.previewReady', { words: wordsCount(previewWords.length) })}
              </strong>
              <small>
                {previewWords
                  .slice(0, 2)
                  .map((word) => `${word.front} — ${word.back}`)
                  .join(' · ')}
                {previewWords.length > 2 ? ' …' : ''}
              </small>
            </span>
          </div>
        )}
        {transcribing && <FormHint>{t('create.transcriptionLoading')}</FormHint>}
        {previewWords.length > 0 && (
          <>
            <FormDivider
              text={
                addingToExisting
                  ? t('create.detectedLanguages')
                  : t('create.dividerDeckLanguages')
              }
            />
            <div className={styles.languageRow}>
              <LanguageSelect
                label={t('create.frontLang')}
                value={frontLanguage}
                onChange={setFrontLanguage}
                emptyLabel={t('create.notSpecified')}
                showSelectedHint={false}
              />
              <LanguageSelect
                label={t('create.backLang')}
                value={backLanguage}
                onChange={setBackLanguage}
                emptyLabel={t('create.notSpecified')}
                showSelectedHint={false}
              />
            </div>
            {!addingToExisting && (!frontLanguage || !backLanguage) && (
              <FormHint>{t('create.missingLangsHint')}</FormHint>
            )}
            {addingToExisting && languageMismatch && (
              <FormError className={styles.languageMismatch}>{t('create.langMismatch')}</FormError>
            )}
          </>
        )}
        <FormActions>
          <Button type='button' variant='outline' onClick={handleClose}>
            {t('common.cancel')}
          </Button>
          <Button type='submit' variant='primary' disabled={!canSubmit}>
            {addingToExisting ? t('create.titleAdd') : t('create.titleNew')}
            <Icon name={addingToExisting ? 'plus' : 'arrow'} size={17} />
          </Button>
        </FormActions>
      </form>
    </Modal>
  );
}

export default CreateDeckModal;

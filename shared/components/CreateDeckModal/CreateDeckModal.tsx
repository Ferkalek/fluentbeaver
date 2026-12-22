'use client';

import { useEffect, useId, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { Modal } from '@/shared/components/Modal/Modal';
import { newId } from '@/lib/ids';
import type { Deck } from '@/lib/types';
import { FormLabel } from '../form/FormLabel/FormLabel';
import { FormInput } from '../form/FormInput/FormInput';
import { FormSelect } from '../form/FormSelect/FormSelect';
import { FormTextarea } from '../form/FormTextarea/FormTextarea';
import { FormError } from '../form/FormError/FormError';
import { FormTabs } from '../form/FormTabs/FormTabs';
import { FormHint } from '../form/FormHint/FormHint';
import { FormDivider } from '../form/FormDivider/FormDivider';
import { FormActions } from '../form/FormActions/FormActions';
import { FormBody } from '../form/FormBody/FormBody';
import { useDeckImport } from './useDeckImport';
import styles from './CreateDeckModal.module.scss';

type DestinationMode = 'existing' | 'new';

export function CreateDeckModal() {
  const router = useRouter();
  const { decks, setDecks, createDeckTargetId, createDeckMode, closeCreateDeck } = useApp();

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
  } = useDeckImport();

  const hasDecks = decks.length > 0;
  const [mode, setMode] = useState<DestinationMode>(() =>
    !hasDecks || createDeckMode === 'new' ? 'new' : 'existing',
  );
  const [selectedDeckId, setSelectedDeckId] = useState(
    () => decks.find((deck) => deck.id === createDeckTargetId)?.id ?? decks[0]?.id ?? '',
  );
  const [deckName, setDeckName] = useState('');

  const selectedDeck = decks.find((deck) => deck.id === selectedDeckId) ?? decks[0] ?? null;
  const effectiveMode: DestinationMode = hasDecks ? mode : 'new';
  const addingToExisting = effectiveMode === 'existing';
  const canReturnToSelect = hasDecks && createDeckMode !== 'new';

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCreateDeck();
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeCreateDeck]);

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
          deck.id === selectedDeck.id ? { ...deck, words: [...deck.words, ...previewWords] } : deck,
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
    };

    setDecks((current) => [deck, ...current]);
    closeCreateDeck();
    router.push(`/decks/${encodeURIComponent(deck.id)}`);
  }

  const canSubmit = addingToExisting
    ? Boolean(selectedDeck) && previewWords.length > 0
    : Boolean(deckName.trim());

  return (
    <Modal
      titleId={titleId}
      eyebrow={addingToExisting ? 'ДОДАТИ СЛОВА' : 'НОВИЙ РОЗДІЛ'}
      title={addingToExisting ? 'Додати слова' : 'Створити колоду'}
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit}>
        <FormBody>
        {addingToExisting ? (
          <>
            <FormLabel htmlFor={deckSelectId}>Куди додати слова?</FormLabel>
            <div className={styles.destinationRow}>
              <div className={styles.destinationField}>
                <FormSelect
                  id={deckSelectId}
                  value={selectedDeck?.id ?? ''}
                  onChange={(event) => setSelectedDeckId(event.target.value)}
                >
                  {decks.map((deck) => (
                    <option key={deck.id} value={deck.id}>
                      {deck.name}
                    </option>
                  ))}
                </FormSelect>
              </div>
              <Button
                type='button'
                variant='outline'
                className={styles.modeButton}
                onClick={() => setMode('new')}
              >
                <Icon name='plus' size={17} />
                Нова
              </Button>
            </div>
          </>
        ) : (
          <>
            <FormLabel htmlFor={deckNameId}>{hasDecks ? 'Нова колода' : 'Назва колоди'}</FormLabel>
            <div className={styles.destinationRow}>
              <div className={styles.destinationField}>
                <FormInput
                  id={deckNameId}
                  autoFocus
                  placeholder={hasDecks ? 'Назва колоди' : 'Введіть назву колоди'}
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
                  Назад
                </Button>
              )}
            </div>
          </>
        )}

        <FormDivider text='НОВІ СЛОВА' />
        <FormTabs
          ariaLabel='Спосіб додавання слів'
          value={importMethod}
          onChange={selectImportMethod}
          tabs={[
            { value: 'google', label: 'Google Таблиця', icon: 'upload' },
            { value: 'text', label: 'Вставити текст', icon: 'text' },
          ]}
        />
        {importMethod === 'google' ? (
          <>
            <FormLabel htmlFor={sheetUrlId}>
              Посилання на таблицю <span className={styles.optional}>необов’язково</span>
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
                onClick={importSheet}
                disabled={loadingImport || !sheetUrl.trim()}
              >
                <Icon name='upload' size={17} />
                {loadingImport ? 'Завантаження…' : 'Завантажити'}
              </Button>
            </div>
            <FormHint>
              Потрібен доступ «Усі, хто має посилання — читач». Перші два стовпці: слово та
              переклад. Третій і четвертий: рівень та дата.
            </FormHint>
            {importError && <FormError className={styles.inlineError}>{importError}</FormError>}
          </>
        ) : (
          <>
            <div className={styles.textareaHeader}>
              <FormLabel htmlFor={vocabularyTextId}>
                Слова й переклади
                <span className={styles.optional}>по одному запису на рядок</span>
              </FormLabel>

              {vocabularyText && (
                <button
                  type='button'
                  className={styles.clearButton}
                  onClick={() => {
                    changeVocabularyText('');
                    clearImportError();
                  }}
                  aria-label='Очистити текст'
                >
                  <Icon name='close' size={14} />
                  Очистити
                </button>
              )}
            </div>
            <FormTextarea
              id={vocabularyTextId}
              placeholder={
                'to figure out — з’ясувати\nserendipity: щаслива випадковість\nkeep going; продовжувати'
              }
              value={vocabularyText}
              onChange={(event) => changeVocabularyText(event.target.value)}
              aria-describedby={vocabularyHelpId}
            />
            <FormHint id={vocabularyHelpId}>
              Розділяй слово й переклад тире, довгим тире, двокрапкою, крапкою з комою або кількома
              пробілами.
            </FormHint>
            <div className={styles.textImportActions}>
              <Button
                type='button'
                variant='soft'
                onClick={importTextList}
                disabled={!vocabularyText.trim()}
              >
                <Icon name='check' size={16} />
                Розібрати список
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
                {previewWords.length} {previewWords.length === 1 ? 'слово' : 'слів'} готово до
                імпорту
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
        </FormBody>
        <FormActions>
          <Button type='button' variant='outline' onClick={handleClose}>
            Скасувати
          </Button>
          <Button type='submit' variant='primary' disabled={!canSubmit}>
            {addingToExisting ? 'Додати слова' : 'Створити колоду'}
            <Icon name={addingToExisting ? 'plus' : 'arrow'} size={17} />
          </Button>
        </FormActions>
      </form>
    </Modal>
  );
}

export default CreateDeckModal;

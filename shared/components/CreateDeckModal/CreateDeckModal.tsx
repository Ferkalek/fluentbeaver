import type { FormEvent } from 'react';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import modalStyles from '@/shared/components/Modal/Modal.module.scss';
import { Modal } from '@/shared/components/Modal/Modal';
import type { Word } from '@/lib/types';
import styles from './CreateDeckModal.module.scss';

type CreateDeckModalProps = {
  titleId: string;
  deckNameId: string;
  sheetUrlId: string;
  vocabularyTextId: string;
  vocabularyHelpId: string;
  deckName: string;
  sheetUrl: string;
  importMethod: 'google' | 'text';
  vocabularyText: string;
  textImportError: string;
  importError: string;
  loadingImport: boolean;
  previewWords: Word[];
  onDeckNameChange: (value: string) => void;
  onSheetUrlChange: (value: string) => void;
  onSelectImportMethod: (method: 'google' | 'text') => void;
  onVocabularyTextChange: (value: string) => void;
  onImportSheet: () => void;
  onImportTextList: () => void;
  onCreateDeck: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
};

export function CreateDeckModal({
  titleId,
  deckNameId,
  sheetUrlId,
  vocabularyTextId,
  vocabularyHelpId,
  deckName,
  sheetUrl,
  importMethod,
  vocabularyText,
  textImportError,
  importError,
  loadingImport,
  previewWords,
  onDeckNameChange,
  onSheetUrlChange,
  onSelectImportMethod,
  onVocabularyTextChange,
  onImportSheet,
  onImportTextList,
  onCreateDeck,
  onClose,
}: CreateDeckModalProps) {
  return (
    <Modal titleId={titleId} eyebrow='НОВИЙ РОЗДІЛ' title='Створити колоду' onClose={onClose}>
      <form onSubmit={onCreateDeck} className={modalStyles.modalForm}>
        <label className={modalStyles.fieldLabel} htmlFor={deckNameId}>
          Назва колоди
        </label>
        <input
          id={deckNameId}
          className={modalStyles.textInput}
          autoFocus
          placeholder='Наприклад, English for travel'
          value={deckName}
          onChange={(event) => onDeckNameChange(event.target.value)}
          required
          maxLength={70}
        />
        <div className={styles.formDivider}>
          <span>ДОДАТИ СЛОВА</span>
        </div>
        <div className={styles.importTabs} role='group' aria-label='Спосіб додавання слів'>
          <button
            type='button'
            className={styles.importTab}
            aria-pressed={importMethod === 'google'}
            onClick={() => onSelectImportMethod('google')}
          >
            <Icon name='upload' size={16} />
            Google Таблиця
          </button>
          <button
            type='button'
            className={styles.importTab}
            aria-pressed={importMethod === 'text'}
            onClick={() => onSelectImportMethod('text')}
          >
            <Icon name='text' size={16} />
            Вставити текст
          </button>
        </div>
        {importMethod === 'google' ? (
          <>
            <label className={modalStyles.fieldLabel} htmlFor={sheetUrlId}>
              Посилання на таблицю <span className={styles.optional}>необов’язково</span>
            </label>
            <div className={styles.importField}>
              <input
                id={sheetUrlId}
                className={modalStyles.textInput}
                type='url'
                placeholder='https://docs.google.com/spreadsheets/d/…'
                value={sheetUrl}
                onChange={(event) => onSheetUrlChange(event.target.value)}
              />
              <Button
                type='button'
                variant='soft'
                className={styles.importButton}
                onClick={onImportSheet}
                disabled={loadingImport || !sheetUrl.trim()}
              >
                <Icon name='upload' size={17} />
                {loadingImport ? 'Завантаження…' : 'Завантажити'}
              </Button>
            </div>
            <p className={modalStyles.fieldHelp}>
              Потрібен доступ «Усі, хто має посилання — читач». Перші два стовпці: слово та
              переклад. Третій і четвертий: рівень та дата.
            </p>
            {importError && (
              <p className={styles.inlineError} role='alert'>
                {importError}
              </p>
            )}
          </>
        ) : (
          <>
            <label className={modalStyles.fieldLabel} htmlFor={vocabularyTextId}>
              Слова й переклади <span className={styles.optional}>по одному запису на рядок</span>
            </label>
            <textarea
              id={vocabularyTextId}
              className={`${modalStyles.textInput} ${styles.vocabularyTextarea}`}
              placeholder={
                'to figure out — з’ясувати\nserendipity: щаслива випадковість\nkeep going; продовжувати'
              }
              value={vocabularyText}
              onChange={(event) => onVocabularyTextChange(event.target.value)}
              aria-describedby={vocabularyHelpId}
            />
            <p id={vocabularyHelpId} className={modalStyles.fieldHelp}>
              Розділяй слово й переклад тире, довгим тире, двокрапкою, крапкою з комою або кількома
              пробілами.
            </p>
            <div className={styles.textImportActions}>
              <Button
                type='button'
                variant='soft'
                onClick={onImportTextList}
                disabled={!vocabularyText.trim()}
              >
                <Icon name='check' size={16} />
                Розібрати список
              </Button>
            </div>
            {textImportError && (
              <p className={`${styles.inlineError} ${styles.textImportError}`} role='alert'>
                {textImportError}
              </p>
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
        <div className={modalStyles.modalActions}>
          <Button type='button' variant='outline' onClick={onClose}>
            Скасувати
          </Button>
          <Button type='submit' variant='primary' disabled={!deckName.trim()}>
            Створити колоду
            <Icon name='arrow' size={17} />
          </Button>
        </div>
      </form>
    </Modal>
  );
}

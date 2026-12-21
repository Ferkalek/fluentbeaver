import type { FormEvent } from 'react';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { Modal } from '@/shared/components/Modal/Modal';
import type { Word } from '@/lib/types';
import { FormLabel } from '../form/FormLabel/FormLabel';
import { FormInput } from '../form/FormInput/FormInput';
import { FormTextarea } from '../form/FormTextarea/FormTextarea';
import { FormError } from '../form/FormError/FormError';
import { FormTabs } from '../form/FormTabs/FormTabs';
import { FormHint } from '../form/FormHint/FormHint';
import { FormDivider } from '../form/FormDivider/FormDivider';
import { FormActions } from '../form/FormActions/FormActions';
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
      <form onSubmit={onCreateDeck}>
        <FormLabel htmlFor={deckNameId}>Назва колоди</FormLabel>
        <FormInput
          id={deckNameId}
          autoFocus
          placeholder='Наприклад, English for travel'
          value={deckName}
          onChange={(event) => onDeckNameChange(event.target.value)}
          required
          maxLength={70}
        />
        <FormDivider text='ДОДАТИ СЛОВА' />
        <FormTabs
          ariaLabel='Спосіб додавання слів'
          value={importMethod}
          onChange={onSelectImportMethod}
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
            <FormHint>
              Потрібен доступ «Усі, хто має посилання — читач». Перші два стовпці: слово та
              переклад. Третій і четвертий: рівень та дата.
            </FormHint>
            {importError && <FormError className={styles.inlineError}>{importError}</FormError>}
          </>
        ) : (
          <>
            <FormLabel htmlFor={vocabularyTextId}>
              Слова й переклади <span className={styles.optional}>по одному запису на рядок</span>
            </FormLabel>
            <FormTextarea
              id={vocabularyTextId}
              placeholder={
                'to figure out — з’ясувати\nserendipity: щаслива випадковість\nkeep going; продовжувати'
              }
              value={vocabularyText}
              onChange={(event) => onVocabularyTextChange(event.target.value)}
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
                onClick={onImportTextList}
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
        <FormActions>
          <Button type='button' variant='outline' onClick={onClose}>
            Скасувати
          </Button>
          <Button type='submit' variant='primary' disabled={!deckName.trim()}>
            Створити колоду
            <Icon name='arrow' size={17} />
          </Button>
        </FormActions>
      </form>
    </Modal>
  );
}

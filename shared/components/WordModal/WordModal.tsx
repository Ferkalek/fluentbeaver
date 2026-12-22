import type { FormEvent } from 'react';
import { NEW_DECK_DESTINATION } from '@/lib/constants';
import type { Deck } from '@/lib/types';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { Modal } from '@/shared/components/Modal/Modal';
import styles from './WordModal.module.scss';
import { FormLabel } from '../form/FormLabel/FormLabel';
import { FormInput } from '../form/FormInput/FormInput';
import { FormSelect } from '../form/FormSelect/FormSelect';
import { FormHint } from '../form/FormHint/FormHint';
import { FormError } from '../form/FormError/FormError';
import { FormActions } from '../form/FormActions/FormActions';

type WordModalProps = {
  titleId: string;
  wordFrontId: string;
  wordFrontErrorId: string;
  wordBackId: string;
  wordBackErrorId: string;
  wordDeckId: string;
  newDeckNameId: string;
  newDeckNameErrorId: string;
  editing: boolean;
  wordFront: string;
  wordBack: string;
  wordErrors: { front?: string; back?: string; newDeckName?: string };
  decks: Deck[];
  destinationDeckId: string;
  newDeckName: string;
  onFrontChange: (value: string) => void;
  onBackChange: (value: string) => void;
  onDestinationChange: (value: string) => void;
  onNewDeckNameChange: (value: string) => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
};

export function WordModal({
  titleId,
  wordFrontId,
  wordFrontErrorId,
  wordBackId,
  wordBackErrorId,
  wordDeckId,
  newDeckNameId,
  newDeckNameErrorId,
  editing,
  wordFront,
  wordBack,
  wordErrors,
  decks,
  destinationDeckId,
  newDeckName,
  onFrontChange,
  onBackChange,
  onDestinationChange,
  onNewDeckNameChange,
  onSave,
  onClose,
}: WordModalProps) {
  const creatingNewDeck = editing && destinationDeckId === NEW_DECK_DESTINATION;
  return (
    <Modal
      titleId={titleId}
      eyebrow={editing ? 'РЕДАГУВАТИ У КОЛОДІ' : 'ДОДАТИ ДО КОЛОДИ'}
      title={editing ? 'Редагувати слово' : 'Нове слово'}
      onClose={onClose}
    >
      <form noValidate onSubmit={onSave}>
        <FormLabel htmlFor={wordFrontId}>Іноземне слово або фраза</FormLabel>
        <FormInput
          id={wordFrontId}
          autoFocus
          placeholder='Наприклад, to figure out'
          value={wordFront}
          onChange={(event) => onFrontChange(event.target.value)}
          aria-invalid={Boolean(wordErrors.front)}
          aria-describedby={wordErrors.front ? wordFrontErrorId : undefined}
          required
          maxLength={160}
        />
        {wordErrors.front && <FormError id={wordFrontErrorId}>{wordErrors.front}</FormError>}
        <FormLabel className={styles.fieldLabelGap} htmlFor={wordBackId}>
          Переклад
        </FormLabel>
        <FormInput
          id={wordBackId}
          placeholder='Наприклад, з’ясувати'
          value={wordBack}
          onChange={(event) => onBackChange(event.target.value)}
          aria-invalid={Boolean(wordErrors.back)}
          aria-describedby={wordErrors.back ? wordBackErrorId : undefined}
          required
          maxLength={240}
        />
        {wordErrors.back && <FormError id={wordBackErrorId}>{wordErrors.back}</FormError>}
        {editing && (
          <>
            <FormLabel
              className={`${styles.fieldLabelGap} ${styles.moveLabel}`}
              htmlFor={wordDeckId}
            >
              Колода
            </FormLabel>
            <FormSelect
              id={wordDeckId}
              value={destinationDeckId}
              onChange={(event) => onDestinationChange(event.target.value)}
            >
              {decks.map((deck) => (
                <option key={deck.id} value={deck.id}>
                  {deck.name}
                </option>
              ))}
              <option value={NEW_DECK_DESTINATION}>Нова колода</option>
            </FormSelect>
            {creatingNewDeck && (
              <>
                <FormInput
                  className={styles.newDeckInput}
                  id={newDeckNameId}
                  autoFocus
                  placeholder='Назва нової колоди'
                  value={newDeckName}
                  onChange={(event) => onNewDeckNameChange(event.target.value)}
                  aria-invalid={Boolean(wordErrors.newDeckName)}
                  aria-describedby={wordErrors.newDeckName ? newDeckNameErrorId : undefined}
                  required
                  maxLength={70}
                />
                {wordErrors.newDeckName && (
                  <FormError id={newDeckNameErrorId}>{wordErrors.newDeckName}</FormError>
                )}
              </>
            )}
          </>
        )}
        <FormHint>Статус знання та дата повторення оновлюватимуться під час навчання.</FormHint>
        <FormActions>
          <Button type='button' variant='outline' onClick={onClose}>
            Скасувати
          </Button>
          <Button type='submit' variant='primary'>
            {editing ? 'Зберегти зміни' : 'Додати словa'}
            <Icon name={editing ? 'check' : 'plus'} size={17} />
          </Button>
        </FormActions>
      </form>
    </Modal>
  );
}

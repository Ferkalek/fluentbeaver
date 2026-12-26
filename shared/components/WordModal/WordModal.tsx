import type { FormEvent } from 'react';
import { NEW_DECK_DESTINATION } from '@/lib/constants';
import { useI18n } from '@/shared/i18n';
import type { Deck } from '@/lib/types';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { Modal } from '@/shared/components/Modal/Modal';
import { LanguageBar } from '@/shared/components/LanguageBar/LanguageBar';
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
  wordFrontLanguage?: string | null;
  wordBackLanguage?: string | null;
  languageMismatch?: string | null;
  onFrontChange: (value: string) => void;
  onBackChange: (value: string) => void;
  onDestinationChange: (value: string) => void;
  onNewDeckNameChange: (value: string) => void;
  onLanguagesChange: (frontLanguage: string | null, backLanguage: string | null) => void;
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
  wordFrontLanguage,
  wordBackLanguage,
  languageMismatch,
  onFrontChange,
  onBackChange,
  onDestinationChange,
  onNewDeckNameChange,
  onLanguagesChange,
  onSave,
  onClose,
}: WordModalProps) {
  const { t } = useI18n();
  const creatingNewDeck = editing && destinationDeckId === NEW_DECK_DESTINATION;
  return (
    <Modal
      titleId={titleId}
      eyebrow={editing ? t('wordModal.eyebrowEdit') : t('wordModal.eyebrowAdd')}
      title={editing ? t('wordModal.titleEdit') : t('wordModal.titleAdd')}
      onClose={onClose}
    >
      <LanguageBar
        frontLanguage={wordFrontLanguage}
        backLanguage={wordBackLanguage}
        detectionWords={[{ front: wordFront, back: wordBack }]}
        onSave={onLanguagesChange}
      />
      <form noValidate onSubmit={onSave}>
        <FormLabel htmlFor={wordFrontId}>{t('wordModal.frontLabel')}</FormLabel>
        <FormInput
          id={wordFrontId}
          autoFocus
          placeholder={t('wordModal.frontPlaceholder')}
          value={wordFront}
          onChange={(event) => onFrontChange(event.target.value)}
          aria-invalid={Boolean(wordErrors.front)}
          aria-describedby={wordErrors.front ? wordFrontErrorId : undefined}
          required
          maxLength={160}
        />
        {wordErrors.front && <FormError id={wordFrontErrorId}>{wordErrors.front}</FormError>}
        <FormLabel className={styles.fieldLabelGap} htmlFor={wordBackId}>
          {t('wordModal.backLabel')}
        </FormLabel>
        <FormInput
          id={wordBackId}
          placeholder={t('wordModal.backPlaceholder')}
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
              {t('wordModal.deckLabel')}
            </FormLabel>
            <FormSelect
              id={wordDeckId}
              value={destinationDeckId}
              onChange={onDestinationChange}
              options={[
                ...decks.map((deck) => ({
                  value: deck.id,
                  label: deck.name,
                })),
                {
                  value: NEW_DECK_DESTINATION,
                  label: t('wordModal.newDeck'),
                },
              ]}
            />
            {creatingNewDeck && (
              <>
                <FormInput
                  className={styles.newDeckInput}
                  id={newDeckNameId}
                  autoFocus
                  placeholder={t('wordModal.newDeckPlaceholder')}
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
        {languageMismatch && (
          <FormError className={styles.languageMismatch}>{languageMismatch}</FormError>
        )}
        <FormHint>{t('wordModal.hint')}</FormHint>
        <FormActions>
          <Button type='button' variant='outline' onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type='submit' variant='primary'>
            {editing ? t('wordModal.save') : t('wordModal.add')}
            <Icon name={editing ? 'check' : 'plus'} size={17} />
          </Button>
        </FormActions>
      </form>
    </Modal>
  );
}

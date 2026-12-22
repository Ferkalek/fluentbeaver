import type { FormEvent } from 'react';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { Modal } from '@/shared/components/Modal/Modal';
import styles from './WordModal.module.scss';
import { FormLabel } from '../form/FormLabel/FormLabel';
import { FormInput } from '../form/FormInput/FormInput';
import { FormHint } from '../form/FormHint/FormHint';
import { FormError } from '../form/FormError/FormError';
import { FormActions } from '../form/FormActions/FormActions';
import { FormBody } from '../form/FormBody/FormBody';

type WordModalProps = {
  titleId: string;
  wordFrontId: string;
  wordFrontErrorId: string;
  wordBackId: string;
  wordBackErrorId: string;
  editing: boolean;
  wordFront: string;
  wordBack: string;
  wordErrors: { front?: string; back?: string };
  onFrontChange: (value: string) => void;
  onBackChange: (value: string) => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
};

export function WordModal({
  titleId,
  wordFrontId,
  wordFrontErrorId,
  wordBackId,
  wordBackErrorId,
  editing,
  wordFront,
  wordBack,
  wordErrors,
  onFrontChange,
  onBackChange,
  onSave,
  onClose,
}: WordModalProps) {
  return (
    <Modal
      titleId={titleId}
      eyebrow={editing ? 'РЕДАГУВАТИ У КОЛОДІ' : 'ДОДАТИ ДО КОЛОДИ'}
      title={editing ? 'Редагувати слово' : 'Нове слово'}
      onClose={onClose}
    >
      <form noValidate onSubmit={onSave}>
        <FormBody>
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
            Переклад українською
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
          <FormHint>Статус знання та дата повторення оновлюватимуться під час навчання.</FormHint>
        </FormBody>
        <FormActions>
          <Button type='button' variant='outline' onClick={onClose}>
            Скасувати
          </Button>
          <Button type='submit' variant='primary'>
            {editing ? 'Зберегти зміни' : 'Додати слово'}
            <Icon name={editing ? 'check' : 'plus'} size={17} />
          </Button>
        </FormActions>
      </form>
    </Modal>
  );
}

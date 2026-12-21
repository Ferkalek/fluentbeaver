import type { FormEvent } from 'react';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import modalStyles from '@/shared/components/Modal/Modal.module.scss';
import { Modal } from '@/shared/components/Modal/Modal';
import styles from './WordModal.module.scss';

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
      <form noValidate onSubmit={onSave} className={modalStyles.modalForm}>
        <label className={modalStyles.fieldLabel} htmlFor={wordFrontId}>
          Іноземне слово або фраза
        </label>
        <input
          id={wordFrontId}
          className={modalStyles.textInput}
          autoFocus
          placeholder='Наприклад, to figure out'
          value={wordFront}
          onChange={(event) => onFrontChange(event.target.value)}
          aria-invalid={Boolean(wordErrors.front)}
          aria-describedby={wordErrors.front ? wordFrontErrorId : undefined}
          required
          maxLength={160}
        />
        {wordErrors.front && (
          <p className={styles.fieldError} id={wordFrontErrorId} role='alert'>
            {wordErrors.front}
          </p>
        )}
        <label className={`${modalStyles.fieldLabel} ${styles.fieldLabelGap}`} htmlFor={wordBackId}>
          Переклад українською
        </label>
        <input
          id={wordBackId}
          className={modalStyles.textInput}
          placeholder='Наприклад, з’ясувати'
          value={wordBack}
          onChange={(event) => onBackChange(event.target.value)}
          aria-invalid={Boolean(wordErrors.back)}
          aria-describedby={wordErrors.back ? wordBackErrorId : undefined}
          required
          maxLength={240}
        />
        {wordErrors.back && (
          <p className={styles.fieldError} id={wordBackErrorId} role='alert'>
            {wordErrors.back}
          </p>
        )}
        <p className={modalStyles.fieldHelp}>
          Статус знання та дата повторення оновлюватимуться під час навчання.
        </p>
        <div className={modalStyles.modalActions}>
          <Button type='button' variant='outline' onClick={onClose}>
            Скасувати
          </Button>
          <Button type='submit' variant='primary'>
            {editing ? 'Зберегти зміни' : 'Додати слово'}
            <Icon name={editing ? 'check' : 'plus'} size={17} />
          </Button>
        </div>
      </form>
    </Modal>
  );
}

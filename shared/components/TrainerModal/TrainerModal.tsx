'use client';

import { useEffect, useId, useState, type FormEvent } from 'react';
import { useI18n } from '@/shared/i18n';
import { useLocaleRouter } from '@/shared/navigation';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { Button } from '@/shared/components/Button/Button';
import EmptyWords from '@/shared/components/EmptyWords/EmptyWords';
import { Icon } from '@/shared/components/Icon/Icon';
import { Modal } from '@/shared/components/Modal/Modal';
import { FormActions } from '@/shared/components/form/FormActions/FormActions';
import { FormHint } from '@/shared/components/form/FormHint/FormHint';
import { FormLabel } from '@/shared/components/form/FormLabel/FormLabel';
import { FormSelect } from '@/shared/components/form/FormSelect/FormSelect';

type TrainerModalProps = {
  onClose: () => void;
};

export function TrainerModal({ onClose }: TrainerModalProps) {
  const router = useLocaleRouter();
  const { t } = useI18n();
  const { decks, beginStudy, openCreateDeck } = useApp();

  const titleId = useId();
  const selectId = useId();

  const decksWithWords = decks.filter((deck) => deck.words.length > 0);
  const [selectedDeckId, setSelectedDeckId] = useState(decksWithWords[0]?.id ?? '');

  const selectedDeck =
    decksWithWords.find((deck) => deck.id === selectedDeckId) ?? decksWithWords[0] ?? null;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  function startTraining(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedDeck) return;

    if (beginStudy(selectedDeck.id)) {
      onClose();
      router.push(`/decks/${encodeURIComponent(selectedDeck.id)}/study`);
    }
  }

  function addFirstWord() {
    onClose();
    openCreateDeck();
  }

  return (
    <Modal
      titleId={titleId}
      eyebrow={t('trainer.eyebrow')}
      title={t('trainer.title')}
      onClose={onClose}
    >
      {selectedDeck ? (
        <form onSubmit={startTraining}>
          <FormLabel htmlFor={selectId}>{t('trainer.selectLabel')}</FormLabel>
          <FormSelect
            id={selectId}
            value={selectedDeck.id}
            onChange={setSelectedDeckId}
            options={decksWithWords.map((deck) => ({
              value: deck.id,
              label: deck.name,
            }))}
          />
          <FormHint>{t('trainer.hint')}</FormHint>
          <FormActions>
            <Button type='button' variant='outline' onClick={onClose}>
              {t('common.cancel')}
            </Button>
            <Button type='submit' variant='primary'>
              {t('trainer.start')}
              <Icon name='arrow' size={17} />
            </Button>
          </FormActions>
        </form>
      ) : (
        <EmptyWords onAddWord={addFirstWord} />
      )}
    </Modal>
  );
}

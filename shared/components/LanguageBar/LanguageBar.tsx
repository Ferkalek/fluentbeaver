'use client';

import { useId, useState, type FormEvent } from 'react';
import { detectLanguagePair, normalizeDetectedLanguage } from '@/lib/language-detection';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { LanguageSelect } from '@/shared/components/LanguageSelect/LanguageSelect';
import { Modal } from '@/shared/components/Modal/Modal';
import { FormActions } from '@/shared/components/form/FormActions/FormActions';
import { useI18n } from '@/shared/i18n';
import styles from './LanguageBar.module.scss';
import { ActionMenu } from '../ActionMenu/ActionMenu';
import { LanguageSummary } from '../LanguageSummary/LanguageSummary';

type LanguageModalProps = {
  titleId: string;
  eyebrow: string;
  title: string;
  frontLanguage: string;
  backLanguage: string;
  onFrontChange: (value: string) => void;
  onBackChange: (value: string) => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
};

function LanguageModal({
  titleId,
  eyebrow,
  title,
  frontLanguage,
  backLanguage,
  onFrontChange,
  onBackChange,
  onSave,
  onClose,
}: LanguageModalProps) {
  const { t } = useI18n();
  const canSave = Boolean(frontLanguage && backLanguage);

  return (
    <Modal titleId={titleId} eyebrow={eyebrow} title={title} onClose={onClose}>
      <form onSubmit={onSave}>
        <div className={styles.languageFields}>
          <LanguageSelect
            label={t('deck.lang.front')}
            value={frontLanguage || null}
            onChange={(value) => onFrontChange(value ?? '')}
            emptyLabel={t('deck.lang.notSpecified')}
            showSelectedHint={false}
          />

          <LanguageSelect
            label={t('deck.lang.back')}
            value={backLanguage || null}
            onChange={(value) => onBackChange(value ?? '')}
            emptyLabel={t('deck.lang.notSpecified')}
            showSelectedHint={false}
          />
        </div>

        <FormActions>
          <Button type='button' variant='outline' onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type='submit' variant='primary' disabled={!canSave}>
            {t('common.save')}
          </Button>
        </FormActions>
      </form>
    </Modal>
  );
}

type LanguageBarProps = {
  frontLanguage?: string | null;
  backLanguage?: string | null;
  words?: readonly { front: string; back: string }[];
  onSave: (frontLanguage: string | null, backLanguage: string | null) => void;
  detectionWords?: readonly { front: string; back: string }[];
  className?: string;
};

type ModalMode = 'edit' | 'auto';

export function LanguageBar({
  frontLanguage,
  backLanguage,
  words,
  onSave,
  detectionWords,
  className,
}: LanguageBarProps) {
  const { languageSettings } = useApp();
  const { t } = useI18n();
  const titleId = useId();
  const missingMetadata = !frontLanguage || !backLanguage;
  const [modalMode, setModalMode] = useState<ModalMode | null>(null);
  const [draftFront, setDraftFront] = useState(frontLanguage ?? '');
  const [draftBack, setDraftBack] = useState(backLanguage ?? '');
  function startEditing() {
    setDraftFront(frontLanguage ?? '');
    setDraftBack(backLanguage ?? '');
    setModalMode('edit');
  }

  function startAutoDetection() {
    const detectionSource = detectionWords ?? words ?? [];
    const detected = detectLanguagePair(
      detectionSource.map((word) => word.front),
      detectionSource.map((word) => word.back),
      languageSettings.enabledLanguages,
    );
    setDraftFront(normalizeDetectedLanguage(detected.front) ?? '');
    setDraftBack(normalizeDetectedLanguage(detected.back) ?? '');
    setModalMode('auto');
  }

  function saveManual(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draftFront || !draftBack) return;
    onSave(draftFront, draftBack);
    setModalMode(null);
  }

  function handleLanguageAction(key: string) {
    if (key === 'edit') {
      startEditing();
      return;
    }

    if (key === 'auto') {
      startAutoDetection();
      return;
    }

    if (key === 'clear') {
      onSave(null, null);
    }
  }

  const actionsAriaLabel = t('deck.lang.actionsAria');

  const editTitle = missingMetadata ? t('deck.lang.manual') : t('deck.lang.editTitle');
  const modalTitle =
    modalMode === 'auto'
      ? t('deck.lang.auto')
      : missingMetadata
        ? t('deck.lang.manual')
        : t('deck.lang.editTitle');

  return (
    <>
      <div className={`${styles.languageBar} ${className ?? ''}`}>
        <LanguageSummary frontLanguage={frontLanguage} backLanguage={backLanguage} />

        <div className={styles.languageActions}>
          <ActionMenu
            ariaLabel={actionsAriaLabel}
            trigger={<Icon name='more' size={16} />}
            triggerClassName={`icon-button ${styles.languageIconButton}`}
            placement='bottom end'
            minWidth={190}
            hoverNoneItems
            items={[
              { id: 'edit', label: editTitle, icon: 'pencil' },
              { id: 'auto', label: t('deck.lang.auto'), icon: 'spark' },
              ...(missingMetadata
                ? []
                : [{ id: 'clear', label: t('deck.lang.clear'), icon: 'erase' as const, danger: true }]),
            ]}
            onAction={handleLanguageAction}
          />
        </div>
      </div>

      {modalMode && (
        <LanguageModal
          titleId={titleId}
          eyebrow={t('deck.eyebrow')}
          title={modalTitle}
          frontLanguage={draftFront}
          backLanguage={draftBack}
          onFrontChange={setDraftFront}
          onBackChange={setDraftBack}
          onSave={saveManual}
          onClose={() => setModalMode(null)}
        />
      )}
    </>
  );
}
